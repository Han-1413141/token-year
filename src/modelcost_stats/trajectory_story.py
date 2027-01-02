"""按时间和证据选取操作转折。所有输出只来自本地固定短语。"""
from __future__ import annotations

import re
from datetime import UTC, datetime
from typing import NamedTuple

from . import patterns
from .features import _CLARIFICATION, _MAX_MESSAGES
from .followup_evidence import _asserted_correction
from .workload import _instant


_KINDS = {
    "search": "资料检索", "web": "网页访问", "browser": "浏览器操作",
    "file": "文件操作", "code": "代码运行", "terminal": "终端操作", "database": "数据库操作",
}
_ACTIONS = {
    "read": "文件读取", "edit": "文件修改", "write": "文件写入", "view": "图像查看",
    "test": "测试", "check": "核查", "verify": "核验", "build": "构建", "lint": "静态检查",
    "search": "检索", "install": "依赖安装", "run": "程序运行", "format": "代码格式化",
}
_FAMILIES = {"computer": "界面操作", "mcp": "外接工具调用", "extension": "扩展工具调用"}
_OTHER = "未分类操作"
_CHECKS = {"测试", "核查", "核验", "构建", "静态检查"}
_EDITS = {"文件修改", "文件写入"}
_STOP = {"failed": "失败", "cancelled": "被取消", "canceled": "被取消",
         "interrupted": "中断", "aborted": "中断"}
_STATES = {"success": "返回成功", **_STOP}
_VERBS = {
    "文件修改": "修改了文件", "文件写入": "写入了文件", "文件读取": "读取了文件",
    "图像查看": "查看了图像", "资料检索": "检索了资料", "检索": "进行了检索",
    "网页访问": "访问了网页", "浏览器操作": "使用了浏览器", "终端操作": "使用了终端",
    "代码运行": "运行了代码", "程序运行": "运行了程序", "依赖安装": "执行了依赖安装",
    "代码格式化": "执行了代码格式化",
}
_EPOCH = _instant(datetime(1970, 1, 1, tzinfo=UTC))
_LIMIT = 230
_REDIRECT = re.compile(
    r"(?:^|[，。！？,;；]|\n)\s*(?:请|接下来|现在)?(?:改为|改成|改做|改用|换个方向|换个方案)"
    r"|^(?:please )?(?:switch to|instead of|change the goal to)\b")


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
    state = _lookup(_STATES, tool.get("status")) or "未记录结果"
    start = _time(tool, "started_at")
    end = _time(tool, "completed_at") or _time(tool, "ended_at")
    duration = tool.get("duration_ms")
    if start is not None and type(duration) is int and 0 <= duration <= 366 * 86400000:
        measured = start + duration * 1000
        end = measured if end is None or end == measured else None
    return _Step(name, state, start, end)


def _names(steps):
    names = list(dict.fromkeys(s.name for s in steps))
    if len(names) <= 2:
        return "和".join(names)
    check = next((name for name in names if name in _CHECKS), None)
    return check + "等多类操作" if check else "多类工具操作"


def _report(steps):
    """同刻有不同结果时保留各自状态，不让其中一次成功概括整组。"""
    by_state = {}
    for s in steps:
        by_state.setdefault(s.state, []).append(s)
    states_by_name = {}
    for state, group in by_state.items():
        states_by_name.setdefault(_names(group), []).append(state)
    return "，".join(name + (states[0] if len(states) == 1 else "有的" + "，有的".join(states))
                    for name, states in states_by_name.items())


def _feedback(messages, begin, end):
    if type(messages) is not list:
        return []
    found = {}
    budget = 262144
    for item in messages[:_MAX_MESSAGES]:
        if type(item) is not dict or item.get("role") != "user":
            continue
        at = (_time(item, "completed_at") or _time(item, "timestamp")
              or _time(item, "recorded_at") or _time(item, "started_at"))
        if at is None or not begin < at < end:
            continue
        if item.get("_answer") is True:
            rank, label = 3, "回答了提问"
        else:
            message, size, cut = patterns._prepare(item, "unknown")
            budget -= size
            if cut or budget < 0 or not message.text:
                continue
            flags = patterns._flags(message)
            asserted = not (patterns._HYPOTHETICAL.search(message.text) or re.search(r"[?？]", message.text))
            if asserted and flags["new_goal"]:
                rank, label = 1, "提出了新的目标"
            elif flags["correction"] and _asserted_correction(message.text):
                rank, label = 1, "指出了错误或遗漏"
                if flags["expansion"]:
                    label += "并追加了要求"
            elif asserted and _REDIRECT.search(message.text):
                rank, label = 2, "调整了要求"
            elif asserted and _CLARIFICATION.match(message.text):
                rank, label = 2, "进一步说明了要求"
            elif flags["stop"]:
                rank, label = 2, "要求暂停"
            elif flags["verification"]:
                rank, label = 3, "要求核验"
            elif flags["expansion"]:
                rank, label = 3, "追加了要求"
            else:
                continue
        key = (rank, label)
        found[key] = max(found.get(key, 0), at)
    ranked = sorted((rank, at, label) for (rank, label), at in found.items())
    return [(at, label) for _, at, label in ranked[:2]]


