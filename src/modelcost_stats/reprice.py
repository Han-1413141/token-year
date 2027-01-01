"""按同一批已观察增量重算价格。积分、API 美元、账户百分比和实付金额互不换算。"""
from __future__ import annotations

from collections import Counter
from dataclasses import dataclass
from decimal import Decimal
from typing import Iterable

TARIFF_DATE = "2026-12-26"
CREDIT_SOURCE = "https://learn.chatgpt.com/docs/pricing"
API_SOURCE = "https://developers.openai.com/api/docs/pricing"
MODEL_SOURCE = "https://learn.chatgpt.com/docs/models"
THRESHOLD = 272_000
MILLION = Decimal(10**6)


@dataclass(frozen=True)
class Price:
    code: str
    name: str
    # 每百万普通输入、缓存读、输出。API 另有两种写入费率和长上下文档。
    credit: tuple
    api: tuple | None = None


PRICES = {
    "gpt-6-luna": Price("luna6", "GPT-6 Luna", (2.5, .25, 12.5), (.10, .01, .50, .125, .25)),
    "gpt-5.6-luna": Price("luna56", "GPT-5.6 Luna", (5, .5, 30)),
    "gpt-6.1-terra": Price("terra61", "GPT-6.1 Terra", (25, 1.25, 125), (1, .05, 5, 1.25, 2.5)),
    "gpt-5.6-terra": Price("terra56", "GPT-5.6 Terra", (50, 5, 300)),
    "gpt-6-sol": Price("sol6", "GPT-6 Sol", (50, 5, 250)),
    "gpt-6.1-sol": Price("sol61", "GPT-6.1 Sol", (50, 2.5, 250)),
    "gpt-6.2-sol": Price("sol62", "GPT-6.2 Sol", (50, 2.5, 250), (2, .1, 10, 2.5, 5)),
    "gpt-5.6-sol": Price("sol56", "GPT-5.6 Sol", (125, 12.5, 750)),
    "gpt-6-astra": Price("astra6", "GPT-6 Astra", (250, 25, 1250)),
    "gpt-6.2-astra": Price("astra62", "GPT-6.2 Astra", (200, 10, 1000), (8, .4, 40, 10, 20)),
    "gpt-6.3-astra": Price("astra63", "GPT-6.3 Astra", (200, 10, 1000), (8, .4, 40, 10, 20)),
}
NAMES = {item.code: item.name for item in PRICES.values()}
BY_CODE = {item.code: item for item in PRICES.values()}


def known_id(raw):
    return PRICES[raw].code if type(raw) is str and raw in PRICES else "unknown"


def _d(number):
    return Decimal(str(number))


def _percent(value):
    return float(round(value, 8)) if value is not None else None


def _amount(value):
    return float(round(value, 9)) if value is not None else None


def _tokens(call, key):
    v = call.get(key)
    return v if type(v) is int and 0 <= v <= 10**12 else None


@dataclass(frozen=True, slots=True)
class Volume:
    """输入已包含缓存读写，输出已包含推理。只存分档合计，无任何任务标识。"""
    calls: int = 0
    usable: int = 0
    prefill: int = 0
    cached: int = 0
    generated: int = 0
    reasoned: int = 0
    reasoned_n: int = 0
    written: int = 0
    writes_n: int = 0
    long: int = 0
    long_prefill: int = 0
    long_cached: int = 0
    long_generated: int = 0
    long_written: int = 0
    above_limit: int = 0
    partial_inputs: int = 0
    partial_outputs: int = 0
    partial_cached: int = 0
    partial_inputs_n: int = 0
    partial_outputs_n: int = 0
    partial_cached_n: int = 0

    @classmethod
    def read(cls, calls: Iterable[dict]):
        c = Counter()
        for call in calls:
            c["calls"] += 1
            inp, read, out, reason, write = (_tokens(call, k) for k in (
                "input_tokens","cache_read_tokens","output_tokens","reasoning_tokens","cache_write_tokens"))
            if (None in (inp, read, out) or read > inp or (write is not None and read+write > inp)
                    or (reason is not None and reason > out)
                    or (call.get("cache_write_tokens") is not None and write is None)
                    or (call.get("reasoning_tokens") is not None and reason is None)):
                # 某一子项缺测时，只保留不依赖该子项的独立总量，整批停止换价。
                for key,number in (("inputs",inp),("outputs",out),("cached",read)):
                    if number is not None and (key!="cached" or (inp is not None and read<=inp)):
                        c["partial_"+key] += number
                        c["partial_"+key+"_n"] += 1
                continue
            c["usable"] += 1
            c["prefill"] += inp-read
            c["cached"] += read
            c["generated"] += out
            if reason is not None:
                c["reasoned"] += reason
                c["reasoned_n"] += 1
            if write is not None:
                c["writes_n"] += 1
                c["written"] += write
            if inp > THRESHOLD:
                c["long"] += 1
                c["long_prefill"] += inp-read
                c["long_cached"] += read
                c["long_generated"] += out
                c["long_written"] += write or 0
            c["above_limit"] += int(inp > 922000 or out > 128000 or inp+out > 1050000)
        return cls(**c)

    def __add__(self, other):
        return Volume(**{k: getattr(self,k)+getattr(other,k) for k in self.__dataclass_fields__})

    @property
    def ready(self):
        return bool(self.calls) and self.calls == self.usable

    @property
    def inputs(self):
        return self.prefill+self.cached

    @property
    def total(self):
        return self.inputs+self.generated

    def public(self):
        def known(n):
            return self.calls > 0 and n == self.calls

        inputs = self.inputs + self.partial_inputs if known(self.usable+self.partial_inputs_n) else None
        outputs = self.generated + self.partial_outputs if known(self.usable+self.partial_outputs_n) else None
        cached = self.cached + self.partial_cached if known(self.usable+self.partial_cached_n) else None
        fresh = inputs-cached if None not in (inputs,cached) else None
        return {"snapshots":self.calls, "covered":self.usable, "fresh":fresh,"cache":cached,
                "inputs":inputs,"outputs":outputs,
                "total":inputs+outputs if None not in (inputs,outputs) else None,
                "net":fresh+outputs if None not in (fresh, outputs) else None,
                "cache_write":self.written if known(self.writes_n) else None,
                "reasoning":self.reasoned if known(self.reasoned_n) else None,
                "long":self.long if self.ready else None,"above_limit":self.above_limit if self.ready else None,
                "cache_share":cached/inputs if inputs and cached is not None else None,
                "reason_share":self.reasoned/outputs if outputs and known(self.reasoned_n) else None}


