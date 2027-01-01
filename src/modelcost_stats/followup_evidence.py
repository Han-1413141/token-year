"""仅提取交付后的结构化证据及同会话相邻主回合的反馈线索。"""
from __future__ import annotations

import re

from . import patterns
from .features import _MAX_MESSAGES
from .records import _count
from .workload import _instant, _work

FIELDS = {}


def _add(name, title, unit, rule, use, domain=None):
    FIELDS["after_" + name] = (title, unit, rule, use, domain)


_PAIR = "前轮自然结束且以明确最终答复收尾，后一主回合在其结束后启动，首条用户输入是完整可读的普通指令。"
_SAME = _PAIR + "剔除明示换题。"
_FIX = _SAME + "只计首条明确陈述错误且未同时要求加项的后续回合。"

_add("final_n", "可检查后文的最终答复", "次", "主回合有普通用户输入、时间顺序有效、自然结束且末条为明确最终答复。",
     "作为观察后续消息的分母，不能当成已验收目标数。")
_add("feedback_n", "最终答复后可读的开场", "次", _PAIR + "只有前轮符合条件时，才可能记为零。",
     "区分未观察到后续输入和有输入但未命中某类措辞。")
_add("new_goal_n", "最终答复后明确换题", "次", _PAIR + "下一轮开场明确改换任务、问题或目标。",
     "剔除可以识别的新任务，相邻轮仍可能指向不同目标。")
_add("correction_only_n", "答复后指出错误且未加项", "次", _FIX,
     "观察原答复后的纠错线索，不判定错误归属。")
_add("expansion_only_n", "答复后加项且未指出错误", "次", _SAME + "只命中加项，未命中纠错。",
     "避免将明确新增的工作都归入纠错。")
_add("combined_n", "答复后同时纠错与加项", "次", _SAME + "同条指令既指出错误又增加工作。",
     "单列无法分拆的后续工作。")
_add("verify_request_n", "答复后要求核查", "次", _SAME + "下一轮明确要求验证，可与纠错或加项重叠。",
     "观察后续核查要求，不凭核查请求判定失败。")
_add("correction_replied_n", "纠错后再次给出最终答复", "次", _FIX + "该回合自然结束且末条为明确最终答复。",
     "区分给出新答复与修复已获验收。")
_add("correction_aborted_n", "纠错后中止的回合", "次", _FIX + "该回合明确记录中止。",
     "观察纠错后中止的次数，不能推断中止原因。")
_add("correction_open_n", "纠错后未见结束的回合", "次", _FIX + "该回合未见自然结束或中止。",
     "避免把观察截止时仍在进行的工作计作失败。")
_add("correction_usage_n", "纠错后用量可核的回合", "次", _FIX + "回合已闭合，主线程有连续输入、缓存读取和输出记录，来源对账无缺口。",
     "与纠错回合数对照，检查后续用量覆盖。")
_add("correction_net_tokens", "纠错后可核主回合净用量", "Token", _FIX + "仅汇总用量可核回合的输入减缓存读取再加输出，至少有一个样本。",
     "只描述相邻回合的用量，不含子代理，也不直接归因于返工。")
_ADJACENT = tuple(FIELDS)


def _final(turn):
    return (turn.state == "completed" and turn.end is not None and turn.start <= turn.end
            and bool(turn.messages) and turn.messages[-1].get("_phase") == "final"
            and turn.messages[-1].get("role") == "assistant"
            and any(m.get("role") == "user" and not m.get("_answer") for m in turn.messages))


def _net(turn):
    if (turn.state not in ("completed", "aborted") or turn.end is None or turn.start > turn.end
            or not turn.calls or turn.counts.get("usage_discontinuities")):
        return None
    total = 0
    previous, end = _instant(turn.start), _instant(turn.end)
    if previous is None or end is None:
        return None
    for call in turn.calls:
        stamp, amount = _instant(call.get("recorded_at")), _work(call)
        if stamp is None or not previous <= stamp <= end or amount is None:
            return None
        total += amount
        previous = stamp
    return total


def _asserted_correction(text):
    # “是不是我写错了？”及条件句不是对上次交付的纠错陈述。
    for sentence in re.split(r"(?<=[?？!！。;；])|\n+|\.(?:\s|$)", text):
        if sentence.rstrip().endswith(("?", "？")) or patterns._HYPOTHETICAL.search(sentence):
            continue
        for clause in patterns._CLAUSES.split(sentence):
            if ((patterns._CORRECTION.search(clause) or patterns._ALSO_CORRECTION.search(clause))
                    and not patterns._NOT_CORRECTION.search(clause)):
                return True
    return False


