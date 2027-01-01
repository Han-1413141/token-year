"""首问中要求的工作、操作目标和主题。只输出闭集类别、布尔值与类别数。"""
from __future__ import annotations

import re
import unicodedata

from .features import _FIRST_CHARS, _MAX_MESSAGES, _positive_segments, _read
from .intent import _CODE_LINE
from .redaction import instruction_text

# ModelCost shared/task-labels.ts labels.kind 的顺序。other_work 只接受明确声明。
_KINDS = {
    "feature": "功能开发", "bugfix": "问题修复", "refactor": "代码重构",
    "test": "测试编写", "docs": "技术文档", "tooling": "工具配置",
    "writing_draft": "文章起草", "writing_edit": "文字编辑", "translation": "翻译与本地化",
    "research_search": "资料检索", "research_synthesis": "研究综合", "fact_check": "事实与来源核对",
    "data_cleaning": "数据清理", "data_analysis": "数据分析", "data_visualization": "数据可视化",
    "visual_design": "视觉设计", "media_editing": "音视频编辑", "product_design": "产品与交互设计",
    "office_document": "办公文档", "office_workflow": "办公流程", "content_operation": "内容运营",
    "support_case": "支持与事务处理", "project_planning": "项目与活动规划",
    "learning_material": "教学材料", "learning_support": "学习辅导", "other_work": "其他工作",
}
TASK_KINDS = tuple(_KINDS)
_PREFIX = "只看首问可读肯定语段，排除载荷、引语、示例和明确否定。"
FIELDS = {
    "task_kind_declared": ("记录方声明的任务类型", "分档", "直接保留 taskKind 对应的 ModelCost 原始类型，允许来自事后结算。",
                           "核对同类根目标，不能将事后声明用于事前模型选择。", TASK_KINDS),
    "task_kind_text": ("首问识别的工作类型", "分档", _PREFIX + "只命中一类时保留该类，多类为 mixed，无匹配则留空。",
                       "区分单类与复合工作，具体组成另列。", TASK_KINDS[:-1] + ("mixed",)),
    "task_kind_count": ("首问工作类型数", "次", _PREFIX + "计算命中的不同工作类型数，同类重复出现只计一次。",
                        "描述任务包含几类工作，不能当作交付件数。", None),
    "task_topic_count": ("首问涉及主题数", "次", _PREFIX + "计算独立主题的命中种数，每类至多一次。",
                         "区分单一主题和跨主题要求，不能作为难度分。", None),
}
_rules = {"kind": {}, "goal": {}, "topic": {}}


def _add(group, key, title, rule, east, west):
    # 英文及拉丁语系按词匹配，允许 API、SQL 等直接紧邻汉字。
    prefix, use = {
        "kind": ("工作类型", "可同时要求多类工作。不能据此判断完成或验收。"),
        "goal": ("操作目标", "只记录请求的操作，不能视作已经执行或获得授权。"),
        "topic": ("涉及主题", "可以涉及该主题但未要求改动相关系统。"),
    }[group]
    name = "task_" + group + "_" + key
    FIELDS[name] = (prefix + "·" + title, "布尔", _PREFIX + rule + "。", use, None)
    _rules[group][name] = re.compile(rf"(?:{east})|(?<![a-z0-9_À-ɏ])(?:{west})(?![a-z0-9_À-ɏ])")


def _kind(key, rule, east, west):
    _add("kind", key, _KINDS[key], rule, east, west)


_kind("feature", "开发软件或实现具体功能、接口、组件",
      r"(?:开发|实现|新增|添加|增加|新建|搭建|写|做|(?<!安装)(?<!配置)(?<!升级)构建|创建).{0,18}(?:功能|应用|插件|程序|脚本|组件|网站|页面|按钮|接口|模块|服务|工具|客户端|小程序|导出|登录|搜索|筛选|api)(?![ \t]{0,4}(?:说明|文档|指南))|"
      r"功能开发|機能.{0,5}(?:追加|実装)|(?:アプリ|機能)を開発|기능.{0,5}(?:구현|추가)",
      r"(?:implement|build|develop|create|add|write) (?![^\n]{0,26}(?:docs?|documentation|manual|guide|report|article|essay|post)\b).{0,36}(?:features?|support for|apps?|websites?|applications?|plugins?|components?|(?<!video )(?<!movie )scripts?|functions?|endpoints?|apis?|modules?|services?|buttons?|filters?|login|pagination|search|export|dashboard)|"
      r"(?:añade|agrega|implementa|ajoute[rz]?|implemente|crie) .{0,18}(?:funci[oó]n|funcionalidad|fonctionnalité|funcionalidade)")
