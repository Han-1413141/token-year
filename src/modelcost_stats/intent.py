"""First-turn task signals. All matching is local and uses closed, public rules.

Only user instructions count. Explicit negative clauses are excluded from
positive matches. Deliverables require an output cue before the matching noun.
This is a lexical approximation, without parsing or running user content.
"""
from __future__ import annotations

import re

from .features import _FIRST_CHARS, _MAX_MESSAGES, _NEGATION, _positive_segments, _read, _rule
from .redaction import instruction_text

FIELDS: dict[str, tuple[str, str, str]] = {}
_RULES: dict[str, tuple[str, re.Pattern]] = {}


def _add(key: str, name: str, condition: str, use: str, zh: str, en: str,
         scope: str = "positive") -> None:
    if key.startswith("output_"):
        scope = "output"
    prefix = {"positive": "肯定语段含", "negative": "否定语段含",
              "output": "交付提示词后同一语段含"}[scope]
    FIELDS[key] = (name, prefix + condition, use)
    _RULES[key] = scope, _rule(zh, en)


# Multiple operations may be requested in one task.
_add("intent_create", "新建或创作", "新建、编写、制作、生成等动作",
     "区分从头制作和既有内容加工", r"新建|创建|创作|编写|撰写|制作|生成|从零.{0,6}实现|写(?:一|个|份|封|段|篇|出)|(?:我想要|我需要|做).{0,8}(?:应用|小工具|网站|程序)|做一个|做个|新做一",
     r"create|build|write|draft|generate|compose|develop|implement|make")
_add("intent_revise", "修改或润色", "改写、润色、编辑、重构等动作",
     "观察修改任务的返工轮次", r"修改|改写|润色|编辑|重写|修订|重构|调整|改成|改为|改一下|改下|更新一下|更改|替换|改动",
     r"revise|rewrite|edit|polish|refactor|modify|update|rephrase")
_add("intent_extract", "提取信息", "提取、抽取、识别字段或转录等动作",
     "分析从材料取数的处理成本", r"提取|抽取|摘录|转录|识别.{0,6}(?:字段|文字)|抄录",
     r"extract|transcribe|pull out|parse|ocr")
_add("intent_summarize", "概括压缩", "总结、概括、提炼或压缩文字的要求",
     "比较压缩任务的输入输出比例", r"总结|归纳|概括|提炼|缩写|精简|写.{0,4}摘要",
     r"summari[sz]e|condense|distill|give a summary|shorten")
_add("intent_translate", "语言转换", "翻译、译成或指定语言互译",
     "识别翻译与其他操作并存的成本", r"翻译|译为|译成|翻成|中译英|英译中|汉译英|英译汉|互译",
     r"translate|locali[sz]e")
_add("intent_search", "检索资料", "检索、查找、搜索或查阅等动作",
     "统计需要寻找材料的任务占比", r"检索|查找|搜索|搜集|查阅|搜一下|查一下|查一查|查查|找一下|搜一搜|帮我找|找找|调研|查询",
     r"search|look up|retrieve|browse|research|find (?:sources|papers|references)")
_add("intent_explain", "解释说明", "解释、讲解、为什么或询问工作原理",
     "比较概念解释和直接交付的输出长度", r"解释|讲解|说明(?:一下|原因|原理|如何|为什么)|为什么|什么意思|怎么理解|如何工作|怎么回事|为啥|是什么|有什么区别|什么原因|什么情况|讲一下",
     r"explain|clarify|why|how .{0,30}works?|what does .{0,30}mean")
_add("intent_reason", "分析与推理论证", "分析、推导、证明、论证、推理或反例",
     "比较需要分析论证的任务耗时", r"分析|推导|证明|论证|推理|反例|推断",
     r"analy[sz]e|derive|prove|justify|deduce|reason through|counterexample|provide a proof")
_add("intent_calculate", "计算估算", "计算、估算、求解或统计量计算",
     "识别涉及定量处理的工作", r"计算|估算|求解|求和|算出|算一下|求(?:均值|中位数|方差|概率)",
     r"calculate|compute|estimate|solve|sum up the numbers")
_add("intent_diagnose", "定位原因", "排查、定位故障、诊断或分析原因",
     "对比仅排查与排查后修复的耗时", r"排查|诊断|定位.{0,8}(?:问题|原因|错误|故障|异常)|找出.{0,8}原因|分析.{0,8}原因|查明",
     r"diagnose|troubleshoot|debug|root cause|identify .{0,18}(?:cause|failure|bug)")
