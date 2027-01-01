import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';

const setup = String.raw`
import sys, json
sys.path.insert(0, "src")
from modelcost_stats.code_apis import FIELDS, extract

def inspect(lang, source):
    row = extract({"code":{"language":lang,"text":source}}, {})
    assert row.keys() == FIELDS.keys()
    for key, value in row.items():
        if value is None:
            continue
        domain = FIELDS[key][-1]
        if domain:
            assert value in domain
        else:
            assert type(value) is int and value >= 0
    return row
`;

function check(body) {
  const result = spawnSync(process.platform === 'win32' ? 'python' : 'python3',
    ['-I', '-B', '-S', '-X', 'utf8', '-'], {
      cwd: join(import.meta.dirname, '..'), input: setup + body, encoding: 'utf8',
      windowsHide: true, timeout: 30000,
    });
  assert.equal(result.status, 0, result.stderr || String(result.error));
  assert.equal(result.stdout, '');
}

test('Python resolves standard calls and import aliases without executing a snippet or returning private identifiers', () => {
  check(String.raw`
sample = """
import json as NeverPublishAlias, re, asyncio, sqlite3
from requests import get as NeverPublishGet
from tenacity import retry, stop_after_attempt
from pathlib import Path
from collections import Counter
import unavailable_package_that_must_not_be_loaded
raise RuntimeError('this sample must stay inert')
@retry(stop=stop_after_attempt(3))
async def NeverPublishLogic(values):
    db = sqlite3.connect('NeverPublishPath')
    data = NeverPublishAlias.loads(Path('NeverPublishPath').read_text())
    ignored = 'NeverPublishGet() and fake_private_function()'
    # re.sub() and NeverPublishAlias.dumps()
    return await asyncio.gather(NeverPublishGet(url), re.search(pattern, data), Counter(values), sum(values))
"""
row = inspect("py", sample)
assert row["code_api_calls"] == row["code_api_distinct"] == 11
assert row["code_api_sample_calls"] == 11
assert row["code_api_conversion_top"] == "json.loads"
assert row["code_api_regex_top"] == "re.search"
assert row["code_api_request_top"] == "requests.get"
assert row["code_api_concurrency_top"] == "asyncio.gather"
assert row["code_api_structure_top"] == "collections.Counter"
assert row["code_api_iteration_top"] == "sum"
assert row["code_api_retry_calls"] == 2
assert row["code_api_database_top"] == "sqlite3.connect"
assert row["code_api_io_calls"] == 2
assert row["code_api_user_calls"] is None
assert "NeverPublish" not in json.dumps([row,FIELDS])
alias = inspect("python", "import json as j\nfrom json import loads as read\nj.loads(x)\nread(y)\nj.dumps(x)")
assert alias["code_api_conversion_top"] == "json.loads"
assert alias["code_api_conversion_calls"] == 3 and alias["code_api_distinct"] == 2
`);
});

test('untrusted receivers, private definitions and reassigned imports do not establish public Python identity', () => {
  check(String.raw`
for text in (
    "json.loads(x)\nrequests.get(x)\nprivate.open(x)",
    "import private_library as json\njson.loads(x)",
    "from .json import loads\nloads(x)",
    "import open\nopen(x)",
    "from private_library import open\nopen(x)",
    "import json\njson.loads = custom\njson.loads(x)",
    "import json as j\nj = private()\nj.loads(x)",
    "def open(x): return x\nopen(x)",
    "def f(len): return len(x)",
    "import re\ndef f(re): return re.search(x)",
    "def f():\n    import requests\nrequests.get(x)",
    "class Service:\n    import json\n    def f(self): return json.loads(x)",
    "from private_library import retry\n@retry()\ndef f(): pass",
    "class JSON:\n    def parse(self): pass\nJSON().parse()",
    "import json\ns = 'json.loads(x)'\n# json.loads(y)",
):
    row = inspect("python", text)
    assert row["code_api_calls"] == 0 and row["code_api_conversion_top"] is None
row = inspect("py", "import json\njson.loads(x)\ndef g(json): return json.loads(x)")
assert row["code_api_calls"] == 1
assert inspect("py", "from local_tools import *\nopen(x)")["code_api_calls"] is None
`);
});

test('JS and TS global calls survive comments while strings, regexes, local bindings and member names stay out', () => {
  check(String.raw`
for lang in ("js","typescript"):
    row = inspect(lang, """
const text = 'JSON.stringify(x); JSON.stringify(y)';
const pattern = /Promise.all(value)/;
/* JSON.stringify(x) */ const data = JSON /* note */ .parse(text);
const values = await Promise.all([fetch(url), fetch(other)]);
const seen = new Set(values);
// fetch(more)
custom.JSON.parse(false); other?.fetch();
""")
    assert row["code_api_conversion_top"] == "JSON.parse"
    assert row["code_api_concurrency_top"] == "Promise.all"
    assert row["code_api_structure_top"] == "Set"
    assert row["code_api_request_calls"] == 2
    assert row["code_api_calls"] == 5 and row["code_api_distinct"] == 4
    assert row["code_api_database_calls"] is None and row["code_api_retry_calls"] is None
for text in (
    "const JSON = obj; JSON.parse(data);",
    "import {Promise} from 'private'; Promise.all(xs);",
    "function fetch(value) { return value; } fetch(1);",
    "const f = (JSON) => JSON.parse(x);",
    "function f(Promise) {return Promise.all(x)}",
    "const privateObject = { fetch() {} }; privateObject.fetch();",
    "JSON.parse = other; JSON.parse(data);",
    "globalThis.fetch = other; fetch(url);",
    "thing.Promise.all(x); thing?.JSON.parse(v); thing.fetch(y);",
    "const example = " + chr(96) + "JSON.parse(raw) fetch(secret)" + chr(96) + ";",
):
    assert inspect("js", text)["code_api_calls"] == 0
assert inspect("ts", "interface Client { fetch(): string }")["code_api_calls"] == 0
`);
});

test('only supported, parseable source fragments enter the counts and approved public names are bounded', () => {
  check(String.raw`
from modelcost_stats.patch_evidence import ConfirmedEdits
assert all(v is None for v in extract(None, {}).values())
for lang, text in (("py","def private("), ("js","/* broken"), ("cpp","fetch(x);"), ("py","a"*16385)):
    assert all(v is None for v in inspect(lang,text).values())
for label, unit, definition, use, domain in FIELDS.values():
    assert label and definition and use
    if domain:
        assert unit == "分档" and len(set(domain)) == len(domain) <= 24
        assert all(n.isascii() and n.replace(".", "").replace("_","").isalnum() for n in domain)
raw = {"messages":[{"role":"user","content":"~~~py\nimport json\njson.loads(x)\n~~~"},
                   {"role":"assistant","content":"~~~ts\nPromise.all([fetch(url)])\n~~~"},
                   {"role":"assistant","content":"~~~ts\nfetch(url)\n~~~", "_phase":"async"},
                   {"role":"user","content":"~~~py\nopen(x)\n~~~","_answer":True}],
       "code":[{"language":"py","text":"from re import search\nsearch(x,y)"}, {"language":"rust","text":"fetch(x)"}],
       "_edits":[{"language":"js","text":"fetch(url)"}]}
assert extract(raw, {})["code_api_edit_calls"] is None
raw["_edits"] = ConfirmedEdits(raw["_edits"])
row = extract(raw, {})
assert row["code_api_snippets"] == 4 and row["code_api_calls"] == 5
assert [row["code_api_"+source+"_calls"] for source in ("user","assistant","sample","edit")] == [1,2,1,1]
`);
});
