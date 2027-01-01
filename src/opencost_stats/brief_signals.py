"""首问明确给出的工作量和交付要求。只输出封闭分档或布尔值。"""
from __future__ import annotations

import re

from .context_signals import _FILE, _RELATIVE_FILE, _SECRET
from .features import _positive_segments, _rule
from .intent import _first_text

_BATCH = ("unmarked", "few", "tens", "hundreds_plus")
_COVERAGE = ("unmarked", "sample", "full", "both")
FIELDS = {
    "brief_batch_band": (
        "明确批量规模", "取指令中任务对象数量的最高档，分未见明确复数、2–9、10–99、100 及以上。"
        "只认文件、题目、记录等已知对象，篇幅和轮数另计。", "比较不同明示批量下的工作量。",
        "分档", _BATCH),
    "brief_coverage": (
        "检查覆盖要求", "区分明确抽查、全查、两者都提及和未指明。只描述检查措辞。",
        "比较抽样与完整核查的成本。", "分档", _COVERAGE),
}
_RULES = {}


def _add(key, label, definition, use, zh, en):
    name = "brief_" + key
    FIELDS[name] = label, definition, use, "布尔", None
    _RULES[name] = _rule(zh, en)


_add("per_item_result", "逐项交付结果", "逐项、各自或每份等措辞与给出结论、列明、单独输出等要求相连。",
     "区分批量处理后只做汇总与为每项制作结果。",
     r"(?:逐[个条项篇题份页行]|每一?(?:个|条|项|篇|道题|题|份|页|行)).{0,12}"
     r"(?:给出|给我|都给|单独给|列出|列明|标注|注明|打分|评分|出具|输出|生成|附上|单独写)|"
     r"(?:分别|各自|各)(?:给出|出具|输出|生成|提供).{0,6}(?:报告|结果|结论|文件|清单|评分)",
     r"(?:give|write|provide|produce|return|generate) .{0,28}(?:for each|for every|per (?:item|file|row|case))|"
     r"(?:each|every) (?:item|file|row|case) .{0,12}(?:its own|separate) (?:report|result|score)")
_add("multi_pass", "多轮加工或核查", "明确提出多轮评审、测试、修改或反复打磨。轮次编号不算要求多轮。",
     "区分多次处理同一对象与一次处理多个对象。",
     r"(?:(?<![第\da-z一二三四五六七八九十])(?:[2-9]|[1-9]\d{1,3}|[两二三四五六七八九十多几])[ \t]{0,3}轮|反复|多次)"
     r"(?:的|进行|做|独立|交叉|完整|盲)?(?:评审|审阅|审查|复核|复查|核对|检查|验证|测试|实验|"
     r"迭代|修改|修订|打磨|优化|校对|审稿|盲审)|"
     r"(?:评审|复核|检查|测试|迭代|修改|优化|审阅|审稿|盲审)(?:至少|共)?[ \t]{0,3}[两二三四五六七八九十多几2-9][ \t]{0,3}轮",
     r"(?:multiple|several|two|three|four|five|[2-9]|[1-9]\d{1,3}) (?:rounds|passes) of "
     r"(?:review|testing|checks|editing|revision|revisions|feedback)|"
     r"(?:review|revise|test|check|proofread) (?:it |this )?(?:twice|repeatedly|in multiple passes)")
_add("revise_feedback", "依据反馈返修", "同一肯定分句中要求按意见、反馈或评审结果修改、重做或定稿。",
     "区分只交评阅意见与还需落实修改的请求。",
     r"(?:按|依据|根据|结合|参考|收到|采纳|对照|针对).{0,10}(?:反馈|意见|建议|评审结果|审查结果)"
     r".{0,10}(?:改|修订|返工|重做|完善|调整|优化|定稿)|评审后(?:再)?(?:改|修改|修订|完善|重做)",
     r"(?:revise|rewrite|update|edit|rework|finali[sz]e) .{0,32}(?:feedback|review comments|reviewer comments)|"
     r"(?:incorporate|apply|address|implement) .{0,20}(?:feedback|review comments|reviewer comments)")
_add("watch", "持续查看外部进展", "要求持续监看、定时查询、轮询或等程序、任务等结束再处理。",
     "观察等待外部状态变化和反复查询带来的时间与调用差异。",
     r"(?:持续|一直|继续|定期|定时|实时|后台|反复)(?:帮我|地)?(?:监看|监控|监测|盯着|跟踪|跟进|查看|查询|轮询)|"
     r"每(?:隔)?(?:[零一二两三四五六七八九十百半几\d]{0,4}个?)?(?:分钟|小时|秒|天|周)"
     r".{0,6}(?:看|查|监测|检查|汇报|通知|更新)|"
     r"(?:盯着|监看|轮询).{0,12}(?:直到|进度|状态|结果|完成)|"
     r"等(?:待)?(?:这个|这次|该)?(?:任务|程序|训练|测试|下载|构建|作业|部署|审核|运行|实验).{0,8}(?:完成|结束|跑完|出结果)",
     r"(?:keep|continue) (?:watching|monitoring|checking|polling)|"
     r"(?:monitor|watch|poll|check) .{0,32}(?:until|regularly|periodically|every \d+ (?:seconds?|minutes?|hours?))|"
     r"wait for (?:the |this )?(?:job|task|build|run|training|download|deployment|tests?) to (?:finish|complete)")
