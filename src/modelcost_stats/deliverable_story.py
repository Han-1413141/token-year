"""末条答复只提供交付线索。识别结果用固定短语重述，不参与任务验收。"""
from __future__ import annotations

import re

from . import patterns
from .context_story import _CHANGE, _INJECTED, _PAYLOAD
from .dialogue import _STRUCTURES
from .features import _MAX_MESSAGES, _read, _rule
from .task_kind import _BLOCK, _FORWARD, _QUOTE, _SCRIPT, _forwarded


# 先找明确的交付动作，再在其宾语内识别类型。不能把首问里想要的文件、
# 答复里提到的参考材料或待办事项，直接算作交付物。
_OFFER = _rule(
    r"(?:已(?:经)?(?:为你|帮你)?(?:完成|生成|输出|导出|交付|写好|整理好?|提供|附上|制作|新增|补充|给出)|"
    r"(?:完成|生成|导出|写好|整理|提供|附上|制作|新增|补充|给出|列出)了|以下是|下面是|这是|附上|"
    r"已.{0,12}并(?:导出|生成|提供|附上|整理|交付)|(?:交付物|成果|下载|附件|产物|成品|交付文件)[ ：:]|\[下载)",
    r"here (?:is|are)|attached|delivered|created|generated|prepared|exported|provided|download|deliverables?")
_READY = _rule(r"已(?:经)?(?:完成|生成|导出|写好|整理好|交付|附上|做好|保存)|如下[：:]",
               r"(?:is|are) (?:ready|attached)|(?:has|have) been (?:created|exported|generated)")
_ARTIFACTS = (
    ("修订稿", _rule(r"修订稿|修改稿|修订版|改写稿|润色稿", r"revised (?:draft|version|manuscript)")),
    ("译文", _rule(r"译稿|译文|翻译稿|翻译版", r"translation|translated (?:text|version)")),
    ("初稿", _rule(r"初稿|草稿", r"(?<!revised )(?:first |initial )?draft")),
    ("定稿", _rule(r"定稿|终稿", r"final (?:version|manuscript)")),
    ("摘要", _rule(r"摘要|内容提要", r"abstract|summary")),
    ("提纲", _rule(r"提纲|大纲", r"outline")),
    ("报告", _rule(r"报告|简报", r"report|briefing")),
    ("演示文稿", _rule(r"幻灯片|演示文稿|演示稿", r"pptx?|slides?|slide deck|presentation")),
    ("参考来源", _rule(r"来源(?:清单|列表|链接)?|参考文献|参考资料|引文列表", r"sources?|references|bibliography")),
    ("研究结论", _rule(r"研究结论|分析结论|主要发现|研究发现", r"(?<!review )findings|conclusions")),
    ("对照表", _rule(r"对照表|对比表|比较表", r"comparison table")),
    ("清洗后的数据", _rule(r"清洗后的?数据|清洗结果|去重后的?数据", r"cleaned (?:data|dataset)")),
    ("数据表", _rule(r"汇总表|统计表|明细表|工作簿|数据表|电子表格", r"spreadsheet|workbook|xlsx|csv")),
    ("图表", _rule(r"图表|折线图|柱状图|散点图|统计图|可视化图", r"charts?|plots?|graphs?")),
    ("补丁", _rule(r"补丁|代码改动", r"patch(?:es)?|code changes")),
    ("测试用例", _rule(r"测试用例|回归用例|测试脚本", r"test (?:cases?|scripts?)")),
    ("脚本", _rule(r"(?<!测试)脚本", r"(?<!test )scripts?")),
    ("安装包", _rule(r"安装包|可执行文件", r"installer|executable")),
    ("审查意见", _rule(r"审查意见|评审意见|审稿意见|审查结果", r"review comments|review findings")),
    ("操作步骤", _rule(r"操作步骤|操作指南|操作说明|复现步骤", r"steps|instructions|walkthrough")),
    ("建议", _rule(r"改进建议|修改建议|修复建议|建议清单", r"recommendations|suggestions")),
    ("方案", _rule(r"方案|计划书", r"proposal|plan")),
    ("文档", _rule(r"文档|说明书|手册", r"documentation|manual|docx?|document")),
    ("表格", _rule(r"(?<!电子)表格", r"(?<!comparison )tables?")),
    ("媒体文件", _rule(r"插画|图片|海报|视频|音频", r"images?|posters?|videos?|audio")),
)

