"""在限长消息内屏蔽干扰语义判断的标识和载荷。中间文本仍含隐私，不能记录或导出。"""
from __future__ import annotations

import re
from datetime import date


_MASK = "▪"
_LINK = "https://redacted.invalid"
_URL = re.compile(r"""(?:https?://|www\.)(?:(?!~~~)[^\s<>"'\x60，。！？；、|])+""", re.I)
_EMAIL = re.compile(
    r"(?<![a-z0-9._%+-])[a-z0-9._%+-]{1,128}@(?:(?:[a-z0-9\u3400-\u9fff-]{1,63}\.){1,12}"
    r"(?:[a-z0-9]{1,63}|[\u3400-\u9fff]{1,32})|localhost)"
    r"|[\u3400-\u9fff]{1,32}@[a-z0-9\u3400-\u9fff.-]{1,128}",
    re.I | re.ASCII,
)
# 有引号的路径可含空格。数字前后的除号、HTML 结束标签和普通并列词保留。
_ROOT = (
    r"(?:file:///?|[a-z]:[\\/]|\\\\|(?:~|\.\.?)/|"
    r"(?<![\u3400-\u9fff])/(?!\d)|/(?=[^\s/，。；、]{1,128}/))"
)
_PATH = re.compile(
    rf"""(?<![a-z0-9_</])(?:"{_ROOT}[^"\r\n]*"|'{_ROOT}[^'\r\n]*'|"""
    rf"""{_ROOT}(?![\s/])(?:(?!~~~)[^\s<>"'\x60，。！？；、|])+(?: [^\s\\，。！？；、|]+\\[^\s，。！？；、|]+)*)""",
    re.I | re.ASCII,
)
_KEY = (
    r"(?<![a-z0-9])(?:authorization|(?:x[-_])?api[-_ ]?key|(?:access|refresh|auth|id)[-_ ]?token|"
    r"token|password|passwd|secret|client[-_]secret|session[-_]?id|"
    r"密码|口令|令牌|密钥|验证码|身份证(?:号码?)?|证件号|护照号|银行卡号|用户名|住址|家庭地址|病历号)"
)
_VALUE = r"""(?:"[^"\r\n]*"|'[^'\r\n]*'|[^\s<>"'\x60，。！？；、,;|]+)"""
_CREDENTIAL = re.compile(
    rf"""{_KEY}["']?[ \t]{{0,8}}[:：=][ \t]{{0,8}}(?:(?:bearer|basic)[ \t]+)?{_VALUE}"""
    r"|(?:密码|口令|令牌|密钥|验证码)[是为][ \t]{0,8}[a-z0-9._~+/=-]{4,}"
    r"|(?<![a-z0-9])(?:set-)?cookie[ \t]{0,8}:[^\r\n，。！？]+"
    r"|(?<![a-z0-9])bearer[ \t]+[a-z0-9._~+/=-]+"
    r"|(?<![a-z0-9])basic[ \t]+[a-z0-9+/]{8,}={1,2}"
    r"|(?<![a-z0-9])(?:sk-|gh[pousr]_|github_pat_|xox[baprs]-|AKIA|AIza)[a-z0-9._-]{8,}"
    r"|(?<![a-z0-9])eyJ[a-z0-9_-]+\.[a-z0-9_-]+\.[a-z0-9_-]+",
    re.I,
)
_PRIVATE_KEY = re.compile(
    r"-----BEGIN [A-Z0-9 ]{0,32}PRIVATE KEY-----.*?(?:-----END [A-Z0-9 ]{0,32}PRIVATE KEY-----|\Z)",
    re.I | re.S,
)
_CREDENTIAL_HINT = re.compile(r"[:：=_-]|[码令牌钥][是为]|bearer[ \t]|basic[ \t]|akia|aiza|eyj", re.I)
_ID_HINT = re.compile(r"[\d-]")
_IDENTIFIER = re.compile(
    r"(?<![0-9a-f])[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}(?![0-9a-f])"
    r"|(?<!\d)(?:"
    r"\d{4}[-/.年]\d{1,2}[-/.月]\d{1,2}日?(?:[T ]\d\d:\d\d(?::\d\d(?:\.\d+)?)?(?:Z|[+-]\d\d:\d\d)?)?"
    r"|\d{1,2}[-/.]\d{1,2}[-/.]\d{4}"
    r"|(?:\d{1,3}\.){3}\d{1,3}"
    r"|(?:\+?\d{1,3}[- ]?)?(?:\(\d{2,4}\)|\d{2,4})[- ]?\d{3,4}[- ]?\d{4}"
    r"|\+?\d{8,}[Xx]?"
    r")(?!\d)",
    re.I,
)


