"""Price inclusive token counts without carrying raw identifiers into quotes."""

from dataclasses import dataclass
from datetime import date
from decimal import Decimal
from fractions import Fraction
import re
from types import MappingProxyType
from typing import Literal, Mapping


_MAX_TOKENS = 10**12
_MAX_USD = 10**9
_NANOS = 10**9
_LABEL = re.compile(r"[A-Za-z0-9._-]{1,40}")
_CREDENTIAL_PREFIX = r"(?:sk-|gh[pousr]_|github_pat_|xox[baprs]-|AKIA|AIza|eyJ)"
# 外部目录的别名会原样写入文件。保留短版本号、八位发布日期和 task- 等普通单词。
_PRIVATE_LABEL = re.compile(
    rf"^{_CREDENTIAL_PREFIX}|[._-]{_CREDENTIAL_PREFIX}.{{8,}}"
    r"|[0-9]{9,}|[0-9]{3}[-.][0-9]{3,4}[-.][0-9]{4}"
    r"|[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}",
    re.I,
)
_AMOUNT = re.compile(r"(?:0|[1-9][0-9]*)(?:\.[0-9]+)?")
_DATE = re.compile(r"[0-9]{4}-[0-9]{2}-[0-9]{2}")
_INVALID_AMOUNT = "invalid monetary amount"
_INVALID_CATALOG = "invalid pricing catalog"
_INVALID_CALL = "invalid call data"


@dataclass(frozen=True, slots=True)
class Quote:
    model: str
    cost_nanos: int | None
    source: Literal["billed", "estimated", "missing"]
    input_tokens: int | None
    output_tokens: int | None
    cache_read_tokens: int | None
    cache_write_tokens: int | None
    reasoning_tokens: int | None


def _usd(value: object) -> Fraction:
    """Bound numbers before constructing exact rational prices."""
    if type(value) is int:
        if 0 <= value <= _MAX_USD:
            return Fraction(value)
        raise ValueError(_INVALID_AMOUNT)
    if type(value) is str and len(value) <= 64 and _AMOUNT.fullmatch(value):
        amount = Decimal(value)
    elif type(value) is float:
        amount = Decimal(str(value))
    elif type(value) is Decimal:
        amount = value
    else:
        raise ValueError(_INVALID_AMOUNT)
    if not amount.is_finite() or amount.is_signed() or amount > _MAX_USD:
        raise ValueError(_INVALID_AMOUNT)
    digits = amount.as_tuple()
    if len(digits.digits) > 64 or not -324 <= digits.exponent <= 9:
        raise ValueError(_INVALID_AMOUNT)
    return Fraction(amount)


def _round_nanos(nanos: Fraction) -> int:
    if nanos > _MAX_USD * _NANOS:
        raise ValueError(_INVALID_AMOUNT)
    whole, remainder = divmod(nanos.numerator, nanos.denominator)
    return whole + (2 * remainder >= nanos.denominator)


def money_nanos(value: object) -> int:
    """Convert one nonnegative USD amount to nanodollars, rounding half up."""
    return _round_nanos(_usd(value) * _NANOS)


@dataclass(frozen=True, slots=True)
class _Rate:
    start: date
    # Exact nanodollars per token. Perform rounding only on the call total.
    input: Fraction
    output: Fraction
    cache_read: Fraction | None
    cache_write: Fraction | None
    reasoning: Fraction

    @classmethod
    def parse(cls, row: dict) -> "_Rate":
        required = {"from", "input", "output"}
        optional = {"cache_read", "cache_write", "reasoning"}
        if type(row) is not dict or not required <= row.keys() <= required | optional:
            raise ValueError(_INVALID_CATALOG)
        raw_day = row["from"]
        if type(raw_day) is not str or not _DATE.fullmatch(raw_day):
            raise ValueError(_INVALID_CATALOG)
        try:
            start = date.fromisoformat(raw_day)
        except ValueError:
            raise ValueError(_INVALID_CATALOG) from None
        prices = {k: _usd(v) * 1000 for k, v in row.items() if k != "from"}
        return cls(
            start, prices["input"], prices["output"],
            prices.get("cache_read"), prices.get("cache_write"),
            prices.get("reasoning", prices["output"]),
        )


