"""同一任务内的费用、过程与结果。仅导出封闭交叉档或比例，不输出金额和标识。"""
from __future__ import annotations

from itertools import product

from .adapters import normalize_call
from .pricing import money_nanos


FIELDS = {}


def _field(key, label, rule, use, *axes):
    domain = tuple("_".join(parts) for parts in product(*axes)) if axes else None
    FIELDS[key] = (label, "分档" if domain else "比例", rule, use, domain)


_REVIEW = ("pass", "nonpass")
_RETRY = ("plain", "retry")
_CORRECTION = ("unmarked", "correction")
_TOOL = ("clear", "failure")
_COST = ("zero", "le1", "le5", "gt5")
_REVIEW_RULE = "须有独立测试、复核或基准的明确结果，区分通过与未通过，排除放弃和已知外因终止。"
_RETRY_RULE = "至少一次模型调用，未报用量缺口且重试标志齐全，按有无重试调用分组。"
_CORRECTION_RULE = "要求扫描未截断且有可读续问，按有无纠错措辞分组。原生回合排除问卷回填和明示换题的会话。"
_TOOL_RULE = "至少执行一次工具且状态齐全，按有无明确失败分组。"
_BILL_RULE = "任务美元费用须来自账单，按零、(0,1]、(1,5]、超过 5 美元分档。"
_STANDARD_RULE = "主线程标准积分须完整覆盖已记录调用且未报用量缺口，按零、(0,1]、(1,5]、超过 5 积分分档。"

_field("value_billed_review", "任务账单与独立验收", _BILL_RULE + _REVIEW_RULE,
       "查看不同费用档的验收结果，不能用档位还原净支出。", _COST, _REVIEW)
_field("value_standard_review", "标准积分与独立验收", _STANDARD_RULE + _REVIEW_RULE,
       "衡量不同用量负担下的交付表现，积分不代表实付。", _COST, _REVIEW)
_field("value_retry_review", "调用重试与独立验收", _RETRY_RULE + _REVIEW_RULE,
       "区分调用重试和目标最终未通过。", _RETRY, _REVIEW)
_field("value_correction_review", "后续纠错与独立验收", _CORRECTION_RULE + _REVIEW_RULE,
       "观察纠错与验收的关联，不从措辞判定成败。", _CORRECTION, _REVIEW)
_field("value_tool_failure_review", "工具失败与独立验收", _TOOL_RULE + _REVIEW_RULE,
       "观察有工具失败时最终仍通过验收的情况。", _TOOL, _REVIEW)
_field("value_retry_billed", "调用重试与任务账单", _RETRY_RULE + _BILL_RULE,
       "查看含重试任务的整项费用，不能当作重试增量。", _RETRY, _COST)
_field("value_correction_billed", "后续纠错与任务账单", _CORRECTION_RULE + _BILL_RULE,
       "观察有纠错措辞的任务在哪些账单档位集中。", _CORRECTION, _COST)
_field("value_correction_standard", "后续纠错与标准积分", _CORRECTION_RULE + _STANDARD_RULE,
       "对照有无纠错措辞时主线程的用量负担。", _CORRECTION, _COST)
_field("value_tool_failure_standard", "工具失败与标准积分", _TOOL_RULE + _STANDARD_RULE,
       "对照工具执行结果与主线程用量负担，非零退出可能符合预期。", _TOOL, _COST)
_field("value_tool_followup_load", "工具失败后的成功记录与净用量",
       _TOOL_RULE + "仅计主回合用量连续、失败及后续工具时钟齐全的记录。按失败回合中后来另有工具成功的比例"
       "（无、部分、全部），交叉各回合首次失败结束后收到的净用量占全部主回合净用量的比例（零、(0,50%]、超过 50%）。",
       "后续成功可能来自其他工具，后续用量可能含在途调用。", ("none", "some", "all"), ("zero", "le50", "gt50"))

_CALL_BILL = "须有逐次调用原始账单、齐全的重试标志、正的调用总费用且未报用量缺口。"
_field("value_failed_retry_billed_share", "重试且失败的调用费用占比",
       _CALL_BILL + "调用状态齐全时，重试且失败或取消的费用除以调用总费用。",
       "识别失败费用和重试费用的重叠部分。")
_field("value_failure_or_retry_billed_share", "失败或重试的调用费用占比",
       _CALL_BILL + "调用状态齐全时，失败、取消或重试的调用费用去重后除以调用总费用。",
       "避免同一次重试失败被算作两笔费用。")
_field("value_after_retry_billed_share", "首次重试之后的调用费用占比",
       _CALL_BILL + "须有明确重试，按记录顺序取首次重试以后的调用费用除以调用总费用，不含首次重试本身。",
       "衡量后续工作量，记录顺序不代表因果关系。")

