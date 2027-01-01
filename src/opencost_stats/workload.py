"""原生回合的事后工作量。只聚合计数与时间区间，线程键只在内存中分组。"""
from __future__ import annotations

from collections import defaultdict
from datetime import UTC, datetime
from statistics import median
from typing import TYPE_CHECKING

if TYPE_CHECKING:
    from .native import Turn


FIELDS = {}


def _field(key, label, definition, use, unit="比例"):
    FIELDS[key] = label, definition, use, unit, None


_FRESH = "未读缓存输入为输入减缓存读取，含缓存写入，可能含重复内容。"
_WORK = "净用量指输入减缓存读取再加输出，按已记录用量统计。"
_NEXT = "各主回合首条用量记录以外的调用中，"
_FAIL = "只看主回合内明确失败的工具，非零退出可能符合预期。"
_CHILD = "只统计可归属子回合，每个子回合须有对应计数。"
_TIME = "回合时段按结束时间和时长倒推，含等待，重叠只计一次。"

_field("turn_usage_coverage", "主回合用量覆盖率", "至少有一条用量记录的主回合数除以主回合数。", "判断用量是否覆盖所有回合。")
_field("fresh_input_tokens", "未读缓存输入量", _FRESH + "各主回合合计。", "分离缓存读取和其余输入。", "Token")
_field("initial_fresh_input_share", "回合首次未读缓存输入占比", _FRESH + "各主回合首次记录的未读缓存输入之和除以全部未读缓存输入。", "区分开局输入与执行中追加的输入。")
_field("followup_fresh_input_tokens", "回合内后续未读缓存输入量", _FRESH + _NEXT + "合计未读缓存输入。", "衡量多次调用新增的处理量。", "Token")
_field("followup_cache_hit_share", "回合内后续缓存读比例", _NEXT + "缓存读总量除以总输入。", "排除首次长请求对缓存比例的影响。")
_field("followup_zero_cache_input_share", "后续完全未读缓存的输入占比", _NEXT + "缓存读取明确为零的调用输入量除以后续总输入。", "排查后续大输入完全未读缓存的情况。")
_field("followup_input_excess_share", "后续输入超过起点的部分占比", _NEXT + "逐次累加超过本回合首次输入的正差，除以后续总输入，均含缓存。", "按各回合自身起点比较上下文扩张，不估算可节省量。")
_field("reasoning_noncache_share", "推理占净用量比例", _WORK + "主回合推理量除以净用量。", "比较推理和未读缓存输入的相对负担。")
_field("reasoning_call_share", "有推理用量的调用占比", "各次推理用量已知，推理量大于零的主调用数除以主调用数。", "区分偶发深推理与普遍推理。")
_field("reasoning_peak_share", "最大一次推理占比", "至少两次主调用，单次最大推理量除以主调用推理总量。", "识别少数高推理调用。")
for _prefix, _title, _rule in (
    ("call_fresh", "单次未读缓存输入", _FRESH),
    ("call_reasoning", "单次推理", "含明确为零的推理记录。"),
    ("turn_noncache", "主回合净用量", _WORK),
):
    for _p in (50, 90):
        _field(f"{_prefix}_p{_p}_tokens", f"{_title} P{_p}", _rule + f"主线程按升序取样本数乘 {_p}% 后向上取整的名次。", "观察典型负担和高用量尾部。", "Token")
    _field(f"{_prefix}_top_decile_share", _title + "最高一成占比", _rule + "主线程至少十个样本，最大一成的用量之和除以总量，个数向上取整。", "判断少数高耗事件影响。")