_kind("bugfix", "修复故障、崩溃、软件缺陷或错误行为",
      r"修复(?!照片|圖片|图片|文章|文案|错字|语法|排版)|修好|修補|修復|(?:修正|解决|改掉).{0,16}(?:bug|缺陷|崩溃|错误|报错|闪退|故障|异常|失效)|"
      r"(?:不具合|バグ|エラー).{0,8}修正|(?:버그|오류).{0,8}수정",
      r"(?:fix|repair|resolve|(?<!the )(?<!a )patch|corrige[rz]?|corrija|arregla|behebe) .{0,36}(?:bugs?|issues?|defects?|regressions?|crash(?:es)?|errors?|failures?|broken|leak|hang|race condition|login|timeout|code|frontend|backend|api|service|database|fallo|problema|erro|problème|erreur|fehler)|bugfix")
_kind("refactor", "重构、拆分代码结构或抽取公共逻辑",
      r"重构|重構|拆分.{0,12}(?:模块|组件|函数)|抽取.{0,8}(?:公共|共享)逻辑|リファクタリング|리팩터링",
      r"refactor(?:ing)?|restructure (?:the )?(?:code|module|class)|extract (?:a |the )?(?:method|function)|refactoriza[rd]?|refactorise[rz]?|refatore|refaktorier(?:e|en)")
_kind("test", "编写、补齐或更新测试用例",
      r"(?:编写|写|补充?|增加|添加|新增|更新|完善|生成|创建|设计).{0,12}(?:测试(?!报告|说明|文档|计划|指南|数据)(?:用例|代码|套件)?|单测|用例)|"
      r"テスト.{0,8}(?:追加|作成)|테스트.{0,8}(?:작성|추가)",
      r"(?:add|write|create|generate|update|extend|implement|cover .{0,12}with) .{0,22}(?:tests?|test cases?|test suites?)|"
      r"(?:añade|escribe|agrega|ajoute[rz]?|écri(?:s|vez)|schreib[e]?|adicione|escreva) .{0,20}(?:pruebas|tests|testes)")
_kind("docs", "撰写或维护说明文档、README、接口文档或使用指南",
      r"(?:更新|编写|写|生成|补充?|修改|整理|完善|创建).{0,20}(?:技术文档|接口文档|开发文档|文档|使用说明|使用指南|readme|变更日志)|ドキュメント.{0,8}(?:更新|作成)",
      r"(?:document (?:the |this |our )?(?:api|code|module|function|class|changes)|(?:write|create|update|generate|revise|maintain) .{0,22}(?:docs|documentation|readme|changelog|user guide|manual)|"
      r"(?:actualiza|rédige[rz]?|mets à jour|atualize) .{0,16}(?:documentación|documentation|documentação|readme))")
_kind("tooling", "安装配置开发工具、依赖、构建环境或持续集成",
      r"(?:安装|配置|设置|搭建|升级|更新|接入).{0,18}(?:环境|工具|构建|依赖|插件|开发包|流水线|编译器|sdk|cli|ci|docker)|環境構築|環境を設定",
      r"(?:install|configure|set up|upgrade|update|pin) .{0,25}(?:dependencies|dependency|package|tooling|toolchain|environment|plugin|sdk|cli|ci|compiler|build|docker|pipeline)")
_kind("writing_draft", "起草报告、文章、邮件或创作文稿",
      r"(?:起草|撰写)(?![ \t]{0,4}(?:文档|技术文档|接口文档))|(?:写|创作|拟|生成|草拟|制作).{0,16}(?:文章|报告|(?<!演示)文稿|总结|论文|小说|故事|信件|邮件|文案|提纲|讲稿|博客|通知|方案|剧本|策划书|计划书)|"
      r"(?:記事|報告書|メール|小説).{0,8}(?:書いて|作成)|보고서.{0,8}작성",
      r"(?:draft|write|compose|prepare|create|redacta|escribe|rédige[rz]?|schreibe?|escreva) .{0,30}(?:email|letter|article|essay|report|proposal|post|paper|story|novel|manuscript|video script|screenplay|speech|memo|outline|summary|blog|informe|artículo|rapport|texte|bericht|artigo|relatório)")
