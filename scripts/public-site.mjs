// Only the public build and preview use these additions. The offline reports
// share no canonical links, social metadata or fallback content with the site.
import { boardOrigin } from '../public/site.js';
import { ModelReel } from '../public/reel.js';

const home = boardOrigin + '/';
const gallery = boardOrigin + '/portraits';
const guide = 'https://github.com/Han-1413141/token-year/blob/main/README.zh-CN.md';
const cover = home + 'art/cover.webp';
const site = 'ModelCost Token Year';
const report = '在本机汇总 Codex、Claude Code 等工具的使用记录，生成 2026 年 Token 用量和费用两份离线年报。费用按 AgentRates 公开 API 价格估算，实际支出以账单为准。';
const portraits = '查看 Token Year 2026 的 60 张 AI 伙伴立绘，包括 18 个模型系列各三张立绘和 6 张型号专属立绘。仅限非商业分享，使用前请查阅署名与许可。';

export const discoveryFiles = {
  'robots.txt': `User-agent: *
Disallow: /api/

Sitemap: ${home}sitemap.xml
`,
  'sitemap.xml': `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${home}</loc></url>
  <url><loc>${gallery}</loc></url>
</urlset>
`,
  'llms.txt': `# ${site} 2026

> ${report}

## 年报与图鉴

- [年报示例与生成方法](${home})：生成报告不会自动提交数据。是否参加年度榜单由本人决定。
- [本机安装、统计口径与隐私说明](${guide})
- [AI 伙伴立绘图鉴](${gallery})：${portraits}
- [立绘署名与许可](${home}portraits.LICENSE.txt)
`,
};

function metadata(title, description, url, type) {
  const website = { '@type': 'WebSite', '@id': home + '#website', name: site, url: home };
  const page = { '@type': type, url, name: title, description, image: cover, inLanguage: 'zh-CN', isPartOf: website };
  return `<title>${title}</title>
<meta name="description" content="${description}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${site}">
<meta property="og:locale" content="zh_CN">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:image" content="${cover}">
<meta property="og:image:alt" content="Token Year 2026 年度列车">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${title}">
<meta name="twitter:description" content="${description}">
<meta name="twitter:image" content="${cover}">
<meta name="twitter:image:alt" content="Token Year 2026 年度列车">
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', ...page })}</script>`;
}

export function publicPage(name, html) {
  if (name === 'portraits.html') {
    const keys = [...ModelReel.classicKeys, ...ModelReel.publishedVariants];
    const sizes = { large: '大', mid: '中', small: '幼' };
    const links = keys.map(key => {
      const path = '/' + ModelReel.siteAsset(key);
      const label = key.replace(/^(?:portrait|\d+)-/, '').replace(/-(large|mid|small)$/, (_, size) => ' · ' + sizes[size]);
      const alt = label.toUpperCase() + (key.startsWith('portrait-') ? ' · 原画' : ' · AI');
      return `<a href="${path}"><img loading="lazy" width="100" height="150" style="object-fit:contain" src="${path}" alt="${alt}"></a>`;
    });
    return html
      .replace(/<title>.*?<\/title>/, metadata('AI 伙伴立绘图鉴 · Token Year 2026', portraits, gallery, 'ImageGallery'))
      .replace('<!--portrait-links-->', links.join('\n'));
  }
  if (name !== 'index.html') throw new Error('Unexpected public page: ' + name);
  return html
    .replace(/<title>.*?<\/title>/, metadata('2026 年度 Token 用量与费用报告 | ModelCost Token Year', report, home, 'WebPage'))
    .replace('</head>', '<noscript><style>#journey {display:none} body {overflow:auto}</style></noscript>\n</head>')
    .replace(/<noscript>请使用.*?<\/noscript>/, `<noscript>
  <main style="max-width:46rem;margin:6vh auto;padding:1.5rem">
    <h1 style="font-size:2rem">ModelCost 2026 年度 Token 与费用报告</h1>
    <p>${report}</p>
    <h2 style="font-size:1.3rem;margin:1.5em 0 .5em">如何生成自己的年报？</h2>
    <p>在保存了使用记录的电脑上安装 Node.js 24，按<a href="${guide}">项目说明</a>下载代码。在项目目录依次运行 <code>npm ci</code> 和 <code>npm start</code>，打开 my-year 目录中的两份 HTML 文件，即可查看最忙的一天、常用模型和每月费用估算。</p>
    <p>生成报告不会自动提交数据。是否参加年度榜单由本人决定。查看在线示例或交互式年报需要启用 JavaScript。</p>
    <p style="margin-top:1em"><a href="/portraits">AI 伙伴立绘图鉴</a> · <a href="https://modelcost-ai.com/">ModelCost 首页</a></p>
  </main>
</noscript>`)
    .replace('<script src="peers.js"', `<script data-report-origin="${boardOrigin}" src="peers.js"`);
}
