# 汇总所选任务的 600 个 ModelCost 字段

用 Python 3.11 或更高版本在本机运行。脚本使用标准库和本仓库自带的字段字典。已有 ModelCost Stats 0.5.0 提取目录可直接做第二步。

1. 在 ModelCost 仓库的 `modelcost-stats` 目录试跑官方合成示例。处理自己的任务时，将示例换成你选定的任务 JSONL，去掉示例价表或改用你核对过的价表。每个非空行代表一项任务。

   ```sh
   python -X utf8 -B -m modelcost_stats extract examples/one-task.jsonl --source tasks --catalog examples/catalog.json --out .local/demo
   ```

2. 在本仓库根目录指定提取结果和一个尚不存在的 JSON 文件。下面假定两个仓库并列。请按本机目录替换路径。

   ```sh
   python -c "from pathlib import Path; Path('.local').mkdir(exist_ok=True)"
   python -X utf8 -B scripts/feature-report.py ../ModelCost/modelcost-stats/.local/demo --out .local/feature-summary.json
   ```

仅使用同一目录的 `features.jsonl` 与 `dictionary.json`。字典须与本仓库的 `task-features/1.3` 一致。原始日志、仅含首问的 `request.jsonl`、额外字段、非法枚举、重复键或损坏的行会使整批失败。保留原始行数，重复任务按多项计。示例可复核 24,850 Token、重试 1/5、工具失败 1/4、验收检查通过 8/8、估价 0.101976 美元。

## 阅读结果

- `tasks` 为所有任务数。按 `sections` 看各组有数据的字段数，再用 `fields` 查 207 个首问字段和 393 个后续字段。每列覆盖率为非空数 `n` 除以任务数。`missing` 包括证据不足和不适用。明确的 0、false 与 unknown 各自计数。布尔命中率只用非空样本。模型别名仅统计已匹配、混用和未知。
- `by_basis` 分组列出样本量、零值数、均值、中位数和第 90 百分位数（升序第 ⌈0.9n⌉ 项）。部分可加指标另列合计。无有效值时分组为空。数值汇总按任务等权。精确分位数需在内存中保留数值，建议按实际可用内存选择任务批次。
- `ratios` 分别给出调用失败、重试、工具失败、检查通过的分子、分母和贡献任务数。只纳入分子已知且分母为正的任务，按次数合并。调用失败含取消。缺口见 `fields.usage_gap_reported` 和各覆盖字段。
- `task_cost_usd` 按任务账单 billed 和含估算 estimated 分列。调用明细按自己的计价来源区分，无法判定的归入 unclassified。工具和其他费用为单列记录。任务费用已包含相应分项，失败和重试可能重叠。公开标准价 standard 的 `std_api_usd` 与 `std_credits` 分别以美元、积分表示。协议只接收美元金额，不换汇，不跨字段、来源或单位相加。
- `category_difficulty` 按任务主类和事前复杂度交叉统计。`rankings` 按各组执行指标和费用中位数从高到低排列，缺失或 unknown 分组只列统计。至少两个可比组才列排行。
- `acceptance` 仅统计有明确独立验收结论的任务，按 tests、review、benchmark 分开。通过率的分母为对应方式下已验收的任务数。通过条件为 success。每组同一方式至少 3 项、至少两组达标才列验收排行。该门槛只用于减少极小样本展示，不能证明组间差异显著。用户自评、验收要求、工具成功与检查项通过率不代替独立验收。

脚本不扫描其他会话、不上传。小组汇总和精确数字仍可能暴露个别任务的情况，请保留在本机，分享前复核。
