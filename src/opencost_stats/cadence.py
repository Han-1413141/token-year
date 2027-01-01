"""主回合用量通知的时间分布。通知时间不能还原 API 调用起止或模型速度。"""
from __future__ import annotations

from itertools import pairwise
from statistics import median
from typing import TYPE_CHECKING

from .workload import _fresh, _instant, _ratio, _reasoning, _sweep, _tool_span, _turn_span, _value

if TYPE_CHECKING:
    from .native import Turn


FIELDS = {}
_MINUTE = 60_000_000  # 微秒


def _field(key, label, definition, use, unit="比例"):
    FIELDS["cadence_" + key] = label, definition, use, unit, None


_GAP = "同一主回合相邻两条用量增量通知均有有效时间且未倒序，不跨缺失记录。"
_LONG = "相邻有效通知间隔至少 60 秒记为长间隔，跨回合重叠时段只计一次。"
_CLOCK = "主回合按结束时刻和时长倒推。"
_TIMED = _CLOCK + "每回合时长为正，均有用量通知且时间齐全、在回合内、未倒序。"
_TOOL = _CLOCK + "有工具且工具时间齐全的回合，工具区间按所属回合裁切。"
_BOUND = _CLOCK + "回合计时齐全且有可定位的工具活动，按所属回合裁切后取并集。"

_field("notice_time_coverage", "用量通知时间覆盖率", "有时区且在可核对回合边界内的用量通知数除以通知总数。未结束时只检查起点。", "判断有多少记录能用于时间分析。")
_field("timed_turn_share", "可分时段的主回合占比", _CLOCK + "时长为正、有用量通知且通知时间齐全、在回合内、未倒序的回合数除以主回合数。", "判断能否比较各阶段的用量。")
_field("gap_n", "可观察的通知间隔数", _GAP + "取满足条件的相邻对数，含同时到达。", "核对间隔分位数的样本量。", "次")
_field("gap_coverage", "相邻通知间隔覆盖率", _GAP + "有效对数除以各回合相邻对总数。", "识别时间缺失和倒序造成的偏差。")
_field("gap_zero_share", "同时到达的相邻通知占比", _GAP + "同一时刻的对数除以有效对数。", "观察集中记录或时间分辨率的影响。")
_field("gap_p50_ms", "用量通知间隔中位数", _GAP + "取间隔中位数，包含等待和记录延迟。", "了解通知节奏，不能解释为 API 时延。", "毫秒")
_field("gap_p95_ms", "用量通知间隔 P95", _GAP + "间隔升序取总数乘 95% 后向上取整的名次。", "衡量通知停顿的长尾。", "毫秒")
_field("gap_peak_ms", "最长用量通知间隔", _GAP + "取最大间隔。", "识别少数很长的记录空档。", "毫秒")
_field("long_gap_share", "长间隔次数占比", _GAP + "间隔至少 60 秒的对数除以有效对数。", "衡量较长记录空档出现的频率。")
_field("long_gap_ms", "长间隔覆盖时长", _GAP + _LONG + "取长间隔并集时长。", "比较长间隔覆盖的实际时间。", "毫秒")
_field("long_gap_time_share", "长间隔占通知间隔总时长比例", _GAP + _LONG + "长间隔并集时长除以全部有效间隔并集时长。", "区分偶发长空档和主要时间都处于长空档的情况。")
_field("long_gap_tool_share", "长间隔内可见工具活动占比", _LONG + "有长间隔的回合中至少观察到一段工具活动，取各回合长间隔与本回合工具的交集并集，除以长间隔并集时长。", "定位伴随工具活动的长间隔，工具时间不全时为下界。")
_field("long_gap_uncovered_peak_ms", "长间隔内最长连续无可见工具时长", _LONG + "有长间隔的回合中至少观察到一段工具活动，从长间隔并集去除同回合可见工具覆盖，取最长连续余段。", "排查工具记录以外的停顿，可能含等待、记录缺口或后台活动。", "毫秒")
for _key, _label in (("output", "输出"), ("reasoning", "推理")):
    _field(f"long_gap_{_key}_share", f"长间隔后通知的{_label}占比",
           _GAP + f"取间隔至少 60 秒的后一个通知的{_label}合计，除以全部有效相邻对后一个通知的{_label}合计。",
           "比较较长空档后记录的用量，不能把通知所含用量全部归入该空档。")

