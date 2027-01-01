"""Aggregate request-time evidence. Only bounded counters leave this local process."""
import json
import sys
from pathlib import Path

# The caller uses -I -S. Only load the bundled ModelCost package and the standard library.
sys.path.insert(0, str(Path(__file__).resolve().parent))
from modelcost_stats import extract_task, feature_dictionary


def aggregate(stream):
    columns = (
        "demand_apply", "demand_mutation", "has_verification_request",
        "has_constraints", "brief_multi_pass", "brief_official_check",
        "brief_editable_output", "demand_expansion", "demand_inquiry",
        "brief_per_item_result", "has_acceptance", "has_decomposition",
    )
    dictionary = feature_dictionary()
    fields = dictionary["fields"]
    if dictionary["version"] != "task-features/1.3" or any(
        not fields[k]["at_request"] or fields[k]["unit"] != "布尔" for k in columns
    ):
        raise ValueError
    counts = {k: [0, 0] for k in columns}
    analyzed = shortened = 0
    for line in stream:
        text, clipped = json.loads(line)
        if not isinstance(text, str) or not text or type(clipped) is not bool:
            raise ValueError
        row = extract_task({"messages": [{"role": "user", "content": text}]})
        analyzed += 1
        shortened += int(clipped or row["first_truncated"] is True)
        for key in columns:
            value = row[key]
            if type(value) is bool:
                counts[key][1] += 1
                counts[key][0] += int(value)
    return {"version": dictionary["version"], "fields": len(fields),
            "requestFields": sum(s["at_request"] for s in fields.values()),
            "analyzed": analyzed, "shortened": shortened, "counts": counts}


if __name__ == "__main__":
    try:
        print(json.dumps(aggregate(sys.stdin), allow_nan=False))
    except Exception:
        sys.exit(1)  # No traceback, input fragments or filenames.
