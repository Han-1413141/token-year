"""本机 Codex 结构化回合。对象中有原始文本，只有经 extractor 校验的统计值可导出。"""
from __future__ import annotations

import json
import math
import re
from collections import Counter
from dataclasses import dataclass, field
from datetime import UTC, datetime
from statistics import median

from .action_evidence import command_action
from .adapters import _Codex, _codex_counts, _content, _instant, _kind
from . import cadence, phases

FIELDS = {}


def _add(key, label, definition, use, unit="次"):
    FIELDS[key] = label, definition, use, unit, None


_add("turns_started", "发起回合", "去重后的 task_started 数。一个会话可含多个目标。", "衡量任务的多轮程度。")
_add("turns_completed", "自然结束回合", "有对应 task_complete 的回合，不能当作验收通过。", "分开观察中断和正常结束。")
_add("turns_aborted", "中止回合", "有对应 turn_aborted 的回合，不推断原因。", "判断显式中断的频率。")
_add("turns_open", "未观察到结束", "窗口内开始但没有匹配到结束或中止的回合。", "识别截尾和记录缺口。")
_add("turns_resumed", "中断后恢复", "触发类型明确为 resume_interrupted_task。", "区分续跑和新需求。")
_add("turns_user_led", "有用户输入的回合", "至少包含一条非问卷回复的结构化用户消息。", "识别有实际提问的回合。")
_add("midturn_messages", "回合内追加指令", "每回合首条正常用户消息之后的追加消息，排除问卷。", "观察执行中的用户干预。")
_add("answer_batches", "结构化答复批次", "识别问答载荷，只分析用户回答部分。", "区分答复和主动返工。")
_add("answered_items", "答复问题数", "问答数组中有非空答案的项数。", "观察决策补充负担。")
_add("progress_messages", "进度消息", "只计 commentary，正文不参与交付内容分析。", "分开度量过程播报与最终答复。")
_add("async_messages", "异步消息", "delivery 为 async 的助手消息，包含确认与通知。", "观测与用户的异步交互。")
_add("final_messages", "最终答复数", "phase 为 final_answer 且非异步消息。", "避免把进度播报计为交付。")
_add("context_compactions", "上下文压缩", "仅计明确的 ContextCompaction 完成事件。", "分析长任务的上下文压力。")
_add("usage_replays", "重复用量快照", "相邻累计量及子项相同，未重复计入用量。", "校验去重收益。")
_add("usage_discontinuities", "累计量不连续", "累计各项增量无法与本次用量对齐的次数，包含跨窗首条。", "发现观察窗口边缘或记录丢失。")
_add("turn_active_ms", "已结束回合用时", "按结束时间倒推有完整时长的回合并取区间并集，含等待工具和用户。", "排除回合之间的空闲。", "毫秒")
_add("turn_idle_share", "回合间空档占比", "完整起止跨度中不属于任何回合的比例。未结束时未知。", "区分执行和两次启动间的空档。", "比例")
_add("turn_ttft_p50_ms", "回合首 Token 等待中位数", "有明确回合首 Token 时间且不超过回合时长的中位数。", "观察交互响应。", "毫秒")
_add("turn_ttft_p90_ms", "回合首 Token 等待 P90", "有效回合等待时间最近秩第 90 百分位。", "观测慢响应，结合样本数。", "毫秒")
_add("turn_ttft_n", "有首 Token 记录的回合", "提供合法回合级首 Token 时间的回合数。", "检查等待时间样本量。")
_add("turn_duration_p50_ms", "典型回合用时", "有明确时长的结束和中止回合时长中位数。", "度量典型执行负担。", "毫秒")
_add("effort_max_share", "最高推理档占比", "首次回合设置中 effort 为 max 的比例，所有回合须有已知设置。", "比较资源策略。", "比例")
_add("context_peak_share", "最大上下文占用比", "每次记录的输入量除以当时显式上下文窗口，取最大值。", "识别接近窗口上限的任务。", "比例")
_add("tool_observed_failures", "可见工具失败数", "已知状态的失败数。未知状态不补成功，有工具却全未知时缺测。", "衡量失败下界。")
_add("tool_observed_error_share", "已知工具失败比例", "明确失败数除以明确有状态的执行数。", "与状态覆盖率一起判断。", "比例")
_add("shell_nonzero", "非零退出命令", "有明确非零退出码的 CommandExecution 数，可能含预期结果。", "定位脚本执行阻力。")
_add("mcp_executions", "MCP 执行数", "实际完成的 McpToolCall，避免计算外层包装。", "量化外部服务依赖。")
_add("image_views", "图片查看数", "ImageView 完成数，不读取图片或文件名。", "衡量视觉检查负担。")
_add("patch_entries", "变更条目", "成功的 FileChange 中增删改条目数，同文件多次修改分别计。", "区分批量修改和只读分析。")
_add("patch_adds", "新增条目", "成功变更中 type 为 add 的条目。", "量化新增产出。")
_add("patch_updates", "更新条目", "成功变更中 type 为 update 的条目。", "量化维护工作。")
_add("patch_deletes", "删除条目", "成功变更中 type 为 delete 的条目。", "观察移除操作。")
_add("turns_steered", "中途追加过指令的回合", "同回合至少两条非问卷用户消息。", "比较中途调整频率。")
_add("turns_steered_share", "中途追加指令比例", "中途追加过指令的回合数除以有直接指令的回合数。", "区分频繁干预与长会话带来的次数差异。", "比例")
_add("post_steer_token_share", "追加后用量占比", "同回合第二条非问卷用户消息之后收到的用量增量占所有主回合用量的比例。计入正在进行的调用。", "描述追加与消耗的先后关系，不推断浪费。", "比例")
_add("aborted_token_share", "中止回合用量占比", "明确中止回合的已记录用量除以全部主回合已记录用量。", "观察未自然结束会话的资源占用。", "比例")
_add("turn_token_top_share", "最重回合占比", "单个回合最大用量占主线程全部用量的比例。", "判断开销集中还是分散。", "比例")
_add("noncache_plus_output", "除缓存读取外的用量", "已记录的总输入减缓存读取，再加输出。保留缓存写入，不含子代理。", "与包含缓存读取的用量分别比较，不代表美元。", "Token")
_add("subagent_threads", "关联子线程数", "有明确父链和独立回合归属的子线程数。仅在扫描目录时汇总。", "衡量委派规模。")
_add("subagent_turns", "关联子回合", "排除复制的父回合后，有归属的不同子回合数。", "区分一次委派和多次跟进。")
_add("subagent_usage_coverage", "子回合用量覆盖率", "至少有一次用量增量的关联子回合除以关联子回合数。", "识别子代理消耗可能低估的任务。", "比例")
_add("subagent_tokens", "子代理可归属用量", "独立子回合已观测的输入加输出。仅统计成功归属的增量。", "识别主线程账外负担。", "Token")
_add("family_tokens", "含子代理的已观测用量", "主线程用量加可归属子代理用量。不重复累加缓存和推理。", "比较完整工作链的已记录消耗。", "Token")
_add("subagent_token_share", "子代理用量占比", "子代理已归属用量除以含子代理总量。", "评价委派的用量占比。", "比例")