def adjacency(turns, *, incomplete=False):
    """在归属明确的主回合上统计。没有可比较的下一轮时，不补零或跨轮查找。"""
    result = dict.fromkeys(_ADJACENT)
    if not turns or sum(len(t.messages) for t in turns) > _MAX_MESSAGES:
        return result

    def count(key, amount=1):
        name = "after_" + key
        result[name] = (result[name] or 0) + int(amount)

    remaining = 262144
    for index, before in enumerate(turns):
        final = _final(before)
        count("final_n", final)
        if not final:
            continue
        count("feedback_n", 0)
        if index + 1 == len(turns):
            continue
        after = turns[index + 1]
        if after.start < before.end or (after.end is not None and after.end < after.start):
            continue
        first = next((m for m in after.messages if m.get("role") == "user"), None)
        if not first or first.get("_answer"):
            continue
        item, size, cut = patterns._prepare(first, "unknown")
        remaining -= size
        if remaining < 0:
            return dict.fromkeys(_ADJACENT)
        if cut or not item.text:
            continue
        flags = patterns._flags(item)
        count("feedback_n")
        count("new_goal_n", flags["new_goal"])
        if flags["new_goal"]:
            continue
        correction = flags["correction"] and _asserted_correction(item.text)
        expansion = flags["expansion"]
        count("correction_only_n", correction and not expansion)
        count("expansion_only_n", expansion and not correction)
        count("combined_n", correction and expansion)
        count("verify_request_n", flags["verification"])
        if correction and not expansion:
            count("correction_replied_n", _final(after))
            count("correction_aborted_n", after.state == "aborted")
            count("correction_open_n", after.state == "open")
            net = None if incomplete else _net(after)
            count("correction_usage_n", net is not None)
            if net is not None:
                count("correction_net_tokens", net)
    return result


# ModelCost 根任务记录的次数与 API 调用重试不在同一层级。
_add("attempts", "根目标尝试次数", "次", "直接读取任务 attempts，含首次尝试，缺失不推算。",
     "区分为完成同一目标重新尝试与网络重发。")
_add("rework_count", "登记返工次数", "次", "读取明确登记的 reworkCount，不从用户措辞或耗时倒推。",
     "衡量已知返工，不能与修订数直接相加。")
_add("revision_count", "登记修订次数", "次", "读取明确登记的 revisionCount，保留明确的零。",
     "计划内修订也可能计入，不能一概解释为缺陷。")
_add("manual_takeover_count", "任务内人工接管次数", "次", "从根任务事件表取 manual_takeover，有表而未列该类时为零，无表留空。",
     "区分人工接管、正常答疑和交付后接手。")
_add("rollback_count", "任务内回滚次数", "次", "从根任务事件表取 rollback，有表而未列该类时为零，无表留空。",
     "观察撤销已有改动的负担，不判定责任。")
_add("acceptance", "根目标验收方式", "分档", "读取根任务 acceptance 中已知的自动、人工或二者结合的方式。",
     "分开比较异质验收方式，自动验收不保证独立。", ("automatic", "human", "both"))
_add("acceptance_total", "根目标约定验收项数", "次", "读取明确的 acceptanceTotal，包含尚未执行的约定项。",
     "衡量要求规模，不能用已执行的检查次数替代。")
_add("acceptance_passed", "根目标已通过验收项数", "次", "读取明确的 acceptancePassed，不得超过同目标的约定项数。",
     "与约定项数对照，未通过全部条件不等于任务已失败。")

_DIRECT = ("recorded_log", "artifact_parser", "human_report")
_POST = ("after_execution", "retrospective", "followup")
# 与 ModelCost shared/schema.ts 的 eventLabels 同步。仅在明确的事件表中，
# 未列出的接管或回滚事件才是零。其他系统同名 events 列不能作为零值依据。
_EVENTS = frozenset("""
    intent_misunderstood requirements_missed scope_drift incorrect_logic invented_api syntax_error
    type_error test_failure regression security_issue performance_issue review_rejected
    dependency_failure environment_failure tool_failure permission_blocked rate_limited timeout
    connection_failure provider_error context_lost repeated_work user_requirement_change interrupted
    manual_takeover model_switch harness_switch rollback abandoned_attempt factual_error unsupported_claim
    fabricated_source data_omission calculation_error format_mismatch style_mismatch accessibility_issue
    privacy_issue copyright_issue other
""".split())
_VERIFIED = "执行后完整日志、实物解析或人工记录。"
_PLAN = ("before_execution", "approved_change", "retrospective")
_INDEPENDENCE = ("self_check", "separate_human", "separate_tool", "mixed")
_add("validation_plan", "验收计划制定阶段", "分档", _VERIFIED + "保留明确的事前、批准变更或事后补列依据。",
     "区分事前约定与事后列项。", _PLAN)
