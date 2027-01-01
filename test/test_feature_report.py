import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "src"))
from modelcost_stats import extract_task, feature_dictionary


class FeatureReportTest(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.folder = Path(temp.name)
        self.out = self.folder / "summary.json"
        self.features = self.folder / "features.jsonl"
        self.schema = self.folder / "dictionary.json"
        self.schema.write_text(json.dumps(feature_dictionary()), encoding="utf-8")

    def run_report(self, rows, path=None, success=True):
        self.features.write_text("".join(json.dumps(r) + "\n" for r in rows), encoding="utf-8")
        proc = subprocess.run(
            [sys.executable, "-X", "utf8", "-B", str(ROOT / "scripts" / "feature-report.py"),
             str(path or self.folder), "--out", str(self.out)],
            capture_output=True, encoding="utf-8",
        )
        self.assertNotIn("PrivateName", proc.stdout + proc.stderr)
        self.assertNotIn(str(self.folder), proc.stdout + proc.stderr)
        if success:
            self.assertEqual(proc.returncode, 0, proc.stderr)
            payload = self.out.read_text(encoding="utf-8")
            self.assertNotIn("PrivateName", payload)
            return json.loads(payload)
        self.assertNotEqual(proc.returncode, 0)

    def test_full_schema_and_denominators(self):
        row = extract_task({"calls": [
            {"model": "gpt-6-luna", "input_tokens": 12, "cache_read_tokens": 3,
             "cache_write_tokens": 0, "output_tokens": 6, "cost_usd": 0,
             "status": "failed", "retry": False}],
            "checks_passed": 0, "checks_total": 3, "verified": True,
            "evaluation": "tests", "status": "failed"})
        row["model_label"] = "PrivateName"
        unknown = extract_task({"calls": [{"model": "unknown"}], "status": "success"})
        report = self.run_report([row, unknown, extract_task({})], self.features)
        f = report["fields"]
        self.assertEqual((len(f), report["at_request"]), (600, 207))
        self.assertEqual(set(f), set(feature_dictionary()["fields"]))
        self.assertEqual(sum(x["tasks"] for x in report["category_difficulty"]), 3)
        self.assertEqual(f["task_cost_usd"]["by_basis"]["billed"]["zero"], 1)
        self.assertEqual(f["task_cost_usd"]["missing"], 2)
        self.assertEqual(f["total_tokens"]["by_basis"]["observed"]["sum"], 18)
        self.assertIn("standard", f["std_api_usd"]["by_basis"])
        self.assertEqual(report["ratios"]["call_failures"]["denominator"], 1)
        self.assertEqual(report["ratios"]["checks_passed"]["rate"], 0)
        self.assertEqual(report["acceptance"], {"tests": {"tasks": 1, "passed": 0, "rate": 0}})
        self.assertFalse(report["rankings"])
        self.assertEqual(f["verified_success"]["false_count"], 1)
        self.assertEqual(f["verified_success"]["missing"], 2)

    def test_separate_estimates_and_bills(self):
        row = extract_task({"calls": [{"model": "x", "cost_usd": 0.5}], "cost_usd": 2})
        row.update(estimated_calls=1, billed_calls=0)
        est = dict(row, bill_source="estimated", task_cost_usd=0.5)
        result = self.run_report([row, est])
        costs = result["fields"]["task_cost_usd"]["by_basis"]
        self.assertEqual(costs["estimated"]["sum"], 0.5)
        self.assertEqual(costs["billed"]["sum"], 2)
        self.assertEqual(set(result["fields"]["model_cost_usd"]["by_basis"]), {"estimated"})
        self.assertEqual(result["acceptance"], {})

    def test_ranking_by_evaluation(self):
        rows = [extract_task({"category": category, "difficulty": "medium",
                              "evaluation": "review", "verified": True, "status": status})
                for category, status in [("data", "failed"), ("coding", "success")] for _ in range(3)]
        rows.append(extract_task({"evaluation": "user", "verified": True, "status": "success"}))
        result = self.run_report(rows)
        self.assertEqual(result["acceptance"]["review"]["tasks"], 6)
        self.assertEqual([x["category"] for x in result["rankings"]["acceptance.review"]],
                         ["coding", "data"])

    def test_reject_foreign_inputs_and_errors_without_echo(self):
        row = extract_task({})
        for bad in ({"messages": ["PrivateName"]}, dict(row, category="PrivateName"),
                    dict(row, difficulty=True), dict(row, calls=float("inf")),
                    dict(row, verified_success=True), dict(row, hidden="PrivateName")):
            self.run_report([row, bad], success=False)
            self.assertFalse(self.out.exists())
        self.run_report([], success=False)
        self.run_report([row], self.folder / "PrivateName.jsonl", success=False)
        self.schema.write_text("{}", encoding="utf-8")
        self.run_report([row], success=False)
        self.assertFalse(self.out.exists())

    def test_reject_impossible_tokens(self):
        row = extract_task({"calls": [{"input_tokens": 11, "output_tokens": 4, "model": "x"}]})
        for patch in ({"input_tokens": -1}, {"total_tokens": 15.5}, {"output_tokens": 0},
                      {"reasoning_tokens": 5}, {"cache_read_tokens": 12}, {"uncached_input_tokens": 4}):
            self.run_report([dict(row, **patch)], success=False)
            self.assertFalse(self.out.exists())

    def test_no_overwrite(self):
        self.out.write_text("keep", encoding="utf-8")
        self.run_report([extract_task({})], success=False)
        self.assertEqual(self.out.read_text(encoding="utf-8"), "keep")


if __name__ == "__main__":
    unittest.main()
