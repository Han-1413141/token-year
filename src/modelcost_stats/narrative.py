"""把已提取的一行证据写成中文。只选固定语句，不接收或恢复任务正文。"""
from __future__ import annotations

import re

from .code_apis import FIELDS as API_FIELDS
from .semantic_context import rule
from .task_kind import _KINDS


_DELIVERY = re.compile(r"提供|输出|交付|生成|导出|另存|保存为|返回|发给我|以.{0,14}形式给出|\b(?:provide|deliver|export|save as|return|output)\b")
_KEEP_LAYOUT = re.compile(r"(?:不要|不能|请勿|别|禁止|不得)(?:再|随意)?(?:修改|改动|更改|变更|改变|改).{0,8}(?:格式|排版|版式)|"
                          r"\b(?:do not|don't|never) (?:modify|change).{0,16}(?:layout|formatting)\b")
_WORK = {
    "feature": "开发新功能", "bugfix": "修复软件问题", "refactor": "重构代码",
    "test": "编写测试用例", "docs": "编写或更新技术文档", "tooling": "配置开发工具",
    "writing_draft": "起草文稿", "writing_edit": "编辑已有文字", "translation": "翻译或本地化内容",
    "research_search": "检索资料", "research_synthesis": "综合研究证据", "fact_check": "核对事实与来源",
    "data_cleaning": "清理数据", "data_analysis": "分析数据", "data_visualization": "制作数据图表",
    "visual_design": "设计视觉素材", "media_editing": "编辑音视频", "product_design": "设计产品交互",
    "office_document": "制作或整理办公文档", "office_workflow": "处理办公事务",
    "content_operation": "策划或发布内容", "support_case": "处理支持请求",
    "project_planning": "制定项目或活动计划", "learning_material": "编制教学材料",
    "learning_support": "讲解学习中的问题",
}
_GOALS = {
    "debug": "排查故障原因", "code_review": "审查代码", "test_run": "实际运行测试",
    "migrate": "迁移或适配系统", "train": "训练或微调模型", "optimize": "优化性能或资源开销",
    "deploy": "部署或发布软件",
}
_TOPICS = {
    "frontend": "前端界面", "backend": "后端接口", "database": "数据库", "concurrency": "并发与异步处理",
    "security": "安全与隐私", "data_processing": "数据处理", "network": "网络连接",
    "cloud": "云服务与基础设施", "ml": "机器学习", "mobile": "移动端", "filesystem": "文件存储",
    "automation": "流程自动化", "performance": "性能与资源成本", "citations": "文献来源",
    "multimedia": "图像或音视频", "verification": "测试与验证",
}
# A general action such as “revise” is hard to interpret without an object.
# Match only the cleaned, affirmative opening request. The two fixed labels
# describe the material discussed, never a file name or a claimed delivery.
_SUBJECTS = (
    rule("演示文稿的编排", r"幻灯片|演示文稿|答辩展示|演示稿|ppt", r"slides?|slide deck|presentation|powerpoint"),
    rule("文档的排版", r"排版|版式|页眉|页脚|分页", r"page layout|page breaks?|typesetting|document formatting"),
    rule("研究选题", r"科研选题|研究方向|选题|研究课题", r"research topics?|research questions?"),
    rule("论文和文献资料", r"论文|文献|参考书目|研究综述|引文", r"research papers?|manuscripts?|citations?|literature"),
    rule("实验设计与评估", r"消融实验|实验方案|实验设计|对照实验|复现实验|实验结果", r"ablation|experiments?|experimental design"),
    rule("项目计划书", r"计划书|项目申报书|项目申请书|策划书", r"project proposals?|business plans?|grant applications?"),
    rule("教学材料和题目", r"试卷|题目|课件|教案|习题|考试题|题库|教学材料", r"lesson plans?|teaching materials?|question bank|exercises?"),
    rule("图表与数据展示", r"图表|柱状图|饼图|散点图|可视化|折线图|仪表盘", r"charts?|plots?|dashboards?|data visuali[sz]ation"),
    rule("电子表格", r"表格|工作簿|工作表|单元格|电子表格|excel", r"spreadsheets?|worksheets?|excel|workbooks?"),
    rule("音视频素材", r"录音|视频|音频|字幕|配音|剪辑", r"videos?|audio|subtitles?|voiceovers?"),
    rule("图片和插画", r"图片|绘图|插画|海报|配图|生图|图像|立绘", r"images?|illustrations?|posters?|artwork"),
    rule("动画效果", r"动画|动效|过渡效果", r"animations?|motion graphics"),
    rule("产品介绍和推广", r"宣传文案|推广文案|产品介绍|宣传页|营销文案", r"marketing copy|product descriptions?|landing page"),
    rule("模型的计费与用量", r"用量|计费|定价|费用统计|价格库|账单|额度|套餐", r"token usage|pricing|quota|billing|subscriptions?"),
    rule("多语言支持", r"国际化|多语言|多语种|本地化翻译", r"locali[sz]ation|internationali[sz]ation|multilingual"),
    rule("网页与界面交互", r"网页|网站|侧边栏?|页面|界面|弹窗|按钮|布局|菜单", r"websites?|sidebar|user interface|dialog|buttons?|web page"),
    rule("软件安装与更新", r"安装包|安装程序|软件更新|更新软件|安装失败|版本升级", r"installers?|software updates?|installation"),
    rule("应用设置", r"配置文件|设置项|偏好设置|配置项|环境变量", r"configuration files?|settings|preferences|environment variables"),
    rule("插件与扩展", r"插件|扩展程序|浏览器扩展", r"plug-?ins?|extensions?|add-ons?"),
    rule("命令行工具", r"命令行|终端工具", r"command.line tools?|cli"),
    rule("代码仓库与版本管理", r"仓库|版本管理|代码合并|分支|提交记录|拉取请求", r"repositor(?:y|ies)|pull requests?|git branches|version control"),
    rule("构建和发布流程", r"构建|编译|发布版本|发版|发行包|打包|部署", r"build process|deployment|compilation|release pipeline"),
    rule("网络和代理设置", r"网络配置|代理设置|网络连接|网络代理|端口转发|断网|网速", r"network|proxy settings?|connection issues?"),
    rule("接口与数据交换", r"接口|导入|导出|协议适配|数据同步", r"api|endpoints?|data transfer|data sync"),
    rule("磁盘和文件管理", r"磁盘|硬盘|存储空间|[a-z]盘|清理空间|文件夹|目录结构", r"disks?|file management|folders?|disk space"),
    rule("自动化工作流", r"自动化|工作流|定时任务|批处理", r"automation|workflows?|scheduled tasks?"),
    rule("智能助手与工具调用", r"智能体|智能助手|子代理|工具调用|代理协作", r"agents?|tool calls?|assistant tools?"),
    rule("模型训练与推理", r"模型训练|训练模型|推理速度|模型推理|微调|训练进度", r"model training|inference|fine.tuning"),
    rule("数据集与标注", r"数据集|语料|数据标注|样本集|训练集|测试集", r"datasets?|corpus|corpora|data annotation"),
    rule("模型评测", r"模型评测|评测模型|基准测试|模型比较|对比模型|模型对比|性价比", r"benchmarks?|model evaluation|model comparison"),
)
_CATEGORY = {
    "coding": "软件开发", "writing": "文字处理", "research": "资料研究", "data": "数据处理",
    "math": "数学问题", "translation": "翻译", "planning": "计划安排", "creative": "创意制作",
    "support": "问题排查与支持", "operations": "日常操作", "information": "信息咨询",
}
_ACTIONS = {
    "diagnose": "定位问题原因", "review": "审阅现有材料", "explain": "解释问题",
    "compare": "比较不同方案", "recommend": "给出建议", "plan": "制定方案",
    "calculate": "计算或估算结果", "reason": "分析问题", "extract": "提取信息",
    "classify": "分类整理", "summarize": "概括主要内容", "merge": "整合材料",
    "convert": "转换格式", "translate": "翻译内容", "search": "查阅资料",
    "revise": "修改已有内容", "create": "制作新内容",
}
_OUTPUTS = {
    "report": "报告", "chart": "图表", "slides": "演示文稿", "table": "表格", "application": "可用的软件",
    "code": "代码", "tests": "测试用例", "proof": "证明过程", "structured": "结构化数据",
    "steps": "操作步骤", "list": "清单", "message": "消息文案", "media": "媒体素材", "file": "文件",
}
_LANGUAGES = {
    "python": "Python", "javascript": "JavaScript", "typescript": "TypeScript", "java": "Java",
    "go": "Go", "rust": "Rust", "c": "C", "cpp": "C++", "csharp": "C#", "php": "PHP", "ruby": "Ruby",
}
_API_NAMES = {
    group: {name: name for name in API_FIELDS["code_api_" + group + "_top"][4]}
    for group in ("database", "request", "concurrency", "retry", "io", "conversion", "regex", "structure", "iteration")
}


