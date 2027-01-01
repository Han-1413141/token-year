"""首轮工作组织与判断要求。只识别显式措辞，不推断权限、意愿或用户身份。"""
from __future__ import annotations

import re

from .features import _rule
from .intent import _first_text, _NEGATION

_RULES = {}
FIELDS = {}


def _add(name, label, means, use, zh, en):
    FIELDS[name] = (label, means, use, "布尔", None)
    _RULES[name] = _rule(zh, en)


_add("workflow_branch", "条件分支", "出现如果、若、除非、否则或同义条件结构。", "比较有无条件分支时的交付难度。",
     r"如果|假如|若(?:有|无|是|非|未|不|能|遇|发现|已|在|为|需|要|想|存在|出现|成功|失败)|否则|除非|一旦", r"if|unless|otherwise|in case")
_add("workflow_loop", "逐项或批量处理", "逐个、每一项、遍历或批量处理。", "识别同一指令重复执行的工作量。",
     r"逐(?:条|个|项|一|页|行|列|批|份|篇|段|句|字)|批量|遍历|循环处理|每(?:一)?(?:项|个|条|份|页|篇|段|行|列|组)",
     r"each|every|iterate|batch|one by one|loop over")
_add("workflow_order", "明确先后次序", "明确给出前后置步骤，不凭编号判断。", "估计阶段之间的顺序依赖。",
     r"先.{1,64}(?:再|然后|接着|最后)|之后再|完成.{0,16}后再|前置条件|依赖上一步",
     r"first.{0,64}then|followed by|prerequisite|after completing|before proceeding")
_add("workflow_parallel", "要求并行", "明确提出并行、并发或同步开展。", "与实际并发和等待时间对照。",
     r"并行|并发|同步(?:执行|开展|进行)|同时(?:开始|运行|启动|开展)", r"parallel|concurrently|concurrent|simultaneously|in tandem")
_add("workflow_fallback", "失败备选", "失败、不可用或受阻时提出替代、回退等安排。", "区分预先安排的切换与临时补救。",
     r"回退|备选|替代方案|备用方案|降级|兜底|(?:不行|失败|不可用|受阻).{0,20}(?:就|改|换|尝试|重试)",
     r"fallback|fall back|backup plan|alternative approach|if .{0,20}fails")
_add("workflow_until", "以结果触发停止", "出现直到、直至、满足条件才停止等信号。", "识别执行次数不固定的请求。",
     r"直到|直至|持续.{0,18}为止|通过.{0,12}才(?:能)?(?:停|结束)|停止条件|收敛条件",
     r"until|stopping criteria|stop when|convergence criterion")
_add("workflow_open_choice", "授权自主选择的表述", "出现自行选择、你来决定等明确说法。不能据此执行实际授权。", "观察留给助手的实现选择空间。",
     r"自行(?:判断|决定|选择|安排|处理|补齐)|自由发挥|你来(?:决定|选)|你看着办|按你的判断",
     r"your discretion|you decide|choose for me|use your judgment|your choice")
_add("workflow_scope_fence", "明确限定范围", "使用只处理、仅限、本次只做、其余不变等表述。", "比较局部操作与整体改造。",
     r"只(?:处理|改|修改|做|读|审阅|针对|看|分析|提取)|仅(?:限|处理|修改|针对|做)|范围限定|其余不变|其他.{0,6}不动",
     r"only (?:edit|modify|change|do|handle|review|read|extract)|limit .{0,12}to|scope is|leave .{0,20}untouched")
_add("workflow_alternatives", "提出多个方案", "明确要求多个候选、选项、版本或不同方案。", "估计候选生成与择优的代价。",
     r"(?:多个|几种|不同|多种|[两二三四五六七八九十2-9]个?)[种份套版项条]?.{0,6}(?:方案|版本|候选|选项|思路|做法)|列出.{0,8}选项",
     r"(?:two|three|four|multiple|different|several|[2-9]) .{0,10}(?:options|alternatives|plans|approaches|versions|candidates)")