_field("notices_per_minute", "主回合每分钟用量通知数", _TIMED + "通知总数除以主回合并集分钟数，含等待。", "比较通知密度，不能等同于调用并发或吞吐。", "次/分钟")
_field("first_notice_p50_ms", "首次用量通知等待中位数", _CLOCK + "可分时段的主回合中，首条通知距回合起点的时间中位数。", "区分首次用量通知与首 Token 到达。", "毫秒")
_field("after_last_notice_p50_ms", "末次通知至回合结束中位数", _CLOCK + "可分时段的主回合中，回合结束距末条通知的时间中位数。", "观察最后一条用量记录之后的活动时长。", "毫秒")
_field("ttft_time_share", "首 Token 等待占回合时间比例", "计时齐全、首 Token 等待在零至回合时长内且时长为正的主回合，等待总和除以时长总和，各回合分别计时。", "比较启动等待与整个回合耗时。")
_field("first_tool_n", "可观察首个工具时间的回合数", _TOOL + "须有正时长且全部工具的启动时刻均在回合内。", "核对首次工具等待样本量。", "次")
_field("first_tool_p50_ms", "首次启动工具等待中位数", _TOOL + "在可观察首个工具时间的回合中，取最早工具启动距回合起点时长的中位数。", "判断工具使用通常何时开始。", "毫秒")
_field("after_last_tool_p50_ms", "末个工具完成至回合结束中位数", _TOOL + "在可观察首个工具时间且所有工具均在回合内完成的回合中，取末个工具完成至回合结束的时长中位数。", "衡量最后一次工具执行之后的收尾阶段。", "毫秒")
_field("outside_tool_upper_ms", "可见工具活动之外的时长上界", _BOUND + "主回合并集时长减可见工具并集时长。", "包括用户等待和未计时活动，不推断为模型思考时长。", "毫秒")
_field("outside_tool_peak_ms", "最长连续无可见工具时长", _BOUND + "从主回合并集去除可见工具活动时间，取最长连续余段。", "判断工具外时间是否集中在单个长时段。", "毫秒")

_AMOUNTS = {
    "notices": ("用量通知数", lambda c: 1),
    "input": ("输入量", lambda c: _value(c, "input_tokens")),
    "fresh": ("未读缓存输入量", _fresh),
    "output": ("输出量", lambda c: _value(c, "output_tokens")),
    "reasoning": ("推理量", _reasoning),
}
for _part, _period in (("late", "后半程"), ("tail", "最后四分之一时段")):
    for _key, (_label, _) in _AMOUNTS.items():
        _extra = "未读缓存输入为输入减缓存读取，含缓存写入。" if _key == "fresh" else ""
        _field(f"{_part}_{_key}_share", f"回合{_period}{_label}占比",
               _TIMED + _extra + f"各回合按时长划分，{_period}内收到的{_label}合计除以全部{_label}，含分界时刻。",
               "观察用量记录向后期集中的程度，通知可能包含先前发生的用量。")


def _intersect(left, right):
    """两个有序不交区间集的交集。"""
    i = j = 0
    while i < len(left) and j < len(right):
        a, b = left[i]
        c, d = right[j]
        if max(a, c) < min(b, d):
            yield max(a, c), min(b, d)
        if b <= d:
            i += 1
        if b >= d:
            j += 1


def _uncovered_peak(spans, covered):
    """区间先按端点合并相邻片段，再扣除可见覆盖，避免同一连续时段被截断。"""
    peak = cursor = end = None
    j = 0
    for a, b in spans:
        if a != end:
            cursor = a
        end = b
        while j < len(covered) and covered[j][0] < b:
            start, stop = covered[j]
            if stop > cursor:
                peak = max(peak or 0, start - cursor)
                cursor = stop
            if stop > b:
                break
            j += 1
        peak = max(peak or 0, end - cursor)
    return peak


