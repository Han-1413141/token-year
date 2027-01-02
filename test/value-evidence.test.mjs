import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { createResearch } from '../public/research-aggregate.js';
import { ResearchSchema } from '../public/research-schema.js';

const setup = String.raw`
import sys
sys.path.insert(0, "src")
from collections import Counter
from modelcost_stats import extract_task, feature_dictionary
from modelcost_stats.value_evidence import FIELDS, extract

def value(raw):
    result = extract(raw, extract_task(raw))
    assert result.keys() == FIELDS.keys()
    for key, result_value in result.items():
        if result_value is None:
            continue
        *_, domain = FIELDS[key]
        if domain:
            assert result_value in domain
        else:
            assert 0 <= result_value <= 1
    return result

def call(cost, retry, status):
    return dict(model="gpt-6.2-sol", input_tokens=100, output_tokens=10,
                cache_read_tokens=0, cost_usd=cost, retry=retry, status=status)

def task():
    return dict(status="success", verified=True, evaluation="tests", cost_usd=5,
                messages=[dict(role="user", content="请核算这笔费用"),
                          dict(role="user", content="算错了，请重算。")],
                calls=[call("1", False, "failed"), call(2, True, "cancelled"),
                       call(3, True, "completed"), call(4, False, "success")],
                tools=[dict(kind="code", status="failed")])
`;

function check(body, readRows = false) {
  const result = spawnSync(process.platform === 'win32' ? 'python' : 'python3',
    ['-I', '-B', '-S', '-X', 'utf8', '-'], {
      cwd: join(import.meta.dirname, '..'), input: setup + body,
      encoding: 'utf8', windowsHide: true, timeout: 30000,
    });
  assert.equal(result.status, 0, result.stderr || String(result.error));
  if (readRows) return JSON.parse(result.stdout);
  assert.equal(result.stdout, '');
}

test('closed bins retain which tasks retried and passed when the marginal counts are identical', () => {
  check(`
assert not FIELDS.keys() & feature_dictionary()["fields"].keys()
for label, unit, rule, use, domain in FIELDS.values():
    assert label and rule and use
    if unit == "分档":
        assert 0 < len(domain) <= 24 and len(set(domain)) == len(domain)
        assert all(s.isascii() and s.replace("_", "").isalnum() for s in domain)
    else:
        assert unit == "比例" and domain is None
assert not any(x is not None for x in extract(None, {}).values())

def cohort(reverse):
    rows = []
    for i in range(20):
        retry = i < 10
        raw = dict(status="success" if retry != reverse else "failed", verified=True, evaluation="review",
                   calls=[call(1, False, "success"), call(10 if retry else 1, retry, "success")])
        row = extract_task(raw)
        rows.append({**row, **extract(raw, row)})
    return {key: Counter(r[key] for r in rows) for key in
            ("retry_calls", "verified_success", "task_cost_usd", "value_retry_review", "value_billed_review")}

a, b = cohort(False), cohort(True)
for key in ("retry_calls", "verified_success", "task_cost_usd"):
    assert a[key] == b[key]
assert a["value_retry_review"] == {"retry_pass": 10, "plain_nonpass": 10}
assert b["value_retry_review"] == {"retry_nonpass": 10, "plain_pass": 10}
assert a["value_billed_review"] != b["value_billed_review"]
`);
});

test('call bills are de-duplicated, distinct from the task invoice and from reference credits', () => {
  check(`
raw = task()
result = value(raw)
assert result["value_billed_review"] == "le5_pass"
assert result["value_standard_review"] == "le1_pass"
assert result["value_correction_billed"] == "correction_le5"
assert result["value_correction_standard"] == "correction_le1"
assert result["value_correction_review"] == "correction_pass"
assert result["value_retry_billed"] == "retry_le5"
assert result["value_tool_failure_standard"] == "failure_le1"
assert result["value_tool_failure_review"] == "failure_pass"
assert result["value_failed_retry_billed_share"] == .2
assert result["value_failure_or_retry_billed_share"] == .6
assert result["value_after_retry_billed_share"] == .7
legacy = extract(None, extract_task(raw))
assert legacy["value_billed_review"] == "le5_pass"
assert legacy["value_retry_review"] == "retry_pass"
assert all(v is None for k, v in legacy.items() if k.endswith("_share"))
assert value(dict(raw, cost_usd=0))["value_billed_review"] == "zero_pass"
assert value(dict(raw, cost_usd=1))["value_billed_review"] == "le1_pass"
assert value(dict(raw, cost_usd=5.000000001))["value_billed_review"] == "gt5_pass"
assert value(dict(raw, calls=[call(0, True, "failed")]))["value_failed_retry_billed_share"] is None
assert value(dict(raw, calls=[call(1, True, "failed")]))["value_after_retry_billed_share"] == 0
assert value(dict(raw, calls=[call(1, False, "failed")]))["value_after_retry_billed_share"] is None
assert extract(None, dict(extract_task(raw), bill_source="estimated"))["value_billed_review"] is None
`);
});