_add("intent_fix", "修复问题", "修复、修正、纠错或解决故障",
     "观察修复请求的完成率和复查需求", r"修复|修正|改正|纠错|解决.{0,10}(?:问题|报错|故障|异常)",
     r"fix|repair|resolve .{0,12}(?:issue|problem|error|bug)|correct the errors")
_add("intent_compare", "比较对照", "比较、对比、评出优劣或取舍",
     "比较多方案选择与单项请求的成本", r"比较|对比|对照|优缺点|利弊|区别|差异|权衡|孰优",
     r"compare|contrast|differences?|pros and cons|trade[ -]offs?|versus|vs")
_add("intent_test", "实际试验与复测", "运行测试、复测、实测、复现或跑基准等操作",
     "区分要求实测和只要求检查说明的任务", r"实测|复测|复现|跑通|(?:跑|执行|运行|做).{0,10}(?:测试|基准|实验)|测试一下",
     r"(?:run|execute|perform|repeat) .{0,20}(?:tests?|benchmarks?|experiments?|test suite)|retest|reproduce|benchmark the")
_add("intent_execute", "直接操作", "执行、运行、部署、安装、发布或提交等动作",
     "比较实际操作与咨询任务的工具用量", r"(?<!可)(?:执行|运行)(?!时|环境|条件|失败|报错|异常|错误|的?步骤)|部署|安装|提交|发布|上传|下载|发送|跑通",
     r"execute|run|deploy|install|submit|publish|upload|download|send|launch")
_add("intent_review", "审阅评估", "评审、审阅、批改、打分或评估、查看状态",
     "区分审阅反馈和直接修改", r"审阅|评审|审核|审查|复审|批改|审稿|打分|评分|评估|点评|(?:帮我|请你|你)?(?:看看|看一下|看下|查下).{0,20}(?:情况|进度|问题|状态|对不对|是否|有没有|为什么|怎么回事)|核实",
     r"review|audit|critique|assess|evaluate|grade|peer[ -]review")
_add("intent_plan", "制定方案", "制定计划、安排步骤、规划或设计方案",
     "判断规划请求有多少还需要执行", r"规划|制定.{0,12}(?:计划|方案|日程)|安排.{0,8}(?:行程|步骤|时间)|设计.{0,10}方案|(?:给|提供|列|想).{0,8}方案",
     r"plan (?:a|an|the|my|our|how)|(?:draft|make|create|propose|design) .{0,14}(?:plan|roadmap|schedule|strategy)")
_add("intent_optimize", "优化改进", "优化、提速、降低成本或提高效率",
     "比较性能改进请求的资源消耗", r"优化|提速|加速|降低.{0,6}(?:成本|延迟|开销)|提高.{0,6}(?:效率|性能)|减少.{0,6}内存",
     r"optimi[sz]e|speed up|improve .{0,12}(?:performance|efficiency)|reduce .{0,12}(?:cost|latency|memory)")
_add("intent_convert", "转换格式", "转成、转为、导出、转码或格式转换",
     "单独观察转换任务的工具开销", r"转成|转为|转换|转码|导出|转存|另存为",
     r"convert|export|transcode|save as|reformat")
_add("intent_classify", "分类标注", "分类、归类、聚类、分组或打标签",
     "识别批量判断和标注工作", r"分类|归类|聚类|分组|打标签|标注类别",
     r"classify|categori[sz]e|cluster|group by|label (?:each|the|these)")
_add("intent_merge", "合并整合", "合并、整合、汇总、去重或综合多份内容",
     "比较多份输入整合时的上下文消耗", r"合并|整合|汇总|去重|汇编|综合.{0,8}(?:材料|来源|意见|文献)",
     r"merge|combine|consolidate|deduplicate|synthesi[sz]e")
_add("intent_recommend", "推荐与决策", "推荐、建议、选择最佳或给出首选",
     "观察需要给出明确选择的任务比例", r"推荐|(?:给|提出|提供).{0,6}建议|首选|选出|选哪个|如何选择",
     r"recommend|suggest|advise|choose|pick the best|which .{0,16}should")

# These nouns are matched only in an output context, never across clauses.
_add("output_code", "代码或脚本", "代码、函数、脚本、补丁或查询语句",
     "比较代码交付与代码解释的输出量", r"代码|脚本|函数|源码|补丁|查询语句|正则表达式",
     r"code|source code|function|script|patch|sql query|regex|snippet")
