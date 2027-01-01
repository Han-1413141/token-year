"""只取同一会话当前回合启动前就结束且连续的上文。只输出受限数值档。"""
from __future__ import annotations

import math
from statistics import median

FIELDS = {}


def _add(key, title, definition, use, unit="档"):
    FIELDS["recent_"+key] = (title, definition, use, unit, None)


def _rank(key, title, what, use):
    _add(key, title, what+"，取 log2(1+值) 向下取整，最高 32 档。", use)


_rank("steps", "上轮用量增量档", "上一回合的主线程有效用量增量条数", "区分短答和连续执行。")
_rank("tools", "上轮工具量档", "上一回合观察到的工具条数", "衡量操作负担延续性。")
_rank("seconds", "上轮耗时档", "上一回合主线程时长秒数", "区分短问和持续操作。")
_rank("credits", "上轮标准积分档", "上一回合主线程按公开标准档重计积分", "衡量同一任务继续时的成本惯性。")
_rank("net", "上轮非缓存用量档", "上一回合主线程普通输入加生成量", "反映非缓存工作量。")
_rank("output", "上轮生成量档", "上一回合主线程输出，含已计入的推理量", "衡量产出规模是否持续。")
_rank("tail_input", "前次末笔输入档", "上一回合末条增量输入量", "估计对话上下文长度。")
_rank("tail_output", "前次末笔输出档", "上一回合末条增量生成量", "比较短操作和长答复后追问。")
_rank("gap", "继续间隔档", "上一回合结束至本次启动的分钟数", "判断紧接追问与久置续办。")
_add("cache", "上轮缓存命中档", "上一回合主线程已缓存输入占比按十分位向下分档，全部命中为 10。", "评估继续操作时的缓存基础。")
_add("steered", "上轮有执行中补充", "上一回合有两条或更多非补答的用户指令。", "观察范围调整是否延续。", "布尔")
_add("depth", "可复用历史长度", "从最近一轮回看，至多四条已结束且用量连续主回合。明确无历史为零，窗口外未知留空。", "区分无历史与有历史但观测不足。", "回合")
_rank("typical_credits", "近期典型积分档", "至少两条、最多四条连续前序回合的主线程标准积分中位数", "降低个别重任务对基准影响。")
_rank("typical_steps", "近期典型步数档", "至少两条、最多四条连续前序回合的主线程增量条数中位数", "辨别连续短操作。")
_rank("typical_output", "近期典型生成档", "至少两条、最多四条连续前序回合的主线程生成量中位数", "反映连续交付强度。")
_add("change", "上轮工作量变化", "上轮主线程非缓存用量除以之前一至三轮中位数，按二分之一和两倍分为下降、相近、上升。", "判断是否进入不同规模的工作阶段。")
FIELDS["recent_change"] = (*FIELDS["recent_change"][:3], "分档", ("down","flat","up"))


def band(x):
    return min(32, int(math.log2(1+x))) if x is not None and math.isfinite(x) and x>=0 else None


def extract(past, *, new=False):
    row=dict.fromkeys(FIELDS)
    if not past:
        if new:
            row["recent_depth"]=0
        return row
    prior=past[0]
    row.update(recent_depth=min(4,len(past)), recent_steered=prior.get("steered"))
    for key, source in (("steps","steps"),("tools","tools"),("credits","amount"),("net","net"),
                        ("output","output"),("tail_input","context"),("tail_output","tail")):
        row["recent_"+key]=band(prior.get(source))
    if prior.get("ms") is not None:
        row["recent_seconds"]=band(prior["ms"]/1000)
    if prior.get("elapsed") is not None:
        row["recent_gap"]=band(prior["elapsed"]/60)
    if prior.get("inputs") and prior.get("cache") is not None and 0<=prior["cache"]<=prior["inputs"]:
        row["recent_cache"]=10*prior["cache"]//prior["inputs"]
    if len(past)>=2:
        for dest, source in (("credits","amount"),("steps","steps"),("output","output")):
            values=[p.get(source) for p in past[:4]]
            if None not in values:
                row["recent_typical_"+dest]=band(median(values))
        earlier=[p.get("net") for p in past[1:4]]
        if prior.get("net") is not None and None not in earlier and median(earlier)>0:
            r=prior["net"]/median(earlier)
            row["recent_change"]="down" if r<.5 else "up" if r>2 else "flat"
    return row