_field("turn_noncache_top_share", "最重回合净用量占比", _WORK + "至少两个主回合，最大回合净用量除以主回合净用量合计。", "排除大量缓存读取对集中度的影响。")
_field("turn_noncache_late_multiple", "后半程与前半程净用量之比", _WORK + "至少两个主回合，按记录顺序取后半与前半各自合计后相除，奇数回合略去正中一个。", "观察开销是否向后期倾斜。", "倍")
_field("turn_noncache_rise_share", "净用量上升的相邻回合占比", _WORK + "按记录顺序，下一主回合净用量严格增大的相邻对数除以相邻对总数。", "区分持续增加和一次突增。")
_field("turn_duration_p90_ms", "主回合耗时 P90", "有时长的主回合按耗时升序取样本数乘 90% 后向上取整的名次。", "对比典型时长和慢回合。", "毫秒")
_field("turn_timing_coverage", "主回合计时覆盖率", "结束时间和时长齐全的主回合数除以主回合数。", "判断耗时分布是否受截尾影响。")
_field("turn_noncache_per_minute", "主回合每分钟净用量", _WORK + _TIME + "计时齐全时净用量除以主回合并集分钟数。", "比较包含等待的资源消耗速度。", "Token/分钟")
_field("turn_tool_active_share", "主回合内工具活动占比", _TIME + "主回合计时齐全时，有起止的工具与所属回合相交后取并集，除以主回合并集时长。", "观察可见工具占时下界，结合工具耗时覆盖率。")
_field("turn_tool_parallel_share", "工具活动中并行的时间占比", "主线程有起止的工具中，至少两个工具同时运行的时长除以工具区间并集时长。", "比较可观察到的并行执行程度。")
_field("failed_tool_active_ms", "明确失败工具活动时长", _FAIL + "有已知结果且所有明确失败项计时齐全时取失败区间并集。", "量化可见失败活动时间。", "毫秒")
_field("failed_tool_only_ms", "仅失败工具活跃时长", _FAIL + "工具状态和时间齐全时，从失败区间并集中扣除与成功工具重叠的时段。", "识别未与成功工具并行的失败时间，不能推断浪费。", "毫秒")
_field("failed_tool_turns", "有明确工具失败的主回合数", _FAIL + "有已知结果时，统计至少失败一次的主回合。", "比较失败的波及范围。", "次")
_field("failed_tool_top_turn_share", "单回合失败集中度", _FAIL + "最多失败的主回合失败次数除以全部明确失败次数。", "识别异常是否集中于单一回合。")
_field("failed_turn_later_success_share", "失败后另有工具成功的回合比例", _FAIL + "工具计时齐全且失败回合均已结束，首次失败完成后才启动过明确成功工具的回合数除以有明确失败的回合数。", "观察后续执行迹象，不推断原问题已解决。")
_field("post_failure_noncache_share", "工具失败后记录的净用量占比", _WORK + _FAIL + "各回合首次明确失败完成后才记录的净用量合计除以全部主回合净用量，可能含在途调用。", "观察失败与后续消耗的先后关系，不作因果解释。")

for _key, _title, _rule in (
    ("subagent_input_tokens", "子代理总输入", "含缓存读取。"),
    ("subagent_fresh_input_tokens", "子代理未读缓存输入", _FRESH),
    ("subagent_output_tokens", "子代理总输出", "含推理量。"),
    ("subagent_reasoning_tokens", "子代理推理量", "只取推理子项。"),
    ("subagent_noncache_plus_output", "子代理净用量", _WORK),
):
    _field(_key, _title, _CHILD + _rule, "拆分委派后增加的已记录工作量。", "Token")