@dataclass(frozen=True, slots=True)
class _Model:
    label: str
    rates: tuple[_Rate, ...]


class Catalog:
    """Exact ID lookup. Only labels from the trusted catalog can leave this module."""

    def __init__(self, index: dict[str, _Model]):
        self._index = MappingProxyType(index)

    @property
    def labels(self) -> set[str]:
        return {entry.label for entry in self._index.values()}

    @classmethod
    def from_dict(cls, data: dict) -> "Catalog":
        if type(data) is not dict or data.keys() != {"models"} or type(data["models"]) is not list:
            raise ValueError(_INVALID_CATALOG)
        index = {}
        labels = {"mixed", "unknown"}
        for model in data["models"]:
            if type(model) is not dict or model.keys() - {"label", "ids", "rates"}:
                raise ValueError(_INVALID_CATALOG)
            label = model.get("label")
            if (type(label) is not str or not _LABEL.fullmatch(label) or label.lower() in labels
                    or _PRIVATE_LABEL.search(label) or re.fullmatch(r"[0-9.-]{9,}", label)):
                raise ValueError(_INVALID_CATALOG)
            labels.add(label.lower())
            ids, rows = model.get("ids"), model.get("rates", [])
            if type(ids) is not list or not ids or type(rows) is not list:
                raise ValueError(_INVALID_CATALOG)
            rates = sorted((_Rate.parse(row) for row in rows), key=lambda r: r.start, reverse=True)
            if len({r.start for r in rates}) != len(rates):
                raise ValueError(_INVALID_CATALOG)
            entry = _Model(label, tuple(rates))
            for raw_id in ids:
                if type(raw_id) is not str or not raw_id.strip() or raw_id in index:
                    raise ValueError(_INVALID_CATALOG)
                index[raw_id] = entry
        return cls(index)

    def _lookup(self, call: dict) -> _Model | None:
        model, provider = call.get("model"), call.get("provider")
        if type(model) is not str or not model:
            return None
        if type(provider) is str and provider:
            specific = self._index.get(provider + "/" + model)
            if specific is not None:
                return specific
        return self._index.get(model)


def _count(call: dict, key: str, parent: int | None = None) -> int | None:
    value = call.get(key)
    if value is None:
        return None if parent is None else 0
    if type(value) is not int or not 0 <= value <= _MAX_TOKENS:
        raise ValueError(_INVALID_CALL)
    return value


def price_call(call: dict, catalog: Catalog, day: date) -> Quote:
    """Use a recorded bill first, otherwise price known counts on the supplied day."""
    if type(call) is not dict or not isinstance(catalog, Catalog) or type(day) is not date:
        raise ValueError(_INVALID_CALL)
    inp = _count(call, "input_tokens")
    out = _count(call, "output_tokens")
    read = _count(call, "cache_read_tokens", inp)
    write = _count(call, "cache_write_tokens", inp)
    reasoning = _count(call, "reasoning_tokens", out)
    cached = (read or 0) + (write or 0)
    if cached > (inp if inp is not None else _MAX_TOKENS):
        raise ValueError(_INVALID_CALL)
    if out is not None and reasoning > out:
        raise ValueError(_INVALID_CALL)

    model = catalog._lookup(call)
    label = model.label if model else "unknown"
    counts = (inp, out, read, write, reasoning)
    if call.get("cost_usd") is not None:
        return Quote(label, money_nanos(call["cost_usd"]), "billed", *counts)

    missing = Quote(label, None, "missing", *counts)
    if model is None or inp is None or out is None:
        return missing
    rate = next((r for r in model.rates if r.start <= day), None)
    if rate is None:
        return missing
    total = (inp - cached) * rate.input + (out - reasoning) * rate.output
    total += reasoning * rate.reasoning
    for count, unit in ((read, rate.cache_read), (write, rate.cache_write)):
        if count:
            if unit is None:
                return missing
            total += count * unit
    return Quote(label, _round_nanos(total), "estimated", *counts)