_kind("writing_edit", "润色、改写、校对或缩编既有文字",
      r"润色|潤色|校对|校訂|改写|改寫|修订.{0,8}(?:文章|文字|段落|文稿|论文)|文字编辑|修正错字|改错别字|添削|校正して|문장.{0,6}다듬",
      r"proofread|rephrase|copy[ -]?edit|(?:rewrite|edit|polish|shorten|revise|improve) .{0,28}(?:text|copy|article|email|essay|letter|paragraph|draft|paper|writing|report|sentence|prose)|reescribe|reformule[rz]?|corrigir o texto")
_kind("translation", "翻译文本、指定互译或本地化",
      r"翻译|翻譯|译成|译为|翻成|中译英|英译中|互译|本地化|翻訳|訳して|번역",
      r"translate|locali[sz]e|traduce|traducir|tradui(?:s|sez|re)|traduza|übersetz(?:e|en)|traduci|переведи")
_kind("research_search", "搜索资料、检索论文或查阅来源",
      r"检索|搜集资料|调研|(?:搜索|搜集|查找|寻找|查阅|查一下|找).{0,18}(?:资料|来源|论文|文献|信息|报道|新闻|参考|案例|研究)|"
      r"(?:論文|文献|資料).{0,6}(?:検索|調べ)|논문.{0,6}검색",
      r"(?:find|retrieve|search|look up|gather|locate|busca|cherche[rz]?|recherche[rz]?|procure) .{0,25}(?:papers?|studies|sources?|references?|literature|articles?|the web|websites?|news|publications?|fuentes|artículos|artigos)|literature search")
_kind("research_synthesis", "综合文献、撰写综述或分析研究证据",
      r"文献综述|系统综述|研究综述|研究现状|综述.{0,8}(?:研究|文献)|(?:汇总|归纳|综合|对比|总结|梳理).{0,18}(?:论文|文献|研究结果|研究证据)|文献レビュー",
      r"literature review|systematic review|meta[ -]analysis|(?:synthesi[sz]e|summari[sz]e|compare|review) .{0,24}(?:literature|papers|studies|research|evidence)|revisión bibliográfica|revue de littérature")
_kind("fact_check", "核实引文、数字出处或事实主张",
      r"事实核查|查证|(?:核实|核对|核查|查验|验证|检查).{0,16}(?:来源|事实|引用|引文|数据出处|说法|真假|真实性|参考文献)|ファクトチェック",
      r"fact[ -]?check|(?:check|verify|validate|confirm|cross[ -]?check) .{0,20}(?:claims?|facts?|citations?|sources?|references?|accuracy|quotes?)|verifica .{0,12}(?:fuentes|hechos)|vérifie[rz]? .{0,12}(?:sources|faits)")
_kind("data_cleaning", "清洗、去重或处理数据异常和缺失值",
      r"清洗|清理数据|数据清理|去重|(?:填补|处理|修复|删除|剔除).{0,12}(?:缺失值|空值|异常值|重复行|脏数据)|データ.{0,5}クリーニング|重複.{0,6}削除",
      r"deduplicat(?:e|ion)|(?:clean|cleanse|normalize|preprocess|limpia|nettoie[rz]?|limpe) .{0,18}(?:data|dataset|csv|spreadsheet|records|datos|données|dados)|(?:drop|remove|impute|handle) .{0,16}(?:duplicates|outliers|missing values|nulls)")
_kind("data_analysis", "对数据做统计、指标计算或实证分析",
      r"数据分析|统计分析|回归分析|相关性分析|描述统计|(?:分析|统计|计算).{0,15}(?:数据|表格|样本|销量|趋势|指标|均值|平均值|中位数|方差|分布|占比|报表|csv)|データ.{0,6}分析|데이터.{0,6}분석",
      r"data analysis|regression analysis|(?:analy[sz]e|compare|analiza|analyse[rz]?|analise|analysiere) .{0,25}(?:data|datasets?|tables?|sales|csv|trends?|metrics?|datos|données|dados|daten)|(?:calculate|compute) .{0,20}(?:mean|average|median|variance|distribution)")
_kind("data_visualization", "根据数据绘图、制作图表或仪表盘",
      r"数据可视化|可视化.{0,12}数据|绘图|(?:画|绘制|生成|制作|做|创建).{0,12}(?:图表|折线图|柱状图|散点图|热力图|饼图|仪表盘|数据看板)|グラフ.{0,6}作成",
      r"plot|visuali[sz]e|(?:create|draw|make|build|generate|crea|genera|crée[rz]?|crie) .{0,18}(?:charts?|graphs?|plots?|dashboard|histogram|gráfico|gráfica|graphique)")