def credits(volume: Volume, rate: Price, retention=1, output_scale=1):
    """Codex 标准速度公开积分情景。留存率只作用于已经命中的缓存读取。"""
    if not volume.ready:
        return None
    f, o = _d(retention), _d(output_scale)
    if not f.is_finite() or not o.is_finite() or not 0 <= f <= 1 or not 0 <= o <= 1000:
        raise ValueError("invalid scenario")
    x, c, y = map(_d,rate.credit)
    return ((volume.prefill+volume.cached*(1-f))*x+volume.cached*f*c+volume.generated*o*y)/MILLION


def api_usd(volume: Volume, rate: Price, retention=1, *, write_hours=None):
    """API Standard 按请求原始输入量选档，长上下文费率作用于该整次调用。"""
    if not rate.api or not volume.ready or volume.above_limit or volume.writes_n != volume.usable:
        return None
    if volume.written and write_hours not in (0.5, 12):
        return None
    f = _d(retention)
    if not f.is_finite() or not 0 <= f <= 1:
        raise ValueError("invalid retention")
    x, c, y, short_write, long_write = map(_d,rate.api)
    w = long_write if write_hours == 12 else short_write
    # 长上下文整次输入与缓存单价 ×2，输出单价 ×1.5。
    prefill = volume.prefill + volume.long_prefill
    cache = volume.cached + volume.long_cached
    write = volume.written + volume.long_written
    output = volume.generated + _d(".5")*volume.long_generated
    return ((prefill-write+cache*(1-f))*x + cache*f*c + output*y + write*w)/MILLION


def actual_mix(calls):
    """仅按已知官方模型的标准档重算。混合用量不让单一模型认领。"""
    splits = {}
    for call in calls:
        key = known_id(call.get("model"))
        splits.setdefault(key,[]).append(call)
    volumes = {k:Volume.read(xs) for k,xs in splits.items()}
    if not volumes or "unknown" in volumes or not all(v.ready for v in volumes.values()):
        return volumes, None
    return volumes, sum(credits(v, BY_CODE[k]) for k, v in volumes.items())


def scenario(volume, price, baseline=None, visible=None):
    """保留分项和缓存敏感度。基准为原模型组合标准价，不作同质量承诺。"""
    full = credits(volume, price)
    cold = credits(volume, price, 0)
    base = _d(baseline) if baseline is not None else None
    ratio = full/base if full is not None and base and base > 0 else None
    x, c, y = map(_d,price.credit)
    limit = None
    if ratio is not None and cold > full:
        # 缓存可丢失的比例上限。超过 1 仍按 1 展示，若已经更贵则不可达。
        limit = min(_d(1),(base-full)/(cold-full)) if base >= full else None
    return {
        "code":price.code,"name":price.name,"visible": visible,
        "input_rate":price.credit[0],"cache_rate":price.credit[1],"output_rate":price.credit[2],
        "standard_credits":_amount(full), "api_usd":_amount(api_usd(volume, price)),
        "api_usd_30m":_amount(api_usd(volume,price,write_hours=.5)) if volume.written else None,
        "api_usd_12h":_amount(api_usd(volume,price,write_hours=12)) if volume.written else None,
        "input_credits":_amount(x*volume.prefill/MILLION) if volume.ready else None,
        "cached_credits":_amount(c*volume.cached/MILLION) if volume.ready else None,
        "output_credits":_amount(y*volume.generated/MILLION) if volume.ready else None,
        "no_cache_credits":_amount(cold), "keep_90_credits":_amount(credits(volume,price,.9)),
        "keep_50_credits":_amount(credits(volume,price,.5)),
        "double_output_credits":_amount(credits(volume,price,1,2)),
        "relative":_percent(ratio), "delta":_amount(base-full) if ratio is not None else None,
        "max_cache_loss":_percent(limit),
        "break_even_multiplier":_percent(1/ratio) if ratio else None,
        "max_fallback_share":_percent(1-ratio) if ratio is not None and ratio <= 1 else None,
    }


def compare_prices(calls, available=None):
    """只发布固定费率名。未获账户模型列表时，情景与可用性分开。"""
    items = list(calls)
    volume = Volume.read(items)
    volumes, baseline = actual_mix(items)
    prices = [scenario(volume,p,baseline,None if available is None else key in available)
              for key,p in PRICES.items() if available is None or key in available or p.code in volumes]
    prices.sort(key=lambda r: (r["standard_credits"] is None, r["standard_credits"], r["code"]))
    return {"volume":volume.public(), "baseline":_amount(baseline),
            "models":[{"code":code, "volume":v.public(),
                       "standard_credits":_amount(credits(v,BY_CODE[code])) if code in BY_CODE else None}
                      for code,v in sorted(volumes.items())],
            "rates":prices, "tariff_date":[int(x) for x in TARIFF_DATE.split("-")], "visible_checked":available is not None}
