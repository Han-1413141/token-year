"""Closed-domain, offline dialogue observations. No persisted content or signatures."""

from __future__ import annotations

import re

from .features import (
    _CLARIFICATION, _CORRECTION, _FEATURE_RULES, _MAX_MESSAGES, _read, _rule, _size,
)
from .redaction import instruction_text, split_fences, without_links

_PER_MESSAGE = 8192
_TOTAL = 262144
_SPEAKERS = ("user", "assistant")
_SHAPES = ("json", "code", "table", "list", "heading", "plain", "media")
_SIZES = ("xs", "s", "m", "l", "xl")
_PREFIX = "dialogue_"

# Rules apply at most once per message, and a message can match several rules.
_USER = {
    "corrections": (
        "用户纠错", "指出错误、遗漏、未按要求或仍然失败", "定位返工较多的任务",
        _CORRECTION),
    "supplements": (
        "用户补充", "出现补充信息、澄清原意或进一步说明的表述", "统计首轮后新增的说明",
        _CLARIFICATION),
    "expansions": (
        "扩大范围", "出现另外再做、顺便增加、同时加入等追加任务的表述", "区分新增工作和原任务返工",
        _rule(r"(?:再|另|顺便|同时|还要)(?:帮我|给我|请|也)?(?:加|做|写|补|提供|生成|给|算|分析|查|包括|包含)|"
              r"另外.{0,12}(?:要|请|把|做|加)|还需要|也要|增加一|加上",
              r"(?:also|additionally|as well as) (?:please |can you )?(?:add|include|give|make|write|create|do|provide|check|generate)|add (?:an? |another |the )|one more (?:thing|task|requirement)")),
    "redos": (
        "要求重做", "明确要求重试、重写、重新生成或从头开始", "区分重新执行与继续执行",
        _rule(r"(?<!不要)(?<!不用)(?<!无需)(?:重做|重写|重来|重试|重新(?:做|写|生成|回答|算|跑|分析|开始|整理)|再试一次|从头(?:开始|来|做))",
              r"(?<!don't )(?<!do not )(?:redo|rewrite|regenerate|retry|try again|start (?:again|over|from scratch)|do (?:it|this) again)")),
    "continuations": (
        "要求继续", "出现继续、接着、下一步或继续执行等短语", "观察需要用户推动继续的频率",
        _rule(r"(?<!不要)(?<!不用)(?<!别)(?<!无需)(?:继续|接着(?:来|做|写|说|往下)|往下(?:写|说|做)|下一步)",
              r"(?<!don't )(?<!do not )(?:continue|keep going|go on|proceed|next step|carry on|go ahead)")),
    "confirmations": (
        "用户明确确认", "明确同意、确认选择或授权按方案执行，排除单独的语气词和致谢，不代表验收",
        "统计用户参与决策的次数",
        _rule(r"(?<!不)(?<!没)(?:我确认|我同意|我选(?:择)?|确认(?:选择|执行|使用|采用|按)|就按.{0,16}(?:做|执行|来|办|方案)|"
              r"同意(?:方案|使用|执行|按))|^(?:确认|同意|批准)[。！! ]*$",
              r"i (?:agree|approve|confirm|choose|authorize)|you have my approval|go with (?:option|the plan)|confirmed|approved")),
    "narrowings": (
        "缩小范围", "明确只做部分工作、取消某项或限制处理范围", "识别执行范围收缩",
        _rule(r"只(?:需|要|用|保留|做|改|看|处理|写|输出|检查|分析)|仅(?:限|需|保留|做|改|处理)|缩小范围|先不做|不用再|去掉|取消|别动其他",
              r"only (?:need|do|keep|change|edit|focus|include|show|give|return|use|work)|focus only|limit (?:it|this|the scope) to|skip|leave out|remove|drop the")),
    "format_changes": (
        "要求改变格式", "出现改为、换成、转换等动作并指定表格、列表、数据格式或文档形式",
        "识别后续转格式工作",
        _rule(r"(?:改(?:成|为|用)|换(?:成|为)|转(?:换)?(?:为|成)|重新排版|改下格式|调整格式).{0,18}"
              r"(?:表格|列表|清单|段落|大纲|分点|格式|文档|代码块|纯文本|json|csv|markdown|pdf|word|xml|yaml|latex|ppt)|"
              r"改下格式|换个格式|调整格式|重新排版",
              r"(?:convert|change|switch|reformat|turn|instead use|make it).{0,30}(?:table|list|paragraph|plain text|format|bullets?|json|csv|markdown|pdf|word|xml|yaml|latex)|change the format")),
    "verification_requests": (
        "后续要求核验", "出现核验、测试、检查、复核等相关词", "观察后续核验需求",
        _FEATURE_RULES["has_verification_request"]),
    "shorten_requests": (
        "要求精简", "出现缩短、精简或删减细节的请求", "观察用户对回答长度的调整方向",
        _rule(r"精简|简短|简洁|短一点|短些|说重点|少写|缩短|压缩到|太长",
              r"shorter|shorten|more concise|too long|less detail|make it brief|keep it short")),
    "detail_requests": (
        "要求展开", "出现展开说明、细化、更多细节或详细解释等请求", "观察进一步解释的需求",
        _rule(r"详细(?:一?点|些|说明|解释|展开|说)|展开(?:说|讲|说明|一点)|细化|具体一?点|多写|再解释|更多细节",
              r"more details?|more specific|elaborate|explain further|expand on|go deeper|more in.depth|more detailed")),
}

