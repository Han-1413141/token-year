"""静态统计公开 API 调用。片段、私有标识和路径均不进入结果。"""
from __future__ import annotations

import ast
from collections import Counter

from .code_logic import js_tokens, python_tree, snippets


# The lists also define a fixed tie-break order. Never construct output labels
# from an observed symbol, even when it looks like a common package name.
_GROUPS = {
    "database": ("数据库",
        ("sqlite3.connect", "sqlite3.Connection.execute", "sqlite3.Connection.executemany",
         "psycopg.connect", "psycopg2.connect", "asyncpg.connect", "mysql.connector.connect",
         "pymysql.connect", "duckdb.connect", "duckdb.sql", "sqlalchemy.create_engine",
         "sqlalchemy.select", "sqlalchemy.insert", "sqlalchemy.update", "sqlalchemy.delete",
         "sqlalchemy.text", "pymongo.MongoClient", "redis.Redis"),
        ()),
    "io": ("文件读写与路径",
        ("open", "io.open", "os.open", "os.read", "os.write", "os.listdir", "os.scandir",
         "os.walk", "os.makedirs", "os.path.join", "os.path.exists", "pathlib.Path",
         "pathlib.Path.open", "pathlib.Path.read_text", "pathlib.Path.read_bytes",
         "pathlib.Path.write_text", "pathlib.Path.write_bytes", "pathlib.Path.exists",
         "pathlib.Path.glob", "pathlib.Path.mkdir", "shutil.copy", "shutil.copyfile"),
        ("FileReader", "Blob")),
    "request": ("网络请求",
        ("urllib.request.urlopen", "urllib.request.Request", "urllib.request.urlretrieve",
         "requests.get", "requests.post", "requests.put", "requests.delete", "requests.patch",
         "requests.head", "requests.request", "requests.Session", "httpx.get", "httpx.post",
         "httpx.request", "httpx.AsyncClient", "aiohttp.ClientSession", "http.client.HTTPConnection"),
        ("fetch", "XMLHttpRequest", "WebSocket", "EventSource")),
    "concurrency": ("异步与并发",
        ("asyncio.gather", "asyncio.create_task", "asyncio.sleep", "asyncio.wait_for",
         "asyncio.wait", "asyncio.as_completed", "asyncio.to_thread", "asyncio.run",
         "asyncio.TaskGroup", "concurrent.futures.ThreadPoolExecutor",
         "concurrent.futures.ProcessPoolExecutor", "threading.Thread", "threading.Lock", "multiprocessing.Pool"),
        ("Promise.all", "Promise.allSettled", "Promise.race", "Promise.any", "Promise.resolve",
         "Promise.reject", "setTimeout", "setInterval", "queueMicrotask", "Worker")),
    "regex": ("正则表达式",
        ("re.compile", "re.match", "re.fullmatch", "re.search", "re.findall", "re.finditer",
         "re.split", "re.sub", "re.subn", "re.escape", "regex.compile", "regex.match",
         "regex.fullmatch", "regex.search", "regex.findall", "regex.finditer", "regex.split", "regex.sub"),
        ("RegExp",)),
    "conversion": ("解析、编码与类型转换",
        ("json.loads", "json.dumps", "json.load", "json.dump", "csv.reader", "csv.writer",
         "csv.DictReader", "csv.DictWriter", "base64.b64decode", "base64.b64encode",
         "int", "float", "str", "bytes", "bool"),
        ("JSON.parse", "JSON.stringify", "Number", "String", "parseInt", "parseFloat", "TextEncoder", "TextDecoder")),
    "structure": ("数据结构",
        ("collections.Counter", "collections.defaultdict", "collections.deque", "collections.OrderedDict",
         "heapq.heappush", "heapq.heappop", "heapq.heapify", "bisect.bisect_left", "bisect.insort",
         "list", "dict", "set", "tuple", "frozenset"),
        ("Map", "Set", "WeakMap", "WeakSet", "Array.from", "Array.of", "Object.keys",
         "Object.entries", "Object.fromEntries", "Object.values")),
    "retry": ("重试策略",
        ("tenacity.retry", "tenacity.Retrying", "tenacity.AsyncRetrying", "tenacity.stop_after_attempt",
         "tenacity.stop_after_delay", "tenacity.wait_fixed", "tenacity.wait_random",
         "tenacity.wait_random_exponential", "tenacity.wait_exponential", "tenacity.retry_if_exception_type",
         "backoff.on_exception", "backoff.on_predicate", "backoff.expo", "urllib3.util.Retry", "urllib3.util.retry.Retry"),
        ()),
    "iteration": ("遍历与聚合",
        ("len", "range", "sum", "min", "max", "sorted", "zip", "enumerate", "map", "filter",
         "any", "all", "next", "iter", "reversed", "functools.reduce", "itertools.chain",
         "itertools.product", "itertools.combinations"),
        ("Math.min", "Math.max", "Math.round")),
}
_PYTHON = {name: name for _, names, _ in _GROUPS.values() for name in names}
_BUILTINS = frozenset(name for name in _PYTHON if "." not in name)
_JS = {name: name for _, _, names in _GROUPS.values() for name in names}
_JS_ROOTS = frozenset(name.split(".")[0] for name in _JS)
_CONSTRUCTORS = frozenset(("Map", "Set", "WeakMap", "WeakSet", "Worker", "FileReader", "Blob",
                           "XMLHttpRequest", "WebSocket", "EventSource", "TextEncoder", "TextDecoder"))