_add("output_application", "软件成品", "应用、网站、程序、插件或命令行工具",
     "识别需要端到端构建的任务", r"应用(?:程序)?|网站|网页|程序|插件|软件|小工具|命令行工具|可执行文件",
     r"app|application|website|web page|program|plugin|extension|software|cli|executable")
_add("output_table", "表格", "表格、电子表格、工作簿或对照表",
     "对比表格交付的文件处理需求", r"表格|工作簿|工作表|对照表|统计表|明细表|电子表",
     r"table|spreadsheet|workbook|excel|xlsx|worksheet")
_add("output_report", "报告或文稿", "报告、论文、文章、文档或说明书",
     "统计长篇交付物的输出开销", r"报告|论文|文章|文档|说明书|手册|简报|白皮书",
     r"report|paper|article|document|manual|brief|essay|white paper")
_add("output_chart", "图表或图示", "图表、曲线、流程图、示意图等",
     "观察图示请求的生成与修改成本", r"图表|流程图|示意图|架构图|思维导图|曲线|折线图|柱状图|散点图|饼图|可视化",
     r"charts?|graphs?|plots?|diagrams?|flowcharts?|mind maps?|visuali[sz]ations?")
_add("output_slides", "演示文稿", "幻灯片、演示文稿或 PPT 文件",
     "统计面向放映的交付需求", r"幻灯片|演示文稿|演示稿|路演稿",
     r"pptx?|slides?|slide deck|presentation|powerpoint|deck")
_add("output_structured", "结构化数据", "JSON、CSV、XML、YAML 等机器可读格式",
     "估计下游程序可直接处理的交付需求", r"结构化数据|键值对",
     r"jsonl?|csv|tsv|xml|ya?ml|ndjson|parquet|toml")
_add("output_file", "独立文件", "文件、压缩包、附件或指定文档文件类型",
     "比较需要文件交付的任务成本", r"文件|压缩包|附件|下载包",
     r"files?|archive|zip|attachment|pdf|docx?|xlsx?|pptx?")
_add("output_steps", "操作步骤", "步骤、教程、操作指南或操作手册",
     "区分教授操作和替用户完成操作", r"步骤|教程|操作指南|操作手册|流程说明",
     r"steps?|tutorial|walkthrough|guide|instructions|checklist")
_add("output_message", "沟通文本", "邮件、信件、消息、通知或回复稿",
     "观察面向收件人的短文需求", r"邮件|信件|封.{0,8}信|通知|消息|回复稿|邀请函",
     r"e-?mail|letter|message|reply|announcement|invitation")
_add("output_tests", "测试材料", "测试用例、测试脚本、单元测试或测试集",
     "区分交付测试材料与运行测试", r"测试用例|测试脚本|测试集|单元测试|测试代码|测试方案",
     r"test cases?|test scripts?|unit tests?|test suite|test plan|test data")
_add("output_proof", "证明或推导过程", "证明、推导过程、证明过程或论证过程",
     "判断是否需要展示可核查的数学过程", r"证明|推导过程|推导步骤|论证过程",
     r"proof|derivation|worked solution")
_add("output_media", "图像或音视频", "图片、插画、海报、动画、音频或视频",
     "估算多媒体交付的额外操作需求", r"图片|图像|插画|海报|动画|音频|视频|配音|封面",
     r"images?|illustrations?|posters?|animation|audio|videos?|voiceover|cover art")
_add("output_list", "条目清单", "列表、清单、要点或项目符号",
     "比较条目式输出与连续文稿的长度", r"列表|清单|要点|条目|项目符号",
     r"list|checklist|bullet points?|bullets|key points")

# Requested dependencies, not claims about what the assistant actually used.
_add("needs_external", "外部信息源", "联网、网页、官方文档或外部资料等来源线索",
     "估计依赖外部检索的任务量", r"联网|网上|上网|网页资料|搜索引擎|官网|官方文档|公开资料|外部(?:来源|资料|数据)|访问.{0,6}(?:链接|网站)",
     r"online|internet|the web|web search|official (?:site|website|docs|documentation)|external (?:sources|data)|browse")
_add("needs_freshness", "时效性要求", "最新、截至、实时、近期或当天等时间线索",
     "比较需核对时点的任务与静态任务", r"最新|实时|截至|截止到|近[一二三四五六七八九十\d]{1,5}[天周月年]|近期|最近|今天|当日|本周|本月|今年|现行",
     r"latest|up[ -]to[ -]date|as of|recent|today|this (?:week|month|year)|real[ -]time|current (?:version|price|status|rules)")
