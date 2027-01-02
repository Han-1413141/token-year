"""本地工具动作。只按完整的单条调用选择常量，不保留命令、路径或参数。"""
from __future__ import annotations

import json
import re


_MAX_CHARS = 4096
_MAX_WORDS = 64
_WORD = re.compile(r"""(?:"[^"\r\n]*"|'[^'\r\n]*'|[^ \t]+)(?=[ \t]|\Z)""")
_SH = r"(?:(?:/usr)?/bin/)?(?:ba|z)?sh"
_PS = (r"(?i:(?:[a-z]:\\(?:Program Files\\PowerShell\\\d+|Windows\\System32\\WindowsPowerShell\\v1\.0)\\)?"
       r"(?:pwsh|powershell)(?:\.exe)?)")
_SH_FLAG = r"-l?c"
_PS_FLAG = r"(?i:-command|-c)"
_WRAPPED = re.compile(
    rf"""[ \t]*(?:{_SH}[ \t]+{_SH_FLAG}|(?:{_PS}|"{_PS}")[ \t]+{_PS_FLAG})"""
    r"""[ \t]+(['"])([^'"\r\n]+)\1[ \t]*"""
)


def _words(command):
    # 只在原串上记录匹配区间。argv 的每个成员必须独立匹配，不拼成 shell 文本。
    wrapper = None
    if type(command) is list:
        if not 0 < len(command) <= _MAX_WORDS or any(type(x) is not str for x in command):
            return ()
        if sum(map(len, command)) > _MAX_CHARS:
            return ()
        if len(command) == 3 and (
            re.fullmatch(_SH, command[0]) and re.fullmatch(_SH_FLAG, command[1])
            or re.fullmatch(_PS, command[0]) and re.fullmatch(_PS_FLAG, command[1])
        ):
            command = command[2]
        else:
            return [(x, 0, len(x)) for x in command]
    elif type(command) is str and 0 < len(command) <= _MAX_CHARS:
        wrapper = _WRAPPED.fullmatch(command)
    else:
        return ()
    start, end = wrapper.span(2) if wrapper else (0, len(command))
    words = []
    for match in _WORD.finditer(command, start, end):
        if len(words) == _MAX_WORDS:
            return ()
        words.append((command, *match.span()))
    return words


# 每条规则明确限定命令头和其余各参数。路径不以选项符开头，排除重定向、
# 替换、管道、脚本及多条命令。未列出的开关（如仅收集、预演）不作推断。
_PATH = r"""(?:[\w./][\w./:\\+@-]*|"[\w./][ \w./:\\+@-]*"|'[\w./][ \w./:\\+@-]*')"""
_PYTHON = r"python(?:3(?:\.\d{1,2})?)?|py"
_PYTEST = r"-q{1,2}|-v{1,2}|-x|-s|-xq|--maxfail=\d+|--disable-warnings|--tb=(?:short|line|no|long)"
_PKG = "npm|pnpm|yarn|bun"
_TEST_FLAGS = "--|--run|--runInBand"


def _rule(action, head, options="", *, paths=False, required=False):
    prefix = tuple(re.compile(word) for word in head.split())
    rest = [options] if options else []
    if paths or required:
        rest.append(_PATH)
    return action, prefix, re.compile("|".join(rest) or r"(?!)"), required


