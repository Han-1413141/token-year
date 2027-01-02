"""Private side of the offline annual and standalone statistics commands. Never write raw rows."""
from __future__ import annotations

import hashlib
import importlib.util
import io
import json
import os
import re
import runpy
import stat
import sys
import sysconfig
from collections import Counter, defaultdict
from datetime import datetime
from functools import cache
from pathlib import Path

if sys.version_info < (3, 11):
    sys.exit(3)

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "src"))
from modelcost_stats import extract_task, feature_dictionary
from modelcost_stats.research import extend_features
from modelcost_stats.adapters import iter_sessions
from modelcost_stats.pricing import Catalog
from modelcost_stats.reprice import BY_CODE

MAX_LINE = 8 << 20
MAX_SESSION = 256 << 20
# Match only public IDs. A custom deployment's prefix is not a model mapping.
# Mirrors public/entry.js plus dated provider variants and the bundled standard table.
PUBLIC = {
    "gpt": "gpt-4o gpt-4o-mini gpt-4.1 gpt-4.1-mini o3 o4-mini gpt-5 gpt-5-mini gpt-5-codex gpt-5.1 "
        "gpt-5.1-codex gpt-5.1-codex-max gpt-5.2 gpt-5.2-codex gpt-5.3-codex gpt-5.3-codex-spark gpt-5.4 "
        "gpt-5.4-mini gpt-5.5 gpt-5.6-pro gpt-5.6-luna gpt-5.6-sol gpt-6 gpt-6-pro gpt-6-luna gpt-6-sol "
        "gpt-6-astra gpt-6.1-sol gpt-6.2-sol gpt-6.2-astra gpt-6.3-astra gpt-5.6-terra gpt-6.1-terra",
    "claude": "claude-opus-4-5 claude-opus-4-6 claude-opus-4-7 claude-opus-4-8 claude-sonnet-4-5 "
        "claude-sonnet-4-6 claude-haiku-4-5 claude-opus-5-5 claude-sonnet-5-5 claude-sonnet-4-5-20250929 "
        "claude-opus-4-5-20251101 claude-haiku-4-5-20251001 claude-sonnet-4-20250514 claude-opus-4-20250514",
    "gemini": "gemini-2.5-pro gemini-2.5-flash gemini-3-pro gemini-3-flash gemini-3-pro-preview "
        "gemini-3.1-pro-preview gemini-3.8-flash gemini-4-neon gemini-4-carbon gemini-4-argon gemini-4-hydrogen",
    "deepseek": "deepseek-chat deepseek-reasoner deepseek-v3.2 deepseek-r1 deepseek-flash deepseek-v4-pro "
        "deepseek-v4-flash deepseek-v4.1-flash deepseek-v4-flash-vision-exp",
    "glm": "glm-4.7 glm-5 glm-5.1 glm-5.2 glm-5.3 glm-5.3-flash glm-4.5 glm-4.6",
    "kimi": "kimi-k2 kimi-k2.5 kimi-k3 kimi-k3.1-pro",
    "qwen": "qwen3-coder qwen3-coder-plus qwen3.5-plus qwen3.6-plus qwen-plus qwen-max",
    "grok": "grok-code-fast-1 grok-4 grok-4.1",
    "minimax": "minimax-m2 minimax-m2.5 minimax-m2.7 minimax-m3",
    "mimo": "mimo-v2-pro mimo-v2.5-pro mimo-v2.6-pro",
    "doubao": "doubao-seed-1.6 doubao-seed-2.0-pro",
    "hunyuan": "hy3 hy4-preview hy4-flash-dev",
    "llama": "llama-3.3 llama-4",
    "mistral": "mistral-large mistral-small",
}
FAMILIES = {model: family for family, names in PUBLIC.items() for model in names.split()}
# Keep distinct public IDs distinct while measuring switches, returns, and
# concentration. Only the final grouping label is projected to the family.
CATALOG = Catalog.from_dict({"models": [{"label": model, "ids": [model]} for model in FAMILIES]})


def features(task):
    families = set()
    for call in task.get("calls", []):
        model = call.get("model") or call.get("modelVersion")
        if isinstance(model, str) and model.lower() in FAMILIES:
            call["model"] = model.lower()
            families.add(FAMILIES[call["model"]])
    row = extract_task(task, CATALOG)
    if row["model_identification"] != 1 or not families:
        row["model_label"] = "unknown"
    else:
        row["model_label"] = next(iter(families)) if len(families) == 1 else "mixed"
    return row