_add("criterion_quantified", "定量门槛", "出现上下限词与数量组合或带数值的比较符号。", "识别有可量化验收条件的请求。",
     r"(?:至少|不少于|不超过|小于|大于|最多|至多|低于|高于|等于|限制在|达到|[≤≥<>]=?)\s{0,6}[零一二三四五六七八九十百千万0-9]+",
     r"(?:at least|at most|no more than|under|above|below|within|minimum of|maximum of) \d+")
_add("criterion_edge_cases", "边界与异常情形", "明确要求处理边界、缺失、空值、异常输入或极端情况。", "研究健壮性要求与测试量。",
     r"边界(?:值|条件|样例|情况|情形)|异常(?:输入|数据|情况|处理)|空(?:值|列表|数据|输入|文件)|极端(?:值|情况|条件)|缺失(?:值|数据)",
     r"edge cases?|corner cases?|boundary conditions?|invalid input|null values?|empty input|missing values?")
_add("criterion_countercheck", "反证与质疑", "要求反例、反驳、证伪、找漏洞或论证局限。", "区分单向论证和反向审查。",
     r"反例|反驳|反证|反方|证伪|质疑|推翻|指出.{0,10}(?:局限|缺陷|漏洞|问题)|找出.{0,6}反对",
     r"counterexamples?|refute|disprove|falsify|limitations?|challenge .{0,8}assumptions|devil.s advocate")
_add("criterion_tradeoffs", "多目标取舍", "要求权衡、平衡、兼顾或同时最大化和最小化。", "识别目标冲突与约束选择。",
     r"权衡|取舍|兼顾|折中|平衡.{0,18}(?:和|与|及)|多目标|最大化.{0,36}最小化|最小化.{0,36}最大化",
     r"trade[ -]?offs?|balance .{0,22}(?:and|against)|multi[ -]?objective")
_add("criterion_uncertainty", "报告不确定性", "明确要求标注证据不足、置信区间、误差范围或假设。", "区分点估计和带限定条件的分析。",
     r"不确定性|置信区间|误差范围|标明.{0,10}(?:假设|未知|不确定)|说明.{0,8}假设|证据不足.{0,12}(?:说|标注|说明)",
     r"uncertainty|confidence intervals?|error bars?|margin of error|state .{0,10}assumptions")
_add("criterion_independent_check", "独立交叉检查", "要求独立复查、交叉验证或多种方法验证。", "衡量独立证据需求。",
     r"独立(?:复核|复查|验证|检查|评审|审阅|验收)|交叉(?:复查|验证|核对)|另一种方法.{0,8}(?:验证|复算)",
     r"independent(?:ly)? (?:review|verify|check|validate)|cross[ -]check|second opinion")
_add("criterion_minimize_cost", "节约预算要求", "明确提到省钱、低费用、成本最低或预算约束。", "检验费用敏感需求的执行表现。",
     r"省钱|最便宜|预算.{0,12}(?:内|上限|限制|不超过)|低成本|成本.{0,8}(?:最低|最少|最小|上限)|免费(?:方案|模型|服务)",
     r"cheapest|lowest cost|low[ -]cost|budget limit|within budget|cost cap|minimi[sz]e .{0,10}cost")
_add("criterion_cross_language", "跨语言交付", "要求双语、翻译、保留原文或语言对照。", "区分多语交付与输入中混用语言。",
     r"翻译|双语|中英文对照|中英对照|译成|译为|译文|中译英|英译中|互译",
     r"bilingual|translate|translation|side.by.side languages")


def extract(messages):
    text = _first_text(messages)
    if not any(c.isalnum() for c in text):
        return dict.fromkeys(FIELDS)
    # 描述首轮话语中的工作结构信号；不将引述词直接解释成已执行行为。
    clauses = re.split(r"[,，。;；!?！？\n]|但是|而是|(?=\b(?:but|instead|however)\b)", text)
    positive = " ".join(clause[:neg.start()] if (neg := _NEGATION.search(clause)) else clause
                        for clause in clauses)
    return {key: bool(pattern.search(text if key in ("workflow_branch", "criterion_quantified") else positive))
            for key, pattern in _RULES.items()}
