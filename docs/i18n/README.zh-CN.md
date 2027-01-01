# Token Year · 简体中文

<details>
<summary>🌐 选择语言 (39)</summary>

**简体中文** · [繁體中文](README.zh-TW.md) · [English](README.en.md) · [Español](README.es.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [Français](README.fr.md) · [বাংলা](README.bn.md) · [Português](README.pt.md) · [Русский](README.ru.md) · [Bahasa Indonesia](README.id.md) · [اردو](README.ur.md) · [Deutsch](README.de.md) · [日本語](README.ja.md) · [ਪੰਜਾਬੀ](README.pa.md) · [मराठी](README.mr.md) · [తెలుగు](README.te.md) · [Türkçe](README.tr.md) · [தமிழ்](README.ta.md) · [Tiếng Việt](README.vi.md) · [한국어](README.ko.md) · [Italiano](README.it.md) · [فارسی](README.fa.md) · [Kiswahili](README.sw.md) · [ગુજરાતી](README.gu.md) · [ไทย](README.th.md) · [Polski](README.pl.md) · [Українська](README.uk.md) · [Bahasa Melayu](README.ms.md) · [Filipino](README.fil.md) · [Nederlands](README.nl.md) · [עברית](README.he.md) · [Hausa](README.ha.md) · [ಕನ್ನಡ](README.kn.md) · [മലയാളം](README.ml.md) · [አማርኛ](README.am.md) · [Română](README.ro.md) · [မြန်မာ](README.my.md) · [नेपाली](README.ne.md)

</details>

[官网](https://year.modelcost-ai.com/?lang=zh-CN) · [源代码](https://github.com/Han-1413141/token-year) · [完整指南 · zh-CN](../../README.zh-CN.md) · [许可证 · MIT](../../LICENSE)

Token Year 根据本机保存的 AI 会话记录，生成一份可交互的 2026 年度报告。

找出用量最高的一天，逐小时查看用量变化，了解自己最常用哪些模型。

## 快速开始

请在保存会话记录的电脑上安装 Git、Node.js 24 和 npm。如果要分析首次提问，还需要 Python 3.11 或更高版本。

安装依赖时需要联网。装好后可离线生成报告，无需登录。

```sh
git clone https://github.com/Han-1413141/token-year.git
cd token-year
npm ci
npm start
```

用 Chrome 或 Edge 打开 `my-year/token-year-2026.html`。在热力图上选一天，即可查看每小时的用量。

再次运行时，请换一个新的输出目录。下面的命令会跳过消息内容分析，仍会读取会话事件来统计 Token。

```sh
node cli.mjs --out ./my-year/second --no-text
```

## 统计范围

总量包括记录在案的输入、输出和缓存用量，也包含后台任务。已删除的记录和仅保存在云端的会话可能导致漏计。

按 API 价格估算的费用可能与实际账单有差异。

## 隐私

HTML 和完整 JSON 请留在本机。如决定参加排行榜，请先核对数据，只提交 `my-year/token-year-2026.entry.json` 中的汇总信息。

## 可复制给本地 AI 助手的提示词

请使用能让文件内容和终端输出留在本机的助手。如果助手会把这些内容发到云端，请自行运行命令。

```text
请按 https://github.com/Han-1413141/token-year 的指南，在本机生成我的 2026 年 Token Year 报告。
检查依赖，离线扫描支持的本地会话，打开 HTML。
告诉我 Token 总量、用量最高的一天、用量最多的模型，以及哪些记录未能统计。
不要向外发送我的数据，也不要替我参加排行榜。
```

## 相关项目

[ModelCost](https://modelcost-ai.com/?lang=zh-CN) · [源代码](https://github.com/Han-1413141/ModelCost)
