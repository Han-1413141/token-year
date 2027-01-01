"""唯一接触原始任务的转换边界。这里不做文件或网络 I/O。"""
from __future__ import annotations

from collections import Counter, defaultdict
from dataclasses import dataclass, field, replace
from datetime import datetime, timedelta, timezone
from typing import Any

from .adapters import normalize_call
from .features import FEATURE_DOMAINS, extract_features
from .pricing import Catalog, Quote, money_nanos, price_call

NANO = 1_000_000_000
DAY_MS = 86_400_000
OUTCOMES = ("success", "partial", "failed", "abandoned", "unknown")
CHECKS = ("tests", "review", "benchmark", "user", "unspecified")
MODES = ("agent", "chat", "batch", "unknown")
ERRORS = ("timeout", "rate_limit", "server", "client", "safety", "other")
TOOL_TYPES = ("search", "web", "code", "file", "terminal", "browser", "database", "other")
MAX_EVENTS = 100_000


def _time(x: Any) -> datetime:
    if type(x) is not str or len(x) > 48 or len(x) < 16 or x[10] not in ("T", " "):
        raise ValueError("invalid timestamp")
    try:
        dt = datetime.fromisoformat(x)
        if dt.tzinfo is not None:
            return dt.astimezone(timezone.utc)
    except (ValueError, OverflowError):
        pass
    raise ValueError("timestamp needs timezone")


def _count(x: Any, limit: int) -> int | None:
    if x is not None and (type(x) is not int or not 0 <= x <= limit):
        raise ValueError("invalid count")
    return x


def _enum(value: Any, choices: tuple) -> str:
    if type(value) is not str or value not in choices:
        raise ValueError("invalid label")
    return value


def _flag(obj: dict, key: str) -> bool:
    value = obj.get(key, False)
    if type(value) is not bool:
        raise ValueError("invalid flag")
    return value


def _numbers(objects: list[dict], key: str) -> list[int]:
    return [o[key] for o in objects if o.get(key) is not None]


def _array(obj: dict, key: str) -> list[dict]:
    items = obj.get(key, [])
    if type(items) is not list or len(items) > MAX_EVENTS or any(type(x) is not dict for x in items):
        raise ValueError("invalid event list")
    return items


def outcome(raw: dict) -> tuple[str, bool]:
    state = _enum(raw.get("status", "unknown"), OUTCOMES)
    verified = _flag(raw, "verified")
    if state == "unknown" and verified:
        raise ValueError("unknown verdict")
    return state, verified


def _features(raw: dict, messages: list[dict]) -> dict:
    features = extract_features(messages, category=raw.get("category"), difficulty=raw.get("difficulty"))
    if set(features) != set(FEATURE_DOMAINS):
        raise ValueError("feature schema mismatch")
    for name, domain in FEATURE_DOMAINS.items():
        if type(features[name]) is not type(domain[0]) or features[name] not in domain:
            raise ValueError("unsafe feature")
    return features


@dataclass(frozen=True, slots=True)
class Task:
    """只允许写入此结构。无提示词、输出、路径、标识原文、模型原名或精确开始时刻。"""
    features: dict
    mode: str
    evaluation: str
    status: str
    verified: bool
    model: str
    source: str
    cost: int | None
    wall: int | None
    human: int | None
    rework: int | None
    rating: int | None
    checks_passed: int | None
    checks_total: int | None
    turns: int
    calls: int
    retries: int
    call_failures: int
    errors: dict
    by_model: dict
    tools: dict
    tool_failures: int
    tool_ms: int | None
    tool_cost: int
    usage_incomplete: bool

    @property
    def accepted(self) -> bool:
        return self.status == "success"

    @property
    def independent(self) -> bool:
        return self.verified and self.evaluation in ("tests", "review", "benchmark")

@dataclass(slots=True)
class CallTrace:
    """仅在单任务特征提取期间存活，不能写入数据库或序列化。"""
    calls: list[dict] = field(default_factory=list, repr=False)
    quotes: list[Quote] = field(default_factory=list, repr=False)


