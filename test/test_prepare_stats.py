import json
import runpy
import tempfile
import unittest
from collections import Counter
from itertools import repeat
from pathlib import Path
from unittest.mock import patch


API = runpy.run_path(str(Path(__file__).resolve().parents[1] / "src/prepare-stats.py"))
STAMP = "2026-06-01T12:00:00Z"


class PrepareStatsTest(unittest.TestCase):
    def test_direct_import_past_one_million_rows_still_checks_duplicates(self):
        with tempfile.TemporaryDirectory() as temp:
            path = Path(temp) / "tasks.jsonl"
            task = {"started_at": STAMP, "task_id": "private", "calls": [{"model": "gpt-5.2"}]}
            with path.open("wb") as stream:
                for _ in range(100):
                    stream.write(b'{"taskKind":"x"}\n' * 10_000)
                stream.write((json.dumps(task) + "\n").encode() * 2)
            skipped = Counter()
            rows = list(API["imported"](path, "tasks", 2026, skipped, set()))
            self.assertEqual(skipped, {"uncertain": 1_000_000, "duplicate": 1})
            self.assertEqual(len(rows), 1)
            self.assertNotIn("private", json.dumps(rows))

    def test_scan_past_one_hundred_thousand_files_still_checks_subagents(self):
        with tempfile.TemporaryDirectory() as temp:
            home = Path(temp)
            folder = home / ".claude" / "projects"
            folder.mkdir(parents=True)
            path = folder / "root.jsonl"
            user = {"sessionId": "private", "type": "user", "timestamp": STAMP,
                    "message": {"content": "private task"}}
            path.write_text(json.dumps(user), encoding="utf-8")

            def candidates(directory, skipped):
                self.assertEqual(directory, folder)
                yield from repeat(folder / "agent-ignored.jsonl", 100_000)
                yield path

            skipped = Counter()
            sessions = API["sessions"]
            with patch.dict(sessions.__globals__, files=candidates):
                rows = list(sessions(home, home / ".codex", 2026, skipped))
            self.assertEqual(skipped, {"excluded": 100_000})
            self.assertEqual(len(rows), 1)
            self.assertNotIn("private", json.dumps(rows))

    def test_forwarded_prompts_keep_exact_ten_minute_window_out_of_order(self):
        sent = {}
        call = {"type": "function_call", "arguments": 'claude -p "private"'}
        for minute in [8, 4, 1, 7, 2] * 5:
            API["remember_dispatch"](call, f"2026-06-01T12:0{minute}:00Z", sent)
        self.assertEqual(len(sent), 1)
        self.assertEqual(len(next(iter(sent.values()))), 2)
        self.assertNotIn("private", repr(sent))
        for time, match in (("00:59", False), ("01:00", True), ("05:00", True),
                            ("18:00", True), ("18:01", False)):
            stamp = "2026-06-01T12:" + time + "Z"
            self.assertEqual(API["possible_dispatch"]("private", stamp, sent), match)
            self.assertFalse(API["possible_dispatch"]("different", stamp, sent))

    def test_single_session_and_line_guards_still_apply(self):
        with tempfile.TemporaryDirectory() as temp:
            path = Path(temp) / "session.jsonl"
            path.write_bytes(b"\n" * 100_001)
            with self.assertRaises(ValueError):
                list(API["lines"](path))
            path.write_bytes(b" " * (API["MAX_LINE"] + 1))
            with self.assertRaises(ValueError):
                list(API["imported"](path, "tasks", 2026, Counter(), set()))


if __name__ == "__main__":
    unittest.main()
