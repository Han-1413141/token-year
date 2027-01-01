"""把同一任务的结构化证据写成中文。输出只由固定短语组成。"""
from __future__ import annotations

import math

from .value_evidence import conflicting_checks


def _label(row, key, phrases):
    value = row.get(key)
    return phrases.get(value, "") if type(value) is str else ""


def _count(row, key):
    value = row.get(key)
    return value if type(value) is int and 0 <= value <= 10**12 else None


def _positive(row, key):
    return bool(_count(row, key))


def _number(row, key, maximum):
    value = row.get(key)
    if type(value) in (int, float) and 0 <= value <= maximum and math.isfinite(value):
        return value
    return None


def _sentence(*parts):
    text = "，".join(part for part in parts if part)
    return text + "。" if text else ""


def _assessment(row):
    first = _label(row, "after_first_acceptance", {
        "accepted": "首次交付就通过了验收", "partial": "首次交付仅部分通过验收",
        "failed": "首次交付未通过验收", "pending": "首次交付时尚待验收",
    })
    if row.get("after_active_reopen") is True:
        return _sentence(first, "任务已重开，目前仍在处理")
    status = row.get("outcome")
    if row.get("_story_external_stop") is True:
        return _sentence(first, "任务因外部原因中止，未形成有效评定")
    if row.get("_story_pending") is True:
        return _sentence(first, "记录截止时任务尚在进行中")
    if status in ("success", "failed", "partial") and conflicting_checks(row):
        return "任务登记的结果与检查记录不一致，暂不判定是否通过。"

    method = row.get("after_validation_independence")
    total = _count(row, "after_acceptance_total")
    checked = _count(row, "after_criteria_executed")
    passed = _count(row, "after_acceptance_passed")
    partial_check = bool(total and checked is not None and checked < total)
    assessment = row.get("value_goal_assessment")
    confirmed = (("once_independent_pass", "retry_independent_pass") if status == "success"
                 else ("once_independent_nonpass", "retry_independent_nonpass"))
    review = _label(row, "evaluation", {
        "tests": "独立测试", "review": "独立人工复核", "benchmark": "独立基准测试",
    })
    method_matches = (method is None or (method == "separate_human" and row.get("evaluation") == "review")
                      or (method == "separate_tool" and row.get("evaluation") in ("tests", "benchmark")))
    if (row.get("independent_review") is not True or status not in ("success", "partial", "failed")
            or row.get("verified_success") is not (status == "success") or not method_matches
            or (assessment is not None and assessment not in confirmed) or partial_check or checked == 0
            or (status == "success" and total and passed is not None and passed != total)):
        review = ""
    result = _label(row, "outcome", {
        "success": "任务登记为已完成", "partial": "任务只完成了一部分",
        "failed": "任务登记为失败", "abandoned": "任务后来被放弃",
    })
    if status == "success":
        if review:
            result = "最终通过了" + review
        elif total and passed == total and not partial_check:
            result = "约定的验收项均已通过"
        if row.get("after_first_acceptance") == "accepted" and not review:
            result = ""
    elif status in ("failed", "partial") and review:
        result = "最终未通过" + review if status == "failed" else "经" + review + "确认仅部分完成"
    elif status in ("failed", "partial") and assessment in ("once_unrated", "retry_unrated"):
        result = "任务因外部原因中止，未形成有效评定"

    basis = ""
    if not review and checked != 0:
        basis = _label(row, "after_validation_independence", {
            "self_check": "核验方式为执行方自查", "mixed": "登记了多种核验方式",
            "separate_human": "核验方式为独立人工复核", "separate_tool": "核验方式为独立工具检查",
        })
    if partial_check:
        basis = "约定的检查只执行了一部分" if checked else "约定的检查尚未执行"
    return _sentence(first, result, basis)


def _work(row):
    attempts = _count(row, "after_attempts")
    retry = "同一目标经过多轮尝试" if attempts and attempts > 1 else ""
    work = []
    if _positive(row, "after_rework_count") or _positive(row, "rework_ms"):
        work.append("返工")
    if _positive(row, "after_revision_count"):
        work.append("修订")
    if _positive(row, "after_manual_takeover_count"):
        work.append("人工接管")
    if _positive(row, "after_rollback_count"):
        work.append("回滚")
    if (_positive(row, "after_history_reopened_count") and row.get("after_active_reopen") is not True
            and row.get("after_followup_status") != "complete"):
        work.append("任务重开")
    return _sentence(retry, "执行期间有过" + "、".join(work) if work else "")