def _label(labels, value):
    """返回字典中的固定值。即使输入用的是伪造枚举，也不把输入值拼接进正文。"""
    return labels.get(value, "") if type(value) is str else ""


def _count(row, key):
    value = row.get(key)
    return value if type(value) is int and 0 < value <= 10**12 else 0


def _items(row, choices, prefix="", skip=()):
    return [label for key, label in choices.items() if key not in skip and row.get(prefix + key) is True]


def _join(parts, last="和"):
    if len(parts) < 2:
        return "".join(parts)
    return "、".join(parts[:-1]) + last + parts[-1]


def _request(row, *, focused=False, concise=False):
    declared = _label(_KINDS, row.get("task_kind_declared"))
    kinds = _items(row, _WORK, "task_kind_")
    single = _label(_WORK, row.get("task_kind_text"))
    if single and not kinds:
        kinds.append(single)
    goals = _items(row, _GOALS, "task_goal_")
    skip = set()
    if row.get("task_kind_test") is True or row.get("task_goal_test_run") is True:
        skip.add("verification")
    if row.get("task_kind_data_analysis") is True or row.get("task_kind_data_cleaning") is True:
        skip.add("data_processing")
    topics = _items(row, _TOPICS, "task_topic_", skip)
    primary = ""
    if kinds or goals:
        limit = 3 if concise else 4
        jobs = kinds[:limit - 1] + goals[:max(1, limit - len(kinds))]
        if row.get("intent_explain") is True:
            primary = "用户请助手说明如何" + _join(jobs, "并") + "。"
        elif row.get("forbid_execution") is True or row.get("demand_inquiry") is True:
            primary = "问题涉及如何" + _join(jobs, "并") + "。"
        else:
            primary = "用户希望" + _join(jobs, "并") + "。"
    elif declared:
        primary = "这项任务登记为" + declared + "。"
    else:
        explicit = "task_kind_count" not in row or type(row.get("task_kind_count")) is int
        actions = _items(row, _ACTIONS, "intent_") if explicit else []
        category = _label(_CATEGORY, row.get("category"))
        if actions:
            primary = "用户希望" + _join(actions[:2], "并") + "。"
        elif category and row.get("category_origin") == "declared":
            primary = "这项任务归入" + category + "类。"
        elif category and explicit and not topics:
            primary = "首问涉及" + category + "。"
    if topics and not focused:
        primary = "首问涉及" + _join(topics[:2 if concise else 4]) + "。" + primary
    return primary


