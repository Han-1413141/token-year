"""Local, in-memory adapters. Returned session data still contains sensitive text."""

from __future__ import annotations

import hashlib
import json
from collections.abc import Iterable, Iterator
from datetime import UTC, datetime
from decimal import Decimal

from .action_evidence import bare_receipt, call_action, command_action

_BAD_CALL = "Invalid call data"
_BAD_SESSION = "Invalid or oversized session data"
_COUNTS = ("input_tokens", "output_tokens", "cache_read_tokens",
           "cache_write_tokens", "reasoning_tokens")
_MAX_LINES = 100_000
_MAX_LINE = 8 * 1024 * 1024
_MAX_CHARS = 64 * 1024 * 1024
_MAX_ITEMS = 100_000


def _obj(value):
    if value is None:
        return {}
    if not isinstance(value, dict):
        raise ValueError(_BAD_CALL)
    return value


def _count(value):
    if type(value) is not int or value < 0:
        raise ValueError(_BAD_CALL)
    return value


def _identifier(value):
    if not isinstance(value, str) or not value.strip() or len(value) > 512:
        raise ValueError(_BAD_CALL)
    return value.strip()


def _add(base, *extras):
    if base is None:
        return None
    return _count(base) + sum(_count(v) for v in extras if v is not None)


def _usage(raw):
    if raw.get("usageMetadata") is not None:
        u = _obj(raw["usageMetadata"])
        thoughts = u.get("thoughtsTokenCount")
        return "google", (
            _add(u.get("promptTokenCount"), u.get("toolUsePromptTokenCount")),
            _add(u.get("candidatesTokenCount"), thoughts),
            u.get("cachedContentTokenCount"), None, thoughts,
        )

    u = _obj(raw.get("usage"))
    if "prompt_tokens" in u or "completion_tokens" in u:
        return "openai", (
            u.get("prompt_tokens"), u.get("completion_tokens"),
            _obj(u.get("prompt_tokens_details")).get("cached_tokens"), None,
            _obj(u.get("completion_tokens_details")).get("reasoning_tokens"),
        )

    if (raw.get("type") == "message" or raw.get("provider") == "anthropic"
            or "cache_read_input_tokens" in u or "cache_creation_input_tokens" in u):
        read = u.get("cache_read_input_tokens")
        write = u.get("cache_creation_input_tokens")
        return "anthropic", (
            _add(u.get("input_tokens"), read, write), u.get("output_tokens"),
            read, write, None,
        )

    provider = "openai" if (raw.get("object") == "response" or
                            "input_tokens_details" in u or "output_tokens_details" in u) else None
    return provider, (
        u.get("input_tokens"), u.get("output_tokens"),
        _obj(u.get("input_tokens_details")).get("cached_tokens", u.get("cached_input_tokens")),
        u.get("cache_write_tokens"),
        _obj(u.get("output_tokens_details")).get("reasoning_tokens", u.get("reasoning_output_tokens")),
    )


def _instant(value):
    instant = datetime.fromisoformat(value)
    if instant.tzinfo is None:
        raise ValueError(_BAD_CALL)
    return instant


