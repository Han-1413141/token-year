"""Bounded, local, allowlisted features for one task. No I/O or text logging."""
from __future__ import annotations

import re

from .redaction import instruction_text, redact_text


FEATURE_DOMAINS: dict[str, tuple] = {
    "category": ("coding", "writing", "research", "data", "math", "translation",
                 "planning", "creative", "support", "operations", "information", "other", "unknown"),
    "difficulty": ("low", "medium", "high", "unknown"),
    "prompt_size": ("none", "xs", "s", "m", "l", "xl"),
    "language": ("zh", "en", "mixed", "other", "unknown"),
    **{name: (False, True) for name in (
        "has_prompt", "has_context", "has_constraints", "has_acceptance",
        "has_examples", "has_format", "has_decomposition", "has_verification_request",
        "has_correction", "has_clarification", "has_attachment", "has_code",
        "has_source_request", "has_reference_material", "scan_limited",
    )},
}

_TEXT = ("text", "input_text", "output_text")
_MEDIA = ("file", "input_file", "document", "attachment", "file_url",
          "image", "image_url", "input_image", "audio", "input_audio",
          "video", "input_video", "video_url")
_MAX_MESSAGES = 512
_MAX_PARTS = 128
_FIRST_CHARS = 16_384
_FOLLOWUP_CHARS = 2_048
_MAX_FOLLOWUPS = 32


def _validate(field: str, value: str | None) -> None:
    if value is not None and (type(value) is not str or value not in FEATURE_DOMAINS[field]):
        raise ValueError(f"Invalid {field}")


def _read(content: object, budget: int) -> tuple[str, bool, bool]:
    """Read only text prefixes and explicit media types. Never stringify arbitrary data."""
    if type(content) is str:
        return content[:budget], False, len(content) > budget
    if type(content) is not list:
        return "", False, False
    chunks = []
    media = False
    limited = len(content) > _MAX_PARTS
    for part in content[:_MAX_PARTS]:
        if type(part) is not dict:
            continue
        kind = part.get("type")
        if type(kind) is not str:
            continue
        if kind in _MEDIA:
            media = True
        elif kind in _TEXT:
            text = part.get("text", part.get(kind))
            if type(text) is str and text:
                if len(text) > budget:
                    limited = True
                if budget:
                    chunks.append(text[:budget])
                    budget = max(0, budget - len(text))
    return "\n".join(chunks), media, limited


def _rule(zh: str, en: str) -> re.Pattern:
    # Unicode word boundaries would miss English words adjacent to Chinese.
    return re.compile(rf"(?:{zh})|(?<![a-z0-9_])(?:{en})(?![a-z0-9_])")