def _scope(row, *, concise=False):
    items = []
    coverage = _label({"full": "逐项检查全部材料", "sample": "抽样检查", "both": "区分抽查和全面检查"},
                      row.get("brief_coverage"))
    if coverage:
        items.append(coverage)
    elif row.get("workflow_loop") is True or _label(
            {"few": "多项", "tens": "多项", "hundreds_plus": "多项"}, row.get("brief_batch_band")):
        items.append("批量处理多项内容")
    items += _items(row, {
        "brief_per_item_result": "逐项给出结果", "brief_revise_feedback": "按反馈修订",
        "brief_multi_pass": "分多轮处理", "workflow_alternatives": "提供备选方案",
        "brief_watch": "持续跟进进展", "workflow_fallback": "安排失败时的替代方案",
    })
    requirements = _items(row, {
        "no_release": "暂不发布版本", "no_push": "暂不推送代码", "offline_only": "仅在本机处理",
        "forbid_execution": "按要求避免实际执行", "forbid_disclosure": "限制对外披露",
        "require_approval": "在指定环节先取得确认", "forbid_external": "限制外部访问",
        "keep_layout": "保留原有格式",
        "forbid_changes": "限制对原件的改动", "require_preservation": "保留指定内容",
        "require_compatibility": "保持兼容", "require_template": "按指定模板组织内容",
        "brief_editable_output": "保留可编辑版本", "brief_official_check": "核对官方材料",
        "criterion_independent_check": "安排独立核查", "criterion_edge_cases": "检查边界或异常情况",
        "criterion_uncertainty": "说明结论的不确定性", "criterion_countercheck": "检查可能的反例",
        "criterion_minimize_cost": "控制预算", "require_traceability": "保留可追溯的依据",
        "criterion_tradeoffs": "说明方案间的取舍", "criterion_cross_language": "核对不同语言的表达",
        "needs_multi_source": "参考多个来源", "needs_freshness": "核实信息的时效性",
        "context_end_to_end": "验证完整流程", "require_stages": "分阶段交付",
        "require_reproducibility": "保证过程可复现", "workflow_scope_fence": "限定处理范围",
    })
    if row.get("keep_layout") is True:
        requirements = [p for p in requirements if p not in ("限制对原件的改动", "保留指定内容")]
    outputs = _items(row, _OUTPUTS, "output_")
    if row.get("task_kind_test") is True and "测试用例" in outputs:
        outputs.remove("测试用例")
    if row.get("task_kind_data_visualization") is True and "图表" in outputs:
        outputs.remove("图表")
    if row.get("web_file") is True:
        outputs = ["网页文件"]
    if outputs and not items:
        items.append("提供" + _join(outputs[:2]))
    if not requirements:
        requirements = _items(row, {"has_source_request": "列明来源", "has_verification_request": "核验结果",
                                    "has_format": "按指定格式交付"})
    instructions = items[:2] + requirements[:max(2, 4 - len(items))]
    if concise:
        instructions = (items[:1] + requirements[:1]) or instructions[:2]
    if instructions:
        return "处理时需" + _join(instructions, "，并") + "。"
    return ""