@dataclass(frozen=True, repr=False)
class Signals:
    values: dict
    continuation: bool = False
    # Session-wide counts cannot tell us whether the last answer was delivered.
    last_final: bool = False


def features(raw):
    data = raw.get("_codex")
    from . import patterns, workload, framing
    return {k: data.values.get(k) if isinstance(data, Signals) else None
            for group in (FIELDS, patterns.FIELDS, workload.FIELDS, framing.HISTORY, cadence.FIELDS, phases.FIELDS) for k in group}


def _answers(text):
    # UI 会把问题和答案一起回填为一条用户消息。仅取明确的问答数组。
    match = re.fullmatch(r"<([\w.-]+)>\s*(\[.*\])\s*</\1>", text.strip(), re.S)
    if not match or not all(s in match[1].lower() for s in ("user", "question", "reply")):
        return None
    try:
        body = json.loads(match[2])
        if type(body) is list and body and all(
            type(x) is dict and type(x.get("answer")) is str and "question" in x for x in body
        ):
            return [x["answer"] for x in body if x["answer"].strip()]
    except (ValueError, RecursionError):
        pass
    return []


def _message(item, counts):
    user = item["type"] == "UserMessage"
    if not user:
        if item.get("phase") == "commentary":
            counts["progress_messages"] += 1
            return None
        if item.get("delivery") == "async":
            counts["async_messages"] += 1
        elif item.get("phase") == "final_answer":
            counts["final_messages"] += 1
    parts, answer = [], False
    for x in item.get("content", []):
        if not isinstance(x, dict):
            continue
        if x.get("type") in ("Text", "text", "input_text", "output_text") and type(x.get("text")) is str:
            text = x["text"]
            answers = _answers(text) if user and text.lstrip().startswith("<") else None
            if answers is not None:
                counts["answer_batches"] += 1
                counts["answered_items"] += len(answers)
                answer = True
                parts.extend(answers)
            else:
                parts.append(text)
        elif x.get("type") in ("image", "local_image", "input_image", "image_url"):
            parts.append({"type": "image"})
        elif x.get("type") in ("input_audio", "audio", "document"):
            parts.append({"type": x["type"]})
    content = _content(parts)
    if not content:
        return None
    if user and not answer:
        counts["requests"] += 1
    if user:
        return {"role":"user", "content":content, "_answer":answer}
    phase = ("async" if item.get("delivery") == "async" else
             "final" if item.get("phase") == "final_answer" else "unknown")
    return {"role":"assistant", "content":content, "_answer":False, "_phase":phase}