_add("validation_independence", "实际核验的独立性", "分档", _VERIFIED + "读取独立性声明，已知未执行时不计。",
     "自查、独立人工、独立工具和混合核查分别比较。", _INDEPENDENCE)
_add("criteria_executed", "实际执行的验收项数", "次", _VERIFIED + "读取 criteriaExecuted，未检与未通过分开。",
     "识别验收执行不全的情形。")
_add("validation_coverage", "约定验收项执行比例", "比例", _VERIFIED + "只用事前或批准计划，实际执行项数除以正的计划项数。",
     "辨别因未检而缺少通过证据的情形。")
_add("critical_criteria_planned", "计划关键验收项数", "次", _VERIFIED + "只取事前或批准计划明确列出的关键项数。",
     "关键项不与普通项相互抵消。")
_add("critical_criteria_passed", "已通过关键验收项数", "次", _VERIFIED + "只取事前或批准计划明确记录的关键通过项数。",
     "实际通过与未记录分开。")
_add("critical_pass_share", "约定关键验收项通过率", "比例", _VERIFIED + "事前或批准计划的关键通过项数除以正的关键计划项数。",
     "识别总检查通过率高但关键条件仍未达标的情形。")
_HISTORY = {
    "approvedChanges": ("approved_changes", "已批准变更次数", "区分要求变化与原范围内返工。"),
    "reopenedCount": ("history_reopened_count", "要求历史中的重开次数", "同一目标可能多次重开，不能与随访窗口重开数相加。"),
    "acceptanceEvents": ("acceptance_events", "历次验收事件", "避免将多次验收计成多个独立目标。"),
    "originalAcceptedHistorically": ("original_accepted", "原要求曾通过验收", "历史上通过并不保证现在仍满足。"),
    "originalVerifiedNow": ("original_verified", "原要求当前核验通过", "观察修订后原要求是否仍被满足。"),
    "activeReopen": ("active_reopen", "仍在重开处理", "区分已闭合的返工与尚在处理的目标。"),
}
for _key, (_name, _label, _use) in _HISTORY.items():
    _add(_name, _label, "次" if _key in ("approvedChanges", "reopenedCount", "acceptanceEvents") else "布尔",
         "仅取有来源且覆盖完整的要求历史 " + _key + "，局部历史不补全。", _use)

_add("followup_window", "交付后随访窗口", "分档", "明确记录的 7 天或 30 天计划窗口，可包含未随访任务。",
     "分开比较相同观察期限。", ("d7", "d30"))
_add("followup_status", "交付后随访状态", "分档", "按原记录保留完整、观察提前截止或未随访，须与已观察天数一致。",
     "未满窗口不计入完整随访比例。", ("complete", "right_censored", "not_observed"))
_add("followup_coverage", "随访天数覆盖比例", "比例", "有明确随访计划时，已观察天数除以窗口天数。未开始随访时为零。",
     "区分观察时长和缺陷计数，不能从时长推断使用次数。")
for _name, _label in (("reopened_count", "重开"), ("delayed_defect_count", "延迟缺陷")):
    _add(_name, "完整随访" + _label + "次数", "次", "仅取来源明确、覆盖完整且满 7 天或 30 天随访中登记的" + _label + "数。",
         "须按随访窗口分组，未记录不能充当零。")
    _add("partial_" + _name, "提前截止随访已见" + _label + "次数", "次",
         "仅取来源明确、观察已开始但未达到计划期限时记录的" + _label + "数。",
         "保留截至观察日的已知事件，不能参与完整窗口比率。")

_DELIVERY = {
    "firstDeliveryMs": ("first_delivery_ms", "首次交付用时", "毫秒", None,
                        "从目标启动到首次可验收交付的登记时长，不用首条消息时间代替。"),
    "firstAcceptance": ("first_acceptance", "首次交付的验收结果", "分档", ("accepted", "partial", "failed", "pending"),
                        "保留首次通过、部分通过、失败或待验，不能由最终结果倒推。"),
    "adoption": ("adoption", "交付物实际采用情况", "分档", ("as_is", "edited", "partial", "unused"),
                 "区分原样采用、修改后采用、部分采用和明确未用，沉默不计。"),
    "postDeliveryReworkMs": ("post_delivery_rework_ms", "交付后人工返工用时", "毫秒", None,
                             "仅计交付后实际登记的人工返工时间，可能与任务内返工重叠。"),
    "postDeliveryRepairCount": ("post_delivery_repair_count", "交付后修复次数", "次", None,
                                "与验收前修订分开，不能按修复次数倒推缺陷数。"),
    "postDeliveryRollbackCount": ("post_delivery_rollback_count", "交付后撤回或回滚次数", "次", None,
                                  "观察已交付成果后续撤回，与任务内回滚分开。"),
    "postDeliveryHandoff": ("post_delivery_handoff", "交付后接手方式", "分档", ("human", "agent", "mixed", "none"),
                            "区分人工、代理、共同接手和明确无接手。"),
}
_add("delivery_source", "交付信息来源", "分档", _VERIFIED + "至少有一项明确交付记录才保留来源。",
     "分开分析不同来源的声明，来源代码本身不能证明真伪。", _DIRECT)
