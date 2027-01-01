"""首轮形态，只产生封闭枚举、低基数分档和布尔量。"""
from __future__ import annotations

import re

from .features import _read, _MAX_MESSAGES, _FIRST_CHARS, _MAX_PARTS
from .redaction import split_fences, without_links

SCALE = ("none", "one", "few", "several", "many")
DENSITY = ("none", "low", "medium", "high")
SHAPE = ("empty", "text", "attachment", "multimodal")
_LENGTH = ("none", "xs", "s", "m", "l", "xl")

# name -> 中文名、可复算定义、统计用途、单位、封闭取值
FIELDS = {
    "first_input_form": ("输入形态", "按首轮是否有文本和媒体附件组合分成四类。", "区分纯文本与文件依赖。", "分档", SHAPE),
    "first_truncated": ("首轮截断", "首条请求超过文本或分片预算时为真。", "排除只扫描前缀导致的偏差。", "布尔", None),
    "first_numeric_density": ("数字密度", "数字字符数除以非空白字符数。", "区分数值密集的输入。", "分档", DENSITY),
    "first_code_density": ("代码块占比", "围栏代码占非空白字符比例，未闭合围栏计算至截断处。", "区分已有程序和自然语言需求。", "分档", DENSITY),
    "first_longest_line": ("最长行规模", "最长物理行按字符数分档，阈值与 prompt_size 一致。", "识别长单行载荷和排版差异。", "分档", _LENGTH),
    "first_machine_data": ("机器可读数据迹象", "有成组 JSON 键值、XML 标签或多行分隔数据。", "区分结构化输入和普通说明。", "布尔", None),
}
_COUNTS = {
    "first_paragraphs": ("段落数", "按一个或多个空行切分非空段落", "分析多段需求与交互成本"),
    "first_lines": ("非空行数", "只计剔除空白后仍有内容的行", "区分长篇叙述与多行材料"),
    "first_questions": ("问题簇", "相邻中英文问号作一簇，排除 URL 和围栏代码", "度量多问并行"),
    "first_bullets": ("列表条目数", "识别行首编号、中文序号和项目符号", "度量要求拆分程度"),
    "first_sections": ("小节数", "识别 Markdown 标题和中文章、节标题", "度量需求组织结构"),
    "first_fences": ("围栏代码块数", "三个以上反引号或波浪号组成围栏，未闭合也计入", "估计多段代码输入"),
    "first_links": ("网络引用数", "统计文本中的 HTTP(S) 地址起始标志，不读取地址", "观察外部引用依赖"),
    "first_table_rows": ("表格行数", "行内至少两个竖线或制表符", "识别表格密度"),
    "first_placeholders": ("占位符数", "统计双花括号或美元符号花括号中的简单变量", "识别可复用提示模板"),
    "first_attachments": ("媒体分片数", "只统计显式媒体类型分片，不打开附件", "估计附件规模"),
}
for _field, (_title, _rule, _purpose) in _COUNTS.items():
    FIELDS[_field] = (_title, _rule + "。", _purpose + "。", "分档", SCALE)
_MEDIA = {
    "image": ("image", "input_image", "image_url"),
    "document": ("file", "input_file", "file_url", "attachment", "document"),
    "audio": ("audio", "input_audio"), "video": ("video", "input_video", "video_url"),
}
for _kind, _label in (("image", "图像"), ("document", "文档"), ("audio", "音频"), ("video", "视频")):
    FIELDS["first_" + _kind] = ("包含" + _label, "只判断媒体分片声明的类型。", "比较不同模态输入的资源需求。", "布尔", None)


def _scale(n: int) -> str:
    return SCALE[0 if not n else 1 if n == 1 else 2 if n <= 3 else 3 if n <= 8 else 4]


def _density(x: float) -> str:
    return DENSITY[0 if not x else 1 if x < .1 else 2 if x < .4 else 3]


def extract(messages: list[dict]) -> dict:
    from .features import _size
    values = dict.fromkeys(FIELDS)
    first = next((m for m in messages[:_MAX_MESSAGES] if m.get("role") == "user"), None)
    if first is None:
        return values
    content = first.get("content")
    text, attached, truncated = _read(content, _FIRST_CHARS)
    text = text.strip()
    values["first_input_form"] = SHAPE[bool(text) + 2 * attached]
    values["first_truncated"] = truncated
    kinds = [p.get("type") for p in content[:_MAX_PARTS] if isinstance(p, dict)] if isinstance(content, list) else []
    counts = {kind: sum(t in types for t in kinds) for kind, types in _MEDIA.items()}
    values["first_attachments"] = _scale(sum(counts.values()))
    values.update({"first_" + kind: bool(n) for kind, n in counts.items()})
    if not text:
        return values
    clean = without_links(text)
    plain, fence_count = split_fences(clean)
    lines = [s.strip() for s in text.splitlines() if s.strip()]
    dense = len("".join(text.split()))
    with_code = len("".join(clean.split()))
    code = with_code - len("".join(plain.split()))
    values.update(
        first_numeric_density=_density(sum(ch.isdigit() for ch in text) / dense),
        first_code_density=_density(code / dense),
        first_longest_line=_size(max(map(len, lines), default=0)),
        first_machine_data=bool(re.search(r'"[^"\n]{1,64}"\s{0,8}:|</[A-Za-z][^>\n]{0,64}>', text)
                                or sum(s.count(",") >= 2 or s.count("\t") >= 2 for s in lines) >= 2),
        first_paragraphs=_scale(len(re.split(r"\n[ \t\r]*\n", text))),
        first_lines=_scale(len(lines)),
        first_questions=_scale(len(re.findall(r"[?？]+", plain))),
        first_bullets=_scale(len(re.findall(r"(?m)^[ \t]*(?:[-+*•] +|\d{1,4}[.、)](?!\d)|[一二三四五六七八九十]+、)", plain))),
        first_sections=_scale(len(re.findall(r"(?m)^[ \t]*(?:#{1,6}\s|第[一二三四五六七八九十0-9]{1,6}[章节])", plain))),
        first_fences=_scale(fence_count),
        first_links=_scale(len(re.findall(r"https?://", text, re.I))),
        first_table_rows=_scale(sum(s.count("|") >= 2 or s.count("\t") >= 2 for s in lines)),
        first_placeholders=_scale(len(re.findall(r"\{\{[\w. -]{1,64}\}\}|\$\{[\w.]{1,64}\}", plain))),
    )
    return values