def _tool(event, item, counts):
    typ = item["type"]
    if typ == "CommandExecution":
        kind = "terminal"
    elif typ == "FileChange":
        kind = "file"
    elif typ == "ImageView":
        counts["image_views"] += 1
        kind = "file"
    elif typ == "McpToolCall":
        counts["mcp_executions"] += 1
        kind = _kind(item.get("tool"))
        if item.get("tool") in ("js", "js_reset") and "node_repl" in str(item.get("server", "")).lower():
            kind = "code"
    elif typ == "Extension":
        name = str(item.get("kind", "")).lower()
        kind = "web" if "web" in name and "search" in name else "other"
    else:
        return None
    status = {"completed": "success", "failed": "failed"}.get(item.get("status"), "unknown")
    if typ == "CommandExecution" and type(item.get("exit_code")) is int:
        if item["exit_code"]:
            status = "failed"
            counts["shell_nonzero"] += 1
        elif status == "unknown":
            status = "success"
    if typ == "FileChange" and status == "success":
        for change in (item.get("changes") or {}).values():
            counts["patch_entries"] += 1
            for action in ("add", "update", "delete"):
                if change.get("type") == action:
                    counts["patch_" + action + "s"] += 1
    tool = {"kind": kind, "status": status, "cost_usd": None}
    if typ in ("FileChange", "ImageView"):
        tool["_action"] = "edit" if typ == "FileChange" else "view"
    elif typ == "CommandExecution" and (action := command_action(item)):
        tool["_action"] = action
    if kind == "other":
        if typ == "McpToolCall":
            tool["_family"] = "computer" if "cua_repl" in str(item.get("server", "")).lower() else "mcp"
        elif typ == "Extension":
            tool["_family"] = "extension"
    start, end = event.get("started_at_ms"), event.get("completed_at_ms")
    if type(start) is int and type(end) is int and 0 <= end-start <= 366 * 86_400_000:
        tool.update(started_at=datetime.fromtimestamp(start / 1000, UTC).isoformat(), duration_ms=end-start)
    return tool