def _parallel(steps):
    """选取实际重叠的阶段，不把首尾相接或零时长当成并行。"""
    active = steps[0]
    same = None
    for step in steps:
        if step is not active and step.start < active.end and step.start < step.end:
            if step.name != active.name:
                return step.start, _names((active, step)) + "在时间上有重叠"
            same = (step.start, "")
        if step.end > active.end:
            active = step
    return same


def _recheck(steps, edit):
    # 工具类别相同只说明前后都做过这类操作，检查对象和用例可能不同。
    if not edit:
        return None
    before = {}
    after = {}
    for s in steps:
        if s.name not in _CHECKS and s.name not in ("代码运行", "程序运行"):
            continue
        if s.end < edit.start:
            if s.name not in before or s.end > before[s.name].end:
                before[s.name] = s
        elif s.start > edit.end and s.name in before:
            if s.name not in after or s.end > after[s.name].end:
                after[s.name] = s
    if after:
        last = max(after.values(), key=lambda s: (s.name in _CHECKS, s.end))
        return before[last.name], last


def _activity(step):
    if step.state == "返回成功" and step.name in _VERBS:
        return "助手" + _VERBS[step.name]
    return step.name + step.state


def _next(stopped, group, timed, overlap):
    step = group[0]
    if not timed:
        return "下条记录是" + step.name + "，" + step.state
    if overlap or len(group) > 1:
        previous = {s.state for s in stopped}
        result = {s.state for s in group}
        what = next(iter(previous)) if len(previous) == 1 else "出现异常"
        if len(result) > 1:
            return what + "后同时启动的操作中，" + _report(group)
        response = "工具" + step.state
        if result == previous == {"失败"}:
            response = "工具再次报告失败"
        return what + "后最早启动的是" + _names(group) + "，" + response
    if step.state == "返回成功" and step.name in _VERBS:
        if step.name in _EDITS:
            return "助手随后" + _VERBS[step.name]
        return "随后" + _VERBS[step.name] + "，工具返回成功"
    return "随后" + _report(group)


def _interruption(steps, stop, timed, overlap, feedback, note):
    stopped = [s for s in steps if s.end == stop and s.state in _STOP.values()]
    # 首个新动作按启动时间选择，不把在途工具的回执当成新动作。
    later = [s for s in steps if s.start > stop]
    if not later:
        note(1, stop, _report(stopped) + "，此后没有看到新启动的工具", stopped)
        return
    first = later[0]
    group = [s for s in later if s.start == first.start]
    same = len(stopped) == len(group) == 1 and stopped[0].name == first.name
    if (timed and len(later) > 1 and not any(at > first.start for at, _ in feedback)
            and all(s.name == first.name and s.state == first.state for s in later)):
        group = later
        text = "随后启动的多次" + first.name + "均" + first.state
    elif timed and same:
        text = "接着启动的同类操作" + first.state
    else:
        text = _next(stopped, group, timed, overlap)
    at = max(s.end for s in group)
    between = any(stop < t < at for t, _ in feedback)
    if timed and same and not between and not any(
        stop < s.end < at and (s.name in _CHECKS or s.name in _EDITS) and s.name != first.name
        for s in steps
    ):
        note(0, stop, _report(stopped) + "，" + text, stopped + group)
    else:
        if timed and len(group) == 1 and any(first.start < t < at for t, _ in feedback):
            text = "当时已经启动的" + _report(group)
        note(1, stop, _report(stopped), stopped)
        note(0, at, text, group)


def _last(group, timed, overlap):
    if not timed:
        return "最后一条记录是" + group[0].name + "，" + group[0].state
    if len(group) > 1:
        return "最后同时返回的结果中，" + _report(group)
    if overlap:
        step = group[0]
        result = "成功" if step.state == "返回成功" else step.state
        return "最后返回的" + step.name + result
    return "最后一次" + _report(group)


def _compose(facts, timed):
    # 按重要性分配篇幅，再按原时间讲述。只舍弃整句。
    prefix = "" if timed else "按记录顺序，"
    left = _LIMIT - len(prefix)
    chosen = []
    for order, (_, at, text) in sorted(enumerate(facts), key=lambda item: item[1][0]):
        if len(text) + 1 <= left:
            chosen.append((at, order, text))
            left -= len(text) + 1
    story = prefix + "".join(text + "。" for _, _, text in sorted(chosen))
    return "记录显示，" + story if len(story) < 12 else story


