"""对可观察的代码片段做有界静态分析。片段、语法树和词法标记均不得写出。"""
from __future__ import annotations

import ast
import io
import re
import textwrap
import tokenize
import warnings
from collections import Counter
from dataclasses import dataclass

from .features import _MAX_MESSAGES, _read


FIELDS = {}
_SOURCES = {
    "user": "用户消息",
    "assistant": "助手消息",
    "sample": "单独提供的代码样本",
    "edit": "工具确认写入的片段",
}
_ALIASES = {
    "python": "python py python3 py3",
    "javascript": "javascript js jsx mjs cjs",
    "typescript": "typescript ts tsx mts cts",
    "java": "java", "go": "go golang", "rust": "rust rs",
    "c": "c", "cpp": "cpp c++", "csharp": "csharp c# cs",
    "php": "php", "ruby": "ruby rb",
}
_LANGUAGE = {alias: key for key, names in _ALIASES.items() for alias in names.split()}
_MAX_SNIPPETS = 32
_MAX_TEXT = 16_384
_MAX_TOTAL = 131_072
_MAX_TOKENS = 4096
_MAX_DEPTH = 64


def _add(key, label, unit, definition, use, domain=None):
    FIELDS["logic_" + key] = label, unit, definition, use, domain


_ORIGIN = "按出现次数计，消息及单独样本不证明已应用。写入只认工具回执，不代表提交、上线或验收。"
_RULE = "只统计已分析片段，Python 用语法树，JS/TS 用词法近似，忽略注释和字符串内容。"
for _source, _name in _SOURCES.items():
    _add(_source + "_snippets", _name + "中的代码段数", "次",
         _ORIGIN + "仅看" + _name + "，排除截断片段。", "区分代码来源，不能按仓库文件数解释。")
    _add(_source + "_functions", _name + "中的函数定义数", "次",
         _RULE + "限" + _name + "，没有可分析片段时留空。", _ORIGIN)
_add("language", "代码语言", "分档", "按片段的语言声明或明确语法线索归类，多种记为 mixed。",
     "区分不同语言的分析范围。", (*_ALIASES, "other", "mixed"))
_add("scan_limited", "代码采集受限", "布尔",
     "最多取 512 条消息、32 段代码，每段最多 16384 字符，总共查看 131072 字符。超限或围栏未闭合记为真。",
     "识别只观察到部分代码的任务。")
_add("python_parsed_n", "Python 语法树片段数", "次",
     "通过大小、词法、深度和语法树检查的 Python 片段数。", "核对确定解析的样本量。")
_add("js_lexed_n", "JS/TS 词法片段数", "次", "通过词法和配对检查的 JavaScript、TypeScript 片段数。",
     "区分词法近似与完整语法解析。")
_add("skipped_n", "未能分析的代码段数", "次",
     "已采集但语言不支持、结构超限或无法安全解析的片段数。", "避免把未解析当作结构简单。")
_add("parse_coverage", "代码结构分析覆盖率", "比例",
     "可分析片段数除以已采集片段数，未采集到代码时留空。", "判断结构统计是否可比。")