# 同一句中可同时出现改动和未决事项。后者独立选取，不让肯定措辞掩盖失败。
_CHANGES = (
    ("已按反馈修订", _rule(
        r"(?:已(?:经)?(?:按|根据|依照).{0,8}(?:反馈|意见|指出的.{0,5}问题)|"
        r"(?:按|根据|依照).{0,8}(?:反馈|意见)已(?:经)?)"
        r"(?:重新|再次|又|做了|进行(?:了)?){0,2}(?:修改|改写|修订|修正|调整|重写|修复|返工|重做|更正)",
        r"(?:revised|rewrote|reworked|updated|fixed).{0,30}(?:based on|following|after) (?:your |the )?feedback")),
    ("已修订文稿", _rule(r"已(?:经)?(?:重新)?(?:修订|重写|润色|改写|校对|修改)了?(?:正文|文稿|原稿|稿件|全文|报告|文章|论文|段落|文档)|"
                         r"(?:文稿|正文|全文|稿件|文章)已(?:经)?(?:修订|重写|润色|改写|校对)",
                         r"(?:revised|rewrote|proofread|edited) (?:the |your )?(?:text|manuscript|draft|report|article)")),
    ("已核对资料来源", _rule(r"已(?:经)?(?:逐条|逐项|逐一)?(?:核对|核实|核查|查证|校验)了?(?:引用|来源|引文|参考文献|文献|出处)|"
                           r"(?:来源|引文|出处|引用)已(?:经)?(?:核对|核实|核查)",
                           r"(?:verified|checked) (?:all |the )?(?:references|sources|citations)")),
    ("已去除重复数据", _rule(r"已(?:经)?(?:完成)?(?:数据|数据清洗和)?去重|已(?:经)?(?:删除|去除|移除|合并)了?重复(?:项|行|记录|数据)",
                          r"deduplicated (?:the )?(?:data|records)|removed duplicate (?:rows|records)")),
    ("已清洗数据", _rule(r"已(?:经)?(?:完成数据清洗|清洗了?数据)|数据已(?:经)?清洗", r"cleaned (?:the )?(?:data|dataset)")),
    ("发现数据不一致", _rule(r"(?:数据|统计结果|计算结果|账目|两表)(?:存在差异|不一致|对不上)", r"data (?:differ|do not match)")),
    ("已修复问题", _rule(r"已(?:经)?(?:成功)?修复(?!方案|建议|步骤)|已(?:经)?(?:完成.{0,6}修复|解决了?(?:问题|故障))|"
                        r"(?:问题|缺陷|故障|错误)已(?:经)?(?:解决|修复)",
                        r"(?:i |we )?(?:have )?(?:fixed|resolved) (?:the |a |an )?(?:issue|bug|error|defect)")),
    ("已补充测试", _rule(r"(?:已(?:经)?(?:新增|补充|添加|补上)了?|(?:新增|补充|添加|补上)了)(?:单元|回归|集成)?测试(?!用例)",
                        r"added (?:unit |regression |integration )?tests?")),
    ("已修改代码", _rule(r"已(?:经)?(?:修改|更新|重构)了?(?:代码|实现|脚本)|代码已(?:经)?(?:修改|重构)",
                        r"(?:updated|modified|refactored) (?:the )?(?:code|script)")),
    ("已定位问题原因", _rule(r"已(?:经)?(?:定位|查明|找到)了?(?:问题|原因|故障|根因)", r"(?:found|identified) the root cause")),
    ("已回滚改动", _rule(r"已(?:经)?(?:回滚|撤销改动|撤回修改)", r"rolled back (?:the )?changes")),
    ("已合并代码改动", _rule(r"已(?:经)?合并了?(?:代码|补丁|改动|拉取请求)", r"merged (?:the )?(?:patch|pull request)")),
    ("已完成部署", _rule(r"已(?:经)?(?:成功)?部署(?:完成|到|至|了|$)|部署(?:已经?|成功)完成",
                       r"(?:i |we )(?:have )?deployed (?:the )?(?:service|app|site)")),
)
_LIMITS = (
    ("验收未通过", _rule(r"验收(?:没有|未能?|不)通过|未通过验收|验收失败", r"acceptance (?:check|test)s? failed")),
    ("仍待验收", _rule(r"(?:未|还没|没有|待|等候|等待)(?:进行|完成|用户|人工|最终)?验收|验收(?:尚未|还未|未)进行",
                     r"(?:pending|awaiting) acceptance|not (?:yet )?accepted")),
    ("问题仍未解决", _rule(r"(?:问题|故障|错误|缺陷)(?:仍然?|依然|尚|还)?(?:存在|没解决|未解决|未修复)|仍(?:会|然)?报错|"
                         r"未(?:能)?(?:修复|解决)(?:问题|故障|错误|缺陷|$)",
                         r"(?:bug|issue|error) (?:persists|is still present|remains unresolved)")),
    ("交付尚未完成", _rule(r"(?:无法|未能|尚未|还没)完成(?:交付|本次任务)|(?:任务|交付)尚未完成",
                         r"(?:unable to|could not|couldn't) (?:complete|deliver) (?:the )?(?:task|work)")),
    ("未找到可靠依据", _rule(r"(?:未能?|没有|没能)(?:查到|找到|检索到)(?:可靠|可信|有效|权威|直接)?(?:来源|证据|依据|文献|资料)|证据不足",
                         r"no (?:reliable |credible )?(?:evidence|sources) (?:was |were )?found|insufficient evidence")),
    ("仍有来源未核实", _rule(r"(?:未能|无法|尚未|没有)核实(?:来源|出处|引用)|(?:来源|出处|引用)(?:尚未|未能|无法|未)核实",
                           r"(?:unable to|could not|couldn't) verify (?:the )?(?:sources?|references?|citations?)")),
    ("仍需补充材料", _rule(r"(?:仍需|还需|请你)(?:要)?(?:补充|提供)(?:原始)?(?:材料|文件|数据|资料)",
                         r"(?:still need|please provide) (?:the )?(?:source files|original data)")),
    ("仍需授权", _rule(r"(?:缺少权限|权限不足|没有权限|需要(?:你|用户)?授权|等待(?:你|用户)?授权)",
                      r"permission denied|missing permissions|authorization required")),
    ("仍待用户确认", _rule(r"(?:等(?:待)?|需要|仍需|还需)(?:你|用户|您)确认", r"waiting for (?:your |user )confirmation")),
    ("尚未发布", _rule(r"(?:尚未|未|还没有|没有)(?:发布|上线|部署)", r"not (?:yet )?(?:published|deployed|released)")),
)
# “没有验收失败”既不能缩写成“验收失败”，也不能反推所有项目通过。
_NO_VERDICT = _rule(
    r"(?:等待|等候|待|期待|希望|未见|未发现|未出现|没有|无|零|0)(?:任何|一项|一条|相关|所有)?"
    r"(?:单元|回归|集成|端到端)?(?:测试|用例|检查|验证|复测|验收)(?:结果)?(?:已|全部|均)?(?:通过|失败)",
    r"(?:no|zero|0|not a single|none of the) (?:unit |regression |integration |acceptance )?"
    r"(?:tests?|checks?|validation) (?:have |has )?(?:passed|failed)")