@dataclass(repr=False)
class Turn:
    start: datetime
    trigger: str
    root: str
    messages: list = field(default_factory=list)
    tools: list = field(default_factory=list)
    calls: list = field(default_factory=list)
    counts: Counter = field(default_factory=Counter)
    end: datetime | None = None
    state: str = "open"
    duration: int | None = None
    ttft: int | None = None
    effort: str | None = None
    peak: float | None = None
    observed: bool = False
    latest_event: datetime | None = None
    phases: list = field(default_factory=list)
    service_tier: str | None = None

    def item(self, event):
        data = event["item"]
        typ = data["type"]
        if typ in ("UserMessage", "AgentMessage"):
            value = _message(data, self.counts)
            phases.capture(self,event,answer=value and value.get("_answer"))
            if value:
                for key in ("started_at_ms", "completed_at_ms"):
                    if type(event.get(key)) is int:
                        value[key] = event[key]
                self.messages.append(value)
            return
        phases.capture(self,event)
        if typ == "ContextCompaction":
            self.counts["context_compactions"] += 1
        else:
            value = _tool(event, data, self.counts)
            if value is not None:
                self.tools.append(value)

    def close(self, payload, stamp):
        if self.end:
            return
        self.end = _instant(stamp)
        self.state = "completed" if payload["type"] == "task_complete" else "aborted"
        duration, ttft = payload.get("duration_ms"), payload.get("time_to_first_token_ms")
        if type(duration) is int and 0 <= duration <= 366 * 86_400_000:
            self.duration = duration
            if type(ttft) is int and 0 <= ttft <= duration:
                self.ttft = ttft


def _timing(turns):
    intervals, ttfts, durations = [], [], []
    for turn in turns:
        if turn.duration is not None:
            end = round(turn.end.timestamp() * 1000)
            intervals.append((end-turn.duration, end))
            durations.append(turn.duration)
        if turn.ttft is not None:
            ttfts.append(turn.ttft)
    active, last = 0, None
    for start, end in sorted(intervals):
        active += end-start if last is None else max(0, end-max(start, last))
        last = end if last is None else max(last, end)
    span = last - min(intervals)[0] if intervals and len(intervals) == len(turns) else None
    return span, dict(turn_active_ms=active if intervals else None,
                      turn_idle_share=1-active/span if span else None, turn_ttft_n=len(ttfts),
                      turn_ttft_p50_ms=median(ttfts) if ttfts else None,
                      turn_ttft_p90_ms=sorted(ttfts)[math.ceil(.9*len(ttfts))-1] if ttfts else None,
                      turn_duration_p50_ms=median(durations) if durations else None)