def normalize_call(raw: dict) -> dict:
    """Keep only standard fields. Flat values override nested provider usage."""
    try:
        raw = _obj(raw)
        if not raw:
            raise ValueError(_BAD_CALL)
        provider, usage = _usage(raw)
        model = raw.get("model") or raw.get("modelVersion") or "unknown"
        call = {"model": _identifier(model)}
        if raw.get("started_at") is not None:
            _instant(raw["started_at"])
            call["started_at"] = raw["started_at"]
        if raw.get("provider") or provider:
            call["provider"] = _identifier(raw.get("provider") or provider)
        for key, value in zip(_COUNTS, usage):
            if raw.get(key) is not None:
                value = raw[key]
            if value is not None:
                call[key] = _count(value)
        if ("input_tokens" in call and call.get("cache_read_tokens", 0)
                + call.get("cache_write_tokens", 0) > call["input_tokens"]):
            raise ValueError(_BAD_CALL)
        if "output_tokens" in call and call.get("reasoning_tokens", 0) > call["output_tokens"]:
            raise ValueError(_BAD_CALL)
        for key in ("duration_ms", "ttft_ms"):
            if raw.get(key) is not None:
                call[key] = _count(raw[key])
        if raw.get("cost_usd") is not None:
            cost = raw["cost_usd"]
            if type(cost) not in (int, float, str, Decimal):
                raise ValueError(_BAD_CALL)
            amount = Decimal(str(cost))
            if not amount.is_finite() or amount < 0:
                raise ValueError(_BAD_CALL)
            call["cost_usd"] = cost
        if raw.get("retry") is not None:
            if type(raw["retry"]) is not bool:
                raise ValueError(_BAD_CALL)
            call["retry"] = raw["retry"]
        status = raw.get("status")
        if status in ("success", "failed", "cancelled", "unknown"):
            call["status"] = status
        elif status == "completed":
            call["status"] = "success"
        elif raw.get("error") or raw.get("isApiErrorMessage") is True:
            call["status"] = "failed"
        elif status is not None:
            call["status"] = "unknown"
        error = raw.get("error_type")
        if error is not None:
            call["error_type"] = error if error in (
                "timeout", "rate_limit", "server", "client", "safety"
            ) else "other"
        return call
    except Exception:
        raise ValueError(_BAD_CALL) from None


def _kind(name):
    name = str(name).lower()
    for kind, names in (
        ("terminal", ("bash", "powershell", "shell", "shell_command", "exec_command",
                      "write_stdin", "local_shell_call")),
        ("file", ("read", "write", "edit", "multiedit", "apply_patch", "notebookedit")),
        ("web", ("webfetch", "web_search_call", "websearch", "web_search", "web.run")),
        ("search", ("grep", "glob", "search", "file_search", "file_search_call")),
        ("code", ("code_interpreter_call", "python", "node_repl")),
        ("browser", ("browser", "playwright")),
        ("database", ("sql", "database")),
    ):
        if name in names:
            return kind
    return "other"


def _content(content):
    """Keep text and media types. Omit binary data, links, reasoning and tool bodies."""
    blocks = []
    for part in content if isinstance(content, list) else [content]:
        if isinstance(part, str):
            part = {"type": "text", "text": part}
        if not isinstance(part, dict):
            continue
        kind = part.get("type")
        if kind in ("input_text", "output_text", "text") and isinstance(part.get("text"), str):
            if part["text"]:
                blocks.append({"type": "text", "text": part["text"]})
        elif kind in ("image", "input_image", "image_url", "input_audio", "audio", "document"):
            blocks.append({"type": kind})
    if len(blocks) == 1 and "text" in blocks[0]:
        return blocks[0]["text"]
    return blocks


def _intermediate(message):
    """Reduce delivery metadata to a local flag, without saving any tool arguments."""
    content = message.get("content")
    includes_tool = isinstance(content, list) and any(
        isinstance(block, dict) and block.get("type") in ("tool_use", "server_tool_use", "function_call")
        for block in content)
    return (includes_tool or message.get("delivery") == "async" or bool(message.get("tool_calls"))
            or message.get("phase") not in (None, "final", "final_answer")
            or message.get("stop_reason") not in (None, "end_turn", "stop_sequence")
            or message.get("status") in ("aborted", "incomplete", "in_progress", "cancelled", "failed"))


