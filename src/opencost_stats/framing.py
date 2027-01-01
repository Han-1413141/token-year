"""以明确文字线索和已结束的历史回合补充首问。所有字符串都是封闭枚举。"""
from __future__ import annotations

import re
from .features import _FIRST_CHARS, _read, _positive_segments
from .intent import _first_text

FIELDS = {}
HISTORY = {}
_SIGNALS = {}


def _cue(key, label, rule, use, pattern, *, positive=False):
    key = "ask_" + key
    FIELDS[key] = label, rule, use, "布尔", None
    _SIGNALS[key] = (re.compile(pattern,re.I), positive)


_cue("question","直接提问","疑问句符号或明确的求解、时间、位置、选择、可行性等疑问句式。",
     "区分询问、指令及混合输入。",r"[?？]|(?:什么|怎么|多少|能否|为何|为啥|如何|哪里|哪些|几次|多久|咋|有没有|能不能|可不可以|是不是)|[吗么呢]\s*[。！!，,]?(?:\s|$)|\b(?:what|when|why|whether|who|how|which|where|can i|could i)\b")
_cue("progress","询问进展","询问进度、是否做完或还需多久。",
     "将查询进度与新增目标区分。",r"到哪一步|进[度展](?:如何|情况|怎么样|怎样|到哪|呢|咋样|[?？])|还要多久|做完了吗|好了吗|完成了吗|成功了吗|现在.{0,8}怎么样|(?:update me on|status update|how much longer|are you done)\b")
_cue("confirmation","简短确认","整句为同意、已完成、可继续等简短回答。只看措辞。",
     "避免把短答当成完整的新任务。",r"^(?:我)?(?:好(?:的|吧|了)?|行|可以(?:了|的)?|同意|没问题|已完成|完成了|对(?:的|了)?|就这样|就这个|明白了|按你说的做|确认(?:执行)?|成功了|yes|ok(?:ay)?|done|approved|go ahead|looks good)[!！。.，, ]*$")
_cue("resume","要求承接","出现继续、接下来、按前面或重试等明确衔接语。",
     "度量对已有对话的依赖。",r"继续|接着|再试|重试|接下来|之前的|上次|上一版|刚刚|前面|原来那个|按.{0,6}(?:刚才|之前|上面)|\b(?:resume|continue|again|go on|as before|previously)\b",positive=True)
_cue("redirect","明确改向","出现用户纠正目标或撤回要求的明确措辞。",
     "将修改方向与事实错误区分。",r"我(?:说|要|指|让你做)的(?:是|主要)|我不是让|不是这个|不是要|不是让|改为|换成|换一个|换个|不用再|先别|不要再|只需(?:要)?|别再|而是(?:要|让|想)|\b(?:i meant|instead of|stop doing|switch to|rather than)\b")
_cue("extension","扩大交付范围","另做、补一个、再加、还需要等新增语句。",
     "识别潜在范围变化。",r"(?:顺便|另外|还要|再加|还需要|除此之外|补充一个|再做一|同时还|还有一个)|\b(?:in addition|add another|also (?:do|include|add)|one more)\b",positive=True)
_cue("delegate","委托操作","第二人称祈使句，请求实际行动或交付。",
     "分开观察委托执行与咨询。",r"(?:帮我|你(?:直接|先|来|把|去|帮|做|负责|给我|自己|试试|自行|替我|看看|看下)|请(?:你|帮|把|给|将)|给我(?:做|弄|写|生成|找|查|整理)|替我|麻烦你)|\b(?:please (?:make|do|run|create|fix|write|change)|do it for me|handle it)\b",positive=True)
_cue("decide","自主决定","明确交由助手作出选择或按判断处理。",
     "观察授权选择和往返确认的关系。",r"你(?:自己|自行|全权|来决定|做主|来选)|自己决定|由你决定|按你.{0,6}判断|\b(?:your call|you decide|use your judgment|at your discretion)\b",positive=True)
_cue("direct_object","明确已有对象","提到当前、这个、现有、上面等与可操作对象相邻。",
     "辨别受已有产物约束的修改。",r"(?:这个|这[些个份张次]|当前|现有|已有|刚才的|本地|我的|我们[的]?|原[有来]).{0,5}(?:程序|网页|项目|仓库|文件|材料|目录|任务|模型|方案|代码|页面|记录|版本|工具|页面|系统|数据|结果)|\b(?:this|current|existing|my|these) (?:project|file|page|script|issue|task|data|version|system)\b")
_cue("deictic","依赖现场指代","有这个、这儿、这些、它、刚才那个等指代，不判断信息是否完整。",
     "研究指代简写与对话历史的关系。",r"这个|这里|这些|那个|那些|那边|这儿|这样|这个事|它|你说的|刚才那个|上面(?:的)?|前面那个|\b(?:this|that|it|these|those|there)\b")
