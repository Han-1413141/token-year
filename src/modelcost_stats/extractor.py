"""无状态、按任务提取。所有字段必须先登记定义，只有封闭枚举和数值能离开此边界。"""
from __future__ import annotations

import math
from functools import lru_cache

from . import dialogue, dynamics, intent, structure, telemetry, requirements, native, context_signals, patterns, workload, framing
from .features import FEATURE_DOMAINS
from .pricing import Catalog
from .records import CallTrace, MODES, distill

from . import cadence, phases, standard, brief_signals, history_signals, demand

VERSION = "task-features/1.3"
SCOPE_SECTIONS = frozenset(("brief","recent","demand","carry"))
SECTIONS = {
    "request": "首轮任务性质", "shape": "输入材料和结构", "action": "任务动作",
    "deliverable": "交付要求", "dependency": "依赖与限制", "workflow": "工作组织与判断要求", "interaction": "交互与回答",
    "usage": "调用、工具和用量", "trajectory": "执行过程与瓶颈", "cost": "费用",
    "context": "上下文与委托方式",
    "native": "回合、交互与子代理",
    "framing": "首问表达与操作要求", "history": "当前请求之前的对话",
    "patterns": "用户引导与核验行为", "workload": "执行负担与并行度",
    "cadence": "用量到达节奏", "phases": "执行阶段与委派", "standard": "公开标准价换算",
    "quality": "质量与验收", "coverage": "证据覆盖",
    "brief": "批量、核验和交付范围", "recent": "此前已结束的回合负担",
    "demand": "指令密度与工作跨度", "carry": "相邻首问的延续程度",
}
PRE = frozenset(("request", "shape", "action", "deliverable", "dependency", "workflow", "context", "framing", "history")) | SCOPE_SECTIONS
_BASE = {
    "category": ("任务主类", "优先使用封闭人工类别，否则在过滤标识、明确载荷和否定语段后按首轮中英文规则匹配。", "比较同一大类的需求。"),
    "difficulty": ("事前复杂度档", "优先使用封闭人工档，否则按任务种类、分析、分步、验证、长度和代码规则分档。", "控制输入工作量，不能代表实际难度。"),
    "language": ("文字类型", "按首轮汉字、拉丁字母和其他文字分档，过滤标识、链接和显式载荷。", "比较不同文字输入。"),
    "prompt_size": ("请求规模", "首轮可读文本字符数分档，未计附件内容。", "控制请求规模对用量的影响。"),
    "has_prompt": ("首轮输入可见", "首条用户消息有非空文本或明确媒体。", "识别可用于内容分析的任务。"),
    "has_context": ("有背景材料", "首轮有场景、环境或参考材料迹象。", "区分需补背景和已有资料的请求。"),
    "has_constraints": ("给出明确限制", "首轮有必须、禁止、长度或数量限制等线索。", "衡量条件密集程度。"),
    "has_acceptance": ("给出验收条件", "首轮提出预期结果或通过标准。", "研究要求是否可检查。"),
    "has_examples": ("给出示例", "首轮有样例、例子等引导词。", "研究示范与返工的关联。"),
    "has_format": ("指定形式", "首轮有格式、列表或结构化输出指令。", "比较格式约束带来的成本。"),
    "has_decomposition": ("分步要求", "首轮有先后关系、分步表述或多个编号条目。", "区分多阶段与单步交付。"),
    "has_verification_request": ("主动要求验证", "首轮提到核对、测试、验证或复现。", "分析用户提出验证和实际验收的差异。"),
    "has_source_request": ("要求来源", "首轮要求链接、出处或引用。", "比较证据要求对检索量的影响。"),
    "has_reference_material": ("材料线索", "识别附件、代码、链接占位或明确的材料起始标记。", "区分基于材料与从头生成。"),
    "has_attachment": ("有附件", "只认多模态分片中声明的附件类型。", "比较跨模态任务。"),
    "has_code": ("已有代码", "屏蔽路径、凭据及链接内容后识别首轮编程围栏或代码语法。", "区分代码输入与纯文字需求。"),
    "has_correction": ("出现后续纠错", "后续用户消息出现对错误和遗漏的明确表述。", "抓取返工线索，不作责任判定。"),
    "has_clarification": ("出现后续澄清", "后续用户消息出现补充条件或澄清意图的表述。", "区分补充背景和指正错误。"),
    "scan_limited": ("基本特征扫描受限", "首轮、后续或消息分片有一项超出基本规则上限。", "判断截断偏差。"),
}
_EXTRA = {
    "category_origin": ("分类依据", "是否由输入方预先声明类别。", "分开评估人工与自动标注。", "分档", ("declared", "rule", "missing")),
    "difficulty_origin": ("复杂度依据", "是否由输入方预先声明难度。", "判断分层依据可靠性。", "分档", ("declared", "rule", "missing")),
    "mode": ("工作方式", "只取请求前明确指定的工作流类型，缺省 unknown。", "区分批量、对话和代理任务。", "分档", MODES),
    "action_count": ("动作种类数", "首轮 intent 开头的动作信号中为真的数量。", "度量一项请求承载的不同工作。", "种", None),
    "deliverable_count": ("交付类型数", "首轮 output 开头的交付信号中为真的数量。", "识别复合交付。", "种", None),
    "dependency_count": ("依赖种类数", "首轮 needs 开头的依赖信号中为真的数量。", "区分单独完成和外部依赖。", "种", None),
    "constraint_count": ("约束种类数", "首轮 require 和 forbid 开头的质量、范围和权限信号为真的数量。", "度量限制的广度。", "种", None),
}
_OUTCOME = {"outcome", "evaluation", "independent_review", "verified_success", "rating",
            "checks_passed", "checks_total", "check_pass_share"}