def year_of(stamp):
    date = datetime.fromisoformat(stamp)
    if date.tzinfo is None:
        raise ValueError
    return date.astimezone().year


def regular(path, directory=False):
    info = path.lstat()
    return (not getattr(info, "st_file_attributes", 0) & stat.FILE_ATTRIBUTE_REPARSE_POINT and
            (stat.S_ISDIR if directory else stat.S_ISREG)(info.st_mode))


def settlement_row(task):
    # Settlement amounts are attributed per root goal, not to a fabricated
    # API call. Keep telemetry absent, including fields which otherwise default
    # to zero on an empty transcript.
    entry = task["settlement"]
    if (not isinstance(entry, dict) or entry.get("synthetic") is not False or
            entry.get("modelFamily") not in {*PUBLIC, "unknown"} or
            any(task.get(key) for key in ("messages", "tools", "calls", "code", "delivery"))):
        raise ValueError
    status = entry.get("status")
    attempts, minor = task.get("attempts"), entry.get("netMinor")
    billing, allocation = entry.get("billing"), entry.get("allocation")
    phase = task.get("progress")
    if (status not in {"accepted", "failed", "partial", "abandoned"} or
            task.get("status") != ("success" if status == "accepted" else status) or
            ((phase is not None or status == "partial") and
             (not isinstance(phase, dict) or phase.get("phase") != "ended")) or
            type(attempts) is not int or not 1 <= attempts <= 1000 or
            type(minor) is not int or not 0 <= minor < 2**53 or
            entry.get("currency") not in {"USD", "CNY", "EUR"} or
            entry.get("costCoverage") not in {"total_execution", "model_only"} or
            billing not in {"api", "subscription", "mixed"} or
            allocation not in {"direct", "tokens", "equal", "itemized"} or
            (allocation != "itemized" and (billing == "api") != (allocation == "direct"))):
        raise ValueError
    row = recorded_result(task, entry["modelFamily"])
    if task.get("classificationBasis") != "original_request":
        # A later scope change does not describe the opening request.
        for key in ("category", "category_origin", "difficulty", "difficulty_origin", "mode"):
            row[key] = None
    return row


def recorded_result(task, family):
    values = extract_task(task, CATALOG)
    observed = {"category", "category_origin", "difficulty", "difficulty_origin",
                "outcome", "evaluation", "wall_ms", "human_ms", "rework_ms", "rework_share",
                "checks_total", "checks_passed", "check_pass_share", "rating"}
    if task.get("verified") is not None:
        observed.update(("independent_review", "verified_success"))
    if "settlement" not in task and task.get("cost_usd") is not None:
        observed.update(("task_cost_usd", "bill_source"))
    if "mode" in task:
        observed.add("mode")
    row = {key: value if key in observed else None for key, value in values.items()}
    row["model_label"] = family
    return row


def prepared(raw, base, briefs):
    fields = extend_features(raw, base)
    if not briefs:
        return fields
    # Keep local observation records separate from the statistical row. Only
    # closed-vocabulary prose may accompany the row across the Python/JS pipe.
    from modelcost_stats.narrative import brief_with_units
    from modelcost_stats.work_units import gap_reason
    changes = set()
    story, units = brief_with_units(raw, fields, changes=changes)
    # gap is a closed local diagnostic, never a field of a brief or a sharing group.
    detail = {"units": units} if units else {"gap": gap_reason(changes, fields)}
    return {"fields": fields, "brief": story, **detail}