for _key, (_name, _label, _unit, _domain, _use) in _DELIVERY.items():
    _add(_name, _label, _unit, _VERIFIED + "仅读取 delivery." + _key + " 的明确值。", _use, _domain)


def _require(valid):
    if not valid:
        raise ValueError("交付或随访证据不一致")


def _choice(value, domain):
    if value is None or value == "unknown":
        return None
    _require(type(value) is str and value in domain)
    return value


def _within(child, parent):
    _require(child is None or parent is None or child <= parent)


def _consistent(a, b):
    _require(a is None or b is None or a == b)


def _meta(block):
    _require(type(block) is dict)
    meta = block.get("meta")
    if meta is None:
        return None, None, None
    _require(type(meta) is dict)
    source = _choice(meta.get("source"), _DIRECT + ("local_model", "local_rule"))
    coverage = _choice(meta.get("coverage"), ("complete", "partial"))
    timing = _choice(meta.get("timing"), _POST + ("before_execution", "approved_change", "during_execution"))
    return source, coverage, timing


def supports_review(raw):
    """An older verified record can stand alone. Explicit evidence takes priority."""
    progress = raw.get("progress")
    if progress is not None and (not isinstance(progress, dict) or progress.get("phase") != "ended"):
        return False
    obs = raw.get("observations")
    block = obs.get("validation") if isinstance(obs, dict) else None
    if block is None:
        return True
    source, coverage, timing = _meta(block)
    if source not in _DIRECT or coverage != "complete" or timing not in _POST:
        return False
    method = {"tests": "separate_tool", "benchmark": "separate_tool", "review": "separate_human"}
    if block.get("independence") != method.get(raw.get("evaluation")):
        return False
    if (raw.get("evaluation"), raw.get("acceptance")) in (("review", "automatic"), ("tests", "human")):
        return False
    planned, done, passed = (block.get(k) for k in ("criteriaPlanned", "criteriaExecuted", "criteriaPassed"))
    if (type(done) is not int or not done or done != planned or type(passed) is not int
            or not 0 <= passed <= done or (passed == done) != (raw.get("status") == "success")):
        return False
    return all(raw.get(k) is None or raw[k] == n for k, n in (
        ("acceptanceTotal", done), ("acceptancePassed", passed),
        ("checks_total", done), ("checks_passed", passed)))


def _task(raw, result):
    attempts = _count(raw.get("attempts"), 1000)
    _require(attempts != 0)
    result.update(after_attempts=attempts, after_rework_count=_count(raw.get("reworkCount"), 1000),
                  after_revision_count=_count(raw.get("revisionCount"), 1000),
                  after_acceptance=_choice(raw.get("acceptance"), ("automatic", "human", "both")))
    total, passed = _count(raw.get("acceptanceTotal"), 100), _count(raw.get("acceptancePassed"), 100)
    _require(total != 0)
    _within(passed, total)
    result.update(after_acceptance_total=total, after_acceptance_passed=passed)
    if raw.get("status") in ("success", "accepted"):
        _consistent(passed, total)
    events = raw.get("events")
    if events is not None:
        _require(type(events) is list and len(events) <= len(_EVENTS))
        counts = {}
        for event in events:
            _require(type(event) is dict)
            key = event.get("kind")
            _require(type(key) is str and key in _EVENTS and key not in counts)
            counts[key] = _count(event.get("count"), 10000)
            _require(counts[key])
        result.update(after_manual_takeover_count=counts.get("manual_takeover", 0),
                      after_rollback_count=counts.get("rollback", 0))


