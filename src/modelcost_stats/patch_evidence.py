"""本机短暂读取有成功回执的代码变更。片段不是完整文件、验收结果或可上传的统计。"""
from __future__ import annotations

import re

MAX_SAMPLE_BYTES = 16 * 1024
MAX_BYTES = 128 * 1024
MAX_SAMPLES = 32
_MAX_CALLS = 512
_TOO_LARGE = object()
_LANGUAGES = {
    "py": "python", "pyi": "python", "pyw": "python",
    "ts": "typescript", "tsx": "typescript", "mts": "typescript", "cts": "typescript",
    "js": "javascript", "jsx": "javascript", "mjs": "javascript", "cjs": "javascript",
    "java": "java", "go": "go", "rs": "rust", "c": "c", "cpp": "cpp", "cc": "cpp",
    "cxx": "cpp", "hpp": "cpp", "hh": "cpp", "cs": "csharp", "php": "php", "rb": "ruby",
}
_BINARY = re.compile(r"[\x00-\x08\x0b-\x0c\x0e-\x1f\x7f\ud800-\udfff\ufffd]|^GIT binary patch$", re.M)


class ConfirmedEdits(list):
    """仅供进程内类型检查。普通任务 JSON 不能授予自身写入回执。"""

    limited = False

    def __repr__(self):
        return f"<ConfirmedEdits count={len(self)}>"


def _language(path):
    if isinstance(path, str) and 0 < len(path) <= 4096 and "." in path and not _BINARY.search(path):
        return _LANGUAGES.get(path.rsplit(".", 1)[1].lower())


def _parts(candidates):
    """整段保留或跳过，不能把被截断的函数当作完整函数。"""
    unique = {}
    size = 0
    limited = False
    for language, text in candidates:
        if text is _TOO_LARGE or (isinstance(text, str) and len(text) > MAX_SAMPLE_BYTES):
            limited = True
            continue
        if not language or not isinstance(text, str) or not text.strip() or _BINARY.search(text):
            continue
        text = text.replace("\r\n", "\n").replace("\r", "\n").rstrip("\n")
        key = language, text
        if key in unique:
            continue
        if len(unique) >= MAX_SAMPLES:
            limited = True
            break
        n = len(text.encode("utf-8"))
        if n > MAX_SAMPLE_BYTES or size + n > MAX_BYTES:
            limited = True
            continue
        unique[key] = None
        size += n
    return tuple(unique), size, limited


def _additions(diff):
    if not isinstance(diff, str):
        return
    if len(diff) > MAX_BYTES:
        yield _TOO_LARGE
        return
    if _BINARY.search(diff):
        return
    # Keep contiguous additions separate. Do not join functions across hunks,
    # copy context or consume a +++ filename as an added line.
    hunk, added = False, []
    for line in diff.splitlines():
        if hunk and line.startswith("+") and not line.startswith("+++ "):
            added.append(line[1:])
            continue
        if added:
            yield "\n".join(added)
            added = []
        if line.startswith("@@"):
            hunk = True
        elif line.startswith(("--- ", "+++ ", "diff ", "*** ")):
            hunk = False
    if added:
        yield "\n".join(added)


def _changes(changes):
    if not isinstance(changes, dict):
        return
    for path, change in changes.items():
        language = _language(path)
        if not language or not isinstance(change, dict):
            continue
        action = change.get("type")
        if action == "add" and isinstance(change.get("content"), str):
            yield language, change["content"]
        elif action in ("add", "update"):
            for text in _additions(change.get("unified_diff")):
                yield language, text


def _claude_parts(name, fields):
    if not isinstance(fields, dict) or not (language := _language(fields.get("file_path"))):
        return
    if name == "Write":
        yield language, fields.get("content")
    elif name in ("Edit", "MultiEdit"):
        edits = [fields] if name == "Edit" else fields.get("edits")
        if isinstance(edits, list):
            for edit in edits:
                if isinstance(edit, dict) and edit.get("new_string") != edit.get("old_string"):
                    yield language, edit.get("new_string")


