"""首轮上下文与委托方式。仅输出可观察的类别信号，不推断身份或执行权限。"""
from __future__ import annotations

import re

from . import redaction as mask
from .features import _FIRST_CHARS, _MAX_MESSAGES, _positive_segments, _read, _rule
from .intent import _CODE_LINE

FIELDS: dict[str, tuple[str, str, str, str, None]] = {}
_RULES: dict[str, re.Pattern] = {}


def _add(key, title, condition, use, zh, en):
    FIELDS["context_" + key] = (title, condition, use, "布尔", None)
    _RULES["context_" + key] = _rule(zh, en)


_add("prior_work", "承接先前工作", "明确提及上次、上一版、接着做、继续或从中断处恢复。",
     "比较接手续做与新任务的首轮准备成本。",
     r"上次|上回|上一(?:轮|次|版|步|个对话)|上个(?:对话|会话|任务)|刚才|前面(?:说|提|做|写)|"
     r"之前(?:的|说|做|写|提)|原来那|沿着.{0,6}思路|继续(?!关注|保持)|接着(?:来|做|写|上|处理)|"
     r"接手|断点续|从.{0,8}中断.{0,6}(?:处|开始|恢复)",
     r"last time|previous (?:task|version|conversation|session|work)|earlier (?:work|draft|version)|"
     r"as before|where (?:we|you) left off|resume|continue|keep going|carry on")
_add("bare_reference", "用指示词代指对象", "出现单独的这个、那个、这里、它，或在其后直接询问、评价、要求操作。",
     "观察依赖对话现场指代时是否需要更多澄清。",
     r"(?:这个|那个|这些|那些|这里|那边|这儿|它们?)(?=$|[\s，。？！]|怎么|为啥|为什么|咋|是什么|"
     r"能|还|有|好|不|是|要|给|帮|做|改|弄|行|可以|对吗|什么意思)|这(?:是怎么|咋|怎么|什么意思)",
     r"(?:look at|fix|check|explain|do|review|try|open|change) (?:it|this|that|these|those)(?=$|[.,!?;\n])|"
     r"(?:what is|what's) (?:this|that)(?=$|[?!.\n])|(?:why|how) (?:does|is) (?:it|this|that)")
_add("symptom", "描述异常现象", "陈述报错、卡住、失败、打不开等可观察异常，排除同一分句中的假设和预防措辞。",
     "区分从现象出发的排障和泛泛询问处理方法。",
     r"报错|闪退|崩溃|卡(?:死|住|在)|死机|黑屏|白屏|没(?:有)?(?:反应|响应|效果)|不生效|不起作用|"
     r"(?:遇到|出现|提示|弹出)(?:了|一个)?(?:错误|异常)|"
     r"(?:打|进|连|登|加|装|跑|发|提|点|搜|查|找|用|收|看|启|读)不(?:开|上|去|来|动|出|进|了|到|起来)|"
     r"(?:无法|不能)(?:打开|启动|访问|加载|连接|使用|保存|运行|提交|安装|登录|识别|显示|同步)|"
     r"(?:启动|请求|加载|安装|运行|编译|更新|连接|登录|下载|执行|同步|提交|打开)(?:又|总是|一直)?失败|"
     r"还是不行|又坏了|不正常|一直(?:转圈|重启|超时)|显示异常|结果不对|输出不对",
     r"crashes|crashed|keeps crashing|hangs|freezes|stuck|fails|failed|not working|doesn['’]t work|"
     r"(?:can['’]t|cannot|won['’]t|unable to) (?:open|start|connect|load|save|run|install|sign in|log in)|"
     r"(?:get|got|getting|shows?|throws?|returns?) (?:an? |the )?error|timed out|no response")