_field("subagent_cache_hit_share", "子代理缓存读比例", _CHILD + "子代理缓存读取合计除以其总输入。", "对比主线程和子代理的缓存利用。")
_field("subagent_reasoning_share", "子代理推理占比", _CHILD + "子代理推理量除以其总输出。", "对比主线程与子代理输出构成。")
_field("family_noncache_plus_output", "含子代理的净用量", _WORK + _CHILD + "主线程与子代理净用量相加。", "衡量整条工作链的净用量。", "Token")
_field("subagent_noncache_share", "子代理净用量占比", _WORK + _CHILD + "子代理净用量除以含子代理的净用量。", "对比委派前后的消耗构成。")
_field("subagent_top_thread_share", "最重子线程净用量占比", _WORK + _CHILD + "每个子线程跨回合合计，最大值除以所有子线程净用量之和。", "判断委派开销是否由少数线程主导。")
_field("subagent_thread_median_tokens", "子线程净用量中位数", _WORK + _CHILD + "各子线程跨回合合计后取中位数。", "衡量典型子线程负担。", "Token")
_field("subagent_aborted_noncache_share", "中止子回合净用量占比", _WORK + _CHILD + "明确中止的子回合净用量除以全部子回合净用量。", "衡量中止子回合的资源占比。")
_field("subagent_timing_coverage", "子回合计时覆盖率", "结束时间和时长齐全的子回合数除以可归属子回合数。", "判断能否核算并发。")
for _key, _title, _rule, _use in (
    ("subagent_active_ms", "子代理活动时长", "所有子回合时段的并集。", "衡量委派覆盖时间。"),
    ("subagent_parallel_ms", "多子线程并行时长", "同时活跃的不同子线程至少两个的时长。", "观察委派是否并行。"),
    ("main_subagent_overlap_ms", "主线程与子代理重叠时长", "任一主回合与任一子回合同时活跃的时长。", "衡量两类时段的重合。"),
    ("subagent_outside_main_ms", "主回合外的子代理活动时长", "子回合活动并集中未覆盖任何主回合的时长。", "观察主回合之外仍有子回合进行的时间。"),
    ("family_active_ms", "主子回合总活动时长", "全部主子回合时段的并集。", "衡量整条工作链覆盖时间。"),
):
    _field(_key, _title, _TIME + "相关回合须计时齐全。" + _rule, _use, "毫秒")
_field("subagent_concurrency_peak", "子线程并发峰值", _TIME + "子回合计时齐全时，同时活跃的不同子线程最大个数。", "观察峰值委派规模。", "个")
_field("subagent_concurrency_mean", "活跃期间平均子线程数", _TIME + "子回合计时齐全时，各子线程自身并集时长之和除以子代理活动时长。", "区分短暂的并发峰值与持续并行。", "个")
_field("main_with_subagent_share", "主回合内有子代理活动的时间占比", _TIME + "主子回合计时齐全时，重叠时长除以主回合并集时长。", "描述委派的时间覆盖，不估计加速效果。")


def _ratio(part, whole):
    return part / whole if whole else None