def _code(row, *, concise=False, selective=False):
    sources = []
    for key, title in (("user", "用户消息"), ("assistant", "助手回复"),
                       ("sample", "单独提供的样本"), ("edit", "工具确认写入的内容")):
        if _count(row, "logic_" + key + "_snippets"):
            sources.append(title)
    if not sources:
        return ""
    language = _label(_LANGUAGES, row.get("logic_language"))
    code = (" " + language + " " if language else "") + "代码"
    if len(sources) > 1:
        origin = _join(sources) + "中都包含" + code + "。"
    elif _count(row, "logic_edit_snippets"):
        origin = "工具回执确认写入过" + code + "片段。"
    elif _count(row, "logic_sample_snippets"):
        origin = "能检查的" + code + "仅来自单独提供的样本。"
    elif _count(row, "logic_assistant_snippets"):
        origin = "助手在回复中给出了" + code + "示例，无法据此确认已写入。"
    else:
        origin = "用户消息中附有" + code + "片段。"
    structures = [
        label for key, label in (
            ("async_function", "异步函数"), ("exception_handler", "异常捕获"),
            ("nested_function", "嵌套函数"), ("yield", "生成器"), ("loop", "循环"),
            ("branch", "条件分支"), ("class", "类定义"), ("function", "函数定义"),
        ) if _count(row, "logic_" + key + "_n")
    ]
    apis = []
    for group, names in _API_NAMES.items():
        name = _label(names, row.get("code_api_" + group + "_top"))
        if name and _count(row, "code_api_" + group + "_calls"):
            apis.append(name)
    if selective:
        # Name a specific public operation in the observed code. A helper
        # signature, loop or import alone says little about the work.
        generic = {"str", "int", "float", "dict", "list", "bool", "set", "len", "range", "open", "pathlib.Path"}
        selected = [name for name in apis if name not in generic][:1 if concise else 2]
        if not selected:
            return ""
        if len(sources) == 1:
            subject = sources[0]
        else:
            subject = "所记录的" + code
        return subject + "中有对 " + _join(selected, " 和 ") + " 的调用。"
    details = []
    if "函数定义" in structures and ("异步函数" in structures or "嵌套函数" in structures):
        structures.remove("函数定义")
    if structures:
        details.append(_join(structures[:1 if concise else 3]))
    if apis:
        details.append("对 " + _join(apis[:1 if concise else 2], " 和 ") + " 的调用")
    if details:
        origin += "静态分析可见" + _join(details, "，以及") + "。"
    elif row.get("logic_scan_limited") is True or _count(row, "logic_skipped_n"):
        origin += "部分代码未能纳入结构分析。"
    return origin


