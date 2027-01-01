"""从主回合或显式任务计算过程证据。只返回汇总数，不返回事件、时刻或标识。"""
from __future__ import annotations

from bisect import bisect_left, bisect_right
from datetime import UTC, datetime
from itertools import pairwise
from statistics import median

from .records import TOOL_TYPES
from .workload import _instant, _ratio, _tool_span, _turn_span, _value, _work


FIELDS = {}


def _add(key, label, unit, definition, use):
    FIELDS["process_" + key] = label, unit, definition, use, None


_STEER = "计时完整的已结束主回合，以第二条普通用户消息完成为界，排除问卷回填。"
_FAIL = "限已结束主回合或明确结束的单条导入任务，工具结果和区间齐全。逐次失败只看结束后才启动的工具。"
_VISIBLE = "自然结束且有最终答复的主回合，从回合起点至末次最终答复开始，进度、异步和答复区间均可定位。"
_COMPACT = "已结束主回合内用量连续，同模型相邻通知之间严格包含一次完整压缩，排除交叠和边界不明的记录。"

_add("steer_timed_turns", "可定位首次追加的回合数", "次",
     _STEER + "统计可定位的回合。", "核对追加时点统计的样本量。")
_add("first_steer_elapsed_share_p50", "首次追加时已过时间比例中位数", "比例",
     _STEER + "各回合已过时间除以正的回合时长，取中位数。", "区分开局补充要求和后期调整。")
_add("post_steer_tool_starts", "追加后新启动工具数", "次",
     _STEER + "全部相关工具均可定位时，统计严格晚于分界点启动的工具。", "排除追加前已经运行的工具。")
_add("post_steer_noncache_share", "追加后净用量占追加回合的比例", "比例",
     _STEER + "用量连续且通知齐全时，界后收到的输入减缓存读取再加输出，除以这些回合的净用量合计。",
     "观察追加后记录的负担，可能含在途调用，不能推断追加导致的花费。")
_add("failed_tool_followup_n", "失败后有新工具启动的次数", "次",
     _FAIL + "至少有一次此类启动的失败数。", "区分有无后续执行记录，非零退出可能符合预期。")
_add("failed_tool_later_success_n", "失败后另有工具成功的次数", "次",
     _FAIL + "至少有一次此类成功的失败数。", "核对等待时间样本量，后续成功不等于修复。")
_add("failed_tool_same_kind_later_n", "失败后另有同类工具成功的次数", "次",
     _FAIL + "类别均已知时，至少有一次同类成功的失败数。", "观察工具类别的延续，不能断定是同一操作的重试。")
_add("failure_to_next_success_p50_ms", "失败至后续成功工具启动的间隔中位数", "毫秒",
     _FAIL + "取最早启动的成功工具与失败结束之间的间隔中位数。", "观察后续成功操作的启动等待，不推断故障恢复时间。")
_add("progress_timed_turns", "可计算消息间隔的回合数", "次",
     _VISIBLE + "统计满足条件的回合。", "核对可见消息间隔的覆盖范围。")
_add("no_progress_completed_turns", "未播报进度的自然结束回合数", "次",
     _VISIBLE + "统计没有进度消息的回合，异步消息另计。", "结合时长区别短答与长任务。")
_add("silent_gap_peak_ms", "最长助手消息空档", "毫秒",
     _VISIBLE + "合并重叠区间，取各回合首条消息前及消息间空档的最大值。", "描述用户可见的消息节奏，空档可能包含工具运行。")
_add("silent_gap_p90_ms", "助手消息空档 P90", "毫秒",
     _VISIBLE + "合并重叠区间，首条消息前及消息间空档升序取总数乘 90% 向上取整的名次。", "比较空档长尾，不跨回合累计。")
_add("compact_pair_n", "可比较的压缩前后通知对数", "次",
     _COMPACT + "统计输入量已知的通知对。", "核对压缩前后对比的样本量。")
_add("compact_input_drop_p50_tokens", "压缩前后输入降幅中位数", "Token",
     _COMPACT + "压缩前输入减后一次输入，未下降记零，逐对取中位数。", "识别上下文缩短迹象，不能当作节省量。")
_add("compact_followup_cache_hit_share", "压缩后首条通知缓存命中比例", "比例",
     _COMPACT + "压缩后首条通知缓存读量均已知时，以合计缓存读量除以合计输入量。", "观察压缩之后的缓存利用。")