_CODE = re.compile(
    r"(?:\x60{3}|~{3})[ \t]*(?:python|py|js|ts|javascript|typescript|c\+\+|cpp|java|go|rust|ruby|sql|sh|bash|html|css|php|c#)(?![a-z])"
    r"|(?m:^[ \t]*(?:def +\w+ *\(|class +\w+ *[:({]|from +[\w.]+ +import |import +[\w.]+"
    r"|(?:const|let|var) +\w+ *=|(?:async +)?function +\w+ *\(|#include *[<\"]|traceback \(most recent call last\)))"
    r"|\bselect .{1,120}? from \w+|\b(?:print|console\.log|printf)\("
)
_REFERENCE = re.compile(
    r"\x60{3}|~{3}|https?://|(?:原文|材料|输入数据|参考资料|日志|source text|input data|logs?)\s*[:：]\s*\S"
)
_FEATURE_RULES = {
    "has_context": _rule(
        r"背景|上下文|场景|现状|目前|当前|我的环境|我(?:正|已经|在用|有)|(?:基于|根据|参考)(?:以下|下[面列])",
        r"background|context|scenario|currently|given|i (?:have|am using|work)|we (?:have|use)|based on the following"),
    "has_constraints": _rule(
        r"必须|务必|限制|约束|禁止|不得|不要|不允许|不能|不超过|只(?:能|用|允许|输出)|仅(?:用|限|输出)|至少|至多|最多|(?<!\d)\d{1,8}\s{0,16}(?:字|词|行|句|段|页|条)",
        r"must|shall|constraints?|without|only|never|avoid|do not|don't|at most|at least|no more than|up to|under \d{1,8}|\d{1,8} (?:words?|lines?|pages?|sentences?)"),
    "has_acceptance": _rule(
        r"验收|通过.{0,15}测试|测试.{0,10}通过|预期(?:结果|输出)|期望(?:结果|输出)|应(?:当)?(?:为|返回|输出)|误差.{0,8}[<≤]|达标",
        r"acceptance criteria|definition of done|expected (?:output|result)|should (?:equal|return|produce)|pass(?:es)? .{0,20}tests?|tests? must pass"),
    "has_examples": _rule(
        r"例如|比如|举例来说|(?:示例|样例|例子|范例|例)[一二三\d ]{0,4}[:：]|样例(?:输入|输出)",
        r"for example|for instance|e\.g\.|(?:examples?|samples?) ?\d? *:|sample (?:input|output)"),
    "has_format": _rule(
        r"输出格式|返回格式|排版|分点(?:列出|回答)|用表格|列成表|以.{0,12}格式|(?:输出|返回|生成|做成|转成|写成|用|给出|整理成|提供).{0,14}(?:表格|列表|清单|json|csv|markdown|xml|yaml|latex|代码块|大纲)",
        r"output format|format as|bullet points?|numbered list|(?:as|in|use|return|output|produce|give|make|generate|create|provide|format) .{0,22}(?:table|list|json|csv|markdown|xml|yaml|latex|code block|outline)"),
    "has_decomposition": _rule(
        r"分步|逐步|按步骤|一步步|先.{0,80}(?:再|然后|接着)|第一步|分解.{0,12}步骤",
        r"step[ -]by[ -]step|break (?:it |this )?down|first.{0,80}(?:then|next)|step 1"),
    "has_verification_request": _rule(
        r"验证|核验|核对|检查|校验|复核|自查|测试|验算|查证|复现|跑通",
        r"verify|validate|fact[ -]check|double[ -]check|cross[ -]check|check|test(?:s|ing)?|run the code|reproduce"),
    "has_source_request": _rule(
        r"引用(?:文献|来源|资料)|(?:附|给出|列出|注明|提供|标明|标注|带上).{0,14}(?:出处|来源|引用|参考文献|链接)|可查证的来源",
        r"cite|citations?|references required|(?:with|list|provide|include|link|give|add) .{0,16}(?:sources|references|links)"),
}
_CLAUSE = re.compile(
    r"[,，。;；!?！？\n]+|(?<!\d)\.|\.(?!\d)|但是|但要|而是|不过|然后|(?=只需|只要|只做|仅需|仅做)|"
    r"\b(?:but|instead|then|however)\b"
)
_NEGATION = _rule(
    r"不要(?!忘记|忘了)|勿|禁止|不得|不能|不可(?!能)|无需|不需要|不用(?!担心|管)|不必|不允许|不准|避免|不做|不去|(?<![识分区鉴类级差特个辨判])别(?!人|的|为|是)|"
    r"不(?=修改|改动|执行|运行|联网|发送|公开|删除|上传|写入|改文件|改代码|改原)",
    r"(?:do |must |should |will )?not(?! only| forget)|don't|shouldn't|mustn't|never|"
    r"no(?! more than| less than| later than| fewer than)|without|avoid|skip|refrain from"
)
_NUMBERED = re.compile(r"(?:^|[\s；;])(?:[1-9]|[一二三四五六七八九])[.、)）](?!\d)")
_CORRECTION = _rule(
    r"不对|有误|错了|错误的|算错|写错|搞错|理解错|漏了|没(?:有)?按.{0,12}要求|不符合.{0,10}要求|答非所问|不是我要的",
    r"wrong|incorrect|inaccurate|mistaken|you (?:missed|forgot|misunderstood)|(?:isn't|not) (?:right|correct|what i asked)|doesn't work|still fails")
_CLARIFICATION = _rule(
    r"补充(?:一下|说明|信息|要求|条件|背景|[:：])|我(?:的意思|指的|想说的)是|具体来说|说清楚|更准确地说|澄清|还有一个要求",
    r"to clarify|let me clarify|i (?:mean|meant)|more specifically|additional (?:context|information|requirements)|one more requirement")