class _Session:
    def __init__(self):
        self.session_id = None
        self.started = self.ended = None
        self.messages = []
        self.tools = []
        self.tool_ids = {}
        self.ambiguous_actions = set()
        self.calls = []
        self.incomplete = False

    def metadata(self, sid, timestamp):
        if sid:
            if self.session_id and self.session_id != sid:
                raise ValueError(_BAD_SESSION)
            self.session_id = _identifier(sid)
        if timestamp:
            time = _instant(timestamp)
            if self.started is None or time < self.started:
                self.started = time
            if self.ended is None or time > self.ended:
                self.ended = time

    def message(self, role, content, *, intermediate=False):
        data = _content(content)
        if data:
            self.messages.append({"role": role, "content": data})
            if role == "assistant" and intermediate:
                self.messages[-1]["_not_final"] = True

    def tool(self, key, name, status="unknown", *, action=None, receipt_only=False):
        # A tool-only block may follow an earlier streaming text fragment.
        if self.messages and self.messages[-1]["role"] == "assistant":
            self.messages[-1]["_not_final"] = True
        if isinstance(name, str):
            action = {"Edit": "edit", "MultiEdit": "edit", "Write": "edit",
                      "Read": "read", "apply_patch": "edit"}.get(name, action)
        if key and key in self.tool_ids:
            tool = self.tool_ids[key]
            # 回执通常不再带命令。沿用先前的类别，冲突的调用不再细分。
            if name and not receipt_only and key not in self.ambiguous_actions:
                if "_action" in tool and tool["_action"] != action:
                    tool.pop("_action")
                    self.ambiguous_actions.add(key)
                elif action:
                    tool["_action"] = action
            if name:
                tool["kind"] = _kind(name)
            if status != "unknown":
                tool["status"] = status
            return
        tool = {"kind": _kind(name), "status": status}
        if action:
            tool["_action"] = action
        self.tools.append(tool)
        if key:
            key = _identifier(key)
            self.tool_ids[key] = tool
            if tool["kind"] == "terminal" and not action and not receipt_only:
                # 明确被排除的请求不能靠后续重放获得更具体的动作。
                self.ambiguous_actions.add(key)

    def finish(self):
        if (self.started and self.started.astimezone(UTC).date() != self.ended.astimezone(UTC).date()
                and any("started_at" not in call for call in self.calls)):
            self.incomplete = True
        if not self.calls or any(c["model"] == "unknown" or "input_tokens" not in c
                                 or "output_tokens" not in c for c in self.calls):
            self.incomplete = True


class _Claude(_Session):
    def __init__(self):
        super().__init__()
        self.records = set()
        self.call_ids = {}
        self.text_seen = set()

    def accept(self, row):
        kind = row.get("type")
        if kind not in ("assistant", "user", "system"):
            return
        self.metadata(row.get("sessionId"), row.get("timestamp"))
        record = row.get("uuid")
        if record:
            if record in self.records:
                return
            self.records.add(_identifier(record))
        if kind == "system" or row.get("isMeta") or row.get("isCompactSummary"):
            return
        msg = _obj(row.get("message"))
        key = None
        if kind == "assistant":
            if msg.get("model") == "<synthetic>":
                return
            key = msg.get("id") or row.get("requestId")
            if key:
                key = _identifier(key)
            else:
                # Even a byte-for-byte replay cannot be disambiguated without
                # a request ID. Collapse identical rows but flag the estimate.
                self.incomplete = True
                key = hashlib.sha256(json.dumps(row, sort_keys=True).encode()).digest()
            stamp = row.get("timestamp") or msg.get("timestamp") or row.get("started_at")
            if stamp and not row.get("timestamp"):
                self.metadata(None, stamp)
            call = normalize_call({**row, **msg, "type": "message", "started_at": stamp})
            if key in self.call_ids:
                # Claude Code may split one API response into multiple assistant
                # rows. Usage is a snapshot, never an increment on those rows.
                existing = self.call_ids[key]
                if ("started_at" in existing and "started_at" in call
                        and _instant(existing["started_at"]) <= _instant(call["started_at"])):
                    del call["started_at"]
                if call["model"] == "unknown":
                    del call["model"]
                elif existing["model"] not in ("unknown", call["model"]):
                    raise ValueError(_BAD_SESSION)
                if any(k in existing and k in call and call[k] < existing[k] for k in _COUNTS):
                    self.incomplete = True
                existing.update(call)
                normalize_call(existing)  # Check subsets after joining partial snapshots.
            else:
                self.calls.append(call)
                self.call_ids[key] = call

        content = msg.get("content")
        if isinstance(content, list):
            for block in content:
                if not isinstance(block, dict):
                    continue
                if block.get("type") == "tool_use" and kind == "assistant":
                    name = block.get("name")
                    self.tool(block.get("id"), name, action=call_action(name, block))
                elif block.get("type") == "tool_result" and kind == "user":
                    state = "failed" if block.get("is_error") is True else "success"
                    self.tool(block.get("tool_use_id"), None, state)
        value = _content(content)
        if value:
            if key:
                signature = (key, hashlib.sha256(str(value).encode()).digest())
                if signature in self.text_seen:
                    return
                self.text_seen.add(signature)
            self.messages.append({"role": kind, "content": value})
            if kind == "assistant" and (_intermediate(msg) or _intermediate(row)):
                self.messages[-1]["_not_final"] = True


