import { randomUUID } from 'node:crypto';
import { closeSync, constants, copyFileSync, fsyncSync, linkSync, mkdirSync, openSync, unlinkSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

// FAT and some virtual filesystems cannot create hard links. Both operations
// must fail on an existing destination, including one created after the scan.
function publishExclusive(temp, target) {
  try {
    linkSync(temp, target);
  } catch (error) {
    if (error.code === 'EEXIST') throw error;
    copyFileSync(temp, target, constants.COPYFILE_EXCL);
  }
}

// Only pass the projection returned by stats.add(). Neither the Python rows
// nor this archive belong in the HTML reports or the sharing payload.
export function createResearchArchive(out, log, annual = false) {
  let temp, fd, failed = false, buffer = '';

  function close() {
    if (fd === undefined) return;
    const current = fd;
    fd = undefined;
    closeSync(current);
  }

  function discard() {
    buffer = '';
    try { close(); } catch { /* Still try to remove our staging file. */ }
    if (!temp) return;
    try { unlinkSync(temp); }
    catch { log('无法清理本机存档的临时文件，请检查输出目录中的 .modelcost-*.tmp，切勿上传。'); }
    temp = undefined;
  }

  function flush() {
    if (buffer) writeFileSync(fd, buffer, 'utf8');
    buffer = '';
  }

  function append(record) {
    if (failed) return;
    try {
      if (!temp) {
        const dir = dirname(out);
        if (annual) mkdirSync(dir, { recursive: true, mode: 0o700 });
        const path = join(dir, '.modelcost-' + randomUUID() + '.tmp');
        fd = openSync(path, 'wx', 0o600);
        temp = path;
      }
      // Bounded batches apply backpressure to the Python pipe even on a slow
      // disk. Do not queue a pending write or keep a reference for each task.
      buffer += JSON.stringify(record) + '\n';
      if (buffer.length >= 64 * 1024) flush();
    } catch {
      failed = true;
      discard();
    }
  }

  function publish(total) {
    if (!total) return true;
    try {
      if (failed) throw new Error();
      flush();
      fsyncSync(fd);
      close();
      for (let i = 1; ; i++) {
        const suffix = i === 1 ? '.local.jsonl' : '.local.' + i + '.jsonl';
        try {
          publishExclusive(temp, out.slice(0, -5) + suffix);
        } catch (error) {
          if (error.code === 'EEXIST') continue;
          throw error;
        }
        const name = annual ? 'modelcost-summary' + suffix : '将输出文件名的 .json 换为 ' + suffix;
        log(`${i > 1 ? '同名存档已保留。' : ''}已在本机保存 ${total} 条任务摘要（${name}）。请勿上传此存档。`);
        return true;
      }
    } catch {
      if (annual) log('未能保存本机逐条存档，请检查输出目录权限和可用空间。两份年报将继续生成。');
      return false;
    }
  }

  return { append, publish, discard };
}