_QUESTION = _rule(r"[?？]|(?:怎么|为什么|为何|能否|是否|哪(?:一|个|些|种)|什么).{0,36}(?:$|[。！])",
                  r"^(?:why|how|what|which|when|where|can you|could you|would you|do you|is it)")
_ASSISTANT = {
    "assistant_questions": (
        "助手提问", "出现问号或常见中英文疑问句式", "观察助手提问频率", _QUESTION),
    "clarification_requests": (
        "助手请求澄清", "明确请求用户补充、澄清、选择、确认或说明偏好", "估计需要向用户索取信息的频率",
        _rule(r"(?:请|麻烦|能否|能不能|可以|需要你|想请你|方便)(?:你|您)?(?:先|再|帮我|进一步|具体)?"
              r"(?:确认|明确|补充|告诉我|提供|选择|选一个|说明|澄清)|(?:你|您)(?:是想|希望|想要|需要|更喜欢|倾向于|指的是|想选).{0,60}[?？吗呢]|"
              r"你选哪|选哪(?:一|个|种)|哪(?:一|个|种).{0,10}更合适",
              r"(?:can you|could you|please|would you|will you|i need you to) (?:please )?(?:clarify|confirm|choose|select|tell me|provide|share|specify|explain)|"
              r"(?:which|what).{0,28}(?:do you|would you|should i)|do you (?:mean|want|prefer)|would you (?:like|prefer)|should i (?:use|choose|include)")),
    "verification_statements": (
        "助手报告核验", "出现已检查、测试通过或失败、已运行等完成性表述，不验证说法真假",
        "观察回答是否提及核验结果",
        _rule(r"已(?:经)?(?:完成|成功)?(?:核验|检查|测试|核对|运行|验证|复现|复核|执行|跑过)|(?:检查|验证|核对|测试|运行|复现)了|"
              r"(?:项?测试|用例|检查|校验|验证).{0,8}(?:通过|失败)|通过了.{0,10}测试",
              r"(?:i|we) (?:have )?(?:checked|verified|tested|ran|validated|reproduced)|(?:tests?|checks?|validation|test suite) (?:all )?(?:passed|failed|succeeded)|"
              r"\d+ (?:tests? )?(?:passed|failed)|verified (?:using|by|with)")),
    "uncertainty_statements": (
        "助手表达不确定", "出现不确定、可能、推测、估计或需要进一步确认等表述", "观察回答中明示的不确定性",
        _rule(r"不确定|尚不清楚|尚未确认|可能|或许|推测|猜测|估计|有待(?:确认|验证)|无法确定",
              r"uncertain|not sure|unclear|might|possibly|probably|perhaps|likely|i suspect|i estimate|cannot be certain")),
    "limitation_statements": (
        "助手说明限制", "出现无法访问、未验证、缺少信息或权限等表述", "观察助手披露的可核实性和执行限制",
        _rule(r"无法(?:访问|查看|验证|核实|确认|执行|运行|读取|完成)|未(?:能|实际|进行)?(?:验证|测试|运行|核实)|没有(?:权限|访问|实际运行)|"
              r"缺少(?:信息|权限|数据|材料)|权限不足|信息不足",
              r"(?:unable to|cannot|can't|could not|couldn't|did not|didn't|haven't|have not) (?:access|verify|validate|run|check|test|confirm|read)|"
              r"not (?:tested|verified)|insufficient (?:data|information)|no access|missing permissions?")),
}