_LOGIC_KEYS = []
for _key, _label, _rule, _purpose in (
    ("function_n", "函数定义数", "含命名及匿名函数、方法和箭头函数。", "估计片段内可调用单元的数量。"),
    ("async_function_n", "异步函数定义数", "只计显式 async 定义。", "识别异步实现。"),
    ("parameter_n", "形式参数总数", "逐个定义计参数槽，包括变长参数和显式接收者。", "观察接口规模。"),
    ("parameter_peak", "单函数参数数峰值", "各函数定义中最多的参数槽数，须有函数。", "定位参数较多的接口。"),
    ("nested_function_n", "嵌套函数定义数", "处于其他函数体内的函数定义数。", "观察内部辅助函数和回调的使用。"),
    ("branch_n", "条件分支数", "计 if、条件表达式和匹配分支，不展开短路运算。", "观察条件选择规模。"),
    ("loop_n", "循环结构数", "计 for、while、Python 推导式子句及 JS/TS do-while。", "识别迭代逻辑。"),
    ("call_n", "显式调用数", "计调用表达式，JS/TS 只认有调用目标的括号。", "衡量代码中的静态调用位置数量。"),
    ("exception_handler_n", "异常捕获数", "按 except 或 catch 分支计。", "观察异常处理路径。"),
    ("raise_n", "显式抛出数", "按 raise 或 throw 计。", "观察显式中断路径。"),
    ("direct_recursion_n", "疑似直接递归函数数", "当前函数体内直接调用本函数名，每个定义至多一次。",
     "识别自调用线索，不追踪名称遮蔽、别名或间接递归。"),
    ("await_n", "显式等待数", "按 await 表达式计。", "观察异步等待点，不能推断实际等待时长。"),
    ("function_depth_peak", "函数最大嵌套层数", "最外层函数为一，进入其内定义的函数加一，须有函数。",
     "观察作用域的嵌套程度。"),
    ("control_depth_peak", "控制结构最大嵌套层数", "统计条件、循环和异常处理的嵌套，进入函数体重新计层。",
     "定位嵌套较深的逻辑，不能当作圈复杂度。"),
    ("class_n", "类定义数", "只计显式 class 定义。", "区分类与过程式组织线索。"),
    ("yield_n", "生成器产出点数", "计显式 yield 和 yield from。", "观察逐项产出的实现。"),
    ("return_n", "显式返回数", "只计 return，不含箭头表达式隐式返回。", "观察显式返回路径。"),
):
    _LOGIC_KEYS.append(_key)
    _add(_key, _label, "次", _RULE + _rule, _purpose)


@dataclass(frozen=True, slots=True, repr=False)
class Snippet:
    source: str
    language: str
    text: str


_FENCE = re.compile(r"^[ \t]{0,8}(\x60{3,}|~{3,})([^\r\n]*)$")
_PYTHON = re.compile(
    r"^(?:(?:async[ \t]+)?def[ \t]+\w+[ \t]*\(|class[ \t]+\w+[ \t]*+(?:\([^()\n]*\)[ \t]*)?:"
    r"|from[ \t]+[\w.]+[ \t]+import[ \t]+|import[ \t]+[\w.]+(?:[ \t]+as[ \t]+\w+)?[ \t]*(?:\n|$))")
_JS = re.compile(
    r"^(?:export[ \t]+(?:default[ \t]+)?)?(?:(?:async[ \t]+)?function\b[ \t]*+(?:\*[ \t]*+)?(?:[\w$]+[ \t]*)?\("
    r"|(?:const|let|var)[ \t]+[\w$]+[ \t]*=|class[ \t]+[\w$]+[ \t]*\{)")


def _language(tag, text):
    if isinstance(tag, str) and tag[:32].strip():
        return _LANGUAGE.get(tag[:32].strip().lower(), "other")
    if _PYTHON.match(text):
        return "python"
    if _JS.match(text):
        return "javascript"
    return "other"