_cue("concrete_boundary","范围限定","仅保留、只改、禁止、不能动等范围和操作限定。",
     "识别可操作的边界说明。",r"(?:只(?:需要|需|用|改|要|能|允许|限|看|给|做|读)|仅(?:限|需|改|做|看|保留)|不准|不允许|不要|禁止|必须|不得|保持.{0,8}不变|不能(?:改|动|删|用|碰|公开))|\b(?:only|do not|must|never|keep .{1,20} unchanged)\b")
_cue("quality_emphasis","强调质量","有高质量、完整、尽可能、最大化等目标修饰语。",
     "结合明确验收线索区分目标和检查标准。",r"尽量|尽可能|最大化|最低|最少|完美|高质量|做到最好|越多越好|准确无误|完整(?:的|地|性|版|交付)|严格|务必|\b(?:maximize|minimize|high quality|as much as possible|perfectly)\b",positive=True)
_cue("condition","条件与例外","如果、否则、除非、遇到时等条件结构。",
     "观察是否明确说明边界情况。",r"如果|否则|除非|前提下|前提是|当.{1,16}时|遇到.{0,12}(?:就|则|时)|一旦|若是|假如|\b(?:if|else|unless|otherwise|provided that)\b")
_cue("environment","运行现场","有本地、机器、环境、已安装、仓库、设备等执行现场线索。",
     "比较有环境前提的协助工作。",r"(?:本地|本机|电脑|这台|机器|设备|环境|工作区|终端|仓库|浏览器|客户端|已经安装|当前项目)|\b(?:locally|local machine|repository|workspace|environment|device|desktop|browser)\b")
_cue("history","依赖历史记录","明确要求回看此前的任务、记录、历史或一段时期。",
     "区分历史检索与即时请求。",r"(?:过去|近|最近|前)(?:一|两|三|几|\d{1,3})?(?:周|天|个月|次)|之前(?:的|做过|已经)|历史|上周|上个月|昨天|过往|记录里|最近的|\b(?:last week|prior tasks|my history|previous conversations?)\b")
_cue("alternatives","选择或权衡","询问哪一个更适合或要求比较取舍。",
     "分开观察备选决策与单一动作。",r"哪个|哪种|哪个更|选哪|还是(?:用|选|要|直接)|二选一|备选|更(?:好|快|省|适合|便宜)|性价比|划算|优缺点|\b(?:which|alternative|better|cheaper|more efficient|cost effective)\b")
_cue("testable_limit","数量或期限边界","数字或中文数词与已知时间、页数、长度、条数或比例单位相邻，排除日期、电话等。",
     "观察可检查的数量约束。",r"(?:\d{1,6}(?:\.\d{1,3})?|[一二两三四五六七八九十百]{1,4})\s*(?:分钟|秒钟|秒内|小时|工作日|页|字|段|条|份|个方案|张图|次测试|%|％)|\b\d{1,6} (?:seconds?|hours?|days?|pages?|words?|examples?)\b")
_cue("output_gate","先看或先确认","要求先给方案、先看、经确认再做或暂不执行。",
     "区分须等待决策与自动推进的工作。",r"(?:先(?:给我看|看一下|让我看|给.{0,16}方案|别做|别动|不要|不用)|等我|确认后|通过后|同意后|问过我|未经.{0,5}允许)|\b(?:ask me first|wait for (?:me|approval)|show me first|before you proceed)\b")


FORM = ("progress","confirmation","redirect","resume","question","delegated","mixed","other")
FIELDS.update({
    "ask_form":("沟通方式","优先识别进度询问、简短确认、改向、承接，再区分提问、委托及混合。","为短追问保留工作方式线索。","分档",FORM),
    "ask_clause_band":("语句片段数","按标点和换行分隔可读指令，分别记 1、2–3、4–7、8 以上。","表示要求密度，避免记录精确句长。","分档",("one","two_three","four_seven","eight_plus")),
    "ask_material_dominant":("主体为材料","可见请求至少 100 字符且去除标识、引用、代码等后指令短于原文的三分之一。","标识输入规模与实际指令长度不一致的情况。","布尔",None),
    "ask_checkable_goal":("目标有可检查线索","明确验收成果、数量上限、通过条件或验收测试线索。","衡量可核查要求的覆盖率。","布尔",None),
})
HISTORY.update({
    "prior_turn_depth":("对话已有回合档","仅按本窗口内、在当前指令之前开始的可归属回合数量分档，跨起点未知的首次观察留空。","控制继续旧对话的上下文差异。","分档",("zero","one","two_three","four_seven","eight_plus")),
    "prior_aborted":("前回合明确中止","同一会话中相邻回合在本回合开始前出现中止或完成事件。","区分中断后恢复与普通续轮。","布尔",None),
    "prior_gap_band":("距前回合结束的间隔","相邻已结束回合至本轮开始的时间差，按 1 分钟、15 分钟、2 小时粗分。","观察短续问和久置后续作。","分档",("lt_min","lt_quarter","lt_two_hours","longer")),
    "prior_context_band":("此前上下文规模","前一已结束回合末条已记录输入量，按 8 千、3.2 万、12.8 万 Token 粗分。","评估已有上下文对本轮用量的影响。","分档",("lt8k","lt32k","lt128k","large")),
    "prior_tool_failure":("上一回合出现失败记录","仅看前一回合有明确状态的工具，至少一次失败即为真。","研究工具故障后继续操作的成本。","布尔",None),
    "prior_compacted":("上一回合发生压缩","前一已结束且有可观察事件的回合有明确上下文压缩。","衡量压缩之后的继续执行。","布尔",None),
    "prior_delegated":("上一回合有委派","仅在已扫描目录且前一回合已经结束时，判断是否发现关联子回合。","比较长期委派与单轮委派。","布尔",None),
})