def _id(value):
    return value if isinstance(value, str) and 0 < len(value) <= 512 and value.strip() else None


class PatchCollector:
    """每个合格主会话一个实例。外层完成会话检查后才可使用 finish 的结果。"""

    def __init__(self, source):
        if source not in ("codex", "claude"):
            raise ValueError("未知的变更记录来源")
        self.source = source
        self._thread = None
        self._calls = {}
        self._bytes = 0
        self._limited = False

    def _record(self, key, candidates=None, *, success=None):
        if key is None:
            if success is not True or candidates is None:
                return
            key = object()  # An inline successful FileChange needs no separate receipt.
        if key not in self._calls and len(self._calls) >= _MAX_CALLS:
            self._limited = True
            return
        previous = self._calls.get(key)
        if previous is None and key in self._calls:
            return  # An earlier error or ambiguous ID cannot be reversed by a replay.
        if success is False:
            if previous:
                self._bytes -= previous[1]
            self._calls[key] = None
            return
        if candidates is not None:
            parts, size, limited = _parts(candidates)
            self._limited |= limited
            if previous and parts != previous[0]:
                self._record(key, success=False)
                return
            if not previous:
                if not parts:
                    return
                if self._bytes + size > 2 * MAX_BYTES:
                    self._limited = True
                    return
                self._bytes += size
                previous = (parts, size, False)
        if previous:
            self._calls[key] = (previous[0], previous[1], previous[2] or success is True)

    def observe(self, row):
        if not isinstance(row, dict) or row.get("isMeta") or row.get("isCompactSummary") or row.get("isSidechain"):
            return
        if self.source == "codex":
            self._codex(row.get("type"), row.get("payload"))
        else:
            self._claude(row.get("type"), row.get("message"))

    def _codex(self, kind, data):
        if not isinstance(data, dict):
            return
        if kind == "session_meta":
            self._thread = _id(data.get("id"))
            return
        if kind != "event_msg" or (self._thread and data.get("thread_id") not in (None, self._thread)):
            return
        event = data.get("type")
        if event == "item_completed":
            item = data.get("item")
            if not isinstance(item, dict) or item.get("type") != "FileChange":
                return
            success = (item.get("status") == "completed" and item.get("success") is not False
                       and data.get("success") is not False and item.get("is_error") is not True)
            changes = _changes(item["changes"]) if item.get("changes") else None
            self._record(_id(item.get("id")), changes, success=success)
        elif event in ("patch_apply_begin", "patch_apply_end"):
            key = _id(data.get("call_id"))
            if event == "patch_apply_begin":
                self._record(key, _changes(data.get("changes")))
            else:
                success = (data.get("success") is True and data.get("status") not in ("failed", "error")
                           and data.get("is_error") is not True)
                changes = _changes(data["changes"]) if data.get("changes") else None
                self._record(key, changes, success=success)

    def _claude(self, kind, message):
        if not isinstance(message, dict) or message.get("role", kind) != kind or message.get("model") == "<synthetic>":
            return
        blocks = message.get("content")
        if not isinstance(blocks, list):
            return
        for block in blocks:
            if not isinstance(block, dict):
                continue
            if kind == "assistant" and block.get("type") == "tool_use":
                if block.get("name") in ("Write", "Edit", "MultiEdit"):
                    self._record(_id(block.get("id")), _claude_parts(block["name"], block.get("input")))
            elif kind == "user" and block.get("type") == "tool_result":
                key = _id(block.get("tool_use_id"))
                if key in self._calls:
                    success = (block.get("is_error") is False and block.get("success") is not False
                               and block.get("status") not in ("failed", "error"))
                    self._record(key, success=success)

    def finish(self):
        confirmed = (piece for entry in self._calls.values() if entry and entry[2] for piece in entry[0])
        pieces, _, limited = _parts(confirmed)
        result = ConfirmedEdits({"language": language, "text": text} for language, text in pieces)
        result.limited = self._limited or limited
        return result
