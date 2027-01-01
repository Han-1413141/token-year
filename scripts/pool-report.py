"""Read hand-selected pool-v1 packs with the locally installed OpenCost engine."""
from __future__ import annotations

import argparse
import os
import sys
from datetime import date, timedelta
from pathlib import Path


class Parser(argparse.ArgumentParser):
    def error(self, message):
        self.exit(2, "参数有误，请用 --help 核对参数。\n")


def arguments():
    cli = Parser(prog="pool-report.py", allow_abbrev=False,
                 description="用本机 opencost-stats 比较手选摘要。组别代号取自 OPENCOST_POOL_COHORT。")
    cli.add_argument("--pool", required=True, type=Path, help="只存放同轮个人摘要的目录")
    cli.add_argument("--model", required=True, action="append", help="允许显示的模型标签，每个标签传一次")
    cli.add_argument("--end", required=True, type=date.fromisoformat, help="最后一天，YYYY-MM-DD")
    cli.add_argument("--history-days", type=int, default=365, help="含截止日的回看天数，默认 365")
    cli.add_argument("--out", required=True, type=Path, help="新建的本地 .md 文件")
    for flag, number in (("min-users", int), ("min-tasks", int), ("min-success", float),
                         ("min-coverage", float), ("p90-limit-s", float),
                         ("hourly-usd", float), ("bootstrap", int)):
        cli.add_argument("--" + flag, type=number, default=argparse.SUPPRESS)
    args = cli.parse_args()
    if not 1 <= args.history_days <= 366 or args.out.suffix.lower() != ".md":
        cli.error("range")
    return args


def number(x):
    return "—" if x is None else f"{x:.6g}"


def section(result):
    status = {"recommended": "推荐", "uncertain": "差异未确定",
              "ineligible": "没有达标方案", "insufficient": "证据不足"}[result["status"]]
    title = f'{result["category"]} · {result["difficulty"]} · {result["segment"]}'
    winner = f' `{result["winner"]}`' if result["winner"] else ""
    lines = [f"## {title}", "", f'**{status}{winner}**。{result["reason"]}', ""]
    if result["common_users"]:
        lines.extend([f'共同使用者 {result["common_users"]} 人。', ""])
    if not result["candidates"]:
        return lines
    lines += ["| 模型 | 人数 | 任务 | 已验收 | 通过 | 通过率下界 | 美元/通过项 | P90 秒 | 筛选结果 |",
              "|---|---:|---:|---:|---:|---:|---:|---:|---|"]
    # Only matched, standardized observations have comparable unit costs.
    def cost(row):
        return row["usd_per_success"] if "standardized_rate" in row else None

    candidates = result["candidates"]
    if result["winner"]:
        candidates = sorted(candidates, key=lambda row:
                            (0, cost(row)) if row["eligible"] else (1, row["model"]))
    for row in candidates:
        lines.append(f'| `{row["model"]}` | {row["users"]} | {row["tasks"]} | {row["verified"]} '
                     f'| {row["accepted"]} | {row["lower_success"]:.2%} | {number(cost(row))} '
                     f'| {number(row["p90_s"])} | {row["reason"]} |')
    return lines + [""]


def report(args, policy, rows, partition, compare):
    start = args.end - timedelta(days=args.history_days - 1)
    latency = (f"P90 上限 {number(policy.p90_limit_s)} 秒" if policy.p90_limit_s is not None
               else "未设 P90 上限")
    lines = ["# OpenCost 年报 · 同类任务模型比较", "",
             f"{start} 至 {args.end}，人工时薪 {number(policy.hourly_usd)} 美元。", "",
             f"每人每档每模型至少 3 项才进入摘要。比较至少需要两个样本充分的模型，"
             f"至少 {policy.min_users} 名共同使用者，每模型至少 {policy.min_tasks} 项任务，"
             f"独立验收覆盖率至少 {policy.min_coverage:.2%}，通过率下界至少 {policy.min_success:.2%}。"
             f"{latency}，配对重采样 {policy.bootstrap} 次。", "",
             "有推荐时，达标模型按共同使用者等权的每项通过成本升序展示。"
             "其余模型仅供核查。费用含失败任务，摘要费用已舍入，P90 取已记录耗时的分桶上界。"
             "横线表示缺测或无法比较。", ""]
    shown = False
    for cell, group in sorted(partition(rows, lambda row: row.cell).items()):
        if len({r.person for r in group}) < policy.min_users or sum(r.n for r in group) < policy.min_tasks:
            continue
        shown = True
        lines.extend(section(compare(cell, group, 0, policy, private_pool=True)))
    if not shown:
        lines.append("证据不足。未读取到有效分组，或没有任务档同时达到人数和任务数门槛。")
    return "\n".join(lines).rstrip() + "\n"


def main():
    args = arguments()
    try:
        from opencost_stats.compare import compare
        from opencost_stats.metrics import Policy, partition
        from opencost_stats.pool import load_packs
        from opencost_stats.pricing import Catalog
    except ImportError:
        sys.exit("请使用已安装兼容版 opencost-stats 的 Python 环境。")
    cohort = os.environ.get("OPENCOST_POOL_COHORT")
    if not cohort:
        sys.exit("请在当前进程环境中设置 OPENCOST_POOL_COHORT。")
    try:
        policy = Policy(**{k: v for k, v in vars(args).items() if k in Policy.__dataclass_fields__})
        catalog = Catalog.from_dict({"models": [{"label": m, "ids": [m]} for m in args.model]})
        rows = load_packs(args.pool, end=args.end, history_days=args.history_days,
                          cohort=cohort, hourly=policy.hourly, allowed=catalog.labels)
        markdown = report(args, policy, rows, partition, compare)
    except (ValueError, OverflowError, OSError):
        sys.exit("整批比较已停止。请核对摘要格式、重复参与者、标签、日期、组别、时薪及门槛。")
    except (KeyError, AttributeError, TypeError):
        sys.exit("统计接口不兼容，请核对本机 opencost-stats 版本。")
    try:
        with args.out.open("x", encoding="utf-8", newline="\n") as output:
            output.write(markdown)
    except FileExistsError:
        sys.exit("输出文件已存在，请另选新文件名。")
    except OSError:
        sys.exit("写入失败，请检查输出目录和可用空间。")


if __name__ == "__main__":
    main()