def _scan(raw):
    """只在本地看普通用户、助手、已确认的编辑增量和显式提供的样本。"""
    if not isinstance(raw, dict):
        return (), False
    snippets_found = []
    remaining = _MAX_TOTAL
    limited = False

    def add(source, tag, text):
        nonlocal limited
        if not isinstance(text, str) or not text:
            return
        if len(text) > _MAX_TEXT or len(snippets_found) >= _MAX_SNIPPETS:
            limited = True
            return
        text = textwrap.dedent(text).strip()
        lang = _language(tag, text)
        if not text or (source in ("user", "assistant") and lang == "other"):
            return
        snippets_found.append(Snippet(source, lang, text))

    for source, samples in (("edit", raw.get("_edits")), ("sample", raw.get("code"))):
        if samples is None:
            continue
        if source == "edit":
            from .patch_evidence import ConfirmedEdits
            if not isinstance(samples, ConfirmedEdits):
                continue
            limited |= bool(getattr(samples, "limited", False))
        if not isinstance(samples, list):
            samples = [samples]
        limited |= len(samples) > _MAX_SNIPPETS
        for obj in samples[:_MAX_SNIPPETS]:
            tag, text = None, obj
            if isinstance(obj, dict):
                tag = obj.get("language", obj.get("lang"))
                text = obj.get("text", obj.get("content", obj.get("code")))
            if not isinstance(text, str):
                continue
            if len(text) > remaining:
                limited = True
                continue
            remaining -= len(text)
            add(source, tag, text)

    messages = raw.get("messages", [])
    if not isinstance(messages, list):
        return tuple(snippets_found), limited
    limited |= len(messages) > _MAX_MESSAGES
    for message in messages[:_MAX_MESSAGES]:
        if not isinstance(message, dict) or message.get("_answer"):
            continue
        source = message.get("role")
        if source not in ("user", "assistant") or message.get("_phase") == "async":
            continue
        if not remaining or len(snippets_found) >= _MAX_SNIPPETS:
            limited = True
            break
        text, _, cut = _read(message.get("content"), min(remaining, _MAX_TEXT * 2))
        remaining = max(0, remaining - len(text))
        limited |= cut
        if cut or not text:
            continue
        if "\x60\x60\x60" not in text and "~~~" not in text:
            if _language(None, text.lstrip()) != "other":
                add(source, None, text)
            continue
        marker = None
        lines = text.splitlines()
        for i, line in enumerate(lines):
            match = _FENCE.fullmatch(line)
            if not match:
                continue
            if marker is None:
                marker = match[1]
                tag = (match[2].split(maxsplit=1) or [""])[0]
                first = i + 1
            elif match[1].startswith(marker) and not match[2].strip():
                add(source, tag, "\n".join(lines[first:i]))
                marker = None
        limited |= marker is not None
    return tuple(snippets_found), limited


def snippets(raw):
    """供同次本地分析使用。返回值包含敏感内容，不可序列化、打印或缓存。"""
    return _scan(raw)[0]


def python_tree(text):
    """只构造 AST。先限词法深度和单句复杂度，避免将极深表达式交给解析器。"""
    if not isinstance(text, str) or not 0 < len(text) <= _MAX_TEXT:
        return None
    try:
        depth = width = 0
        with warnings.catch_warnings():
            warnings.simplefilter("ignore")
            for n, token in enumerate(tokenize.generate_tokens(io.StringIO(text).readline)):
                if token.type == tokenize.NEWLINE:
                    width = 0
                if token.type == tokenize.INDENT or token.string in ("(", "[", "{"):
                    depth += 1
                if token.type == tokenize.DEDENT or token.string in (")", "]", "}"):
                    depth -= 1
                width += 1
                if n >= _MAX_TOKENS or width > 384 or not 0 <= depth <= _MAX_DEPTH:
                    return None
            tree = ast.parse(text, mode="exec")
        stack = [(tree, 0)]
        nodes = 0
        while stack:
            node, depth = stack.pop()
            nodes += 1
            if depth > _MAX_DEPTH or nodes > _MAX_TOKENS * 2:
                return None
            stack.extend((child, depth + 1) for child in ast.iter_child_nodes(node))
        return tree if tree.body else None
    except (tokenize.TokenError, SyntaxError, ValueError, OverflowError, RecursionError, MemoryError, UnicodeError):
        return None


_WORD = re.compile(r"(?:[^\W\d]|\$)[\w$]*")
_NUMBER = re.compile(r"\d[\w.]*")
_REGEX_PREFIX = frozenset(("(", "[", "{", "=", "=>", ",", ":", ";", "!", "?", "return", "throw",
                           "case", "&&", "||", "??", "yield", "await"))
_PAIR = {"(": ")", "[": "]", "{": "}"}


def _literal_end(text, offset):
    """跳过完整字面量。不能安全区分边界时拒绝整段，不对内容作二次扫描。"""
    mark = text[offset]
    i = offset + 1
    in_class = False
    while i < len(text):
        ch = text[i]
        i += 1
        if ch == "\\":
            i += 1
        elif ch in "\r\n" and mark != "\x60":
            return None
        elif mark == "/" and ch in "[]":
            in_class = ch == "["
        elif mark == "\x60" and ch == "$" and text.startswith("{", i):
            # 简单插值连同模板一起屏蔽，复杂或嵌套模板放弃分析。
            end = text.find("}", i + 1)
            if end < 0 or any(c in text[i + 1:end] for c in "{\x60'\"/\\"):
                return None
            i = end + 1
        elif ch == mark and not in_class:
            if mark == "/":
                while i < len(text) and text[i] in "dgimsuvy":
                    i += 1
            return i
    return None