def imported(path, mode, year, skipped, source, *, briefs=False):
    """Only load the specified file. The validator is bundled code, never input code."""
    if not regular(path):
        raise ValueError
    report = runpy.run_path(str(ROOT / "scripts/feature-report.py"))
    seen = set()
    with path.open("rb") as stream:
        for index, line in enumerate(iter(lambda: stream.readline(MAX_LINE + 1), b"")):
            if len(line) > MAX_LINE:
                raise ValueError
            row = report["parse"](line.removeprefix(b"\xef\xbb\xbf") if not index else line)
            if mode == "features":
                label = row["model_label"]
                report["validate"](row)  # checks 600 keys, types, domains, totals and evidence
                # Never infer a provider from a private alias. The standard table
                # contains GPT models only. Its short codes are a second source.
                name = (label or "").lower()
                if row["std_model"] in BY_CODE:
                    row["model_label"] = "gpt"
                elif name == "mixed" or row["std_model"] == "mixed":
                    row["model_label"] = "mixed"
                else:
                    row["model_label"] = name if name in PUBLIC else FAMILIES.get(name, "unknown")
                yield prepared(None, row, briefs)
                continue
            if not isinstance(row, dict) or "_edits" in row or "_codex" in row:
                raise ValueError
            settlement = "settlement" in row
            source.add("settlement" if settlement else "tasks")
            if len(source) > 1 or (settlement and year):
                raise ValueError
            if not settlement and not any(row.get(k) for k in ("messages", "calls", "tools", "delivery", "observations", "code", "taskKind")):
                raise ValueError
            if year:
                if not row.get("started_at"):
                    skipped["uncertain"] += 1
                    continue
                stamps = [row["started_at"], row.get("ended_at")]
                for key in ("messages", "calls", "tools"):
                    for event in row.get(key, []):
                        stamps.extend(event.get(k) for k in ("started_at", "recorded_at", "ended_at", "timestamp"))
                if any(year_of(t) != year for t in stamps if t):
                    skipped["outside"] += 1
                    continue
            if row.get("task_id"):
                key = (identifier(row.get("user_id", "local")), identifier(row["task_id"]))
                if key in seen:
                    skipped["duplicate"] += 1
                    continue
                seen.add(key)
            if settlement:
                base = settlement_row(row)
            elif any(row.get(k) for k in ("messages", "calls", "tools")):
                base = features(row)
            else:
                base = recorded_result(row, "unknown")
            yield prepared(row, base, briefs)


def identifier(value):
    if not isinstance(value, str) or not value.strip() or len(value) > 512:
        raise ValueError
    return value.strip()


@cache
def zstd_opener():
    try:
        from compression import zstd
        return zstd.open
    except ImportError:
        pass

    # Keep -I -S. Load only the interpreter's installed package, never a
    # user site, .pth, current directory, or Python code from the log tree.
    try:
        root = Path(sysconfig.get_path("platlib")).resolve(strict=True)
        init = root / "zstandard" / "__init__.py"
        if init.resolve(strict=True) != init or not regular(init):
            return None
        spec = importlib.util.spec_from_file_location("zstandard", init)
        module = importlib.util.module_from_spec(spec)
        sys.modules["zstandard"] = module
        spec.loader.exec_module(module)
    except Exception:
        sys.modules.pop("zstandard", None)
        return None

    def open_stream(path, mode):
        decoder = module.ZstdDecompressor(max_window_size=MAX_SESSION)
        return io.BufferedReader(module.open(path, mode, dctx=decoder))

    return open_stream


def files(folder, skipped, depth=0):
    try:
        if depth > 10 or not regular(folder, directory=True):
            skipped["link"] += 1
            return
        with os.scandir(folder) as entries:
            for entry in entries:
                path = Path(entry.path)
                if entry.is_dir(follow_symlinks=False):
                    yield from files(path, skipped, depth + 1)
                elif entry.is_symlink():
                    skipped["link"] += 1
                elif entry.name.endswith((".jsonl", ".jsonl.zst", ".jsonl.zstd")):
                    if not regular(path):
                        skipped["link"] += 1
                    elif path.suffix != ".jsonl" and zstd_opener() is None:
                        skipped["compressed"] += 1
                    else:
                        yield path
    except FileNotFoundError:
        return
    except OSError:
        skipped["unreadable"] += 1


def lines(path):
    size = 0
    if not regular(path):
        raise ValueError
    with (path.open("rb") if path.suffix == ".jsonl" else zstd_opener()(path, "rb")) as stream:
        for n, line in enumerate(iter(lambda: stream.readline(MAX_LINE + 1), b"")):
            size += len(line)
            if size > MAX_SESSION or len(line) > MAX_LINE or n >= 100_000:
                raise ValueError
            if n == 0:
                line = line.removeprefix(b"\xef\xbb\xbf")
            if line.strip():
                yield line.decode("utf-8")


def session_header(path, source, year):
    # Read only to the first identifier. Reject out-of-year and non-personal
    # headers before opening the full stream. Keep the identity in the index
    # so that even a skipped archive can disqualify a conflicting copy.
    for line in lines(path):
        row = json.loads(line)
        if source == "codex" and row.get("type") == "session_meta":
            sid = identifier(row["payload"]["id"])
        elif source == "claude" and row.get("sessionId"):
            sid = identifier(row["sessionId"])
        else:
            continue
        return sid, examine(row, source, year, {})
    return None, "uncertain"


def digest(path):
    value = hashlib.sha256()
    for line in lines(path):
        value.update(line.rstrip().encode())
        value.update(b"\n")
    return value.digest()


