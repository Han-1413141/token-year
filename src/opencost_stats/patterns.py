"""原生回合内的追加与相邻回合间的反馈。只返回封闭统计量，不跨会话追踪。"""
from __future__ import annotations

import re
from dataclasses import dataclass
from typing import TYPE_CHECKING

from .context_signals import _RULES as _CONTEXT
from .dialogue import _ASSISTANT, _QUESTION
from .features import (
    _CORRECTION, _FEATURE_RULES, _FIRST_CHARS, _MAX_MESSAGES, _REFERENCE,
    _positive_segments, _read, _rule,
)
from .intent import _CODE_LINE, _RULES as _INTENT
from .redaction import instruction_text, redact_text
from .requirements import _RULES as _REQUIREMENTS

if TYPE_CHECKING:
    from .native import Turn


FIELDS = {}


def _field(key, title, definition, use, unit="次"):
    FIELDS["pattern_" + key] = (title, definition, use, unit, None)


_field("scan_limited", "工作方式扫描受限",
       "最多看前 512 条消息，每条最多 128 块及 16384 字符，总计 262144 字符。超长消息不判读，超出总量的回合整体跳过。",
       "识别统计不完整的记录。", "布尔")
_FEEDBACK = {
    "correction": ("明确纠错", "指出写错、遗漏、理解有误或不符合要求", "检查哪些工作需要返工。"),
    "expansion": ("明确加项", "要求顺便增加、另做一项或再提供一份成果", "区分新增工作和纠错。"),
    "approval": ("明确同意", "明示同意、授权或按方案执行，不能用来判断权限", "了解需要用户决定的环节。"),
    "continue_only": ("单独要求继续", "整条纯文字仅要求继续或接着做", "观察需要用户推动的频率。"),
    "progress": ("询问进度", "问进展、剩余时间或是否完成", "判断何时需要进度反馈。"),
    "stop": ("叫停或暂缓", "明确要求暂停、停止或先等一下", "识别需要暂停执行的情况。"),
}
for _prefix, _label, _scope in (
    ("mid", "回合内追加", "同一回合首条之后的普通用户消息"),
    ("next", "下一回合开头", "相邻两个回合均有普通用户消息时，后一回合的首条普通用户消息"),
):
    _field(_prefix + "_n", _label + "可观察数", _scope + "，排除问答回填和截断消息。", "作为材料线索的分母。")
    _field(_prefix + "_text_n", _label + "可读指令数", _scope + "，排除问答回填、截断及无可分析指令的消息。",
           "作为各类反馈措辞的分母，各类可重叠。")
    _field(_prefix + "_material", _label + "带材料", _scope + "，有附件类型、链接、代码围栏或材料起始标记，排除截断。",
           "观察何时补入材料，不判断内容或可访问性。")
    for _key, (_title, _condition, _use) in _FEEDBACK.items():
        _field(_prefix + "_" + _key, _label + _title, _scope + "中可读指令" + _condition + "，每条至多一次。", _use)

_field("next_reference", "下一回合承接旧工作", "下一回合可读首条提及上次、前版、继续或恢复，排除否定语段。",
       "识别明确依赖先前工作的开场。")
_field("next_new_goal", "下一回合明示换目标", "下一回合可读首条以新任务、换个问题、另一个需求等提示开头。",
       "区分用户明示的新目标和一般追问。")
_field("next_repeat_n", "可比较的相邻开场", "相邻回合的首条普通用户消息均为完整、无需屏蔽的纯文字，合并空白后各至少 12 字符。",
       "作为重复发起的分母。")
_field("next_repeat", "相邻回合重复发起", "可比较的两条开场忽略大小写、合并空白后相同，不比较中间追加。",
       "估计完整指令再次发送的频率，不推断原因。")

_CONDITIONS = {
    "constraint": ("限定条件", "必须、禁止、数量限制或限定工作范围"),
    "acceptance": ("验收标准", "验收、期望输出、通过标准"),
    "format": ("输出形式", "表格、列表、指定格式或模板"),
    "verification": ("核验要求", "正向要求检查、复核、验证或运行测试"),
}
for _key, (_title, _condition) in _CONDITIONS.items():
    _field("late_" + _key + "_n", "可观察后补" + _title,
           "同回合首条和至少一条追加有完整可读指令，首条未提及" + _condition + "。排除问答回填。",
           "作为后补" + _title + "的回合分母。")
    _field("late_" + _key, "追加才提到" + _title,
           "首条可读指令未提及" + _condition + "，同回合普通追加指令提及，每回合至多一次。",
           "判断哪些要求可以提前说明。")