_BILL = {"bill_source", "billed_calls", "estimated_calls", "unpriced_calls", "model_cost_per_million"}
_INPUT = "首条用户消息的可读部分"
_MISSING = {
    "request": "没有可读首轮或未提供相应声明。",
    "shape": "缺少首条用户消息或没有可分析文本。",
    "action": "首轮无可分析指令，或仅有代码、附件、网址等载荷。",
    "deliverable": "首轮无可分析指令，不能判断交付要求。",
    "dependency": "首轮无可分析指令，不能判断依赖。",
    "workflow": "首轮没有可分析的工作指令。",
    "interaction": "未观察到相应发言、续轮、相邻对或必要文本。",
    "usage": "未提供相应明细、状态或完整计数，或分母为零。",
    "trajectory": "记录不齐、没有足够的相邻事件，或分母为零。具体条件见本字段的判定规则。",
    "cost": "没有相应账单、完整用量、费率或可用的正分母。",
    "context": "首轮缺少可判断材料或指令。复现、期望、尝试等故障子项仅在描述异常时启用。",
    "framing": "首轮没有可分析的文字。",
    "history": "只有按回合分析且有可信的上文才能观察。已知新会话的首回合深度为零。",
    "patterns": "无可分析的普通用户输入、明确的最终答复或相应追加机会。",
    "workload": "相应主子回合的用量、计时或工具记录不足，或分母不成立。",
    "cadence": "缺少对应的通知、工具或回合时间，或有效样本和分母不足。",
    "phases": "未见相关执行事件、时钟、互动机会或档位，或分母不成立。",
    "standard": "缺少公开模型映射、相应用量、适用单价或正分母。换价只含已观察到的用量。",
    "native": "未提供结构化回合，或相关事件证据不足。子代理用量要求扫描目录并确认归属。",
    "quality": "没有提供相应评价、独立核验或检查记录。",
    "coverage": "没有可以计算覆盖率的记录。",
    "brief": "首条输入没有可分析的指令。",
    "recent": "上文不可确认、未结束、用量中断、样本不足或所需分母不成立。",
    "demand": "去掉标识与载荷后没有可读的中英文指令。",
    "carry": "上一回合没有在本次启动前结束、不能确认前序首问或比较材料不足。",
}