# Priority reflects the requested output. Translating a paper isn't a literature search.
_CATEGORY_RULES = (
    ("translation", _rule(r"(?<!关于)翻译|译为|译成|翻成|翻为|中译英|英译中|汉译英|英译汉|中英互译", r"translate|translation")),
    ("creative", _rule(r"写.{0,8}(?:诗|故事|小说|歌词|剧本|童话)|创作|绘制插画|画一|头脑风暴", r"poems?|stories|story|novel|lyrics|screenplay|brainstorm|draw (?:a|an)")),
    ("writing", _rule(r"润色|改写|撰写|写.{0,10}(?:文章|邮件|信件|封.{0,5}信|文案|报告|总结|论文|博客|通知)|摘要|扩写|校对|概括|总结", r"rewrite|proofread|summari[sz](?:e|ing)|polish|edit (?:this|my|the) text|(?:write|draft|compose) .{0,20}(?:email|letter|article|essay|report|post)")),
    ("planning", _rule(r"制定.{0,12}(?:计划|方案)|备选方案|规划|行程|时间表|日程|路线图|学习计划", r"plan|itinerary|schedule|roadmap|timeline")),
    ("research", _rule(r"文献|调研|检索|查找.{0,10}(?:论文|资料|来源)|研究现状|研究材料|综述|查证|搜集资料|搜索|查阅", r"research|literature review|papers?|systematic review|search (?:for|the web)|fact[ -]check")),
    ("coding", _rule(r"代码|编程|写.{0,12}(?:程序|脚本|函数)|修复.{0,8}(?:报错|异常|崩溃)|补丁|小工具|调试|重构|脚本|算法|程序报错|编译|单元测试|接口开发|实现.{0,18}(?:函数|工具|网站|应用|服务|程序)", r"code|coding|programming|implement|debug|refactor|bugs?|scripts?|python|javascript|typescript|sql|regex|c\+\+|java|unit tests?|stack trace|write a function")),
    ("data", _rule(r"数据分析|特征提取|提取.{0,12}特征|清洗数据|核对.{0,10}(?:报表|开支)|分析.{0,12}(?:数据|表格|报表)|数据集|统计|回归分析|可视化|绘图|画图|均值|中位数|方差|透视表", r"analy[sz]e .{0,18}(?:data|sales|csv|table)|datasets?|statistics|regression|plots?|charts?|visuali[sz]e|median|average|spreadsheet|excel|csv")),
    ("math", _rule(r"证明|计算|求解|方程|导数|求导|积分|数学|几何|概率|矩阵|算一下|\d\s*[+\-*/×÷^]\s*\d", r"solve|prove|proof|calculate|equation|integral|derivative|theorem|algebra|probability|arithmetic")),
    ("coding", _rule(r"代码库|拉取请求|合并请求|开源仓库|依赖包|版本发布|(?:修复|提交|合并|处理|审查|审阅|创建|发布|推送|修改|开发|维护|实现|重构).{0,16}(?:仓库|插件|分支|版本|新功能|功能模块|应用程序)|(?:仓库|插件|分支).{0,12}(?:修复|提交|合并|调试|发布|适配|构建)",
                     r"git|github|pull requests?|merge requests?|commits?|issues?|prs?|npm|build a plugin|release a version")),
    ("support", _rule(r"崩溃|闪退|黑屏|白屏|蓝屏|卡住|卡死|没(?:反应|响应)|不生效|启动失败|死机|不工作|用不了|怎么回事|无法|打不开|连不上|登录|故障|怎么办|排查|怎么(?:用|设置|安装)|报错", r"troubleshoot|can't|cannot|unable to|how (?:do i|to)|sign in|log in|not working|error")),
    ("operations", _rule(r"(?:整理|移动|归档|下载|导出|打开|同步|备份|删除|上传|复制|分类|合并|重命名|保存|清理|分拣|迁移).{0,16}(?:文件|目录|资料|文档|附件|压缩包|邮件|材料)|文件夹|卸载|安装|开机启动|启动项|系统设置|手动配置|自动启动|(?:配置|修改|设置|恢复|重启|打开|禁用|关闭|开启|启动|连接|切换).{0,12}(?:网络|代理|浏览器|软件|电脑|客户端|系统|插件|应用|服务|网站|账号|桌面|开关|页面)",
                         r"organize files|rename files|move files|install|uninstall|configure|setup|set up|open the browser|back up")),
    ("information", _rule(r"为什么|为啥|什么意思|是什么|什么区别|什么原因|有什么|什么情况|如何|怎么样|能不能|有没有|是否可以|可不可以|是不是|能否|能.{0,12}吗|能.{0,8}么|在哪里|在哪儿|哪一个|什么时候|多少|怎么(?:看|做|办|弄|才|样|搞|回事|处理|才能|了)|介绍一下|讲一下|解释一下|(?:查|看)(?:一下|看|下).{0,16}(?:情况|状态|进度|结果)",
                           r"what (?:is|are|does)|why|where (?:is|are)|how many|can you tell me|explain|when (?:is|does)")),
)
_HARD = _rule(
    r"端到端|从零实现|复杂度分析|严格证明|系统设计|分布式|架构设计|跨平台|多目标优化|大规模|系统综述",
    r"end[ -]to[ -]end|from scratch|complexity analysis|rigorous proof|system design|distributed|cross[ -]platform|at scale|systematic review")