_field("verify_requests", "提出核验的回合", "至少一条普通用户指令正向要求核验，同回合只计一次。",
       "观察核验需求的覆盖面。")
_field("verify_final_n", "有可读最终答复的核验回合", "提出核验的回合自然结束，末条消息是完整可读的最终答复。",
       "作为核验反馈的分母，排除中断和仍在执行的回合。")
_field("verify_report", "要求核验后报告检查", "可读最终答复出现已核对、已验证、测试通过或失败等完成性措辞。",
       "衡量主动核验要求得到文字反馈的频率，不判断通过或真实性。")
_field("verify_unchecked", "要求核验后说明未检查", "可读最终答复明确说明无法或尚未核验、测试等，可与已报告部分核验同时计入。",
       "识别需要补充验证的工作。")
_field("verify_followup_n", "报告核验后可观察反馈", "报告检查的回合紧邻下一回合，且后者有可读的普通用户首条指令。",
       "作为核验后再请求的分母。")
_field("verify_again", "报告核验后再次要求检查", "报告检查后紧邻下一回合的普通首条指令又提出核验，不判断是否同一对象。",
       "观察复查需求。")
_field("verify_followup_correction", "报告核验后出现纠错", "报告检查后紧邻下一回合的普通首条指令明确指出错误或遗漏。",
       "定位核验后仍有纠错措辞的场景，不推断错误归属。")
_field("async_turns", "含异步消息的回合", "至少有一条明确标记为异步的助手消息，含通知。", "作为异步回合同现统计的分母。")
_field("async_with_answer", "异步与回填同现", "同回合出现异步消息和非空结构化回答，不要求相邻或一一对应。",
       "估计异步沟通中有问答记录的回合数。")
_field("async_question_n", "有后文的异步提问", "可读的异步助手消息中有疑问或请求澄清的措辞，且同回合还有后续消息。",
       "作为相邻回复的观察分母，排除末尾截断。")
_field("async_answer_next", "异步提问后紧接问答回填", "有后文的异步提问后紧接结构化用户答复，忽略工具和进度消息。",
       "观察结构化作答，不判断是否答到问题。")
_field("async_direct_next", "异步提问后紧接普通消息", "有后文的异步提问后紧接普通用户消息，忽略工具和进度消息。",
       "区分自由输入与结构化回填，不判断是否答到问题。")


_EXPAND = _rule(
    r"(?:另外|顺便|同时|还要|再)(?:请|也|再|帮我|给我){0,3}(?:加上|增加|加一|加个|补一|补个|附上|包含|包括|"
    r"(?:做|写|生成|提供|画|给|导出)(?:一|个|两|多|另一))|(?:另外|顺便|同时)(?:也|再|帮我)?(?:做|写|提供|查|分析|生成|加)",
    r"(?:also|additionally) (?:please )?(?:add|include|make|create|write|do|provide|check|generate|export)|"
    r"(?:add|include|make|create|provide) (?:one more|another)|one more (?:thing|task|requirement)")
_APPROVE = _rule(
    r"^(?:我)?(?:同意|批准|授权|确认)(?:了|执行|按.{1,16}做|采用|使用|提交|发布|你.{1,16})?$|"
    r"^就按.{1,16}(?:来|办|做|执行)$|^可以(?:执行|提交|发布|按.{1,16}做)$",
    r"^(?:i (?:agree|approve|authorize|confirm)|approved|confirmed|you have my approval|go with (?:option .{1,8}|the plan))$")
_CONTINUE = re.compile(
    r"(?:请|你|好的?[,， ]*)?(?:继续(?:吧|做|执行|推进|完成|处理|往下做)?|接着(?:做|来|写|说|往下做)|往下做|"
    r"(?:please )?(?:continue|keep going|go on|proceed|carry on|go ahead))[。.!！ ]*")