def _process(row, *, has_flow=False):
    notes = []
    steering = [phrase for key, phrase in (
        ("pattern_mid_correction", "指出了错误或遗漏"), ("pattern_mid_expansion", "增加了工作内容"),
        ("pattern_mid_material", "补充了材料"), ("pattern_late_verification", "补充了核查要求"),
        ("pattern_late_format", "补充了格式要求"), ("pattern_mid_progress", "询问了进度"),
    ) if _count(row, key)]
    if steering:
        notes.append("处理过程中，用户" + _join(steering[:2], "，也") + "。")
    elif _count(row, "midturn_messages"):
        notes.append("用户在执行过程中追加了指令。")
    elif _count(row, "dialogue_expansions") or _count(row, "dialogue_supplements"):
        notes.append("后续消息中，用户又补充了要求。")
    if _count(row, "after_correction_replied_n"):
        notes.append("用户在后续回合指出问题后，助手再次给出了答复。")
    elif _count(row, "after_correction_only_n") or _count(row, "dialogue_corrections_after_reply"):
        notes.append("答复后，用户提出了纠错意见。")
    elif has_flow:
        return "".join(notes)
    elif _count(row, "process_failed_tool_same_kind_later_n"):
        notes.append("有工具调用失败，后来发起的同类操作有成功记录。")
    elif _count(row, "tool_failures") or _count(row, "tool_observed_failures"):
        notes.append("执行期间有工具调用失败。")
    elif _count(row, "turns_resumed"):
        notes.append("会话曾在中断后恢复。")
    elif _count(row, "turns_aborted"):
        notes.append("部分回合中途停止。")
    return "".join(notes)


def _intent(row, context, concise=False):
    # Read only flags from context. Callers cannot supply arbitrary prose.
    focused = type(context) is str and bool(context)
    request = "" if focused and context.startswith("目标是") else _request(row, focused=focused, concise=concise)
    limits = any(row.get(key) is True for key in (
        "no_release", "no_push", "offline_only", "keep_layout",
        "forbid_execution", "forbid_changes", "forbid_external", "forbid_disclosure", "require_approval",
    ))
    scope = ""
    if limits or not (focused and "交付时需要" in context):
        scope = _scope(row, concise=concise and not limits)
    return request, scope


