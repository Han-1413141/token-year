# 任务统计与脱敏任务摘要

[字段表](research-fields.csv) · [任务示例](followup-example.json) · [预览统计与文字](https://year.modelcost-ai.com/research/?lang=zh-CN) · [English](#data-sources-and-limits)

ModelCost 想回答的是，同样一件事，哪种模型更容易做成，算上失败和重试又要花多少钱。先看工作类型和复杂度，再看执行中花了什么，最后核对交付与验收。没有后续消息的任务，不能直接算作一次通过。

**确认提交后，ModelCost 会收到 789 项分组统计和你在预览中保留的脱敏任务摘要，用于非公开研究。** 分组统计可包含同一任务中两项指标的组合计数。移除所有摘要后，只提交统计。生成和预览均不会自动提交。

## 先在本机生成

```sh
npm ci
node cli.mjs
```

需要 Node.js 24+。有 Python 3.11+ 时，年报默认并行整理任务统计。使用 `--no-text` 或 `--extra-only` 会跳过这一步。基础年报支持的工具多于任务统计能读取的来源。统计不会调用模型。

研究统计逐个扫描会话文件，直接导入的任务 JSONL 按行读取。扫描文件总数和导入任务总数没有固定上限。单个会话文件的大小、行数和单行长度仍有检查，遇到超限或损坏的会话会整条跳过。用下方独立命令可以查看纳入和跳过的数量。

| 文件 | 内容与用途 |
| --- | --- |
| `modelcost-summary.local.jsonl` | 本机逐条存档。每个纳入的任务或主会话各占一行，相同文字分别保留。仅供本机查看，切勿上传。 |
| `modelcost-summary.json` | 供预览和自愿提交。至少 10 条合格记录且能形成有效统计组时才生成。通常含全部摘要和工作项。若整份文件将超过 8 MiB，则只含分组统计，全部文字仍留在本机存档中。 |

两份文件都要妥善保管。接收方能看到保留的摘要条数。例如，一组有 13 条任务，分组统计只显示 10 条，保留所有摘要会让接收方看到这组有 13 段文字。只想提供取整后的统计，可在预览中移除所有摘要。

| 数据来源 | 统计单元 | 可以说明什么 |
| --- | --- | --- |
| 默认的 Codex 和 Claude Code 日志 | 符合条件的主会话 | 首问类型、模型、用量、可以观察的消息和代码。Codex 的详细回合事件还可反映执行中追加要求、工具失败后的活动和后续反馈 |
| 指定的任务 JSONL | 一行一个任务 | 有记录时可补入调用状态、实付、人工时间、采用、验收与随访 |
| 已有 600 项的 `features.jsonl` | 一行一条离线特征 | 保留可推导的交叉统计。原文件没有逐回合顺序、代码或随访的，无法补回 |
| 由 ModelCost 完整结算导出的 JSONL | 一个已结束的根目标 | 分币种、费用范围比较重试、归属净支出、验收和随访。保留记录方声明的任务类别，绝不反填到事前信息 |

### 额外生成本机统计（可选）

```sh
node scripts/prepare-stats.mjs --year 2026 --insights --out groups.json
```

独立命令的三种输入都可加 `--insights`，额外写出 `groups.insights.local.md` 和 `groups.insights.local.csv`。前者是阅读版，后者是 UTF-8 长表。使用新的输出名，报表同名时拒绝覆盖。它们按实际纳入的记录统计，含小组的精确计数，**仅限本机，不要上传**。开关不改变候选 JSON、逐条存档、统计字段或年报。至少有 1 条有效记录就能生成本机报表；不足 10 条时仍不会生成可分享文件。

1. 先查“工作项覆盖”和“零项线索”。未识别不等于没有工作。仅在本机汇总每条零项记录最先命中的线索：缺少可分析用户轮次、明确撤销、未获得正文（另区分屏蔽或截断）、仅互动、询问或方案、请求或动作词、首问材料、其他。分项在分享前的文字检查中全部被滤除另列。它们是诊断线索，不是意图真值。
2. 查看“工作项来源”区分只在首问、只在后续、二者都有。角色、动作、角色×动作及动作共现允许多选，各组内同一条只计一次。动作共现无方向；同一动作出现多次不重复计数。首问类别和复杂度不随追加改变。
3. 比较样本构成。对互斥分层（包括未知）算所有组的占比绝对差之和的一半，比较“有项”“首问有项”“可比投入”等子样本与全部记录。单位为百分点；0 表示在该分层下构成相同，不是准确率。不要把不同口径、不同年份的样本直接混为一组。
4. 查清分母。长表每行是一个组的一项指标，用“分层、组别、交叉组别、指标”定位。组内记录数、可读反馈条数在多行重复，不能求和。分母为零时分子和比例留空；分母小于 10 时隐藏比例。净用量与标准积分的“可比总量份额”是该组总量占全体相应可比总量的比值，只在组内外各至少 10 条可比且总量为正时列。
5. 净用量为已记录的输入减去缓存读取再加输出，保留缓存写入。要求输入、缓存读取、输出齐全且未报告用量缺口；有原生回合时另核覆盖与合计。标准积分要求已记录调用都有标准价。两者均排除已知开放回合和用量断点，不含子代理；不代表实付或完整成本。不要把某类工作所在会话的用量全部归到这类工作。
6. 对有工具调用的记录，见到失败是下界，再加状态不完整且未见失败者为上界。不是置信区间，也不是任务失败率。中止、未见结束、恢复、上下文压缩各自取证。后补条件只比较同一主回合内开场未提、追加可读的情形；相邻重复只比较相邻可读纯文本开场，不代表重复计费。独立验收、助手自报、用户反馈与采用互不替代。

### 任务、费用与后续反馈

```sh
node scripts/prepare-stats.mjs --source tasks --input tasks.jsonl --out groups.json
node scripts/prepare-stats.mjs --features features.jsonl --out legacy-groups.json
```

每次使用新输出路径。独立命令的 `--out groups.json` 对应本机存档 `groups.local.jsonl`，若存档已存在，会另存为 `groups.local.2.jsonl` 等文件。存档每行包含 `category`、`difficulty`、`model`、`text` 和可选的 `units`。标签来自预设词表，无法识别或已合并的值可显示为 `unknown` 或 `pooled`。如终端提示存档失败，请核对写入权限、可用空间和文件系统的硬链接支持。

任务输入的格式见 [单条样例](followup-example.json)，写入 JSONL 时每条压成一行。重复的任务标识只取第一次，无标识的输入须先去重。两个不同任务即使生成了相同的摘要也分别保留。不要把同一批会话、导出的特征和账单当作三批独立样本。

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

### 同一任务中哪些情况一起出现

某组有 10 项任务首次验收通过，另有 10 项成果修改后采用，单看两列无法知道有多少任务同时符合这两个条件。程序在本机逐条核对，只在同一条记录中两项指标都有值时，才为对应的组合计数。每条记录仍按原有方式分组。默认日志的一条记录是一个主会话，其中可能包含多个目标。

v2 每个组可带 `links`，即 `group.links`。每项为 `[pairIndex, binA, binB, count]`。前三项依次是下表的配对编号、左侧指标的档位下标、右侧指标的档位下标，均从 0 开始。档位顺序与该组 `columns` 中对应列一致，见[字段表](research-fields.csv)和[统计格式](../public/research-schema.js)。组合计数不增加列，原有 789 列的顺序不变。

| 编号 | 左侧指标 | 右侧指标 | 对照内容 |
| ---: | --- | --- | --- |
| 0 | `value_billed_review` | `after_adoption` | 美元账单和独立验收结果与实际采用情况 |
| 1 | `value_standard_review` | `after_first_acceptance` | 标准积分和独立验收结果与首次交付的验收结果 |
| 2 | `value_goal_usd` | `value_goal_assessment` | 美元结算的净支出、重试、验收结果及评定依据 |
| 3 | `value_goal_cny` | `value_goal_assessment` | 人民币结算的净支出、重试、验收结果及评定依据 |
| 4 | `value_goal_eur` | `value_goal_assessment` | 欧元结算的净支出、重试、验收结果及评定依据 |
| 5 | `value_goal_assessment` | `value_goal_followup` | 验收依据与完整随访期内的重开、延迟缺陷记录 |
| 6 | `after_first_acceptance` | `after_adoption` | 首次交付的验收结果与实际采用情况 |
| 7 | `after_first_acceptance` | `after_manual_takeover_count` | 首次交付的验收结果与任务中人工接管次数 |
| 8 | `after_adoption` | `after_post_delivery_rollback_count` | 采用情况与交付后回滚次数 |
| 9 | `after_adoption` | `after_delayed_defect_count` | 采用情况与完整随访中发现的延迟缺陷数 |
| 10 | `value_tool_failure_review` | `after_adoption` | 工具失败和独立验收结果与实际采用情况 |
| 11 | `value_correction_standard` | `turns_user_led` | 后续纠错和标准积分与有用户输入的回合数 |
| 12 | `value_tool_failure_standard` | `process_failed_tool_same_kind_later_n` | 工具失败和标准积分与失败后另有同类工具成功的次数 |
| 13 | `value_tool_followup_load` | `after_correction_only_n` | 失败后的工具成功记录和净用量与只纠错未加项的回合数 |
| 14 | `task_kind_text` | `value_correction_standard` | 首问识别的任务类型与后续纠错、标准积分 |
| 15 | `after_correction_only_n` | `turns_user_led` | 只纠错未加项的回合数与有用户输入的回合数 |

例如，若同组有 8 条记录同时满足首次验收通过（`accepted`）和修改后采用（`edited`），对应项为 `[6, 0, 1, 5]`。每个组合至少出现 5 次才保留，计数向下取整到 5 的倍数。只有 4 条时省略该项。缺少采用记录时不参与这项配对，也不算作未采用。编号 2 至 5 只适用于真实完整结算。编号 5 还要求目标已通过验收，完成 7 天或 30 天随访，且重开和延迟缺陷的次数均已知，可以为零。

同一组内按配对编号、左档、右档的顺序排列，不重复列出相同组合。分组统计的 256 KiB 空间不足时，程序会跳过该组放不下的整张配对表。没有 `links` 或缺少某项时，不能据此断定计数为零。

组合计数只说明有多少条记录同时落在两个档位，不能确定因果关系。每个组合单独取整，合计可能低于单列计数。同一条记录可参与多种配对，不能跨配对相加求任务数。只发送组内计数，不发送逐笔账单、任务标识，也不能把某段摘要对应到组合中的某一条记录。

### 每条记录怎样生成整体摘要和工作项

草稿按有据可查的内容分段，缺少依据的部分可省略。**【目标】**写首问、约束与后续要求。**【过程】**写操作顺序、失败与修正等关键转折，以及最后一次操作的结果。**【结果】**区分助手在答复中提到的交付物、独立验收、采用和随访。**【投入】**写有记录的费用或用量档位。一次测试返回成功，不能据此认定交付物已通过独立验收。记录不全时，草稿可能漏掉条件或误判结果。

每条纳入统计的记录都有自己的整体摘要。只有结构化数据、缺少可读指令或证据不足时，草稿只写能核实的部分，必要时提示信息不足。自动生成的正文和工作项只用固定的中文词句，不复制对话、命令、路径、标识、报告或日志原文。

首问和后续分别取证。程序会跳过转发、回填、样例和私密载荷，移除编辑器标题、文件名等，仅在有独立指令时保留材料类型。例如，“这个脚本为什么失败”是咨询，“修复下载失败”是排障，“开发下载按钮”是开发，不是代为下载。只有附图没有请求，不据此猜测图片内容。正文可以保留材料、约束或问题形式，即使这些线索不足以单列一项。

过程和投入按固定档位描述，不按本批数据排名。主回合数（没有原生回合时参考用户消息数）以 3、8 为界；工具调用量以 8、50 为界；可核净用量以 2 万、10 万 Token 为界；缓存读取占输入比例以 25%、75% 为界，边界值归入较低的一档。末次回复样式只是消息的结构线索；未见结束标记不代表失败。

同一条指令可以包含几件分别可核验的事。程序从用户指令中识别动作、对象和条件，尽量分开说明。后续追加、修订、要求核查或明确换题也可单列。下面的虚构任务先要求按月汇总订单，后来又要求比较新老用户的复购率。两个工作项分别保留汇总周期和比较指标。

```json
{
  "group": 0,
  "text": "【目标】按月汇总订单。后续要求比较新用户和老用户的复购率。",
  "units": [
    ["initial", "summarize", "按月汇总订单。"],
    ["addition", "compare", "比较新用户和老用户的复购率。"]
  ]
}
```

工作项描述要求做什么。列出「执行回归测试」不代表测试已经运行或通过。工具调用不单算新任务，分项也不增加统计条数。费用、用量和整体验收只在原任务或会话上统计一次。即使中途换题，也不能把整段会话的结果或支出分摊给每个目标。没有足够信息分辨工作项时，保留整体摘要，省略 `units`。词表覆盖有限，接近的任务仍可能出现相同文字。

## 提交前核对

1. 在用量或费用年报里打开[研究预览](https://year.modelcost-ai.com/research/?lang=zh-CN)。年报把候选内容传到新开的浏览器页面供你核对。页面为空时，选择同目录的 `modelcost-summary.json`。可按字段、类型或公开 API 名称搜索。
2. 按页核对每段正文、工作项和统计组。可用自己的语言修改、删除或补写正文，单独移除有误的工作项，或删除整段及其分项。展开「补充结果」选择验收与采用情况。所选内容以「【用户补充】」开头，用中文作为本人说明写入摘要，占用同一段的字数。它不会新增独立验收证据，也不会改变费用或组合计数。
3. 删除人名、客户名、机构和内部项目名，以及能间接识别个人或项目的细节。不要粘贴原文、代码、路径、链接、账号、密钥、精确时间或账单。自动检查可能漏检，即使分组已取整，文字与组别组合起来仍可能暴露身份。拿不准时删除该段。
4. 展开待发送的完整 JSON。若保留文字，逐段读完后统一勾选一次核对声明，再点「确认提交」。只想分享统计时，先移除所有文字并核对 JSON 中已无 `briefs`。预览中的修改不会改写本机原文件。

确认后，浏览器将分组统计和保留的文字一起提交到年报站（`POST /api/research`）。研究提交与年榜、GitHub 署名和年度对比相互独立。用原浏览器可以查询最近一次已确认的回执（`GET /api/research`）。回执只显示保存状态、组数和任务数。浏览器将待确认的提交与上次成功提交分开记录。如果新提交未保存，仍可找回上次成功的回执。

浏览器按最终发送的紧凑 JSON 计算 SHA-256 指纹，为每份不同的内容生成随机凭据（UUID v4），在本机保存指纹和对应的凭据。内容指纹只留在本机。请求头会携带凭据，服务器保存凭据的哈希值，另用与凭据绑定的校验值核对重试内容。只要保留这个浏览器的网站数据，重试相同内容时就会沿用对应的凭据，避免重复保存。

升级后，首次成功提交前仍可用原浏览器查看旧版回执。旧版未保存内容指纹，升级后首次确认提交会生成新凭据。

服务器先校验请求，再用 gzip 无损压缩每份新提交的完整 JSON。解压后能逐字节还原原始内容。提交大小按压缩前的 JSON 计算。旧数据沿用原来的存储格式。详见[存储与迁移说明](../worker/README.md#private-storage-and-migration)。

### 统计组与文字如何对应

请求体含版本 `version`、来源 `basis` 和统计组 `groups`。旧版 600 列的 v1 文件和不含 `links` 的 v2 文件仍可预览和提交。v2 除组内可选的 `links` 外，还可带顶层数组 `briefs`。下面是手工编写的虚构示例，仅展示文字部分。

```json
{"briefs":[{"group":0,"text":"任务要求修复重复导入且保持表格格式。先用测试工具复现问题，再修改去重规则。首次复测遗漏空行，补上检查后由他人验收通过。后续是否重开尚无记录。"}]}
```

- `group` 是 `groups` 中从 0 开始的下标。示例对应第一组。每段含组别、正文和可选工作项，没有任务标识、逐条指标、逐次用量或账单。摘要可能经过删改，不能用文字条数推算失败率或验收率。
- `text` 为单行纯文字，12 至 900 个 Unicode 码点。可选的 `units` 含 1 至 64 项，每项为 `[role, action, text]`，其中短句限一行，4 至 300 个 Unicode 码点。移除所有工作项后省略 `units`，移除所有摘要后省略 `briefs`。
- `role` 可取 `initial`（首问）、`addition`（追加）、`revision`（修订）、`verification`（核查）、`new_goal`（新目标）。`action` 只用规定的动作代码，见[统计格式](../public/research-schema.js)中的 `actions`。
- 分组统计指去掉顶层 `briefs` 后的 JSON，含 `links`，上限 256 KiB（262,144 字节）。含所有文字的完整提交上限 8 MiB（8,388,608 字节），均以紧凑 UTF-8 JSON 计。预览中补写后超限时，须缩短文字或移除部分摘要再确认。
- 每组最多保留 `tasks + 4` 段，因为向下取整可少显示 0 至 4 条。回执中的任务数是各组取整后任务数之和。
- 每组记录类别、事前复杂度、模型族、取整后的条数和分档计数。公开型号和 API 对应预设档位。每组至少 10 条，按需合并小组。组数没有固定上限，所有组的统计合计须在 256 KiB 以内。组内条数与各档计数向下取整到 5 的倍数，不足 5 的档隐藏。`columns` 中的空数组可能是缺少证据，也可能是计数太少。不能把两列的边际计数相乘来推断同一批任务的结果。只有明确交叉的档位支持联合统计。

### 让 Agent 核对上传方式

只用合成数据和本地服务。运行 `node --test test/research-*.test.mjs test/brief-privacy.test.mjs test/narrative.test.mjs test/*-story.test.mjs test/semantic-context.test.mjs test/action-evidence.test.mjs test/work-units.test.mjs test/request-detail.test.mjs`，检查以下环节。

- 从 `src/prepare-stats.py` 追到 `src/modelcost_stats/` 下的 `research.py`、`context_story.py`、`semantic_context.py`、`work_units.py`、`request_detail.py`、`activity_story.py`、`action_evidence.py`、`trajectory_story.py`、`deliverable_story.py`、`narrative.py` 和 `outcome_story.py`，核对草稿有没有照抄输入、混淆操作结果和独立验收。对照 `scripts/prepare-stats.mjs`、`scripts/research-insights.mjs` 和 `scripts/research-archive.mjs` 检查存档行数、相同文字与小样本处理。
- 检查 `public/research-aggregate.js`、`public/brief-privacy.js`、`public/research-schema.js` 和 `public/research-bridge.js`，核对组别、数量、敏感信息筛查、UTF-8 大小和浏览器间传递的内容。用缺一项指标、同一组合有 4 条和 8 条的样例验证配对、隐藏和取整。
- 检查 `public/research/study.js`、`public/research/transport.js` 和 `worker/research.js`，分别测试保留文字、删除分项和移除全部摘要。核对提交前没有发送研究正文，提交的 JSON 与预览一致，新提交的 gzip 数据按顺序拼接、解压后与原请求逐字节一致。
- 用原浏览器查询最近一次已确认的回执，再验证新提交失败后仍能找回上一份回执。模拟响应丢失，用同一凭据重试字节完全相同的紧凑 JSON，应返回 HTTP 200 和原回执，数据库只存一份。用该凭据发送另一份格式有效的内容，应返回 HTTP 409（`CONFLICT`），原记录保持不变。确认浏览器为新内容生成独立凭据。

## Data sources and limits

The standard report builds a local, optional contribution from eligible Codex and Claude Code root sessions. Each session may contain several goals. For task-level work, supply one task per line using the example above. The extractor has no fixed cap on the number of session files scanned or task rows imported. It skips entire sessions that fail parsing or exceed per-file or per-line limits. For paid outcomes, export complete ModelCost settlements from a trusted checkout and import them separately. Keep all raw files on your device.

The 789 fields have a stable 600-column prefix. Of the full set, 258 describe the request and 531 concern execution or later evidence. The additional fields cover task subtype, code structure, public API calls, process, follow-up and cost versus outcome. Python is parsed statically. JavaScript and TypeScript use approximate lexical rules. Calls in examples and successfully written patches do not prove execution or adoption. Unknown outcomes stay unknown.

**ModelCost receives the grouped statistics and any redacted task summaries you keep in the preview for private research.** Generating a report or opening the preview does not submit a contribution.

The optional v2 field `group.links` contains counts for [16 predefined pairs](#同一任务中哪些情况一起出现) of cost, process and outcome measures. Each entry is `[pairIndex, binA, binB, count]`. The first three values index the pair and its two bins, starting at zero. The generator counts a combination locally only when both values occur in the same record. Within each group, it omits combinations seen fewer than five times and rounds the rest down to multiples of five. For example, eight tasks that passed initial acceptance and were used after edits yield `[6, 0, 1, 5]`. Missing adoption data stays unknown. A combination cannot be matched to a specific summary. No itemized bills or task IDs are sent. Older v2 files without `links` still work.

Every included task or main session gets a summary, even if the text matches another summary. The local archive `modelcost-summary.local.jsonl` keeps one entry per line, with `category`, `difficulty`, `model`, `text` and optional `units`. The standalone command with `--out groups.json` uses `groups.local.jsonl`. Never upload these archives. Fewer than ten records produce no submission file. If a complete submission would exceed 8 MiB, the generated submission file contains just the statistics.

The standalone command accepts `--insights` with any of these sources. It adds a local Markdown report and a CSV with exact counts, eligibility denominators, co-occurring actions, zero-item signals and comparable usage shares. Never upload these files. The option changes neither the sharing format nor the archive. A gap in task extraction does not imply zero effort. Distribution distances compare the composition of selected records with that of all records, not the accuracy of extraction.

Local drafts use fixed Chinese phrases. They do not copy messages, commands, paths, identifiers, reports or log excerpts. Check the goal, constraints, later requests, order of tool use, failures, corrections and resources used against your records. The last operation’s outcome, delivery, independent acceptance and adoption are distinct. You can edit, remove or add summaries in your own language. Selections under **Add an outcome** appear in Chinese as your own account. They do not add independent evidence or change cost or combination counts.

An optional `units` array describes 1–64 distinguishable parts of a task as `[role, action, text]`. Each short description contains 4–300 Unicode code points. A role identifies the initial request, an addition, a revision, a verification request or a new goal. An action describes the requested work, for example comparing two groups. A request to run tests does not establish that they passed. You can remove individual items. Tool calls do not create new tasks. Costs and overall acceptance count once for the parent task.

Remove identifying details, including names, clients and private projects. Do not paste chats, code, paths, links, secrets, account details, timestamps or bills. Filters can miss sensitive information. Even a short description combined with a group label can identify someone. Review the outgoing JSON. If you keep text, check the review box once for all summaries before confirming. To share statistics alone, remove every summary first.

Groups contain at least ten records. The 256 KiB statistics budget determines how many groups fit in one submission. Counts are rounded down to multiples of five. Legacy v1 files with 600 columns remain valid. A v2 document has 789 columns and can also include `briefs`, for example `{"briefs":[{"group":0,"text":"The first import test failed. A reviewer accepted the fix after a second test."}]}`. This fragment shows only the optional field. The zero-based index points to a group, with no task ID or individual data row. Examples cannot establish rates for the group.

The compact UTF-8 JSON without `briefs`, including any `links`, must fit within 256 KiB (262,144 bytes). The complete submission must fit within 8 MiB (8,388,608 bytes). Each summary is one line of plain text, 12–900 Unicode code points. Omit empty `units` and `briefs` arrays. The recipient can see how many summaries you kept. Each group can have up to four more summaries than its rounded `tasks` count. The task count on the receipt is the sum of the rounded group counts.

Research submissions are independent of the leaderboard, GitHub attribution and peer comparison. For each distinct submission (`POST /api/research`), the browser saves a random UUID v4 alongside a SHA-256 fingerprint of the final compact JSON on your device. The fingerprint stays in the browser. Keep the site data in that browser to check your last confirmed receipt (`GET /api/research`). Pending submissions are tracked separately so you can recover the previous receipt if the new submission fails. The receipt shows only the save status, group count and task count. When retrying identical content, the browser uses its fingerprint to find the original credential and avoid duplicates.

The server validates the original JSON, then compresses each new submission losslessly with gzip for storage. Size limits apply before compression. Older records retain their original format. See [Private storage and migration](../worker/README.md#private-storage-and-migration).

After upgrading, you can check your old receipt in that browser until your first successful new submission. Older versions did not save content fingerprints, so the first submission after upgrading uses a new credential.