def js_tokens(text):
    """有界 JS/TS 词法视图，屏蔽字面量，去掉注释，检查括号匹配。"""
    if not isinstance(text, str) or not 0 < len(text) <= _MAX_TEXT:
        return None
    if re.search(r"[\x00-\x08\x0b-\x0c\x0e-\x1f\ud800-\udfff]", text):
        return None
    tokens, stack = [], []
    i = operators = 0
    while i < len(text):
        ch = text[i]
        prev = tokens[-1] if tokens else ""
        if ch.isspace():
            i += 1
            continue
        if text.startswith("//", i):
            end = text.find("\n", i + 2)
            i = len(text) if end < 0 else end
            continue
        if text.startswith("/*", i):
            end = text.find("*/", i + 2)
            if end < 0:
                return None
            i = end + 2
            continue
        if ch == "\\":
            return None  # 未解码的标识转义可能改变关键词或调用目标。
        if ch in "\"'\x60" or (ch == "/" and (not prev or prev in _REGEX_PREFIX)):
            i = _literal_end(text, i)
            if i is None:
                return None
            tokens.append("@literal")
        elif ch == "/" and prev in (")", "}"):
            return None
        elif match := _WORD.match(text, i) or _NUMBER.match(text, i):
            tokens.append(match[0])
            i = match.end()
        else:
            if ch in _PAIR:
                stack.append(_PAIR[ch])
            elif ch in ")]}" and (not stack or stack.pop() != ch):
                return None
            op = next((op for op in ("...", "=>", "?.", "==", "&&", "||", "??")
                       if text.startswith(op, i)), ch)
            tokens.append(op)
            i += len(op)
        if tokens[-1] == ";":
            operators = 0
        elif tokens[-1] in ("=>", "?", "if", "do", "while", "for", "switch", "catch", "try"):
            operators += 1
        if len(tokens) > _MAX_TOKENS or max(len(stack), operators) > _MAX_DEPTH:
            return None
    return tuple(tokens) if tokens and not stack else None


_PEAKS = ("parameter_peak", "function_depth_peak", "control_depth_peak")
_FUNCTIONS = (ast.FunctionDef, ast.AsyncFunctionDef, ast.Lambda)
_LOOPS = (ast.For, ast.AsyncFor, ast.While, ast.comprehension)
_BRANCHES = (ast.If, ast.IfExp, ast.match_case)


def _function(counts, parameters, depth, asynchronous):
    counts["function_n"] += 1
    counts["async_function_n"] += int(asynchronous)
    counts["nested_function_n"] += int(depth > 1)
    counts["parameter_n"] += parameters
    counts["parameter_peak"] = max(counts["parameter_peak"], parameters)
    counts["function_depth_peak"] = max(counts["function_depth_peak"], depth)