_RULES = (
    _rule("test", r"pytest|py\.test", _PYTEST, paths=True),
    _rule("test", _PYTHON + " -m pytest", _PYTEST, paths=True),
    _rule("test", "uv|poetry run pytest", _PYTEST, paths=True),
    _rule("test", _PYTHON + " -m unittest", "-v|-q|-s|-p", paths=True),
    _rule("test", "node --test", r"--test-concurrency=\d+", paths=True),
    _rule("test", "jest", "--runInBand", paths=True),
    _rule("test", "npx jest", "--runInBand", paths=True),
    _rule("test", "vitest", "--run"),
    _rule("test", "npx vitest", "--run"),
    _rule("test", "vitest run", paths=True),
    _rule("test", "npx vitest run", paths=True),
    _rule("test", "npx playwright test", "--headed", paths=True),
    _rule("test", "go|cargo|dotnet test", "-v|-q|--release", paths=True),
    _rule("test", "make|mvn test"),
    _rule("test", _PKG + " test", _TEST_FLAGS, paths=True),
    _rule("test", _PKG + " run test", _TEST_FLAGS, paths=True),
    *(_rule(label, _PKG + " run " + script) for label, script in (
        ("build", "build"), ("check", "check|typecheck|type-check"),
        ("verify", "verify"), ("lint", "lint"), ("format", "format|fmt"),
    )),
    _rule("build", "pnpm|yarn|make build"),
    _rule("build", "bun|cargo|go|dotnet build", "--release", paths=True),
    _rule("build", "cmake --build", required=True),
    _rule("check", "cargo|pnpm|yarn check"),
    _rule("check", "tsc --noEmit", paths=True),
    _rule("check", "npx tsc --noEmit", paths=True),
    _rule("check", "node --check|-c", required=True),
    _rule("check", "git diff --check", "--cached|--staged"),
    _rule("check", "go vet", paths=True),
    _rule("verify", "mvn verify"),
    _rule("lint", "pnpm|yarn lint"),
    _rule("lint", "eslint|flake8", paths=True),
    _rule("lint", "npx eslint", paths=True),
    _rule("lint", "ruff check", paths=True),
    _rule("lint", "cargo clippy"),
    _rule("format", "ruff format", paths=True),
    _rule("format", "cargo fmt"),
    _rule("format", "black", required=True),
    _rule("read", "cat|head|tail", "-n", required=True),
    _rule("read", "(?i:Get-Content)", "(?i:-literalpath|-path|-raw|-encoding)", required=True),
    _rule("search", "rg|grep", "-n|-i|-r|-F|-l|--files", required=True),
    _rule("search", "(?i:Select-String)", "(?i:-pattern|-path|-literalpath)", required=True),
    _rule("install", _PKG + " install", "--no-audit|--no-fund", paths=True),
    _rule("install", "npm ci", "--no-audit|--no-fund"),
    _rule("install", "pip|pip3 install", "-r", required=True),
    _rule("install", _PYTHON + " -m pip install", "-r", required=True),
    _rule("run", "cargo|dotnet run", "--release"),
)


def _classify(command):
    words = _words(command)
    if not words:
        return None
    for label, prefix, rest, required in _RULES:
        size = len(prefix)
        if len(words) < size + required or not prefix[0].fullmatch(*words[0]):
            continue
        if not all(prefix[i].fullmatch(*words[i]) for i in range(1, size)):
            continue
        if all(rest.fullmatch(*words[i]) for i in range(size, len(words))):
            return label
    return None


def _disabled(record):
    return (record.get("status") in ("cancelled", "canceled", "skipped", "disabled", "aborted", "interrupted",
                                     "declined", "denied", "rejected")
            or record.get("enabled", True) is not True
            or any(record.get(key, False) is not False for key in ("disabled", "dry_run", "dryRun", "skipped")))


def bare_receipt(record):
    """没有命令信息的普通回执可以沿用对应请求的动作。"""
    return "command" not in record and "cmd" not in record and not _disabled(record)


def command_action(record):
    if type(record) is not dict or _disabled(record) or ("cmd" in record and "command" in record):
        return None
    # 另一组参数、多个结构化步骤或自定义解释器都可能改变表面命令的含义。
    if record.get("args") or record.get("argv"):
        return None
    for key in ("command_actions", "commandActions", "parsed_cmd"):
        if isinstance(record.get(key), list) and len(record[key]) > 1:
            return None
    shell = record.get("shell")
    if shell is not None and (type(shell) is not str or not (re.fullmatch(_SH, shell) or re.fullmatch(_PS, shell))):
        return None
    return _classify(record.get("cmd", record.get("command")))


def _unique_fields(pairs):
    fields = dict(pairs)
    if len(fields) != len(pairs):
        raise ValueError("ambiguous fields")
    return fields


def call_action(name, record):
    """只查已知调用的结构化参数，忽略工具输出、说明文字和任意嵌入的动作名。"""
    if _disabled(record):
        return None
    if name in ("Grep", "Glob", "file_search_call"):
        return "search"
    if name == "NotebookEdit":
        return "edit"
    if name == "view_image":
        return "view"
    if name not in ("exec_command", "shell_command", "shell", "local_shell_call", "Bash", "PowerShell"):
        return None
    if record.get("type") == "local_shell_call":
        fields = record.get("action")
        if type(fields) is not dict or fields.get("type") != "exec":
            return None
    elif record.get("type") == "tool_use":
        fields = record.get("input")
    elif record.get("type") == "function_call":
        fields = record.get("arguments")
        if type(fields) is str:
            if len(fields) > 4 * _MAX_CHARS:
                return None
            try:
                fields = json.loads(fields, object_pairs_hook=_unique_fields)
            except (ValueError, RecursionError):
                return None
    else:
        return None
    return command_action(fields)