def _band(n):
    return "zero" if n == 0 else "one" if n == 1 else "two_three" if n <= 3 else "four_seven" if n <= 7 else "eight_plus"


def previous(prior, start, new, delegated=None):
    row = dict.fromkeys(HISTORY)
    if new or prior:
        row["prior_turn_depth"] = _band(len(prior))
    if not prior:
        return row
    last = prior[-1]
    if last.end is None or last.end > start or (last.latest_event and last.latest_event > start):
        return row
    gap = (start-last.end).total_seconds()
    row.update(prior_gap_band="lt_min" if gap<60 else "lt_quarter" if gap<900 else
               "lt_two_hours" if gap<7200 else "longer", prior_aborted=last.state=="aborted",
               prior_delegated=delegated, prior_compacted=bool(last.counts["context_compactions"]) if last.observed else None)
    known = [t for t in last.tools if t.get("status") in ("success","failed")]
    if known:
        row["prior_tool_failure"] = any(t["status"] == "failed" for t in known)
    eligible = [c for c in last.calls if c.get("recorded_at")]
    if eligible:
        from datetime import datetime
        eligible = [c for c in eligible if datetime.fromisoformat(c["recorded_at"]) <= start]
    n = eligible[-1].get("input_tokens") if eligible else None
    if n is not None:
        row["prior_context_band"] = "lt8k" if n<8000 else "lt32k" if n<32000 else "lt128k" if n<128000 else "large"
    return row


_WAIVER = re.compile(r"无需[^，。！？,;；\n]{0,4}确认|不必[^，。！？,;；\n]{0,4}问我")
_NO_DELEGATION = re.compile(r"不同意|未同意|不授权|未授权|没(?:有)?授权|并非(?:让|要)|不是(?:让|要)|"
                            r"不让你|你(?:自己|自行)(?=\s*(?:不能|不得|不许|不要|禁止|无权|没有权))|"
                            r"\b(?:i (?:disagree|refuse)|you cannot|you can't)\b", re.I)


def extract(messages):
    text = _first_text(messages)
    if not any(c.isalnum() for c in text):
        return dict.fromkeys(FIELDS)
    positive = "\n".join(part for part, _ in _positive_segments(text))
    out = {k:bool(rule.search(positive if pos else text)) for k,(rule,pos) in _SIGNALS.items()}
    # “无需确认”否定的是确认步骤。先识别这种例外，再判断同句有无明确反对委托的措辞。
    decision_text = _NO_DELEGATION.sub("禁止", _WAIVER.sub("由你决定", text))
    if decision_text != text:
        out["ask_decide"] = any(_SIGNALS["ask_decide"][0].search(part)
                                for part, _ in _positive_segments(decision_text))
    raw = next((m["content"] for m in messages if m.get("role") == "user" and "content" in m), "")
    original, _, cut = _read(raw,_FIRST_CHARS)
    out["ask_material_dominant"] = None if cut else len(original)>=100 and 3*len(text)<len(original)
    out["ask_clause_band"] = _band(max(1,sum(any(c.isalnum() for c in part)
                                           for part in re.split(r"[。，；！：?？！\n,;]+|\.\s",text))))
    out["ask_checkable_goal"] = out["ask_testable_limit"] or bool(re.search(
        r"验收|通过.{0,8}测试|测试.{0,8}通过|能正常|预期(?:结果|输出)|应(?:该|当)?(?:输出|返回)|复现步骤|"
        r"expected (?:result|output)|acceptance criteria|pass (?:the )?tests",positive))
    kind = next((k for k in ("progress","confirmation","redirect","resume") if out["ask_"+k]),None)
    if not kind:
        kind = ("mixed" if out["ask_question"] and out["ask_delegate"] else
                "question" if out["ask_question"] else "delegated" if out["ask_delegate"] else "other")
    out["ask_form"] = kind
    return out