_FAILED = _rule(r"(?:测试|用例|检查|复测|验证)(?:未能?|没[有能]?|不)通过|未通过(?:测试|检查|验证)|"
                r"(?:测试|用例|检查|复测|验证)(?:仍|依然|部分)?失败",
                r"(?:tests?|checks?|validation) (?:still )?(?:failed|did not pass|didn't pass)")
_PARTIAL = _rule(r"(?:部分|少数|个别|多数|有些|仅有|只有).{0,10}通过|仅通过(?:了)?部分",
                 r"some|only|part of|a few|most|partially")
_PASSED = _rule(r"(?:测试|用例|检查|复测|验证)(?:均|全部|全都|已|都|均已|全部已|已全部|仅?部分)?通过(?:了)?$|"
                r"已通过(?:全部|所有|单元|回归)?(?:测试|检查|验证)$", r"(?:tests?|checks?|validation) (?:all )?passed$")
_NOT_RUN = _rule(r"(?:测试|检查|验证)(?:尚未|未能?|没有|无法)(?:执行|运行|完成)|尚待(?:验证|复测|核实)",
                 r"(?:tests?|checks?) (?:were )?(?:not run|skipped)")
_SKIPPED_SUITE = _rule(
    r"(?:未能?|没[有能]?|无法|不能)(?:实际)?(?:执行|运行|完成|进行|跑)?"
    r"(?:单元|回归|集成|端到端|冒烟|性能|自动化|完整|全量)测试",
    r"(?:did not|didn't|could not|couldn't|unable to) run (?:the )?(?:unit|integration|regression|end-to-end) tests?")