@lru_cache(maxsize=1)
def _catalogue() -> dict:
    specs = {}

    def add(key, spec, section, source, method, module):
        title, rule, use, unit, domain = spec
        if key in specs:
            raise RuntimeError("duplicate feature")
        specs[key] = {
            "label": title, "section": section, "at_request": section in PRE,
            "source": source, "method": method, "unit": unit, "domain": domain,
            "definition": rule, "use": use, "null_when": _MISSING[section],
            "implementation": "modelcost_stats/" + module + ".py",
        }

    for key, info in _BASE.items():
        values = FEATURE_DOMAINS[key]
        kind = "布尔" if type(values[0]) is bool else "分档"
        late = key in ("has_correction", "has_clarification", "scan_limited")
        source = "用户各轮文本" if late else _INPUT
        if key in ("category", "difficulty"):
            source += "或任务提供方声明"
        add(key, (*info, kind, values), "interaction" if late else "request", source, "规则或声明", "features")
    for key, spec in _EXTRA.items():
        add(key, spec, "request", "首轮信号或请求前声明", "统计或声明", "extractor")
    for key, spec in structure.FIELDS.items():
        add(key, spec, "shape", _INPUT + "及媒体分片类型", "结构分析", "structure")
    for key, info in intent.FIELDS.items():
        section = "action" if key.startswith("intent_") else "deliverable" if key.startswith("output_") else "dependency"
        add(key, (*info, "布尔", (False, True)), section, _INPUT, "双语规则", "intent")
    for key, spec in requirements.FIELDS.items():
        add(key, spec, "workflow", _INPUT, "工作结构信号", "requirements")
    for key, spec in dialogue.FIELDS.items():
        add(key, spec, "interaction", "用户和助手可观察的交互顺序", "顺序统计或双语规则", "dialogue")
    for key, spec in telemetry.FIELDS.items():
        if key in _OUTCOME:
            section, source = "quality", "任务结果、验收与评分字段"
        elif key in _BILL or key.endswith("_usd"):
            section, source = "cost", "任务账单、分项账单与版本费率"
        elif key.startswith("coverage_") or key == "usage_gap_reported":
            section, source = "coverage", "调用和工具记录的字段可用性"
        elif key in ("human_ms", "rework_ms", "wall_ms", "rework_share"):
            section, source = "usage", "任务计时和人工登记"
        else:
            section, source = "usage", "调用和工具记录"
        add(key, spec, section, source, "实测或按定义计算", "telemetry")
    for key, spec in dynamics.FIELDS.items():
        add(key, spec, "trajectory", "按输入顺序的调用与工具明细", "序列或区间统计", "dynamics")
    for key, spec in context_signals.FIELDS.items():
        add(key, spec, "context", _INPUT, "有界文字与材料类型规则", "context_signals")
    for key, spec in native.FIELDS.items():
        add(key, spec, "native", "Codex 原生回合、工具执行和子代理增量", "匹配回合后计算", "native")
    for key, spec in standard.FIELDS.items():
        add(key, spec, "standard", "主线程已记录用量和公开费率", "标准档重计，无实际扣款", "standard")
    for group, module in (("patterns", patterns), ("workload", workload), ("cadence", cadence), ("phases", phases)):
        for key, spec in module.FIELDS.items():
            add(key, spec, group, "有明确归属的结构化回合", "有界规则及数值统计", group)
    for key, spec in framing.FIELDS.items():
        add(key, spec, "framing", _INPUT, "去标识后的沟通线索", "framing")
    for key, spec in framing.HISTORY.items():
        add(key, spec, "history", "本次请求之前的记录", "前序事件分档", "framing")
    for key, spec in brief_signals.FIELDS.items():
        add(key, spec, "brief", _INPUT, "去标识范围与交付规则", "brief_signals")
    for key, spec in history_signals.FIELDS.items():
        add(key, spec, "recent", "同一会话本轮开始前结束的连续主回合", "近四轮的分档", "history_signals")
    for key, spec in demand.FIELDS.items():
        add(key, spec, "demand", _INPUT, "去标识的分句与操作类型规则", "demand")
    for key, spec in demand.HISTORY.items():
        add(key, spec, "carry", "当前及前回合的首条指令", "只输出档位", "demand")
    return specs


def dictionary() -> dict:
    """可公开的数据字典。没有用户数据或实例中的分类频次。"""
    return {
        "version": VERSION,
        "sections": SECTIONS.copy(),
        "buckets": {
            "scale": {"none": "0", "one": "1", "few": "2–3", "several": "4–8", "many": "9+"},
            "density": {"none": "0", "low": "(0, 10%)", "medium": "[10%, 40%)", "high": "[40%, 100%]"},
            "length": {"none": "0", "xs": "1–40", "s": "41–200", "m": "201–1000", "l": "1001–4000", "xl": "4001+"},
        },
        "fields": {k: v.copy() for k, v in _catalogue().items()},
    }


def _validate(values: dict, catalog: Catalog):
    specs = _catalogue()
    if set(values) != set(specs):
        raise ValueError("schema mismatch")
    for key, value in values.items():
        if value is None:
            continue
        spec = specs[key]
        if spec["unit"] == "模型别名":
            valid = type(value) is str and value in (catalog.labels | {"mixed", "unknown"})
        elif spec["unit"] == "布尔":
            valid = type(value) is bool
        elif spec["domain"]:
            valid = type(value) is str and value in spec["domain"]
        else:
            valid = type(value) in (int, float) and math.isfinite(value)
        if not valid:
            raise ValueError("unsafe feature value")