_SOURCES = {"user": "用户消息", "assistant": "助手消息", "sample": "显式代码样本", "edit": "已观测编辑"}
_RULE = ("仅计可解析的 Python 和可分词的 JavaScript、TypeScript 片段。Python 要求明确导入或未遮蔽的内建名，"
         "后两者仅认未见遮蔽的全局调用。只按静态白名单匹配，不推断运行次数或执行结果。")
FIELDS = {}


def _count(key, label, rule, use):
    FIELDS["code_api_" + key] = (label, "次", _RULE + rule, use, None)


_count("snippets", "可检查公开调用的代码片段数", "每个入选片段计一次。", "标明静态调用分析的覆盖范围。")
_count("calls", "可识别的公开调用数", "每个匹配调用位置计一次，嵌套调用分别计数。", "衡量片段中已知库函数的使用量。")
_count("distinct", "不同公开函数数", "同一白名单函数的多个导入别名只计一次。", "衡量可识别公开接口的广度。")
for _source, _label in _SOURCES.items():
    _count(_source + "_calls", _label + "中的公开调用数", "只计" + _label + "，没有该来源的可分析片段时留空。",
           "区分给定材料、回答、另附样本和编辑内容，不能据此认定已采用。")
for _key, (_label, _py, _js) in _GROUPS.items():
    _domain = _py + _js
    _scope = "仅支持 Python。" if not _js else ""
    _count(_key + "_calls", _label + "类公开调用数", _scope + "按同类公开函数白名单累计调用位置。",
           "观察代码中" + _label + "相关逻辑的规模。")
    FIELDS["code_api_" + _key + "_top"] = (
        _label + "类最常见的公开函数", "分档",
        _RULE + _scope + "按静态调用次数取首位，同次数取白名单中靠前者，无命中留空。",
        "保留可核对的具体公开函数名，其他函数仍计入同类调用数。", _domain)


_SCOPES = (ast.ClassDef, ast.FunctionDef, ast.AsyncFunctionDef, ast.Lambda)
_RECEIVERS = {"pathlib.Path": "pathlib.Path", "sqlite3.connect": "sqlite3.Connection"}


def _root(node):
    while isinstance(node, ast.Attribute):
        node = node.value
    return node.id if isinstance(node, ast.Name) else None


def _target(node, imports, blocked):
    """Only a verified direct name or a method on a known constructor expression."""
    attrs = []
    while isinstance(node, ast.Attribute):
        attrs.append(node.attr)
        node = node.value
    if isinstance(node, ast.Call) and len(attrs) == 1 and _root(node.func):
        receiver = _RECEIVERS.get(_target(node.func, imports, blocked))
        return _PYTHON.get(receiver + "." + attrs[0]) if receiver else None
    if not isinstance(node, ast.Name) or node.id in blocked:
        return None
    if node.id not in imports:
        return _PYTHON.get(node.id) if not attrs and node.id in _BUILTINS else None
    name, position = imports[node.id]
    if (node.lineno, node.col_offset) <= position:
        return None
    qualified = ".".join((name, *reversed(attrs)))
    if qualified in _BUILTINS:
        return None  # e.g. "import open" binds a module, not builtins.open.
    if qualified.startswith("builtins.") and qualified[9:] in _BUILTINS:
        qualified = qualified[9:]
    return _PYTHON.get(qualified)


