"""按已登记的会话证据补充活动规模和用量。只输出固定短句，不读取正文。"""
from __future__ import annotations

from .features import _MAX_MESSAGES
from .records import MAX_EVENTS


def _count(row, key, limit=MAX_EVENTS):
    value = row.get(key)
    return value if type(value) is int and 0 <= value <= limit else None


def _share(row, key):
    value = row.get(key)
    return value if type(value) in (int, float) and 0 <= value <= 1 else None


def _band(value, low, middle):
    # 合并 public/research-schema.js 中相邻的档，沿用右闭边界，不按样本排名。
    return "较低" if value <= low else "中等" if value <= middle else "较高"


def _activity(row, led, users, tools):
    notes = []
    # 原生回合计数排除了问卷回填，不受正文扫描上限影响。普通消息不能当成回合。
    if led or row.get("dialogue_scan_limited") is False:
        n = led or users
        subject = "含用户指令的主回合数" if led else "用户消息数"
        notes.append(subject + ("较少" if n <= 3 else "中等" if n <= 8 else "较多"))
    elif row.get("dialogue_scan_limited") is True and users > 8:
        notes.append("仅已扫描部分就有较多用户消息")
    if tools:
        kinds = _count(row, "tool_kind_variety", min(tools, 10))
        notes.append("工具调用量" + _band(tools, 8, 50) + ("，涉及多类工具" if kinds and kinds > 1 else ""))
    elif tools == 0 and row.get("tool_kind_variety") is None:
        notes.append("未见工具调用")
    return "现有记录中，" + "，".join(notes) + "。" if notes else ""


def _correction(row, led, calls):
    # 仅用 after 的相邻回合证据，不把同时加项、换题或纠错措辞归为返工。
    n = _count(row, "after_correction_only_n")
    feedback = _count(row, "after_feedback_n")
    final = _count(row, "after_final_n")
    if not (led and n and feedback and final and n <= feedback <= final <= led and feedback < led):
        return ""
    covered = _count(row, "after_correction_usage_n", n)
    opened = _count(row, "after_correction_open_n", n)
    if covered is None or opened is None or covered + opened > n:
        return ""
    subject = "以纠错开场且未加项的主回合"
    if covered == 0:
        return subject + "缺少可核净用量。" if row.get("after_correction_net_tokens") is None else ""
    net = _count(row, "after_correction_net_tokens", 10**12)
    total = _count(row, "noncache_plus_output", 10**12)
    if not calls or covered > calls or net is None or (total is not None and net > total):
        return ""
    return subject + ("均有可核净用量。" if covered == n else "中，只有部分能核对净用量。")


def _usage(row, turns, calls, correction):
    if row.get("usage_gap_reported") is True:
        return "记录提示整体用量可能不全。" + correction
    if not calls or row.get("usage_gap_reported") is not False:
        return correction
    if turns and (calls < turns or _share(row, "turn_usage_coverage") != 1
                  or _count(row, "usage_discontinuities") != 0 or _count(row, "turns_open") != 0):
        return correction
    if _share(row, "coverage_input") != 1 or _share(row, "coverage_cache_read") != 1:
        return correction
    inputs, cached, outputs = (_count(row, key, 10**12) for key in
                               ("input_tokens", "cache_read_tokens", "output_tokens"))
    if inputs is None or cached is None or cached > inputs:
        return correction
    notes = []
    # 与 workload._work 同口径，保留缓存写入，不加子线程。普通导入只说明所列调用。
    if outputs is not None and inputs + outputs and _share(row, "coverage_output") == 1:
        net = inputs - cached + outputs
        if not turns or _count(row, "noncache_plus_output", 10**12) == net:
            notes.append(("主线程净用量" if turns else "调用净用量") + _band(net, 20_000, 100_000))
    if not correction and inputs and _share(row, "cache_hit_share") == cached / inputs:
        notes.append("缓存读取占输入的比例" + _band(cached / inputs, .25, .75))
    return ("记录中的" + "，".join(notes) + "。" if notes else "") + correction


def turn_note(fields, observed):
    """记录窗口可能在一次执行中途结束。它与中止、恢复、上下文压缩互不替代。"""
    started, completed, aborted, opened, resumed = (
        _count(fields, "turns_" + key) for key in ("started", "completed", "aborted", "open", "resumed"))
    if not started or None in (completed, aborted, opened) or completed + aborted + opened != started:
        return ""
    notes = []
    if opened:
        notes.append("有主回合未见结束或中止标记")
    if resumed and resumed <= started and "中断后恢复" not in observed:
        notes.append("有中断后恢复的记录")
    elif aborted and not any(word in observed for word in ("中止", "中途停止", "中断后恢复")):
        notes.append("有主回合中途停止")
    if _count(fields, "context_compactions"):
        notes.append("发生过上下文压缩")
    return "，".join(notes) + "。" if notes else ""


def activity_sections(fields: dict) -> tuple[str, str]:
    """返回过程、投入补句。仅有登记、无用户输入或孤立的首问不构成交互。"""
    if type(fields) is not dict:
        return "", ""
    # 根目标结算与调用明细是互斥来源，矛盾行不能拼成一次会话。
    if any(fields.get(key) is not None for key in ("value_goal_usd", "value_goal_cny", "value_goal_eur",
                                                    "value_goal_assessment", "value_goal_followup")):
        return "", ""
    turns = _count(fields, "turns_started")
    led = _count(fields, "turns_user_led")
    users = _count(fields, "dialogue_user_messages", _MAX_MESSAGES)
    if fields.get("turns_started") is not None or fields.get("turns_user_led") is not None:
        if not turns or not led or led > turns:
            return "", ""
    elif not users:
        return "", ""
    tools, calls = _count(fields, "tool_calls"), _count(fields, "calls")
    if not tools and not calls:
        assistants = _count(fields, "dialogue_assistant_messages", _MAX_MESSAGES)
        replies = _count(fields, "dialogue_replies", _MAX_MESSAGES)
        if not (users and assistants and users + assistants <= _MAX_MESSAGES
                and replies and replies <= min(users, assistants)):
            return "", ""
    return _activity(fields, led, users, tools), _usage(fields, turns, calls, _correction(fields, led, calls))