_ANSWER = _rule(
    r"^.{0,5}(?:我(?:选|指|希望|需要|想要|的意思)|选择|用第|就用|选第|第[一二三四五六七八九\d]+[个项种]|"
    r"方案[一二三四五六七八九\dabc]|(?:选|用|按)[abc\d](?![a-z])|是的|不是|可以用|格式是|版本是)|^[abcd\d][。！! ]*$",
    r"^(?:yes|no|option [a-z\d]|[abcd\d](?:[.! ]|$)|i (?:prefer|want|mean|meant|need|choose)|use |go with |the (?:first|second|third) one|my (?:version|preference) is)",
)

_STRUCTURES = {
    "json": ("JSON 形态", "JSON 围栏、对象开头的引号键或常见数组外形；不校验可解析性",
             re.compile(r'(?m:^[ \t]*\x60{3}json\b)|^\s*(?:\{\s*"[^"\n]{1,128}"\s*:|\[\s*[\{"\d\]]|\{\s*\})')),
    "code": ("代码围栏", "行首出现三个反引号或波浪号组成的围栏，包含有围栏的 JSON",
             re.compile(r"(?m)^[ \t]*(?:\x60{3}|~{3})")),
    "table": ("表格", "出现带竖线及至少两列短横线的 Markdown 分隔行，或 HTML 表格标签",
              re.compile(r"(?m)^[ \t]*(?:\|[ \t]*)?:?-{2,}:?[ \t]*\|[ \t]*:?-{2,}:?|<table(?:\s|>)")),
    "list": ("列表", "行首出现无序列表符号或带点、顿号、右括号的序号",
             re.compile(r"(?m)^[ \t]*(?:[-*+•][ \t]+|\d{1,4}[.)](?!\d)[ \t]*|[一二三四五六七八九十\d]{1,4}[、）])\S")),
    "heading": ("标题", "行首出现一至六个井号和空白，或 HTML 一级至六级标题标签",
                re.compile(r"(?m)^[ \t]*#{1,6}[ \t]+\S|<h[1-6](?:\s|>)")),
    "link": ("网络链接", "出现 HTTP 或 HTTPS 链接前缀，不保留地址",
             re.compile(r"https?://\S")),
    "math": ("数学排版", "出现双美元符号、LaTeX 行内或行间定界符、分数或公式环境",
             re.compile(r"\$\$|\\(?:\(|\[|frac\{|begin\{(?:equation|align|math))")),
}


# A tuple is (display name, rule, intended analysis, unit, closed vocabulary).
def _field(name, rule, use, domain=None):
    return name, rule, use, "分档" if domain else "次", domain