def describe_parts(row: dict, context="", *, has_flow=False) -> tuple[str, str]:
    """只组合固定词表和结构化证据。未登记的结果不从回答、沉默或代码推断。"""
    from .outcome_story import outcome_story
    if type(row) is not dict:
        raise ValueError("需要单项任务的脱敏字段")
    request, scope = _intent(row, context)
    code, process, outcome = _code(row), _process(row, has_flow=has_flow), outcome_story(row)
    if len(request + scope + code + process + outcome) > 296:
        request, scope = _intent(row, context, concise=True)
    if len(request + scope + code + process + outcome) > 296:
        code = _code(row, concise=True)
    if len(request + scope + code + process + outcome) > 296:
        process = process.split("。", 1)[0] + "。" if process else ""
    return request + scope, code + process + outcome


def _complete(story, fields):
    if not story:
        return ""
    if len(story) < 72:
        level = _label({"low": "较低", "medium": "中等", "high": "较高"}, fields.get("difficulty"))
        if level:
            story += "按最初的要求估计，任务复杂度" + ("为中等" if level == "中等" else level) + "。"
    if len(story) < 12:
        story = "从这项任务的记录看，" + story
    return story


def describe(row: dict, context="") -> str:
    story = "".join(describe_parts(row, context))
    if type(context) is str and context:
        return story
    return _complete(story, row) or "记录中没有足够信息说明任务目标、执行过程或验收结果。"


def _materials(fields, requests, context):
    subjects = []
    if requests and not context.startswith("目标是"):
        opening = requests[0][0]
        subjects = [label for label, pattern in _SUBJECTS if pattern.search(opening)]
    attachments = _items(fields, {"first_image": "图片", "first_document": "文档",
                                  "first_audio": "音频", "first_video": "视频"})
    source = "首问涉及" + "、".join(subjects[:2]) + "。" if subjects else ""
    if attachments:
        source += "用户随附了" + _join(attachments[:2]) + "。"
    return source


def _request_evidence(first, fields, requests, advisory):
    """对有原始指令的任务，叙述只采信清理后的首问；不更改统计行。"""
    from . import brief_signals, context_signals, intent, requirements
    from .features import _FEATURE_RULES
    from .task_kind import _rules
    if first is None:  # 纯特征或登记记录没有更细的指令来源。
        return fields
    proof = {"task_kind_declared": fields.get("task_kind_declared")}
    if fields.get("category_origin") == "declared":
        proof.update(category=fields.get("category"), category_origin="declared")
    for key in ("first_image", "first_document", "first_audio", "first_video"):
        proof[key] = fields.get(key)
    if not first:
        return proof
    # 引用不等于交付；只保留材料类型，不依据名称或 IDE 标题推断动作。
    for key in ("context_ref_file", "context_ref_path", "context_ref_document", "context_ref_web",
                "context_ref_sheet", "context_ref_code"):
        proof[key] = fields.get(key)
    messages = [{"role": "user", "content": first}]
    for key, value in intent.extract(messages).items():
        if key.startswith("forbid_"):
            proof[key] = value
    for key, value in context_signals.extract(messages).items():
        if key.startswith("context_symptom"):
            proof[key] = value
    proof["keep_layout"] = bool(_KEEP_LAYOUT.search(first))
    proof["no_release"] = bool(re.search(r"(?:不要|先不|暂不|不准|禁止|不用|无需|别|请勿|不)(?:再|给我|直接|自行|自动)?(?:发版|上线|发布新?版本)|\b(?:do not|never|don't) (?:publish|release)\b", first))
    proof["no_push"] = bool(re.search(r"(?:不要|暂不|禁止|别|请勿|不)(?:再|自行|直接)?推送|\b(?:do not|never|don't) push\b", first))
    proof["offline_only"] = bool(re.search(r"(?:只|仅)(?:能|允许|可|需要)?在(?:本地|本机)(?:进行|操作|处理|运行|完成)|\blocal only\b", first))
    if not requests:
        return proof
    normal, edits = requests[0]
    if not edits:
        return proof
    actions = [{"role": "user", "content": edits}]
    proof["task_kind_count"] = 0
    proof.update({key: bool(pattern.search(normal)) for key, pattern in _rules["topic"].items()})
    # 提到“开发文件上传功能”等并不表示要交付文件。
    outputs = not advisory and bool(_DELIVERY.search(normal))
    proof["web_file"] = outputs and bool(re.search(r"html\s*文件|网页文件|\bhtml file\b", normal))
    for key, value in intent.extract(actions).items():
        if not key.startswith("forbid_") and (outputs or not key.startswith("output_")):
            proof[key] = value
    proof.update(brief_signals.extract(actions))
    proof.update(requirements.extract(actions))
    for key in ("has_format", "has_source_request", "has_verification_request"):
        proof[key] = bool(_FEATURE_RULES[key].search(normal))
    return proof