def _codex_counts(value):
    obj = _obj(value)
    return {key: _count(obj[field]) for key, field in (
        ("input_tokens", "input_tokens"), ("output_tokens", "output_tokens"),
        ("cache_read_tokens", "cached_input_tokens"), ("cache_write_tokens", "cache_write_input_tokens"),
        ("reasoning_tokens", "reasoning_output_tokens")
    ) if obj.get(field) is not None}


class _Codex(_Session):
    def __init__(self):
        super().__init__()
        self.model = None
        self.provider = None
        self.total = None
        self.last_only = None
        self.event_roles = set()
        self.responses = set()
        self.pending = False
        self.response_at = None

    def _response(self, stamp):
        self.pending = True
        if stamp and (not self.response_at or _instant(stamp) < _instant(self.response_at)):
            self.response_at = stamp

    def tokens(self, payload, stamp):
        info = _obj(payload.get("info"))
        total = _codex_counts(info.get("total_token_usage"))
        last = _codex_counts(info.get("last_token_usage"))
        if not total and not last:
            return  # A rate-limits-only notification can have null info.
        if total:
            previous = self.total or {}
            if total == previous:
                return
            self.total = total
            delta = {k: n - previous.get(k, 0) for k, n in total.items()
                     if not previous or k in previous}
            if any(n < 0 for n in delta.values()):
                self.incomplete = True
                delta = {}
            if self.last_only is not None:
                self.incomplete = True
                self.last_only = None
                delta = {}
            if not any(delta.values()) and not last:
                return
            if last and any(n != delta[k] for k, n in last.items() if k in delta):
                # Truncated or forked history. Never bill the entire gap to
                # whichever model happens to be active now.
                self.incomplete = True
                usage = last
            else:
                usage = {**delta, **last}
        else:
            # Identical snapshots without a cumulative counter are ambiguous.
            self.incomplete = True
            if self.last_only == last:
                return
            self.last_only = last
            usage = last
        if not usage or not any(usage.values()):
            return
        model = info.get("model") or payload.get("model") or self.model
        self.calls.append(normalize_call({"model": model, "provider": self.provider,
                                          "started_at": stamp or self.response_at, **usage}))
        self.pending = False
        self.response_at = None

    def accept(self, row):
        kind = row.get("type")
        payload = _obj(row.get("payload"))
        if kind == "session_meta":
            self.metadata(payload.get("id"), payload.get("timestamp") or row.get("timestamp"))
            if payload.get("forked_from_id"):
                # Inherited history can overlap a separately imported parent.
                self.incomplete = True
            self.provider = payload.get("model_provider")
            self.model = payload.get("model")
            return
        if kind not in ("event_msg", "response_item", "turn_context"):
            return
        stamp = row.get("timestamp") or payload.get("timestamp")
        self.metadata(None, stamp)
        if kind == "turn_context":
            self.model = payload.get("model")
            if payload.get("model_provider"):
                self.provider = payload["model_provider"]
            return
        event = payload.get("type")
        if kind == "event_msg":
            if event == "token_count":
                self.tokens(payload, stamp)
            elif event in ("agent_message", "user_message"):
                role = "user" if event == "user_message" else "assistant"
                parts = [payload.get("message")]
                for field in ("images", "local_images"):
                    if isinstance(payload.get(field), list):
                        parts.extend({"type": "image"} for _ in payload[field])
                if _content(parts):
                    self.event_roles.add(role)
                    self.message(role, parts, intermediate=_intermediate(payload))
                if role == "assistant":
                    self._response(stamp)
            elif event == "exec_command_end":
                code = payload.get("exit_code")
                state = ("success" if code == 0 else "failed") if type(code) is int else "unknown"
                self.tool(payload.get("call_id"), "exec_command", state,
                          action=command_action(payload), receipt_only=bare_receipt(payload))
            return
        if event == "message":
            role = payload.get("role")
            if role == "user":
                data = _content(payload.get("content"))
                first = data if isinstance(data, str) else next((x["text"] for x in data if "text" in x), "")
                if first.lstrip().startswith(("# AGENTS.md instructions", "<environment_context>")):
                    return
            if role == "assistant" and payload.get("phase") == "commentary":
                return
            if role in ("assistant", "user", "system", "developer"):
                if role == "assistant":
                    self._response(stamp)
                prior = len(self.messages)
                self.message("system" if role == "developer" else role, payload.get("content"),
                             intermediate=_intermediate(payload))
                if prior < len(self.messages):
                    self.responses.add(prior)
        elif event in ("function_call", "custom_tool_call", "local_shell_call",
                       "web_search_call", "file_search_call", "code_interpreter_call"):
            state = {"completed": "success", "failed": "failed"}.get(payload.get("status"), "unknown")
            name = payload.get("name") or event
            self.tool(payload.get("call_id") or payload.get("id"), name, state, action=call_action(name, payload))
            self._response(stamp)
        elif event in ("function_call_output", "custom_tool_call_output"):
            self.tool(payload.get("call_id"), None)

    def finish(self):
        super().finish()
        if self.pending:
            self.incomplete = True
        # The same text usually occurs both in event_msg and response_item.
        # Prefer UI events per role, skipping injected context in user messages.
        self.messages = [m for i, m in enumerate(self.messages)
                         if i not in self.responses or m["role"] not in self.event_roles]