# workload 以公历序日为原点，原生阶段则使用 Unix 毫秒。比较时统一为整数微秒。
_EPOCH = _instant(datetime(1970, 1, 1, tzinfo=UTC))
_KINDS = frozenset(TOOL_TYPES) - {"other"}
_USAGE = ("post_steer_noncache_share", "compact_pair_n", "compact_input_drop_p50_tokens",
          "compact_followup_cache_hit_share")


def _phases(turn, tags, bounds):
    events = []
    for tag, a, b in turn.phases:
        if tag not in tags:
            continue
        if a is None or b is None:
            return None
        start, end = _EPOCH + a * 1000, _EPOCH + b * 1000
        if not bounds[0] <= start <= end <= bounds[1]:
            return None
        events.append((start, end, tag))
    return events


def _notices(turn, bounds):
    if not turn.calls or turn.counts["usage_discontinuities"]:
        return None
    stamps = [_instant(c.get("recorded_at")) for c in turn.calls]
    if (None in stamps or stamps[0] < bounds[0] or stamps[-1] > bounds[1]
            or any(b < a for a, b in pairwise(stamps))):
        return None
    return stamps


def _tools(tools, bounds):
    timed = []
    for tool in tools:
        span = _tool_span(tool)
        if not span or span[0] < bounds[0] or span[1] > bounds[1]:
            return None
        kind = tool.get("kind")
        category = kind if isinstance(kind, str) and kind in _KINDS else None
        timed.append((*span, tool.get("status"), category))
    return timed


def _followups(out, groups):
    # 每次失败都独立寻找其后的操作。提前启动、较晚结束的并行工具不算后继。
    waits = []
    failures = followups = same_kind = 0
    known_kinds = True
    for tools in groups:
        if not tools or any(state not in ("success", "failed") for _, _, state, _ in tools):
            continue
        if not any(state == "failed" for _, _, state, _ in tools):
            continue
        known_kinds &= all(kind is not None for _, _, _, kind in tools)
        last_start = max(a for a, _, _, _ in tools)
        successes = sorted(a for a, _, state, _ in tools if state == "success")
        last_kind = {}
        for a, _, state, kind in tools:
            if state == "success" and kind is not None:
                last_kind[kind] = max(last_kind.get(kind, a), a)
        for _, end, state, kind in tools:
            if state != "failed":
                continue
            failures += 1
            followups += last_start > end
            i = bisect_right(successes, end)
            if i < len(successes):
                waits.append((successes[i] - end) / 1000)
                same_kind += last_kind.get(kind, end) > end
    if failures:
        out.update(failed_tool_followup_n=followups, failed_tool_later_success_n=len(waits),
                   failed_tool_same_kind_later_n=same_kind if known_kinds else None,
                   failure_to_next_success_p50_ms=median(waits) if waits else None)


def _steering(out, timed):
    positions = []
    total = after = starts = 0
    complete_tools = complete_usage = True
    for turn, bounds, tools, stamps in timed:
        n = turn.counts["requests"]
        if n < 2:
            continue
        requests = _phases(turn, ("request",), bounds)
        if (not requests or len(requests) != n
                or any(b[1] < a[1] for a, b in pairwise(requests))):
            continue
        cutoff = requests[1][1]
        positions.append((cutoff - bounds[0]) / (bounds[1] - bounds[0]))
        if tools is None:
            complete_tools = False
        else:
            starts += sum(a > cutoff for a, _, _, _ in tools)
        amounts = [_work(c) for c in turn.calls]
        if not stamps or None in amounts:
            complete_usage = False
        else:
            total += sum(amounts)
            after += sum(amount for amount, stamp in zip(amounts, stamps) if stamp > cutoff)
    if positions:
        out.update(steer_timed_turns=len(positions), first_steer_elapsed_share_p50=median(positions),
                   post_steer_tool_starts=starts if complete_tools else None,
                   post_steer_noncache_share=_ratio(after, total) if complete_usage else None)