_add("symptom_expected", "异常与期望行为并列", "仅在描述异常时检查是否另有本应、正常应该、我希望等期望行为表述。",
     "比较排障时给出目标状态和只报现象的交互次数。",
     r"本(?:来)?应(?:该|当)?|按理(?:说)?|正常(?:情况|来说|时|应该|应当)|预期(?:是|能|应该|结果|行为)|"
     r"我(?:想要|希望|期望)|应该(?:是|能|可以|出现|显示|打开|返回|输出|得到|运行|启动|跳转|保存)",
     r"i (?:expected|expect|want|would like)|expected (?:behavior|behaviour|result|output)|"
     r"(?:it|this|that|the app|the program) should (?:be|show|open|return|display|run|start|work)")
_add("symptom_trigger", "异常触发条件", "仅在描述异常时检查是否说明每次、某动作后、操作即触发或复现步骤。",
     "比较有无复现线索时的排查代价。",
     r"复现(?:步骤|方法|条件)|每(?:次|当).{0,28}(?:就|都|会|报错|失败)|"
     r"一(?:打开|按|点|启动|运行|装|连|进|切|登录|提交|更新).{0,20}(?:就|便)|"
     r"(?:打开|点击|启动|运行|安装|升级|更新|切换|提交|重启|输入|登录|连接).{0,16}(?:之?后|的?时候|时就)",
     r"steps to reproduce|every time|whenever|when (?:i|we|opening|running|starting)|"
     r"after (?:i|we|updating|installing|opening|running|restarting|the update)")
_add("symptom_attempt", "已尝试排障", "仅在描述异常时检查是否说明试过、尝试了、已重装等既往处理。",
     "观察已做过排查时是否减少重复操作。",
     r"(?<!没)(?<!没有)(?<!未)(?:我(?:已|也)?(?:经)?试过|尝试过|尝试了|试了|试过了)|"
     r"(?:已经|已|也)(?:重启|重装|清除|清空|换过|更新|回退|回滚|卸载|检查过)|"
     r"(?:重启|重装|更新|清理|回滚|换|卸载)(?:了|过).{0,12}(?:没用|无效|还是|依旧|仍)",
     r"i (?:have |already )?tried|i['’]ve (?:already )?tried|already (?:restarted|reinstalled|cleared|updated|checked)")

_add("delegate_action", "明确委托代办", "明确说你来、直接帮我、替我或帮我做具体操作，不将咨询词单独计入。",
     "观察直接代办与仅询问做法的工具使用差异。",
     r"(?:你(?:来|自己|亲自|直接|去)|(?<!我)(?<!自己)直接(?:帮我|替我|给我)?|帮我|替我|给我)"
     r"(?:去|直接|先|把.{1,18}?)?(?:操作|执行|跑|安装|部署|提交|发布|修|改|下载|上传|打开|设置|配置|"
     r"删除|清理|关掉|弄|搞定|处理|做|完成|实现|生成|建|写|解决|查一下|检查|验证|测试)|"
     r"交给你(?:做|处理|完成)|你来(?:吧|弄|搞定)",
     r"(?:do|handle|fix|run|install|implement|submit) (?:it|this|that) (?:yourself|for me)|"
     r"(?:please |can you |could you )(?:go ahead and |directly )(?:do|run|install|deploy|submit|fix|change)|"
     r"take care of (?:it|this)|do it for me")
_add("explain_only", "只需解释", "明确只问原因、只讲做法、仅需说明或解释即可。",
     "区分希望了解原理与要求实际操作的请求。",
     r"(?:只|仅)(?:是)?(?:想|要|需|需要|想要)?(?:问|知道|了解|解释|说明|讲|说|告诉我|分析原因)|"
     r"(?:解释|说明|讲清楚|说清楚|告诉我)(?:一下|原因|原理|为什么|怎么做)?(?:就好|即可|就行)|"
     r"(?:教我|告诉我)(?:怎么|如何).{0,8}(?:就行|即可)",
     r"(?:just|only) (?:explain|tell me|show me how|describe|asking|want to know)|explanation only")