def _call_stats(calls: list[dict], catalog: Catalog, start: datetime | None, end: datetime | None,
                trace: CallTrace | None = None) -> tuple[dict, dict, int, int]:
    """每个模型一条无序合计，避免保留会话轨迹。"""
    models = defaultdict(Counter)
    errors = Counter()
    retries = failures = 0
    for original in calls:
        call = normalize_call(original)
        stamp = original.get("started_at") or original.get("recorded_at")
        at = _time(stamp) if stamp else start
        quote = price_call(call, catalog, (at or datetime.min).date())
        if quote.source == "estimated" and not at:
            quote = replace(quote, cost_nanos=None, source="missing")
        if (quote.source == "estimated" and not stamp and start.date() != end.date()
                and price_call(call, catalog, end.date()).cost_nanos != quote.cost_nanos):
            # 调价前后金额不同且没有调用时刻，保留用量而不猜测账期。
            quote = replace(quote, cost_nanos=None, source="missing")
        if trace is not None:
            trace.calls.append(call)
            trace.quotes.append(quote)
        stats = models[quote.model]
        stats["n"] += 1
        if quote.cost_nanos is not None:
            stats["cost"] += quote.cost_nanos
            stats["costed"] += 1
            stats[quote.source] += 1
        for field in ("input_tokens", "cache_read_tokens", "cache_write_tokens",
                      "output_tokens", "reasoning_tokens"):
            value = getattr(quote, field)
            if value is not None:
                stats[field] += value
                stats[field + "_n"] += 1
        duration = _count(call.get("duration_ms"), 366 * DAY_MS)
        ttft = _count(call.get("ttft_ms"), 366 * DAY_MS)
        if ttft is not None and duration is not None and ttft > duration:
            raise ValueError("first token after call")
        for name, value in (("duration_ms", duration), ("ttft_ms", ttft)):
            if value is not None:
                stats[name] += value
                stats[name + "_n"] += 1
        if duration and quote.output_tokens is not None:
            stats["timed_out_tokens"] += quote.output_tokens
            stats["timed_ms"] += duration
        if _flag(call, "retry"):
            retries += 1
            stats["retry"] += 1
        if call.get("status") in ("failed", "cancelled"):
            failures += 1
            stats["failed"] += 1
            error = call.get("error_type")
            errors[error if error in ERRORS else "other"] += 1
    return {label: dict(stats) for label, stats in models.items()}, dict(errors), retries, failures


def distill(raw: dict, catalog: Catalog, *, trace: CallTrace | None = None) -> Task:
    if type(raw) is not dict:
        raise ValueError("invalid task")
    # 无状态提取不读取用户或任务 ID，也不为缺失时刻编造一个日期。
    start = _time(raw.get("started_at")) if raw.get("started_at") is not None else None
    wall = _count(raw.get("duration_ms"), 366 * DAY_MS)
    if raw.get("ended_at") is not None:
        if start is None:
            raise ValueError("missing start")
        end = _time(raw["ended_at"])
        measured = round((end - start).total_seconds() * 1000)
        if end < start or (wall is not None and abs(wall - measured) > 1):
            raise ValueError("inconsistent duration")
        wall = _count(measured, 366 * DAY_MS)
    human = _count(raw.get("human_ms"), 366 * DAY_MS)
    rework = _count(raw.get("rework_ms"), 366 * DAY_MS)
    if human is not None and rework is not None and rework > human:
        raise ValueError("rework exceeds human time")
    rating = _count(raw.get("rating"), 5)
    passed = _count(raw.get("checks_passed"), 1_000_000)
    total = _count(raw.get("checks_total"), 1_000_000)
    if (rating == 0 or (passed is None) != (total is None)
            or (total is not None and (total == 0 or passed > total))):
        raise ValueError("invalid quality data")
    state, verified = outcome(raw)
    messages = _array(raw, "messages")
    features = _features(raw, messages)
    calls = _array(raw, "calls")
    tools = _array(raw, "tools")
    finish = start + timedelta(milliseconds=wall or 0) if start is not None else None
    by_model, errors, retries, failures = _call_stats(calls, catalog, start, finish, trace)
    if len(by_model) > 1:
        model = "mixed"
    else:
        model = next(iter(by_model), "unknown")
    incomplete = _flag(raw, "usage_incomplete")
    tool_counts = Counter()
    tool_failures = tool_cost = 0
    tool_unpriced = False
    for t in tools:
        kind = t.get("kind")
        tool_counts[kind if kind in TOOL_TYPES else "other"] += 1
        tool_failures += t.get("status") == "failed"
        _count(t.get("duration_ms"), 366 * DAY_MS)
        if "cost_usd" in t and t["cost_usd"] is None:
            tool_unpriced = True
        else:
            tool_cost += money_nanos(t.get("cost_usd", 0))
    tool_times = _numbers(tools, "duration_ms")
    tool_ms = sum(tool_times) if len(tool_times) == len(tools) else None
    # 任务账单已含调用、工具和附加开销，不二次加总。
    cost, source = None, "missing"
    if raw.get("cost_usd") is not None:
        cost, source = money_nanos(raw["cost_usd"]), "billed"
    elif (calls and not incomplete and not tool_unpriced and raw.get("other_cost_usd", 0) is not None
          and all(m.get("costed", 0) == m["n"] for m in by_model.values())):
        cost = sum(m["cost"] for m in by_model.values()) + tool_cost + money_nanos(raw.get("other_cost_usd", 0))
        source = "estimated" if any(m.get("estimated") for m in by_model.values()) else "billed"
    return Task(features=features, mode=_enum(raw.get("mode", "unknown"), MODES),
                evaluation=_enum(raw.get("evaluation", "unspecified"), CHECKS), status=state,
                verified=verified, model=model, source=source, cost=cost, wall=wall, human=human,
                rework=rework, rating=rating, checks_passed=passed, checks_total=total,
                turns=sum(m.get("role") == "user" for m in messages), calls=len(calls),
                retries=retries, call_failures=failures, errors=errors, by_model=by_model,
                tools=dict(tool_counts), tool_failures=tool_failures, tool_ms=tool_ms,
                tool_cost=tool_cost, usage_incomplete=incomplete)
