import { ModelReel } from './reel.js';

const { code, pick: t } = window.YearLocale;
const el = id => document.getElementById(id);
const families = [
  ['gpt', 'GPT', 'OpenAI'],
  ['gemini', 'Gemini', 'Google'],
  ['claude', 'Claude', 'Anthropic'],
  ['deepseek', 'DeepSeek'],
  ['qwen', 'Qwen', t('阿里云', 'Alibaba Cloud', 'Alibaba Cloud')],
  ['kimi', 'Kimi', t('月之暗面', 'Moonshot AI', 'Moonshot AI')],
  ['glm', 'GLM', t('智谱', 'Zhipu AI', 'Zhipu AI')],
  ['grok', 'Grok', 'xAI'],
  ['minimax', 'MiniMax'],
  ['mimo', 'MiMo', t('小米', 'Xiaomi', 'Xiaomi')],
  ['doubao', t('豆包', 'Doubao', 'Doubao'), t('字节跳动', 'ByteDance', 'ByteDance')],
  ['hunyuan', t('混元', 'Hunyuan', 'Hunyuan'), t('腾讯', 'Tencent', 'Tencent')],
  ['llama', 'Llama', 'Meta'],
  ['mistral', 'Mistral', 'Mistral AI'],
  ['ernie', t('文心 ERNIE', 'ERNIE', 'ERNIE'), t('百度', 'Baidu', 'Baidu')],
  ['nova', 'Nova', 'Amazon'],
  ['command', 'Command', 'Cohere'],
  ['nemotron', 'Nemotron', 'NVIDIA'],
];
const editions = [
  ['01-muse-spark', 'Muse Spark'],
  ['02-scnet-max', 'SCNet-Max'],
  ['05-gpt-6-sol', 'GPT-6 Sol', 'gpt'],
  ['06-gemini-4-neon', 'Gemini 4 Neon', 'gemini'],
  ['09-gpt-5-mini', 'GPT-5 mini', 'gpt'],
  ['10-gemini-2.5-flash', 'Gemini 2.5 Flash', 'gemini'],
];
const originals = new Set(ModelReel.classicKeys);
const variants = new Set(ModelReel.publishedVariants);
const items = [];
const tiers = [t('大', 'L', '大'), t('中', 'M', '中'), t('幼', 'S', '幼')];
const familyTitle = t('系列立绘', 'Model family', 'シリーズ別');
const editionTitle = t('型号专属', code === 'en' ? 'Model exclusives' : 'By model', 'モデル限定');
const title = code === 'zh-TW' ? 'AI 夥伴立繪圖鑑' : t('AI 伙伴立绘图鉴', 'AI companions', 'AI パートナー図鑑');
const home = '/?lang=' + encodeURIComponent(code);

document.title = title + ' · Token Year 2026';
document.querySelector('h1').textContent = title;
el('home').href = el('brand').href = home;
el('sample').href = home + '#sample-history';
el('sample').textContent = t('查看年报示例', 'View sample', 'サンプルを見る');
el('home').textContent = t('返回年报', 'Back to report', 'レポートに戻る');
el('top').textContent = t('返回顶部', 'Back to the start', '先頭に戻る') + ' ↑';
el('artists').textContent = t(
  '鲸鱼娘原型 / 上善无形 · 立绘 / ZipZipPipe、甶丶（MiMo） ·',
  'Whale Girl design by 上善无形 · Fan art by ZipZipPipe and 甶丶 (MiMo) ·',
  'クジラちゃん原案 / 上善无形 · イラスト / ZipZipPipe、甶丶（MiMo） ·',
);
el('license').textContent = t('署名与许可', 'Sources & licenses', '出典とライセンス');
el('credits').textContent = t('逐图来源', 'Full credits', '各画像のクレジット') + ' ↗';
el('terms').textContent = t('仅限非商业分享', 'Noncommercial sharing', '非営利での共有のみ');
el('family-link').textContent = familyTitle + ' · ' + families.length + ' × 3';
el('edition-link').textContent = editionTitle + ' · ' + editions.length;
el('edition-heading').textContent = editionTitle;

