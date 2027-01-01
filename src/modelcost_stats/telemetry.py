"""单任务内可核算的量。整段缺失、部分记录和可观测的零分别处理。"""
from __future__ import annotations

from .records import CallTrace, Task, NANO, OUTCOMES, CHECKS, money_nanos

FIELDS = {}


def _add(key, title, rule, use, unit, domain=None):
    FIELDS[key] = title, rule, use, unit, domain


_add("model_label", "模型归属", "按可信目录精确匹配。跨模型记 mixed，无法识别记 unknown。", "按模型与组合方案分组。", "模型别名")
_add("known_models", "已识别模型数", "不同已核准模型标签数量，排除 unknown。", "区分单一模型与协作执行。", "种")
_add("model_identification", "模型可识别率", "成功匹配目录的调用数除以已有调用数。", "防止用未知模型推断成本优势。", "比例")
_add("calls", "记录的模型调用数", "调用数组条数。未提供数组时未知。", "核算完整任务需要的调用次数。", "次")
_add("tool_calls", "记录的工具调用数", "工具数组条数。未提供数组时未知。", "衡量外部执行工作量。", "次")
_add("call_failures", "调用失败数", "调用状态完整时，统计失败与取消。", "区分模型调用故障和交付不合格。", "次")
_add("retry_calls", "重试调用数", "每次均有明确重试标识时统计为真的次数。", "识别额外调用。", "次")
_add("tool_failures", "工具失败数", "工具状态齐全时统计失败项。", "衡量工作流执行故障。", "次")
_add("tool_call_ratio", "工具与模型调用比", "工具调用数除以正的模型调用数。", "比较外部执行密度。", "倍")

_TOOLS = {"search":"检索", "web":"网页获取", "code":"代码执行", "file":"文件操作", "terminal":"终端",
          "browser":"浏览器", "database":"数据库", "other":"其他"}
_ERRORS = {"rate_limit":"限流", "timeout":"超时", "server":"服务端故障", "client":"客户端故障",
           "safety":"安全限制", "other":"其他或未分类故障"}
for _key, _name in _TOOLS.items():
    _add("tool_" + _key + "_count", _name + "工具次数", "统计工具类别，未识别名称统一归其他。", "衡量任务对" + _name + "的依赖。", "次")
for _key, _name in _ERRORS.items():
    _add("error_" + _key + "_count", _name + "次数", "全部调用状态已知时按固定失败类别计数。", "定位" + _name + "相关开销。", "次")

_TOKEN_FIELDS = {"input_tokens":"总输入", "output_tokens":"总输出", "cache_read_tokens":"缓存读取",
                 "cache_write_tokens":"缓存写入", "reasoning_tokens":"推理"}
for _key, _name in _TOKEN_FIELDS.items():
    _add(_key, _name + "量", "调用用量齐全时合计" + _name + "，缓存包含在输入内，推理包含在输出内。"
         "未显式记录的子项不填零。", "比较" + _name + "的规模与费用。", "Token")
_add("uncached_input_tokens", "普通输入量", "输入减缓存读取及写入量。", "分离常规计价输入。", "Token")
_add("non_reasoning_tokens", "非推理输出量", "总输出减推理量，可能含工具调用参数。", "观察非推理生成规模。", "Token")
_add("total_tokens", "任务总用量", "输入与输出相加，不重复累加子项。", "衡量任务总消耗。", "Token")
_add("cache_hit_share", "缓存读比例", "缓存读除以总输入。", "比较上下文重复利用。", "比例")
_add("reasoning_share", "推理占比", "推理量除以总输出。", "区分推理密集与输出密集任务。", "比例")
_add("output_input_multiple", "输出输入比", "输出除以输入。", "区分压缩与扩写的消耗形态。", "倍")
_add("output_per_second", "每调用秒输出量", "总输出除以合计调用秒数，含首字等待和推理，调用时长须齐全。", "比较端到端生成吞吐。", "Token/秒")
_add("sum_call_ms", "累计调用时长", "各次调用持续毫秒之和，重叠分别计入。", "衡量占用的调用资源时间。", "毫秒")
_add("sum_tool_ms", "累计工具时长", "全部工具耗时之和，重叠分别计入。", "比较工具耗时负担。", "毫秒")
_add("wall_ms", "任务总历时", "结束减开始，或明确记录的 duration_ms。", "比较从提出到完成所需时间。", "毫秒")
_add("human_ms", "人工参与时长", "明确登记的人工总毫秒，不用空闲间隔推测。", "识别人工密集任务。", "毫秒")
_add("rework_ms", "人工返工时长", "明确登记的返工毫秒，包含在人工总时长中。", "判断修改负担。", "毫秒")
_add("rework_share", "返工占人工比例", "返工时长除以正的人工总时长。", "识别高返工比例任务。", "比例")