_add("needs_existing_artifact", "依赖已有制品", "现有、已有、原稿、原件、附件或指明这份材料",
     "估计需要继承既有工作的任务比例", r"现有|已有|原稿|原件|原文|附件|原文件|原代码|原项目|原文档|这(?:份|个|段|张|篇).{0,6}(?:文件|代码|表|文稿|图片|报告|项目|论文|内容)",
     r"existing|attached|attachment|original (?:file|text|document|code|version)|(?:this|my|the provided) (?:file|code|report|document|draft|repository|project|spreadsheet)")
_add("needs_environment", "指定运行环境", "本机、服务器、容器、系统平台或运行环境要求",
     "比较受运行环境影响的排障开销", r"本机|本地环境|服务器|容器|虚拟环境|运行环境|操作系统|本地运行|部署环境",
     r"local machine|on my computer|server|container|docker|virtual environment|runtime environment|linux|windows|macos|android|ios")
_add("needs_collaboration", "多人协作", "分派、协作、团队分工、子代理或独立评阅",
     "观察多方参与任务的协调成本", r"多人协作|协同|分派|分工|团队合作|子代理|独立评阅|独立评审|多名.{0,6}评审",
     r"collaborate|delegate|sub[ -]?agents?|independent review|divide the work|work together|multiple reviewers")
_add("needs_multi_source", "多来源材料", "多个来源、多份材料、交叉核对或多个文件",
     "比较跨来源整合与单一输入的工作量", r"(?:多个|多份|不同|[两二三四五六七八九十2-9][个份种]?).{0,5}(?:来源|资料|文件|材料|文档|数据源)|交叉(?:核对|验证|查证)",
     r"(?:multiple|different|several|two|three|[2-9]) .{0,12}(?:sources|files|documents|datasets)|cross[ -]check")
_add("needs_user_input", "需要用户补充", "缺信息先问、向用户提问或收集需求",
     "识别可能需要额外交互的任务", r"问我|向我提问|向我询问|收集需求|信息不足.{0,10}问|缺.{0,6}信息.{0,10}问",
     r"ask me|ask (?:a |some )?clarifying questions|gather requirements|request more information")
_add("needs_tool", "指定工具或接口", "明确要求调用工具、命令行、接口或指定软件",
     "区分指定操作手段和开放实现方式", r"(?:调用|使用|通过|用).{0,12}(?:工具|接口|命令|软件|api|cli|sdk|python|excel|powershell)|用命令行|运行命令|使用浏览器",
     r"(?:use|using|via|call|invoke|through|with) .{0,20}(?:api|cli|sdk|tool|terminal|shell|browser|command line|python|excel|powershell)")
_add("needs_integration", "系统对接", "接入、对接、集成、同步或跨系统传递",
     "估计联通多个系统带来的额外工作", r"接入|对接|集成|同步到|打通.{0,8}(?:系统|平台|接口)|跨系统",
     r"integrate|connect .{0,20} to|sync .{0,20} with|cross[ -]system|interoperability")

# Quality criteria and authority boundaries.
_add("require_traceability", "逐项可追溯", "逐条引证、原文定位、证据对应或页码要求",
     "区分普通列来源与逐项核证", r"逐(?:条|项|句).{0,10}(?:引用|来源|佐证|证据|出处)|可追溯|原文定位|页码|证据链|对应.{0,6}(?:出处|来源|证据)",
     r"(?:each|every|per) .{0,14}(?:claim|statement|item).{0,24}(?:source|citation|evidence)|citations? (?:for|per) (?:each |every )?claim|page numbers?|traceable")
_add("require_reproducibility", "可复现要求", "可复现、复现步骤、随机种子或固定版本",
     "观察复现实验所需的额外说明和操作", r"可复现|可重复|复现(?:命令|步骤|方法)|随机种子|固定.{0,6}版本|锁定.{0,6}版本",
     r"reproducible|repeatable|reproduction steps|steps to reproduce|random seed|pin .{0,10}versions?")
_add("require_precision", "数值精度", "小数位、有效数字、舍入或容许误差",
     "识别需要精确数值验收的任务", r"小数(?:点后)?[一二三四五六七八九十\d]{1,4}位|有效数字|四舍五入|精确到|误差.{0,8}(?:以内|以下|不超过|[<≤])|容差",
     r"decimal places?|significant (?:digits|figures)|round to|tolerance|margin of error|precision of")