def describe_flow(raw: dict) -> str:
    """仅依据同一条任务记录。计时不全时只按条目排列，不推断复查或响应。"""
    tools = raw.get("tools") if type(raw) is dict else None
    if type(tools) is not list or not 1 <= len(tools) <= 100000 or any(type(t) is not dict for t in tools):
        return ""
    steps = [_step(t) for t in tools]
    if all(s.name == _OTHER for s in steps):
        return ""
    if len(steps) == 1:
        item = steps[0]
        if item.state in _STOP.values() or (item.name in _CHECKS and item.state == "返回成功"):
            return "工具记录显示，" + _report(steps) + "。"
        return ""

    timed = all(s.start is not None and s.end is not None and s.end >= s.start for s in steps)
    if timed:
        steps.sort(key=lambda s: s.start)
    else:
        steps = [s._replace(start=i, end=i) for i, s in enumerate(steps)]
    end = max(s.end for s in steps)
    feedback = _feedback(raw.get("messages"), steps[0].start, end) if timed else []
    overlap = _parallel(steps) if timed else None
    same_start = timed and steps[0].start == steps[-1].start
    first = steps[0]
    if not feedback and not same_start and all(s.name == first.name and s.state == first.state for s in steps):
        if overlap:
            return "多次" + first.name + "有重叠，均" + first.state + "。"
        return "记录中的多次" + first.name + "均" + first.state + "。"

    facts, covered = [], set()

    def note(priority, at, text, group=()):
        facts.append((priority, at, text))
        covered.update(group)

    edit = max((s for s in steps if s.name in _EDITS and s.state == "返回成功"),
               key=lambda s: s.end, default=None)
    pair = _recheck(steps, edit) if timed else None
    stop = min((s.end for s in steps if s.state in _STOP.values()), default=None)
    if same_start:
        name = _names(steps)
        if all(s.name == steps[0].name for s in steps):
            name = "多次" + name
        note(2, steps[0].start, name + "的启动时刻相同")
    elif overlap and overlap[1]:
        note(3, *overlap)

    if stop is not None and stop < end:
        _interruption(steps, stop, timed, overlap, feedback, note)

    # 末次明确检查和末次工具结果分别保留。读文件成功不能覆盖测试失败。
    checks = [s for s in steps if s.name in _CHECKS]
    if pair and not overlap and not feedback and stop is None and all(s.state == "返回成功" for s in pair):
        before, after = pair
        note(0, after.end, "文件改动前的" + _report([before]) + "，改动后最后一次" +
             after.name + "也返回成功", [before, edit, after])
    final = [s for s in steps if s.end == end and s not in covered]
    if final:
        pending = overlap and (same_start or final[0].start < steps[-1].start)
        note(0, end, _last(final, timed, pending), final)
    if checks:
        latest = max(s.end for s in checks)
        known = max((s.end for s in checks if s.state != "未记录结果"), default=None)
        # 末次检查没有结果时，另保留上次有明确结果的检查。
        moments = (latest,) if known in (latest, None) else (known, latest)
        for at in moments:
            group = [s for s in checks if s.end == at and s not in covered]
            if group:
                if pair and pair[0] in group:
                    lead = "文件改动前，"
                elif at != latest:
                    lead = "较早的"
                else:
                    lead = "最后一项检查中，" if timed else "最后一条检查记录中，"
                note(0, at, lead + _report(group), group)

    if pair:
        before, after = pair
        if before not in covered:
            note(1, before.end, "文件改动前，" + _report([before]), [before])
        if after not in covered:
            note(1, after.end, "文件改动后，" + _report([after]), [after])
    if edit and edit not in covered:
        note(1, edit.end, _activity(edit), [edit])

    for at, label in feedback:
        during = any(s.start < at < s.end for s in steps)
        note(2, at, ("工具运行期间，用户" if during else "用户") + label)
        start = next((s.start for s in steps if s.start > at), None)
        if start is not None:
            group = [s for s in steps if s.start == start]
            # 已出现过的普通工具名不能说明用户改了什么。
            seen_names = {s.name for s in covered}
            if not any(s.name in seen_names for s in group):
                note(3, start, "接下来启动的是" + _names(group), group)

    if not same_start and (not overlap or first.end < steps[1].start):
        seen = {(s.name, s.state) for s in covered}
        if (first.name, first.state) not in seen and first.name != _OTHER:
            note(4, first.end, _activity(first))
        if not overlap and not checks and not edit and all(s.name == first.name for s in covered):
            switch = next((s for s in steps if s.name not in (first.name, _OTHER)), None)
            if switch:
                note(4, switch.end, _activity(switch))
    return _compose(facts, timed)
