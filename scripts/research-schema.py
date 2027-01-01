"""Refresh the bounded research schema from the bundled task-features dictionary."""
import argparse
import csv
import io
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.dont_write_bytecode = True
sys.path.insert(0, str(ROOT / "src"))
from modelcost_stats import feature_dictionary
from modelcost_stats.research import research_dictionary

SCHEMA = ROOT / "public" / "research-schema.js"
START = "    // BEGIN task-features/1.3\n"
END = "    // END task-features/1.3"


def metadata():
    source = feature_dictionary()
    fields = source["fields"]
    if (source["version"] != "task-features/1.3" or len(fields) != 600
            or sum(spec["at_request"] for spec in fields.values()) != 207):
        raise ValueError("Review the schema and bump the research protocol before changing fields")
    extended = research_dictionary()["fields"]
    if list(extended)[:600] != list(fields) or len(extended) <= 600:
        raise ValueError("Unexpected research field order")
    for index, (key, spec) in enumerate(extended.items()):
        if index == len(fields):
            yield "    // Research v2: new columns follow the frozen 600-column prefix.\n"
        item = [key, spec["label"], spec["section"], spec["at_request"], spec["unit"]]
        if spec["domain"] and spec["unit"] != "布尔":
            item.append(spec["domain"])
        yield "    " + json.dumps(item, ensure_ascii=False, separators=(",", ":")) + ",\n"


def field_csv():
    """A human-readable reference generated from the same ordered columns."""
    stream = io.StringIO(newline="")
    out = csv.writer(stream, lineterminator="\n")
    out.writerow(("序号", "分区", "可用时间", "键名", "指标", "单位", "定义", "统计用途", "允许的分类值"))
    for index, (key, spec) in enumerate(research_dictionary()["fields"].items(), start=1):
        out.writerow((index, spec["section"], "首问" if spec["at_request"] else "过程与结果",
                      key, spec["label"], spec["unit"], spec["definition"], spec["use"],
                      " | ".join(map(str, spec["domain"] or ()))))
    return stream.getvalue()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    current = SCHEMA.read_text(encoding="utf-8")
    head, tail = current.split(START)
    _, foot = tail.split(END)
    expected = head + START + "".join(metadata()) + END + foot
    csv_file = ROOT / "docs" / "research-fields.csv"
    if args.check:
        if current != expected or csv_file.read_text(encoding="utf-8-sig") != field_csv():
            raise SystemExit("Stale metadata. Run python -B scripts/research-schema.py")
    else:
        SCHEMA.write_text(expected, encoding="utf-8", newline="\n")
        csv_file.write_text(field_csv(), encoding="utf-8-sig", newline="\n")


if __name__ == "__main__":
    main()