_kind("visual_design", "制作海报、插画、图标或视觉素材",
      r"(?:设计|绘制|制作|画|生成|创作).{0,12}(?:海报|插画|标志|图片|图标|配图|封面|logo|展板)|海报设计|插画设计|ポスター.{0,6}作成",
      r"(?:design|make|create|draw|generate|diseña|crée[rz]?) .{0,20}(?:poster|icon|logo|illustration|image|cover|banner|artwork|cartel|affiche)")
_kind("media_editing", "剪辑、转码、配音或处理字幕",
      r"剪辑|转码|配音|(?:编辑|处理|裁剪|合并|剪|添加|加上|制作|生成|压缩).{0,12}(?:视频|音频|字幕|音轨|播客)|動画編集|영상.{0,6}편집",
      r"(?:edit|trim|cut|transcode|dub|merge|compress|subtitle|add|produce|create|edita|monte[rz]?) .{0,18}(?:videos?|audio|podcast|subtitles?|captions?|footage|clips?|vidéo)")
_kind("product_design", "设计交互、界面原型或用户流程",
      r"(?:设计|规划|绘制|优化|制作|改进).{0,14}(?:界面|交互|原型|用户流程|用户体验|线框图|ui|ux)|产品设计|交互设计|界面设计|画面設計",
      r"(?:design|redesign|prototype|create|improve) .{0,20}(?:interface|user experience|user flow|ux|ui|wireframe|mockup|prototype|interaction)")
_kind("office_document", "制作或排版演示文稿、表格和办公文件",
      r"(?:制作|排版|编辑|生成|整理|导出|做|写|转换|修改|美化|创建).{0,16}(?:幻灯片|演示文稿|表格|工作簿|工作表|办公文档|ppt|word|excel|pdf)|スライド.{0,8}作成",
      r"(?:create|make|format|edit|design|prepare|generate|convert|crea|prépare[rz]?) .{0,24}(?:presentation|slides?|slide deck|spreadsheet|workbook|powerpoint|excel|word document|pdf|presentación|présentation)")
_kind("office_workflow", "批量整理文件、邮件、日程或表单流程",
      r"(?:整理|归档|分类|重命名|批量处理|移动|同步|填写|安排|发送|处理|导入).{0,15}(?:文件|附件|表单|日程|邮件|会议|发票|目录)|自动化办公|审批流程",
      r"(?:organi[sz]e|archive|rename|sort|move|schedule|send|fill out|process) .{0,20}(?:files?|folders?|emails?|invoices?|meetings?|appointments?|forms?)")
_kind("content_operation", "内容选题、社交平台排期或运营发布",
      r"内容运营|社媒运营|公众号运营|(?:策划|撰写|发布|编排|安排|制作).{0,12}(?:推文|社媒|公众号|短视频|发帖|社交媒体|内容日历|营销文案)",
      r"social media (?:plan|schedule|campaign|posts?)|content calendar|(?:publish|schedule|draft|write) .{0,16}(?:tweets?|social posts?|newsletter|marketing copy)")
_kind("support_case", "处理服务请求、客户问题、工单或售后事务",
      r"(?:处理|回复|跟进|提交|起草|解决|申请).{0,12}(?:工单|投诉|客服|售后|退款|客户问题|申诉)|客户支持",
      r"(?:resolve|handle|reply to|answer|respond to|file|process) .{0,18}(?:support (?:case|ticket)|customer|complaint|refund|service request)")
_kind("project_planning", "制定工作计划、实施方案、里程碑或活动安排",
      r"项目规划|活动策划|(?:制定|规划|安排|设计|给出|列出|做|写).{0,12}(?:计划|日程|路线图|实施方案|任务分工|进度表|里程碑|行程|项目排期)|計画.{0,6}立て",
      r"(?:plan|organize) .{0,15}(?:event|project|workshop|trip)|(?:draft|create|make|design|propose|develop|prepare) .{0,18}(?:plan|schedule|roadmap|timeline|itinerary|milestones)")
_kind("learning_material", "编制教案、课程、练习或试题",
      r"(?:编写|设计|出|制作|准备|生成|写|编制).{0,12}(?:教案|教材|练习题|试题|习题|课件|试卷|课程大纲|培训材料)|出题|教材.{0,6}作成",
      r"(?:prepare|create|write|generate|design|draft) .{0,20}(?:lesson|quiz|practice questions|worksheet|exercises|course material|exam|syllabus)")