_add("no_checkin", "明确减少往返确认", "明确要求不用再问、无需确认、不必请示或自行推进且无需等待。不能据此判断实际权限。",
     "比较减少询问的要求与实际澄清轮次。",
     r"(?:不要|不用|别|无需|不必|不需要|免去)(?:每次|再|反复|总是|反反复复|来回|一直|事事|什么都)?"
     r"(?:问我|询问我|问了|请示|跟我确认|向我确认|找我确认|确认|等我(?:同意|确认|批准|回复))|"
     r"(?:不经|无需经)(?:过)?我(?:同意|确认|批准)",
     r"(?:don['’]t|do not|no need to) (?:keep |repeatedly )?(?:ask me|ask for approval|wait for me|confirm with me)|"
     r"without (?:asking me|waiting for (?:approval|confirmation))")
_add("human_step", "保留本人操作", "明确由用户自己提交、登录、签字、确认、执行等特定步骤。",
     "识别预期需要人工接手的环节，避免误计为助手中断。",
     r"(?:我(?:会|自己会|来|自己|本人|亲自|手动)|由我|留给我)(?:自己|亲自|手动|来|再|最后|直接)?"
     r"(?:提交|上传|签字|登录|验证|付款|支付|发布|发送|操作|执行|运行|安装|填写|修改|选择|决定|确认)|"
     r"(?:提交|上传|签字|登录|验证|付款|支付|发布|发送|操作|执行|选择|确认)(?:由|留给)?我(?:来|自己做)",
     r"i(?: will|['’]ll) (?:personally |manually )?(?:submit|upload|sign|log in|verify|pay|publish|send|run|install|choose|decide|confirm)|"
     r"leave the (?:submission|upload|decision|payment) to me")
_add("end_to_end", "要求完整交付", "要求从头到尾、全部做完、直接交成品或做到可用。",
     "比较完整成品与单独环节的实际工作量。",
     r"从头到尾|从开始到结束|从零到.{0,6}(?:可用|交付|上线)|一条龙|全流程|全套(?:做好|完成|交付)|"
     r"(?:全部|全都|统统|一口气|一次性)(?:给我|帮我)?(?:做完|做好|搞定|弄好|完成|处理完)|"
     r"(?:直接|给我|交付|要)(?:给我|交付)?(?:完整|最终)?成品|做到.{0,6}(?:能用|可用|能跑|可交付)",
     r"end[ -]to[ -]end|from start to finish|finish (?:it all|everything)|ready[ -]to[ -]use|"
     r"fully working (?:version|product|application)|complete the whole task")
_add("delivery_location", "指定交付去处", "提出保存到、放在、写入指定位置、发送给或交付到某处。",
     "区分需落地保存或传递成果与仅在会话内作答的任务。",
     r"(?:保存|存|放|输出|导出|写|复制|移|上传|发送|交付|打包)(?:在|到|入|至)|"
     r"另存为|发送给|发给|交给.{0,10}(?:收件人|老师|客户|评委)|放桌面|存桌面",
     r"(?:save|export|write|copy|move|upload|send|deliver|put) (?:it |this |the (?:file|result|output) )?(?:to|into|in|under|on)|save as")