_PROGRESS = _rule(
    r"(?:现在|目前|当前)?(?:进度|进展)(?:如何|怎么样|怎样|到哪|呢|咋样|[?？])|(?:到哪一步|还要多久|还需多久|"
    r"做好了?吗|做完了?吗|完成了?吗|搞定了?吗|好了吗)|(?:汇报|说下|告诉我|看一下)(?:一下|现在的|当前的)?进度",
    r"how (?:is it going|far along|much longer)|are you (?:done|finished)|status update|what(?:'s| is) (?:the )?(?:status|progress)")
_STOP = _rule(
    r"^(?:你|请)?(?:先|暂时|马上|立即)?(?:停一下|停下|暂停|停止|停一停|停|等等|等一下|别继续|不要继续|不用继续|别做了)(?:执行|操作|任务|了|吧)?$",
    r"^(?:please )?(?:stop|pause|hold on|wait|don't continue|do not continue)(?: now| for now| here)?$")
_NEW = _rule(
    r"^(?:现在|接下来|再|我有)?(?:新(?:的|一个)?(?:任务|问题|目标|需求)|换(?:一)?个(?:任务|问题|目标|话题)|另一个(?:问题|任务|需求))",
    r"^(?:now )?(?:new (?:task|goal|question|topic)|another (?:task|question)|switch topics|different question)")
_CHECK = _rule(
    r"(?:请|请你|帮我|务必|需要|必须|再次|重新|再|先|实际|自行|你来)(?:验证|核验|核对|检查|校验|复核|自查|复测)"
    r"(?:结果|报告|数据|环境|文件|方案|代码|计划|用例)|"
    r"(?:^|请|帮我|你|记得|需要|要求|务必|必须|再|再次|重新|先|并|也|实际|自行|去|后|和|要|做一下|做一次|执行|运行|跑|跑一遍)"
    r"(?:一下|一遍|一次|下|所有|全部|单元|回归)?(?:验证|核验|核对|检查|校验|复核|自查|测试|验算|查证|复现|跑通|复测)"
    r"(?!结果(?!是否|有无|对不对)|报告|框架|用例|数据|环境|失败|通过|了|过|文件|方案|代码|计划|集)",
    r"(?:^|please |can you |could you |must |just |and |also |then |re-)(?:verify|validate|double[ -]check|check|retest|"
    r"test(?! (?:data|cases?|files?|results?|suite|reports?|plan))|run (?:the |all |unit |regression ){0,3}tests?)")
_REPORT = _rule(
    r"(?:已(?:经)?(?:完成|实际|成功)?(?:核验|核对|检查|测试|验证|复测|复核|跑通)|"
    r"(?:核验|检查|测试|验证|核对|复核)了|(?:测试|用例|检查|校验|验证)(?:均|全部|已|都|未|没有|不|均已|全部已|已全部|全部都)?(?:通过|失败))",
    r"(?:i|we) (?:have )?(?:checked|verified|tested|validated|ran (?:the |all |unit ){0,3}tests?)|"
    r"(?:tests?|checks?|validation|test suite) (?:all )?(?:passed|failed|succeeded)|\d+ (?:tests? )?(?:passed|failed)")
_UNCHECKED = _rule(
    r"(?:未能|未|没能|没有|无法|不能|没法|还没|没)(?:实际|进行|完成|运行|做|跑|做过|执行){0,2}(?:验证|核实|测试|检查|核验|复测|复核|核对|单元测试|回归测试)",
    r"(?:unable to|cannot|can't|could not|couldn't|did not|didn't|haven't|have not) (?:verify|validate|check|test|run (?:the )?tests?)|"
    r"not (?:yet )?(?:tested|verified|checked)|tests? (?:were )?not run")
_REPORT_DOUBT = _rule(
    r"并非|并不是|不代表|不能说|未说|没有说|没有证据|无证据|不清楚|尚不明确|不确定|是否|"
    r"(?:尚未|没有|还未|未能|无法|不能|未)(?:确定|确认|断言|认定|保证|证明|声称)",
    r"no evidence|unclear|uncertain|not sure|whether|does not mean|"
    r"(?:cannot|can't|could not|couldn't|did not|didn't|never|not) (?:say|claim|confirm|prove|know|tell)")
