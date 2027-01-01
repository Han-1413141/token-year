"""把已提取的一行证据写成中文。只选固定语句，不接收或恢复任务正文。"""
from __future__ import annotations

from .code_apis import FIELDS as API_FIELDS
from .task_kind import _KINDS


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
        "forbid_execution": "按要求避免实际执行", "forbid_disclosure": "限制对外披露",
        "require_approval": "在指定环节先取得确认", "forbid_external": "限制外部访问",
        "forbid_changes": "限制对原件的改动", "require_preservation": "保留指定内容",
        "require_compatibility": "保持兼容", "require_template": "按指定模板组织内容",
        "brief_editable_output": "保留可编辑版本", "brief_official_check": "核对官方材料",
        "criterion_independent_check": "安排独立核查", "criterion_edge_cases": "检查边界或异常情况",
        "criterion_uncertainty": "说明结论的不确定性", "criterion_countercheck": "检查可能的反例",
        "criterion_minimize_cost": "控制预算", "require_traceability": "保留可追溯的依据",
        "require_reproducibility": "保证过程可复现", "workflow_scope_fence": "限定处理范围",
    })
    outputs = _items(row, _OUTPUTS, "output_")
    if row.get("task_kind_test") is True and "测试用例" in outputs:
        outputs.remove("测试用例")
    if row.get("task_kind_data_visualization") is True and "图表" in outputs:
        outputs.remove("图表")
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


def _code(row, *, concise=False):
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
    elif _count(row, "turns_user_led") > 1 or _count(row, "dialogue_followups_after_reply"):
        notes.append("用户和助手进行了多轮交流。")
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
    else:
        tools = [title for key, title in (("database", "数据库"), ("browser", "浏览器"), ("search", "检索"),
                                          ("web", "网页读取"), ("file", "文件处理"), ("terminal", "终端"),
                                          ("code", "代码执行")) if _count(row, "tool_" + key + "_count")]
        if tools:
            notes.append("执行记录中有" + _join(tools[:2]) + "工具的调用。")
    return "".join(notes)


def describe_parts(row: dict, context="", *, has_flow=False) -> tuple[str, str]:
    """只组合固定词表和结构化证据。未登记的结果不从回答、沉默或代码推断。"""
    from .outcome_story import outcome_story
    if type(row) is not dict:
        raise ValueError("需要单项任务的脱敏字段")
    # 外层负责固定场景句。这里只接收有无场景的提示，绝不复制 caller 提供的文本。
    focused = type(context) is str and bool(context)
    def intent(concise=False):
        # Concrete goals take precedence over broad tags inferred from words such as “configuration”.
        request = "" if focused and context.startswith("目标是") else _request(row, focused=focused, concise=concise)
        has_limits = any(row.get(key) is True for key in (
            "forbid_execution", "forbid_changes", "forbid_external", "forbid_disclosure", "require_approval",
        ))
        explicit_scope = focused and "交付时需要" in context
        scope = _scope(row, concise=concise and not has_limits) if has_limits or not explicit_scope else ""
        return request, scope

    request, scope = intent()
    code, process, outcome = _code(row), _process(row, has_flow=has_flow), outcome_story(row)
    if len(request + scope + code + process + outcome) > 296:
        request, scope = intent(concise=True)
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


def task_brief(raw, fields):
    """Compose approved phrases in task order. No raw values are interpolated."""
    from .context_story import describe_context, valid_context
    from .trajectory_story import describe_flow
    from .value_evidence import _external_stop
    raw = raw if type(raw) is dict else {}
    context = describe_context(raw)
    if context and not valid_context(context):
        context = ""
    flow = describe_flow(raw)
    progress = raw.get("progress")
    row = dict(fields)
    row["_story_external_stop"] = fields.get("outcome") != "success" and _external_stop(raw)
    row["_story_pending"] = isinstance(progress, dict) and progress.get("phase") not in (None, "ended")
    request, observations = describe_parts(row, context=context, has_flow=bool(flow))
    return _complete(context + request + flow + observations, fields)
