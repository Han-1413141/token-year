"""只对首问和相邻已结束回合的首问做局部统计，不保留词表、向量、指纹或相似原文。"""
from __future__ import annotations

import re
from .features import _rule,_positive_segments
from .intent import _first_text
from .context_signals import _SECRET,_FILE,_RELATIVE_FILE
from .brief_signals import _QUOTES
from .history_signals import band


def _measure(title,rule,use):
    return title,rule,use,"档",None


def _flag(title,rule,use):
    return title,rule,use,"布尔",None


FIELDS={
    "demand_size":_measure("指令量级","去标识、引用、载荷后每个汉字或独立字母词记一单位，取 log2(1+单位数) 向下取整。","区分同为极短档的不同工作量。"),
    "demand_clause_load":_measure("最大分句量级","逐分句按指令单位取最长段，取 log2(1+单位数) 向下取整。","区分短口令串与复杂单项描述。"),
    "demand_directives":_measure("操作分句量级","肯定分句中含执行、改动、产出或检索动作的分句数量，取 log2(1+数量) 向下取整。","估计独立操作密度。"),
    "demand_questions":_measure("疑问分句量级","疑问词或问号命中的分句数量，取 log2(1+数量) 向下取整。","区分连续询问与连续操作。"),
    "demand_verb_groups":_measure("操作跨度","肯定分句中命中的执行、改动、产出、查证四类动作数。","研究跨工具和跨步骤的要求。"),
    "demand_inquiry":_flag("仅有问题线索","包含问题，但未识别四类操作。不能排除隐含的行动要求。","比较简短咨询和操作请求。"),
    "demand_continuation":_flag("明确接续执行","继续、接着、重新执行和恢复等动作词，去掉否定分句。","发现短输入下的长任务。"),
    "demand_expansion":_flag("扩展范围","还需、除此之外、加入、全部覆盖或再增加等肯定措辞。","预估需求扩展。"),
    "demand_intensive":_flag("深入处理","彻底、反复、尽可能、不断、直到、穷尽等肯定措辞。","区分开放性要求与一次性操作。"),
    "demand_limit":_flag("收窄任务","只需、简单说、仅看、暂时不做或先别改等约束词。","判断当前要求是否收窄。"),
    "demand_apply":_flag("直接动手","运行、调试、安装、配置、提交等实际操作提示。","区分询问做法和实际执行。"),
    "demand_mutation":_flag("改动现有对象","明确修改、更新、优化、修复或替换等动作。","估计既有成果返修需求。"),
}
HISTORY={
    "carry_overlap":("与前一首问的文字重叠","去标识后的相邻首问共有的双字片段或字母词占本次不同片段的比例，0、不到四分之一、不到一半、其余分档。每边至少五种片段。","区分沿用已有目标与话题切换。","分档",("none","low","medium","high")),
    "carry_repeat":_flag("重复同一指令","去标识和载荷后的指令序列相同，双方至少五个单位。不同标识可能在清理后相同。","识别重复提交的负担。"),
    "carry_size_change":("指令长度变化","相对于前一首问，单位数不到一半、相近、超过两倍。","区分补充要求和简短确认。","分档",("shrunk","stable","grew")),
    "carry_prior_inquiry":_flag("前一首问仅有问题线索","前一已结束回合的首问有问题但没有明确操作。","区分连续咨询与从咨询切换到执行。"),
}
# 英文与汉字分开统计，排除编号与唯一标识，不将提取的词本身用作特征。
_UNITS=re.compile(r"[\u3400-\u9fff]|[a-z]+")
_SEG=re.compile(r"[。！？!?，,；;\n]+|(?<=\.)\s+")
_APPLY=_rule(r"执行|运行|跑(?:一遍|一下|起来|完|一次|通|个)|部署|安装|配置|启用|设置|启动|取消|停止|关闭|打开|提交|发布|上传|下载|调试|测试|验证|复现|推送|实现|训练|尝试|做实验",
             r"run|execute|deploy|install|configure|start|stop|submit|publish|upload|download|debug|test|implement|train")
_MUTATE=_rule(r"改(?:一|为|成|动|进|下|掉|好|完|写|回)|修改|更新|修订|优化|修复|完善|迁移|调整|解决|删除|去掉|清理|替换|重做|重写|切换|压缩|合并|整理|添加|添加到|加入",
              r"change|edit|revise|update|optimize|fix|improve|move|remove|delete|replace|rewrite|merge|add")
_BUILD=_rule(r"做(?:好|完|成|出|一|个|下|到|一下)|设计|创建|新建|生成|制作|写(?:一|个|出|下|成|进|到)|整理|输出|给出|导出|构建|完成|提供|交付|研发|提取|绘制|画一",
             r"make|build|create|produce|write|generate|design|export|finish|complete|extract|provide")
