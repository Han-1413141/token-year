"""任务内序列统计。只用记录顺序分析相邻关系，只用完整的实际区间分析并发。"""

from collections import Counter
from datetime import UTC, datetime
from itertools import groupby, pairwise

from .pricing import Quote, money_nanos


FIELDS: dict[str, tuple[str, str, str, str, tuple | None]] = {}


def _field(key, title, rule, purpose, unit):
    FIELDS[key] = (title, rule, purpose, unit, None)


_INPUT = "各次输入量已知，按记录顺序至少两次，"
_STATUS = "调用状态齐全，失败含取消，按记录顺序"
_MODEL = "至少两次调用且别名均已知，按记录顺序"
_KIND = "工具类齐全时按记录顺序分组，原生其他类有明确来源时细分为电脑操作、MCP、扩展，"
_TOOLS = "工具状态均为成功或失败，按记录顺序"
_INTERVAL = "各项均有带时区的开始时间和时长，按左闭右开区间"

_field("call_input_peak_tokens", "单次输入峰值", "输入量齐全时取最大值，含缓存", "衡量最大上下文需求", "Token")
_field("call_input_peak_position", "首次输入峰值位置", _INPUT + "首次峰值前的调用数除以总次数减一", "定位上下文最重的阶段", "比例")
_field("call_input_peak_multiple", "输入峰值相对首轮倍数", _INPUT + "峰值除以正的首次输入量", "比较不同起点的输入扩张程度", "倍")
_field("call_input_growth_share", "输入增长步数占比", _INPUT + "输入严格增长的相邻对数除以相邻对总数", "判断输入是否持续增长", "比例")
_field("call_input_largest_rise_tokens", "最大单步输入增量", _INPUT + "相邻输入增量的最大值，无增长记零", "定位上下文突然膨胀的任务", "Token")
_field("call_input_largest_drop_tokens", "最大单步输入降幅", _INPUT + "相邻输入降幅的最大值，无下降记零", "筛查上下文缩短现象", "Token")
_field("call_input_net_change_tokens", "首末输入差", "按记录顺序至少两次，末次减首次输入量，两端已知，可为负", "估计全程上下文净变化", "Token")
_field("call_input_last_change_tokens", "末步输入差", "按记录顺序末两次输入已知，末次减前次，可为负", "识别收尾时输入骤变", "Token")
_field("call_output_last_change_tokens", "末步输出差", "按记录顺序末两次输出已知，末次减前次，可为负", "观察最后一次输出的扩张或收缩", "Token")
_field("call_output_peak_tokens", "单次输出峰值", "输出量齐全时取最大值，含推理", "衡量最长单次生成规模", "Token")
_field("call_output_final_share", "末次输出占比", "至少两次且输出齐全，按记录顺序末次输出除以正的总输出", "判断生成量是否集中于最后一次", "比例")
_field("call_cost_peak_share", "最贵调用费用占比", "调用费用齐全且总额为正，最贵一次除以调用总费用", "识别单次高费用调用", "比例")
for _key, _title in (("input", "输入量"), ("output", "输出量"), ("cost", "费用"), ("duration", "时长")):
    _field(f"call_{_key}_tail_share", f"尾段调用{_title}占比",
           f"至少两次且{_title}齐全，按记录顺序取最后四分之一调用，次数向上取整，{_title}之和除以全程调用{_title}正总量",
           f"比较收尾阶段的{_title}集中程度", "比例")

for _key, _title in (("call_duration", "调用时长"), ("call_ttft", "首个 Token 等待时长"), ("tool_duration", "工具时长")):
    for _p in ((95,) if _key == "tool_duration" else (50, 95, 100)):
        _suffix = "peak" if _p == 100 else f"p{_p}"
        _label = "峰值" if _p == 100 else f"第{_p}百分位"
        _field(f"{_key}_{_suffix}_ms", _title + _label,
               f"{_title}齐全，升序取总数乘 {_p}% 后向上取整的名次，从一开始",
               "比较典型等待时间" if _p == 50 else "识别慢请求造成的等待", "毫秒")
_field("call_ttft_duration_share", "首个 Token 等待占比", "首个 Token 等待时长与调用时长均齐全，前者之和除以后者正总和，重叠调用仍各自计时", "区分首字等待与后续生成耗时", "比例")