_REPORT_PENDING = re.compile(r"^\s*(?:与否|了?吗|了?么|了?没|仍?未知|尚?待确认|尚?待核实|还是失败)")
_HYPOTHETICAL = _rule(r"如果|假如|假设|若是|万一|以免|避免|防止", r"if|unless|avoid|prevent")
_NOT_CORRECTION = _rule(
    r"并没|并非|没有错|是否|不要|别再|别把|有没|哪里|检查|核对|找出",
    r"not wrong|what (?:is|went) wrong|where|whether|check|find (?:the|any)")
_ALSO_CORRECTION = _rule(
    r"(?:你|这里|这|结果|内容|答案|理解|方向|格式|结论)(?:是错的|有遗漏|搞反了)|你(?:漏掉|误解|弄错)",
    r"you got .{1,12} wrong")
_CLAUSES = re.compile(r"[,，。;；!?！？\n]+|\.(?:\s|$)")


@dataclass(repr=False)
class _Message:
    kind: str
    text: str = ""
    material: bool = False
    plain: bool = False


def _prepare(message, fallback):
    if message.get("_answer"):
        # 问题、备选项及回答都不进入指令分类，也不影响首条指令的位置。
        return _Message("answer"), 0, False
    kind = "direct" if message.get("role") == "user" else message.get("_phase", fallback)
    raw, media, cut = _read(message.get("content"), _FIRST_CHARS)
    if cut or len(raw) > _FIRST_CHARS:
        return _Message("cut" if kind == "direct" else "unknown"), len(raw), True
    source = raw.lower().strip()
    body = instruction_text(source)
    text = "\n".join(line for line in body.splitlines() if not _CODE_LINE.match(line.strip()))
    if not any(c.isalnum() for c in text):
        text = ""
    material = media or (kind == "direct" and bool(_REFERENCE.search(redact_text(source))))
    return _Message(kind, text, material, not material and source == text), len(raw), False


def _flags(item):
    text = item.text
    clauses = [s.strip() for s in _CLAUSES.split(text) if s.strip()]
    statements = [s for s in clauses if not _HYPOTHETICAL.search(s)]
    positive = [part.strip() for s in statements for part, _ in _positive_segments(s) if part.strip()]
    return {
        "correction": any((_CORRECTION.search(s) or _ALSO_CORRECTION.search(s))
                          and not _NOT_CORRECTION.search(s) for s in statements),
        "expansion": any(_EXPAND.search(s) for s in positive),
        "approval": not re.search(r"[?？]", text) and any(_APPROVE.search(s) for s in statements),
        "continue_only": item.plain and bool(_CONTINUE.fullmatch(text)),
        "progress": bool(_PROGRESS.search(text)),
        "stop": any(_STOP.search(s) for s in statements),
        "reference": any(_CONTEXT["context_prior_work"].search(s) for s in positive),
        "new_goal": bool(_NEW.search(text)),
        "constraint": bool(_FEATURE_RULES["has_constraints"].search(text) or _REQUIREMENTS["workflow_scope_fence"].search(text)),
        "acceptance": bool(_FEATURE_RULES["has_acceptance"].search(text)),
        "format": bool(_FEATURE_RULES["has_format"].search(text) or _INTENT["require_template"][1].search(text)),
        "verification": any(_CHECK.search(s) for s in positive),
    }


def _fallback(turn):
    # 老版只有回合计数，无法把多条助手消息逐一配对。
    if sum(m.get("role") == "assistant" for m in turn.messages) == 1:
        pair = (turn.counts.get("async_messages", 0), turn.counts.get("final_messages", 0))
        if pair == (1, 0):
            return "async"
        if pair == (0, 1):
            return "final"
    return "unknown"


def _observe(result, key, hit):
    result[key] = (result[key] or 0) + int(hit)


def _feedback(result, prefix, item, flags):
    if item.kind == "cut":
        return
    _observe(result, prefix + "_n", True)
    _observe(result, prefix + "_material", item.material)
    _observe(result, prefix + "_text_n", bool(flags))
    if flags:
        for name in _FEEDBACK:
            _observe(result, prefix + "_" + name, flags[name])


