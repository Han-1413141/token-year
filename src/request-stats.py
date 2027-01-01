"""Aggregate request-time evidence. Only bounded counters leave this local process."""
import json
import sys
from pathlib import Path

# The caller uses -I -S. Only load the bundled ModelCost package and the standard library.
sys.path.insert(0, str(Path(__file__).resolve().parent))
from modelcost_stats import extract_task, feature_dictionary


COLUMNS = (
    "demand_apply", "demand_mutation", "has_verification_request",
    "has_constraints", "brief_multi_pass", "brief_official_check",
    "brief_editable_output", "demand_expansion", "demand_inquiry",
    "brief_per_item_result", "has_acceptance", "has_decomposition",
)

# One-based positions in the bundled task-features/1.3 dictionary. We only receive
# cleaned text: omit media parts, provenance, input metadata and all prior-turn fields.
SIGNAL_IDS = (
    *range(1, 5), *range(6, 15), 16, *range(23, 27), *range(29, 42),
    *range(47, 124), *range(298, 316), *range(532, 554),
    *range(561, 569), *range(585, 597),
)
DIMENSIONS = {
    "materials": ("has_reference_material", "has_examples", "has_code",
                  "context_ref_path", "context_ref_file", "context_ref_web",
                  "context_ref_sheet", "context_ref_code", "context_ref_document"),
    "steps": ("has_decomposition", "workflow_order", "require_stages"),
    "acceptance": ("has_acceptance", "criterion_quantified"),
    "scope": ("workflow_scope_fence", "require_preservation", "forbid_changes"),
    "safeguards": ("require_approval", "forbid_execution", "forbid_external", "forbid_disclosure"),
    "format": ("has_format", "require_template", "brief_editable_output"),
    "sources": ("has_source_request", "require_traceability", "brief_official_check"),
    "comparison": ("intent_compare", "criterion_tradeoffs"),
    "iteration": ("brief_multi_pass", "brief_revise_feedback"),
    "autonomy": ("workflow_open_choice", "ask_decide", "context_no_checkin"),
}


def counters(fields):
    names = tuple(fields)
    selected = {}
    for number in SIGNAL_IDS:
        name = names[number - 1]
        spec = fields[name]
        if not spec["at_request"] or spec["unit"] not in ("布尔", "种", "分档", "档"):
            raise ValueError
        # Never serialize an enum or a per-prompt measurement. Histograms use the
        # catalogue's domain order. Only additive counts of distinct kinds are summed.
        domain = spec["domain"] if spec["unit"] == "分档" else None
        if spec["unit"] == "档" and name != "demand_verb_groups":
            domain = range(33)  # ModelCost log2 bands 0..32.
        selected[name] = (number, domain, [0] * (len(domain) + 1 if domain else 2))
    flags = set(COLUMNS).union(*DIMENSIONS.values())
    for name in flags:
        if name not in selected or fields[name]["unit"] != "布尔":
            raise ValueError
    return selected


def aggregate(stream):
    dictionary = feature_dictionary()
    fields = dictionary["fields"]
    request_fields = sum(s["at_request"] for s in fields.values())
    if (dictionary["version"], len(fields), request_fields) != ("task-features/1.3", 600, 207):
        raise ValueError
    selected = counters(fields)
    classify = "--classify" in sys.argv
    classes = []
    dimensions = {key: {"hits": 0, "measured": 0} for key in DIMENSIONS}
    analyzed = shortened = 0
    for line in stream:
        text, clipped = json.loads(line)
        if not isinstance(text, str) or not text or type(clipped) is not bool:
            raise ValueError
        row = extract_task({"messages": [{"role": "user", "content": text}]})
        if classify:
            # One transient pair of enum positions per input, in stream order.
            classes.append([fields[field]["domain"].index(row[field]) for field in ("category", "difficulty")])
        analyzed += 1
        shortened += int(clipped or row["first_truncated"] is True)
        # This classifier depends on the fraction of material in the complete input.
        if clipped:
            row["ask_material_dominant"] = None
        for name, (_, domain, bucket) in selected.items():
            value = row[name]
            if value is None or value == "unknown":
                continue
            if domain:
                bucket[domain.index(value)] += 1
            else:
                bucket[0] += int(value)
            bucket[-1] += 1
        for key, group in DIMENSIONS.items():
            # Three-valued OR: any hit settles a positive. A negative needs every
            # component to be observable; a missing classifier is not a negative.
            values = [row[name] for name in group]
            if True in values:
                dimensions[key]["hits"] += 1
            elif None in values:
                continue
            dimensions[key]["measured"] += 1

    return {
        "version": dictionary["version"], "fields": len(fields), "requestFields": request_fields,
        **({"classes": classes} if classify else {}),
        "analyzed": analyzed, "shortened": shortened,
        "counts": {name: selected[name][2] for name in COLUMNS},
        "signals": {number: bucket for number, _, bucket in selected.values() if bucket[-1]},
        "dimensions": {name: counts for name, counts in dimensions.items() if counts["measured"]},
    }


if __name__ == "__main__":
    try:
        print(json.dumps(aggregate(sys.stdin), allow_nan=False, separators=(",", ":")))
    except Exception:
        sys.exit(1)  # No traceback, input fragments or filenames.