for _prefix, _title, _rule in (
    ("call_retry", "重试调用", "所有调用均有显式重试标志"),
    ("call_failure", "失败调用", "所有调用状态已知，失败含取消"),
    ("tool_failure", "失败工具执行", "所有工具状态均为成功或失败"),
):
    _scope = "工具" if _prefix == "tool_failure" else "调用"
    for _key, _quantity in (("cost", "费用"), ("duration", "时长")):
        _field(f"{_prefix}_{_key}_share", f"{_title}{_quantity}占比",
               f"{_rule}，每次{_scope}{_quantity}齐全，{_title}{_quantity}之和除以{_scope}{_quantity}正总和",
               f"衡量{_title}占用的{_quantity}", "比例")
    _field(f"{_prefix}_streak_max", f"最长连续{_title}次数", _rule + "，按记录顺序取最长连续段长度，无则为零", "识别持续性异常", "次")

_field("call_retry_amplification", "重试放大倍数", "重试标志齐全，总调用次数除以明确非重试的调用次数，分母须为正", "衡量重试增加的调用量", "倍")
_field("call_failure_recovery_count", "失败后紧接成功次数", _STATUS + "统计失败后下一次成功的相邻对，至少两次，不断定同一请求", "观察失败后的恢复迹象", "次")
_field("call_failure_retry_success_count", "失败后重试成功次数", _STATUS + "统计失败后下一次成功且明确为重试的相邻对，至少两次且重试标志齐全", "观察重试后的恢复迹象", "次")
_field("call_model_switch_count", "模型切换次数", _MODEL + "统计相邻别名不同的次数", "衡量模型切换频率", "次")
_field("call_model_return_count", "切回已用模型次数", _MODEL + "统计切换目标曾出现过的次数，不推断动机", "区分新模型引入与回切", "次")
_field("call_failure_switch_count", "失败后切换模型次数", _MODEL + "统计失败或取消后下一次更换别名的次数，状态须齐全", "查找可能的模型回退", "次")
_field("call_failure_switch_success_count", "失败后换模成功次数", _MODEL + "统计失败或取消后下一次更换别名且成功的次数，状态须齐全", "观察换模后的恢复迹象", "次")

_field("tool_kind_variety", "工具类别数", _KIND + "统计不同类别的数量", "衡量工具种类丰富程度", "种")
_field("tool_kind_top_share", "最常用工具类别占比", _KIND + "取最高类别频次除以工具总次数", "识别单类工具依赖", "比例")
_field("tool_kind_repeat_share", "相邻同类工具占比", _KIND + "统计相邻同类对数除以相邻对总数，至少两次，不区分具体工具", "识别重复操作迹象", "比例")
_field("tool_kind_streak_max", "最长同类工具连续次数", _KIND + "取连续同类的最长段长度，不区分具体工具", "筛查长串同类操作", "次")
_field("tool_failure_next_failure_share", "工具失败后再次失败占比", _TOOLS + "以有后继的失败为分母，下一次也失败为分子，分母须为正，不推断因果", "检查工具失败是否成串出现", "比例")
_field("tool_failure_same_kind_recovery_count", "工具失败后同类成功次数", _TOOLS + "统计失败后下一次同类且成功的相邻对，至少两次且类别齐全无其他类", "观察同类工具的恢复迹象", "次")

for _key, _title in (("call", "调用"), ("tool", "工具执行")):
    _field(f"{_key}_active_ms", _title + "区间并集时长", _INTERVAL + "合并后计时，重叠只计一次", "衡量去除并行重复后的活动时间", "毫秒")
    _field(f"{_key}_overlap_ms", _title + "并行时长", _INTERVAL + "统计同时至少两项活跃的时长，多重重叠只计一次", "区分串行与并行执行", "毫秒")
    _field(f"{_key}_concurrency_peak", _title + "并发峰值", _INTERVAL + "取同时活跃的最大数量，零时长区间不占用时间", "衡量瞬时并行需求", "次")
    _field(f"{_key}_active_wall_share", _title + "活动时长占比", _INTERVAL + "取并集时长除以正的任务时长，区间跨度不得超过任务时长，假定均在任务内", "衡量任务期间的活动覆盖率", "比例")
_field("call_tool_overlap_ms", "调用与工具同时活跃时长", _INTERVAL + "取调用并集与工具并集的交集时长，两类均须有记录", "避免把并行工具与调用耗时重复相加", "毫秒")


def _ratio(part, total):
    return part / total if total else None


def _complete(values):
    return values if values and None not in values else None


