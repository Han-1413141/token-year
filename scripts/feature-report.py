"""Aggregate one local ModelCost extract. Never import code from the export."""
from __future__ import annotations

import argparse
import json
import math
import os
import re
import sys
from collections import Counter, defaultdict
from pathlib import Path
from statistics import median

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "src"))
from modelcost_stats import feature_dictionary

SCHEMA = feature_dictionary()
FIELDS = SCHEMA["fields"]
REVIEWS = ("tests", "review", "benchmark")
CALL_COSTS = {"model_cost_usd", "model_cost_per_million", "failed_call_usd", "retry_call_usd",
              "call_cost_peak_share", "call_cost_tail_share", "call_retry_cost_share", "call_failure_cost_share"}
METRICS = ("calls", "call_failures", "retry_calls", "tool_calls", "tool_failures", "wall_ms",
           "total_tokens", "task_cost_usd", "std_api_usd", "std_credits")
PAIRS = {"call_failures": "calls", "retry_calls": "calls", "tool_failures": "tool_calls",
         "checks_passed": "checks_total"}


def require(condition):
    if not condition:
        raise ValueError


def unique(pairs):
    result = dict(pairs)
    require(len(result) == len(pairs))
    return result


def parse(data):
    return json.loads(data.decode("utf-8"), object_pairs_hook=unique)


def validate(row):
    require(type(row) is dict and row.keys() == FIELDS.keys())
    for name, value in row.items():
        spec = FIELDS[name]
        if value is None:
            continue
        if name == "model_label":
            require(type(value) is str and re.fullmatch(r"[A-Za-z0-9._-]{1,40}", value))
            # Custom directory labels never become output keys, even as hashes.
            if value not in ("mixed", "unknown"):
                row[name] = "catalogued"
        elif spec["unit"] == "布尔":
            require(type(value) is bool)
        elif spec["domain"]:
            require(type(value) is str and value in spec["domain"])
        else:
            require(type(value) in (float, int) and math.isfinite(value))
            if spec["unit"] in ("美元", "标准积分", "毫秒") or name in METRICS:
                require(value >= 0)
    inp, out = row["input_tokens"], row["output_tokens"]
    read, written, reasoning = row["cache_read_tokens"], row["cache_write_tokens"], row["reasoning_tokens"]
    for value in (inp, out, read, written, reasoning, row["total_tokens"], row["uncached_input_tokens"],
                  row["non_reasoning_tokens"]):
        require(value is None or (type(value) is int and value >= 0))
    if inp is not None:
        require((read or 0) + (written or 0) <= inp)
    if out is not None and reasoning is not None:
        require(reasoning <= out)
    require(row["total_tokens"] == (inp + out if None not in (inp, out) else None))
    require(row["uncached_input_tokens"] == (inp - read - written if None not in (inp, read, written) else None))
    require(row["non_reasoning_tokens"] == (out - reasoning if None not in (out, reasoning) else None))
    require(row["bill_source"] is not None)
    require((row["task_cost_usd"] is None) == (row["bill_source"] == "missing"))
    for key, base in PAIRS.items():
        n, d = row[key], row[base]
        require(d is None or (type(d) is int and d >= 0))
        require(n is None or (type(n) is int and d is not None and 0 <= n <= d))
    review = row["independent_review"] is True
    if review:
        require(row["evaluation"] in REVIEWS and row["outcome"] not in (None, "unknown"))
        require(row["verified_success"] is (row["outcome"] == "success"))
    else:
        require(row["verified_success"] is None)


def rows(path):
    if path.is_dir():
        path = path / "features.jsonl"
    require(path.name == "features.jsonl" and path.is_file() and not path.is_symlink())
    dictionary = path.with_name("dictionary.json")
    require(dictionary.is_file() and not dictionary.is_symlink() and dictionary.stat().st_size <= 4 << 20)
    canonical = json.loads(json.dumps(SCHEMA))
    require(parse(dictionary.read_bytes()) == canonical)
    with path.open("rb") as stream:
        while line := stream.readline(1 << 20):
            require(len(line) < 1 << 20)
            row = parse(line)
            validate(row)
            yield row


def distribution(values, additive):
    values.sort()
    n = len(values)
    total = sum(values) if all(type(v) is int for v in values) else math.fsum(values)
    result = dict(n=n, zero=values.count(0), mean=total / n, median=median(values),
                  p90=values[math.ceil(.9 * n) - 1])
    if additive:
        result["sum"] = total
    return result


def basis(name, row):
    if name == "task_cost_usd":
        return row["bill_source"]
    if name in CALL_COSTS:
        if row["estimated_calls"]:
            return "estimated"
        if row["calls"] and row["billed_calls"] == row["calls"]:
            return "billed"
        return "unclassified"
    if name.startswith("std_"):
        return "standard"
    return "observed"


