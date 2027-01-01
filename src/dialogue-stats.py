"""Aggregate only user-side ModelCost dialogue features, one session per line."""
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from modelcost_stats import dialogue, feature_dictionary
from modelcost_stats.redaction import instruction_text


def aggregate(stream):
    dictionary = feature_dictionary()
    fields = dictionary["fields"]
    if (dictionary["version"], len(fields)) != ("task-features/1.3", 600):
        raise ValueError
    # One-based dictionary positions. No reply order, assistant, or outcome fields
    # can be measured from a feed that contains only the user's own messages.
    names = tuple(fields)
    counts = {}
    for index in (134, *range(146, 157)):
        name = names[index - 1]
        if name not in dialogue.FIELDS or fields[name]["at_request"] or fields[name]["unit"] != "次":
            raise ValueError
        counts[name] = [0, 0]

    profiles = [] if "--profiles" in sys.argv else None
    sessions = multi = messages = followups = measured = 0
    for line in stream:
        texts = json.loads(line)
        if (type(texts) is not list or not 1 <= len(texts) <= 512 or
                not all(type(s) is str and s.strip() and len(s) <= 512 for s in texts)):
            raise ValueError
        row = dialogue.extract([{"role": "user", "content": s} for s in texts])
        if row["dialogue_scan_limited"] or row["dialogue_user_messages"] != len(texts):
            raise ValueError
        sessions += 1
        messages += row["dialogue_user_messages"]
        followups += row["dialogue_followups"]
        if profiles is not None:
            profiles.append([row["dialogue_followups"], row["dialogue_redos"],
                             row["dialogue_verification_requests"], row["dialogue_corrections"]])
        if not row["dialogue_followups"]:
            continue
        multi += 1
        # Match dialogue.extract's eligibility test for the 12 overlapping rules.
        # Payload-only messages still occupy their place, including the first one.
        readable = sum(bool(instruction_text(s.strip().lower())) for s in texts[1:])
        measured += readable
        for name, pair in counts.items():
            hits = row[name]
            if (hits is None) != (readable == 0):
                raise ValueError
            if hits:
                pair[0] += hits
                pair[1] += 1

    return {
        "version": dictionary["version"], "fields": len(fields), "sessions": sessions,
        **({"profiles": profiles} if profiles is not None else {}),
        "multiSessions": multi, "messages": messages, "followups": followups,
        "measured": measured, "counts": counts,
    }


if __name__ == "__main__":
    try:
        print(json.dumps(aggregate(sys.stdin), allow_nan=False, separators=(",", ":")))
    except Exception:
        sys.exit(1)  # Never include a traceback or input fragments in a report.