def _timings(rows, key):
    values = [item.get(key) for item in rows]
    if values and all(type(x) is int and 0 <= x <= 366 * 86_400_000 for x in values):
        return values
    return None


def _distribution(result, prefix, values):
    if values:
        ordered = sorted(values)
        n = len(values)
        result[prefix + "_p95_ms"] = ordered[(95 * n - 1) // 100]
        if prefix != "tool_duration":
            result[prefix + "_p50_ms"] = ordered[(n - 1) // 2]
            result[prefix + "_peak_ms"] = ordered[-1]


def _usage(result, quotes, costs, durations):
    inputs = [q.input_tokens for q in quotes]
    outputs = [q.output_tokens for q in quotes]
    if _complete(inputs):
        result["call_input_peak_tokens"] = max(inputs)
    if _complete(outputs):
        result["call_output_peak_tokens"] = max(outputs)
    if costs:
        result["call_cost_peak_share"] = _ratio(max(costs), sum(costs))
    if len(quotes) < 2:
        return
    for name, values in (("input", inputs), ("output", outputs)):
        if None not in values[-2:]:
            result[f"call_{name}_last_change_tokens"] = values[-1] - values[-2]
    if inputs[0] is not None and inputs[-1] is not None:
        result["call_input_net_change_tokens"] = inputs[-1] - inputs[0]
    if _complete(inputs):
        peak = max(inputs)
        changes = [right - left for left, right in pairwise(inputs)]
        result.update(
            call_input_peak_position=inputs.index(peak) / len(changes),
            call_input_peak_multiple=_ratio(peak, inputs[0]),
            call_input_growth_share=sum(delta > 0 for delta in changes) / len(changes),
            call_input_largest_rise_tokens=max(0, max(changes)),
            call_input_largest_drop_tokens=max(0, -min(changes)),
        )
    if _complete(outputs):
        result["call_output_final_share"] = _ratio(outputs[-1], sum(outputs))
    tail = (len(quotes) + 3) // 4
    for key, values in (("input", inputs), ("output", outputs), ("cost", costs), ("duration", durations)):
        if _complete(values):
            result[f"call_{key}_tail_share"] = _ratio(sum(values[-tail:]), sum(values))


def _flags(result, key, flags, costs, durations):
    if not flags:
        return
    result[key + "_streak_max"] = max((sum(group) for flag, group in groupby(flags) if flag), default=0)
    for name, values in (("cost", costs), ("duration", durations)):
        if values:
            selected = sum(v for v, flag in zip(values, flags) if flag)
            result[f"{key}_{name}_share"] = _ratio(selected, sum(values))


def _call_sequence(result, calls, quotes, costs, durations):
    retries = [call.get("retry") for call in calls]
    if any(type(retry) is not bool for retry in retries):
        retries = None
    states = [call.get("status") for call in calls]
    failed = None
    if all(state in ("success", "failed", "cancelled") for state in states):
        failed = [state != "success" for state in states]
    _flags(result, "call_retry", retries, costs, durations)
    _flags(result, "call_failure", failed, costs, durations)
    if retries:
        result["call_retry_amplification"] = _ratio(len(calls), retries.count(False))
    if len(calls) < 2:
        return
    if failed:
        recovered = [i for i in range(1, len(calls)) if failed[i-1] and not failed[i]]
        result["call_failure_recovery_count"] = len(recovered)
        if retries:
            result["call_failure_retry_success_count"] = sum(retries[i] for i in recovered)
    models = [q.model for q in quotes]
    if any(m in ("unknown", "mixed") for m in models):
        return
    seen = {models[0]}
    switches = returns = after_failure = successful = 0
    for i, (previous, current) in enumerate(pairwise(models), start=1):
        if previous != current:
            switches += 1
            returns += current in seen
            seen.add(current)
            if failed and failed[i-1]:
                after_failure += 1
                successful += not failed[i]
    result.update(call_model_switch_count=switches, call_model_return_count=returns)
    if failed:
        result.update(call_failure_switch_count=after_failure, call_failure_switch_success_count=successful)


def _tool_sequence(result, tools, durations):
    if not tools:
        return
    states = [t.get("status") for t in tools]
    failed = None
    if all(s in ("success", "failed") for s in states):
        failed = [s == "failed" for s in states]
        costs = None
        if all(t.get("cost_usd") is not None for t in tools):
            costs = [money_nanos(t["cost_usd"]) for t in tools]
        _flags(result, "tool_failure", failed, costs, durations)
        repeated = sum(a and b for a, b in pairwise(failed))
        result["tool_failure_next_failure_share"] = _ratio(repeated, sum(failed[:-1]))
    kinds = [t.get("_family", "other") if t.get("kind") == "other" else t.get("kind") for t in tools]
    if any(k not in ("search", "web", "code", "file", "terminal", "browser", "database",
                     "computer", "mcp", "extension") for k in kinds):
        return
    counts = Counter(kinds)
    result.update(
        tool_kind_variety=len(counts),
        tool_kind_top_share=max(counts.values()) / len(kinds),
        tool_kind_streak_max=max(sum(1 for _ in group) for _, group in groupby(kinds)),
    )
    if len(kinds) >= 2:
        same = [i for i, (a, b) in enumerate(pairwise(kinds), start=1) if a == b]
        result["tool_kind_repeat_share"] = len(same) / (len(kinds) - 1)
        if failed:
            result["tool_failure_same_kind_recovery_count"] = sum(failed[i-1] and not failed[i] for i in same)


def _intervals(rows, durations):
    if not durations:
        return None
    intervals = []
    for row, duration in zip(rows, durations):
        raw = row.get("started_at")
        if type(raw) is not str or not 16 <= len(raw) <= 48 or raw[10] not in ("T", " "):
            return None
        try:
            instant = datetime.fromisoformat(raw)
            if instant.tzinfo is None:
                return None
            utc = instant.astimezone(UTC)
        except (ValueError, OverflowError):
            return None
        # Use integer microseconds without converting raw times to floating point.
        seconds = (utc.toordinal() * 24 + utc.hour) * 3600 + utc.minute * 60 + utc.second
        start = seconds * 1_000_000 + utc.microsecond
        intervals.append((start, start + duration * 1000))
    return intervals


def _timeline(result, calls, tools, wall_ms):
    events = []
    for stream, intervals in enumerate((calls, tools)):
        for start, stop in intervals or ():
            if start < stop:
                events.extend(((start, 1, stream), (stop, -1, stream)))
    # At a shared boundary, ends precede starts. Count each time slice only once.
    active = [0, 0]
    peak = [0, 0]
    union = [0, 0]
    overlap = [0, 0]
    both = previous = 0
    for when, change, stream in sorted(events):
        elapsed = when - previous
        for i in (0, 1):
            if active[i]:
                union[i] += elapsed
                if active[i] > 1:
                    overlap[i] += elapsed
        if all(active):
            both += elapsed
        previous = when
        active[stream] += change
        peak[stream] = max(peak[stream], active[stream])
    for i, (prefix, intervals) in enumerate((("call", calls), ("tool", tools))):
        if intervals:
            result[prefix + "_active_ms"] = union[i] / 1000
            result[prefix + "_overlap_ms"] = overlap[i] / 1000
            result[prefix + "_concurrency_peak"] = peak[i]
            span = max(b for _, b in intervals) - min(a for a, _ in intervals)
            if type(wall_ms) is int and wall_ms > 0 and span <= wall_ms * 1000:
                result[prefix + "_active_wall_share"] = union[i] / (wall_ms * 1000)
    if calls and tools:
        result["call_tool_overlap_ms"] = both / 1000


def extract(calls: list[dict], quotes: list[Quote], tools: list[dict],
            wall_ms: int | None) -> dict[str, int | float | bool | str | None]:
    """Only numeric observations cross this boundary. Missing evidence stays null."""
    if len(calls) != len(quotes):
        raise ValueError("mismatched call and quote counts")
    result = dict.fromkeys(FIELDS)
    costs = _complete([q.cost_nanos for q in quotes])
    durations = _timings(calls, "duration_ms")
    ttft = _timings(calls, "ttft_ms")
    tool_times = _timings(tools, "duration_ms")
    _usage(result, quotes, costs, durations)
    _distribution(result, "call_duration", durations)
    _distribution(result, "call_ttft", ttft)
    _distribution(result, "tool_duration", tool_times)
    if ttft and durations:
        result["call_ttft_duration_share"] = _ratio(sum(ttft), sum(durations))
    _call_sequence(result, calls, quotes, costs, durations)
    _tool_sequence(result, tools, tool_times)
    _timeline(result, _intervals(calls, durations), _intervals(tools, tool_times), wall_ms)
    return result