// The first two exclusives are new designs with visual references, not adaptations of a single classic.
function creditFor(family, classic) {
  const ai = classic ? '' : 'ImageGen · ';
  if (!family) return 'ImageGen · ' + t('美术参考', 'Art', '資料') + ' / ZipZipPipe';
  if (!originals.has('portrait-' + family)) return 'ModelCost · ImageGen';
  if (family === 'mimo') return ai + '甶丶 · CC BY-NC';
  const design = family === 'deepseek' ? '上善无形 · ' : '';
  const license = ['gpt', 'claude', 'grok', 'deepseek'].includes(family)
    ? ' · JAdpp · CC BY-NC-SA 4.0' : '';
  return ai + design + 'ZipZipPipe' + license;
}

function tile(key, name, family, tier) {
  const classic = originals.has(key);
  if (!classic && !variants.has(key)) throw new Error('Unpublished portrait: ' + key);
  const art = classic ? t('原画', 'Art', '原画') : 'AI';
  const label = tier === undefined ? name : tiers[tier] + ' · ' + art;
  const caption = tier === undefined ? name + ' · AI' : name + ' · ' + label;
  const button = document.createElement('button');
  button.type = 'button';
  button.dataset.key = key;
  button.setAttribute('aria-haspopup', 'dialog');
  button.setAttribute('aria-label', t('放大查看', 'Enlarge', '拡大') + ' · ' + caption);
  const image = new Image();
  image.loading = 'lazy';
  image.decoding = 'async';
  image.alt = caption;
  image.src = ModelReel.siteAsset(key);
  const slot = document.createElement('span');
  slot.className = 'slot';
  slot.append(image);
  const text = document.createElement('span');
  text.textContent = label;
  button.append(slot, text);
  const index = items.length;
  items.push({ key, caption, credit: creditFor(family, classic) });
  button.addEventListener('click', () => show(index));
  return button;
}

for (const [family, name, maker] of families) {
  const article = document.createElement('article');
  const heading = document.createElement('h2');
  heading.textContent = name;
  if (maker) {
    const provider = document.createElement('small');
    provider.textContent = maker;
    heading.append(provider);
  }
  const set = document.createElement('div');
  set.className = 'triptych';
  const first = 'portrait-' + family;
  set.append(
    tile(originals.has(first) ? first : family + '-large', name, family, 0),
    tile(family + '-mid', name, family, 1),
    tile(family + '-small', name, family, 2),
  );
  article.append(heading, set);
  el('families').append(article);
}
for (const [key, name, family] of editions) el('editions').append(tile(key, name, family));
if (new Set(items.map(item => item.key)).size !== originals.size + variants.size || items.length !== originals.size + variants.size) {
  throw new Error('The gallery must include each published portrait once.');
}
el('hint').textContent = items.length + t(
  ' 张立绘 · 点开看大图，用左右键翻页。',
  ' portraits · Select to enlarge. Use ← and → to browse.',
  '枚のイラスト。選ぶと拡大し、左右キーで切り替えられます。',
);

const viewer = el('viewer');
const direction = document.documentElement.dir === 'rtl' ? -1 : 1;
let current = 0;
function show(index) {
  current = (index + items.length) % items.length;
  const { key, caption, credit } = items[current];
  const image = new Image();
  image.alt = caption;
  image.src = ModelReel.siteAsset(key);
  el('preview').replaceChildren(image);
  el('counter').textContent = (current + 1) + ' / ' + items.length;
  el('caption').textContent = caption;
  el('credit').textContent = credit;
  if (!viewer.open) viewer.showModal();
}
el('close').setAttribute('aria-label', t('关闭窗口', 'Close dialog', '閉じる'));
el('previous').setAttribute('aria-label', t('上一张', 'Previous', '前へ'));
el('next').setAttribute('aria-label', t('下一张', 'Next', '次へ'));
el('close').onclick = () => viewer.close();
el('previous').onclick = () => show(current - 1);
el('next').onclick = () => show(current + 1);
viewer.addEventListener('keydown', event => {
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.key === 'ArrowLeft') show(current - direction);
  if (event.key === 'ArrowRight') show(current + direction);
});
viewer.addEventListener('close', () => el('preview').replaceChildren());