def nonpersonal(record):
    source = record.get("source")
    src = source if isinstance(source, dict) else {}
    if any(obj.get(key) for obj in (record, src) for key in (
        "isSidechain", "isSubAgent", "parent_thread_id", "forked_from_id", "agent_role", "agentId",
        "agent_id", "isHeadless", "automated", "isAutomated", "automation_id", "automationId", "forwardedBy",
        "forwarded_by", "backgroundTaskNotification", "isForwarded", "parentSessionId", "isSynthetic", "synthetic"
    )) or "subagent" in src:
        return True
    return any(isinstance(flag, str) and re.fullmatch(
        r"relay(?:ed)?|forwarded|agent[-_ ]message|scheduled?(?:[-_ ]task)?|automation|cron|exec|"
        r"subagent|agent|headless|system|background|tool|runtime-context", flag, re.I)
        for flag in (source, src.get("kind"), src.get("type"), src.get("origin"),
                     record.get("origin"), record.get("kind"), record.get("thread_source")))


MARKER = re.compile(
    r"^\s*(?:Automation(?: ID| memory)?:|\[(?:cron|scheduled[\s_-]task):|\[(?:forwarded|agent[-_ ]message)\b|"
    r"HEARTBEAT\b|Read HEARTBEAT\b|\[?headless\b|\[automated\b|<subagent_notification>|<teammate-message\b)", re.I)


# A Claude print command can arrive in the destination log as a normal user
# message. Codex is read first. Keep only local fingerprints for ten-minute
# matching. Ambiguous identical arrivals are all omitted, not assigned a sender.
PRINT = re.compile(r"""\bclaude(?:\.exe)?\s+(?:-p|--print)\s+(["'])([^\r\n]{1,65536}?)\1""", re.I)