_DATE_WORD = re.compile(
    r"(?:([0-9]{4})([-/.])([0-9]{1,2})\2([0-9]{1,2})"
    r"|([0-9]{4})年([0-9]{1,2})月([0-9]{1,2})日?"
    r"|([0-9]{1,2})([-/.])([0-9]{1,2})\9([0-9]{4})"
    r"|((?:19|20|21)[0-9]{2})([0-9]{2})([0-9]{2}))"
)


def calendar_day(value: str) -> bool:
    """只豁免独立的有效公历日期。精确时间、明确的标识和凭据由对应的上层规则处理。"""
    m=_DATE_WORD.fullmatch(value)
    if not m:return False
    if m[1]:options=[(m[1],m[3],m[4])]
    elif m[5]:options=[(m[5],m[6],m[7])]
    elif m[8]:options=[(m[11],m[10],m[8]),(m[11],m[8],m[10])]
    else:options=[(m[12],m[13],m[14])]
    for group in options:
        try:date(*map(int,group))
        except ValueError:continue
        return True
    return False


def _mask_identifier(match):
    return match[0] if calendar_day(match[0]) else _MASK


def redact_text(text: str) -> str:
    """屏蔽标识和凭据。链接只留固定占位，便于判断输入形态。"""
    if "-----" in text:
        text = _PRIVATE_KEY.sub(_MASK, text)
    if "://" in text or "www." in text.lower():
        text = _URL.sub(_LINK, text)
    if "@" in text:
        text = _EMAIL.sub(_MASK, text)
    if _CREDENTIAL_HINT.search(text):
        text = _CREDENTIAL.sub(_MASK, text)
    if "/" in text or "\\" in text:
        text = _PATH.sub(_MASK, text)
    return _IDENTIFIER.sub(_mask_identifier, text) if _ID_HINT.search(text) else text


_FENCE = re.compile(r"\x60{3,}|~{3,}")
_INLINE = re.compile(
    r"\x60[^\x60\n]*\x60|<code>[^<]*</code>|"
    r"(?<![a-z0-9_])(?:print|printf|console\.log)\([^\n()]{0,1024}\)", re.I,
)
_SAMPLE = re.compile(
    r"((?:样例输入|示例输入|sample input)[ \t]{0,8}[:：])(?:(?!\.(?:\s|$))[^\n。！？!?])*", re.I,
)
_QUOTED_LINE = re.compile(r'^[ \t]*(?:>[ \t]|(?:\[[ \t]*)?\{[ \t]*"[^"\n]{1,128}"[ \t]*:).*$', re.M)
_SOURCE = re.compile(
    r"(?:原文|待译文本|输入数据|日志|代码如下|工具输出|以下(?:文本|材料|数据)|"
    r"(?<![a-z])(?:source text|input data|logs?|the following text))[ \t]{0,8}[:：]",
    re.I,
)
_CONTENT = re.compile(
    r"(?:解释|翻译|总结|分析|改写|润色|提取|审阅|概括|检查|校对|整理|"
    r"explain|translate|summari[sz]e|analy[sz]e|review|rewrite|extract)"
    r"[ \t]{0,4}(?P<start>以下内容|the following)[ \t]{0,8}[:：]",
    re.I,
)


def without_links(text: str) -> str:
    """保留紧跟在链接后的中文标点和指令。"""
    return _URL.sub(" ", text)


def split_fences(text: str) -> tuple[str, int]:
    """返回围栏外文本和代码块数量。未闭合的围栏计一块。"""
    if "\x60\x60\x60" not in text and "~~~" not in text:
        return text, 0
    chunks = []
    start = 0
    fence = None
    for marker in _FENCE.finditer(text):
        if fence is None:
            chunks.append(text[start:marker.start()])
            fence = marker.group()
        elif marker.group().startswith(fence):
            start = marker.end()
            fence = None
    count = len(chunks)
    if fence is None:
        chunks.append(text[start:])
    return " ".join(chunks), count


def instruction_text(text: str) -> str:
    """去除显式载荷。保留围栏两侧的指令，未闭合的围栏只读到开头。"""
    text = redact_text(text).replace(_LINK, " ").replace(_MASK, " ")
    # 纯日期不是工作量、页数或待处理件数。仅从动作分类的数字线索中排除。
    text = _IDENTIFIER.sub(" ", text) if _ID_HINT.search(text) else text
    text = _INLINE.sub(" ", split_fences(text)[0])
    if ">" in text or "{" in text:
        text = _QUOTED_LINE.sub(" ", text)
    if ":" in text or "：" in text:
        text = _SAMPLE.sub(r"\1 ", text)
    source = _SOURCE.search(text)
    if source:
        text = text[:source.start()]
    content = _CONTENT.search(text)
    if content:
        text = text[:content.start("start")]
    return text.strip()