def _context_clues(proof):
    refs = _items(proof, {"document": "文稿", "sheet": "表格", "code": "程序材料", "web": "网页",
                          "file": "文件", "path": "路径"}, "context_ref_")
    if "文件" in refs and any(ref in refs for ref in ("文稿", "表格", "程序材料")):
        refs.remove("文件")
    clues = "首问含" + _join(refs[:2]) + "引用。" if refs else ""
    if proof.get("context_symptom") is True:
        conditions = _items(proof, {"trigger": "触发条件", "expected": "期望表现", "attempt": "尝试过的办法"},
                            "context_symptom_")
        clues += "用户描述了异常现象" + ("和" + _join(conditions) if conditions else "") + "。"
    return clues


def _followup(units, known):
    labels = {"addition": "后续追加", "revision": "后续修订", "verification": "后续要求核查", "new_goal": "另一个目标"}
    notes = []
    for role, _, text in units:
        if role not in labels or text.split("，", 1)[0].rstrip("。") in known:
            continue
        note = labels[role] + "：" + text
        if len(note) <= 84:
            notes.append(note)
            known += note
        if len(notes) == 2:
            break
    return "".join(notes)


def _changes(row, observed):
    """Only report changes supported by the sequence of user-led turns."""
    notes = []
    if _count(row, "after_correction_replied_n") and "再次给出" not in observed:
        notes.append("用户在答复后指出问题，助手在下一回合重新答复。")
    elif _count(row, "after_combined_n") and "并追加" not in observed:
        notes.append("收到答复后，用户既提出纠正意见，也追加了要求。")
    elif _count(row, "after_correction_only_n") and "指出" not in observed and "纠错" not in observed:
        notes.append("用户在收到答复后指出了问题。")
    if _count(row, "after_verify_request_n") and "核查" not in observed:
        notes.append("用户还要求核查答复。")
    elif _count(row, "pattern_mid_material") and "补充了材料" not in observed:
        notes.append("处理过程中，用户补充了材料。")
    if row.get("pattern_scan_limited") is False:
        added = []
        for key, label in (("constraint", "限定条件"), ("format", "输出形式"),
                           ("verification", "核验要求"), ("acceptance", "验收标准")):
            k = "pattern_late_" + key
            if 0 < _count(row, k) <= _count(row, k + "_n"):
                added.append(label)
        if added:
            notes.append("有回合在中途追加时才提到" + _join(added) + "。")
    return "".join(notes)


def _interaction(fields):
    notes = []
    if _count(fields, "dialogue_clarification_replies"):
        notes.append("助手请求澄清后，用户继续作了回应。")
    elif _count(fields, "dialogue_followup_questions"):
        notes.append("用户在后续消息中继续提问。")
    elif _count(fields, "dialogue_followups_after_reply"):
        notes.append("用户在收到答复后又发了消息。")
    elif _count(fields, "dialogue_replies"):
        notes.append("记录中可以看到用户请求和助手回复。")
    return "".join(notes)


def _last_format(fields):
    if fields.get("dialogue_scan_limited") is not False or not _count(fields, "dialogue_assistant_messages"):
        return ""
    shape = _label({"json": "结构化数据", "code": "代码块", "table": "表格",
                    "list": "列表", "heading": "分节标题", "media": "媒体内容"},
                   fields.get("dialogue_output_shape"))
    return "记录中最后一条助手消息含有" + shape + "。" if shape else ""