def remember_dispatch(data, stamp, sent):
    if data.get("type") not in ("function_call", "custom_tool_call"):
        return
    raw = data.get("arguments") or data.get("input")
    if not isinstance(raw, str):
        return
    try:
        args = json.loads(raw)
    except (ValueError, RecursionError):
        args = {}
    args = args if isinstance(args, dict) else {}
    command = args.get("cmd") or args.get("command") or raw
    prompts = [m[2] for m in PRINT.finditer(command)] if isinstance(command, str) else []
    if re.search(r"(?:^|[._/])claude[._/]+(?:send(?:_message)?|prompt|run)$", str(data.get("name")), re.I):
        prompts.extend(args.get(k) for k in ("message", "prompt", "text", "input"))
    for prompt in prompts:
        if isinstance(prompt, str) and prompt.strip():
            at = datetime.fromisoformat(stamp).timestamp()
            key = hashlib.sha256(prompt.strip().encode()).digest()
            bucket = (key, at // 600)
            # For a ten-minute lookback only the earliest dispatch in the
            # current bucket and the latest in the previous one can matter.
            first, last = sent.get(bucket, (at, at))
            sent[bucket] = min(first, at), max(last, at)


def possible_dispatch(text, stamp, sent):
    key = hashlib.sha256(text.strip().encode()).digest()
    at = datetime.fromisoformat(stamp).timestamp()
    return any(0 <= at - t <= 600 for bucket in (at // 600, at // 600 - 1)
               for t in sent.get((key, bucket), ()))


def examine(row, source, year, sent):
    kind = row.get("type")
    data = row.get("payload" if source == "codex" else "message") or {}
    if not isinstance(data, dict):
        data = {}
    if nonpersonal(row) or nonpersonal(data):
        return "excluded"
    stamp = row.get("timestamp") or data.get("timestamp") or row.get("started_at")
    if stamp and year_of(stamp) != year:
        return "outside"
    if kind == "session_meta" and data.get("timestamp") and year_of(data["timestamp"]) != year:
        return "outside"
    if kind == "event_msg" and data.get("type") in ("task_started", "turn_started"):
        attr = data.get("turn_attribution") or {}
        root = data.get("root_turn_id") or attr.get("root_turn_id")
        if (root and root != data.get("turn_id")) or nonpersonal(attr):
            return "excluded"
    if source == "codex" and kind == "response_item" and stamp:
        remember_dispatch(data, stamp, sent)
    item = data.get("item") or {}
    if not isinstance(item, dict):
        item = {}
    user = kind == "user" or data.get("role") == "user" or data.get("type") == "user_message"
    if user or item.get("type") == "UserMessage":
        if source == "codex" and any(obj.get(k) for obj in (row, data, item)
                                     for k in ("isMeta", "isCompactInternal", "isSummary")):
            return "excluded"
        if not stamp:
            return "uncertain"
        parts = item.get("content") or data.get("content") or data.get("message")
        for part in parts if isinstance(parts, list) else [parts]:
            text = part
            if isinstance(part, dict):
                if nonpersonal(part):
                    return "excluded"
                text = part.get("text")
            if isinstance(text, str):
                if MARKER.match(text):
                    return "excluded"
                if source == "claude" and sent and possible_dispatch(text, stamp, sent):
                    return "uncertain"
        if nonpersonal(item):
            return "excluded"
    if not stamp and kind in ("assistant", "event_msg", "response_item", "token_usage_record"):
        return "uncertain"
    return None


def session(path, source, sid, year, skipped, sent, *, briefs=False, cue_builder=None):
    # iter_sessions deliberately hides parsing failures. Keep the skip reason
    # separate and never emit a partial session if we encounter a boundary.
    reason = None

    def checked():
        nonlocal reason
        for line in lines(path):
            reason = examine(json.loads(line), source, year, sent)
            if reason:
                raise ValueError
            yield line

    try:
        task = next(iter_sessions(checked(), source=source, user_id="local", capture_edits=True))
    except (ValueError, StopIteration):
        skipped[reason or "unreadable"] += 1
        return
    first = next((m for m in task["messages"] if m["role"] == "user"), None)
    if not first or first.get("_answer") or task["task_id"] != sid:
        skipped["uncertain"] += 1
        return
    # Native logs do not establish bills, even if a provider embeds an estimate.
    for call in task.get("calls", []):
        call.pop("cost_usd", None)
    for tool in task.get("tools", []):
        tool["cost_usd"] = None
    task["mode"] = "agent"
    row = features(task)
    row["independent_review"] = row["tool_cost_usd"] = None
    result = prepared(task, row, briefs)
    if briefs and cue_builder is not None:
        result["cue"] = cue_builder(task)
    yield result


def sessions(home, codex_home, year, skipped, *, briefs=False, cue_builder=None):
    if not year or not regular(home, directory=True):
        raise ValueError
    index = defaultdict(list)
    for source, base, subdir in (("codex", codex_home, "sessions"), ("codex", codex_home, "archived_sessions"),
                                 ("claude", home / ".claude", "projects")):
        try:
            if not regular(base, directory=True):
                skipped["link"] += 1
                continue
        except FileNotFoundError:
            continue
        except OSError:
            skipped["unreadable"] += 1
            continue
        folder = base / subdir
        for path in files(folder, skipped):
            if source == "claude" and ("subagents" in path.relative_to(folder).parts or path.name.startswith("agent-")):
                skipped["excluded"] += 1
                continue
            try:
                sid, reason = session_header(path, source, year)
                if sid:
                    index[source, sid].append((path, reason))
                else:
                    skipped["uncertain"] += 1
            except Exception:
                skipped["unreadable"] += 1
    # If a second copy marks a relay or differs in length, neither copy is safe.
    sent = {}
    for (source, sid), entries in index.items():
        try:
            path, reason = entries[0]
            if len(entries) > 1:
                paths = [p for p, _ in entries]
                if len({digest(path) for path in paths}) > 1:
                    skipped["conflict"] += len(paths)
                    continue
                skipped["duplicate"] += len(paths) - 1
            if reason:
                skipped[reason] += 1
                continue
            yield from session(path, source, sid, year, skipped, sent, briefs=briefs, cue_builder=cue_builder)
        except Exception:
            skipped["unreadable"] += 1


def main():
    mode, path, year, codex_home = sys.argv[1:]
    schema = feature_dictionary()
    if (mode not in {"sessions", "features", "tasks"} or sys.stdout.isatty() or
            (schema["version"], len(schema["fields"])) != ("task-features/1.3", 600)):
        raise ValueError
    skipped = Counter()
    source = set()
    path = Path(path)
    year = int(year or 0)
    if mode == "sessions":
        rows = sessions(path, Path(codex_home), year, skipped, briefs=True)
    else:
        rows = imported(path, mode, year, skipped, source, briefs=True)
    count = 0
    for row in rows:
        print(json.dumps(row, allow_nan=False, separators=(",", ":")))
        count += 1
    print(json.dumps({"skipped": skipped, "rows": count, "settlement": "settlement" in source}))


if __name__ == "__main__":
    try:
        main()
    except Exception:
        sys.exit(1)