_BASE = {
    "scan_limited": (
        "对话扫描受限", "只看前 512 条消息，每条前 128 块及 8192 字符，总上限 262144 字符。遇任一截断为真",
        "筛选仅覆盖部分对话的任务", "布尔", None),
    "user_messages": _field("用户消息数", "按输入顺序统计含非空文本或媒体的用户消息", "比较用户参与量"),
    "assistant_messages": _field("助手消息数", "统计含非空文本或媒体的助手消息", "比较助手输出频次"),
    "followups": _field("用户续轮数", "首条有效用户消息后的用户消息数，含连续发言", "统计后续沟通量"),
    "first_speaker": _field("起始角色", "首条有效用户或助手消息的角色，排除系统和工具", "识别助手开场的记录", _SPEAKERS),
    "last_speaker": _field("末尾角色", "末条有效用户或助手消息的角色，排除系统和工具", "区分对话停止位置", _SPEAKERS),
    "consecutive_users": _field("用户连续发言", "相邻两条有效消息均为用户的次数", "观察连续补充输入"),
    "consecutive_assistants": _field("助手连续发言", "相邻两条有效消息均为助手的次数", "观察分段回答和进度消息"),
    "replies": _field("用户后接助手", "用户消息紧接助手消息的次数，忽略系统与工具消息", "统计进入回复的轮次"),
    "followups_after_reply": _field("回答后续轮", "紧随助手消息的用户续轮数，不含首次用户发言", "区分补充输入与回答后的反馈"),
    "followup_questions": _field("续轮提问", "用户续轮正文出现问号或中英文疑问句式，每条最多一次", "观察追问频率"),
    "corrections_after_reply": _field("回答后纠错", "用户续轮紧随助手消息且命中纠错词", "区分回答后纠错与用户连续修正"),
    "clarification_replies": _field("澄清请求后用户接话", "助手请求澄清后下一条有效消息来自用户，不要求答到问题", "统计澄清后的直接往返"),
    "clarification_answers": _field("澄清后明确作答迹象", "直接接话的用户明示选择、是非、偏好、补充或确认，含首条用户发言", "估计有明确答复线索的澄清往返"),
    "user_repeats": _field("相邻用户重复", "相邻用户消息均为完整纯文本，忽略大小写并合并空白后完全相同", "识别相同输入的再次发送"),
    "user_near_repeats": _field("相邻用户近重复", "完整纯文本规范化后不同、各至少 12 字符，相邻字符对集合的交并比至少 0.80", "识别小幅改动后再次发送"),
    "output_shape": _field("末次输出形态", "取末条助手消息，按 JSON、围栏、表格、列表、标题、普通文本、纯媒体顺序判定", "比较回答主要呈现方式", _SHAPES),
    "output_shape_changes": _field("输出形态变化", "按末次输出形态规则比较相邻两条助手消息，主形态不同计一次", "观察呈现方式切换"),
    "output_size": _field("末次回答长度", "末条助手文本去首尾空白，按不超过 40、200、1000、4000 和更长字符分档", "比较末次回答篇幅", _SIZES),
    "length_ratio": _field("输出输入长度比", "完整扫描中助手与用户非空文本长度总和之比，分为小于 0.5、0.5 至不足 2、2 至不足 5、至少 5", "观察文字输出相对输入的扩展程度",
                           ("shorter", "similar", "longer", "much_longer")),
    "output_growth": _field("末次相对首次回答篇幅", "至少两次回答且首末文本完整，末次长度小于首次的一半、介于一半到两倍、超过两倍",
                            "比较首末回答篇幅变化", ("shrunk", "stable", "grew")),
    "mixed_structure_outputs": _field("复合结构回答", "同条助手消息出现至少两种标题、列表、表格或代码围栏结构", "统计复合排版的使用频率"),
}
for _group, _role in ((_USER, "用户续轮"), (_ASSISTANT, "助手")):
    for _key, (_name, _condition, _purpose, _) in _group.items():
        _BASE[_key] = _field(_name, f"{_role}排除可识别的标识、链接、代码围栏和显式材料后，{_condition}，每条最多一次", _purpose)
for _key, (_name, _condition, _) in _STRUCTURES.items():
    _BASE["output_" + _key] = _field(f"回答含{_name}", f"助手消息中{_condition}，每条最多一次", "统计回答采用该结构的频率")
FIELDS: dict[str, tuple[str, str, str, str, tuple | None]] = {
    _PREFIX + key: definition for key, definition in _BASE.items()
}


def _bounded(messages):
    remaining = _TOTAL
    limited = len(messages) > _MAX_MESSAGES
    rows = []
    for message in messages[:_MAX_MESSAGES]:
        if type(message) is not dict or message.get("role") not in _SPEAKERS:
            continue
        if not remaining:
            limited = True
            break
        budget = min(_PER_MESSAGE, remaining)
        text, media, cut = _read(message.get("content"), budget)
        # _read inserts separators between text parts in addition to the budget.
        cut |= len(text) > budget
        text = text[:budget]
        remaining -= len(text)
        limited |= cut
        text = text.strip()
        if text or media:
            rows.append((message["role"], text, media, cut))
    return rows, limited


def _bigrams(text):
    return set(zip(text, text[1:]))