_kind("learning_support", "辅导、讲解题目或分步教学",
      r"辅导|教我|(?:讲解|解答|解释|分析|批改).{0,10}(?:这道题|题目|习题|作业|解题|知识点)|一步步.{0,8}(?:教|讲解)|解き方.{0,6}教えて",
      r"teach me|tutor me|walk me through|explain .{0,20}(?:exercise|homework|problem|step by step)|help me (?:learn|study|understand)")


def _goal(key, label, rule, east, west):
    _add("goal", key, label, rule, east, west)


_goal("debug", "调试与排障", "定位错误原因、排查异常或调试程序",
      r"调试|排查|诊断|(?:定位|调查).{0,12}(?:问题|报错|错误|故障|原因|失败)|查明.{0,12}原因|デバッグ|디버깅",
      r"debug|troubleshoot|diagnose|(?:find|identify|trace|investigate) .{0,18}(?:root cause|error|failure|bug)|depura|débogue[rz]?|diagnostica")
_goal("test_run", "运行测试与复测", "执行测试、复现问题、复测或跑基准",
      r"(?:执行|运行|跑|进行|开展|做).{0,10}(?:测试|单测|基准|验证)|复测|复现.{0,8}(?:问题|报错|故障)|テスト.{0,6}実行|테스트.{0,6}실행",
      r"(?:run|execute|repeat|ejecuta|exécute[rz]?) .{0,20}(?:tests?|test suite|benchmarks?|pruebas|testes)|tests? and run (?:them|it)|retest|reproduce the (?:bug|error)|benchmark the")
_goal("code_review", "审查代码", "审阅代码、补丁或合并请求",
      r"代码审查|代码评审|(?:审查|审核|审阅|评审|检查|复核).{0,12}(?:代码|差异|补丁|合并请求|拉取请求|pr)|コードレビュー",
      r"code review|(?:review|audit|inspect|revisa|revise) .{0,20}(?:code|patch|diff|pull request|merge request|pr|código)")
_goal("deploy", "部署与上线", "请求部署服务、上线或发布软件",
      r"部署(?!方案|说明|指南|文档|方式|流程|计划|步骤)|上线|发版|发布.{0,10}(?:版本|软件|应用|服务)|デプロイ|배포",
      r"deploy(?! (?:plan|guide|instructions))|roll out|ship (?:the |a )?(?:release|version)|release (?:this|the|a|version)|despliega|déploie[rz]?|implante")
_goal("optimize", "性能与资源优化", "提速、降低时延、能耗、费用或内存负担",
      r"提速|加速|(?:降低|减少|压缩|优化|提高|提升).{0,15}(?:性能|延迟|时延|耗时|开销|成本|内存|显存|占用|吞吐|效率|速度)|性能优化|高速化",
      r"speed up|(?:improve|optimi[sz]e|reduce|cut|lower) .{0,20}(?:speed|runtime|performance|latency|memory|throughput|costs?|overhead|usage)|optimise[rz]? les performances")
_goal("migrate", "迁移与兼容适配", "转移系统、升级接口或适配平台",
      r"迁移|移植|兼容适配|适配.{0,14}(?:平台|版本|系统|设备|浏览器|接口)|移行して",
      r"migrate|port .{0,24} to|make .{0,18}compatible|upgrade .{0,20} to|migra[rt]?|migre[rz]?")
_goal("train", "模型训练与微调", "启动训练、微调模型或调节训练参数",
      r"微调模型|(?:训练|微调|蒸馏|调优).{0,15}(?:模型|网络|参数|分类器|大模型|llm)|(?:模型|网络).{0,8}(?:训练|微调)|模型蒸馏|モデル.{0,8}学習",
      r"(?:train|fine[ -]?tune|distill|retrain|entrena) .{0,26}(?:model|network|classifier|llm|modelo)|fine[ -]?tuning")


def _topic(key, label, east, west):
    _add("topic", key, label, "提及" + label + "相关术语", east, west)


_topic("data_processing", "数据处理", r"数据(?!库)|去重|缺失值|异常值|透视表|データ(?!ベース)|데이터(?!베이스)",
       r"data|datasets?|dataframes?|csv|etl|outliers|deduplicate|(?<!base de )datos|(?<!base de )données|daten|(?<!banco de )dados")
_topic("frontend", "前端与界面", r"前端|网页|界面|页面|按钮|交互|样式|布局|响应式|フロントエンド|画面|프론트엔드",
       r"front[ -]?end|user interface|ui|ux|css|html|react|vue|svelte|web page|web app|layout|button|interfaz|oberfläche")