_add("require_length", "篇幅或条数", "数字搭配字、词、行、页、条、项等单位",
     "观察显式篇幅限制与实际输出量的关系", r"[一二三四五六七八九十百千万\d]{1,9}\s{0,4}(?:个字|字|词|行|页|条|项|句|段|个要点)(?!\s{0,3}(?:测试|用例|记录|日志|检查|数据|输入))",
     r"(?:\d{1,9}|one|two|three|four|five|ten)[ -](?:words?|lines?|pages?|items?|sentences?|points?|paragraphs?|characters?|tokens?)")
_add("require_time", "时限或响应速度", "限时、截止时间、完成时限或延迟阈值",
     "比较明确时限下的任务完成表现", r"限时|截止时间|截止日期|截至.{0,12}完成|[一二三四五六七八九十\d]{1,6}(?:秒|分钟|小时|天)(?:之?内|完成)|延迟.{0,8}(?:以下|不超过|[<≤])|今天.{0,8}前完成",
     r"deadline|due by|by (?:today|tomorrow|tonight)|(?:within|under|in less than) (?:\d{1,6}|one|two|five|ten) (?:ms|seconds?|minutes?|hours?|days?)|latency (?:under|below)")
_add("require_compatibility", "兼容性", "兼容、向后支持、跨平台或支持给定版本",
     "区分兼容性维护和独立实现", r"兼容|跨平台|支持.{0,8}(?:旧版|版本|多平台)|适配.{0,8}(?:环境|平台|版本)",
     r"compatible|compatibility|cross[ -]platform|support .{0,10}(?:versions?|platforms?)|backward compatibility")
_add("require_preservation", "保持原有内容", "保留、沿用、原样或保持不变等要求",
     "识别局部修改时的保真要求", r"保留|沿用|维持原|保持.{0,12}(?:不变|原样|原有|原来)|原样|不改动原",
     r"preserve|retain|keep .{0,22}(?:unchanged|intact|original|as is)|leave .{0,22}unchanged")
_add("require_stages", "分阶段交付", "先交样稿、阶段确认、分批交付或里程碑",
     "识别需要分轮验收的交付方式", r"分阶段|分批(?:完成|交付|提交)|里程碑|先.{0,8}(?:样稿|样例|草稿|初稿|预览|方案)|逐步确认",
     r"in stages|phased delivery|milestones?|first .{0,18}(?:draft|preview|proposal|sample)|(?:draft|preview|proposal|sample) first")
_add("require_approval", "执行前确认", "等待确认、先征得同意或获批后再做",
     "区分必要的确认轮次和返工轮次", r"(?:等|待|需|先|经).{0,8}(?:确认|同意|批准|授权)|(?:确认|同意|批准|授权)(?:之?后|再)",
     r"wait for .{0,12}(?:approval|confirmation|permission)|after (?:i|we) (?:approve|confirm)|ask (?:me )?(?:first|before|for approval)|before proceeding")
_add("require_audience", "指定读者", "面向特定读者、按读者水平或受众调整",
     "分析受众适配与改写轮次的关系", r"面向|读者是|目标受众|给.{0,10}(?:初学者|新手|小白|读者|学生|评委|客户|领导)看|适合.{0,8}(?:新手|初学者|学生)",
     r"audience|aimed at|for (?:a |an )?(?:beginner|beginners|novices?|students?|executives?|experts?|non[ -]technical readers?)|explain like")
_add("require_output_only", "限制附加说明", "仅输出指定结果或只给答案",
     "识别希望直接获得结果的请求", r"(?:只|仅)(?:需要?|要)?(?:输出|返回|给出|给我|提供|给答案|答案|结果)",
     r"(?:only|just) (?:output|return|give|provide|the answer|the result)|(?:answer|result|json|code) only")
_add("require_template", "指定模板或结构", "套用模板、沿用格式、按样式或模式生成",
     "比较有固定模板与自由排版的交付成本", r"模板|按.{0,8}(?:样式|格式|版式|结构)|沿用.{0,8}(?:格式|布局)|固定格式|字段顺序",
     r"template|schema|follow .{0,12}(?:format|layout|structure)|fixed format|field order")
_add("forbid_execution", "禁止实际操作", "执行、运行、部署、安装、发送、提交等操作",
     "检查仅咨询任务是否发生额外操作", r"执行|运行|部署|安装|提交|发布|发送|操作|上传|下载|启动",
     r"execut(?:e|ing)|run|running|deploy(?:ing)?|install(?:ing)?|submit(?:ting)?|publish(?:ing)?|send(?:ing)?|launch(?:ing)?|upload|download", "negative")