_REVIEW=_rule(r"分析|检索|搜索|寻找|查(?:找|询|一|下|看|证|清|阅)|找(?:一|出|到|下)|调研|评估|核实|核对|对比|比较|评审|审查|审阅|检查|统计|看看|推导|确认|调查|测算|排查",
              r"analyze|analyse|search|look up|find|check|review|evaluate|verify|compare|investigate")
_QUESTION=_rule(r"[?？]|为什么|怎么|怎么样|如何|是什么|是什[么麼]|什么|哪[个些里种一]|是否|有没有|有没|能否|能不能|可不可以|是不是|多少|为啥|几[个次天]|[吗嘛呢]\s*$",
                r"how|why|what|which|when|where|is it|does|should i|can i")
_MORE=_rule(r"继续|接着|接下来|续做|再来|重新(?:做|跑|执行|开始|试|写|生成|进行)|恢复(?:任务|之前|运行)|接手",
            r"continue|resume|keep going|carry on|try again|rerun|start again")
_EXTEND=_rule(r"还有|此外|除此之外|另外|同时|也要|再(?:加|增加|多|补|给|做|把)|增加|添加|加入|包含|补充|全[部量面]|所有|每一|每个|扩大|扩展",
              r"also|include|add|all|every|expand|entire|in addition")
_INTENSE=_rule(r"彻底|深入|全面|反复|最大(?:化|限度)|尽可能|越多越好|不断|一直|持续|直到|穷尽|完美|务必|务求|全力|多轮|详细|完整|尽量|高质量",
               r"thorough|exhaustive|in depth|as much as possible|complete|fully|detailed|until|continuous|repeatedly")
_LIMIT=_rule(r"只(?:需|要|用|看|给|做|改|说|读|能)|仅(?:需|看|用|限|做)|简单(?:说|讲|回答)|简短|先别|先不|暂时不|不用(?:做|改|管)|不(?:要|用)动",
             r"only|just|briefly|short answer|for now|do not change")


def clean(messages):
    value=_first_text(messages)
    value=_QUOTES.sub(" ",_SECRET.sub(" ",value))
    return _FILE.sub(" ",_RELATIVE_FILE.sub(" ",value))


def extract(messages):
    text=clean(messages)
    if not _UNITS.search(text):
        return dict.fromkeys(FIELDS)
    # 保留问号属于哪个分句，避免把结尾问号视为另一个问题。
    clauses=re.findall(r"[^。！？!?，,；;\n]+[?？]*",text)
    parts=[s for s,_ in _positive_segments(text) if _UNITS.search(s)]
    seen=[any(f.search(p) for p in parts) for f in (_APPLY,_MUTATE,_BUILD,_REVIEW)]
    questions=sum(bool(_QUESTION.search(s)) for s in clauses if _UNITS.search(s))
    actions=sum(any(f.search(s) for f in (_APPLY,_MUTATE,_BUILD,_REVIEW)) for s in parts)
    return dict(demand_size=band(len(_UNITS.findall(text))),
                demand_clause_load=band(max((len(_UNITS.findall(p)) for p in clauses),default=0)),
                demand_directives=band(actions),demand_questions=band(questions),
                demand_verb_groups=sum(seen),demand_inquiry=bool(questions and not any(seen)),
                demand_continuation=any(_MORE.search(s) for s in parts),
                demand_expansion=any(_EXTEND.search(s) for s in parts),
                demand_intensive=any(_INTENSE.search(s) for s in parts),
                demand_limit=bool(_LIMIT.search(text)),demand_apply=seen[0],demand_mutation=seen[1])


def _fragments(text):
    parts=set()
    for word in re.findall(r"[\u3400-\u9fff]{2,}|[a-z]{2,}",text):
        if word.isascii():
            parts.add(word)
        else:
            parts.update(word[n:n+2] for n in range(len(word)-1))
    return parts


def previous(messages,prior):
    out=dict.fromkeys(HISTORY)
    if not prior:
        return out
    now,old=clean(messages),clean(prior)
    a,b=_UNITS.findall(now),_UNITS.findall(old)
    if not a or not b:
        return out
    out["carry_prior_inquiry"]=extract(prior)["demand_inquiry"]
    out["carry_size_change"]="shrunk" if 2*len(a)<len(b) else "grew" if len(a)>2*len(b) else "stable"
    if min(len(a),len(b))>=5:
        out["carry_repeat"]=a==b
    x,y=_fragments(now),_fragments(old)
    if min(len(x),len(y))>=5:
        frac=len(x&y)/len(x)
        out["carry_overlap"]="none" if not frac else "low" if frac<.25 else "medium" if frac<.5 else "high"
    return out
