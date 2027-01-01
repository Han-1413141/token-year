"""只用固定短语描述同一条记录内的操作顺序，不输出工具参数或消息原文。"""
from __future__ import annotations

from datetime import UTC, datetime
from itertools import groupby
from typing import NamedTuple

from . import patterns
from .features import _MAX_MESSAGES
from .followup_evidence import _asserted_correction
from .workload import _instant


_KINDS = {
    "search": "资料检索", "web": "网页访问", "browser": "浏览器操作",
    "file": "文件操作", "code": "代码运行", "terminal": "终端操作", "database": "数据库操作",
}
_ACTIONS = {
    "read": "文件读取", "edit": "文件修改", "write": "文件写入", "view": "图像查看",
    "test": "测试", "check": "核查", "verify": "核验",
}
_FAMILIES = {"computer": "界面操作", "mcp": "外接工具调用", "extension": "扩展工具调用"}
_OTHER = "未分类操作"
_EPOCH = _instant(datetime(1970, 1, 1, tzinfo=UTC))


class _Step(NamedTuple):
    name: str
    state: str
    start: int | None
    end: int | None


def _lookup(table, key):
    return table.get(key) if type(key) is str else None


def _time(record, key):
    ms = record.get(key + "_ms")
    if type(ms) is int and 0 <= ms <= 253402300799999:
        return _EPOCH + ms * 1000
    value = record.get(key)
    if type(value) is str and len(value) <= 48:
        return _instant(value)


def _step(tool):
    name = (_lookup(_ACTIONS, tool.get("_action")) or _lookup(_KINDS, tool.get("kind"))
            or _lookup(_FAMILIES, tool.get("_family")) or _OTHER)
    state = tool.get("status")
    start = _time(tool, "started_at")
    end = _time(tool, "completed_at") or _time(tool, "ended_at")
    duration = tool.get("duration_ms")
    if start is not None and type(duration) is int and 0 <= duration <= 366 * 86400000:
        measured = start + duration * 1000
        end = measured if end is None or end == measured else None
    return _Step(name, state if state in ("failed", "success") else "unknown", start, end)


def _together(steps):
    labels = list(dict.fromkeys(s.name for s in steps))
    return "和".join(labels) if len(labels) <= 2 else "多类工具操作"


def _route(steps, timed):
    # 同时启动的不同操作没有先后顺序。长记录保留开头、转折和结尾。
    names = ([_together(group) for _, group in groupby(steps, key=lambda s: s.start)]
             if timed else [s.name for s in steps])
    runs = [name for name, _ in groupby(names)]
    if len(names) == 1:
        return "工具的启动时刻相同，记录中有" + names[0] + "。"
    if len(runs) == 1:
        return "这段记录中反复出现的都是" + runs[0] + "。"
    text = ("按启动顺序看，" if timed else "按记录顺序看，") + "起初是" + runs[0]
    if len(runs) > 2:
        text += "，接着是" + runs[1]
    if len(runs) > 3:
        text += "，后来有" + runs[-2]
    text += ("，末段又出现" if runs[-1] in runs[:-1] else "，末段是") + runs[-1]
    return text + "。"


def _result(steps, timed):
    failed = [s for s in steps if s.state == "failed"]
    if not failed:
        if all(s.state == "success" for s in steps):
            return "记录中的工具调用均返回了成功状态。"
        return ""
    if timed:
        end = min(s.end for s in failed)
        first = _together(s for s in failed if s.end == end)
        text = "最先报告失败的是" + first
        # 排除在失败前已启动、失败后才返回的并行操作，也不推断同刻发生的因果关系。
        following = [s for s in steps if s.start > end]
        if not following:
            return text + "，此后没有看到新启动的工具。"
        group = [s for s in following if s.start == following[0].start]
        text += "，失败后最早启动的是" + _together(group)
    else:
        i = steps.index(failed[0])
        text = "最早标记失败的记录是" + failed[0].name
        if i == len(steps) - 1:
            return text + "，后面没有其他工具记录。"
        group = [steps[i + 1]]
        text += "，下条记录是" + group[0].name
    states = {s.state for s in group}
    if states == {"success"}:
        text += "，工具返回成功状态"
    elif states == {"failed"}:
        text += "，工具再次报告失败"
    elif states == {"unknown"}:
        text += "，结果未明"
    return text + "。"