def _adoption(row):
    adoption = _label(row, "after_adoption", {
        "as_is": "成果获原样采用", "edited": "成果经修改后采用",
        "partial": "成果仅部分采用", "unused": "成果未被采用",
    })
    handoff = _label(row, "after_post_delivery_handoff", {
        "human": "交付后由人工接手", "agent": "交付后由代理接手", "mixed": "交付后由人工和代理共同接手",
    })
    actions = []
    if _positive(row, "after_post_delivery_rework_ms"):
        actions.append("人工返工")
    if _positive(row, "after_post_delivery_repair_count"):
        actions.append("修复")
    if _positive(row, "after_post_delivery_rollback_count"):
        actions.append("回滚")
    follow = ("另有" if handoff else "交付后有过") + "、".join(actions) if actions else ""
    return _sentence(adoption, handoff, follow)


def _followup(row):
    status = row.get("after_followup_status")
    if status not in ("complete", "right_censored") or row.get("after_followup_window") not in ("d7", "d30"):
        return ""
    complete = status == "complete"
    prefix = "after_" if complete else "after_partial_"
    reopened = _count(row, prefix + "reopened_count")
    defects = _count(row, prefix + "delayed_defect_count")
    if reopened and defects:
        events = "任务曾重开，也发现了延迟暴露的缺陷"
    elif reopened:
        events = "任务曾重开"
    elif defects:
        events = "发现了延迟暴露的缺陷"
    elif not complete:
        return "随访提前结束，后续情况尚不明确。"
    elif reopened == defects == 0:
        return "完整随访期内未记录到任务重开或延迟缺陷。"
    elif reopened == 0 or defects == 0:
        return "完整随访期内未记录到" + ("任务重开。" if reopened == 0 else "延迟缺陷。")
    else:
        return ""
    return ("随访期间，" if complete else "随访提前结束，在此之前") + events + "。"


_SETTLEMENT = {
    scope + "_" + attempt + "_" + result + "_" + band: subject + amount
    for scope, subject in (("model", "仅计模型费用，净支出"), ("full", "按完整执行费用结算，净支出"))
    for attempt in ("once", "retry")
    for result in ("accepted", "other")
    for band, amount in (("zero", "处于较低档"), ("le5", "处于较低档"), ("gt5", "处于较高档"))
}


def _band(value):
    # Match the task invoice and reference-credit boundaries in value_evidence.
    return "较低档" if value <= 1 else "中间档" if value <= 5 else "较高档"


def _cost(row):
    settlement = [_label(row, key, _SETTLEMENT) for key in ("value_goal_usd", "value_goal_cny", "value_goal_eur")]
    if any(settlement):
        return _sentence(*settlement) if sum(map(bool, settlement)) == 1 else ""
    calls, retries = _count(row, "calls"), _count(row, "retry_calls")
    retry = ""
    if (calls and retries and retries <= calls and _number(row, "coverage_retry", 1) == 1
            and row.get("usage_gap_reported") is False):
        retry = "模型调用出现过重试"
        if _number(row, "value_failed_retry_billed_share", 1):
            retry = "有些重试调用虽未成功仍产生了费用"
    amount = _number(row, "task_cost_usd", 10**14)
    credits = _number(row, "std_credits", 10**15)
    source = row.get("bill_source")
    cost = ""
    if amount is not None and source in ("billed", "estimated"):
        if source == "billed":
            cost = "任务账单金额处于" + _band(amount)
        else:
            cost = "估算费用处于" + _band(amount)
    elif (credits is not None and _number(row, "std_coverage", 1) == 1 and row.get("usage_gap_reported") is False):
        cost = "主线程标准积分用量处于" + _band(credits)
    return _sentence(retry, cost)


def outcome_story(row: dict) -> str:
    """只拼接固定短语。省略无法判断的环节，按完整句控制段落长度。"""
    if type(row) is not dict:
        return ""
    assessment = _assessment(row)
    if not assessment and _positive(row, "after_final_n"):
        assessment = "助手给出了最终答复。"
    work = _work(row)
    result = assessment + _adoption(row) + _followup(row) + _cost(row)
    if len(work + result) <= 150:
        return work + result
    retry = "同一目标经过多轮尝试。" if (_count(row, "after_attempts") or 0) > 1 else ""
    return retry + result if len(retry + result) <= 150 else result
