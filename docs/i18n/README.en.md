# Token Year · English

<details>
<summary>🌐 Languages (39)</summary>

[简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · **English** · [Español](README.es.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [Français](README.fr.md) · [বাংলা](README.bn.md) · [Português](README.pt.md) · [Русский](README.ru.md) · [Bahasa Indonesia](README.id.md) · [اردو](README.ur.md) · [Deutsch](README.de.md) · [日本語](README.ja.md) · [ਪੰਜਾਬੀ](README.pa.md) · [मराठी](README.mr.md) · [తెలుగు](README.te.md) · [Türkçe](README.tr.md) · [தமிழ்](README.ta.md) · [Tiếng Việt](README.vi.md) · [한국어](README.ko.md) · [Italiano](README.it.md) · [فارسی](README.fa.md) · [Kiswahili](README.sw.md) · [ગુજરાતી](README.gu.md) · [ไทย](README.th.md) · [Polski](README.pl.md) · [Українська](README.uk.md) · [Bahasa Melayu](README.ms.md) · [Filipino](README.fil.md) · [Nederlands](README.nl.md) · [עברית](README.he.md) · [Hausa](README.ha.md) · [ಕನ್ನಡ](README.kn.md) · [മലയാളം](README.ml.md) · [አማርኛ](README.am.md) · [Română](README.ro.md) · [မြန်မာ](README.my.md) · [नेपाली](README.ne.md)

</details>

[Website](https://year.modelcost-ai.com/?lang=en) · [Source code](https://github.com/Han-1413141/token-year) · [Full guide · en](../../README.md) · [License · MIT](../../LICENSE)

Token Year turns your local AI session history into an interactive report for 2026.

Find your busiest day, explore usage by hour and see which models you used most.

## Quick start

Use the computer where your sessions are stored. Install Git, Node.js 24 and npm. Optional analysis of first requests requires Python 3.11 or later.

Installing dependencies requires internet access. You can then generate the report offline without signing in.

```sh
git clone https://github.com/Han-1413141/token-year.git
cd token-year
npm ci
npm start
```

Open `my-year/token-year-2026.html` in Chrome or Edge. Select a day on the heatmap to explore individual hours.

For a second run, choose a new output directory. This example skips message analysis while still reading session events to count tokens.

```sh
node cli.mjs --out ./my-year/second --no-text
```

## What gets counted

Totals include recorded input, output and cache usage, including background work. Deleted files and cloud-only sessions can leave gaps.

An estimated API cost may differ from your bill.

## Privacy

Keep the HTML and full JSON private. If you choose to join the leaderboard, review and submit only `my-year/token-year-2026.entry.json`.

## Prompt for a local AI assistant

Use an assistant that keeps file contents and terminal output on your computer. Otherwise, run the commands yourself.

```text
Follow the guide at https://github.com/Han-1413141/token-year to generate my 2026 Token Year report locally.
Check dependencies, scan supported local sessions offline and open the HTML.
Summarize total tokens, my busiest day, top model and gaps in coverage.
Do not send my data anywhere or join the leaderboard.
```

## Related project

[ModelCost](https://modelcost-ai.com/?lang=en) · [Source code](https://github.com/Han-1413141/ModelCost)