def task(turns, *, continuation=False, family=None, branches=None, previous=None, incomplete=False):
    from . import followup_evidence, patterns, process_evidence, workload
    turns = list(turns)
    counts = Counter()
    messages, tools, calls = [], [], []
    for t in turns:
        counts.update(t.counts)
        counts["turns_" + t.state] += 1
        counts["turns_user_led"] += int(t.counts["requests"] > 0)
        counts["turns_resumed"] += int(t.trigger == "resume_interrupted_task")
        counts["midturn_messages"] += max(0, t.counts["requests"] - 1)
        messages.extend(t.messages)
        tools.extend(t.tools)
        calls.extend(t.calls)
    span, timing = _timing(turns)
    known = sum(t["status"] != "unknown" for t in tools)
    failed = sum(t["status"] == "failed" for t in tools)
    efforts = [t.effort for t in turns if t.effort is not None]
    peaks = [t.peak for t in turns if t.peak is not None]
    per_turn = [sum(c.get("input_tokens", 0)+c.get("output_tokens", 0) for c in t.calls) for t in turns]
    measured = all("input_tokens" in c and "output_tokens" in c for c in calls)
    amount = sum(per_turn) if measured else None
    stopped = sum(n for n, t in zip(per_turn, turns) if t.state == "aborted")
    steered = sum(t.counts["requests"] > 1 for t in turns)
    cache = sum(c["cache_read_tokens"] for c in calls) if all("cache_read_tokens" in c for c in calls) else None
    values = {key: counts[key] for key in FIELDS if key not in ("subagent_threads", "subagent_turns",
              "subagent_tokens", "family_tokens", "subagent_token_share", "subagent_usage_coverage")}
    values.update(timing, turns_started=len(turns), turns_steered=steered,
                  turns_steered_share=steered/counts["turns_user_led"] if counts["turns_user_led"] else None,
                  post_steer_token_share=counts["post_steer"]/amount if amount else None,
                  aborted_token_share=stopped/amount if amount else None,
                  turn_token_top_share=max(per_turn)/amount if amount else None,
                  noncache_plus_output=amount-cache if amount and cache is not None else None,
                  effort_max_share=efforts.count("max")/len(turns) if len(efforts) == len(turns) else None,
                  context_peak_share=max(peaks, default=None),
                  tool_observed_failures=failed if known else None,
                  tool_observed_error_share=failed/known if known else None)
    if family is not None:
        n, m, sub, with_usage = family
        usable = calls and all("input_tokens" in c and "output_tokens" in c for c in calls)
        total = sum(c["input_tokens"]+c["output_tokens"] for c in calls)+sub if usable and sub is not None else None
        values.update(subagent_threads=n, subagent_turns=m, subagent_tokens=sub, family_tokens=total,
                      subagent_usage_coverage=with_usage/m if m else None,
                      subagent_token_share=sub/total if total else None)
    values.update(previous or {})
    values.update(patterns.extract(turns, branches))
    values.update(workload.extract(turns, branches))
    values.update(cadence.extract(turns))
    values.update(phases.extract(turns))
    # 独立扩展只保留在 Signals 中，features() 仍按原有字段白名单投影。
    values.update(process_evidence.summarize(turns, incomplete=incomplete))
    values.update(followup_evidence.adjacency(turns, incomplete=incomplete))
    first = next((m for m in messages if m["role"] == "user"), {})
    raw = {"messages": messages, "calls": calls, "tools": tools, "status": "unknown", "mode": "agent",
           "started_at": turns[0].start.isoformat(),
           "_codex": Signals(values, continuation or first.get("_answer", False),
                             last_final=followup_evidence._final(turns[-1])),
           "usage_incomplete": bool(incomplete or counts["usage_discontinuities"] or counts["turns_open"]
                                    or any(not t.calls or not t.observed for t in turns)
                                    or any(c["model"] == "unknown" or "input_tokens" not in c
                                           or "output_tokens" not in c for c in calls))}
    if not calls:
        # 没有任何用量通知不等于执行了零次模型调用。
        raw.pop("calls")
    if span is not None:
        raw["duration_ms"] = span
    return raw


