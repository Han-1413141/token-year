# 把旧版 OpenCost 的同类任务比较加入年报

已有 `opencost-stats/pool-v1` 个人摘要的用户，可以在本机生成一份独立的 Markdown 附页。它回答的是同一批人在相似任务上用哪个模型完成一项验收通过的工作，平均花费更少。它不计算个人消费名次，也不向公开榜单提交数据。

## 准备同一轮摘要

1. 使用原先运行 `opencost-stats` 的 Python 环境。已用 Python 3.13 和 `opencost-stats` 0.5.0 验证。运行 `python -X utf8 -c "import opencost_stats; print(opencost_stats.__version__)"` 检查当前解释器。年报不附带该包，缺少时请先激活原环境。
2. 建一个专用目录，只放经同意手选的 UTF-8 小写 `.json` 摘要。每人一份，需要排除本人时只放其他人的包。仅有自己一份可以运行，但无法做群体推荐。请勿放入原始对话、密钥、数据库、年报 JSON 或其他格式的汇总。
3. 确认各包的截止日、回看天数、组别代号和计入成本的人工时薪相同。时区、标签、价格与验收规则也要事先统一。包里只有组别摘要，运行时需要原代号。缺少全年包时，使用旧版 `opencost-stats contribute` 从原库按年度窗口重新生成。同一人分月导出的包不能拼成年包。

## 在年报项目根目录运行

以下 PowerShell 示例使用 2026 年全年和两个示例标签。换成自己约定的模型标签，逐个加上 `--model`。输入组别时不会回显。结果写入新文件 `.local/year-models.md`，已有同名文件会保留。

```powershell
New-Item -ItemType Directory -Force -Path .local | Out-Null
$group = Read-Host '输入本轮组别代号' -AsSecureString
$env:OPENCOST_POOL_COHORT = [System.Net.NetworkCredential]::new('', $group).Password
try {
    python -X utf8 -B scripts/pool-report.py --pool ./.local/packs --end 2026-12-31 --history-days 365 --hourly-usd 0 --model Alpha --model Zulu --out ./.local/year-models.md
} finally {
    Remove-Item Env:OPENCOST_POOL_COHORT
    $group.Dispose()
}
```

截止日计入窗口，闰年全年用 366 天。`--hourly-usd` 使用美元每小时，0 表示不计人工。目录仅检查第一层小写 `.json` 文件，单份最多 1 MiB，合计最多 16 MiB、1024 份。非法标签、重复参与者、重复分组、格式异常或条件不一致都会使整批校验失败。未匹配到任何摘要时，报告会提示证据不足。

## 如何读结果

- 任务类别、难度、首条输入长度、附件、使用模式和验收方式共同确定一档。例如同是编程，`high` 与 `low` 分开比较。短输入和长输入也分开。每人每档每模型至少有 3 项单模型任务才会进入摘要。
- 默认每档至少 5 人、20 项任务才展示。模型不足 5 人时不列名。至少两个模型具备可比较的记录，且限制到共同使用者后仍满足要求，才进入成本比较。默认每模型至少 20 项、独立验收覆盖率至少 90%，通过率下界至少 75%。这些参数沿用旧版 `Policy`，可通过 `--min-users`、`--min-tasks`、`--min-coverage`、`--min-success` 调整，比例使用小数。
- 费用包括失败任务。每位共同使用者等权，每项通过成本按人配对重采样，默认 `--bootstrap 500`。耗时 P90 使用已记录耗时的分桶上界，默认不设时限，可用 `--p90-limit-s 60` 指定 60 秒。成本差异不稳、混用可能改变结论、记录缺失或无人达标时，按原算法解释原因，不强行排名。表内“达到门槛”只说明单个模型通过筛选，整档推荐以标题下的结论为准。
- 脚本调用本机 `load_packs` 和 `compare(..., private_pool=True)`。只读取外部摘要，没有本机任务需求量，因此不推算本人一年能省多少钱。它不调用模型、不联网，不将路径、个人代号或组别写入正文。模型标签和小群体统计仍可能暴露身份，请用公开别名并将文件留在受控目录。

在同一环境运行 `python -X utf8 -B test/test_pool_report.py -v`，可用合成摘要核对推荐、成本次序、样本门槛和异常处理。未安装旧包时测试显示跳过。