_ANALYTIC = _rule(
    r"推导|证明|综合|分析|比较|对比|论证|评估|诊断|优化|权衡|迁移",
    r"derive|prove|compare|analy[sz]e|evaluate|diagnose|optimi[sz]e|migrate|trade[ -]offs?")


def _language(text: str) -> str:
    han = len(re.findall(r"[\u3400-\u4dbf\u4e00-\u9fff]", text))
    latin = len(re.findall(r"[a-z]", text))
    letters = sum(ch.isalpha() for ch in text)
    if not letters:
        return "unknown"
    if re.search(r"[\u3041-\u3096\u30a1-\u30fa\uac00-\ud7a3]", text) or (letters - han - latin) * 3 > letters:
        return "other"
    if han:
        return "mixed" if latin >= 4 and latin >= han and len(re.findall(r"[a-z]+", text)) >= 2 else "zh"
    return "en" if latin else "other"


def _size(length: int) -> str:
    for limit, bucket in ((0, "none"), (40, "xs"), (200, "s"), (1000, "m"), (4000, "l")):
        if length <= limit:
            return bucket
    return "xl"


def _positive_segments(text: str):
    """Keep the same negation boundary for the category and action rules."""
    for clause in _CLAUSE.split(text):
        neg = _NEGATION.search(clause)
        if neg:
            yield clause[:neg.start()], clause[neg.end():]
        else:
            yield clause, ""


def _classify(text: str, code: bool, language: str) -> str:
    for category, pattern in _CATEGORY_RULES:
        if pattern.search(text):
            return category
    if code:
        return "coding"
    return "other" if language in ("zh", "en", "mixed") else "unknown"


def _difficulty(text: str, category: str, features: dict) -> str:
    if category == "unknown" or not text and not features["has_code"]:
        return "unknown"
    # Estimate scope before a response, independent of model output or retries.
    score = int(category in ("coding", "research", "data", "planning"))
    score += int(bool(_ANALYTIC.search(text))) + 2 * int(bool(_HARD.search(text)))
    score += int(features["has_decomposition"]) + int(features["has_verification_request"])
    score += int(features["prompt_size"] in ("l", "xl") or features["has_code"])
    return "high" if score >= 3 else "medium" if score else "low"


def extract_features(messages: list[dict], *, category: str | None = None,
                     difficulty: str | None = None) -> dict:
    """Return only closed-domain features. Manual labels must match exactly."""
    _validate("category", category)
    _validate("difficulty", difficulty)
    if type(messages) is not list:
        raise TypeError("Expected a list of messages")
    initial = None
    attached = correction = clarification = False
    limited = len(messages) > _MAX_MESSAGES
    followups = 0
    for message in messages[:_MAX_MESSAGES]:
        if type(message) is not dict or type(message.get("role")) is not str or message["role"] != "user":
            continue
        if initial is None:
            initial, attached, cut = _read(message.get("content"), _FIRST_CHARS)
        else:
            if followups >= _MAX_FOLLOWUPS:
                limited = True
                break
            followups += 1
            later, _, cut = _read(message.get("content"), _FOLLOWUP_CHARS)
            later = instruction_text(later.lower())
            correction |= bool(_CORRECTION.search(later))
            clarification |= bool(_CLARIFICATION.search(later))
        limited |= cut

    raw = (initial or "").strip()
    full = raw.lower()
    # Keep instructions around fenced payloads, without analyzing the payload as instructions.
    text = instruction_text(full)
    positive = "\n".join(part for part, _ in _positive_segments(text))
    language = _language(text)
    shape = redact_text(full)
    code = bool(_CODE.search(shape))
    reference = attached or code or bool(_REFERENCE.search(shape))
    result = {name: bool(rule.search(text)) for name, rule in _FEATURE_RULES.items()}
    result["has_context"] |= reference
    result["has_decomposition"] |= len(_NUMBERED.findall(text)) >= 2
    result.update(
        has_prompt=bool(raw) or attached, has_attachment=attached, has_code=code,
        has_reference_material=reference, has_correction=correction,
        has_clarification=clarification, scan_limited=limited, prompt_size=_size(len(raw)),
        language=language, category=category or _classify(positive, code, language),
    )
    result["difficulty"] = difficulty or _difficulty(text, result["category"], result)
    return result