_add("forbid_changes", "禁止修改", "修改、删除、覆盖、写入等动作，或肯定语段明确只读、仅审阅",
     "区分只读审阅和允许修改的任务", r"修改|改动|改写|更改|编辑|写入|删除|覆盖|变更|改(?:文件|代码|动|原)",
     r"chang(?:e|ing|es)|alter(?:ing)?|modif(?:y|ying|ications?)|edit(?:ing|s)?|delet(?:e|ing)|writ(?:e|ing)|overwrit(?:e|ing)", "negative")
_add("forbid_external", "禁用外部来源", "联网、搜索、浏览网页或调用外部服务",
     "识别必须仅靠本地材料处理的请求", r"联网|上网|搜索|检索外部|外部(?:服务|来源|资料|接口)|浏览网页",
     r"browse|browsing|internet|web|online|external (?:sources|services|tools|data)|search(?:ing)?", "negative")
_add("forbid_disclosure", "禁止披露", "公开、泄露、共享、外传或披露等动作",
     "识别带有明确保密约束的任务", r"公开|泄露|披露|外传|共享|分享|透露|外发|上传.{0,8}(?:原文|数据|内容|文件)",
     r"disclos(?:e|ing)|reveal(?:ing)?|shar(?:e|ing)|leak(?:ing)?|make public|publish(?:ing)?", "negative")

# No unbounded wildcards or dynamic regex construction from user data.
_CODE_LINE = re.compile(
    r"(?:>|#include|(?:def|class|import|const|var|function|console\.log|"
    r"insert into|echo|public static|async def)(?:\s|\()|"
    r"from [\w.]{1,64} import |return [\"'{[(]|select .{0,80} from |"
    r"[\w.]{1,64}\s{0,8}=\s{0,8}['\"{\[]|[\w.]{1,64}\(|[\[{]\s{0,8}\")"
)
_OUTPUT_CUE = _rule(
    r"我想要|我需要|输出|交付|创建|制作|编写|写(?:一|出|个|份|封|段|篇)?|生成|新建|撰写|起草|构建|实现|"
    r"设计|开发|返回|提供|给出|给我|列出|绘制|画|做成|做一|做个|导出|转成|转为|转换为|"
    r"另存为|整理成|汇总成|生成为|改成|改为|形成|交付物|答案为|"
    r"(?:用|以)(?=.{0,18}(?:格式|形式|回答|呈现|表格|图表|清单|列表))",
    r"create|build|write|draft|generate|compose|make|develop|implement|produce|prepare|"
    r"provide|return|give|output|deliver|export|render|draw|design|include|supply|"
    r"convert .{0,36}?(?:into|to)|save as|as (?:a|an)|in (?=json|csv|xml|yaml|a table)"
)
_OUTPUT_END = re.compile(r"基于|根据|来自|参考|用于|关于|依据|\b(?:based on|from|about|using|for the existing)\b")
_READ_ONLY = _rule(r"只读|仅审阅|只审阅", r"read[ -]only|review only")


def _first_text(messages: list[dict]) -> str:
    if type(messages) is not list:
        return ""
    for item in messages[:_MAX_MESSAGES]:
        if type(item) is not dict or type(item.get("role")) is not str or item["role"] != "user":
            continue
        raw, _, _ = _read(item.get("content"), _FIRST_CHARS)
        lines = (line.strip() for line in instruction_text(raw.lower()).splitlines())
        return "\n".join(line for line in lines if line and not _CODE_LINE.match(line))
    return ""


def extract(messages: list[dict]) -> dict[str, bool | None]:
    """Null signals mean no analyzable first user text within the shared scan limits."""
    text = _first_text(messages)
    if not any(ch.isalnum() for ch in text):
        return dict.fromkeys(FIELDS)
    positive, negative, outputs = [], [], []
    for clause, negated in _positive_segments(text):
        if negated:
            negative.append(negated)
        if clause.strip():
            positive.append(clause)
            cue = _OUTPUT_CUE.search(clause)
            if cue:
                outputs.append(_OUTPUT_END.split(clause[cue.end():], maxsplit=1)[0])
    scopes = {"positive": "\n".join(positive), "negative": "\n".join(negative),
              "output": "\n".join(outputs)}
    result = {key: bool(pattern.search(scopes[scope]))
              for key, (scope, pattern) in _RULES.items()}
    result["forbid_changes"] |= bool(_READ_ONLY.search(scopes["positive"]))
    return result