def _distribution(result, prefix, values):
    if not values or None in values:
        return
    ordered = sorted(values)
    n = len(ordered)
    for p in (50, 90):
        result[f"{prefix}_p{p}_tokens"] = ordered[(p * n - 1) // 100]
    if n >= 10:
        result[prefix + "_top_decile_share"] = _ratio(sum(ordered[-((n + 9) // 10):]), sum(ordered))


def _value(call, key):
    value = call.get(key)
    return value if type(value) is int and value >= 0 else None


def _fresh(call):
    inp, read = _value(call, "input_tokens"), _value(call, "cache_read_tokens")
    if inp is not None and read is not None and read <= inp:
        return inp - read
    return None


def _work(call):
    fresh, output = _fresh(call), _value(call, "output_tokens")
    return fresh + output if fresh is not None and output is not None else None


def _reasoning(call):
    value, output = _value(call, "reasoning_tokens"), _value(call, "output_tokens")
    if value is not None and (output is None or value <= output):
        return value
    return None


def _total(values):
    items = list(values)
    return sum(items) if items and None not in items else None


def _usage(result, turns):
    result["turn_usage_coverage"] = sum(bool(t.calls) for t in turns) / len(turns)
    if not all(t.calls for t in turns):
        return None
    calls = [c for t in turns for c in t.calls]
    fresh = [_fresh(c) for c in calls]
    reason = [_reasoning(c) for c in calls]
    amounts = [_total(_work(c) for c in t.calls) for t in turns]
    total = _total(amounts)
    _distribution(result, "call_fresh", fresh)
    _distribution(result, "call_reasoning", reason)
    _distribution(result, "turn_noncache", amounts)
    if None not in fresh:
        result.update(fresh_input_tokens=sum(fresh),
                      initial_fresh_input_share=_ratio(sum(_fresh(t.calls[0]) for t in turns), sum(fresh)))
    following = [c for t in turns for c in t.calls[1:]]
    if following:
        later_in = _total(_value(c, "input_tokens") for c in following)
        later_fresh = _total(_fresh(c) for c in following)
        result["followup_fresh_input_tokens"] = later_fresh
        if later_in and later_fresh is not None:
            zero = sum(c["input_tokens"] for c in following if c["cache_read_tokens"] == 0)
            result.update(followup_cache_hit_share=(later_in - later_fresh) / later_in,
                          followup_zero_cache_input_share=zero / later_in)
        if later_in and all(_value(t.calls[0], "input_tokens") is not None for t in turns if len(t.calls) > 1):
            excess = sum(max(0, c["input_tokens"] - t.calls[0]["input_tokens"])
                         for t in turns for c in t.calls[1:])
            result["followup_input_excess_share"] = excess / later_in
    if None not in reason:
        result.update(reasoning_call_share=sum(r > 0 for r in reason) / len(reason),
                      reasoning_noncache_share=_ratio(sum(reason), total))
        if len(reason) > 1:
            result["reasoning_peak_share"] = _ratio(max(reason), sum(reason))
    if total is not None and len(amounts) > 1:
        half = len(amounts) // 2
        rises = sum(left < right for left, right in zip(amounts, amounts[1:]))
        result.update(turn_noncache_top_share=_ratio(max(amounts), total),
                      turn_noncache_late_multiple=_ratio(sum(amounts[-half:]), sum(amounts[:half])),
                      turn_noncache_rise_share=rises / (len(amounts) - 1))
    return total


def _instant(value):
    """整数微秒避免毫秒边界四舍五入。"""
    try:
        if isinstance(value, str):
            value = datetime.fromisoformat(value)
        if not isinstance(value, datetime) or value.tzinfo is None:
            return None
        stamp = value.astimezone(UTC)
    except (ValueError, OverflowError):
        return None
    return (((stamp.toordinal() * 24 + stamp.hour) * 60 + stamp.minute) * 60
            + stamp.second) * 1_000_000 + stamp.microsecond


def _turn_span(turn):
    end = _instant(turn.end)
    if end is not None and type(turn.duration) is int and turn.duration >= 0:
        return end - turn.duration * 1000, end
    return None


def _tool_span(tool):
    start, duration = _instant(tool.get("started_at")), _value(tool, "duration_ms")
    if start is not None and duration is not None:
        return start, start + duration * 1000
    return None


def _sweep(spans):
    """左闭右开，返回并集区间、并集长度、至少两项活跃的长度和并发峰值。"""
    events = []
    for a, b in spans:
        if a < b:
            events.extend(((a, 1), (b, -1)))
    merged = []
    active = start = last = union = concurrent = peak = 0
    for now, delta in sorted(events):
        if not active:
            start = now
        if active >= 2:
            concurrent += now - last
        active += delta
        if not active:
            merged.append((start, now))
            union += now - start
        peak = max(peak, active)
        last = now
    return merged, union, concurrent, peak


def _tools(result, turns, main, active, total):
    tools = [[(tool.get("status"), _tool_span(tool)) for tool in t.tools] for t in turns]
    flat = [item for group in tools for item in group]
    if not flat:
        return
    timed = [span for _, span in flat if span is not None]
    _, union, concurrent, _ = _sweep(timed)
    result["turn_tool_parallel_share"] = _ratio(concurrent, union)
    if active and timed:
        clipped = [(max(a, span[0]), min(b, span[1]))
                   for (a, b), group in zip(main, tools) for _, span in group if span]
        result["turn_tool_active_share"] = _sweep(clipped)[1] / active
    if not any(state in ("success", "failed") for state, _ in flat):
        return
    failed = [[span for state, span in group if state == "failed"] for group in tools]
    counts = [len(group) for group in failed]
    result.update(failed_tool_turns=sum(bool(n) for n in counts),
                  failed_tool_top_turn_share=_ratio(max(counts), sum(counts)))
    bad = [span for group in failed for span in group]
    if None in bad:
        return
    result["failed_tool_active_ms"] = _sweep(bad)[1] / 1000
    if len(timed) == len(flat) and all(state in ("success", "failed") for state, _ in flat):
        success = _sweep(span for state, span in flat if state == "success")[1]
        result["failed_tool_only_ms"] = (union - success) / 1000
    if not bad:
        return
    later = 0
    later_usage = 0
    known_later = known_usage = True
    for turn, group, failures in zip(turns, tools, failed):
        if not failures:
            continue
        end = min(b for _, b in failures)
        if turn.end is None or any(span is None for _, span in group):
            known_later = False
        elif any(state == "success" and span[0] > end for state, span in group):
            later += 1
        if total:
            for call in turn.calls:
                recorded = _instant(call.get("recorded_at"))
                if recorded is None:
                    known_usage = False
                elif recorded > end:
                    later_usage += _work(call)
    if known_later:
        result["failed_turn_later_success_share"] = later / result["failed_tool_turns"]
    if known_usage and total:
        result["post_failure_noncache_share"] = later_usage / total


def _children(result, families, main, active, total):
    children = [item for group in families.values() for item in group]
    if not children:
        return
    by_thread = defaultdict(list)
    for thread, t in children:
        span = _turn_span(t)
        if span is not None:
            by_thread[thread].append(span)
    timed = sum(len(spans) for spans in by_thread.values())
    result["subagent_timing_coverage"] = timed / len(children)
    if timed == len(children):
        distinct = [span for spans in by_thread.values() for span in _sweep(spans)[0]]
        merged, duration, parallel, peak = _sweep(distinct)
        result.update(subagent_active_ms=duration / 1000, subagent_parallel_ms=parallel / 1000,
                      subagent_concurrency_peak=peak,
                      subagent_concurrency_mean=_ratio(sum(b - a for a, b in distinct), duration))
        if active is not None:
            whole = _sweep(main + merged)[1]
            overlap = active + duration - whole
            result.update(family_active_ms=whole / 1000, main_subagent_overlap_ms=overlap / 1000,
                          subagent_outside_main_ms=(whole - active) / 1000,
                          main_with_subagent_share=_ratio(overlap, active))
    if not all(t.calls for _, t in children):
        return
    calls = [call for _, t in children for call in t.calls]
    inp = _total(_value(c, "input_tokens") for c in calls)
    fresh = _total(_fresh(c) for c in calls)
    output = _total(_value(c, "output_tokens") for c in calls)
    reason = _total(_reasoning(c) for c in calls)
    result.update(subagent_input_tokens=inp, subagent_fresh_input_tokens=fresh,
                  subagent_output_tokens=output, subagent_reasoning_tokens=reason)
    if inp and fresh is not None:
        result["subagent_cache_hit_share"] = (inp - fresh) / inp
    if output and reason is not None:
        result["subagent_reasoning_share"] = reason / output
    if fresh is None or output is None:
        return
    amounts = defaultdict(int)
    stopped = 0
    for thread, turn in children:
        amount = sum(_work(c) for c in turn.calls)
        amounts[thread] += amount
        if turn.state == "aborted":
            stopped += amount
    sub = fresh + output
    result.update(subagent_noncache_plus_output=sub,
                  subagent_top_thread_share=_ratio(max(amounts.values()), sub),
                  subagent_thread_median_tokens=median(amounts.values()),
                  subagent_aborted_noncache_share=_ratio(stopped, sub))
    if total is not None:
        result.update(family_noncache_plus_output=total + sub, subagent_noncache_share=_ratio(sub, total + sub))


def extract(turns: list[Turn], families: dict | None = None) -> dict:
    """调用方按主回合 ID 筛好 families。Turn.root 可能指向另一回合，不能用作连接键。"""
    result = dict.fromkeys(FIELDS)
    if not turns:
        return result
    total = _usage(result, turns)
    main = [_turn_span(t) for t in turns]
    durations = sorted((span[1] - span[0]) // 1000 for span in main if span is not None)
    result["turn_timing_coverage"] = len(durations) / len(turns)
    if durations:
        result["turn_duration_p90_ms"] = durations[(9 * len(durations) - 1) // 10]
    active = _sweep(main)[1] if None not in main else None
    if total is not None and active:
        result["turn_noncache_per_minute"] = total * 60_000_000 / active
    _tools(result, turns, main, active, total)
    if families:
        _children(result, families, main, active, total)
    return result
