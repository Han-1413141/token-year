import { createReadStream } from 'node:fs';
import { readdir } from 'node:fs/promises';
import { basename, join } from 'node:path';
import { zstdDecompressSync } from 'node:zlib';
import { countText } from './codex.mjs';
import { inputKind } from './delivery.mjs';

// DSH retains earlier generations after migration. Their event prefixes overlap.
function newestLog(files) {
  let version = -1,
    name = '';
  for (const file of files) {
    if (!file.isFile()) continue;
    const match = /^session(?:\.v([1-9]\d*))?\.jsonl(\.zstd)?$/.exec(file.name);
    if (!match) continue;
    const v = Number(match[1] ?? 0);
    if (Number.isSafeInteger(v) && (v > version || (v === version && match[2]))) {
      version = v;
      name = file.name;
    }
  }
  return name;
}

// Each DSH append writes a separate Zstandard frame. Node 24 can stop after
// the first one. Read the frame and block headers to locate each exact end.
function frameEnd(data, start) {
  if (start + 5 > data.length) return 0;
  const flags = data[start + 4];
  if (data.readUInt32LE(start) !== 0xfd2fb528 || flags & 0x18) throw Error('Invalid Zstandard frame');
  const single = !!(flags & 0x20);
  const dict = [0, 1, 2, 4][flags & 3];
  const content = [single ? 1 : 0, 2, 4, 8][flags >> 6];
  let pos = start + 5 + (single ? 0 : 1) + dict + content;
  while (pos + 3 <= data.length) {
    const h = data.readUIntLE(pos, 3);
    const kind = (h >> 1) & 3;
    if (kind === 3) throw Error('Invalid Zstandard block');
    pos += 3 + (kind === 1 ? 1 : h >> 3);
    if (h & 1) {
      if (flags & 4) pos += 4;
      return pos <= data.length ? pos : 0;
    }
  }
  return 0;
}

async function* blocks(path) {
  const input = createReadStream(path, { highWaterMark: 256 * 1024 });
  if (!path.endsWith('.zstd')) {
    yield* input;
    return;
  }
  let tail = Buffer.alloc(0);
  for await (const next of input) {
    const data = tail.length ? Buffer.concat([tail, next]) : next;
    let pos = 0;
    while (pos < data.length) {
      const end = frameEnd(data, pos);
      if (!end) break;
      yield zstdDecompressSync(data.subarray(pos, end));
      pos = end;
    }
    tail = data.subarray(pos);
  }
  if (tail.length) throw Error('Incomplete Zstandard frame');
}

async function readSession(path, visit) {
  // Skip long tool results and assistant messages without decoding their bodies.
  const header = /"type"\s*:\s*"(?:session|user\/message)"/;
  let pending = [],
    size = 0,
    skip = false;
  function flush() {
    if (!skip && size) {
      const line = pending.length === 1 ? pending[0] : Buffer.concat(pending, size);
      if (header.test(line.toString('latin1', 0, 512)) && visit(line) === false) return false;
    }
    pending = [];
    size = 0;
    skip = false;
  }
  for await (const chunk of blocks(path)) {
    let start = 0;
    while (start < chunk.length) {
      const end = chunk.indexOf(10, start);
      if (!skip) {
        const part = chunk.subarray(start, end < 0 ? chunk.length : end);
        pending.push(part);
        size += part.length;
        if (end < 0 && size >= 512 && size - part.length < 512) {
          skip = !header.test(Buffer.concat(pending, 512).toString('latin1'));
        }
      }
      if (end < 0) break;
      if (flush() === false) return;
      start = end + 1;
    }
  }
  flush();
}

export async function scanDsh(home, year, activity) {
  const root = join(basename(home).toLowerCase() === '.dsh' ? home : join(home, '.dsh'), 'sessions');
  const chars = {},
    ids = new Set();
  let errors = 0;
  async function list(dir) {
    try {
      return await readdir(dir, { withFileTypes: true });
    } catch (err) {
      if (dir !== root || err.code !== 'ENOENT') errors++;
      return [];
    }
  }
  for (const project of await list(root)) {
    if (!project.isDirectory()) continue;
    const folder = join(root, project.name);
    for (const session of await list(folder)) {
      if (!session.isDirectory()) continue;
      const dir = join(folder, session.name);
      const name = newestLog(await list(dir));
      if (!name) continue;
      let topLevel = false,
        sessionKind,
        thread,
        createdAt = 0;
      try {
        await readSession(join(dir, name), (line) => {
          let event;
          try {
            event = JSON.parse(line.toString());
          } catch {
            errors++;
            return;
          }
          if (event.type === 'session') {
            thread = event.id || session.name;
            sessionKind = inputKind(event);
            topLevel = !(event.delegationDepth > 0 || sessionKind === 'ignore');
            createdAt = Number(event.createdAt) || 0;
            return topLevel;
          }
          const { time, data } = event;
          // Forked sessions contain a copy of earlier messages from their parent.
          if (
            !topLevel ||
            event.type !== 'user/message' ||
            !Number.isFinite(time) ||
            time < createdAt ||
            new Date(time).getFullYear() !== year
          )
            return;
          const kind = inputKind(data, event) || sessionKind;
          if (data?.role !== 'user' || (!kind && data.source?.kind !== 'user') || kind === 'ignore') return;
          if (data.id && ids.has(data.id)) return;
          if (data.id) ids.add(data.id);
          if (typeof data.content === 'string')
            countText(chars, data.content, activity, time, thread, null, 'dsh', kind);
          else if (Array.isArray(data.content)) {
            const text = data.content
              .filter(
                (p) =>
                  p?.type === 'text' && !inputKind(p) && typeof p.text === 'string' && !/^\s*</.test(p.text),
              )
              .map((p) => p.text)
              .join('\n');
            if (text) countText(chars, text, activity, time, thread, null, 'dsh', kind);
          }
        });
      } catch {
        errors++;
      }
    }
  }
  return { chars, errors };
}