_topic("backend", "后端与接口", r"后端|后台服务|服务端|接口|微服务|网关|バックエンド|백엔드",
       r"back[ -]?end|server[ -]?side|restful|rest api|apis?|endpoints?|microservices?|webhook|graphql|grpc|servidor|serveur")
_topic("database", "数据库与查询", r"数据库|索引优化|慢查询|数据表|事务隔离|データベース|데이터베이스",
       r"databases?|sql|postgres(?:ql)?|mysql|sqlite|redis|mongodb|database index|queries|base de datos|base de données|datenbank|banco de dados")
_topic("concurrency", "并发与异步", r"并发|并行|异步|多线程|多进程|协程|死锁|竞态|并发控制|並行処理|非同期|동시성",
       r"concurren(?:t|cy)|parallel(?:ism)?|async(?:hronous)?|multithread(?:ed|ing)?|deadlock|race conditions?|coroutines?|concurrencia|asíncrono|parallélisme")
_topic("verification", "测试与验证", r"验证|测试|单测|复测|核验|核查|校验|验收|回归用例|テスト|検証|테스트|검증",
       r"tests?|testing|verify|validate|validation|verification|acceptance criteria|benchmarks?|pruebas?|vérifie[rz]?|testes")
_topic("security", "安全与隐私", r"安全|隐私|权限|鉴权|授权|身份验证|认证|脱敏|加密|访问控制|保密|匿名化|セキュリティ|보안",
       r"security|privacy|authentication|authorization|permissions?|redact(?:ion)?|anonymi[sz](?:e|ation)|encrypt(?:ion)?|oauth|seguridad|sécurité|sicherheit|segurança")
_topic("network", "网络与连接", r"网络|代理服务器|网络代理|网络连接|域名|路由器|连接超时|ネットワーク|네트워크",
       r"network(?:ing)?|proxy|dns|tcp|https?|websocket|connectivity|vpn|réseau|netzwerk")
_topic("cloud", "云服务与基础设施", r"云端|云服务|云平台|服务器|容器|虚拟机|集群|负载均衡|クラウド|클라우드",
       r"cloud|server|cluster|containers?|docker|kubernetes|infrastructure|load balancer|virtual machine|serverless")
_topic("ml", "机器学习与模型", r"机器学习|深度学习|人工智能|大模型|语言模型|神经网络|模型训练|训练模型|微调模型|推理服务|機械学習|머신러닝",
       r"machine learning|deep learning|neural network|llms?|language models?|model training|fine[ -]?tun(?:e|ing)|train .{0,20}model|transformer|inteligencia artificial")
_topic("mobile", "移动端与设备", r"移动端|手机|平板|安卓|小程序|モバイル|모바일",
       r"mobile|smartphone|tablet|ios|android|iphone|ipad|móvil|celular")
_topic("filesystem", "文件与存储", r"文件|目录|磁盘|硬盘|存储|备份|文件夹|压缩包|ファイル|파일",
       r"files?|folders?|director(?:y|ies)|disk|storage|backups?|archive|filesystem|archivos?|fichiers?|dateien|arquivos?")
_topic("automation", "自动化与工作流", r"自动化|自动执行|批处理|定时任务|流水线|工作流|多代理|子代理|自動化|자동화",
       r"automat(?:e|ion|ed)|workflows?|pipelines?|ci/cd|cron|batch jobs?|scheduled tasks?|subagents?|multi-agent")
_topic("performance", "性能与资源成本", r"性能|耗时|延迟|时延|吞吐|成本|内存|显存|占用率|运行效率|速度|提速|パフォーマンス|성능",
       r"performance|latency|throughput|memory|runtime|speed|costs?|overhead|rendimiento|coût|desempenho")
_topic("citations", "文献与来源", r"文献|论文|引文|引用|出处|资料来源|参考资料|参考来源|出典|論文|논문",
       r"citations?|sources?|papers?|literature|references?|bibliography|studies|fuentes|artículos|études|quellen")
_topic("multimedia", "图像与音视频", r"图片|图像|插画|照片|视频|字幕|音频|音轨|播客|动画|画像|動画|영상",
       r"images?|photos?|videos?|audio|podcasts?|animations?|subtitles?|illustrations?|vídeo|vidéo|imagen|imagem")

AT_REQUEST = frozenset(FIELDS) - {"task_kind_declared"}