# 只在已有文件名或明确指向输入材料的措辞中识别载体。新建的目标文件名也算文件引用。
_REF = {
    "path": ("路径或目录引用", "文本中有本地路径、文件 URI、共享路径，或明确指向这个目录、当前文件夹等位置。", "衡量定位本地工作区的需求。",
             r"路径|文件夹|目录|工作区", r"path|directory|folder|workspace"),
    "file": ("文件引用", "出现已知文件后缀的文件名，或指向现有文件、附件。不能据此判断文件可访问。", "比较明确点名文件与未定位文件的请求。",
             r"文件(?!夹)|附件", r"files?|attachments?"),
    "web": ("网页对象引用", "出现网页地址，或把页面、链接、站点作为查看对象。", "识别依赖当前页面或外部链接内容的任务。",
            r"网页|页面|网站|链接|网址|站点|标签页", r"web ?page|site|website|link|url|browser tab"),
    "sheet": ("表格材料引用", "有常见表格文件名，或指向已有表格、工作簿等材料。", "区分处理表格材料与纯文字转表格。",
              r"表格|表单|工作簿|工作表|数据表|电子表格|报表|excel|csv|xlsx", r"spreadsheet|worksheet|workbook|table|csv|excel"),
    "code": ("程序材料引用", "有常见源码文件名，或指向已有程序、脚本、代码仓库等材料。", "识别依赖现有程序但没有粘贴代码的任务。",
             r"程序|脚本|源码|代码|仓库|代码库|插件|应用|软件", r"program|script|code|repository|repo|codebase|plugin|app"),
    "document": ("文稿材料引用", "有常见文稿文件名，或指向已有文稿、文档、演示文稿等材料。", "区分基于文稿修改与从头撰写。",
                 r"文档|文稿|稿子|稿件|原稿|报告|论文|幻灯片|演示文稿|pdf|word|ppt", r"document|draft|report|paper|presentation|slides?|pdf"),
}
_EXTENSIONS = {
    "sheet": "csv tsv xls xlsx xlsm ods parquet",
    "code": "py pyw ipynb js jsx ts tsx mjs cjs vue java c cc cpp h hpp cs go rs rb sql sh ps1 bat cmd php swift kt lua r dart scala",
    "document": "doc docx odt rtf pdf ppt pptx odp md tex txt",
    "file": "zip tar gz 7z rar png jpg jpeg webp gif svg mp3 mp4 wav json jsonl xml yaml yml toml ini html css log db sqlite exe",
}
_SUFFIX = {suffix: kind for kind, suffixes in _EXTENSIONS.items() for suffix in suffixes.split()}
_FILE = re.compile(
    r"(?<![a-z0-9_@+=.-])[a-z0-9_\u3400-\u9fff][a-z0-9_\u3400-\u9fff.-]{0,127}\.("
    + "|".join(_SUFFIX) + r")(?![a-z0-9_@+=-]|\.[a-z0-9])", re.ASCII | re.I,
)
_POINT_ZH = (r"(?:这|那|当前|本地|已有|现有|原来|给定|上传|附上|我的|打开|查看|检查|读(?:取)?|看看|分析|处理|"
             r"修改|修复|访问|根据|参照|参考|基于|使用|导入)(?:个|份|张|篇|段|里|中|的|下|一下|一下这个|这份|这个)?[ \t]{0,4}")
_RELATIVE_FILE = re.compile(
    r"(?<![a-z0-9_.-])(?:[a-z0-9_.-]{1,64}[\\/]){1,12}" + _FILE.pattern, _FILE.flags,
)
_POINT_EN = (r"(?:this|that|my|our|existing|attached|provided|current|local|uploaded|open|read|review|"
             r"check|inspect|analy[sz]e|edit|fix|visit|from) (?:the |this |that |my |our )?")
for _kind, (_label, _condition, _purpose, _zh, _en) in _REF.items():
    _add("ref_" + _kind, _label, _condition, _purpose, _POINT_ZH + "(?:" + _zh + ")",
         _POINT_EN + "(?:" + _en + ")")

# 先移除凭据和邮箱，链接整体替换后再看路径与文件名。不给任何标识符计算签名。
_SECRET = re.compile(
    r"(?<![a-z0-9])(?:[a-z0-9_-]{0,32}(?:token|password|secret|api[-_ ]?key)|密钥|令牌|口令|密码)"
    r"""["']?[ \t]{0,8}(?:is |是|为|[:：=][ \t]{0,8}|[ \t]+)"""
    r"""(?:\x60[^\x60\n]*\x60|"[^"\n]*"|'[^'\n]*'|[^\s，。；、,;]+)""", re.I,
)
_SYMPTOM_EXCLUDE = _rule(
    r"如果|假如|一旦|是否|要是|万一|避免|防止|不要|不再|没有(?!反应|响应|效果)|并未|从未|没(?:有)?报错|"
    r"若.{0,12}(?:失败|报错)|会不会|(?:失败|报错|崩溃|闪退).{0,8}(?:的话|吗)",
    r"if|in case|unless|avoid|prevent|whether|never|no longer|didn['’]t|does not fail")
