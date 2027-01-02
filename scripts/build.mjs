// Build both the Worker and the allow-listed website for cf deploy --prebuilt.
import { albums, portrait } from '../public/awards.js';
import { ModelReel } from '../public/reel.js';
import { inlineResearchSchema } from '../src/research-inline.mjs';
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
import { discoveryFiles, publicPage } from './public-site.mjs';

const root = join(import.meta.dirname, '..');
const worker = InputWorkerSchema.parse(config.worker);
const bundle = getWorkerBundleDir(root);
const assets = getWorkerAssetsDir(root);
await cleanBuildOutputDir(root);
mkdirSync(bundle, { recursive: true });
mkdirSync(join(assets, 'art'), { recursive: true });
mkdirSync(join(assets, 'research'), { recursive: true });
// Only the named community illustrations, never local overrides or other classic files.
mkdirSync(join(assets, 'gallery'), { recursive: true });
for (const model of albums) {
  copyFileSync(join(root, 'classic', `portrait-${model.toLowerCase()}.webp`), join(assets, portrait(model)));
}
// Never copy the whole local pack, which can contain private additions.
const pack = join(root, 'local-portraits');
const credits = JSON.parse(readFileSync(join(pack, 'credits.json'), 'utf8'));
const published = {};
mkdirSync(join(assets, 'portraits'), { recursive: true });
for (const key of ModelReel.publishedVariants) {
  if (typeof credits[key] !== 'string' || !credits[key].trim()) throw Error('Missing portrait credit for ' + key);
  published[key] = credits[key];
  copyFileSync(join(pack, key + '.webp'), join(assets, ModelReel.siteAsset(key)));
}
writeFileSync(join(assets, 'portraits', 'credits.json'), JSON.stringify(published, null, 2) + '\n');
// Keep the entry validator identical to the browser version. A single ESM file also
// avoids resolving a ../public import against the Workers upload's virtual root.
const server = readFileSync(join(root, worker.entrypoint), 'utf8');
const validator = readFileSync(join(root, 'public', 'entry.js'), 'utf8');
const dependency = "import { YearEntry } from '../public/entry.js';";
if (!server.startsWith(dependency) || !validator.includes('export const YearEntry = '))
  throw new Error('Unexpected leaderboard entry module structure');
const entry = validator.replace('export const YearEntry = ', 'const YearEntry = ');
let singleModule = entry + '\n' + server.slice(dependency.length);
for (const [name, file] of [['handlePeers', 'peers'], ['handleIdentity', 'identity'], ['handleResearch', 'research']]) {
  const statement = `import { ${name} } from './${file}.js';`;
  const source = readFileSync(join(root, 'worker', file + '.js'), 'utf8');
  if (!singleModule.includes(statement) || !source.includes('export async function ' + name))
    throw Error('Missing API handler ' + file);
  singleModule = singleModule.replace(statement, () => source.replace('export async function', 'async function'));
}
const bodyImport = "import { hasPayload } from './body.js';";
const bodyModule = readFileSync(join(root, 'worker', 'body.js'), 'utf8');
if (!bodyModule.includes('export async function hasPayload')) throw Error('Missing body validator');
singleModule = bodyModule.replace('export async function', 'async function') +
  '\n' + singleModule.replaceAll(bodyImport, '');
const factImport = "import { buildFactBoards } from '../public/fact-boards.js';";
const facts = readFileSync(join(root, 'public', 'fact-boards.js'), 'utf8');
if (!singleModule.includes(factImport) || !facts.includes('export function buildFactBoards('))
  throw Error('Missing ModelCost public facts');
singleModule = singleModule.replace(factImport, () => 'const buildFactBoards = (() => {\n' +
  facts.replace('export function buildFactBoards', 'function buildFactBoards') +
  '\nreturn buildFactBoards;\n})();');
const researchImport = "import { ResearchSchema } from '../public/research-schema.js';";
const schema = inlineResearchSchema();
if (!singleModule.includes(researchImport) || !schema.includes('export const ResearchSchema = '))
  throw Error('Missing research schema');
singleModule = singleModule.replace(researchImport, () => schema.replace('export const ResearchSchema', 'const ResearchSchema'));
const output = join(bundle, 'index.js');
writeFileSync(output, singleModule);
const bundled = await import(pathToFileURL(output));
if (typeof bundled.default?.fetch !== 'function') throw new Error('Invalid Worker entrypoint');
for (const name of [
  'index.html',
  'portraits.html',
  'portraits.css',
  'portraits.js',
  'style.css',
  'research-schema.js',
  'brief-privacy.js',
  'research-bridge.js',
  'research/index.html',
  'research/strings.js',
  'research/study.js',
  'research/feedback.js',
  'research/study.css',
  'research/transport.js',
  'history.css',
  'reel.js',
  'history.js',
  'app.js',
  'board.js',
  'board.css',
  'awards.js',
  'value.css',
  'value.js',
  'value-text.js',
  'peers.js',
  'github-link.js',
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
  if (name === 'index.html' || name === 'portraits.html') {
    const html = readFileSync(join(root, 'public', name), 'utf8');
    writeFileSync(join(assets, name), publicPage(name, html));
  } else copyFileSync(join(root, 'public', name), join(assets, name));
}
for (const [name, contents] of Object.entries(discoveryFiles)) writeFileSync(join(assets, name), contents);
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