# 先消除转发、引文、示例和明确载荷，再按分句决定肯定范围。
# 不通过正文、消息顺序或后来的履约情况猜测结算里的声明。
_NON_USER = frozenset(("agent", "system", "tool", "subagent", "relay", "relayed",
                       "automation", "forwarded", "agent_message", "background", "scheduled"))
_META_KEYS = ("forwardedBy", "forwarded_by", "isForwarded", "isSidechain", "isSubAgent",
              "parent_thread_id", "agent_id", "agentId", "isAutomated", "automation_id", "automationId")
_FORWARD = re.compile(
    r"(?:^|\n)\s*(?:[-—]{2,}\s*)?(?:forwarded (?:message|mail)|begin forwarded message|original message|"
    r"转发(?:的邮件|邮件|消息|内容|自)|转寄邮件|原始邮件|転送メッセージ|mensaje reenviado|message transféré|"
    r"\[(?:forwarded|agent[-_ ]message|cron|scheduled[-_ ]task)\b|automation (?:id|memory):|"
    r"<(?:subagent_notification|teammate-message|forwarded_message|environment_context|user_question_reply)\b|"
    r"# agents\.md instructions\b|(?:发件人|from):[ \t]|on [^\n]{1,160} wrote:)|"
    r"(?:转发|引文|引用原文|转述|原始请求|forwarded|quoted text|quoted message)\s*:"
)
_QUOTE = re.compile(
    r"“[^”]*(?:”|\Z)|‘[^’]*(?:’|\Z)|「[^」]*(?:」|\Z)|『[^』]*(?:』|\Z)|"
    r"«[^»]*(?:»|\Z)|《[^》]*(?:》|\Z)|\"[^\"]*(?:\"|\Z)|(?<![a-zà-ɏ])'[^'\n]*'(?![a-zà-ɏ])"
)
_SAMPLE = re.compile(
    r"(?:示例|样例|范例|例子|举例|例[一二三0-9])(?:输入|输出|提示词)?\s*[:：为是]|(?:例如|比如)\s*[:：]?|"
    r"\b(?:for example|for instance|e\.g\.|(?:examples?|samples?)(?: input| output| prompt)?[ \t]*:|"
    r"por ejemplo|par exemple|zum beispiel|por exemplo)|例えば|たとえば|예를 들어"
)
_BLOCK = re.compile(
    r"<(blockquote|example|sample|code|pre|script|quoted_text|forwarded)(?: [^>]{0,256})?>.*?(?:</\1>|\Z)", re.S)
_TRANSFORM = re.compile(
    r"(?:翻译|译为|译成|改写|润色|校对|总结|转述|翻訳|번역|"
    r"\b(?:translate|proofread|rephrase|rewrite|summari[sz]e|traduce|traduis|traduza|übersetze)\b)"
    r"[^:。\n;]{0,48}:"
)
_SCRIPT = re.compile(
    r"(?:[>$]|#!|//|/\*|<[/a-z!]|(?:export[ \t]+)?(?:function|class|let|const|def|import|package|"
    r"insert into|update [\w.]{1,80} set|create table|git|npm|pnpm|yarn|pip|python3?|bash|"
    r"curl|wget|kubectl|docker|sudo|powershell|pwsh|cmd|node)(?:[ \t]+[-/.a-z0-9_]|[({])|"
    r"[\w.]{1,80}\s{0,8}(?:=|:=|=>)\s{0,8}\S)"
)
_EXPLICIT_CONTINUATION = re.compile(
    r"^(?:请|帮我|麻烦你)?(?:继续(?:吧|上次|之前|原来|刚才|完成|处理|修改|做|写|修复|开发|优化)?|接着(?:做|来|上次|之前)|"
    r"从上次|沿用上次|恢复上次|接手上次|(?:please )?(?:continue|resume|keep going|carry on|pick up where)\b|"
    r"続きから|続きを|continúa con|reprends? (?:le|la)|继续上轮)"
)
_NEGATIVE = re.compile(
    r"请勿|暂不|不想|不打算|先不|不(?:部署|上线|发版|修复|重构|调试|测试|添加|增加|要|用|做|写|需|改|发布)|"
    r"\b(?:don’t|cannot|can['’]t|sin|pas de|ne pas|ne (?:pas )?|n['’]|sans|kein(?:e|en|er)?|ohne|não|sem)\b"
)
_NEGATIVE_SUFFIX = re.compile(r"\bnicht\b|しない|するな|せず|不要です|하지\s?마|하지\s?않")
_NOT_ACTION = re.compile(
    r"^(?:请|帮我|只|仅|仅需|只需|请你|我想知道|给我|你|麻烦){0,3}(?:解释|介绍|说明|什么是|为什么|如何|怎样|怎么|能否解释|"
    r"如果|假如|例如|已经|此前|之前已经|我已|我刚|我曾|已完成)|"
    r"^(?:please |just |only |could you |can you ){0,3}(?:explain\b|describe\b|what (?:is|does)|how (?:do|can|to|does)|why\b|"
    r"if\b|suppose\b|imagine\b|(?:i|we) (?:have |already |previously )|previously\b|already\b)"
)
_NO_CONTENT = re.compile(r"(?:请|请你|麻烦|麻烦你|帮我|请帮我|请你帮我|please|just|only|the|now|please just|por favor|bitte|merci)")