def _recheck(steps):
    # 同类检查可以针对不同对象。只说操作类别，不能断言重跑了同一个用例。
    completed = {}
    edit = None
    for step in steps:
        if step.name in ("文件修改", "文件写入") and step.state == "success":
            edit = step
        elif step.name in ("测试", "核查", "核验", "代码运行"):
            previous = completed.get(step.name)
            if previous and edit and previous.end < edit.start and edit.end < step.start:
                text = "文件改动前后都有" + step.name + "记录"
                if step.state == "success":
                    text += "，改动后的工具返回了成功状态"
                elif step.state == "failed":
                    text += "，改动后的工具仍报告失败" if previous.state == "failed" else "，改动后的工具报告失败"
                return text + "。"
            completed[step.name] = step
    return ""


def _feedback(messages, steps):
    if type(messages) is not list:
        return None
    for message in messages[:_MAX_MESSAGES]:
        if type(message) is not dict or message.get("role") != "user":
            continue
        at = (_time(message, "completed_at") or _time(message, "timestamp")
              or _time(message, "recorded_at") or _time(message, "started_at"))
        if at is None or not steps[0].start < at < steps[-1].start:
            continue
        label = "发来了新消息"
        if message.get("_answer") is True:
            label = "回答了提问"
        else:
            item, _, cut = patterns._prepare(message, "unknown")
            if not cut and item.text:
                flags = patterns._flags(item)
                if flags["new_goal"]:
                    label = "提出了新的目标"
                elif _asserted_correction(item.text):
                    label = "发来了纠错反馈"
                elif flags["verification"]:
                    label = "提出了核验要求"
                elif flags["expansion"]:
                    label = "追加了要求"
                elif flags["progress"]:
                    label = "询问了进度"
        return at, label


def _with_feedback(steps, at, label):
    # 短串行记录按实际时序穿插用户反馈，避免把同一项改动在多句话里重复讲述。
    if (len(steps) > 4 or any(s.start == at for s in steps)
            or any(a.end >= b.start for a, b in zip(steps, steps[1:]))):
        return ""
    if ([s.name for s in steps] == ["文件读取", "测试", "文件修改", "测试"]
            and [s.state for s in steps] == ["success", "failed", "success", "success"]
            and steps[1].end < at < steps[2].start):
        return ("助手先读取文件，随后运行测试，第一次测试失败。用户" + label +
                "。助手修改了文件，再次运行测试时，工具返回成功状态。")
    parts, seen = [], set()
    for i, step in enumerate(steps):
        if i and steps[i - 1].start < at <= step.start:
            where = "前一项操作进行时，用户" if at < steps[i - 1].end else "其间用户"
            parts.append(where + label + "。")
        prefix = "起初进行" if not i else "后来又进行" if step.name in seen else "接着进行"
        text = prefix + step.name
        if step.state == "failed":
            text += "，工具报告失败"
        elif step.state == "success" and i and steps[i - 1].state == "failed":
            text += "，工具返回成功状态"
        elif step.state == "success" and i == len(steps) - 1:
            text += "，工具记录为成功"
        parts.append(text + "。")
        seen.add(step.name)
    return "".join(parts)


def describe_flow(raw: dict) -> str:
    """时间不全时只陈述条目排列顺序，不推断重试、修复或任务验收。"""
    tools = raw.get("tools") if type(raw) is dict else None
    if type(tools) is not list or not 2 <= len(tools) <= 100000 or any(type(t) is not dict for t in tools):
        return ""
    steps = [_step(t) for t in tools]
    if all(s.name == _OTHER for s in steps):
        return ""
    timed = all(s.start is not None and s.end is not None and s.end >= s.start for s in steps)
    overlap = feedback = recheck = ""
    if timed:
        steps.sort(key=lambda s: s.start)
        latest_end = steps[0].start
        for s in steps:
            if s.start < latest_end and s.start < s.end:
                overlap = "部分工具的运行时段存在重叠。"
                break
            latest_end = max(latest_end, s.end)
        message = _feedback(raw.get("messages"), steps)
        if message:
            at, label = message
            short = _with_feedback(steps, at, label)
            if 50 <= len(short) <= 130:
                return short
            next_start = next(s.start for s in steps if s.start > at)
            after = _together(s for s in steps if s.start == next_start)
            feedback = "其间用户" + label + "，随后启动的操作是" + after + "。"
        recheck = _recheck(steps)
    result = _route(steps, timed)
    status = "" if recheck and all(s.state == "success" for s in steps) else _result(steps, timed)
    for sentence in (status, feedback, recheck, overlap):
        if len(result) + len(sentence) <= 130:
            result += sentence
    return result