def _python(tree):
    counts = Counter()
    functions = []
    recursive = set()

    def visit(node, level):
        if isinstance(node, _FUNCTIONS):
            args = node.args
            n = (len(args.posonlyargs) + len(args.args) + len(args.kwonlyargs)
                 + int(args.vararg is not None) + int(args.kwarg is not None))
            _function(counts, n, len(functions) + 1, isinstance(node, ast.AsyncFunctionDef))
            # 默认值、装饰器和注解在外层出现，不把其中的同名调用算作函数体自调用。
            for field, value in ast.iter_fields(node):
                if field != "body":
                    for entry in value if isinstance(value, list) else (value,):
                        if isinstance(entry, ast.AST):
                            visit(entry, level)
            functions.append(node)
            for statement in node.body if isinstance(node.body, list) else (node.body,):
                visit(statement, 0)
            functions.pop()
            return
        if isinstance(node, _BRANCHES):
            counts["branch_n"] += 1
            level += 1
        elif isinstance(node, _LOOPS):
            counts["loop_n"] += 1
            level += 1
        elif isinstance(node, (ast.Try, ast.TryStar)):
            level += 1
        elif isinstance(node, ast.Call):
            counts["call_n"] += 1
            if (functions and isinstance(node.func, ast.Name)
                    and node.func.id == getattr(functions[-1], "name", None)):
                recursive.add(functions[-1])
        elif isinstance(node, ast.ExceptHandler):
            counts["exception_handler_n"] += 1
        elif isinstance(node, ast.Raise):
            counts["raise_n"] += 1
        elif isinstance(node, ast.Await):
            counts["await_n"] += 1
        elif isinstance(node, ast.ClassDef):
            counts["class_n"] += 1
        elif isinstance(node, (ast.Yield, ast.YieldFrom)):
            counts["yield_n"] += 1
        elif isinstance(node, ast.Return):
            counts["return_n"] += 1
        counts["control_depth_peak"] = max(counts["control_depth_peak"], level)
        for child in ast.iter_child_nodes(node):
            visit(child, level)

    visit(tree, 0)
    counts["direct_recursion_n"] = len(recursive)
    return counts


_NOT_CALLS = frozenset(("if", "for", "while", "switch", "catch", "function", "async", "return", "throw",
                        "yield", "await", "typeof", "void", "delete", "new", "with", "in", "of", "case"))
_METHOD_PREFIX = frozenset(("{", ",", ";", "}", "static", "public", "private", "protected", "async",
                            "get", "set", "override", "*"))


def _pairs(tokens):
    pairs, stack = {}, []
    for i, token in enumerate(tokens):
        if token in _PAIR:
            stack.append(i)
        elif token in (")", "]", "}"):
            a = stack.pop()
            pairs[a], pairs[i] = i, a
    return pairs


def _parameters(tokens, pairs, start):
    """只认顶层逗号，不展开解构或默认值。"""
    i, end = start + 1, pairs[start]
    n = 0
    new = True
    while i < end:
        if tokens[i] == ",":
            new = True
        elif new:
            n += 1
            new = False
        i = pairs.get(i, i) + 1
    return n


def _expression_end(tokens, pairs, start):
    if start < len(tokens) and tokens[start] == "{":
        return pairs[start]
    i = start
    while i < len(tokens) and tokens[i] not in (",", ";", ")", "]", "}"):
        i = pairs.get(i, i) + 1
    return i


def _js_definitions(tokens, pairs):
    """以函数体为范围，排除函数签名的括号。返回 JS/TS 常用定义形态的词法线索。"""
    starts, signatures = {}, set()
    for i, token in enumerate(tokens):
        if token == "(":
            body = pairs[i] + 1
            if body < len(tokens) and tokens[body] == ":":
                # 有界跳过 TS 返回类型。声明、重载签名和类型别名没有可观察的函数体。
                body += 1
                limit = min(len(tokens), body + 48)
                while body < limit and tokens[body] not in ("{", ";", "=>", "=", "}", ")"):
                    body += 1
            if body >= len(tokens) or tokens[body] != "{":
                continue
            j = i - 1
            name = None
            if j >= 0 and _WORD.fullmatch(tokens[j]) and tokens[j] not in _NOT_CALLS:
                name = tokens[j]
                j -= 1
            if j >= 0 and tokens[j] == "*":
                j -= 1
            if j >= 0 and tokens[j] == "function":
                j -= 1
            elif not name or j < 0 or tokens[j] not in _METHOD_PREFIX:
                continue
            parameters = _parameters(tokens, pairs, i)
            signatures.add(i)
        elif token == "=>" and 0 < i < len(tokens) - 1:
            body = i + 1
            name = None
            j = i - 1
            if tokens[j] != ")" and j >= 2 and tokens[j - 1] == ":" and tokens[j - 2] == ")":
                j -= 2
            if tokens[j] == ")":
                opening = pairs[j]
                signatures.add(opening)
                parameters = _parameters(tokens, pairs, opening)
                j = opening - 1
            elif _WORD.fullmatch(tokens[j]):
                parameters = 1
                j -= 1
            else:
                continue
            if j >= 2 and tokens[j] == "=" and tokens[j - 2] == "type":
                continue
        else:
            continue
        asynchronous = j >= 0 and tokens[j] == "async"
        if asynchronous:
            j -= 1
        if not name and j >= 1 and tokens[j] == "=" and _WORD.fullmatch(tokens[j - 1]):
            name = tokens[j - 1]
        starts[body] = (_expression_end(tokens, pairs, body), name, parameters, asynchronous)
    return starts, signatures