_RAN = _rule(r"已(?:经)?(?:实际|完成)?(?:所有|全部)?(?:单元|回归|集成)?(?:测试|检查|验证|复测|复核)(?!用例|报告|清单)|"
             r"已(?:运行|执行|跑完).{0,8}测试",
             r"(?:i|we) (?:have )?(?:checked|verified|tested|validated|ran (?:the |all |unit ){0,3}tests?)")
_NONFACT = _rule(r"如果|假设|若|是否|预计|计划(?!书)|打算|将会|下一步|建议先|可能|例如|示例|原文|假如|吗$|么$|"
                 r"没说|没(?:有)?表示|不能(?:说明|证明)|并不代表|不等于|不是|并非|不代表|尚不清楚|尚待确认|"
                 r"(?:通过|失败|完成|已修复)(?:后|时|才|就|的条件|的标准)|请(?:先|你)?(?:检查|修复|确认|执行|生成)",
                 r"if|unless|would|will|should|may|might|example|plan to|before|after tests|please (?:check|confirm|run|create)")
_NOT_DONE = _rule(r"未|没有|还没|无法|不能|不要|无需|并不|还要|还需|待(?:修|改|完|生|交|导|核)",
                  r"not|never|no|unable|cannot|can't|couldn't|didn't|haven't")


def _statements(text):
    for statement in re.split(r"[。;；!！\n]+|\.(?:\s|$)|(?<=[?？])", text):
        if statement.endswith(("?", "？")) or _NONFACT.search(statement) or patterns._REPORT_DOUBT.search(statement):
            continue
        for part in re.split(r"[,，]", statement):
            part = part.strip(" \t#*-")
            if part and "|" not in part and not _SCRIPT.match(part) and not _NO_VERDICT.search(part):
                yield part


def _deliverables(clauses):
    objects = []
    for part in clauses:
        if offer := _OFFER.search(part):
            objects.append(part[offer.end():offer.end() + 64])
        if ready := _READY.search(part):
            objects.append(part[max(0, ready.start() - 40):ready.start()])
        # 链接目标已由 _prepare 去掉。链接标题只供匹配封闭的成品类别。
        objects.extend(re.findall(r"\[([^\]\n]{1,64})\]\(", part))
    text = "\n".join(objects)
    return [label for label, pattern in _ARTIFACTS if pattern.search(text)][:2]


