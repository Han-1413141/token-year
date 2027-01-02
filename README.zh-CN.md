# Token Year · 和 AI 走过的日夜

<details>
<summary>🌐 选择语言 (39)</summary>

[简体中文](docs/i18n/README.zh-CN.md) · [繁體中文](docs/i18n/README.zh-TW.md) · [English](docs/i18n/README.en.md) · [Español](docs/i18n/README.es.md) · [हिन्दी](docs/i18n/README.hi.md) · [العربية](docs/i18n/README.ar.md) · [Français](docs/i18n/README.fr.md) · [বাংলা](docs/i18n/README.bn.md) · [Português](docs/i18n/README.pt.md) · [Русский](docs/i18n/README.ru.md) · [Bahasa Indonesia](docs/i18n/README.id.md) · [اردو](docs/i18n/README.ur.md) · [Deutsch](docs/i18n/README.de.md) · [日本語](docs/i18n/README.ja.md) · [ਪੰਜਾਬੀ](docs/i18n/README.pa.md) · [मराठी](docs/i18n/README.mr.md) · [తెలుగు](docs/i18n/README.te.md) · [Türkçe](docs/i18n/README.tr.md) · [தமிழ்](docs/i18n/README.ta.md) · [Tiếng Việt](docs/i18n/README.vi.md) · [한국어](docs/i18n/README.ko.md) · [Italiano](docs/i18n/README.it.md) · [فارسی](docs/i18n/README.fa.md) · [Kiswahili](docs/i18n/README.sw.md) · [ગુજરાતી](docs/i18n/README.gu.md) · [ไทย](docs/i18n/README.th.md) · [Polski](docs/i18n/README.pl.md) · [Українська](docs/i18n/README.uk.md) · [Bahasa Melayu](docs/i18n/README.ms.md) · [Filipino](docs/i18n/README.fil.md) · [Nederlands](docs/i18n/README.nl.md) · [עברית](docs/i18n/README.he.md) · [Hausa](docs/i18n/README.ha.md) · [ಕನ್ನಡ](docs/i18n/README.kn.md) · [മലയാളം](docs/i18n/README.ml.md) · [አማርኛ](docs/i18n/README.am.md) · [Română](docs/i18n/README.ro.md) · [မြန်မာ](docs/i18n/README.my.md) · [नेपाली](docs/i18n/README.ne.md)

</details>

[English](README.md) · **简体中文** · [日本語](README.ja.md)

