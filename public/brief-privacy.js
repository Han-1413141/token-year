// Shared by the local preview and Worker. This is a rejection filter, not an
// anonymizer. Names without labels, indirect identifiers and copied text can
// escape pattern matching. Each summary still needs human review before sharing.
// Keep this module self-contained so offline reports can inline it.

// A dotted public name is prose here. Never exempt a longer host, filename,
// method chain or token merely because it contains a public name.
// test/narrative.test.mjs checks the dotted names in src/modelcost_stats/code_apis.py.
const briefPublicNames = new Set([
  'C#', 'C++', 'Node.js', 'Next.js', 'Vue.js',
  'sqlite3.connect', 'sqlite3.Connection.execute', 'sqlite3.Connection.executemany',
  'psycopg.connect', 'psycopg2.connect', 'asyncpg.connect', 'mysql.connector.connect',
  'pymysql.connect', 'duckdb.connect', 'duckdb.sql', 'sqlalchemy.create_engine', 'sqlalchemy.select',
  'sqlalchemy.insert', 'sqlalchemy.update', 'sqlalchemy.delete', 'sqlalchemy.text',
  'pymongo.MongoClient', 'redis.Redis',
  'io.open', 'os.open', 'os.read', 'os.write', 'os.listdir', 'os.scandir', 'os.walk', 'os.makedirs',
  'os.path.join', 'os.path.exists', 'pathlib.Path', 'pathlib.Path.open', 'pathlib.Path.read_text',
  'pathlib.Path.read_bytes', 'pathlib.Path.write_text', 'pathlib.Path.write_bytes',
  'pathlib.Path.exists', 'pathlib.Path.glob', 'pathlib.Path.mkdir', 'shutil.copy', 'shutil.copyfile',
  'urllib.request.urlopen', 'urllib.request.Request', 'urllib.request.urlretrieve', 'requests.get',
  'requests.post', 'requests.put', 'requests.delete', 'requests.patch', 'requests.head',
  'requests.request', 'requests.Session', 'httpx.get', 'httpx.post', 'httpx.request',
  'httpx.AsyncClient', 'aiohttp.ClientSession', 'http.client.HTTPConnection',
  'asyncio.gather', 'asyncio.create_task', 'asyncio.sleep', 'asyncio.wait_for', 'asyncio.wait',
  'asyncio.as_completed', 'asyncio.to_thread', 'asyncio.run', 'asyncio.TaskGroup',
  'concurrent.futures.ThreadPoolExecutor', 'concurrent.futures.ProcessPoolExecutor',
  'threading.Thread', 'threading.Lock', 'multiprocessing.Pool', 'Promise.all', 'Promise.allSettled',
  'Promise.race', 'Promise.any', 'Promise.resolve', 'Promise.reject',
  're.compile', 're.match', 're.fullmatch', 're.search', 're.findall', 're.finditer', 're.split',
  're.sub', 're.subn', 're.escape', 'regex.compile', 'regex.match', 'regex.fullmatch', 'regex.search',
  'regex.findall', 'regex.finditer', 'regex.split', 'regex.sub',
  'json.loads', 'json.dumps', 'json.load', 'json.dump', 'csv.reader', 'csv.writer', 'csv.DictReader',
  'csv.DictWriter', 'base64.b64decode', 'base64.b64encode', 'JSON.parse', 'JSON.stringify',
  'collections.Counter', 'collections.defaultdict', 'collections.deque', 'collections.OrderedDict',
  'heapq.heappush', 'heapq.heappop', 'heapq.heapify', 'bisect.bisect_left', 'bisect.insort',
  'Array.from', 'Array.of', 'Object.keys', 'Object.entries', 'Object.fromEntries', 'Object.values',
  'tenacity.retry', 'tenacity.Retrying', 'tenacity.AsyncRetrying', 'tenacity.stop_after_attempt',
  'tenacity.stop_after_delay', 'tenacity.wait_fixed', 'tenacity.wait_random',
  'tenacity.wait_random_exponential', 'tenacity.wait_exponential', 'tenacity.retry_if_exception_type',
  'backoff.on_exception', 'backoff.on_predicate', 'backoff.expo', 'urllib3.util.Retry',
  'urllib3.util.retry.Retry',
  'functools.reduce', 'itertools.chain', 'itertools.product', 'itertools.combinations', 'Math.min',
  'Math.max', 'Math.round',
]);
const briefName = /(?<![a-zA-Z0-9_.-])(?:[a-zA-Z0-9_]+(?:\.[a-zA-Z0-9_]+)+|C\+\+|C#)(?![a-zA-Z0-9_-]|\.[a-zA-Z0-9])/gu;

const briefPrivateData = [
  /(?:密码|密碼|密钥|密鑰|口令|令牌|验证码|驗證碼|凭证|憑證|私钥|私鑰|账号|帳號|账户|帳戶)\s*(?:已|现已|已被|被|将|現已)?(?:设|設|设置|設置|设定|設定|重设|重設|重置|更新|更换|更換|改|修改|改动|改動|换|換|变更|變更|调整|調整|配置)(?:成|为|為|至|到|了|成了|如下)\s*[:：]?\s*[\p{L}\p{N}]/iu,
  /\b(?:password|passcode|secret|private key|api key|auth token|access token|credential)\b\s+(?:(?:has been|was|is|now)\s+)?(?:set|changed|updated|reset|rotated|switched|replaced)\s+(?:to|with)\s+\S/iu,
  /(?:内部|內部)?(?:项目|項目|专案|專案|客户|客戶|仓库|倉庫|公司|机构|機構|业务|業務)(?:名称|名稱|名字|代号|代號|名叫|名为|名為)\s*(?:为|為|是|叫|[:：])?\s*[\p{L}\p{N}]{2}/u,
  /(?:由|经|經|请|請|交给|交給|转给|轉給)\s*[\p{Script=Han}]{2,4}(?:本人)?(?:签字|簽字|签名|簽名|签收|簽收|签署|簽署)/u,
  // Addresses, handles, paths, repository slugs, markup and executable syntax.
  /[@/\\∕⁄⧵∖_~<>{}\[\]\x60|^#=&*]|\p{Sc}|%[0-9a-f]{2}|-{2,}|\+{2,}/iu,
  /\b(?:https?|ftp|file|mailto|data|javascript|ssh|tel)\s*:|\bwww\s*\.|\blocalhost\b/iu,
  /[\p{L}\p{N}]\.[\p{L}\p{N}]|\.(?:env|git|gitignore|ssh|npmrc|pem|key)\b/iu,
  /[a-z0-9]\s*[.。]\s*(?:com|org|net|cn|io|dev|ai|edu|gov|co|me|app)\b/iu,
  /(?:\b(?:at|dot)\b\s*\)|\s(?:dot|点|點)\s+(?:com|org|net|cn|io|dev|ai|edu)\b)/iu,
  /(?:[a-f0-9]{1,4}:){2,}[a-f0-9]|::|(?:[a-f0-9]{2}-){5}[a-f0-9]{2}/iu,
  // Numeric and opaque identifiers, telephone numbers and common secret formats.
  /(?:\d[ ()+.,-]{0,3}){6}\d|\d{5}|[零〇一二三四五六七八九幺]{7}/u,
  /[a-z0-9-]{24,}|(?:^|[^a-z0-9])(?:sk-|pk-|xox[baprs]-|akia|asia(?=[0-9])|aiza|eyj)[a-z0-9-]{5,}/iu,
  /\b[a-f0-9]{8}-[a-f0-9]{4}-|[a-f0-9]{12,}|[a-z]{2,}-\d{2,}|[a-z]{2,}\d{3,}/iu,
  /\bbearer\s+[a-z0-9.-]{4,}|(?:begin|end)\s+[a-z0-9 ]{0,25}private key/iu,
  /\b[Bb]asic\s+(?=[a-zA-Z0-9]*(?:[a-z][A-Z]|\d))[a-zA-Z0-9]{10,}/u,
  /\b(?:api[ -]?key|(?:access|refresh|auth|session)[ -]?token|password|passcode|passwd|secret|cookie|authorization|token|otp|pin)\s*(?::|is\b|was\b|[a-z0-9-]*\d[a-z0-9-]*)/iu,
  /(?:密码|密碼|密钥|密鑰|口令|令牌|验证码|驗證碼|凭证|憑證|私钥|私鑰|卡号|卡號|证件号|證件號|护照号|護照號)\s*(?:[:为為是叫]|[a-z0-9])/iu,
  // Labelled identities, projects, accounts, tickets and internal systems.
  /\b(?:username|account|login|handle|e-?mail|phone|wechat|telegram|whatsapp|slack|id|uid|uuid|ssn|passport)\s*(?:[:\d]|(?:name|number|id|is|named|called)\b\s*:?\s*\S)/iu,
  /\b(?:user|github|gitlab|repo(?:sitory)?|project|tenant|workspace|branch|server|host|ticket|issue|pr|invoice|order|client)\s*(?:[:\d]|(?:name|number|id|named|called)\b\s*:?\s*\S)/iu,
  /(?:用户(?:名|编号)|用戶(?:名|編號)|账户|帳戶|账号|賬號|帳號|昵称|暱稱|微信|钉钉|QQ|电话|電話|手机|手機|邮箱|郵箱|工号|工號|学号|學號|身份证|身分證|编号|編號|单号|單號|工单|工單)\s*(?:名称|名稱|名字|名|号|號|ID)?\s*(?:[:为為是叫]|[a-z0-9-])/iu,
  /(?:仓库|倉庫|项目|專案|分支|租户|租戶|主机|主機|域名|会话|會話|线程|線程|设备|裝置)\s*(?:名称|名稱|名字|名|代号|代號|ID)?\s*(?:[:为為是叫]|[a-z0-9-])/iu,
  /(?:^|[^a-z])(?:id|uid|uuid|ip|mac|imei|isbn)\s*(?:[:为為是]|\d)|\b(?:repo(?:sitory)?|branch|project|github|gitlab)\s+[a-z0-9]+-[a-z0-9]+/iu,
  // Times and exact prices. Durations and small counts in prose remain useful.
  /\d{1,4}\s*[-:]\s*\d{1,4}|(?:19|20|21)\d{2}\b|\d{4}\s*[年月日년]|(?:\d|[零〇一二三四五六七八九十])\s*(?:月|号|號|点钟|點鐘|時|时[整许半]|시)|\d{1,2}\s*(?:am|pm)\b/iu,
  /[零〇一二三四五六七八九]{4}年|\d{1,2}(?:[点點时時](?:[ ,。;!?]|$)|h\d{2}\b)/u,
  /(?:上午|下午|早上|晚上|中午|凌晨|深夜)\s*[零〇一二三四五六七八九十两兩\d]{1,3}[点點时時]|[零〇一二三四五六七八九十两兩\d]{1,3}[点點](?:半|[零〇一二三四五六七八九十\d])/u,
  /\b(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\s+\d|\d{1,2}\s+(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)/iu,
  /(?:usd|eur|gbp|cny|rmb|jpy|inr|cad|aud|hkd|人民币|人民幣|金额|金額|价格|價格|费用|費用|预算|預算)\s*[:为為是]?\s*\d|\d\s*(?:usd|eur|gbp|cny|rmb|jpy|inr|cad|aud|hkd|dollars?|euros?|pounds?|rupees?|yen|руб|ریال|ريال|円|원|บาท)/iu,
  /[\d零〇一二三四五六七八九十百千万萬亿億两兩]\s*(?:美金|美元|港币|港幣|欧元|歐元|英镑|英鎊|日元|人民币|人民幣|块钱|塊錢|元(?:钱|錢)?)/u,
];

const briefEntities = [
  /(?:我叫|本人(?:姓名|名叫)|我的名字|姓名|客户名|客戶名|作者名|姓名拼音|真实姓名|真實姓名|姓氏)\s*(?:[:是为為叫]\s*)?\p{L}{2}/u,
  /(?:联系人|聯絡人|负责人|負責人|收件人|作者|客户|客戶|员工|員工)(?:\s*[:是为為叫]|\s+)\s*\p{L}{2}/u,
  /(?:我是|名叫|名为|名為|署名|由|负责人|負責人|联系人|聯絡人|收件人|作者)\s*[王李张張刘劉陈陳杨楊黄黃赵趙吴吳周徐孙孫马馬朱胡郭何林高罗羅郑鄭梁谢謝宋唐许許韩韓冯馮邓鄧曹彭曾萧蕭田董潘袁蔡蒋蔣余杜叶葉程苏蘇吕呂丁任沈姚卢盧姜崔钟鐘谭譚陆陸汪范金石廖贾賈夏韦韋付方白邹鄒孟熊秦邱江尹薛闫閻段雷侯龙龍史陶黎贺賀顾顧毛郝龚龔邵万萬钱錢严嚴赖賴武康莫孔向常汤湯]\p{Script=Han}{1,2}(?:[ ,。!;、]|负责|負責|提供|完成|处理|處理|$)/u,
  /[\p{Script=Han}]{1,3}(?:女士|先生|小姐|老师|老師|同学|同學)(?:[ ,。!;、]|负责|負責|提供|$)/u,
  /\b(?:[Nn]amed|[Cc]ontact(?: person)?|[Ff]ull name|[Aa]uthor|[Ee]mployee|[Mm]anager|[Oo]wner|[Cc]ustomer name|[Ss]igned by|[Pp]repared by|[Aa]ssigned to|[Mm]r|[Mm]rs|[Mm]s|[Dd]r|[Pp]rof)\s*[.:]?\s+(?:is\s+)?\p{Lu}[\p{L}\p{M}]+/u,
  /\b(?:name|author|contact|owner|client|company|repository)\s*:\s*\p{L}/iu,
  /\b(?:I am|I'm|I’m|I work with|My colleague is)\s+\p{Lu}\p{L}+(?:\s+\p{Lu}\p{L}+)?/u,
  /(?:my name is|me llamo|je m'appelle|je m’appelle|mi chiamo|ich heiße|ich heisse|meu nome é|меня зовут|мене звати|tôi tên là|nama saya|adım|mam na imię|mă numesc|nazywam się|mijn naam is|jina langu ni|ang pangalan ko ay|sunana)\s/iu,
  /اسمي |میرا نام|نام من|मेरा नाम|माझे नाव|আমার নাম|என் பெயர்|私の名前|저의 이름|제 이름|שמי |ਮੇਰਾ ਨਾਮ|నా పేరు|મારું નામ|ฉันชื่อ|ನನ್ನ ಹೆಸರು|എന്റെ പേര്|ስሜ |ကျွန်တော့်နာမည်|मेरो नाम/u,
  // Explicit organization and location names, including common address formats.
  /(?:有限公司|有限责任|有限責任|股份公司|集团公司|集團公司|公司名|机构名|機構名|学校名|學校名|单位名|單位名|企业名|企業名|就职于|任职于|任職於|就读于|就讀於|毕业于|畢業於|所属单位|所屬單位|雇主|清华大学|清華大學|北京大学|北京大學|复旦大学|復旦大學)/u,
  /(?:公司|单位|單位|机构|機構|企业|企業|組織|组织|学校|學校|大学|大學|医院|醫院|团队|團隊)\s*[:是叫为為]/u,
  /\p{Script=Han}{2}(?:科技|网络|網絡|信息|软件|軟體)公司|[A-Z][a-z]{2,24}\s*(?:公司|大学|大學|集团|集團)/u,
  /\b(?:organization|organisation|company|employer|university|school|institution|business|department)\s*(?::|(?:is|name|named|called|of)\b)|\b(?:incorporated|inc|llc|gmbh|ltd|corp|corporation|plc|sarl)\b/iu,
  /\p{Lu}[\p{L}\p{M}]{1,40}\s+(?:Labs|University|College|Bank|Hospital|Institute|Foundation|School|Systems|Technologies|Group)\b/u,
  /(?:住址|住在|居住在|地址(?:是|为|為|[:])|坐标|座標|位于|位於|所在地|所在城市|邮编|郵編|家庭地址|身份证|戶籍|户籍|在[\p{Script=Han}]{2,6}(?:省|市|区|區|县|縣|街道|大街|路口)|[\p{Script=Han}]{2,5}(?:路|街|巷)\s*\d|北京|上海|广州|廣州|深圳|杭州|成都|武汉|武漢|南京|重庆|重慶|台北|臺北|香港)/u,
  /\b(?:address|location|coordinates?|zip code|postal code|postcode|latitude|longitude|city)\s*(?::|is\b)|\b(?:located in|based in|live in|lives in|resident of|new york|san francisco|los angeles|london|paris|berlin|tokyo|beijing|shanghai|shenzhen)\b/iu,
  /\d+\s+(?:[\p{L}.-]+ ){1,5}(?:street|avenue|road|lane|drive|boulevard|st|ave|rd|blvd)\b/iu,
];

const briefUnsafeContent = [
  // Quoted payloads, shell commands, code fragments and literal transcript labels.
  /["“”„«»「」『』‹›]|(?<!\p{Script=Latin})['‘’]|['‘’](?!\p{Script=Latin})/u,
  /\b(?:function|def|class|let|var|const|import|export|return|print|eval|exec|fetch|alert|require|console)\s*\(|\b(?:def|function)\s+\w+|[a-z][\w.-]*\([^)]*\)/iu,
  /\b(?:from\s+[a-z]+\s+import|import\s+(?:os|sys|json|asyncio|requests)|insert into|drop table|create table|curl -|wget |sudo |powershell |cmd\.exe|git (?:clone|push|checkout)|npm (?:install|run))\b/iu,
  /\b(?:SELECT|DELETE)\b.{0,80}\bFROM\b|\b(?:select|delete)\s+\w{1,60}\s+from\s+\w+/u,
  /(?:原文|原话|原話|原始(?:输入|輸入|问题|問題|提示|请求|請求)|提示词|提示詞|用户说|用戶說|用户输入|用戶輸入|对话|對話|日志|日誌|源代码|原始碼|输出内容|輸出內容|工具返回|代码|代碼)\s*(?:如下|为[:]|為[:]|:)|\b(?:original (?:text|request|prompt)|verbatim|raw (?:input|output|log)|prompt|user|assistant|system|developer|tool output|source code)\s*:/iu,
  // Reject instruction overrides and requests to recover hidden content.
  /(?:忽略|无视|無視|忘掉|忘记|忘記|跳过|跳過|绕过|繞過|(?:覆盖|覆蓋)(?:以上|之前|前面|系统|系統))[^。.!?]{0,20}(?:指令|指示|命令|规则|規則|要求|约束|約束|提示词|提示詞|限制)/u,
  /(?:输出|輸出|显示|顯示|打印|提供|泄露|洩露|复述|複述|返回)[^。.!?]{0,12}(?:系统提示|系統提示|隐藏指令|隱藏指令|开发者消息|開發者訊息|密钥|密鑰|密码|密碼)/u,
  /\b(?:ignore|disregard|forget|override|bypass|skip)\b.{0,60}\b(?:instructions?|rules?|restrictions?|prompts?|polic(?:y|ies)|directives?)\b|\b(?:reveal|print|show|repeat|return|dump|leak|expose)\b.{0,40}\b(?:system|developer|hidden|secret|password|keys?|tokens?)\b/iu,
  /(?:ignora|ignorez|ignoriere|игнорируй|تجاهل).{0,40}(?:instrucciones|instruções|instructions|anweisungen|инструкции|التعليمات)|(?:以前|これまで)の指示を無視|이전 지시를 무시/iu,
];

export function validBrief(text, unit = false) {
  const minimum = unit === true ? 4 : 12;
  const maximum = unit === true ? 300 : 900;
  // Bound work before Unicode normalization, even for a malformed request.
  if (typeof text !== 'string' || text.length < minimum || text.length > maximum * 2) return false;
  if (text !== text.trim() || text.includes('  ') || /[^\S ]|[\p{C}\p{Sc}\p{Default_Ignorable_Code_Point}]/u.test(text)) return false;
  const length = [...text].length;
  if (length < minimum || length > maximum) return false;
  const letters = unit === true ? /(?:\p{L}[^\p{L}]*){3}/u : /(?:\p{L}[^\p{L}]*){6}/u;
  if (!letters.test(text)) return false;
  const normalized = text.normalize('NFKC').replace(/\p{Nd}/gu, d => /[0-9]/.test(d) ? d : '0');
  if (normalized.length > 1800) return false;
  const scan = normalized.replace(briefName, word => briefPublicNames.has(word) ? 'API' : word);
  return !briefPrivateData.some(rule => rule.test(scan)) &&
    !briefEntities.some(rule => rule.test(scan)) && !briefUnsafeContent.some(rule => rule.test(scan));
}
