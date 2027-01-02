import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';

const setup = String.raw`
import sys, re
sys.path.insert(0, "src")
from modelcost_stats.outcome_story import outcome_sections, outcome_story

def story(**row):
    text = outcome_story(row)
    assert text == "".join(outcome_sections(row))
    assert len(text) <= 150
    assert not text or re.fullmatch(r"[\u4e00-\u9fff，。、]+。", text)
    return text
`;

function check(body) {
  const result = spawnSync(process.platform === 'win32' ? 'python' : 'python3',
    ['-I', '-B', '-S', '-X', 'utf8', '-'], {
      cwd: join(import.meta.dirname, '..'), input: setup + body,
      windowsHide: true, encoding: 'utf8', timeout: 30000,
    });
  assert.equal(result.status, 0, result.stderr || String(result.error));
  assert.equal(result.stdout, '');
}

test('the local research row yields a readable outcome without IDs, amounts or detailed times', () => {
  check(String.raw`
from modelcost_stats.research import extract_research_task
from modelcost_stats.narrative import describe
meta = dict(coverage="complete", timing="after_execution", source="human_report")
raw = dict(task_id="NeverRevealMe", messages=[{"role":"user","content":"请翻译资料 NeverRevealMe"}],
           calls=[dict(model="NeverRevealMe", cost_usd=3, retry=False, status="success")],
           cost_usd=12.817729, status="success", evaluation="tests", verified=True,
           acceptanceTotal=3, acceptancePassed=3, checks_total=3, checks_passed=3, attempts=4,
           delivery=dict(meta=meta, firstAcceptance="failed", adoption="edited",
                         postDeliveryHandoff="human", postDeliveryReworkMs=927811, postDeliveryRepairCount=14),
           observations=dict(validation=dict(meta=meta, independence="separate_tool", criteriaPlanned=3,
                                              criteriaExecuted=3, criteriaPassed=3, planBasis="before_execution"),
                             followup=dict(meta=dict(meta,timing="followup"), windowDays=7, observedDays=7,
                                           status="complete", reopenedCount=1, delayedDefectCount=3)))
row = extract_research_task(raw)
text = story(**row)
assert 70 <= len(text) <= 150
assert all(s in text for s in ("同一目标", "首次交付未通过", "最终通过了独立测试", "修改后采用",
                               "人工接手", "人工返工", "重开", "缺陷", "账单"))
assert "NeverRevealMe" not in describe(row) and text in describe(row)
raw["cost_usd"] = 65.012343
raw["attempts"] = 12
raw["delivery"]["postDeliveryReworkMs"] = 12
raw["delivery"]["postDeliveryRepairCount"] = 98
assert text == story(**extract_research_task(raw))
`);
});

test('a reply, a self-check, a cancelled task and an independent result remain distinguishable', () => {
  check(String.raw`
assert story() == "" and outcome_story(None) == ""
assert story(turns_completed=100, final_messages=18, dialogue_followups=0) == ""
assert story(after_final_n=8, after_correction_replied_n=2, after_feedback_n=0) == ""
assert "中途停止" in story(after_correction_aborted_n=1)
assert "尚未结束" in story(after_correction_open_n=1)
review = dict(evaluation="review", independent_review=True, verified_success=True, outcome="success")
assert "通过了独立人工复核" in story(**review)
text = story(**review, after_validation_independence="self_check", after_adoption="unused")
assert "自查" in text and "未被采用" in text and "独立" not in text
assert "独立" not in story(**review, after_validation_independence="mixed")
assert "通过了独立" not in story(**review, after_acceptance_total=8, after_criteria_executed=2)
assert "同一目标" not in story(after_attempts=1, retry_calls=2, calls=5, coverage_retry=1, usage_gap_reported=False)
assert "任务已重开" in story(**review, after_active_reopen=True)
assert "通过了独立" not in story(**review, after_active_reopen=True)
assert "未通过独立测试" in story(outcome="failed", verified_success=False, independent_review=True, evaluation="tests")
assert "未形成有效评定" in story(outcome="failed", value_goal_assessment="retry_unrated")
assert "失败" not in story(outcome="abandoned")
assert "部分采用" in story(after_adoption="partial")
assert "人工接管" in story(after_manual_takeover_count=2)
assert "返工" not in story(after_revision_count=2)
assert "尚待验收" in story(after_first_acceptance="pending")
assert "尚未执行" in story(after_criteria_executed=0)
assert "只执行了一部分" in story(after_validation_coverage=.25)
assert "关键验收项尚未全部通过" in story(after_critical_criteria_planned=2,
                                      after_critical_criteria_passed=1)
assert "检查记录不一致" in story(**review, after_critical_criteria_planned=2,
                               after_critical_criteria_passed=1)
assert "检查记录不一致" in story(**review, checks_total=3, checks_passed=1)
assert story(checks_total=3, checks_passed=1) == "登记的检查中有未通过项。"
assert story(checks_total=3, checks_passed=3) == "登记的检查项均已通过。"
assert "评定来自用户" in story(outcome="partial", evaluation="user")
assert "通过了独立人工复核" in story(**review, after_adoption="unused")
assert "未被采用" in story(**review, after_adoption="unused")
assert "返工" not in story(after_correction_replied_n=3, after_correction_only_n=3)
assert "通过" not in story(after_validation_coverage=1, after_criteria_executed=2)
assert "任务重开" in story(after_history_reopened_count=1, after_followup_status="complete",
                         after_followup_window="d30", after_reopened_count=0)
`);
});

