# 任务统计的计算与核对

[字段表](research-fields.csv) · [任务示例](followup-example.json) · [预览分组](https://year.modelcost-ai.com/research/?lang=zh-CN) · [English](#data-sources-and-limits)

ModelCost 想回答的是，同样一件事，哪种模型更容易做成，算上失败和重试又要花多少钱。先看工作类型和复杂度，再看执行中花了什么，最后核对交付与验收。没有后续消息的任务，不能直接算作一次通过。

## 先在本机生成

```sh
npm ci
node cli.mjs
```

需要 Node.js 24+。有 Python 3.11+ 时，年报默认并行整理任务统计。至少有 10 条合格记录才会生成 `modelcost-summary.json`。使用 `--no-text` 或 `--extra-only` 会跳过这一步。基础年报支持的工具多于任务统计能读取的来源。统计不会调用模型。

| 数据来源 | 统计单元 | 可以说明什么 |
| --- | --- | --- |
| 默认的 Codex 和 Claude Code 日志 | 符合条件的主会话 | 首问类型、模型、用量、可以观察的消息和代码。Codex 的详细回合事件还可反映执行中追加要求、工具失败后的活动和后续反馈 |
| 指定的任务 JSONL | 一行一个任务 | 有记录时可补入调用状态、实付、人工时间、采用、验收与随访 |
| 已有 600 项的 `features.jsonl` | 一行一条离线特征 | 保留可推导的交叉统计。原文件没有逐回合顺序、代码或随访的，无法补回 |
| 由 ModelCost 完整结算导出的 JSONL | 一个已结束的根目标 | 分币种、费用范围比较重试、归属净支出、验收和随访。保留记录方声明的任务类别，绝不反填到事前信息 |

### 任务、费用与后续反馈

```sh
node scripts/prepare-stats.mjs --source tasks --input tasks.jsonl --out groups.json
node scripts/prepare-stats.mjs --features features.jsonl --out legacy-groups.json
```

每次使用新输出路径。任务输入的格式见 [单条样例](followup-example.json)，写入 JSONL 时每条压成一行。重复的任务标识只取第一次，无标识的输入须先去重。不要把同一批会话、导出的特征和账单当作三批独立样本。

将 `taskKind` 设为已有的 ModelCost 类型，如 `bugfix`。有代码时，可在 `code` 放入带 `language` 和 `text` 的样本数组。不要填入密钥。也能直接读取消息中的代码块和有明确成功回执的写入片段。结构化的 `observations` 可描述验证、历史和随访，`delivery` 可描述首份交付、采用情况、交付后人工返工、修复、回滚和接手。没有观察的项留空。观察 3 天不能当作完成了 7 天随访。

需要按 ModelCost 账单核对时，在已安装项目依赖的可信 [ModelCost](https://github.com/Han-1413141/ModelCost) 源码目录执行第一行。以下示例假定两个仓库同级，已在本机准备好 2026 年完整结算。

```sh
node --import tsx ../token-year/scripts/settlement-tasks.mjs --out .local/goals.jsonl .local/record.json
cd ../token-year
node scripts/prepare-stats.mjs --source tasks --input ../ModelCost/.local/goals.jsonl --out goals-summary.json
```

`goals.jsonl` 含精确支出，仅供本机使用。导出器复算净额及分摊，需要单模型、成本归属完整的已结束根目标。结算未提供开始时间，导入时不加 `--year`。不能混合结算和普通任务，不能拿合成结算参与研究。美元、人民币、欧元分别分档。汇总后只能看费用区间与结果的关系。分组使用模型族，无法分辨同族不同版本的支出。中途批准变更的类型只保留为事后声明。自查与独立验收声明冲突时不计独立通过。精确的每次验收成本仍要从[完整结算](modelcost-outcomes.md)计算。

## 如何读懂 789 项指标

`task-features/1.3` 的 600 列顺序保持不变。`modelcost-research/2` 追加 189 列。首问可用的 258 项和其余 531 项分开标记。每行有固定位置，实际可用数量取决于证据。

| 扩展项目 | 列数 | 能回答的问题 |
| --- | ---: | --- |
| 任务细分与目标 | 52 | 首问要求修复、重构还是补测试，是否涉及数据库、异步、界面或性能。支持 26 类声明与 25 类文本标签，同一句可要求多类工作 |
| 代码结构与逻辑 | 31 | 观察到的函数、分支、循环、参数、异步、异常处理和嵌套有多少，多少片段可以分析 |
| 公开函数与 API | 25 | 9 类公开调用各有多少个位置，每类最常见的是哪个，区分用户、助手、明确样本与确认写入的调用数 |
| 执行过程 | 15 | 中途有没有追加要求，工具失败后是否还有成功活动，后续用量和压缩前后如何变化 |
| 后续反馈与交付 | 48 | 纠错和新增要求如何区分，是否通过独立验收、修改后采用，7 天或 30 天内有无重开和迟发缺陷 |
| 成本与结果 | 18 | 重试后有多少通过验收，失败和重试支出是否重叠，有账单时各档支出与结果如何分布 |

**代码分析只在本机发生。** Python 使用语法树，JavaScript 和 TypeScript 使用保守的词法规则。分析器不会执行代码。只分析有依据的片段，最多 32 段。未支持的语言或未能解析的代码不能解释为零复杂度。公开 API 表含 190 个名字，例如 `asyncio.gather`、`JSON.parse` 和 `Promise.all`。按代码中出现的调用位置计数，不能推断运行次数。示例、工具写入和结果被采用是三件不同的事。静态分析可能漏计或误认同名符号。

## 提交前核对

打开年报里的「预览 789 项统计」。可以按字段、类型或公开 API 名称搜索，并展开待发送的完整 JSON。预览只在浏览器中处理。点击确认后才向年报站的 `/api/research` 提交。研究统计与年榜、GitHub 身份和年度对比各自独立。

- 请求体只有版本、来源和分组。每组只包含类别、事前复杂度、模型族、取整后的条数和按固定字典排列的分档计数。公开型号和 API 对应预设档位。自定义函数名、变量名、项目名、路径、密钥、代码、原文、时间戳、任务标识、逐条用量和逐笔账单均不在其中。
- 每组至少 10 条，最多 12 组，按需合并小组。组内条数与各档计数向下取整到 5 的倍数，不足 5 的档隐藏。空数组可能是缺少证据，也可能是计数太少。不能把两列的边际计数相乘来推断同一批任务的结果。只有明确交叉的档位支持联合统计。
- 请求头单独带随机撤回凭据。服务器保存凭据摘要。可以在原浏览器替换或撤回，清除网站数据可能丢失这一能力。提交是自报数据，分组和取整能减少细节，无法证明样本代表所有用户或保证绝对匿名。

可让 Agent 在本机运行 `node --test test/research-*.test.mjs`，再检查 `src/prepare-stats.py`、`src/modelcost_stats/research.py`、`public/research-aggregate.js`、`public/research-schema.js`、`public/research-bridge.js`、`public/research/transport.js` 和 `worker/research.js`。只使用合成数据，检查预览与实际发送的字节一致，测试替换与撤回时使用本地服务。

## Data sources and limits

The standard report builds a local, optional contribution from eligible Codex and Claude Code root sessions. Each session may contain several goals. For task-level work, supply one task per line using the example above. For paid outcomes, export complete ModelCost settlements from a trusted checkout and import them separately. Keep all raw files on your device.

The 789 fields have a stable 600-column prefix. Of the full set, 258 describe the request and 531 concern execution or later evidence. The additional fields cover task subtype, code structure, public API calls, process, follow-up and cost versus outcome. Python is parsed statically. JavaScript and TypeScript use approximate lexical rules. Calls in examples and successfully written patches do not prove execution or adoption. Unknown outcomes stay unknown.

Only confirmed, grouped counts can be submitted. The payload has no free text or per-task rows. Groups contain at least ten records. Counts are rounded down in multiples of five. A separate random browser credential lets you replace or withdraw your summary. The leaderboard, peer comparison and research contribution are independent.