def _origin(raw, features, key):
    if raw.get(key) is not None:
        return "declared"
    return "rule" if features[key] != "unknown" else "missing"


def _prefix_count(signals, prefixes):
    values = [v for k, v in signals.items() if k.startswith(prefixes) and v is not None]
    return sum(values) if values else None


def _calculate(raw: dict, catalog: Catalog) -> tuple[dict, list[dict]]:
    if type(raw) is not dict:
        raise ValueError("invalid input")
    trace = CallTrace()
    row = distill(raw, catalog, trace=trace)
    messages = raw.get("messages", [])
    form = structure.extract(messages)
    semantic = intent.extract(messages)
    thread = dialogue.extract(messages)
    base = row.features.copy()
    if form["first_input_form"] in (None, "empty", "attachment"):
        # 无可观察机会和读完后没有检测到信号必须区分。
        for key in base:
            if key.startswith("has_") and key not in ("has_prompt", "has_attachment", "has_reference_material",
                                                       "has_correction", "has_clarification"):
                base[key] = None
        if not base["has_prompt"]:
            base.update(has_reference_material=None, has_attachment=None)
    if not thread["dialogue_followups"]:
        base.update(has_correction=None, has_clarification=None)
    values = {
        **framing.extract(messages), **context_signals.extract(messages), **base, **form, **semantic, **thread, **requirements.extract(messages),
        "mode": row.mode, "category_origin": _origin(raw, base, "category"),
        "difficulty_origin": _origin(raw, base, "difficulty"),
        "action_count": _prefix_count(semantic, "intent_"),
        "deliverable_count": _prefix_count(semantic, "output_"),
        "dependency_count": _prefix_count(semantic, "needs_"),
        "constraint_count": _prefix_count(semantic, ("require_", "forbid_")),
        **telemetry.extract(raw, row, trace),
        **dynamics.extract(trace.calls, trace.quotes, raw.get("tools", []), row.wall),
    }
    values.update(native.features(raw))
    values.update(standard.extract(trace.calls,values))
    signals = raw.get("_codex")
    values.update(brief_signals.extract(messages))
    values.update(demand.extract(messages))
    values.update({name:signals.values.get(name) if isinstance(signals,native.Signals) else None
                   for name in (*history_signals.FIELDS,*demand.HISTORY)})
    if isinstance(signals, native.Signals):
        if signals.continuation:
            for name, spec in _catalogue().items():
                if spec["at_request"] and name != "mode":
                    values[name] = None
        if not row.evaluation or row.evaluation == "unspecified":
            values["independent_review"] = None
        if not raw.get("tools"):
            values["tool_cost_usd"] = None
    if values["independent_review"]:
        from .followup_evidence import supports_review
        if not supports_review(raw):
            values["independent_review"] = values["verified_success"] = None
    _validate(values, catalog)
    parts = []
    for model, group in sorted(row.by_model.items()):
        if model not in catalog.labels | {"unknown"}:
            raise ValueError("unsafe model label")
        count = group["n"]
        parts.append({"model_label": model, "calls": count,
                      "costed_calls": group.get("costed", 0),
                      "model_cost_usd": group["cost"] / 1e9 if group.get("costed") == count else None,
                      **{name: group[name] if group.get(name + "_n") == count else None
                         for name in ("input_tokens", "output_tokens", "duration_ms")}})
    return {key: values[key] for key in _catalogue()}, parts


def extract_with_models(raw: dict, catalog: Catalog | None = None) -> tuple[dict, list[dict]]:
    """同时返回每个受信任模型的无序用量小计。"""
    try:
        return _calculate(raw, catalog if catalog is not None else Catalog.from_dict({"models": []}))
    except (ValueError, LookupError, TypeError, ArithmeticError, RecursionError):
        pass
    raise ValueError("任务字段或特征校验失败")


def extract_task(raw: dict, catalog: Catalog | None = None) -> dict:
    """提取单条扁平特征。无需用户、任务 ID、库、联网或调用模型。"""
    return extract_with_models(raw, catalog)[0]


def request_only(values: dict) -> dict:
    """只保留可在首次请求时观察到的字段。人工标签需由输入方确保事前提供。"""
    return {name: values[name] for name, spec in _catalogue().items() if spec["at_request"]}