_CURRENCIES = {"USD": "美元", "CNY": "人民币元", "EUR": "欧元"}
_SCOPES = {"model_only": "model", "total_execution": "full"}
_ATTEMPTS = ("once", "retry")
_SETTLED = "仅计真实完整结算中的已结束根目标，区分一次尝试与多次尝试。"
for _currency, _unit in _CURRENCIES.items():
    _field("value_goal_" + _currency.lower(), _unit + "净支出、目标重试与验收",
           _SETTLED + "在仅模型和全执行费用范围内分别记录最终验收与否，按归属净支出为零、(0,5]、超过 5 "
           + _unit + "分档。未验收含放弃和外因终止。",
           "描述同币种同范围目标的整体支出，含分摊费用，不比较每次尝试单价。",
           tuple(_SCOPES.values()), _ATTEMPTS, ("accepted", "other"), ("zero", "le5", "gt5"))
_field("value_goal_assessment", "目标重试与评定依据",
       _SETTLED + "通过和未通过按已完整执行的独立测试或人工复核与其他登记结果分开。放弃、未通过且已知外因终止另列为未评定。",
       "计算可评定目标的重试与验收交叉分布，不把外部中止归咎于模型。", _ATTEMPTS,
       ("independent_pass", "independent_nonpass", "reported_pass", "reported_nonpass", "unrated"))
_field("value_goal_followup", "已验收目标重试与随访事件",
       _SETTLED + "仅计已验收且完成 7 天或 30 天随访、重开与延迟缺陷计数均已知的目标。按窗口分别记录有无两类事件。",
       "观察验收后再次出现问题的比例，未随访或观察未满的目标留空。",
       ("d7", "d30"), _ATTEMPTS, ("neither", "reopen", "defect", "both"))

_EXTERNAL = ("tool_failure", "environment", "resource_limit", "user_cancelled", "requirement_changed")


def _external_stop(raw):
    observations = raw.get("observations")
    history = observations.get("history") if isinstance(observations, dict) else None
    return any(isinstance(source, dict) and source.get("reason") in _EXTERNAL
               for source in (raw.get("progress"), history))


def conflicting_checks(row):
    """An incomplete or contradictory independent check cannot support a verdict."""
    total, passed = row.get("checks_total"), row.get("checks_passed")
    if type(total) is not int or total <= 0:
        return False
    return type(passed) is not int or (passed == total) != (row.get("outcome") == "success")


def _independent(row):
    status = row.get("outcome")
    return (not conflicting_checks(row) and row.get("independent_review") is True and row.get("evaluation") in ("tests", "review", "benchmark")
            and status in ("success", "partial", "failed") and row.get("verified_success") is (status == "success"))


def _independent_goal(row):
    # A trial can have an independent reviewer while only some criteria were checked.
    total, passed = row.get("after_acceptance_total"), row.get("after_acceptance_passed")
    if (not _independent(row) or not total or passed is None
            or total != row.get("after_criteria_executed") or total != row.get("checks_total")
            or passed != row.get("checks_passed") or (total == passed) != row["verified_success"]):
        return False
    acceptance = row.get("after_acceptance")
    source = (row.get("evaluation"), row.get("after_validation_independence"))
    return ((source == ("review", "separate_human") and acceptance in ("human", "both"))
            or (source == ("tests", "separate_tool") and acceptance in ("automatic", "both")))


def _cost_band(value):
    if type(value) not in (int, float) or value < 0:
        return None
    if value == 0:
        return "zero"
    if value <= 1:
        return "le1"
    return "le5" if value <= 5 else "gt5"


def _observed(row, hits, total, coverage, labels):
    n, k = row.get(total), row.get(hits)
    if (type(n) is int and n > 0 and type(k) is int and 0 <= k <= n and row.get(coverage) == 1):
        return labels[int(k > 0)]
    return None


def _correction(row):
    if row.get("turns_started") is not None:
        if row.get("pattern_scan_limited") is not False or row.get("pattern_next_new_goal"):
            return None
        counts = [row.get("pattern_" + key + "_correction") for key in ("mid", "next")
                  if (row.get("pattern_" + key + "_text_n") or 0) > 0]
        if counts and all(type(n) is int and n >= 0 for n in counts):
            return _CORRECTION[int(any(counts))]
    elif row.get("dialogue_scan_limited") is False:
        count, total = row.get("dialogue_corrections"), row.get("dialogue_followups")
        if type(total) is int and total > 0 and type(count) is int and 0 <= count <= total:
            return _CORRECTION[int(count > 0)]
    return None