def _async(result, messages, counts):
    present = counts.get("async_messages", 0) > 0 or any(m.kind == "async" for m in messages)
    _observe(result, "async_turns", present)
    if present:
        _observe(result, "async_with_answer", counts.get("answered_items", 0) > 0 or any(m.kind == "answer" for m in messages))
    for left, right in zip(messages, messages[1:]):
        if left.kind != "async" or not left.text:
            continue
        question = _QUESTION.search(left.text) or _ASSISTANT["clarification_requests"][-1].search(left.text)
        _observe(result, "async_question_n", bool(question))
        if question:
            _observe(result, "async_answer_next", right.kind == "answer")
            _observe(result, "async_direct_next", right.kind in ("direct", "cut"))


def _verification(result, direct, messages, state):
    requested = any(flags.get("verification") for _, flags in direct)
    if any(flags for _, flags in direct):
        _observe(result, "verify_requests", requested)
    if not requested:
        return False
    final = messages[-1]
    observable = state == "completed" and final.kind == "final" and bool(final.text)
    _observe(result, "verify_final_n", observable)
    if not observable:
        return False
    # 保留问号，避免把“测试通过？”或“不能确认测试通过”当作已核验。
    clauses = [s.strip() for s in re.split(r"[,，。;；!！\n]+|\.(?:\s|$)|(?<=[?？])", final.text)
               if not _HYPOTHETICAL.search(s) and not s.rstrip().endswith(("?", "？"))]
    report = False
    for clause in clauses:
        statement = _UNCHECKED.sub(" ", clause)
        doubt = _REPORT_DOUBT.search(statement)
        if doubt:
            statement = statement[:doubt.start()]
        if any(not _REPORT_PENDING.match(statement[hit.end():]) for hit in _REPORT.finditer(statement)):
            report = True
            break
    _observe(result, "verify_report", report)
    _observe(result, "verify_unchecked", any(_UNCHECKED.search(s) for s in clauses))
    return report


def _adjacent(result, previous, reported, item, flags):
    _feedback(result, "next", item, flags)
    if reported:
        _observe(result, "verify_followup_n", bool(flags))
    if flags:
        _observe(result, "next_reference", flags["reference"])
        _observe(result, "next_new_goal", flags["new_goal"])
        if reported:
            _observe(result, "verify_again", flags["verification"])
            _observe(result, "verify_followup_correction", flags["correction"])
    before, now = (" ".join(m.text.split()) for m in (previous, item))
    comparable = previous.plain and item.plain and min(len(before), len(now)) >= 12
    _observe(result, "next_repeat_n", comparable)
    if comparable:
        _observe(result, "next_repeat", before == now)


def _within(result, direct):
    first = direct[0][1]
    later = []
    for item, flags in direct[1:]:
        _feedback(result, "mid", item, flags)
        if flags:
            later.append(flags)
    if first and later:
        for key in _CONDITIONS:
            _observe(result, "late_" + key + "_n", not first[key])
            if not first[key]:
                _observe(result, "late_" + key, any(row[key] for row in later))


def extract(turns: list[Turn], families: dict | None = None) -> dict:
    """仅看主回合。子代理没有独立的用户输入，不参与反馈统计。"""
    result = {key.removeprefix("pattern_"): None for key in FIELDS}
    if not turns:
        return dict.fromkeys(FIELDS)
    result["scan_limited"] = False
    remaining, chars = _MAX_MESSAGES, 262144
    previous, reported = None, False
    for turn in turns:
        if len(turn.messages) > remaining:
            result["scan_limited"] = True
            break
        remaining -= len(turn.messages)
        fallback = _fallback(turn)
        messages = []
        for message in turn.messages:
            item, size, cut = _prepare(message, fallback)
            chars -= size
            result["scan_limited"] |= cut
            if chars < 0:
                break
            messages.append(item)
        if chars < 0:
            result["scan_limited"] = True
            break
        _async(result, messages, turn.counts)
        direct = [(m, _flags(m) if m.text else {}) for m in messages if m.kind in ("direct", "cut")]
        if not direct:
            previous, reported = None, False
            continue
        first, flags = direct[0]
        _observe(result, "next_n", False)
        _observe(result, "mid_n", False)
        if previous:
            _adjacent(result, previous, reported, first, flags)
        _within(result, direct)
        reported = _verification(result, direct, messages, turn.state)
        previous = first
    return {"pattern_" + key: value for key, value in result.items()}