class Summary:
    def __init__(self, keys):
        self.keys = keys
        self.tasks = 0
        self.counts = defaultdict(Counter)
        self.numbers = defaultdict(lambda: defaultdict(list))
        self.pairs = defaultdict(Counter)
        self.reviews = defaultdict(Counter)

    def add(self, row):
        self.tasks += 1
        for key in self.keys:
            value = row[key]
            if value is None:
                continue
            if type(value) in (int, float):
                self.numbers[key][basis(key, row)].append(value)
            else:
                self.counts[key][value] += 1
        for key, base in PAIRS.items():
            if row[key] is not None and row[base]:
                self.pairs[key].update(tasks=1, numerator=row[key], denominator=row[base])
        if row["verified_success"] is not None:
            self.reviews[row["evaluation"]].update(tasks=1, passed=int(row["verified_success"]))

    def column(self, key):
        spec = FIELDS[key]
        counts = self.counts[key]
        groups = self.numbers[key]
        n = sum(counts.values()) + sum(map(len, groups.values()))
        result = dict(n=n, missing=self.tasks - n, coverage=n / self.tasks)
        if spec["unit"] == "布尔":
            result.update(true_count=counts[True], false_count=counts[False],
                          true_rate=counts[True] / n if n else None)
        elif spec["domain"] or key == "model_label":
            result["counts"] = dict(counts.most_common())
        else:
            additive = key in METRICS or key in ("input_tokens", "output_tokens", "checks_total",
                                                  "checks_passed") or key.endswith("_usd")
            result["by_basis"] = {b: distribution(v, additive) for b, v in groups.items()}
        return result

    def ratios(self):
        return {k: dict(v, rate=v["numerator"] / v["denominator"]) for k, v in self.pairs.items()}

    def acceptance(self):
        return {k: dict(v, rate=v["passed"] / v["tasks"]) for k, v in self.reviews.items()}


def rankings(cells):
    boards = defaultdict(list)
    for cell in cells:
        group = {k: cell[k] for k in ("category", "difficulty")}
        if any(v in (None, "unknown") for v in group.values()):
            continue
        for key, metric in cell["metrics"].items():
            for source, values in metric["by_basis"].items():
                boards[f"{key}.{source}.median"].append(dict(group, n=values["n"], value=values["median"]))
        for method, stats in cell["acceptance"].items():
            if stats["tasks"] >= 3:
                boards[f"acceptance.{method}"].append(dict(group, n=stats["tasks"], value=stats["rate"]))
    return {k: sorted(v, key=lambda x: -x["value"]) for k, v in boards.items() if len(v) >= 2}


def report(path):
    overall = Summary(FIELDS)
    groups = defaultdict(lambda: Summary(METRICS))
    for row in rows(path):
        overall.add(row)
        groups[row["category"], row["difficulty"]].add(row)
    require(overall.tasks > 0)
    cells = [dict(category=c, difficulty=d, tasks=g.tasks, ratios=g.ratios(),
                  acceptance=g.acceptance(), metrics={k: g.column(k) for k in METRICS})
             for (c, d), g in groups.items()]
    fields = {}
    sections = {}
    for key, spec in FIELDS.items():
        column = overall.column(key)
        fields[key] = dict(column, **{k: spec[k] for k in ("section", "label", "unit", "at_request")})
        section = sections.setdefault(spec["section"], dict(title=SCHEMA["sections"][spec["section"]],
                                      fields=0, observed_fields=0, observations=0, possible=0))
        section["fields"] += 1
        section["observed_fields"] += int(column["n"] > 0)
        section["observations"] += column["n"]
        section["possible"] += overall.tasks
    return dict(version=SCHEMA["version"], tasks=overall.tasks, field_count=len(fields),
                at_request=sum(x["at_request"] for x in fields.values()), sections=sections,
                ratios=overall.ratios(), acceptance=overall.acceptance(), rankings=rankings(cells),
                category_difficulty=cells, fields=fields)


class Parser(argparse.ArgumentParser):
    def error(self, message):
        raise ValueError


def main():
    parser = Parser(description="汇总本机 ModelCost 提取目录的完整任务特征。")
    parser.add_argument("extract", type=Path)
    parser.add_argument("--out", required=True, type=Path)
    try:
        args = parser.parse_args()
        require(args.out.suffix == ".json")
        data = report(args.extract)
        payload = json.dumps(data, allow_nan=False, ensure_ascii=False, indent=2)
        with os.fdopen(os.open(args.out, os.O_CREAT | os.O_EXCL | os.O_WRONLY, 0o600),
                       "w", encoding="utf-8", newline="\n") as output:
            output.write(payload + "\n")
        print(f'{data["tasks"]} tasks, {data["field_count"]} fields')
    except FileExistsError:
        sys.exit("输出文件已存在，请换一个新文件名。")
    except (OSError, ValueError, OverflowError, RecursionError):
        sys.exit("请检查完整提取目录、字段版本、记录格式和新 JSON 文件的写入条件。")


if __name__ == "__main__":
    main()