def _call_shares(result, raw, row):
    calls = raw.get("calls")
    if (not calls or len(calls) != row.get("calls") or row.get("billed_calls") != len(calls)
            or row.get("coverage_retry") != 1 or row.get("usage_gap_reported") is not False):
        return
    total = intersection = union = later = 0
    seen_retry = False
    have_states = row.get("coverage_state") == 1
    for original in calls:
        call = normalize_call(original)
        if "cost_usd" not in call or "retry" not in call:
            return
        amount = money_nanos(call["cost_usd"])
        total += amount
        if seen_retry:
            later += amount
        retry = call["retry"]
        seen_retry |= retry
        state = call.get("status")
        have_states &= state in ("success", "failed", "cancelled")
        failed = state in ("failed", "cancelled")
        if failed and retry:
            intersection += amount
        if failed or retry:
            union += amount
    if total and have_states:
        result["value_failed_retry_billed_share"] = intersection / total
        result["value_failure_or_retry_billed_share"] = union / total
    if total and seen_retry:
        result["value_after_retry_billed_share"] = later / total


def _goal(result, raw, row):
    settlement = raw["settlement"]
    if (not isinstance(settlement, dict) or settlement.get("synthetic") is not False
            or row.get("after_active_reopen") is True):
        return
    status, attempts = settlement.get("status"), raw.get("attempts")
    if (status not in ("accepted", "failed", "partial", "abandoned")
            or type(attempts) is not int or not 1 <= attempts <= 1000):
        return
    progress = raw.get("progress")
    if (progress is not None or status == "partial") and (
            not isinstance(progress, dict) or progress.get("phase") != "ended"):
        return
    accepted = status == "accepted"
    if row.get("outcome") != ("success" if accepted else status):
        return
    attempt = "retry" if attempts > 1 else "once"
    currency, minor = settlement.get("currency"), settlement.get("netMinor")
    scope = _SCOPES.get(settlement.get("costCoverage"))
    if currency not in _CURRENCIES or not scope or type(minor) is not int or not 0 <= minor <= 2**53 - 1:
        return
    band = "zero" if minor == 0 else "le5" if minor <= 500 else "gt5"
    verdict = "accepted" if accepted else "other"
    result["value_goal_" + currency.lower()] = f"{scope}_{attempt}_{verdict}_{band}"

    assessment = "unrated"
    if accepted or (status in ("partial", "failed") and not _external_stop(raw)):
        basis = "independent" if _independent_goal(row) else "reported"
        assessment = basis + ("_pass" if accepted else "_nonpass")
    result["value_goal_assessment"] = attempt + "_" + assessment
    window = row.get("after_followup_window")
    reopened, defects = row.get("after_reopened_count"), row.get("after_delayed_defect_count")
    if (accepted and window in ("d7", "d30") and row.get("after_followup_status") == "complete"
            and all(type(n) is int and 0 <= n <= 10**7 for n in (reopened, defects))):
        incident = ("neither", "reopen", "defect", "both")[int(reopened > 0) + 2 * int(defects > 0)]
        result["value_goal_followup"] = f"{window}_{attempt}_{incident}"


def extract(raw, row):
    """在本地同一行内交叉已有证据，旧特征不能还原逐次费用或结算来源。"""
    result = dict.fromkeys(FIELDS)
    raw = raw or {}
    if "settlement" in raw:
        _goal(result, raw, row)
        return result

    verdict = None
    status = row.get("outcome")
    progress = raw.get("progress")
    phase = progress.get("phase") if isinstance(progress, dict) else None
    if (phase in (None, "ended") and row.get("after_active_reopen") is not True
            and _independent(row) and (status == "success" or not _external_stop(raw))):
        verdict = "pass" if status == "success" else "nonpass"
    billed = _cost_band(row.get("task_cost_usd")) if row.get("bill_source") == "billed" else None
    continuous = row.get("usage_gap_reported") is False
    standard = retry = None
    if continuous:
        if row.get("std_coverage") == 1:
            standard = _cost_band(row.get("std_credits"))
        retry = _observed(row, "retry_calls", "calls", "coverage_retry", _RETRY)
    tool = _observed(row, "tool_failures", "tool_calls", "coverage_tool_state", _TOOL)
    correction = _correction(row)
    for key, left, right in (
        ("value_billed_review", billed, verdict),
        ("value_standard_review", standard, verdict),
        ("value_retry_review", retry, verdict),
        ("value_correction_review", correction, verdict),
        ("value_tool_failure_review", tool, verdict),
        ("value_retry_billed", retry, billed),
        ("value_correction_billed", correction, billed),
        ("value_correction_standard", correction, standard),
        ("value_tool_failure_standard", tool, standard),
    ):
        if left and right:
            result[key] = left + "_" + right
    success, load = row.get("failed_turn_later_success_share"), row.get("post_failure_noncache_share")
    if (tool == "failure" and continuous and row.get("turn_usage_coverage") == 1
            and row.get("usage_discontinuities") == 0 and row.get("turns_open") == 0
            and success is not None and 0 <= success <= 1 and load is not None and 0 <= load <= 1):
        activity = "none" if success == 0 else "all" if success == 1 else "some"
        burden = "zero" if load == 0 else "le50" if load <= .5 else "gt50"
        result["value_tool_followup_load"] = activity + "_" + burden
    _call_shares(result, raw, row)
    return result