def _validation(raw, block, result):
    source, coverage, timing = _meta(block)
    if source not in _DIRECT or coverage != "complete" or timing not in _POST:
        return
    planned, done, passed, critical, met = (
        _count(block.get(k), 100) for k in ("criteriaPlanned", "criteriaExecuted", "criteriaPassed",
                                           "criticalCriteriaPlanned", "criticalCriteriaPassed"))
    _consistent(planned, raw.get("acceptanceTotal"))
    _consistent(passed, raw.get("acceptancePassed"))
    _within(done, raw.get("acceptanceTotal"))
    _within(raw.get("acceptancePassed"), done)
    _within(critical, raw.get("acceptanceTotal"))
    _within(met, raw.get("acceptancePassed"))
    for child, parent in ((done, planned), (passed, done), (passed, planned), (critical, planned),
                          (met, critical), (met, passed), (met, done), (met, planned)):
        _within(child, parent)
    if None not in (planned, passed, critical, met):
        _require(critical - met <= planned - passed)
    plan = _choice(block.get("planBasis"), _PLAN)
    independence = _choice(block.get("independence"), _INDEPENDENCE)
    result.update(after_validation_plan=plan, after_criteria_executed=done,
                  after_validation_independence=independence if done != 0 else None)
    if plan in ("before_execution", "approved_change"):
        result.update(after_critical_criteria_planned=critical, after_critical_criteria_passed=met,
                      after_validation_coverage=done / planned if planned and done is not None else None,
                      after_critical_pass_share=met / critical if critical and met is not None else None)


def _history(raw, block, result):
    source, coverage, timing = _meta(block)
    if source is None or coverage != "complete" or timing in (None, "before_execution"):
        return
    for key, (name, _, _) in _HISTORY.items():
        value = block.get(key)
        if FIELDS["after_" + name][1] == "布尔":
            _require(value is None or type(value) is bool)
        else:
            _count(value, 10000)
        result["after_" + name] = value
    required, passed = (_count(block.get(key), 10000) for key in ("currentRequired", "currentPassed"))
    _within(passed, required)
    _consistent(required, raw.get("acceptanceTotal"))
    _consistent(passed, raw.get("acceptancePassed"))
    if result["after_active_reopen"]:
        _require(block.get("phase") != "ended" and result["after_history_reopened_count"])
    if result["after_original_accepted"]:
        _require(result["after_acceptance_events"])


def _followup(block, result):
    source, coverage, timing = _meta(block)
    window = _count(block.get("windowDays"), 30)
    days = _count(block.get("observedDays"), 30)
    status = _choice(block.get("status"), FIELDS["after_followup_status"][4])
    _require(window in (7, 30) and days is not None and status is not None)
    reopened, defects = (_count(block.get(k), 10**7) for k in ("reopenedCount", "delayedDefectCount"))
    if status == "not_observed":
        _require(days == 0 and reopened is None and defects is None)
    else:
        _require(source is not None and coverage is not None and (timing is None or timing in _POST))
        # 计划或窗口信息可单独记录。没有交付后直接证据时不输出缺陷和重开计数。
        direct = source in _DIRECT and timing in _POST
        if status == "complete":
            _require(days == window and coverage == "complete")
            if direct:
                result.update(after_reopened_count=reopened, after_delayed_defect_count=defects)
        else:
            _require(0 < days < window)
            if direct:
                result.update(after_partial_reopened_count=reopened, after_partial_delayed_defect_count=defects)
    result.update(after_followup_window="d" + str(window), after_followup_status=status,
                  after_followup_coverage=days / window)


def _delivery(block, row, result):
    source, coverage, timing = _meta(block)
    if source not in _DIRECT or coverage != "complete" or timing not in _POST:
        return
    for key, (name, _, unit, domain, _) in _DELIVERY.items():
        value = block.get(key)
        if domain:
            value = _choice(value, domain)
        else:
            value = _count(value, 10**12 if unit == "毫秒" else 10**7)
        if value is not None:
            result["after_delivery_source"] = source
            result["after_" + name] = value
    _within(result["after_first_delivery_ms"], row.get("wall_ms"))


def extract(raw, row):
    """读取标准任务中已有的结构化信息。原 600 列没有上述证据时，一律留空。"""
    from .native import Signals
    result = dict.fromkeys(FIELDS)
    if raw is None:
        return result
    _require(type(raw) is dict)
    native = raw.get("_codex")
    if isinstance(native, Signals):
        result.update((key, native.values.get(key)) for key in _ADJACENT)
    _task(raw, result)
    observations = raw.get("observations")
    if observations is not None:
        _require(type(observations) is dict)
        if observations.get("validation") is not None:
            _validation(raw, observations["validation"], result)
        if observations.get("history") is not None:
            _history(raw, observations["history"], result)
        if observations.get("followup") is not None:
            _followup(observations["followup"], result)
    if raw.get("delivery") is not None:
        _delivery(raw["delivery"], row, result)
    return result