class _ResponseUsage:
    """A second view of Codex usage. Never sum snapshots and per-response events."""

    def __init__(self):
        self.records = {}
        self.gap = False

    def observe(self, row, parser, native):
        payload = _obj(row.get("payload"))
        key = payload.get("response_id")
        usage = _obj(payload.get("usage"))
        values = _codex_counts(usage)
        if (not isinstance(key, str) or not key.strip() or len(key) > 512
                or "input_tokens" not in values or "output_tokens" not in values):
            self.gap = True
            return
        total = values["input_tokens"] + values["output_tokens"]
        if usage.get("total_tokens") is not None and _count(usage["total_tokens"]) != total:
            self.gap = True
            return
        tid = payload.get("turn_id") or native.current
        turn = native.turns.get(tid)
        model, provider = native.contexts.get(tid, (parser.model, parser.provider))
        stamp = row.get("timestamp") or payload.get("timestamp")
        call = normalize_call({"model": payload.get("model") or model, "provider": provider,
                               "started_at": stamp, **values})
        if key in self.records:
            previous = self.records[key][1]
            if any(previous.get(k) != call.get(k) for k in ("model", *_COUNTS)):
                self.gap = True
            return
        self.records[key] = (turn, call, bool(turn and turn.counts["requests"] > 1))
        if not native.active:
            parser.metadata(None, stamp)
            parser.pending = False
            parser.response_at = None

    def reconcile(self, parser, native):
        if not self.records:
            return self.gap
        snapshots = native.decoder.calls if native.active else parser.calls
        if snapshots:
            # Keep the original chronology and per-turn statistics intact. Disagreement
            # means coverage is uncertain, not that the two series can be appended.
            if self.gap or len(snapshots) != len(self.records):
                return True
            for snapshot, (_, response, _) in zip(snapshots, self.records.values()):
                for field in ("input_tokens", "output_tokens"):
                    if snapshot.get(field) != response[field]:
                        return True
                for field in ("model", "provider", "cache_read_tokens", "cache_write_tokens", "reasoning_tokens"):
                    a, b = snapshot.get(field), response.get(field)
                    if a not in (None, "unknown") and b not in (None, "unknown") and a != b:
                        return True
            return False
        for turn, call, steered in self.records.values():
            if not native.active:
                parser.calls.append(call)
            elif turn is None:
                self.gap = True
            else:
                if "started_at" in call:
                    call["recorded_at"] = call.pop("started_at")
                turn.calls.append(call)
                if steered:
                    turn.counts["post_steer"] += call["input_tokens"] + call["output_tokens"]
        return self.gap