_COVERAGE = {"input":"输入量", "output":"输出量", "cost":"费用", "state":"状态", "retry":"重试标志",
             "duration":"耗时", "ttft":"首 Token 等待", "started":"调用时刻",
             "cache_read":"缓存读取", "cache_write":"缓存写入", "reasoning":"推理量"}
for _key, _name in _COVERAGE.items():
    _add("coverage_" + _key, _name + "覆盖率", "已记录" + _name + "的调用数除以调用数。", "检查该口径是否存在缺测偏差。", "比例")
_add("coverage_tool_state", "工具状态覆盖率", "已知结果的工具执行次数除以工具总次数。", "判断工具失败数是否可用。", "比例")
_add("coverage_tool_duration", "工具耗时覆盖率", "有耗时的工具次数除以工具总次数。", "判断工具用时是否可比较。", "比例")
_add("usage_gap_reported", "日志明确存在缺口", "原始记录或会话适配器明确标注 usage_incomplete，假值不保证完整。", "识别可能低估的开销。", "布尔")
_add("bill_source", "计价来源", "总账单或全调用账单记 billed，含按量计价记 estimated，不能完整定价记 missing。", "区分实付和估价。", "分档", ("billed", "estimated", "missing"))
_add("billed_calls", "有账单调用数", "具有明确调用账单的次数，含明确零费用。", "核对实付覆盖。", "次")
_add("estimated_calls", "按量估价调用数", "能按生效费率及用量估价的次数。", "区分按量估价的比例。", "次")
_add("unpriced_calls", "未定价调用数", "没有调用账单且不能按费率估算的次数。", "检查未覆盖的价格或用量。", "次")
_add("model_cost_usd", "模型调用合计费用", "调用明细全可定价时合计，不含工具和人工。", "分离模型本身成本。", "美元")
_add("tool_cost_usd", "工具单列费用", "已提供工具数组时求和。省略单项收费视作无单列费用，显式空值代表未知。", "识别外部工具成本。", "美元")
_add("other_cost_usd", "额外费用", "仅在明确提供其他费用时记录。", "核对分项。", "美元")
_add("task_cost_usd", "完整任务费用", "任务总账单优先，否则模型、工具和额外费用之和，不含人工。", "按任务比较完整交付开销。", "美元")
_add("model_cost_per_million", "每百万综合 Token 费用", "调用费用乘一百万除以输入输出合计。受用量结构影响。", "比较实际综合费率。", "美元")
_add("failed_call_usd", "失败调用开销", "调用结果与费用齐全时合计失败及取消的账单。", "识别故障损失。", "美元")
_add("retry_call_usd", "重试调用开销", "重试标志和费用齐全时合计重试账单，可能与失败费用重叠。", "识别重试成本。", "美元")

_add("outcome", "任务结果", "仅采用明确的任务级状态，缺省 unknown。", "定义成功、失败与未知标签。", "分档", OUTCOMES)
_add("evaluation", "验收方式", "采用登记的验收来源，缺省 unspecified。", "避免不同验收标准直接混比。", "分档", CHECKS)
_add("independent_review", "有独立验收证据", "显式核验且方式为测试、基准或独立人工复核。", "甄别可用于比较的结果。", "布尔")
_add("verified_success", "独立通过", "有独立验收时，只有 success 为真，其余已知结果为假。", "统计可验证的成功率。", "布尔")
_add("rating", "用户评分", "明确给出的 1 至 5 整数，不由语言情绪判断。", "比较满意度与核验结果。", "分")
_add("checks_total", "验收检查数", "任务登记的测试或验收检查总数。", "观察检查覆盖量。", "次")
_add("checks_passed", "验收检查通过数", "同一标准下明确通过的检查数。", "允许按检查数汇总。", "次")
_add("check_pass_share", "验收检查通过率", "通过检查数除以全部检查数。", "允许按任务等权汇总。", "比例")


def ratio(x, n):
    return x / n if n else None


def _divide(x, y):
    return ratio(x, y) if x is not None else None


def _complete_sum(values):
    return sum(values) if values and None not in values else None