test('unknown, interrupted and incompletely observed evidence never becomes a verified failure or a zero', () => {
  check(`
raw = task()
for override in [dict(evaluation="user"), dict(status="abandoned"), dict(verified=False),
                 dict(status="failed", progress={"reason":"environment"}),
                 dict(status="partial", progress={"phase":"awaiting_acceptance"}),
                 dict(status="partial", observations={"history":{"reason":"requirement_changed"}})]:
    result = value(dict(raw, **override))
    assert all(v is None for key, v in result.items() if key.endswith("_review"))
assert value(dict(raw, status="partial"))["value_billed_review"] == "le5_nonpass"
assert value(dict(raw, messages=[]))["value_correction_billed"] is None
assert value(dict(raw, messages=raw["messages"][:1]))["value_correction_review"] is None
assert value(dict(raw, tools=[]))["value_tool_failure_review"] is None
assert value(dict(raw, tools=[{"status":"unknown"}]))["value_tool_failure_review"] is None
gap = value(dict(raw, usage_incomplete=True))
assert gap["value_standard_review"] is None and gap["value_retry_billed"] is None
assert gap["value_billed_review"] == "le5_pass"
assert gap["value_failure_or_retry_billed_share"] is None
raw["calls"][0].pop("status")
assert value(raw)["value_failure_or_retry_billed_share"] is None
assert value(raw)["value_after_retry_billed_share"] == .7
raw["calls"][1].pop("cost_usd")
assert value(raw)["value_after_retry_billed_share"] is None
raw["calls"][2].pop("retry")
assert value(raw)["value_retry_review"] is None
`);
});

test('native workload pairs use the same closed turn and ignore overlapping successes and questionnaire replies', () => {
  check(`
from modelcost_stats.native import Turn, task as native_task
from datetime import datetime, timedelta
start = datetime.fromisoformat("2026-01-01T00:00:00Z")
def at(ms):
    return (start + timedelta(milliseconds=ms)).isoformat()
t = Turn(start, "", "root", state="completed", observed=True, duration=4000, end=start + timedelta(seconds=4))
t.messages = [dict(role="user", content="检查"), dict(role="user", content="算错了", _answer=True)]
t.counts["requests"] = 1
t.tools = [dict(status="failed", started_at=at(1000), duration_ms=500, kind="code"),
           dict(status="success", started_at=at(1300), duration_ms=500, kind="code")]
t.calls = [dict(model="gpt-6.2-sol", recorded_at=at(ms), input_tokens=100, cache_read_tokens=0, output_tokens=10)
           for ms in (100, 3000)]
result = value(native_task([t]))
assert result["value_tool_followup_load"] == "none_le50"
assert result["value_correction_standard"] is None
assert result["value_tool_failure_standard"] == "failure_le1"
t.messages[-1]["_answer"] = False
observed = extract_task(native_task([t]))
assert extract(None, observed)["value_correction_standard"] == "correction_le1"
assert extract(None, dict(observed, pattern_next_new_goal=1))["value_correction_standard"] is None
t.tools[1]["started_at"] = at(2000)
assert value(native_task([t]))["value_tool_followup_load"] == "all_le50"
t.calls[1]["output_tokens"] = 11
assert value(native_task([t]))["value_tool_followup_load"] == "all_gt50"
t.calls[1].pop("recorded_at")
assert value(native_task([t]))["value_tool_followup_load"] is None
`);
});