def _gaps(result, gaps, possible, intersections, timed_tools):
    if possible:
        result.update(gap_n=len(gaps), gap_coverage=len(gaps) / possible)
    if not gaps:
        return
    intervals = [(a, b) for a, b, _ in gaps]
    durations = sorted(b - a for a, b in intervals)
    n = len(durations)
    prolonged = [(a, b) for a, b in intervals if b - a >= _MINUTE]
    merged, elapsed, _, _ = _sweep(prolonged)
    result.update(gap_zero_share=durations.count(0) / n,
                  gap_p50_ms=median(durations) / 1000,
                  gap_p95_ms=durations[(95 * n - 1) // 100] / 1000,
                  gap_peak_ms=durations[-1] / 1000,
                  long_gap_share=len(prolonged) / n,
                  long_gap_ms=elapsed / 1000,
                  long_gap_time_share=_ratio(elapsed, _sweep(intervals)[1]))
    if elapsed and timed_tools:
        covered, duration, _, _ = _sweep(intersections)
        result.update(long_gap_tool_share=duration / elapsed,
                      long_gap_uncovered_peak_ms=_uncovered_peak(merged, covered) / 1000)
    for key in ("output", "reasoning"):
        get_value = _AMOUNTS[key][1]
        values = [get_value(c) for _, _, c in gaps]
        if None not in values:
            after = sum(value for (a, b, _), value in zip(gaps, values) if b - a >= _MINUTE)
            result[f"long_gap_{key}_share"] = _ratio(after, sum(values))


def _phases(result, timed, active):
    rows = [(4 * (stamp - a), b - a, call)
            for (a, b), stamps, calls in timed for stamp, call in zip(stamps, calls)]
    result["notices_per_minute"] = len(rows) * _MINUTE / active
    for key, (_, get_value) in _AMOUNTS.items():
        values = [get_value(c) for _, _, c in rows]
        if None in values or not sum(values):
            continue
        for label, threshold in (("late", 2), ("tail", 3)):
            part = sum(value for (position, duration, _), value in zip(rows, values)
                       if position >= threshold * duration)
            result[f"{label}_{key}_share"] = part / sum(values)


def extract(turns: list[Turn]) -> dict:
    """只返回预登记的数值或空值，不导出时间点、逐条通知或任何标识。"""
    result = {}
    if not turns:
        return dict.fromkeys(FIELDS)
    timed, gaps, all_turns, all_tools, intersections = [], [], [], [], []
    first_tools, after_tools, waits = [], [], []
    notices = valid = possible = 0
    tools_in_long_gap_turns = False
    for turn in turns:
        span = _turn_span(turn)
        if span:
            all_turns.append(span)
        start, end = span or (_instant(turn.start), _instant(turn.end))
        stamps = []
        for call in turn.calls:
            stamp = _instant(call.get("recorded_at"))
            if (stamp is None or start is None or stamp < start
                    or (end is not None and stamp > end)):
                stamp = None
            stamps.append(stamp)
        notices += len(stamps)
        valid += len(stamps) - stamps.count(None)
        possible += max(0, len(stamps) - 1)
        if (span and start < end and stamps and None not in stamps
                and all(a <= b for a, b in pairwise(stamps))):
            timed.append((span, stamps, turn.calls))
        if span and start < end and type(turn.ttft) is int and 0 <= turn.ttft <= turn.duration:
            waits.append((turn.ttft, turn.duration))
        local = [(a, b, call) for (a, b), call in zip(pairwise(stamps), turn.calls[1:])
                 if a is not None and b is not None and a <= b]
        gaps.extend(local)
        tools = [_tool_span(t) for t in turn.tools]
        if not tools or start is None:
            continue
        if (span and start < end and all(t and start <= t[0] <= end for t in tools)):
            first_tools.append(min(t[0] for t in tools) - start)
            last = max(t[1] for t in tools)
            if last <= end:
                after_tools.append(end - last)
        clipped = [(max(start, t[0]), min(end, t[1]) if end is not None else t[1])
                   for t in tools if t is not None]
        visible = _sweep(clipped)[0]
        all_tools.extend(visible)
        prolonged = _sweep((a, b) for a, b, _ in local if b - a >= _MINUTE)[0]
        if prolonged and visible:
            tools_in_long_gap_turns = True
        intersections.extend(_intersect(prolonged, visible))

    result.update(notice_time_coverage=_ratio(valid, notices), timed_turn_share=len(timed) / len(turns),
                  first_tool_n=len(first_tools))
    _gaps(result, gaps, possible, intersections, tools_in_long_gap_turns)
    if timed:
        result.update(first_notice_p50_ms=median(s[0] - a for (a, _), s, _ in timed) / 1000,
                      after_last_notice_p50_ms=median(b - s[-1] for (_, b), s, _ in timed) / 1000)
    if waits:
        result["ttft_time_share"] = sum(w for w, _ in waits) / sum(d for _, d in waits)
    if first_tools:
        result["first_tool_p50_ms"] = median(first_tools) / 1000
    if after_tools:
        result["after_last_tool_p50_ms"] = median(after_tools) / 1000
    if len(all_turns) == len(turns):
        merged, active, _, _ = _sweep(all_turns)
        if all_tools:
            covered, duration, _, _ = _sweep(all_tools)
            result.update(outside_tool_upper_ms=(active - duration) / 1000,
                          outside_tool_peak_ms=_uncovered_peak(merged, covered) / 1000)
        if len(timed) == len(turns):
            _phases(result, timed, active)
    return {key: result.get(key.removeprefix("cadence_")) for key in FIELDS}