class NativeLog:
    """只采集已开始回合的结构化事件。子代理模式不读消息、命令、文件或工具结果。"""
    def __init__(self, thread=None, *, roots=None, exclude=()):
        self.thread, self.roots, self.exclude = thread, roots, exclude
        self.turns, self.seen = {}, set()
        self.current = None
        self.model = self.provider = None
        self.contexts = {}
        self.inherited = None
        self.tier = None
        self.decoder = _Codex()
        self.stats = Counter()
        self.active = False

    def accept(self, row):
        kind, data, stamp = row.get("type"), row.get("payload") or {}, row.get("timestamp")
        if kind == "session_meta":
            if self.thread and data.get("id") not in (self.thread, None):
                raise ValueError("mixed thread")
            self.thread = self.thread or data.get("id")
            self.model, self.provider = data.get("model"), data.get("model_provider")
            return
        if kind == "turn_context":
            tid = data.get("turn_id") or self.current
            if not tid:
                return
            model, provider = self.contexts.get(tid, (self.model, self.provider))
            self.contexts[tid] = data.get("model", model), data.get("model_provider", provider)
            turn = self.turns.get(tid)
            if turn and turn.effort is None and data.get("effort") in ("minimal", "low", "medium", "high", "xhigh", "max"):
                turn.effort = data["effort"]
            return
        if kind != "event_msg":
            return
        typ = data.get("type")
        if typ == "thread_settings_applied":
            if not self.thread or data.get("thread_id") == self.thread:
                tier = (data.get("thread_settings") or {}).get("service_tier")
                self.tier = tier if tier in ("default","fast","priority","flex","standard") else None
            return
        tid = data.get("turn_id") or self.current
        if typ == "task_started" and data.get("turn_id"):
            attr = data.get("turn_attribution") or {}
            root = data.get("root_turn_id") or attr.get("root_turn_id") or tid
            if self.roots is not None and (root not in self.roots or tid in self.exclude or root == tid):
                self.stats["unassigned_turns"] += 1
                self.current = None
                return
            self.current = tid
            self.turns.setdefault(tid, Turn(_instant(stamp), attr.get("turn_trigger", ""), root,
                                             service_tier=self.tier))
            return
        turn = self.turns.get(tid)
        if not turn:
            if typ == "token_count" and data.get("info"):
                self.stats["unassigned_snapshots"] += 1
                # 复制的父历史只留末次计数作比对，不产生子调用，不沿用父模型。
                if self.roots is not None and not self.turns:
                    info = data["info"]
                    total = _codex_counts(info.get("total_token_usage"))
                    last = _codex_counts(info.get("last_token_usage"))
                    self.inherited = (total, last) if total else None
            return
        if stamp:
            point = _instant(stamp)
            if turn.latest_event is None or point > turn.latest_event:
                turn.latest_event = point
        if typ in ("task_complete", "turn_aborted"):
            turn.close(data, stamp)
        elif typ == "item_completed":
            if self.thread and data.get("thread_id") and data["thread_id"] != self.thread:
                self.stats["foreign_items"] += 1
                return
            self.active = turn.observed = True
            if self.roots is not None:
                return
            key = (data.get("item") or {}).get("id")
            if key:
                if key in self.seen:
                    self.stats["duplicate_items"] += 1
                    return
                self.seen.add(key)
            turn.item(data)
        elif typ == "token_count" and data.get("info"):
            self._usage(tid, turn, data, stamp)

    def _usage(self, tid, turn, data, stamp):
        parser, info = self.decoder, data["info"]
        parser.model, parser.provider = self.contexts.get(tid, (self.model, self.provider))
        parser.incomplete = False
        before = len(parser.calls)
        if self.inherited is not None:
            base, prior = self.inherited
            total = _codex_counts(info.get("total_token_usage"))
            last = _codex_counts(info.get("last_token_usage"))
            if total == base and (not last or last == prior):
                turn.counts["usage_replays"] += 1
                self.stats["inherited_replays"] += 1
                return
            # 子线程可从零重新累计，也可延续父累计。只有能与本次明细核对的
            # 增量才接续父计数；否则沿用首条快照校验，避免把历史差额计入子线程。
            if total and last and total != last and total.keys() == base.keys() == last.keys():
                if all(total[k] == base[k] + last[k] for k in total):
                    parser.total = base
            if total == base:
                turn.counts["usage_discontinuities"] += 1
            if total or last:
                self.inherited = None
        # 窗口内首条若只有累计值，不能把整个历史归给当前回合。
        if not parser.total and not info.get("last_token_usage") and info.get("total_token_usage"):
            parser.total = _codex_counts(info["total_token_usage"])
            turn.counts["usage_discontinuities"] += 1
            return
        parser.tokens(data, stamp)
        if parser.incomplete:
            turn.counts["usage_discontinuities"] += 1
        if len(parser.calls) == before:
            if info.get("total_token_usage"):
                turn.counts["usage_replays"] += 1
            return
        call = parser.calls[-1]
        if any(v > 10**12 for k, v in call.items() if k.endswith("_tokens")):
            parser.calls.pop()
            turn.counts["usage_discontinuities"] += 1
            return
        if "started_at" in call:
            call["recorded_at"] = call.pop("started_at")
        turn.calls.append(call)
        if turn.counts["requests"] > 1:
            turn.counts["post_steer"] += call.get("input_tokens", 0) + call.get("output_tokens", 0)
        limit = info.get("model_context_window")
        if type(limit) is int and limit > 0 and "input_tokens" in call:
            turn.peak = max(turn.peak or 0, call["input_tokens"]/limit)