test('settled root attempts, declared outcomes, complete follow-up and mutually exclusive currency bins', () => {
  const [accepted, failed] = check(`
import json, runpy
from modelcost_stats.research import extend_features
settlement_row = runpy.run_path("src/prepare-stats.py")["settlement_row"]

def goal(currency="USD", minor=500, scope="total_execution", status="accepted", attempts=2, **patch):
    receipt = dict(currency=currency, netMinor=minor, costCoverage=scope, status=status, modelFamily="gpt",
                   synthetic=False, billing="api", allocation="direct")
    passed = 2 if status == "accepted" else 1
    meta = dict(coverage="complete", source="recorded_log", timing="after_execution", missingReason=None)
    validation = dict(meta=meta, criteriaPlanned=2, criteriaPassed=passed, criteriaExecuted=2,
                      criticalCriteriaPlanned=1, criticalCriteriaPassed=1, planBasis="before_execution",
                      independence="separate_tool")
    followup = dict(meta=dict(meta, timing="followup"), windowDays=7, observedDays=7,
                    status="complete", reopenedCount=0, delayedDefectCount=1)
    raw = dict(category="coding", mode="agent", status="success" if status == "accepted" else status,
               attempts=attempts, settlement=receipt, progress=dict(phase="ended", reason="none", basis="validator"),
               acceptance="automatic", acceptanceTotal=2, acceptancePassed=passed,
               checks_total=2, checks_passed=passed, observations=dict(validation=validation, followup=followup))
    if status != "abandoned":
        raw.update(verified=True, evaluation="tests")
    row = extend_features(raw, settlement_row(raw))
    return raw, {**row, **patch}

raw, row = goal()
result = extract(raw, row)
assert result == {key:row[key] for key in FIELDS}
assert row["task_cost_usd"] is None and row["calls"] is None
assert not ({"netMinor", "settlement", "currency"} & row.keys())
assert result["value_goal_usd"] == "full_retry_accepted_le5"
assert result["value_goal_cny"] is None and result["value_goal_eur"] is None
assert result["value_goal_assessment"] == "retry_independent_pass"
assert result["value_goal_followup"] == "d7_retry_defect"
assert result["value_billed_review"] is None and result["value_retry_review"] is None
assert extract(*goal("CNY", 0, "model_only", attempts=1))["value_goal_cny"] == "model_once_accepted_zero"
assert extract(*goal("EUR", 501))["value_goal_eur"] == "full_retry_accepted_gt5"
assert extract(*goal(after_followup_window="d30", after_reopened_count=1))["value_goal_followup"] == "d30_retry_both"
assert extract(*goal(after_followup_status="right_censored"))["value_goal_followup"] is None
assert extract(*goal(after_reopened_count=None))["value_goal_followup"] is None
assert extract(*goal(independent_review=False, verified_success=None))["value_goal_assessment"] == "retry_reported_pass"
assert not any(extract(*goal(after_active_reopen=True)).values())
assert extract(*goal(after_criteria_executed=1))["value_goal_assessment"] == "retry_reported_pass"
assert extract(*goal(after_acceptance="human"))["value_goal_assessment"] == "retry_reported_pass"
assert extract(*goal(status="abandoned"))["value_goal_assessment"] == "retry_unrated"
assert extract(*goal(status="failed"))["value_goal_assessment"] == "retry_independent_nonpass"
raw, row = goal(status="partial")
raw.pop("progress")
assert extract(raw, row)["value_goal_assessment"] is None
raw["progress"] = {"phase":"ended","reason":"environment"}
result = extract(raw, row)
assert result["value_goal_assessment"] == "retry_unrated"
assert result["value_goal_usd"] == "full_retry_other_le5" and result["value_goal_followup"] is None
for field, bad in (("currency","secret"),("netMinor",True),("netMinor",-1),("netMinor",2**53),
                   ("synthetic",True),("costCoverage","unknown"),("status","accepted")):
    changed = dict(raw, settlement={**raw["settlement"], field:bad})
    assert all(x is None for x in extract(changed, row).values())
print(json.dumps([goal(minor=54123)[1], goal(status="failed", attempts=1)[1]]))
`, true);
  const stats = createResearch('settlement');
  for (let i = 0; i < 9; i++) stats.add(i < 6 ? accepted : failed);
  assert.throws(() => stats.finish(), /10/);
  stats.add(failed);
  const summary = stats.finish();
  assert.ok(ResearchSchema.valid(summary));
  assert.doesNotMatch(JSON.stringify(summary), /54123|netMinor/);
  const index = ResearchSchema.fields.findIndex(f => f.key === 'value_goal_usd');
  const { bins } = ResearchSchema.fields[index];
  const counts = summary.groups[0].columns[index];
  assert.equal(counts[bins.indexOf('full_retry_accepted_gt5')], 5);
  assert.equal(counts[bins.indexOf('full_once_other_le5')], 0);
});