def _python_calls(tree):
    """Resolve names per lexical scope. Ambiguous rebinding suppresses that name."""
    pending = [(tree, {}, set())]
    counts = Counter()
    while pending:
        scope, inherited, hidden = pending.pop()
        imports = inherited.copy()
        blocked = hidden.copy()
        children, calls = [], []
        direct = set(scope.body) if isinstance(scope.body, list) else set()
        nodes = list(ast.iter_child_nodes(scope))
        while nodes:
            node = nodes.pop()
            if isinstance(node, _SCOPES):
                if not isinstance(node, ast.Lambda):
                    blocked.add(node.name)
                children.append(node)
                continue
            nodes.extend(ast.iter_child_nodes(node))
            if isinstance(node, (ast.Import, ast.ImportFrom)):
                for alias in node.names:
                    if alias.name == "*":
                        return None
                    local = alias.asname or alias.name.split(".")[0]
                    if node not in direct or getattr(node, "level", 0):
                        blocked.add(local)
                        continue
                    if isinstance(node, ast.ImportFrom):
                        base = node.module + "." + alias.name
                    else:
                        base = alias.name if alias.asname else local
                    if local in imports and imports[local][0] != base:
                        blocked.add(local)
                    imports[local] = (base, (node.lineno, node.col_offset))
            elif isinstance(node, (ast.Name, ast.Attribute)) and isinstance(node.ctx, (ast.Store, ast.Del)):
                blocked.add(_root(node))
            elif isinstance(node, ast.arg):
                blocked.add(node.arg)
            elif isinstance(node, (ast.ExceptHandler, ast.MatchAs, ast.MatchStar)):
                blocked.add(node.name)
            elif isinstance(node, ast.MatchMapping):
                blocked.add(node.rest)
            elif isinstance(node, ast.Call):
                calls.append(node.func)
        for call in calls:
            target = _target(call, imports, blocked)
            if target:
                counts[target] += 1
        # Class-body imports are not free variables of the methods it defines.
        if isinstance(scope, ast.ClassDef):
            pending.extend((child, inherited, hidden) for child in children)
        else:
            pending.extend((child, imports, blocked) for child in children)
    return counts


def _js_calls(tokens):
    # A bare reference outside the supported call shapes can be a parameter,
    # declaration, import or write. Drop that global for this entire snippet.
    blocked, candidates = set(), []
    close, stack = {}, []
    for i, token in enumerate(tokens):
        if token == "(":
            stack.append(i)
        elif token == ")" and stack:
            close[stack.pop()] = i
    for i, root in enumerate(tokens):
        if root not in _JS_ROOTS:
            continue
        before = tokens[i - 1] if i else None
        if before in (".", "?.", "#"):
            if i >= 2 and tokens[i - 2] in ("globalThis", "window", "self"):
                blocked.add(root)
            continue
        j, name = i + 1, root
        if j + 1 < len(tokens) and tokens[j] in (".", "?.") and tokens[j + 1] != "(":
            name += "." + tokens[j + 1]
            j += 2
        if j < len(tokens) and tokens[j] == "?.":
            j += 1
        end = close.get(j)
        if (name not in _JS or end is None or before in ("function", "class")
                or (before == "new" and name not in _CONSTRUCTORS and name != "RegExp")
                or (name in _CONSTRUCTORS and before != "new")
                or (end + 1 < len(tokens) and tokens[end + 1] in ("{", "=>", ":"))):
            blocked.add(root)
        else:
            candidates.append((root, _JS[name]))
    return Counter(name for root, name in candidates if root not in blocked)


def extract(raw, row):
    result = dict.fromkeys(FIELDS)
    totals, sources = Counter(), Counter()
    languages = set()
    samples = 0
    for sample in snippets(raw):
        if sample.language == "python":
            tree = python_tree(sample.text)
            counts = _python_calls(tree) if tree is not None else None
        elif sample.language in ("javascript", "typescript"):
            tokens = js_tokens(sample.text)
            counts = _js_calls(tokens) if tokens else None
        else:
            continue
        if counts is None or sample.source not in _SOURCES:
            continue
        samples += 1
        languages.add(sample.language)
        totals.update(counts)
        sources[sample.source] += counts.total()
    if not samples:
        return result
    result.update(code_api_snippets=samples, code_api_calls=totals.total(), code_api_distinct=len(totals))
    for source, count in sources.items():
        result["code_api_" + source + "_calls"] = count
    for key, (_, py, js) in _GROUPS.items():
        if not js and "python" not in languages:
            continue
        domain = py + js
        n = sum(totals[name] for name in domain)
        result["code_api_" + key + "_calls"] = n
        if n:
            result["code_api_" + key + "_top"] = max(domain, key=totals.__getitem__)
    return result
