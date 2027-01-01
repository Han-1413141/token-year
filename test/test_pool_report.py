"""Optional integration tests using only synthetic pool-v1 packs."""
import hashlib
import importlib.util
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest
from datetime import date


SCRIPT = Path(__file__).resolve().parents[1] / "scripts" / "pool-report.py"
COHORT = "synthetic-private-round"
END = date(2026, 12, 31)


def row(model, difficulty, cost):
    return dict(cell=["coding", difficulty, "short", "text", "chat", "tests"],
                model=model, n=10, verified=10, passed=10, estimated=0,
                prompts=10, first=10, fix=0, criteria=0, verify=0, cost=cost,
                incomplete=False, times=[[2000, 10]], mixed=0)


@unittest.skipUnless(importlib.util.find_spec("opencost_stats"), "optional OpenCost engine missing")
class PoolReport(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.pool = Path(temp.name) / "private-path"
        self.pool.mkdir()
        self.output = self.pool.parent / "year.md"
        for i in range(5):
            rows = [row("Alpha", "high", 3_000_000_000), row("Zulu", "high", 1_000_000_000),
                    row("Alpha", "low", 2_000_000_000), row("Zulu", "low", 2_000_000_000)]
            if i == 0:
                rows += [row("Rare", "high", 0), row("Rare", "medium", 0)]
            self.pack(i, rows)

    def pack(self, i, rows):
        data = dict(schema="opencost-stats/pool-v1", end=END.isoformat(),
                    history_days=365, hourly=0, demo=False, person=f"{i:032x}", rows=rows,
                    cohort=hashlib.sha256(b"pool-v1\0" + COHORT.encode()).hexdigest())
        (self.pool / f"p{i}.json").write_text(json.dumps(data), encoding="utf-8")

    def run_cli(self, *extra, ok=True):
        proc = subprocess.run(
            [sys.executable, "-B", str(SCRIPT), "--pool", str(self.pool), "--end", END.isoformat(),
             "--model", "Alpha", "--model", "Zulu", "--model", "Rare", "--out", str(self.output), *extra],
            env=dict(os.environ, OPENCOST_POOL_COHORT=COHORT, PYTHONUTF8="1"),
            capture_output=True, encoding="utf-8", timeout=20)
        self.assertEqual(proc.returncode == 0, ok, proc.stderr)
        text = self.output.read_text(encoding="utf-8") if ok else proc.stderr
        for hidden in [COHORT, str(self.pool), "private-path", "0"*32, "Rare", "Traceback"]:
            self.assertNotIn(hidden, text + proc.stdout + proc.stderr)
        return text

    def test_recommendation_order_matches_engine_and_tie_has_no_winner(self):
        from opencost_stats.compare import compare
        from opencost_stats.metrics import Policy
        from opencost_stats.pool import load_packs

        # Expensive, unpaired Zulu data would flip a pooled dollar ranking.
        self.pack(5, [row("Zulu", "high", 300_000_000_000)])
        refs = load_packs(self.pool, end=END, history_days=365, cohort=COHORT, hourly=0,
                          allowed={"Alpha", "Zulu", "Rare"})
        high = [r for r in refs if r.cell[1] == "high"]
        oracle = compare(high[0].cell, high, 0, Policy(), private_pool=True)
        self.assertEqual(oracle["winner"], "Zulu")
        expected = sorted(oracle["candidates"], key=lambda c: c["usd_per_success"])
        text = self.run_cli()
        high_md, low_md = text.split("## coding · low")
        self.assertIn("推荐 `Zulu`", high_md)
        self.assertIn("共同使用者 5 人", high_md)
        models = [line.split("`")[1] for line in high_md.splitlines() if line.startswith("| `")]
        self.assertEqual(models, [c["model"] for c in expected])
        self.assertIn("| 0.1 |", high_md)
        self.assertIn("差异未确定", low_md)
        self.assertNotIn("推荐", low_md)
        self.assertNotIn("medium", text)

    def test_minimum_and_latency(self):
        text = self.run_cli("--min-users", "6")
        self.assertIn("证据不足", text)
        self.assertNotIn("Alpha", text)
        self.output.unlink()
        self.assertIn("没有达标方案", self.run_cli("--p90-limit-s", "1"))

    def test_rejection_and_exclusive_output(self):
        for args in [("--history-days", "364"), ("--model", "sk-private-test"), ("--bad", COHORT)]:
            self.run_cli(*args, ok=False)
            self.assertFalse(self.output.exists())
        self.output.write_text("保留", encoding="utf-8")
        self.run_cli(ok=False)
        self.assertEqual(self.output.read_text(encoding="utf-8"), "保留")
        self.output.unlink()
        (self.pool / "other.json").write_bytes((self.pool / "p0.json").read_bytes())
        self.run_cli(ok=False)
        self.assertFalse(self.output.exists())


if __name__ == "__main__":
    unittest.main()