_IF_SYMPTOM = {"context_symptom_expected", "context_symptom_trigger", "context_symptom_attempt"}


def _materials(raw: str) -> tuple[str, set[str]]:
    """只在消息前缀内观察引用形态，排除代码块、引文和材料正文。"""
    text = mask._PRIVATE_KEY.sub(" ", raw) if "-----" in raw else raw
    text = mask._CREDENTIAL.sub(" ", text)
    text = _SECRET.sub(" ", text)
    text = mask._EMAIL.sub(" ", text) if "@" in text else text
    text = mask.split_fences(text)[0]
    text = mask._QUOTED_LINE.sub(" ", text)
    text = mask._SAMPLE.sub(r"\1 ", text)
    for marker in (mask._SOURCE, mask._CONTENT):
        match = marker.search(text)
        if match:
            text = text[:match.start("start") if marker is mask._CONTENT else match.start()]
    text = "\n".join(line for line in text.splitlines() if not _CODE_LINE.match(line.strip().lower()))
    seen = set()

    def file_hit(match):
        seen.update(("file", _SUFFIX[match.group(1).lower()]))
        return " "

    def path_hit(match):
        seen.add("path")
        # 路径中的目录名不作为文件类型证据。
        tail = re.split(r"[\\/]", match.group())[-1]
        last = _FILE.search(tail)
        if last:
            file_hit(last)
        return " "

    def inline(match):
        value = match.group()
        if value.startswith("\x60"):
            inner = value[1:-1].strip()
            if mask._URL.fullmatch(inner) or mask._PATH.fullmatch(inner) or _FILE.fullmatch(inner):
                return " " + inner + " "
        return " "

    text = mask._INLINE.sub(inline, text)
    if mask._URL.search(text):
        seen.add("web")
        text = mask.without_links(text)
    text = mask._PATH.sub(path_hit, text)
    if "/" in text or "\\" in text:
        text = _RELATIVE_FILE.sub(path_hit, text)
    # 未分隔的中文文件名与指令边界不明，宁可漏掉紧贴名称的动词，也不把名称解释成操作。
    text = _FILE.sub(file_hit, text)
    return mask.instruction_text(text).lower(), seen


def extract(messages: list[dict]) -> dict[str, bool | None]:
    """文本不可用时缺测。只有材料引用的首轮仅评估引用类字段。"""
    result = dict.fromkeys(FIELDS)
    if type(messages) is not list:
        return result
    for message in messages[:_MAX_MESSAGES]:
        if type(message) is dict and type(message.get("role")) is str and message["role"] == "user":
            raw, _, _ = _read(message.get("content"), _FIRST_CHARS)
            break
    else:
        return result
    text, seen = _materials(raw)
    readable = any(c.isalnum() for c in text)
    if not readable and not seen:
        return result
    positive = "\n".join(part for part, _ in _positive_segments(text) if part)
    for kind in _REF:
        key = "context_ref_" + kind
        result[key] = kind in seen or bool(_RULES[key].search(positive))
    if not readable:
        return result
    clauses = re.split(r"[,，。;；!?！？\n]+", text)
    result["context_symptom"] = any(
        _RULES["context_symptom"].search(part) and not _SYMPTOM_EXCLUDE.search(part)
        for part in clauses
    )
    for key, rule in _RULES.items():
        if result[key] is not None or (key in _IF_SYMPTOM and not result["context_symptom"]):
            continue
        source = text if key == "context_no_checkin" or key in _IF_SYMPTOM else positive
        result[key] = bool(rule.search(source))
    return result