[打开年度报告网站](https://year.modelcost-ai.com/?lang=zh-CN) · [ModelCost 官网](https://modelcost-ai.com/?lang=zh-CN) · [ModelCost 源码](https://github.com/Han-1413141/ModelCost/blob/main/docs/i18n/README.zh-CN.md)

从电脑里留下的记录，生成一本可以离线翻阅的 2026 年度 Token 报告。看看你最晚几点给 AI 发过消息，哪天用量最高，最常用的模型陪你走过了多少天。

![年度列车](public/art/cover.webp)

网站和离线年报提供 39 种语言和地区版本，默认跟随浏览器。点击右上角的语言菜单即可切换，也可在网址末尾加上 `?lang=zh`、`?lang=en` 或 `?lang=ja`。切换语言不需要重新扫描，自己填写的手记保留原文。

## 生成自己的报告

在电脑上打开[年报生成页](https://year.modelcost-ai.com/?lang=zh-CN#generate)，点「复制邀请文案」可复制邀请语和这个链接。也可以从手机把链接发给自己，在保存了使用记录的电脑上生成报告。

在有会话记录的电脑上下载或克隆 [Token Year 仓库](https://github.com/Han-1413141/token-year)，进入项目目录。准备 Node.js 24 和 npm。要查看 ModelCost 首问统计，还需在本机安装 Python 3.11 或更高版本，只用标准库。安装 npm 依赖时需要联网。生成时从本机原位置读取日志，不登录服务，不发送报告。

```sh
npm ci
npm start
```

双击 `my-year/token-year-2026.html`，用 Chrome 或 Edge 查看。按左右键或点击底部站点切换章节。点击用量数字显示完整整数，选中热力图后可用方向键逐格查看。点击有用量的日期或按 Enter 打开明细，移动鼠标或用左右键查看小时用量。封面和最后一站都能打开「微信分享」。

同一次扫描还会生成独立的费用年报 `my-year/cost-year-2026.html`。

| `my-year/` 里的文件 | 内容 |
| --- | --- |
| `token-year-2026.html` | 可独立打开的交互式用量年报 · 可选 (`--outcomes`) · 总支出 · 每项验收成本 |
| `cost-year-2026.html` | 年度费用估算 · AgentRates · 可选 (`--outcomes`) · 总支出 · 每项验收成本 |
| `token-year-2026.json` | 完整统计与私人手记 |
| `token-year-2026.entry.json` | 仅包含可自愿上榜的全年用量、模型和使用时间汇总 |
| `modelcost-summary.json` | 789 项统计，分为 31 类 · 可选的脱敏任务摘要 · Python 3.11+ |
| `modelcost-summary.local.jsonl` | 逐条任务摘要及工作项 · 仅在本机查看，请勿上传 |

**模型使用历程** · Token 年报 + 年度费用报告

模型　/　首次使用　/　最后使用　/　有记录的天数　/　Token 用量　/　估算费用

高亮标出有使用记录的日期，时间以生成报告时的本地时区为准。

为防止覆盖原有报告，再次生成时请换一个输出目录。

```sh
node cli.mjs --out ./my-year/second --no-text
node cli.mjs --home /path/to/profile --out ./my-year/another
```

`--home` 指向已有用户目录。默认使用当前系统用户目录和 Codex 的 `CODEX_HOME` 设置。`--no-text` 跳过字频、短句、按首条发言分类及相关日记统计，生成用量仍需从会话文件中解析事件。

### 贡献 AI 任务统计

[600 项基础字段 + 189 项扩展字段。](docs/research-fields.csv) · [统计口径、文字示例与结算导入](docs/research.md)

年报默认在本机汇总 789 项统计，无需另跑命令。程序读取本机 Codex 和 Claude Code 日志，每个符合条件的主会话算一条。生成可提交的 `modelcost-summary.json` 需要 Python 3.11+ 和至少 10 条合格记录。使用 `--no-text` 或 `--extra-only` 会跳过摘要。

**确认提交后，ModelCost 会收到 789 项分组统计和你在预览里保留的脱敏任务摘要，用于非公开研究。** 生成和预览都不会自动提交。只想分享统计时，点「移除全部摘要」即可。

在用量或费用年报里点「[预览 789 项统计](https://year.modelcost-ai.com/research/?lang=zh-CN)」。如果预览为空，选择同目录的 `modelcost-summary.json`。展开「让 Agent 审计上传方式」可复制审计提示词。

- **分组统计**按来源、任务类别、事前复杂度和模型族汇总任务细类、代码结构、工具调用、重试、用量、费用和验收结果。可识别的公开模型版本和公开 API 名称也会分档计数。
- **同一任务的组合计数**保存在 v2 各组可选的 `group.links` 中，不改变 789 列。本机按 16 种预设配对核对费用、过程和结果。例如，可以看到首次验收通过的任务中，有多少项成果经修改后才采用。只统计同一条记录中两项都有值的组合。每组内同一组合至少 5 条才保留，计数向下取整到 5 的倍数。不会发送逐笔账单或任务标识，也不与具体摘要一一对应。旧文件仍可使用。
- **脱敏任务摘要**在本机为每个纳入统计的任务或主会话生成一段。即使两段文字相同，也分别保留。草稿用固定中文词句归纳【目标】【过程】【结果】【投入】，不复制对话、命令、路径、标识、报告或日志原文。请核对具体目标、约束、后续要求、工具顺序、失败与修正、最后一次操作的结果、交付、独立验收和随访。摘要只关联统计组，不关联账号或逐条指标。
- **同一任务里有多件事时**，除整体摘要外，程序还会分别概括能从记录中区分的工作项。比如整理订单和比较复购率会分别说明。工具调用不单算任务，费用和整体验收只在原任务上统计一次。每段可附 1 至 64 个工作项（`units`），每项 4 至 300 个字符，可单独移除。
- **核对摘要时**可用自己的语言修改、删除，或选组补写。在「补充结果」中选择的验收与采用情况会作为本人说明用中文写入摘要，不会增加独立验收证据，也不会改变费用或组合计数。
- **提交前**请删除人名、客户名、内部项目名和可能暴露身份的细节。请勿粘贴对话、代码、路径、链接、密钥、账号、精确时间、账单或完整年报。自动检查可能漏掉敏感信息。核对待发送的 JSON，如保留文字，统一勾选一次核对声明，再点「确认提交」。

v2 的 `briefs` 可选。每段正文限一行纯文字，12 至 900 个 Unicode 码点。分组统计最多 256 KiB，含摘要的完整 UTF-8 JSON 最多 8 MiB。最多纳入 100 万条记录，每组至少 10 条。组内条数及各档计数向下取整到 5 的倍数，不足 5 条的计数隐藏。`[]` 表示缺少记录或未达门槛。接收方能看到每组保留的摘要数。若全部保留，摘要数可比取整后的任务数多 0 至 4 条。旧版 600 项统计文件仍可使用。

`modelcost-summary.local.jsonl` 逐条保存本机摘要，请勿上传。记录少于 10 条时不生成提交文件。若加入全部摘要后超过 8 MiB，`modelcost-summary.json` 只保留分组统计。

参与自愿，不影响年度榜单。统计和文字一起替换或撤回。凭据单独保存在本浏览器，清除网站数据或失去对此浏览器的访问权限后，可能无法再管理提交内容。

### 把这段提示词发给 AI 助手

> 请用 https://github.com/Han-1413141/token-year 生成我的 2026 年 Token 和费用年报。按 README 准备 Node.js 24 和可选的 Python 3.11+，运行 node cli.mjs，汇总所有可用 AI 工具的会话和归档，去重后保存两份 HTML、统计 JSON 和 token-year-2026.entry.json。帮我回顾总用量、模型使用历程、记录到的套餐、最忙一天的任务和主力模型、昨日高峰，以及我本人最晚发消息的日期、时刻和当时在做什么。助手转交和定时任务单列。结合上下文，用 --memories 和新目录补充简短的任务手记。再看看常用语、首问特征、思考强度和 VBTI，按 AgentRates 公开价格估算人民币费用。打开两份年报，给我 token-year-2026.html 和 cost-year-2026.html 的本地链接。是否上榜由我自己决定。

### 每个人的手记怎么生成

直接运行 `npm start` 即可。程序主要用本机的中英文关键词表识别发言里的任务和细节，其他语言的识别范围有限，能找到多个时刻时会生成可展开的时间线。只保留预设的主题、细节词和时刻，不会把整段对话拼进手记。自动归纳会标出来源，关键词有可能误判。

- **发言**只记录直接输入。如果最后一句是“继续”之类的简短追问，会在同一个工具、同一段对话里向前找最近 12 小时的线索。跨过零点时可回看到前一晚 18 点。有时刻却没有可核实的主题，就只显示时刻。
- **峰值**先按用量找到最高日，再从这一天各工具中能归类的本人消息里选出最常谈的两个主题。每条只归入一个主题。提及次数不能用来分摊 Token。
- **幕后**单列助手交接或定时触发的工作。有明确时间才显示。只有分时用量时仍可查用量日历。
- 上述文字分析支持 Codex、Claude Code、WorkBuddy、DSH、OpenCode、MiMo Code 和 SClaw。仅保存用量的工具可以参与总量、日历和峰值统计。手记也可以进一步补充细节。

### 补充经过核实的故事（可选）

先生成一次报告，核对完整 JSON 中的 `activity.latestMessage`、`activity.background`、`peak` 和 `dates[peak]`。对照原记录，用下面的格式保存脱敏摘要。只填有记录的部分，至少填一则。这里用虚构的故事说明格式。

```json
{
  "latest": {
    "date": "2026-03-08", "minute": 85, "client": "codex",
    "title": "一列停不准的小火车",
    "summary": "旅途地图只差最后几像素。调整了站牌的坐标，小火车终于停在了灯下。",
    "steps": [["01:12", "把动画放慢，找出列车开始偏离的位置。"], ["01:25", "改用站牌中心定位，重新试跑。"]]
  },
  "background": {
    "date": "2026-04-06", "minute": 167, "client": "dsh", "kind": "relay",
    "title": "最后一批老照片",
    "summary": "两个助手交接了整理相册的工作。模糊不清的时间戳留待确认。",
    "steps": [["02:47", "第二个助手接过了相册清单。"]]
  },
  "peak": {
    "date": "2026-08-15", "total": 2000000,
    "title": "整理旧相册的周六",
    "summary": "先挑出重复照片，再对照车票给相机校时。",
    "steps": [["10:00", "合并几批重复的照片。"], ["15:10", "给相册选好封面。"]],
    "groups": [["照片整理", 1200000], ["相册页面", 500000]]
  }
}
```

在项目目录运行下面的命令。

```sh
node cli.mjs --memories .local/story.memories.json --out my-year/with-notes
```

请将文件路径换成实际位置，原来使用的 `--home`、`--extra` 等参数也一同带上。日期、分钟、工具、后台事件类型或高峰日总量与重新扫描的记录不符时会停止，避免把故事配错。`--no-text` 与 `--memories` 不能同时使用。

- `minute` 是从本机自然日零点起的分钟数。`latest` 只写本人直接输入。`background` 只写「幕后」，`kind` 取自报告的 `relay`（任务交接）或 `schedule`（定时触发）。旧版标有 `relayed` 的手记需要核对新记录、移除该字段并重新归类。两类时间线都不能晚于记录时刻。凌晨五点前的记录可用 `前晚 22:40` 等形式补上前一晚 18:00 以后的背景。
- 标题最多 24 字，摘要最多 110 字。可选 `steps` 按时间先后写 1 至 4 条，每条最多 124 字。高峰日有时间线时可加 `groups`，最多列 3 组互不重叠的任务用量，组名不能重复，每个最多 20 字。先按响应去重，再把同一天的子任务沿父线程归回主对话。归属不明的部分不要分摊。程序校验字段和合计上限，不替作者验证事实。
- 手记会随完整 HTML 与 JSON 保存。微信分享图、上榜文件和 VBTI 单日日记不含手记。

## 能读哪些工具

本项目通过 [Tokscale](https://github.com/junhoyeo/tokscale) 4.30.0 的离线模式读取其客户端列表，包含 Claude Code、OpenCode、DeepSeek Harness、Cursor、Gemini CLI、Copilot、Antigravity、Qwen、Kimi、Trae、WorkBuddy 等。取各工具的日汇总和小时汇总，按同日比对，两份不累加。Synthetic 是从其他客户端识别的渠道，不单列相加。Codex 和 SClaw 走单独的本地解析器。

- Codex 同时查看 sessions、archived_sessions、压缩归档及迁移的日期目录。优先用逐响应记录，按响应 ID 去重。同一会话已存在逐响应记录时，忽略旧版快照。只有旧格式的会话回退到 token_count，跨版本混合、日志缺损或没有 ID 时可能少计或重复。
- 统计会话里可见的输入、输出和缓存等用量，已经包含在总数中的推理或缓存不再累加。后台任务和子代理也会产生记录。这里显示的是工具报告的用量，不能直接换算成账单。
- 云端历史、未缓存的 Cursor 记录、未保存用量的工具及被清理的文件可能缺失。首次读取大型历史记录需要一些时间，请等命令完成。其他工具可用下方格式补充。

### 补充其他 Harness

每条记录提供带时区的时间、工具、模型和已经算好的 Token 总量，不需要正文。请只补充自动扫描没有覆盖的记录，导入文件与自动扫描之间不做推测性去重。

有套餐记录时可填 `subscriptionPlan`。两份报告会列出每种套餐的使用日期、活跃天数和用量。要估算费用，请附上 `tokens`。各分项不能重复，合计须等于 `total`，省略的分项按 0 计。只有总量的记录仍计入用量，但不计价。

```json
[{
  "timestamp": "2026-12-30T21:20:00+08:00",
  "client": "My CLI",
  "model": "gpt-6.3-astra",
  "subscriptionPlan": "Pro",
  "total": 182900,
  "tokens": {
    "input": 10000,
    "cacheRead": 170000,
    "cacheWrite": 0,
    "output": 2500,
    "reasoning": 400
  }
}]
```

```sh
node cli.mjs --extra usage.json --out my-year/combined
node cli.mjs --extra usage.json --extra-only --out my-year/import
```

## 数字怎么读

1 兆按 1 万亿计算，等于 1,000 B。1 B 是 10 亿，1 M 是 100 万，1 K 是 1,000。排名以未舍入的整数为准。

- **日期**按本机时区计算。全年固定为 2026 年，昨日指生成当天的前一日。22 点到次日凌晨 5 点之间有记录算一个夜晚。跨过零点的两部分归并到同一晚，按开始的日期归属年份。晨间记录只进入所属年份的用量。
- **同行**按模型 Token 量排序。厂商由模型名称归类，首尾版本据记录日期显示。同一天仅有按日记录时，不推断精确先后。套餐按工具分别统计，以记录中可识别的套餐标签为准。天数代表观察到该记录的日期数，多种套餐同一天可能重合。点击「查看套餐」可按标签查看各自的首尾日期与版本。模型切换时会改变星座轨迹，部分厂商和版本共用背景或立绘。
- **汉字**仅在本机汇总 Codex、Claude Code、OpenCode、MiMo Code、WorkBuddy、SClaw、DSH 可识别的用户消息，尽量排除工具内容、系统注入及代理消息。粘贴材料或没有标记的自动消息可能影响结果。字频只保留出现最多的一个字及次数。对于不超过 1,000 字符的可识别消息，还会统计重复出现的 2–18 字纯汉字短句。同一句在每条消息内只计一次，仅将最高频短句和次数留在私人年报里。使用 `--no-text` 可跳过这项统计。
- **工作手记**按每个 Codex 主线程第一条可识别发言的关键词归类，描述方向，不作为已完成任务数。思考强度、计划或任务等协作模式按有明确标记的主线程轮次统计。只有找到显式标记时才显示相应档位。工具调用和已标明的子代理活动单列。
- **最晚发言**按本机时间把 05:00 到次日 04:59 排成一天，展示实际发送日期，同一分钟取较近的一天。只比较 2026 年有发送时刻的直接输入。凌晨发言天数按 00:00 至 04:59 的自然日去重。只有同一轮 Codex 的型号明确且一致，才写出该轮型号。没有可用发言或指定 `--no-text` 时跳过这一页，绝不用用量时间代替发言时间。
- **幕后**单列能核对的助手交接、定时任务中最晚的一次。先检查主对话、来源字段和自动化标记。Codex 的非交互式 exec、子代理、无界面任务等不算个人发言。针对一些客户端把接收的指令也标成 user 的情况，先在内存中索引 Codex 向其他工具发送任务的指令，再核对接收工具、可用的会话标识、先后时间（10 分钟内）和消息内容。短句需匹配发送参数，较长的消息按归一化后的完整内容核对。按接收时间逐条配对，避免把下一次相同的本人发言也算成交接。只标有 RPC 编号不能判定来源。日志或标记缺失、很短的转交内容、使用其他脚本时可能漏判。用量仍归入相应的自然日。工作记录只表明有任务交接或触发，不代表任务已完成。
- **用量最高的一天**按自然日合计，跨工具合并同名模型。日均只计算有用量的日期。并列最高先展示较早的日期或小时。点击「看看其他高峰日」可查看用量最高的五天。每个有用量的日期都可从全年热力图进入明细，查看模型、工具和当天在全年排第几。小时合计与日汇总一致才画分时图，只有型号明细覆盖了整个小时的用量才显示该小时的主要型号。具体时刻和每日精确用量留在本机报告和完整 JSON，不写入上榜文件、微信图片或二维码。主动勾选「全年热力图」后，微信图片会显示每天的相对用量。
- **AI 伙伴**从右上方进入经典立绘图鉴，共有 14 个模型系列。同行页和图鉴使用同一份透明立绘。DeepSeek 固定展示蓝白长裙、右侧鲸尾的经典形象。未识别的模型保留用量。

## 人民币等值

两份报告都用 [AgentRates](https://rates.modelcost-ai.com/) (`agentrates@0.3.0`, `2026-12-28.20`) 的离线价库，按有记录的用量分项和标准基础档 API 标价估算。缓存写入按短期标准计价。费用年报按月、日、模型、工具和费用项目汇总。所有已记录的用量都计入全年总量，费用只汇总有计价依据的部分。汇总记录不能还原每次请求的条件，因此不套用长上下文、分时或加速档价格。估算不叠加工具回传金额或套餐实付，实际支出以账单为准。

[人民币汇率中间价](https://www1.xinhuanet.com/fortune/20261231/84274289c8bb42bdbfc99fe53ad90667/c.html) · 2026-12-31 · 1 USD = 6.6988 CNY

报告中的估算金额只含已计价部分。明细里的全年试算以这部分的平均价为默认值，用户可更改综合单价。未计价部分的模型和缓存比例可能不同。

## 性价比与习惯

### 同等用量标价榜 · 仅在本机

按你已计价的输入、缓存读写和输出比例，比较每百万 Token 的人民币标价。缓存写入用各厂商默认短期价。价格不代表回答质量。

**我的使用习惯** · 活跃天数 · 使用过的模型数 · 主力模型用量占比 · 最忙一天的用量占比

**下一次可以试试** · 把重复的长材料放在提问开头，变化的需求放到最后。对照下一次的缓存命中率。挑几项同类型任务交给两种模型，用相同的验收标准，记下重试次数和总成本。

### [任务类别与复杂度](https://year.modelcost-ai.com/?lang=zh-CN#tasks)

每个 Codex 主会话以年内最早的本人提问归类。事前复杂度结合任务类别、分析深度、分步、验证、篇幅和代码估计，中英文规则覆盖较好。

**任务类别** · 编程 · 写作 · 研究 · 数据 · 数学 · 翻译 · 规划 · 创作 · 支持 · 操作 · 信息查询 · 其他

**首问复杂度** · 低 · 中 · 高 · 未分类

按会话归组的用量和标价仅含能关联的主会话记录。后续可能换题，多模型会话可出现在多行。追问和重做表示需求信号。

**[任务执行](https://year.modelcost-ai.com/?lang=zh-CN#execution)** · 单轮时长中位数 · 工具调用 · 工具明确报错 · 子代理回合 · 切换至此模型

来自 Codex 已记录的执行事件。耗时可能包含等待，回合结束不代表通过验收。空白表示没有足够的记录。 只统计本人在 Codex 主会话的后续发言。一次发言可以有多个意图。提出核验要求或表示确认，不能证明任务已通过验收。

### [同类任务对比](https://year.modelcost-ai.com/?lang=zh-CN#business)

模型 · Harness · 套餐

每次只换一个条件，按每项验收成本从低到高排列。成本含失败、放弃和重试。一次通过要求首次尝试就通过验收。 只比较同组已记录的结果，不能保证换用后的效果。

- [导入 ModelCost 验收记录](docs/delivery-boards.md) · `--delivery-boards`
- [按周和月回顾用量与费用](docs/period-report.md) · `scripts/period-report.mjs`
- [ModelCost Stats · 600 (207 + 393)](docs/feature-report.md) · `scripts/feature-report.py`
- [OpenCost Stats 0.5.0 · pool-v1](docs/pool-report.md) · `scripts/pool-report.py`

从本地用量与费用报告生成周报、月报和用量预测。不会上传文件。

### [社区实测榜](https://year.modelcost-ai.com/?lang=zh-CN#community)

每个方案限同一月份、同类任务和相同验收条件，至少 20 项任务、5 个来源，单一来源占比不超过 35%。只看已核验的社区汇总。 这里只展示公开汇总。查看个人相对位置，请选择「和其他人比」。

**和其他人比** · 至少有 20 条已判定首问时，可选择分享类别数、高复杂度占比和样本数。不会发送各类名称、具体任务或聊天。 参与比较的首问需要同时识别类别和复杂度。

### 每项验收成本 · 可选

[导入 ModelCost 验收记录](docs/modelcost-outcomes.md) · `--outcomes`

有完整的费用和验收记录时，先按指南从 ModelCost 导出汇总文件，再运行下方命令。只比较同组任务。用包含失败、放弃和重试的总支出除以验收通过的任务数。没有任务通过时只显示支出，每个模型不足 10 项时请谨慎解读。

```sh
node cli.mjs --out my-year/with-outcomes --outcomes ../ModelCost/.local/outcomes.json
```

### 你怎样交代任务

本机汇总最多涵盖 168 个字段，含 12 个基础字段和其余可判断的扩展字段。首问画像按 10 个维度分别统计，缺少依据的维度不显示。比例只计入有依据的记录，同一条首问可以同时符合多个维度。

给出材料或举例 · 分步骤或指定先后 · 明确验收条件 · 限定改动范围 · 要求先确认或限制操作 · 指定交付形式 · 要求核对来源 · 对比方案或权衡取舍 · 要求多轮修改 · 允许自主决策

[本地汇总字段](src/request-stats.py) · 导出本地指标 · `modelcost-local-2026.json`

### [2026 年度对比](worker/peers.md) · 匿名对比

自愿参加 ModelCost 年度对比。与公开年榜相互独立。在本机选好汇总数字并预览，跳转到网站确认后才上传。不会发送聊天、文件、账号、精确费用或日期。

- 必选 · 活跃天数 · 使用过的模型数 · 主力模型用量占比 · 最忙一天的用量占比
- 可选 · 输入缓存命中率 · 你的平均单价 + 输出占比 + 计价覆盖率 (≥ 90%) · 写明验收条件的首问比例 + 首问样本 (≥ 10)

**和其他人比 → 预览对比数据 → 确认上传并对比**

每项至少需要 10 条其他记录。均价仅比较计价覆盖率至少 90% 且输出占比同档的记录。结果显示其他参与记录中该项数值低于你的占比，按 10 个百分点取整。自愿样本不代表所有用户，高低不代表好坏。

参与后可看自己的同组位置。可以在此浏览器更新或撤回，清除站点数据会失去管理凭据。

保存对比文件 · `modelcost-compare-2026.json` · [管理对比记录](https://year.modelcost-ai.com/?lang=zh-CN#peers)

## ModelCost 与 VBTI

首页点「什么是脱敏摘要？」即可试用一张虚构工作卡。在「怎样用 ModelCost 比较成本？」中查看工作贡献与私人日记的区别。打开这两页、切换类别或保存日记都不提交数据。

年报复用了 [ModelCost Stats](https://github.com/Han-1413141/ModelCost/blob/main/modelcost-stats/i18n/README.zh-CN.md) 0.5.0 的本地提取代码，字段版本为 `task-features/1.3`。600 个字段中，207 个只使用请求发起时可得的证据。单任务版本还能读取执行、费用、验收等记录。年报按 Codex 主对话汇总首问，每段取当年最早可辨认的发言，沿用本项目的清洗规则，至多取前 8,192 个 UTF-16 代码单元。通过本机管道交给 Python，年报保存 12 个布尔特征的命中和可判断数量、对话数、截短数与版本信息。这些特征可同时出现，不能据此判断交付成功。缺 Python 或解析失败时仍会生成基础年报。使用 `--no-text` 就会跳过该步骤。

源码中的 `src/modelcost_stats/` 仅包含本地计算依赖，遵循 [OpenCost contributors 的 MIT 许可](public/opencost.LICENSE.txt)，网页构建不包含 Python 源码和本机统计。用真实业务比较费用时，请另行选取工作内容与验收标准相近的任务，在 ModelCost 客户端核对贡献字段、费用依据和分享范围。

本地复用 [ModelCost 的 VBTI 规则](https://github.com/Han-1413141/ModelCost/blob/main/docs/vbti.md)，使用有证据支持的代理、轮次、深度和工具指标，不能替代完整测评。可以直接到 [VBTI 页面](https://modelcost-ai.com/vbti/test/?lang=zh-CN) 体验测评，或查看 [ModelCost 首页](https://modelcost-ai.com/?lang=zh-CN)的成本比较与脱敏摘要。

需要把数据用于自己的 VBTI 反馈时，在年报里选一天，预览、导出 ModelCost 私人日记。只带当天的 Codex 汇总计量。可自行勾选少量已核对的任务类别。默认不带任务，不传对话、路径、账号、会话标识、用量或金额。导出文件包含日期、时区和计量。

将导出的 JSON 交给 [ModelCost 官方客户端](https://github.com/Han-1413141/ModelCost/blob/main/docs/i18n/README.zh-CN.md#contribute)，按页面提示用 `journal-prepare` 本地验证。只有本人确认预览和存储范围后才可另行提交。此流程独立于榜单。

## 公开与分享

- 年报 HTML 内嵌图片和脚本，禁用网络数据请求。微信分享有「月夜列车卡」和「AI 伙伴卡」。伙伴卡优先选用最常用模型对应的经典立绘，也能在 14 位伙伴间切换。角色可独立选择，不代表使用过该模型。立绘有独立的署名与非商业使用条件，详见下方素材说明。
- 卡片默认展示缩写后的全年总量、活跃天数和邀请二维码。公开型号或可识别的系列、活跃夜晚、热力图都要自行勾选。分享前请检查预览。用「复制图片」写入系统剪贴板，在微信聊天窗口粘贴，或用「保存 PNG」导出 1200 × 1600 的图片。程序不会自动发给好友。
- 邀请二维码由本机生成，只编码年度报告网站首页的 HTTPS 地址。扫码人可以查看生成说明、在自己的电脑上生成报告。二维码不含分享者的统计、文件位置、账号、日记或榜单凭据。
- 双击年报，在封面点「直接上榜」。年报只把三类汇总传给新打开的榜单页面预览，点「确认上传并上榜」才会向接口提交。页面同时提供「年度榜单」入口，支持更新和撤回。浏览器拦截弹窗时，可在榜单中选择同目录的 `token-year-2026.entry.json`。文件在浏览器内解析，服务器只接收确认后的字段。
- 默认展示全年 Token 总量、Token 最多的单个型号及其用量、全年活跃天数。有明确记录时附带 Codex 主回合累计运行分钟数，含等待，并行回合分别计时。没有对应记录就跳过。模型名仅从公开清单中选择，其他名称只显示可识别的系列。可取消模型、使用时间两项的勾选，只传总量。更新时沿用上次公开的范围。具体日期、聊天、常用语、费用、任务分析和 ModelCost 采集字段不进入榜单。
- 榜单默认匿名，数据由本人填报，按全年 Token 总量排名。使用同一浏览器更新或撤回，清除站点数据后会失去管理凭据。详细说明见 [榜单说明](worker/README.md)。
- 默认公开随机代号和精确总量。网络请求仍需由托管方处理，应用不保留 IP。排名只反映自愿提交的记录，无法保证一人一条或验证账单。

### [在榜上展示 GitHub](worker/identity.md) · 可选

默认匿名。确认后，所有人都能看到你的 GitHub 用户名和上榜数据。你可以随时取消展示。

在榜上展示 GitHub → 登录 ModelCost → 登录后重新检查 → 确认公开 GitHub 用户名

**移除 GitHub 展示** · 隐藏用户名后仍然在榜。更新上榜数据会清除署名，需要重新确认才能展示。

## 本地开发

```sh
npm test
npm run dev
npm run build
```

开发页默认在 `http://127.0.0.1:4326/`。本地版用内存 SQLite 执行 Worker 的同一份 SQL，重启清空。`npm run demo` 只生成固定的虚构示例。构建命令校验 Cloudflare Build Output 并打包含公开页面和榜单服务的产物，不会部署。自托管详见[部署说明](worker/README.md)。默认 Worker 名为 `modelcost-token-year`，D1 名为 `modelcost-year-2026`。请设置 `cloudflare.config.ts` 中的数据库和限速命名空间。更换年报域名只需修改 `public/site.js` 里的 `reportHost`，填入完整主机名，不带协议、路径或参数。二维码、年报跳转与 Cloudflare 自定义域名共用这个设置。改动后重新构建网站、生成本地年报，并重新导出分享图。已保存的 HTML 和 PNG 仍会指向原域名。初始化 D1 后按编号执行 `migrations/0001.sql` 到 `0008.sql`，旧库仅补未应用的迁移。Cloudflare CLI 使用 `cf deploy --prebuilt` 发布。

## 素材与许可

代码和原创风景插画使用 [MIT](LICENSE)。风景由 AI 生成。第三方素材保留原许可。

- 经典立绘出自 [ZipZipPipe《AI 娘化》](https://www.pixiv.net/artworks/148186519) 和[续作](https://www.pixiv.net/artworks/150718881)，鲸鱼娘原型由上善无形设计，MiMo 兔娘来自[甶丶](https://github.com/lmy414/ai-girl-stickers/issues/35)。保留来源与署名，非商业使用。各图的授权范围、生图去底及转码说明和上游透明版来源见[立绘说明](public/portraits.LICENSE.txt)，请勿将整套角色按 MIT 分发。
- 本地 VBTI 排序与角色图集来自 [OpenCost contributors](https://github.com/Han-1413141/ModelCost/tree/6cbcbd219098df8e6e33e016e0a159a131f15448/shared)，见 [MIT 声明](public/opencost.LICENSE.txt)。
- 二维码使用 [qrcode-generator 2.0.4](https://github.com/kazuhikoarase/qrcode-generator)。`public/qrcode.js` 是该版本的 `dist/qrcode.js`，见 [MIT 声明](public/qrcode.LICENSE.txt)。
- 图标选自 [Lobe Icons](https://github.com/lobehub/lobe-icons)，见 [MIT 声明](public/icons.LICENSE.txt)。品牌名称及商标归各自权利人所有。
