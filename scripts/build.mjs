// Build both the Worker and the allow-listed website for cf deploy --prebuilt.
import { InputWorkerSchema } from '@cloudflare/config';
import {
  cleanBuildOutputDir,
  getWorkerBundleDir,
  getWorkerAssetsDir,
  readBuildOutput,
  writeRootConfig,
  writeWorkerConfig,
} from '@cloudflare/build-output-utils';
import { copyFileSync, mkdirSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import config from '../cloudflare.config.ts';

const root = join(import.meta.dirname, '..');
const worker = InputWorkerSchema.parse(config.worker);
const bundle = getWorkerBundleDir(root);
const assets = getWorkerAssetsDir(root);
await cleanBuildOutputDir(root);
mkdirSync(join(bundle, 'worker'), { recursive: true });
mkdirSync(join(bundle, 'public'), { recursive: true });
mkdirSync(join(assets, 'art'), { recursive: true });
copyFileSync(join(root, worker.entrypoint), join(bundle, 'worker', 'index.js'));
copyFileSync(join(root, 'public', 'entry.js'), join(bundle, 'public', 'entry.js'));
for (const name of [
  'index.html',
  'style.css',
  'app.js',
  'translations.js',
  'locale.js',
  'labels.js',
  'site.js',
  'poster.js',
  'qrcode.js',
  'qrcode.LICENSE.txt',
  'entry.js',
  'icons.js',
  'motion.js',
  'journal.js',
  'chapters.js',
  'moments.js',
  'portraits.LICENSE.txt',
  'opencost.LICENSE.txt',
  'sample.js',
  'icons.LICENSE.txt',
  '_headers',
]) {
  copyFileSync(join(root, 'public', name), join(assets, name));
}
for (const f of readdirSync(join(root, 'public', 'art'), { withFileTypes: true })) {
  if (f.isFile() && /^[a-z0-9_-]+\.webp$/.test(f.name))
    copyFileSync(join(root, 'public', 'art', f.name), join(assets, 'art', f.name));
}
await writeRootConfig(root, undefined, { isPreview: false, mode: 'production' });
await writeWorkerConfig({
  root,
  config: worker,
  manifest: {
    type: 'complete',
    mainModule: 'worker/index.js',
    modules: { 'worker/index.js': { type: 'esm' }, 'public/entry.js': { type: 'esm' } },
  },
});
const build = await readBuildOutput(root);
if (!build.workers.default.assetsDir || !build.workers.default.bundleDir) throw Error('未包含完整站点');
console.log('已构建站点和 Worker，未发布。');