def _forwarded(record):
    src = record.get("source")
    meta = src if type(src) is dict else {}
    if any(obj.get(k) for obj in (record, meta) for k in _META_KEYS) or "subagent" in meta:
        return True
    return any(type(value) is str and value.lower() in _NON_USER
               for value in (src, meta.get("type"), meta.get("kind"), meta.get("origin"),
                             record.get("origin"), record.get("kind")))


def _first(raw):
    messages = raw.get("messages")
    if type(messages) is not list:
        return ""
    for item in messages[:_MAX_MESSAGES]:
        if type(item) is not dict or item.get("role") != "user":
            continue
        if item.get("_answer") or _forwarded(item):
            return ""
        text, _, cut = _read(item.get("content"), _FIRST_CHARS)
        if cut:
            return ""
        text = unicodedata.normalize("NFKC", text).lower()
        if len(text) > _FIRST_CHARS:
            return ""
        text = _FORWARD.split(text, maxsplit=1)[0]
        text = re.sub(r"(?<=[a-z])’(?=[a-z])", "'", text)
        text = _BLOCK.sub("\n", text)
        text = instruction_text(text)
        payload = _TRANSFORM.search(text)
        if payload:
            text = text[:payload.end() - 1]
        lines = []
        for original in text.splitlines():
            line = original.strip()
            if not line or _CODE_LINE.match(line) or _SCRIPT.match(line):
                continue
            sample = _SAMPLE.search(line)
            if sample:
                lines.append(line[:sample.start()])
                # 只有标题的示例常带后续多行载荷，不能再次按指令解析。
                if not line[sample.end():].strip(" :"):
                    break
                continue
            lines.append(line)
        return _QUOTE.sub("\n", "\n".join(lines)).strip()
    return ""


def _segments(text):
    topics, actions = [], []
    for positive, _ in _positive_segments(text):
        if _NEGATIVE_SUFFIX.search(positive):
            continue
        positive = _NEGATIVE.split(positive, maxsplit=1)[0].strip(" \t-:*")
        if not any(c.isalpha() for c in positive) or _NO_CONTENT.fullmatch(positive):
            continue
        topics.append(positive)
        if not _NOT_ACTION.match(positive):
            actions.append(positive)
    return "\n".join(topics), "\n".join(actions)


def extract(raw, row):
    """所有文本信号只取首问。拒绝把任务后信息或任意任务名带入首问特征。"""
    from .native import Signals
    result = dict.fromkeys(FIELDS)
    if raw is None:
        return result
    if type(raw) is not dict:
        raise ValueError("任务类型输入无效")
    declared = raw.get("taskKind")
    if declared is not None:
        if type(declared) is not str or declared not in TASK_KINDS:
            raise ValueError("任务类型不在公开目录内")
        result["task_kind_declared"] = declared
    native = raw.get("_codex")
    if (_forwarded(raw) or raw.get("continuation") or raw.get("isContinuation")
            or raw.get("turn_trigger") == "resume_interrupted_task"
            or (isinstance(native, Signals) and native.continuation)):
        return result
    text = _first(raw)
    if not text or _EXPLICIT_CONTINUATION.match(text):
        return result
    topics, actions = _segments(text)
    if not topics:
        return result
    for family, rules in _rules.items():
        sample = topics if family == "topic" else actions
        for name, pattern in rules.items():
            result[name] = bool(pattern.search(sample))
    kinds = [key for key in TASK_KINDS[:-1] if result["task_kind_" + key]]
    result["task_kind_text"] = ("mixed" if len(kinds) > 1 else kinds[0]) if kinds else None
    result["task_kind_count"] = len(kinds)
    result["task_topic_count"] = sum(result[key] for key in _rules["topic"])
    return result