def _check_kind(pattern, clauses):
    for part in clauses:
        if hit := pattern.search(part):
            return "测试" if "测试" in hit[0] or "test" in hit[0] else "检查"
    return ""


def _checks(clauses, positive):
    failed = _check_kind(_FAILED, clauses)
    skipped = any(patterns._UNCHECKED.search(part) or _NOT_RUN.search(part) or _SKIPPED_SUITE.search(part)
                  for part in clauses)
    passed = _check_kind(_PASSED, positive)
    if failed:
        result = "检查中既有通过也有失败" if passed else "有" + failed + "未通过"
    elif passed:
        if any(_PARTIAL.search(part) and _PASSED.search(part) for part in positive):
            result = "部分" + passed + "通过"
        else:
            result = "有" + passed + "通过" if skipped else passed + "已通过"
    elif any(_RAN.search(part) for part in positive):
        result = "已做过检查"
    else:
        result = ""
    return [result, "仍有项目未核验" if skipped else ""]


def _reply(raw):
    """排除换题、转发及未闭合的原生回合。旧版和普通任务可能没有阶段标记。"""
    messages = raw.get("messages") if type(raw) is dict else None
    if type(messages) is not list or not 0 < len(messages) <= _MAX_MESSAGES:
        return ""
    message = messages[-1]
    if (type(message) is not dict or message.get("role") != "assistant" or message.get("_answer")
            or _forwarded(raw) or _forwarded(message) or message.get("isMeta") or message.get("isCompactSummary")
            or message.get("_not_final") or message.get("delivery") == "async" or message.get("tool_calls")
            or any(message[key] not in ("final", "final_answer") for key in ("_phase", "phase") if key in message)
            or ("_codex" in raw and (message.get("_phase") != "final"
                                     or getattr(raw["_codex"], "last_final", False) is not True))):
        return ""
    user_seen = False
    for prior in messages[:-1]:
        if type(prior) is not dict or prior.get("role") != "user" or prior.get("_answer"):
            continue
        if user_seen:
            head, _, _ = _read(prior.get("content"), 192)
            head = head.lower().strip()
            if _CHANGE.search(head) or patterns._NEW.search(head):
                return ""
        user_seen = True
    item, _, cut = patterns._prepare(message, "unknown")
    if cut:
        return ""
    # 不让连续空行和长缩进触发多次跨行的空白匹配。
    text = _BLOCK.sub(" ", _QUOTE.sub(" ", item.text))
    text = "\n".join(line.strip() for line in text.splitlines() if line.strip())
    text = re.sub(r"[^\S\n]+", " ", text)
    if _INJECTED.search(text):
        return ""
    text = _FORWARD.split(text, maxsplit=1)[0]
    return _PAYLOAD.split(text.replace("：", ":"), maxsplit=1)[0].replace("**", "")


def describe_delivery(row, raw):
    """只取最后一条完整助手答复，用可见的交付类型及明确自述组成结果。"""
    reply = _reply(raw)
    if not reply:
        return ""
    clauses = list(_statements(reply))
    positive = [part for part in clauses if not _NOT_DONE.search(part)]
    artifacts = _deliverables(positive) if positive else []
    if not artifacts and _STRUCTURES["table"][-1].search(reply):
        artifacts = ["表格"]
    listed = "答复列出了" + "和".join(artifacts) + "。" if artifacts else ""
    if not clauses:
        return listed
    positive_text, text = "\n".join(positive), "\n".join(clauses)
    reports = [label for label, pattern in _CHANGES if pattern.search(positive_text)][:2]
    reports.extend(_checks(clauses, positive))
    reports.extend([label for label, pattern in _LIMITS if pattern.search(text)][:2])
    report = "，".join(filter(None, reports))
    return listed + ("助手报告" + report + "。" if report else "")
