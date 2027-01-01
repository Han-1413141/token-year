# 按验收结果比较模型成本

想知道一次通过验收平均花了多少钱，需要有根目标、验收状态和完整结算。会话结束、回复完成、Token 用量和标价都不能证明验收通过。只有普通会话日志时，直接生成常规年报即可。

## 从 ModelCost 导出

以下操作只处理你选定的文件。假设可信的 [ModelCost](https://github.com/Han-1413141/ModelCost) 和 `token-year` 源码目录同级，两边已安装依赖，使用 Node.js 24.2 或更新的 24.x。导出器会从当前工作目录加载 ModelCost 的 TypeScript 源码，请在自己信任的 ModelCost 项目根目录运行。

已有 `capture` 命令生成的结算文件或 `prepare` 生成的 `opencost-preview-1` 预览，可跳到第二步。

1. 有完整的本地采集清单时，先用 ModelCost 编译结算。使用已核对的根目标、验收结果和实际账单，包含失败、放弃和返工。不录入提示词、回复、正文、人员信息或密钥。缺少数据时不要靠猜测补齐。

   ```sh
   npm run contribute -- capture --input .local/capture.json --out .local/record.json
   ```

2. 选择每个账期一份完整结算或相应预览，费用和目标不能重复。导出时用 ModelCost 的 `prepareDraft` 重新校验并计算净支出和分摊，预览还会核对摘要。无需登录、提交或开启公开统计。

   ```sh
   node --import tsx ../token-year/src/outcomes.mjs --export .local/outcomes.json .local/record.json
   ```

   多份文件依次接在命令末尾。单个输入最大 4 MiB，汇总最大 1 MiB。输出文件须为新路径。若不符合条件，整次导出停止，避免悄悄删掉未通过或缺失的目标。客户端的 `journal-prepare` 日记预览、采集清单本身和上传回执不能作结算使用。

3. 在 `token-year` 根目录生成包含验收成本的年报。保留本地汇总用于核算。包含成本、月份及样本量的完整年报属于私人资料。

   ```sh
   node cli.mjs --out my-year/with-outcomes --outcomes ../ModelCost/.local/outcomes.json
   ```

## 怎样阅读结果

一个根目标只计一次。组内每个模型的 `tasks` 是发起目标数 N，`accepted` 是状态为 `accepted` 的目标数 A，`retries` 是额外尝试次数。净支出 C 用 `spendMinor` 保存，单位为分，已包含失败、放弃、返工以及归属到这些任务的共享费用。验收率为 A/N，验收单位成本为 C/A。A 为零时仍显示支出，不计算单位成本。已知零支出且有验收的模型，单位成本为零。

只有组内至少两个模型有验收记录时才按单位成本升序排名。同价并列，后续名次跳过已占位置。每个模型少于 10 个根目标时标为小样本，这是阅读提示。样本多也不能排除任务难度与选择偏差。结果只描述本次导入的记录，不代表社区排名或未来支出。

导出沿用 ModelCost 的 [任务条件和费用归属方法](https://github.com/Han-1413141/ModelCost/blob/main/docs/analysis-methodology.md)，并固定 Harness、配置、套餐和验收项数。月份、币种、计费方式、付款类别、费用覆盖、分摊规则、任务细类、规模、输入材料、工作量、验收条件等任何一项不同都会分组。年报只显示部分条件，外观相同的两组也不会合并。不同模型可能各有适用场景，不能将这些组直接平均成全年总榜。

仅使用 2026 年连续完整且净支出全部归属的结算。每个根目标均须已结束，具备明确的任务分类、工作量、验收方式、完整代理覆盖及全生命周期费用，并能归到一个模型和一个 Harness。重复账期、重复根目标、带结算修订链的输入、未知金额或进行中的任务均会阻止导出。请先在原项目核对完整记录，勿删掉失败行或改写历史。程序不能鉴别伪造的验收、重新编号的重复任务或输入以外的遗漏。

## 汇总格式与复核

[合成示例](../examples/outcomes.json) 中，前两个模型分别花了 15 元和 9 元，验收通过 10 项和 6 项，均为每项 1.50 元，并列第一。第三个模型每项 2 元，排名第三。第四个模型花了 8.70 元，没有通过验收的任务。可用以下命令在独立目录试读，示例保持 `synthetic: true`。

```sh
node cli.mjs --out my-year/illustration --outcomes examples/outcomes.json
```

自有系统也可按示例导出 `token-year-outcomes-1`。每个 `groups` 元素必须由来源系统预先按上述完整条件分好组，组内一行只代表一种供应商、模型、版本组合。只汇总同一人的互不重复、已结束且费用完整的根目标。真实记录标为 `synthetic: false`，不得和合成记录混用。解析器只能检查汇总结构和取值，无法从合计数恢复原始验收依据。

- 月份采用 `2026-MM`，币种限 CNY、USD、EUR。API 实付仅用 `direct` 或 `itemized`，套餐和混合付费用 `equal`、`tokens` 或 `itemized`。所有计数与金额均用非负十进制整数。
- [解析器中的枚举](../src/outcomes.mjs) 规定允许的任务、产品及其他字段。禁止添加任意文本、来源路径、任务编号或人员姓名。公开产品名不在名单中，或同一模型名对应另一供应商或版本时，导出器按该产品组合首次出现的顺序使用 `model-数字`。未列出的 Harness 使用 `harness-数字`。编号仅用于本批次，可按文件顺序和任务顺序在本地对照，年报不保存对照表。
- 仅年报导入汇总时无需安装 ModelCost。可在 Token Year 运行 `node --test test/outcomes.test.mjs`。跨项目测试可在 ModelCost 根目录设置环境变量 `TOKEN_YEAR_TEST_MODELCOST=1`，然后运行 `node --import tsx --test ../token-year/test/outcomes.test.mjs`。该测试只用合成夹具。

<a id="quality"></a>
## 额度与质量

打开任一份个人年报，选择「额度与质量」。两项分析都在本机完成，年榜、匿名对比和 600 项研究摘要都不会附带这个页面的数据。

**额度监控**随常规年报一起生成。支持本地 Codex 日志中明示的额度窗口、已用百分比和重置时间。按额度池、套餐、主副窗口及周期分开显示最近一次记录。当天有一次已用达到 90% 就记为高用量日，用尽日也计在内。多条快照不会重复算天，不同周期的天数可能重叠。未标套餐的记录单列，不能从记录推断账号总数。重置后请重新生成以查看新快照，历史比例不代表当前余额。

**模型质量趋势**需要能核对验收结果的 ModelCost 结算。在上文的第 2 步，把 `--export` 换成 `--export-quality`，同时提供至少两个月的结算。旧格式仍可算验收成本。新版在本地保留匿名比较组号和有评定、发生过重试的目标数。

```sh
# 在 ModelCost 目录下导出
node --import tsx ../token-year/src/outcomes.mjs --export-quality .local/quality.json .local/period-a.json .local/period-b.json
# 切换到年报仓库后生成
cd ../token-year
node cli.mjs --out my-year/with-quality --outcomes ../ModelCost/.local/quality.json
```

比较同批次内同一模型版本、工具配置、工作类型、任务规模、依赖、约束和验收条件相符的最近两个有评定月份。验收率按通过的目标数除以有评定的目标数计算。重试率按至少重试过一次的已评目标所占比例计算。费用统计继续计入未通过和放弃的任务。

两个月各至少 10 个已评目标，验收率下降至少 10 个百分点，且两个 95% Wilson 区间不重叠时，页面提示复查。样本不足、缺少匹配条件和合成示例均不触发提醒。重试率单独上升也不会触发提醒。这项筛查无法分离所有任务差异、工具变化和评估偏差，不能证明厂商降低了模型质量。