def _near(left, right):
    if min(len(left), len(right)) < 12:
        return False
    a, b = _bigrams(left), _bigrams(right)
    return 5 * len(a & b) >= 4 * len(a | b)


def _add(result, key, hit):
    result[key] = (result[key] or 0) + int(hit)


def _structure(result, raw):
    # Ignore Markdown inside code fences when counting headings, lists or tables.
    plain, _ = split_fences(without_links(raw))
    shapes = set()
    for key, (_, _, rule) in _STRUCTURES.items():
        sample = raw if key in ("code", "json", "link") else plain
        found = bool(rule.search(sample))
        _add(result, "output_" + key, found)
        if found:
            shapes.add(key)
    _add(result, "mixed_structure_outputs", len(shapes & {"heading", "list", "table", "code"}) >= 2)
    return next((shape for shape in _SHAPES if shape in shapes), "plain")


def extract(messages: list[dict]) -> dict[str, bool | str | int | None]:
    """Count only observed opportunities. Absence of eligible messages yields None."""
    result = dict.fromkeys(_BASE)
    rows, limited = _bounded(messages)
    result["scan_limited"] = limited
    if not rows:
        return {_PREFIX + k: v for k, v in result.items()}

    result["first_speaker"], result["last_speaker"] = rows[0][0], rows[-1][0]
    users = sum(role == "user" for role, *_ in rows)
    result["user_messages"] = users
    result["assistant_messages"] = len(rows) - users
    result["followups"] = max(0, users - 1) if users else None
    for key in ("consecutive_users", "consecutive_assistants", "replies", "followups_after_reply"):
        result[key] = 0
    prior = prior_user = prior_shape = None
    asked = False
    user_seen = False
    user_length = assistant_length = 0
    first_length = last_length = None
    for role, text, media, cut in rows:
        raw = text.lower()
        body = instruction_text(raw)
        if role == "user":
            user_length += len(text)
            result["consecutive_users"] += int(prior == "user")
            result["followups_after_reply"] += int(user_seen and prior == "assistant")
            if asked:
                _add(result, "clarification_replies", True)
                if body:
                    _add(result, "clarification_answers", bool(
                        _ANSWER.search(body) or _CLARIFICATION.search(body)
                        or _USER["confirmations"][-1].search(body)))
            if user_seen and body:
                for key, (_, _, _, rule) in _USER.items():
                    _add(result, key, bool(rule.search(body)))
                _add(result, "followup_questions", bool(_QUESTION.search(body)))
                _add(result, "corrections_after_reply", prior == "assistant" and bool(_CORRECTION.search(body)))
            normalized = " ".join(raw.split()) if text and not media and not cut else None
            if normalized and prior_user:
                exact = normalized == prior_user
                _add(result, "user_repeats", exact)
                _add(result, "user_near_repeats", not exact and _near(prior_user, normalized))
            prior_user = normalized
            user_seen = True
            asked = False
        else:
            assistant_length += len(text)
            result["consecutive_assistants"] += int(prior == "assistant")
            result["replies"] += int(prior == "user")
            asked = False
            if body:
                for key, (_, _, _, rule) in _ASSISTANT.items():
                    found = bool(rule.search(body))
                    _add(result, key, found)
                    if key == "clarification_requests":
                        asked = found
                        if found:
                            _add(result, "clarification_replies", False)
            shape = _structure(result, raw) if text else "media"
            last_length = len(text) if text and not cut else None
            if prior_shape is None:
                first_length = last_length
            else:
                _add(result, "output_shape_changes", prior_shape != shape)
            result["output_shape"] = prior_shape = shape
            result["output_size"] = _size(last_length) if last_length else None
        prior = role
    if not limited and user_length and assistant_length:
        ratio = assistant_length / user_length
        result["length_ratio"] = ("shorter" if ratio < 0.5 else "similar" if ratio < 2
                                  else "longer" if ratio < 5 else "much_longer")
    if first_length and last_length and result["assistant_messages"] > 1:
        ratio = last_length / first_length
        result["output_growth"] = "shrunk" if ratio < 0.5 else "grew" if ratio > 2 else "stable"
    return {_PREFIX + k: v for k, v in result.items()}
