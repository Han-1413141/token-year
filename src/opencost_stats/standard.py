"""单任务在固定费率表下的可比资源量，始终与实际账单分开。"""
from __future__ import annotations

from decimal import Decimal
from statistics import median

from .reprice import BY_CODE, Volume, actual_mix, credits, known_id, api_usd

FIELDS = {}


def _add(key,label,rule,purpose,unit="标准积分",domain=None):
    FIELDS["std_"+key] = label,rule,purpose,unit,domain


_add("model","公开模型代号","仅输出公开价表中的固定短码，出现未知模型留空，明确多个模型为 mixed。",
     "区分已知模型和自定义名称。","分档",(*BY_CODE,"mixed"))
_add("coverage","标准价覆盖率","可在官方标准费率表中识别且用量可算的主线程增量条数除以增量总条数。","判断能否使用换价。","比例")
_add("credits","主线程标准积分","仅主线程已记录增量按原模型标准费率合计，含失败尝试，未知模型或读缓存量缺失留空。","与实际收费、订阅额度分别分析。")
_add("api_usd","主线程 API 标准价参考","每条增量按对应 API Standard 价格重计，全批适用且不含期限未知的缓存写入才给值。","估计按 API 价重计时的用量成本，不是实付。","美元")
_add("input_share","标准积分中未命中输入占比","普通输入和缓存写入按普通输入价换算后除以主线程标准积分。","判断输入优化是否重要。","比例")
_add("cache_share","标准积分中缓存读占比","读取量乘缓存价，除以主线程标准积分。","避免把缓存命中视为免费。","比例")
_add("output_share","标准积分中输出占比","含推理的输出量乘输出价，除以主线程标准积分。","量化输出控制的潜在影响。","比例")
_add("reason_share","标准积分中推理占比","若推理量齐全，按各次输出费率换算后除以主线程标准积分。推理已包含在输出。","比较推理档位，不能作为额外费用相加。","比例")
_add("cold_factor","缓存全失效换价倍数","已命中输入全改按普通输入价，其他项不变，除以原标准积分。","量化迁移和重开上下文的价格敏感度。","倍")
_add("first_share","首条增量标准积分占比","至少两条记录，第一条的标准积分占主线程标准积分比例。","判断初始上下文对成本的影响。","比例")
_add("p50","单条增量标准积分中位数","按原模型各自的标准价重计每条增量，取中位数。","观察常规步骤的费用。")
_add("peak_share","最贵增量标准积分占比","至少两条记录，最高单条标准积分除以主线程标准积分。","判断高成本是否集中于单条增量。","比例")
_add("late_share","后半段增量标准积分占比","至少四条记录，按条数取末尾一半向下取整，除以主线程标准积分。","比较持续执行的成本压力。","比例")
_add("per_minute","每分钟主线程标准积分","仅当主回合均自然结束且用量连续、有时长时，主线程标准积分除以主回合合并分钟。","比较单位执行时间的用量密度，不是模型速度。","积分/分")
_add("unit_per_million","每百万总用量的标准积分","标准积分除以用户实际观测的主线程输入加输出，再乘一百万。","在不同缓存结构下比较有效单价。","积分/百万 Token")


def _ratio(x,y):
    return float(x/y) if y is not None and y>0 else None


def extract(calls, signals=None):
    row=dict.fromkeys(FIELDS)
    if not calls:
        return row
    parts,base=actual_mix(calls)
    if "unknown" not in parts:
        row["std_model"] = next(iter(parts)) if len(parts)==1 else "mixed"
    row["std_coverage"]=sum(v.usable for name,v in parts.items() if name in BY_CODE)/len(calls)
    if base is None:
        return row
    amounts=[credits(Volume.read((c,)),BY_CODE[known_id(c.get("model"))]) for c in calls]
    inputs=cached=outputs=cold=reason=Decimal(0)
    have_reason=True
    api=[]
    total=0
    for name,volume in parts.items():
        price=BY_CODE[name]
        x,c,y=map(lambda v:Decimal(str(v)),price.credit)
        inputs+=volume.prefill*x/10**6
        cached+=volume.cached*c/10**6
        outputs+=volume.generated*y/10**6
        have_reason &= volume.reasoned_n==volume.calls
        reason+=volume.reasoned*y/10**6
        total+=volume.total
        cold+=credits(volume,price,retention=0)
        api.append(api_usd(volume,price))
    n=len(calls)
    row.update(std_credits=float(base),std_api_usd=float(sum(api)) if all(v is not None for v in api) else None,
               std_input_share=_ratio(inputs,base),std_cache_share=_ratio(cached,base),
               std_output_share=_ratio(outputs,base),std_reason_share=_ratio(reason,base) if have_reason else None,
               std_cold_factor=_ratio(cold,base),std_p50=float(median(amounts)),
               std_first_share=_ratio(amounts[0],base) if n>=2 else None,
               std_peak_share=_ratio(max(amounts),base) if n>=2 else None,
               std_late_share=_ratio(sum(amounts[-(n//2):]),base) if n>=4 else None,
               std_unit_per_million=_ratio(base*10**6,total))
    if signals and signals.get("turns_completed")==signals.get("turns_started") and signals.get("turns_started"):
        if (signals.get("turn_usage_coverage")==1 and signals.get("turn_timing_coverage")==1
                and signals.get("usage_discontinuities")==0):
            row["std_per_minute"]=_ratio(base*60000,signals.get("turn_active_ms"))
    return row