def _javascript(tokens):
    pairs = _pairs(tokens)
    starts, signatures = _js_definitions(tokens, pairs)
    counts = Counter()
    functions, controls = [], []
    recursive = set()
    for i, token in enumerate(tokens):
        while functions and i >= functions[-1][0]:
            _, _, _, controls = functions.pop()
        while controls and i >= controls[-1]:
            controls.pop()
        if i in starts:
            end, name, n, asynchronous = starts[i]
            functions.append((end, name, i, controls))
            controls = []
            _function(counts, n, len(functions), asynchronous)
        prev = tokens[i - 1] if i else ""
        following = tokens[i + 1] if i + 1 < len(tokens) else ""
        if token == "(" and i not in signatures:
            if prev not in _NOT_CALLS and (_WORD.fullmatch(prev) or prev in (")", "]", "?.")):
                counts["call_n"] += 1
                if functions and prev == functions[-1][1] and (i < 2 or tokens[i - 2] not in (".", "?.")):
                    recursive.add(functions[-1][2])
            continue
        if prev in (".", "?.") or (following == ":" and token != "default"):
            continue
        if token == "while" and prev == "}" and pairs[i - 1] > 0 and tokens[pairs[i - 1] - 1] == "do":
            continue
        if token in ("if", "case", "?") or (token == "default" and following == ":"):
            counts["branch_n"] += 1
        elif token in ("for", "while", "do"):
            counts["loop_n"] += 1
        elif token in ("throw", "catch", "class", "await", "yield", "return"):
            key = {"throw": "raise", "catch": "exception_handler"}.get(token, token)
            counts[key + "_n"] += 1
        if token in ("if", "switch", "for", "while", "do", "try", "catch", "?"):
            body = pairs[i + 1] + 1 if following == "(" else i + 1
            controls.append(_expression_end(tokens, pairs, body))
            counts["control_depth_peak"] = max(counts["control_depth_peak"], len(controls))
    counts["direct_recursion_n"] = len(recursive)
    return counts


def extract(raw, row):
    """累计可分析片段，原有扁平统计不足以反推出代码或控制结构。"""
    result = dict.fromkeys(FIELDS)
    samples, limited = _scan(raw)
    if limited or samples:
        result["logic_scan_limited"] = limited
    if not samples:
        return result
    languages = {s.language for s in samples}
    result["logic_language"] = next(iter(languages)) if len(languages) == 1 else "mixed"
    sources, functions, totals = Counter(), Counter(), Counter()
    parsed = lexed = 0
    for sample in samples:
        sources[sample.source] += 1
        if sample.language == "python" and (tree := python_tree(sample.text)) is not None:
            measures = _python(tree)
            parsed += 1
        elif sample.language in ("javascript", "typescript") and (tokens := js_tokens(sample.text)):
            measures = _javascript(tokens)
            lexed += 1
        else:
            continue
        functions[sample.source] += measures["function_n"]
        for key, n in measures.items():
            if key in _PEAKS:
                totals[key] = max(totals[key], n)
            else:
                totals[key] += n
    for source, n in sources.items():
        result["logic_" + source + "_snippets"] = n
        result["logic_" + source + "_functions"] = functions.get(source)
    result.update(logic_python_parsed_n=parsed, logic_js_lexed_n=lexed,
                  logic_skipped_n=len(samples) - parsed - lexed, logic_parse_coverage=(parsed + lexed) / len(samples))
    if parsed or lexed:
        for key in _LOGIC_KEYS:
            if key in ("parameter_peak", "function_depth_peak") and not totals["function_n"]:
                continue
            result["logic_" + key] = totals[key]
    return result