def extract(raw: dict, row: Task, trace: CallTrace) -> dict:
    calls, quotes, tools = trace.calls, trace.quotes, raw.get("tools", [])
    have_calls, have_tools = "calls" in raw, "tools" in raw
    n, k = len(calls), len(tools)
    status_n = sum(c.get("status") in ("success", "failed", "cancelled") for c in calls)
    retry_n = sum("retry" in c for c in calls)
    costs = [q.cost_nanos for q in quotes]
    billed = sum(q.source == "billed" for q in quotes)
    estimated = sum(q.source == "estimated" for q in quotes)
    tool_states = sum(t.get("status") in ("success", "failed") for t in tools)
    durations = _complete_sum([c.get("duration_ms") for c in calls])
    cover = {"input": sum(q.input_tokens is not None for q in quotes),
             "output": sum(q.output_tokens is not None for q in quotes),
             "cost": billed + estimated, "state": status_n, "retry": retry_n,
             **{key: sum(key + "_tokens" in c for c in calls) for key in ("cache_read","cache_write","reasoning")},
             **{key: sum(c.get(name) is not None for c in calls)
                for key, name in (("duration","duration_ms"), ("ttft","ttft_ms"), ("started","started_at"))}}
    out = {"coverage_" + key: ratio(value, n) for key, value in cover.items()}
    out.update(
        model_label=row.model, known_models=len(set(row.by_model) - {"unknown"}) if have_calls else None,
        model_identification=ratio(sum(q.model != "unknown" for q in quotes), n),
        calls=n if have_calls else None, tool_calls=k if have_tools else None,
        call_failures=row.call_failures if have_calls and status_n == n else None,
        retry_calls=row.retries if have_calls and retry_n == n else None,
        tool_failures=row.tool_failures if have_tools and tool_states == k else None,
        tool_call_ratio=ratio(k, n) if have_tools else None,
        coverage_tool_state=ratio(tool_states, k),
        coverage_tool_duration=ratio(sum(t.get("duration_ms") is not None for t in tools), k),
        usage_gap_reported=row.usage_incomplete, sum_call_ms=durations,
        sum_tool_ms=row.tool_ms if have_tools else None, wall_ms=row.wall, human_ms=row.human,
        rework_ms=row.rework, rework_share=_divide(row.rework, row.human),
    )
    for key in _TOOLS:
        out["tool_" + key + "_count"] = row.tools.get(key, 0) if have_tools else None
    for key in _ERRORS:
        out["error_" + key + "_count"] = row.errors.get(key, 0) if have_calls and status_n == n else None
    for key in _TOKEN_FIELDS:
        out[key] = _complete_sum([c.get(key) for c in calls])
    inp, gen = out["input_tokens"], out["output_tokens"]
    read, write, reasoning = out["cache_read_tokens"], out["cache_write_tokens"], out["reasoning_tokens"]
    total = _complete_sum([inp, gen])
    fee = _complete_sum(costs)
    out.update(
        uncached_input_tokens=inp - read - write if None not in (inp, read, write) else None,
        non_reasoning_tokens=gen - reasoning if None not in (gen, reasoning) else None, total_tokens=total,
        cache_hit_share=_divide(read, inp), reasoning_share=_divide(reasoning, gen),
        output_input_multiple=_divide(gen, inp), output_per_second=_divide(gen * 1000 if gen is not None else None, durations),
        bill_source=row.source, billed_calls=billed if have_calls else None,
        estimated_calls=estimated if have_calls else None, unpriced_calls=n-billed-estimated if have_calls else None,
        model_cost_usd=fee / NANO if fee is not None else None,
        tool_cost_usd=row.tool_cost / NANO if have_tools and all(t.get("cost_usd", 0) is not None for t in tools) else None,
        other_cost_usd=money_nanos(raw["other_cost_usd"]) / NANO if raw.get("other_cost_usd") is not None else None,
        task_cost_usd=row.cost / NANO if row.cost is not None else None,
        model_cost_per_million=fee / 1000 / total if fee is not None and total else None,
        failed_call_usd=sum(v for v,c in zip(costs,calls) if c.get("status") in ("failed","cancelled")) / NANO
                        if fee is not None and status_n == n else None,
        retry_call_usd=sum(v for v,c in zip(costs,calls) if c.get("retry")) / NANO
                       if fee is not None and retry_n == n else None,
        outcome=row.status, evaluation=row.evaluation, independent_review=row.independent,
        verified_success=row.accepted if row.independent else None, rating=row.rating,
        checks_passed=row.checks_passed, checks_total=row.checks_total,
        check_pass_share=_divide(row.checks_passed, row.checks_total),
    )
    return out