def iter_sessions(lines: Iterable[str], *, source: str, user_id: str,
                  session_id: str | None = None, capture_edits: bool = False) -> Iterator[dict]:
    """Consume a single bounded JSONL stream. Fail closed before yielding on bad input."""
    try:
        from .native import NativeLog, task as native_task
        edits = None
        if capture_edits:
            from .patch_evidence import PatchCollector
            edits = PatchCollector(source)
        parser = {"codex": _Codex, "claude": _Claude}[source]()
        native = NativeLog() if source == "codex" else None
        responses = _ResponseUsage() if native else None
        user_id = _identifier(user_id)
        if session_id is not None:
            session_id = _identifier(session_id)
        chars = 0
        fallback = None
        for number, line in enumerate(lines, 1):
            chars += len(line)
            modern = native and native.active
            if (number > _MAX_LINES or len(line) > (_MAX_LINE * 8 if modern else _MAX_LINE)
                    or chars > (_MAX_CHARS * 16 if modern else _MAX_CHARS)):
                raise ValueError(_BAD_SESSION)
            if number == 1:
                line = line.removeprefix("\ufeff")
            if not line.strip():
                continue
            if fallback is None:
                fallback = hashlib.sha256(line.strip().encode("utf-8")).hexdigest()
            row = json.loads(line)
            if not isinstance(row, dict):
                raise ValueError(_BAD_SESSION)
            if edits is not None:
                edits.observe(row)
            if native:
                if row.get("type") == "token_usage_record":
                    responses.observe(row, parser, native)
                    continue
                native.accept(row)
                if native.active:
                    continue
            parser.accept(row)
            if len(parser.calls) + len(parser.messages) + len(parser.tools) > _MAX_ITEMS:
                raise ValueError(_BAD_SESSION)
        if fallback is None:
            return
        gap = responses.reconcile(parser, native) if responses else False
        if native and native.active:
            task = native_task(native.turns.values(), incomplete=gap or bool(native.stats["unassigned_snapshots"]))
            task.update(task_id=session_id or native.thread or f"{source}-{fallback}", user_id=user_id)
        else:
            parser.finish()
            if parser.started is None or not (parser.messages or parser.calls or parser.tools):
                raise ValueError(_BAD_SESSION)
            task = {
                "task_id": session_id or parser.session_id or f"{source}-{fallback}",
                "user_id": user_id, "started_at": parser.started.isoformat(),
                "status": "unknown", "messages": parser.messages,
                "calls": parser.calls, "tools": parser.tools,
            }
            if parser.ended > parser.started:
                task["ended_at"] = parser.ended.isoformat()
            if parser.incomplete or gap:
                task["usage_incomplete"] = True
        if edits is not None:
            task["_edits"] = edits.finish()
    except Exception:
        task = None
    if task is None:
        raise ValueError(_BAD_SESSION)
    yield task