def task_brief(raw, fields):
    return brief_with_units(raw, fields)[0]


def brief_with_units(raw, fields, *, changes=None):
    from .work_units import describe_units
    if changes is None:
        changes = set()
    units = describe_units(raw, changes=changes)
    return _compose_task(raw, fields, units, "cancelled" in changes), units


def _compose_task(raw, fields, units, cancelled):
    """只从本机证据生成封闭词表中的完整句子，不插入来源中的任何自由文本。"""
    from .activity_story import activity_sections, turn_note
    from .context_story import _instructions, context_from_requests, first_request, valid_context
    from .request_detail import intent_clue
    from .outcome_story import outcome_sections
    from .trajectory_story import describe_flow
    raw = raw if type(raw) is dict else {}
    requests = _instructions(raw)
    context = context_from_requests(requests)
    if context and not valid_context(context):
        context = ""
    initial = [text for role, _, text in units if role == "initial"]
    advisory = initial and all(action in ("review", "plan", "explain", "recommend", "search", "diagnose", "analyze")
                               for role, action, _ in units if role == "initial")
    first = first_request(raw)
    proof = _request_evidence(first, fields, requests, advisory)
    materials = _materials(proof, requests, context)
    request, scope = _intent(proof, context or materials)
    opening, _, later = context.partition("后续要求")
    if not opening.startswith("目标是") and initial:
        # 只有交付约束时也保留主动作，避免用广义意图重新解释咨询或核查。
        detail = "".join(text.split("，", 1)[0].rstrip("。") + "。" if opening else text for text in initial[:3])
        if len(detail) <= 150:
            opening = detail + opening
            request = ""
    if not initial and first and not request and not opening.startswith("目标是"):
        request = intent_clue(first, requests[0][0] if requests else "")
    goal = materials + request + opening.removeprefix("目标是") + scope + ("后续要求" + later if later else "")
    goal += _followup(units, goal)
    if len(goal) < 380:
        goal += _context_clues(proof)
    if cancelled:
        goal = "用户撤销了先前的要求。" + ("其余要求见工作项。" if units else "")
    # The detailed actions are separate, reviewable items. A new goal in a
    # session does not inherit the status or cost of the previous one.
    multiple = any(unit[0] == "new_goal" for unit in units) or _count(fields, "after_new_goal_n")
    if multiple:
        goal += "会话中还出现了新的目标，以下过程和投入按整段会话记录。"
    flow = describe_flow(raw)
    # Timed feedback takes precedence over the same evidence in the counts.
    process = flow
    if "用户" not in flow and not later:
        process += _process(fields, has_flow=bool(flow))
    if not process:
        process = _interaction(fields)
    outcome, cost = outcome_sections(fields, raw, changed_goal=multiple or cancelled)
    changes = _changes(fields, process + outcome) + _last_format(fields) + turn_note(fields, process)
    if len(goal + process + changes + outcome + cost) < 828:
        process += changes
    code = _code(fields, selective=True, concise=len(goal + process + outcome + cost) > 690)
    # Preserve the last observed action and the verdict before optional
    # implementation detail. Leave space for an editable user annotation.
    if len(goal + process + code + outcome + cost) <= 828:
        process += code
    if goal or process or outcome or cost:
        # 不用活动档位替换证据不足提示；先保留验收与结算，再按整句添加。
        activity, usage = activity_sections(fields)
        if len(goal + process + outcome + cost + activity + usage) <= 868:
            process += activity
            cost += usage
    parts = (("目标", goal), ("过程", process), ("结果", outcome), ("投入", cost))
    story = "".join("【" + label + "】" + text for label, text in parts if text)
    if len(story) > 900 and scope:
        # Preserve every verdict when the request has many constraints.
        story = story.replace(scope, "", 1)
    if not story:
        return "【记录】现有信息不足以说明任务的具体要求和结果。"
    if len(story) < 12:
        story = "这条记录显示，" + story
    return story if len(story) <= 900 else "【记录】任务包含多项要求，请结合分项核对。"