_SOURCE = r"(?:官网|官方网站|官方(?:文档|公告|通知|原文|发布|信息|数据|渠道)|原始(?:文献|来源|数据))"
_VERIFY = r"(?:核实|核对|核查|复核|确认|查证|验证)"
_add("official_check", "对照官方来源核验", "同一分句中同时明确官方或原始来源及查证、核对等动作。",
     "区分一般资料检索和有指定证据要求的核实。",
     rf"{_SOURCE}.{{0,14}}{_VERIFY}|{_VERIFY}.{{0,14}}{_SOURCE}",
     r"(?:verify|validate|confirm|check|cross-check) .{0,40}(?:official (?:site|website|docs|documentation|data|sources?)|primary sources?)|"
     r"(?:official (?:site|website|docs|documentation|data|sources?)|primary sources?) .{0,24}(?:verify|validate|confirm|check)")
_add("editable_output", "可编辑成果", "要求交付可编辑版本、可修改源文件或分层源稿。",
     "区分可直接阅读的成果与还需保留编辑能力的交付。",
     r"(?:给我|给出|提供|生成|输出|导出|交付|做成|保存|保留|附上|返回|需要|做一).{0,10}"
     r"(?:可编辑|可修改的源文件|分层源文件)|(?:可编辑(?:版|的版本|的源文件)|分层源稿)|"
     r"(?:内容|文字|文本|图表|元素|页面|文档).{0,5}(?:必须|要|需)(?:能|可)编辑",
     r"(?:deliver|give|provide|generate|make|export|keep|return|include) .{0,18}(?:editable|layered source)|"
     r"(?:must|should) (?:remain|be) editable")

_CHECK = r"(?:查验|检查|核实|核对|核查|审核|审查|审阅|审计|复核|验证|校对|评审|测试|验收)"
_FULL = _rule(
    rf"(?:全部|全量|全面|所有|每一?(?:个|份|条|项|页|道题|题|篇|行)|逐[个项条题页行份篇]|逐一).{{0,10}}{_CHECK}|"
    rf"{_CHECK}(?:全部|全量|所有|每一?(?:个|份|条|项|页|道题|题|篇|行))|(?<!安)全(?:查|检)(?!索)",
    r"(?:review|check|test|audit|verify|inspect|validate) (?:all|each|every)|"
    r"(?:exhaustive|full) (?:review|audit|check|inspection|test)")
_SAMPLE = _rule(r"抽查|抽检|抽样(?:检查|测试|验证|审核|核对|复核)|随机抽取.{0,10}" + _CHECK,
                r"spot[ -]?check|(?:review|audit|inspect|test|verify|check) (?:a |the )?(?:random )?sample")

# 数词只用于定位粗档位。排除序号、版本号、小数和标识符残片。
_COUNT = re.compile(
    r"(?<![第a-z0-9_.#一二两三四五六七八九十百千万零-])(?P<n>[1-9][0-9]{0,5}万?|[一二两三四五六七八九十百千万零]{1,9})"
    r"[ \t]{0,3}(?:个?(?:文件|文档|仓库|项目|目录|问题|任务|样本|用例|案例|数据集|页面)|"
    r"份(?:文件|报告|资料|材料|文档|表格|合同|问卷|试卷)|篇(?:论文|文章|文献)|张(?:图|照片|表)|"
    r"道题|题(?!目编号)|条(?:数据|记录|日志|样本|评论|消息)|行(?:数据|记录)|组(?:实验|测试)|"
    r"(?<=[ \t])(?:files?|documents?|repos?|repositories|questions?|tasks?|samples?|images?|"
    r"records?|rows?|entries|reports?|papers?|test cases?|datasets?)(?![a-z0-9_]))")
_QUOTES = re.compile(
    r"“[^”]*(?:”|$)|‘[^’]*(?:’|$)|「[^」]*(?:」|$)|『[^』]*(?:』|$)|《[^》]*(?:》|$)|"
    r'"[^"]*(?:"|$)|' r"(?<![a-z])'[^'\n]*'")
_EXCLUDE = _rule(
    r"不再|未要求|没(?:有)?要求|并非|不是(?:要|让|给|请)|不(?=必|用|要求|需要|监看|监控|抽查|抽检|做|查|等|提供|输出)",
    r"don’t|cannot|can['’]t|isn['’]t required")


def _batch_band(text):
    level = 0
    for match in _COUNT.finditer(text):
        n = match["n"]
        if any(c in n for c in "百千万") or (n.isdigit() and len(n) >= 3):
            return _BATCH[3]
        if "十" in n or (n.isdigit() and len(n) == 2):
            level = 2
        elif len(n) == 1 and n not in "一1零":
            level = max(level, 1)
    return _BATCH[level]


def extract(messages: list[dict]) -> dict:
    """与 framing 共用首问、扫描上限和脱敏逻辑。缺少可读指令时整组缺测。"""
    text = _first_text(messages)
    text = _QUOTES.sub(" ", _SECRET.sub(" ", text))
    text = _FILE.sub(" ", _RELATIVE_FILE.sub(" ", text))
    if not any(c.isalnum() for c in text):
        return dict.fromkeys(FIELDS)
    text = re.sub(r"([第#])[ \t]{1,6}(?=[0-9一二两三四五六七八九十百千万])", r"\1", text)
    text = re.sub(r"(?<=\d),(?=\d{3}(?!\d))", "", text)
    positive = "\n".join(_EXCLUDE.split(part, maxsplit=1)[0] for part, _ in _positive_segments(text) if part)
    result = {key: bool(rule.search(positive)) for key, rule in _RULES.items()}
    sample, full = bool(_SAMPLE.search(positive)), bool(_FULL.search(positive))
    result["brief_coverage"] = _COVERAGE[sample + 2 * full]
    result["brief_batch_band"] = _batch_band(positive)
    return result