test('费用、重试和标准积分单列投入，原接口仍按相同顺序拼接两段', () => {
  check(String.raw`
assert outcome_sections(None) == ("", "")
bill = dict(task_cost_usd=18, bill_source="estimated", after_final_n=1)
assert outcome_sections(bill) == ("", "估算费用处于较高档。")
cost = dict(std_coverage=1, usage_gap_reported=False, std_credits=25,
            calls=2, retry_calls=1, coverage_retry=1)
assert outcome_sections(cost) == ("", "模型调用出现过重试，主线程标准积分用量处于较高档。")
raw = dict(messages=[dict(role="assistant", content="已生成报告。测试未通过。")])
result, investment = outcome_sections(bill, raw)
assert result == "答复列出了报告。助手报告有测试未通过。"
assert investment == "估算费用处于较高档。"
assert result + investment == outcome_story(bill, raw=raw)
assert outcome_sections(dict(after_adoption="unused")) == ("成果未被采用。", "")
assert "未经核验" in story(pattern_verify_final_n=2, pattern_verify_unchecked=1)
assert "已通过" not in story(pattern_verify_final_n=2, pattern_verify_report=2)
assert story(pattern_next_new_goal=1, pattern_verify_final_n=1, pattern_verify_report=1) == ""
`);
});

test('observed follow-up events never turn a censored or missing window into a clean report', () => {
  check(String.raw`
full = dict(after_followup_status="complete", after_followup_window="d30")
early = dict(after_followup_status="right_censored", after_followup_window="d7")
assert story(**full) == ""
assert "未记录到任务重开或延迟缺陷" in story(**full, after_reopened_count=0, after_delayed_defect_count=0)
assert "缺陷" not in story(**full, after_reopened_count=0)
assert story(after_followup_status="not_observed", after_reopened_count=0) == ""
assert "提前结束" in story(**early, after_reopened_count=0, after_delayed_defect_count=0)
assert "未记录" not in story(**early, after_partial_reopened_count=0, after_partial_delayed_defect_count=0)
assert "缺陷" in story(**early, after_partial_delayed_defect_count=2)
assert "重开" in story(**early, after_partial_reopened_count=1)
`);
});

test('closed evidence bins reject arbitrary text, malformed containers and numeric markers', () => {
  check(String.raw`
from modelcost_stats.research import research_dictionary
for value in ("NeverRevealMe", "张三的私有模型和路径", "full_retry_accepted_gt5_extra", ["accepted"],
              {"status":"success"}, True, False, None, -1, float("inf"), float("nan")):
    row = dict.fromkeys(research_dictionary()["fields"], value)
    if value is True:
        # True is a valid and explicit declaration only in this boolean field.
        row["after_active_reopen"] = None
    assert story(**row) == ""
assert story(task_cost_usd=False, bill_source="billed") == ""
assert story(task_cost_usd=15, bill_source="estimated") != story(task_cost_usd=15, bill_source="billed")
credit_summary = story(std_coverage=1, usage_gap_reported=False, std_credits=300)
assert "标准积分用量" in credit_summary and "实际支出" not in credit_summary
assert story(std_coverage=1, usage_gap_reported=True, std_credits=300) == ""
assert "仅计模型费用" in story(value_goal_cny="model_retry_other_le5")
assert "完整执行费用" in story(value_goal_eur="full_once_accepted_gt5")
assert story(value_goal_usd="model_once_other_gt5", value_goal_cny="full_retry_other_le5") == ""
assert "重试" in story(retry_calls=5, calls=10, coverage_retry=1, usage_gap_reported=False)
assert story(retry_calls=5, calls=10, coverage_retry=.5, usage_gap_reported=False) == ""
long = story(outcome="failed", after_attempts=3, after_first_acceptance="partial",
             after_validation_independence="separate_human", after_adoption="edited",
             after_post_delivery_handoff="mixed", after_post_delivery_repair_count=3,
             after_post_delivery_rework_ms=200, after_post_delivery_rollback_count=1,
             after_followup_status="right_censored", after_followup_window="d7",
             after_partial_reopened_count=1, after_partial_delayed_defect_count=2,
             retry_calls=4, calls=7, coverage_retry=1, usage_gap_reported=False,
             value_failed_retry_billed_share=.4, value_goal_assessment="retry_unrated",
             std_coverage=1, std_credits=25)
assert "首次交付" in long and "标准积分" in long and long.endswith("。")
`);
});