def _gaps(out, timed):
    gaps = []
    eligible = without = 0
    for turn, bounds, _, _ in timed:
        if turn.state != "completed" or not turn.counts["final_messages"]:
            continue
        events = _phases(turn, ("progress", "async", "final"), bounds)
        assistant = [m.get("_phase") for m in turn.messages if m.get("role") == "assistant"]
        if (not events or any(p not in ("async", "final") for p in assistant)
                or assistant.count("final") != turn.counts["final_messages"]
                or assistant.count("async") != turn.counts["async_messages"]):
            continue
        finals = [a for a, _, tag in events if tag == "final"]
        if not finals:
            continue
        eligible += 1
        without += not turn.counts["progress_messages"]
        cursor = bounds[0]
        last = max(finals)
        for start, end, _ in sorted(events):
            if start > last:
                break
            if start >= cursor:
                gaps.append((start - cursor) / 1000)
            cursor = max(cursor, end)
    if gaps:
        gaps.sort()
        out.update(progress_timed_turns=eligible, no_progress_completed_turns=without,
                   silent_gap_peak_ms=gaps[-1], silent_gap_p90_ms=gaps[(90 * len(gaps) - 1) // 100])


def _compression(out, timed):
    drops, following = [], []
    for turn, bounds, _, stamps in timed:
        if not stamps or len(stamps) < 2 or not turn.counts["context_compactions"]:
            continue
        events = _phases(turn, ("compact",), bounds)
        if not events:
            continue
        starts = sorted(a for a, _, _ in events)
        ends = sorted(b for _, b, _ in events)
        for i, (a, b) in enumerate(pairwise(stamps)):
            # 同一对通知之间有多次压缩、跨界压缩或压缩与通知同刻，均无法唯一归属。
            index = bisect_left(ends, a)
            if bisect_right(starts, b) - index != 1 or starts[index] <= a or ends[index] >= b:
                continue
            left, right = turn.calls[i:i + 2]
            if left.get("model") in (None, "unknown") or left["model"] != right.get("model"):
                continue
            before, after = _value(left, "input_tokens"), _value(right, "input_tokens")
            if before is None or after is None:
                continue
            drops.append(max(0, before - after))
            following.append(right)
    if drops:
        out.update(compact_pair_n=len(drops), compact_input_drop_p50_tokens=median(drops))
        reads = [_value(c, "cache_read_tokens") for c in following]
        if None not in reads:
            out["compact_followup_cache_hit_share"] = _ratio(sum(reads), sum(c["input_tokens"] for c in following))


def _fields(values):
    return {key: values.get(key.removeprefix("process_")) for key in FIELDS}


def summarize(turns, *, incomplete=False):
    """复用已解析主回合。输入中没有结束或计时依据的回合不参与配对。"""
    timed = []
    for turn in turns:
        bounds = _turn_span(turn)
        if (not turn.observed or turn.state not in ("completed", "aborted")
                or not bounds or bounds[0] >= bounds[1] or turn.start > turn.end):
            continue
        steered = turn.counts["requests"] >= 2
        need_notices = steered or turn.counts["context_compactions"]
        stamps = _notices(turn, bounds) if need_notices and not incomplete else None
        need_tools = steered or any(t.get("status") == "failed" for t in turn.tools)
        tools = _tools(turn.tools, bounds) if need_tools else None
        timed.append((turn, bounds, tools, stamps))
    values = {}
    _followups(values, (tools for _, _, tools, _ in timed))
    _steering(values, timed)
    _gaps(values, timed)
    _compression(values, timed)
    return _fields(values)


def extract(raw, row):
    """旧版 600 项汇总不能还原事件顺序。普通任务仅在明确结束且工具有计时时比较后继。"""
    from .native import Signals

    if raw is None:
        return dict.fromkeys(FIELDS)
    signals = raw.get("_codex")
    if isinstance(signals, Signals):
        result = {key: signals.values.get(key) for key in FIELDS}
        if raw.get("usage_incomplete") or row.get("usage_gap_reported"):
            result.update({"process_" + key: None for key in _USAGE})
        return result
    values = {}
    if row.get("outcome") in ("success", "partial", "failed", "abandoned"):
        start, duration = _instant(raw.get("started_at")), _value(row, "wall_ms")
        if start is not None and duration:
            tools = raw.get("tools", [])
            if tools and all(t.get("turn_id") == tools[0].get("turn_id") for t in tools):
                _followups(values, [_tools(tools, (start, start + 1000 * duration))])
    return _fields(values)
