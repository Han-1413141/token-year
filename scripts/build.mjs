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
import { copyFileSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import config from '../cloudflare.config.ts';

const root = join(import.meta.dirname, '..');
const worker = InputWorkerSchema.parse(config.worker);
const bundle = getWorkerBundleDir(root);
const assets = getWorkerAssetsDir(root);
await cleanBuildOutputDir(root);
mkdirSync(bundle, { recursive: true });
mkdirSync(join(assets, 'art'), { recursive: true });
// Keep the entry validator identical to the browser version. A single ESM file also
// avoids resolving a ../public import against the Workers upload's virtual root.
const server = readFileSync(join(root, worker.entrypoint), 'utf8');
const validator = readFileSync(join(root, 'public', 'entry.js'), 'utf8');
const dependency = "import { YearEntry } from '../public/entry.js';";
if (!server.startsWith(dependency) || !validator.includes('export const YearEntry = '))
  throw new Error('Unexpected leaderboard entry module structure');
const entry = validator.replace('export const YearEntry = ', 'const YearEntry = ');
const singleModule = entry + '\n' + server.slice(dependency.length);
const output = join(bundle, 'index.js');
writeFileSync(output, singleModule);
const bundled = await import(pathToFileURL(output));
if (typeof bundled.default?.fetch !== 'function') throw new Error('Invalid Worker entrypoint');
for (const name of [
  'index.html',
  'style.css',
  'history.css',
  'reel.js',
  'history.js',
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
    mainModule: 'index.js',
    modules: { 'index.js': { type: 'esm' } },
  },
});
const build = await readBuildOutput(root);
if (!build.workers.default.assetsDir || !build.workers.default.bundleDir) throw Error('未包含完整站点');
console.log('已构建站点和 Worker，未发布。');
