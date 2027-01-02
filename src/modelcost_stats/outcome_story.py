"""分别叙述答复中的自述、登记的检查与交付后的记录。输出只由固定短语组成。"""
from __future__ import annotations

import math

from .deliverable_story import describe_delivery
from .followup_evidence import _DIRECT, _POST
from .value_evidence import _external_stop, conflicting_checks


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


def _checked_passes(raw, checked):
    """实际通过数未单列入统计行。只在同源完整的执行后记录中读取，不补算。"""
    observations = raw.get("observations")
    block = observations.get("validation") if type(observations) is dict else None
    meta = block.get("meta") if type(block) is dict else None
    if (not checked or type(meta) is not dict or meta.get("coverage") != "complete"
            or meta.get("source") not in _DIRECT or meta.get("timing") not in _POST
            or _count(block, "criteriaExecuted") != checked):
        return None
    hits = _count(block, "criteriaPassed")
    return hits if hits is not None and hits <= checked else None


def _assessment(row, raw):
    first = _label(row, "after_first_acceptance", {
        "accepted": "首次交付就通过了验收", "partial": "首次交付仅部分通过验收",
        "failed": "首次交付未通过验收", "pending": "首次交付时尚待验收",
    })
    if row.get("after_active_reopen") is True:
        return _sentence(first, "任务已重开，目前仍在处理")
    status = row.get("outcome")
    assessment = row.get("value_goal_assessment")
    if (row.get("_story_external_stop") is True or (status != "success" and _external_stop(raw))
            or (status in ("failed", "partial") and assessment in ("once_unrated", "retry_unrated"))):
        return _sentence(first, "任务因外部原因中止，未形成有效评定")
    progress = raw.get("progress")
    if row.get("_story_pending") is True or (type(progress) is dict and progress.get("phase") not in (None, "ended")):
        return _sentence(first, "记录截止时任务尚在进行中")

    method = row.get("after_validation_independence")
    total = _count(row, "after_acceptance_total")
    checked = _count(row, "after_criteria_executed")
    checked_passes = _checked_passes(raw, checked)
    passed = _count(row, "after_acceptance_passed")
    coverage = _number(row, "after_validation_coverage", 1)
    partial_check = ((total and checked is not None and checked < total)
                     or (coverage is not None and coverage < 1))
    critical = _count(row, "after_critical_criteria_planned")
    met = _count(row, "after_critical_criteria_passed")
    outstanding = critical and met is not None and met < critical
    unmet = (outstanding or (total and passed is not None and passed != total)
             or (checked_passes is not None and checked_passes < checked))
    if ((status in ("success", "failed", "partial") and conflicting_checks(row))
            or (status == "success" and unmet)):
        return "任务登记的结果与检查记录不一致，暂不判定是否通过。"
    confirmed = (("once_independent_pass", "retry_independent_pass") if status == "success"
                 else ("once_independent_nonpass", "retry_independent_nonpass"))
    review = _label(row, "evaluation", {
        "tests": "独立测试", "review": "独立人工复核", "benchmark": "独立基准测试",
    })
    method_matches = (method is None or (method == "separate_human" and row.get("evaluation") == "review")
                      or (method == "separate_tool" and row.get("evaluation") in ("tests", "benchmark")))
    if (row.get("independent_review") is not True or status not in ("success", "partial", "failed")
            or row.get("verified_success") is not (status == "success") or not method_matches
            or (assessment is not None and assessment not in confirmed) or partial_check or checked == 0):
        review = ""
    result = _label(row, "outcome", {
        "success": "任务登记为已完成", "partial": "任务只完成了一部分",
        "failed": "任务登记为失败", "abandoned": "任务后来被放弃",
    })
    if status == "success":
        if review:
            result = "最终通过了" + review
        if row.get("after_first_acceptance") == "accepted" and not review:
            result = ""
    elif status in ("failed", "partial") and review:
        result = "最终未通过" + review if status == "failed" else "经" + review + "确认仅部分完成"

    basis = checks = ""
    if not review and checked != 0 and coverage != 0:
        basis = _label(row, "after_validation_independence", {
            "self_check": "由执行方自查", "mixed": "登记了多种核验方式",
            "separate_human": "由他人独立复核", "separate_tool": "由独立工具检查",
        })
        if not basis and row.get("evaluation") == "user" and result:
            basis = "评定来自用户"
    actual = ""
    if checked_passes is not None:
        actual = "已检项均通过" if checked_passes == checked else "已检项中有未通过项"
    if checked == 0 or coverage == 0:
        checks = "约定的检查尚未执行"
    elif partial_check:
        checks = "约定的检查只执行了一部分" + ("，" + actual if actual else "")
    elif not review:
        # 检查数与约定项数可以不同。只描述各自的通过情况，不将它们当作独立验收。
        count, hits = _count(row, "checks_total"), _count(row, "checks_passed")
        if total and passed is not None and passed <= total:
            if passed < total and not outstanding:
                checks = "约定的验收项尚未全部通过"
            elif passed == total and not outstanding and row.get("after_first_acceptance") != "accepted":
                checks = "记录显示约定的检查项均已通过"
        elif actual:
            checks = actual
        elif count and hits is not None and hits <= count:
            checks = "登记的检查项均已通过" if hits == count else "登记的检查中有未通过项"
        elif coverage == 1:
            checks = "约定的检查均已执行"
        elif checked and not basis:
            checks = "记录显示已执行过验收检查"
    key_checks = "关键验收项尚未全部通过" if outstanding else ""
    return _sentence(first, result, basis, checks, key_checks)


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
            and not (_positive(row, "after_reopened_count") or _positive(row, "after_partial_reopened_count"))):
        work.append("任务重开")
    correction = ""
    if _positive(row, "after_correction_aborted_n"):
        correction = "用户指出问题后，有回合中途停止"
    elif _positive(row, "after_correction_open_n"):
        correction = "用户指出问题后，后续回合尚未结束"
    return _sentence(retry, "执行期间有过" + "、".join(work) if work else "") + _sentence(correction)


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


def outcome_sections(row: dict, raw=None, *, changed_goal=False) -> tuple[str, str]:
    """分开交付结果与调用投入。共同计入字数上限，保留完整语句。"""
    if type(row) is not dict:
        return "", ""
    raw = raw if type(raw) is dict else {}
    changed = changed_goal or _positive(row, "after_new_goal_n") or _positive(row, "pattern_next_new_goal")
    delivery = "" if changed else describe_delivery(row, raw)
    if not raw and not changed and _positive(row, "pattern_verify_final_n"):
        # 只有汇总值时，不把某个回合的核查报告解释为末次交付的结果。
        report = "助手曾报告检查情况" if _positive(row, "pattern_verify_report") else ""
        missing = "助手曾说明有项目未经核验" if _positive(row, "pattern_verify_unchecked") else ""
        delivery = _sentence(report, missing)
    assessment = _assessment(row, raw) + _adoption(row) + _followup(row)
    work = _work(row)
    cost = _cost(row)
    limit = 230 if raw else 150
    result = delivery + assessment if len(delivery + assessment) <= limit else assessment
    if len(work + result + cost) <= limit:
        return work + result, cost
    if raw and len(work + result) <= limit:
        return work + result, ""
    retry = "同一目标经过多轮尝试。" if (_count(row, "after_attempts") or 0) > 1 else ""
    if len(retry + result + cost) <= limit:
        return retry + result, cost
    return result, cost if len(result + cost) <= limit else ""


def outcome_story(row: dict, raw=None) -> str:
    """保留旧接口，两个部分均可独立为空。"""
    return "".join(outcome_sections(row, raw))
