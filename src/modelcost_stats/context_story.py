"""把用户明确提出的业务关系、交付约束和核验标准映射成固定中文短语。"""
from __future__ import annotations

import re

from . import request_detail as detail
from .context_signals import _FILE, _RELATIVE_FILE
from .features import _FIRST_CHARS, _MAX_MESSAGES, _read
from .redaction import _URL
from .semantic_context import (
    ANALYSIS_PHRASES, CHECK_RULES, COMBINED_CHECKS, DELIVERY_RULES, EDIT_RULES, GOAL_RULES,
    analysis_phrases, condense, rule as _rule,
)
from .task_kind import _first, _forwarded, _segments


_LIMIT = 260


_GOALS = (
    _rule("把任务内容写成随统计结果提交的文字摘要",
          r"(?:上传|提交|上报|统计).{0,22}(?:任务|工作).{0,10}(?:文字摘要|内容摘要|文字概述|摘要)|"
          r"(?:任务摘要|任务内容摘要).{0,18}(?:一起提交|提交|上传|上报|随统计)",
          r"(?:submit|share|upload|send).{0,18}(?:task summaries|task descriptions|summary of each task)"),
    _rule("从代码中提取函数结构和控制逻辑",
          r"(?:提取|识别|保留|分析|统计).{0,16}(?:代码|源码).{0,10}函数.{0,14}(?:逻辑|控制流|分支|循环)|"
          r"(?:代码|源码).{0,16}(?:提取|识别|保留|分析|统计).{0,10}函数.{0,14}(?:逻辑|控制流|分支|循环)",
          r"(?:extract|analy[sz]e|identify|keep).{0,20}functions?.{0,16}(?:logic|control flow).{0,18}(?:source|code)"),
    _rule("按通过验收的目标核算多次尝试的总成本",
          r"(?:重试|多次尝试|返工).{0,24}(?:每次通过|每个通过|验收单位|按验收|每个成功).{0,10}(?:费用|花费|成本)|"
          r"(?:每个通过验收|验收单位成本).{0,26}(?:重试|多次尝试|返工)",
          r"(?:cost per accepted (?:task|goal)|cost per success).{0,50}(?:retries|rework|attempts)"),
    _rule("对照同类任务的投入和交付效果比较模型性价比",
          r"(?:同类|相同|同一类|同等|类似).{0,12}(?:任务|工作|需求).{0,22}(?:性价比|成本效益)|"
          r"(?:模型|大模型).{0,10}性价比.{0,14}(?:同类|相同).{0,6}任务",
          r"(?:compare|measure).{0,32}(?:model value|cost.effectiveness|value for money).{0,30}(?:comparable|similar|same) tasks"),
    _rule("从会话记录汇总模型用量和费用",
          r"(?:会话|对话|调用|请求).{0,8}(?:记录|日志).{0,18}(?:统计|提取|汇总|计算).{0,14}(?:用量|token).{0,10}(?:费用|成本|开销)",
          r"(?:summari[sz]e|extract|aggregate).{0,18}(?:usage|tokens?).{0,12}(?:cost|spend).{0,22}(?:session|request|chat) logs"),
    _rule("把子任务的资源消耗归到对应的主任务",
          r"(?:子代理|子任务|子线程).{0,10}(?:用量|消耗|开销|费用|成本).{0,12}(?:归到|归入|合并到|汇总到|计入|分摊到).{0,6}(?:主任务|主线程|父任务|根目标)",
          r"(?:attribute|assign|aggregate).{0,14}(?:subagent|subtask).{0,8}(?:usage|costs?).{0,12}(?:parent|root|main) task"),
    _rule("把输入材料的导入和处理结果的导出连成完整流程",
          r"(?:打通|串起|实现|接通|搭建).{0,8}从.{0,8}(?:材料输入|输入|导入|上传).{0,8}到.{0,8}(?:导出|输出|生成产物|生成文件)",
          r"(?:build|implement|connect).{0,22}from (?:input|import|upload).{0,16}to (?:output|export|artifact)"),
    _rule("让前端页面能通过后端接口收发数据",
          r"(?:打通|联调|对接|连通|接通|连接|串起|整合).{0,12}(?:前后端|前端.{0,12}(?:后端|服务端|接口|api))|"
          r"(?:前后端|前端.{0,10}(?:后端|服务端|接口)).{0,10}(?:联调|对接|打通|连通)|"
          r"(?:前端|页面).{0,12}(?:接入|对接|调用|联调).{0,10}(?:后端|接口|api)",
          r"(?:wire|connect|integrate|link|hook up).{0,25}(?:front[ -]?end|ui|client).{0,30}(?:back[ -]?end|server|api)|"
          r"(?:front[ -]?end|ui).{0,18}(?:call|consume|connect to|talk to).{0,16}(?:back[ -]?end|api)"),
    _rule("将表单提交的内容写入数据库",
          r"(?:表单|提交的内容|填写的内容).{0,16}(?:写入|保存到|存入|落到).{0,5}(?:数据库|数据表)|(?:表单|提交数据).{0,10}(?:入库|落库)",
          r"(?:store|persist|save|insert).{0,12}form (?:data|submissions?|entries).{0,22}(?:database|table)"),
    _rule("登录完成后把用户带回原来访问的页面",
          r"(?:登录|授权|认证)(?:成功|完成|通过)?后.{0,10}(?:返回|回到|跳回|重定向到).{0,8}(?:原页面|原来|之前|原地址|原链接|来源页)",
          r"(?:redirect|return).{0,20}(?:original|previous|requested) (?:page|url).{0,28}(?:login|sign.in|authentication)"),
    _rule("按筛选条件导出查询结果",
          r"(?:按|根据|保留|沿用).{0,8}(?:筛选|过滤|查询)条件.{0,12}导出|导出.{0,8}(?:已筛选|筛选后|过滤后|查询到的).{0,8}(?:结果|数据|记录|列表)",
          r"export (?:only )?(?:the )?(?:filtered|selected|current search) (?:results?|rows?|records?|data)"),
    _rule("让不同设备之间同步已有的数据",
          r"(?:跨设备|多设备|多端|不同设备|手机.{0,6}(?:电脑|桌面端)).{0,12}(?:数据同步|同步.{0,6}(?:数据|记录|配置|进度|状态))|"
          r"(?:同步|共享).{0,8}(?:多设备|多端|不同设备).{0,8}(?:数据|记录|状态)",
          r"sync(?:hroni[sz]e)?.{0,22}(?:data|records|settings|state).{0,18}(?:across|between) (?:multiple )?devices"),
    _rule("让原有的历史记录在迁移后仍可使用",
          r"(?:迁移|导入|转移|搬迁|搬到|转存).{0,12}(?:历史记录|历史数据|旧数据|旧记录|存量数据|历史会话|旧版.{0,6}(?:记录|数据|会话))|"
          r"(?:历史记录|历史数据|旧数据|旧记录|存量数据|历史会话|旧版.{0,6}(?:记录|数据|会话)).{0,10}(?:迁移|导入到|转移到|搬到)",
          r"(?:migrate|transfer|import|move).{0,24}(?:(?:existing|historical|legacy|old) (?:data|records?|sessions?)|(?:chat|session) history)"),
    _rule("在原有安装环境中更新软件",
          r"(?:升级|更新).{0,6}(?:应用|软件|客户端|插件|工具).{0,14}(?:保留|沿用|继续使用).{0,10}(?:原有|原来|现有|旧)(?:的)?(?:配置|依赖|设置|数据)",
          r"(?:upgrade|update).{0,12}(?:client|software|application|plugin).{0,18}(?:keep|preserve|retain).{0,12}(?:settings|configuration)"),
    _rule("按新旧字段的对应关系转换数据",
          r"(?:新旧|旧表.{0,6}新表|原字段.{0,8}新字段).{0,12}(?:字段映射|字段对应|映射关系|逐一映射)|"
          r"(?:迁移|转换|导入).{0,12}(?:字段映射|字段对应关系)",
          r"map (?:the )?(?:old|legacy|source) (?:fields?|columns?).{0,22}(?:new|target) (?:schema|fields?|columns?)"),
    _rule("从上次保存的检查点接续模型训练",
          r"(?:从|基于|加载|使用).{0,12}(?:检查点|断点|checkpoint).{0,12}(?:续训|恢复训练|继续训练|接着训练)|断点续训",
          r"(?:resume|continue|restart) (?:model )?training from.{0,22}checkpoints?"),
    _rule("让中断的传输从已完成的位置继续",
          r"断点续传|(?:上传|下载|传输).{0,8}中断后.{0,10}(?:继续|恢复|接着)",
          r"resumable (?:uploads?|downloads?|transfers?)|resume (?:an? )?interrupted (?:upload|download|transfer)"),
    _rule("让失败的任务自动重试",
          r"(?:请求|任务|调用|连接|传输|上传|下载)?(?:失败|超时)后?.{0,5}(?:自动|按退避策略)重试|(?:为|给).{0,8}(?:失败|超时).{0,12}自动重试",
          r"(?:automatically retry|auto.retry).{0,14}(?:failed|timed.out) (?:requests?|tasks?|uploads?|calls?)"),
    _rule("从扫描件或文档里的表格提取数据，整理成电子表格",
          r"(?:pdf|扫描件|扫描文档|图片|截图).{0,18}(?:提取|识别|转换|转成|转为|导出|整理成|转).{0,18}(?:excel|xlsx|电子表格|工作簿)|"
          r"(?:提取|识别).{0,12}(?:pdf|扫描件|图片).{0,9}表格.{0,12}(?:excel|xlsx|电子表格)",
          r"(?:convert|extract|turn|export).{0,20}(?:pdf|scanned|image).{0,35}(?:excel|xlsx|spreadsheet)"),
    _rule("把扫描材料中的文字识别成可编辑文本",
          r"(?:扫描件|图片|截图|扫描文档|扫描版).{0,14}(?:识别|提取|转成|转为|转录).{0,12}(?:文字|文本|word)|"
          r"(?:识别|提取).{0,8}(?:扫描件|图片|截图|扫描文档).{0,8}(?:文字|文本)",
          r"(?:extract|recogni[sz]e|transcribe).{0,12}text from.{0,20}(?:scans?|images?|screenshots?)"),
    _rule("把文档转换成便于分发的固定版式文件",
          r"(?:word|docx?|文稿|文档|报告|稿件).{0,10}(?:另存为|转成|转为|转换成|转换为|转|导出).{0,5}pdf",
          r"(?:convert|export|save).{0,22}(?:word|docx?|document|report).{0,12}(?:to|as|into) (?:a )?pdf"),
    _rule("把报告或论文中的内容编排成演示文稿",
          r"(?:报告|论文|研究成果|文稿).{0,18}(?:做成|改成|生成|转成|转为|制作|整理成|做|提炼成).{0,10}(?:ppt|演示文稿|幻灯片)",
          r"(?:turn|convert|summari[sz]e|transform).{0,20}(?:report|paper|manuscript).{0,20}(?:slides?|presentation|slide deck)"),
    _rule("将多份表格合并，按指定字段识别重复记录",
          r"(?:合并|汇总|拼接).{0,10}(?:表格|工作表|表|工作簿|csv|excel).{0,16}(?:按|根据|依据).{1,12}去重",
          r"(?:merge|combine).{0,22}(?:tables?|sheets?|files?|spreadsheets?).{0,24}deduplicate by"),
    _rule("根据原始明细汇总指标并生成报表",
          r"(?:原始数据|明细|流水|记录|销售数据).{0,20}(?:分组|统计|汇总|计算).{0,20}(?:报表|汇总表|统计表|报告)",
          r"(?:aggregate|summari[sz]e).{0,24}(?:raw data|records?|transactions?).{0,22}(?:report|summary table)"),
    _rule("把各笔收支与账单逐项核对，找出差异",
          r"(?:流水|账单|交易明细|收支|账目).{0,15}(?:对账|核对).{0,12}(?:差异|不一致|差额)|"
          r"(?:对账|核对).{0,14}(?:流水|账单|交易明细|账目).{0,12}(?:差异|差额)",
          r"reconcile.{0,32}(?:statements?|transactions?|invoices?).{0,24}(?:differences|discrepancies)"),
    _rule("把录音或视频里的语音转成带时间信息的字幕",
          r"(?:视频|录音|语音|音频).{0,16}(?:生成|提取|转成|转写|转为).{0,10}(?:字幕|srt|vtt)",
          r"(?:transcribe|convert|turn).{0,24}(?:recording|audio|video).{0,26}(?:subtitles?|captions?|srt)"),
    _rule("把文中引用逐条对应到原始文献",
          r"(?:逐条|逐项|逐一).{0,12}(?:核对|核验|核查|追溯).{0,16}(?:引用|引文|参考文献).{0,8}(?:出处|原文|来源)|"
          r"(?:引用|引文).{0,10}(?:对应|追溯|关联).{0,8}(?:原文|原始文献|来源)",
          r"(?:trace|match|check).{0,15}(?:citations?|quotes?|claims?).{0,22}(?:original|primary) sources?"),
    _rule("逐题核查答案，把检查结果整理成报告",
          r"(?:逐题|每道题|每个题|每一道题).{0,14}(?:复核|校验|检查|核对|审查).{0,22}(?:生成|提供|给出|写|出具|输出).{0,8}(?:报告|清单)|"
          r"(?:核查|检查|核对).{0,10}(?:每一道题|每个题|全部题目).{0,18}(?:报告|清单)",
          r"(?:check|verify|review).{0,12}(?:each|every) (?:question|answer).{0,26}(?:list|report)"),
    _rule("把构建和自动化测试纳入同一条持续集成流程",
          r"(?:持续集成|流水线|ci).{0,20}(?:构建|编译).{0,10}(?:测试|单测)|(?:构建|编译).{0,10}(?:测试|单测).{0,12}(?:持续集成|流水线|ci)",
          r"(?:ci|continuous integration|pipelines?).{0,32}build.{0,18}tests?|build and test.{0,28}(?:ci|pipeline)"),
)


_DELIVERY = (
    _rule("沿用原来的配置",
          r"(?:保留|继承|沿用|保住|维持|复用|保持).{0,12}(?:配置|设置项|原有设置|原来的设置|用户设置|旧设置)|(?:原有|原来|旧版|现有)配置.{0,6}(?:保持|保留|照旧)",
          r"(?:preserve|keep|reuse|retain|carry over).{0,28}(?:settings|configuration|config)"),
    _rule("继续使用现有依赖",
          r"(?:沿用|保留|保持|复用|维持|锁定|固定).{0,16}(?:依赖项|依赖关系|依赖版本|依赖库|旧依赖|原有依赖|依赖包|依赖(?=$|[，、\s]))",
          r"(?:keep|reuse|retain|preserve|pin).{0,40}(?:dependencies|dependency versions)"),
    _rule("保留已有数据",
          r"(?:保留|继承|保住|完整保存|保全).{0,14}(?:历史数据|原始数据|旧数据|现有数据|已有数据|原来的数据|原有数据|配置和数据|设置和数据|历史记录|会话记录)",
          r"(?:preserve|keep|retain|carry over).{0,22}(?:(?:old|existing|original|historical|user) data|chat history)"),
    _rule("让旧版客户端仍能使用原接口",
          r"(?:兼容|适配|继续支持).{0,8}(?:旧版客户端|老客户端|旧客户端).{0,10}(?:接口|api)|"
          r"(?:接口|api).{0,10}(?:兼容|支持).{0,8}(?:旧版客户端|老客户端|旧客户端)",
          r"(?:api|endpoints?).{0,18}(?:support|compatible with).{0,16}(?:old|legacy|older) clients?"),
    _rule("保持接口向后兼容",
          r"(?:接口|api).{0,12}(?:向后兼容|向下兼容|兼容旧版|兼容老版)|(?:继续兼容|兼容|保留|沿用).{0,8}(?:旧接口|老接口|原接口|原有接口|旧版接口|旧版api)",
          r"backwards?[- ]compatib(?:le|ility).{0,20}(?:api|endpoints?)|api.{0,24}backwards?[- ]compatib(?:le|ility)"),
    _rule("兼容旧版文件或数据格式",
          r"(?:兼容|保留对|继续支持|仍能读取|仍可打开|支持读取).{0,8}(?:旧格式|旧文件|老格式|旧版格式|旧版文件|历史格式|旧版数据格式)",
          r"(?:support|read|open|compatible with).{0,15}(?:old|legacy|previous|older) (?:files?|formats?|data formats?)"),
    _rule("保持新旧版本之间的兼容性",
          r"(?:^|[，\n])(?:请|还要|也要|需要|确保|保持|保证|支持|并|继续|维持){0,3}(?:向后兼容|向下兼容|兼容旧版本|兼容老版本|兼容旧版(?=$|[，\n])|新旧版本兼容)",
          r"(?:ensure|keep|maintain|preserve) backwards?[- ]compatibility(?:$|[，\n])"),
    _rule("提供可恢复到原状态的回退途径",
          r"(?:提供|保留|准备|支持|加上|给出|留好|留).{0,10}(?:回滚方案|回退入口|回滚入口|回退方案|回滚机制|一键回滚|一键恢复)",
          r"(?:provide|keep|prepare|support|include).{0,16}(?:rollback|roll.back|restore) (?:plan|path|option|procedure)"),
    _rule("维持原有的页面布局和排版",
          r"(?:保留|保持|还原|沿用|复刻|维持|遵循).{0,12}(?:原版式|原排版|原布局|原有排版|原有版式|原有布局|原来的布局|版式|排版|页面布局|原格式)",
          r"(?:preserve|keep|retain|match|maintain).{0,18}(?:layout|formatting|page design)"),
    _rule("保留原文和原始数值",
          r"(?:保留|保真|保持|忠实还原).{0,10}(?:原文|文字|文本).{0,8}(?:数据|数值|数字)|"
          r"(?:保留|保持).{0,10}(?:数据|数值|数字).{0,8}(?:原文|文字|文本)",
          r"(?:keep|preserve|retain).{0,14}(?:original )?(?:text|wording) and (?:numbers|figures|values|data)"),
    _rule("保留原有配色",
          r"(?:保留|保持|沿用|维持).{0,10}(?:配色|色系|主题色|原色)",
          r"(?:preserve|keep|retain|reuse).{0,16}(?:colou?r scheme|palette|original colou?rs)"),
    _rule("保留表格公式和计算关系",
          r"(?:保留|沿用|保持|还原|维持).{0,12}(?:计算公式|表格公式|单元格公式|公式引用|原公式|公式)",
          r"(?:preserve|retain|keep).{0,18}(?:spreadsheet |cell |excel )?formulas?"),
    _rule("提供可继续编辑的源文件",
          r"(?:提供|交付|保留|附上|生成|导出|给出|给我|需要|要).{0,14}(?:可编辑|能编辑|可以编辑|可修改).{0,10}(?:源文件|源稿|原稿|文档|文件|版本|表格|幻灯片|ppt|word|excel)",
          r"(?:provide|include|deliver|keep|export|save).{0,18}editable (?:source |original )?(?:file|copy|document|slides?|version|workbook)"),
    _rule("同时提供源文件和便于查阅的固定版式文件",
          r"(?:交付|提供|附上|给出|输出|生成|保留).{0,10}(?:源文件|源稿|可编辑版|word|docx|pptx).{0,10}(?:和|及|与|加|、|还有|以及).{0,5}pdf",
          r"(?:provide|include|deliver|export).{0,14}(?:source files?|word|docx|pptx).{0,14}(?:and|plus).{0,10}pdf"),
    _rule("把页面和所需资源打包成一个可离线打开的文件",
          r"(?:单文件|一个文件|一个html).{0,16}(?:离线|断网).{0,8}(?:打开|使用|运行|访问)|"
          r"(?:离线|断网).{0,14}(?:单文件网页|单个html|单文件html)",
          r"(?:single.file|self.contained).{0,18}(?:html|web page).{0,22}offline|offline.{0,20}single.file html"),
    _rule("在本机完成数据处理",
          r"(?:只在|仅在|全部在|全程在|留在|在).{0,5}(?:本地|本机|离线环境).{0,10}(?:完成处理|处理数据|解析|分析|提取|统计|汇总|脱敏|完成数据处理)",
          r"(?:process|analy[sz]e|extract|aggregate).{0,18}(?:locally|on.device|offline)"),
    _rule("对外只提供脱敏后的汇总信息",
          r"(?:只|仅).{0,6}(?:上传|提交|导出|传出|共享|发送|上报|发布).{0,12}(?:脱敏|匿名).{0,8}(?:统计|汇总|摘要)|"
          r"(?:只|仅).{0,6}(?:上传|提交|导出|共享|发送|上报|发布).{0,8}(?:汇总|统计|摘要).{0,8}(?:脱敏|匿名)",
          r"(?:only (?:upload|share|send|submit)|(?:upload|share|send|submit) only).{0,16}(?:anonymi[sz]ed|redacted).{0,14}(?:aggregates?|statistics|summaries)"),
    _rule("将敏感标识替换为不含身份信息的类别",
          r"(?:将|把).{0,12}(?:用户名|项目名称|姓名|身份标识|标识符|私有名称|私有标识).{0,14}(?:替换为|替换成|改为|映射为).{0,10}(?:类别|分类|代称|占位符|代号)",
          r"(?:replace|map).{0,12}(?:names?|identifiers?).{0,12}(?:placeholder|generic label|category)"),
    _rule("为每一项结论附上可追溯的出处",
          r"(?:逐条|逐项|每条|每项|每个结论).{0,10}(?:附上|标出|列出|注明|给出|对应|保留|提供).{0,10}(?:出处|来源|证据链接|原文依据)",
          r"(?:cite|attach|provide|include).{0,16}(?:sources?|references?|citations?).{0,16}(?:each|every) (?:claim|item|finding)"),
    _rule("列出每个问题的位置、原因和修改建议",
          r"(?:每个|每一处|逐项|逐条|逐个).{0,18}(?:位置|行号).{0,10}(?:原因|理由).{0,10}(?:建议|改法|修复方式|解决方案)",
          r"(?:each|every).{0,16}(?:issue|problem|finding).{0,24}(?:location|line).{0,18}(?:reason|cause).{0,16}(?:fix|suggestion)"),
)


_CHECKS = (
    _rule("核对迁移前后的记录总数",
          r"(?:核对|对比|校验|验证|检查|确认).{0,12}(?:迁移前后|新旧|导入前后|源表和目标表).{0,12}(?:条数|行数|记录总?数|数量)|"
          r"(?:迁移前后|导入前后|新旧表).{0,10}(?:条数|行数|记录总?数|数量).{0,8}(?:一致|相同|相等|对齐)",
          r"(?:verify|check|compare|validate).{0,20}(?:record|row) counts?.{0,25}(?:migration|before and after|match)"),
    _rule("核对汇总金额与原始明细是否一致",
          r"(?:核对|校验|验证|确认|检查).{0,12}(?:总额|合计金额|汇总金额|金额合计).{0,12}(?:明细|账单|原始数据|原表)|"
          r"(?:明细|账单|原表).{0,14}(?:汇总金额|总金额|合计金额|总额).{0,10}(?:一致|相同|相等)",
          r"(?:verify|check|confirm).{0,15}(?:totals?|amounts?).{0,22}(?:source|original|line items?|statement)"),
    _rule("确认刷新页面后仍能看到已保存的内容",
          r"(?:刷新|重新加载|重载).{0,8}(?:后|时).{0,14}(?:回显|保存的内容|显示已保存|仍能看到|还能看到|仍然保留|保持原值|数据仍在|数据还在)",
          r"(?:persist|remain visible|still be visible|survive).{0,18}(?:refresh|reload)|(?:refresh|reload).{0,24}(?:still visible|saved values?|saved data)"),
    _rule("检查重启后原有设置能否继续生效",
          r"(?:重启|重新启动|重新打开).{0,12}(?:设置|配置).{0,12}(?:生效|仍在|保留|保持|有效)|"
          r"(?:设置|配置).{0,12}(?:重启|重新启动).{0,10}(?:生效|保留|保持|有效)",
          r"(?:settings|config(?:uration)?).{0,18}(?:persist|survive|remain).{0,12}restart"),
    _rule("验证重复提交时只有一次写入或处理生效",
          r"(?:重复提交|重复请求|重复执行|重复导入|多次提交).{0,14}(?:只|仅).{0,8}(?:一条|一次|一份)|"
          r"(?:验证|检查|测试|确保).{0,12}(?:请求|写入|提交|回调).{0,6}幂等",
          r"(?:duplicate|repeated) (?:submissions?|requests?|imports?).{0,22}(?:only once|only one|single record)"),
    _rule("确认原有回归用例全部通过",
          r"(?:回归测试|回归用例|已有测试|原有测试|现有测试).{0,12}(?:全部|都|全量|均|全).{0,5}(?:通过|成功)|"
          r"(?:所有|全部|全量).{0,8}(?:回归测试|已有测试|原有测试|现有测试).{0,8}(?:通过|成功)",
          r"all (?:existing|regression) tests?.{0,22}(?:pass|green)"),
    _rule("比较新旧版本在相同输入下的输出",
          r"(?:相同输入|同一输入|同一组输入|同一批数据).{0,20}(?:新旧|改动前后|修改前后).{0,12}(?:输出|结果)|"
          r"(?:新旧|改动前后|修改前后).{0,16}(?:相同输入|同一输入|同一批数据).{0,12}(?:输出|结果)",
          r"(?:compare|match).{0,18}(?:old and new|before and after).{0,20}outputs?.{0,15}same inputs?"),
    _rule("在相同硬件和输入条件下对照运行耗时",
          r"(?:相同|同一|同样).{0,8}(?:硬件|设备|机器|显卡).{0,12}(?:输入|负载|数据).{0,18}(?:耗时|延迟|速度|时延)",
          r"(?:compare|benchmark|measure).{0,18}(?:runtime|latency|speed).{0,24}same hardware and (?:inputs?|workload)"),
    _rule("对照参考实现检查数值误差",
          r"(?:对照|比对|对比|核对|参照).{0,8}(?:参考实现|基准实现|原实现|参考结果).{0,15}(?:误差|数值|精度|偏差)|"
          r"(?:误差|精度|数值).{0,16}(?:参考实现|基准实现|原实现).{0,8}(?:一致|对齐|比较)",
          r"(?:check|verify|compare|measure).{0,20}(?:numerical|accuracy|errors?).{0,22}reference implementation"),
    _rule("在不同屏幕尺寸下检查页面显示和交互",
          r"(?:不同分辨率|多种分辨率|多个尺寸|不同屏幕|桌面端和移动端|手机和电脑|移动端和桌面端).{0,16}(?:显示|布局|排版).{0,12}(?:交互|操作|点击)|"
          r"(?:测试|实测|检查|验证).{0,14}(?:不同分辨率|不同屏幕|多种分辨率).{0,10}(?:交互|操作).{0,8}(?:显示|布局)",
          r"(?:test|verify|check).{0,16}(?:layout|display).{0,16}(?:interaction|controls).{0,22}(?:screen sizes|resolutions)"),
    _rule("在实际设备上验证操作流程",
          r"(?:真机|实机|实际设备|真实设备).{0,8}(?:测试|实测|验证|操作|跑通)|(?:测试|验证|实测).{0,10}(?:真机|实机|实际设备|真实设备)",
          r"(?:test|verify|validate|check).{0,22}(?:real|physical|actual) devices?"),
    _rule("打开导出的文件逐页检查版式",
          r"(?:打开|查看|检查).{0,12}(?:导出|最终|成品).{0,12}(?:逐页|每页).{0,10}(?:排版|版式|分页|遮挡|裁切|压字|布局)",
          r"(?:open|inspect|review).{0,18}(?:exported|final).{0,20}(?:page by page|each page).{0,16}(?:layout|formatting)"),
    _rule("从用户输入一直验证到最终产物",
          r"(?:从|覆盖).{0,10}(?:输入|导入|上传|录入).{0,8}(?:到|直至).{0,10}(?:产物|导出|输出|生成文件).{0,14}(?:实测|验收|测试|验证|跑通)|"
          r"(?:跑通|实测|验证|测试|验收).{0,10}从.{0,10}(?:输入|导入|上传|录入).{0,8}到.{0,10}(?:产物|导出|输出|生成文件)",
          r"(?:test|verify|validate).{0,20}from (?:input|upload|import).{0,10}to (?:output|export|artifact|file)"),
)


_GROUPS = (_GOALS + GOAL_RULES, DELIVERY_RULES + _DELIVERY, _CHECKS + CHECK_RULES)
_GOAL_TEXT = tuple(p for p, _ in _GROUPS[0] + EDIT_RULES) + ANALYSIS_PHRASES
_DELIVERY_TEXT = tuple(p for p, _ in _GROUPS[1])
_CHECK_TEXT = tuple(p for p, _ in _GROUPS[2]) + COMBINED_CHECKS
VOCABULARY = _GOAL_TEXT + _DELIVERY_TEXT + _CHECK_TEXT
CONTEXT_TEMPLATES = (
    ("目标是", "，同时", 3, _GOAL_TEXT),
    ("交付时需要", "，", 3, _DELIVERY_TEXT),
    ("验收时要", "，还要", 3, _CHECK_TEXT),
    ("后续要求", "，并", 4, VOCABULARY),
)


def valid_context(text):
    """只接收词表中规范顺序的完整句，不接受用户补写的自由文字。"""
    if type(text) is not str or len(text) > _LIMIT:
        return False
    if not text:
        return True
    if not text.endswith("。"):
        return False
    sentences = text[:-1].split("。")
    i = 0
    seen = set()
    for prefix, joiner, maximum, phrases in CONTEXT_TEMPLATES:
        if i >= len(sentences) or not sentences[i].startswith(prefix):
            continue
        parts = sentences[i][len(prefix):].split(joiner)
        if len(parts) > maximum or any(p in seen or p not in phrases for p in parts):
            return False
        if parts != [p for p in phrases if p in parts]:
            return False
        seen.update(parts)
        i += 1
    return i == len(sentences)


_PRIVATE = re.compile(
    r"客服(?:记录|对话|聊天|回复|工单|说)|客户(?:姓名|电话|地址|反馈(?!按(?:照)?(?:主题|情感))|原话|留言|资料|说)|"
    r"(?:工单|订单|病历|证件|银行卡|身份证|护照|手机|电话)号|收件人|个人档案|"
    r"\b(?:customer (?:name|address|message|support|complaint)|support (?:ticket|chat)|"
    r"phone number|social security number|order id|ticket id|medical record)\b", re.I)
_INJECTED = re.compile(
    r"^(?:\s*(?:system|developer|assistant|tool|agent|user|客服|系统(?:提示词?|消息|指令)?|助手|客户|工具|用户(?:原话|说|消息)?)\s*[:：]|"
    r"\s*<(?:system|developer|instructions|tool_result|environment_context|subagent_notification|user_question_reply)\b|"
    r"\s*#\s*agents\.md\b)", re.I | re.M)
_PAYLOAD = re.compile(
    r"(?:^|[。！？;!?\n，,])\s*(?:[-*]\s*)?(?:"
    r"(?:这是|下面是|以下是|仅是|例如)(?:一个|一些|一段|我的)?(?:测试)?(?:示例|样例|例子|实例|范例)(?:[,，:\n]|$)|"
    r"(?:请|请你|请帮我)?(?:查看|检查|核对|审阅|审查|分析|评估)(?:一下)?(?:以下|如下|下面|这些|这段|下列|这份).{0,12}[:\n]|"
    r"(?:用户输入|用户原文|用户请求|转发内容|终端输出|错误日志|工具返回|助手回复|原始消息|聊天记录|"
    r"user (?:input|message|request)|tool (?:output|result)|assistant (?:response|reply))(?:如下|是|为)?\s*[:\n]|"
    r"(?:请|请你|请帮我)?(?:不要|禁止|无需|不需要|请勿|不用|不得|不必)(?:做|执行|实现|包括|涉及)?"
    r"(?:以下|下列|这些|事项|操作|内容|范围)[^。;,\n:]{0,18}[:\n]|"
    r"(?:输入|示例|例子|样例|引用|参考材料|原话|客户原话|邮件内容|聊天内容|代码示例|代码片段|样例代码|"
    r"代码|原始输入|原始内容|测试输入|示例说明|原始要求)(?:内容)?(?:如下|见下|是)?\s*[:\n]|"
    r"(?:请|请帮我)?(?:(?:用|拿)(?:一个)?(?:例子|案例|示例|样例)|举例).{0,8}(?:说明|解释|讲解)\s*[:\n]|"
    r"[-—*# ]*(?:例子|样例|示例|examples?|samples?)[-—*# 0-9]*[:\n]|"
    r"[^。\n:,]{0,12}(?:解释|说明|介绍|复述|简述|分析|讨论|评估|讲解).{0,8}(?:这段|这个|下面|下列|以下|这些|如下).{0,10}[:\n]|"
    r"(?:please )?(?:explain|discuss|describe|evaluate|translate).{0,40}[:\n]|"
    r"(?:do not|don't|exclude|forbidden|out of scope|examples?|examples? of|sample input|original input|"
    r"example code|input|for reference)[^:.\n]{0,28}:)")
_REVOKED = re.compile(
    r"(?:这些|前面提到的|以上|上述|刚才说的)(?:操作|改动|步骤|事情|需求|任务)?(?:都|全部|一概|均)?"
    r"(?:不(?:需要|要|必|用|做)|取消|跳过|暂缓)|(?:撤回|取消)(?:上面|以上|刚刚|刚才|这些|之前|前面)(?:的)?(?:操作|任务|要求|请求)|"
    r"\b(?:cancel|disregard|ignore|skip) (?:all of |all )?(?:the )?(?:above|previous instructions|previous request)\b")
_CHANGE = re.compile(r"(?:^|[，,。;；!\n.]\s*)(?:接下来|再|现在)?(?:新任务|换个|另外一件事|换一个|新问题|另外?一个(?:问题|任务|需求)|新需求|新目标|"
                     r"new (?:task|goal|topic|question)|switch (?:topics|tasks)|another (?:task|issue))")
_EXTRA = re.compile(
    r"^(?:请|记得|麻烦)?(?:还要|还需|还想|也要|必须|同时|另外|再|继续|这个|这次|还有|并|补充|追加|"
    r"保留|沿用|保持|兼容|确保|验收|核对|验证|确认|交付时|原来的|上述|补上|改成|改为|"
    r"修改意见|下一版|这一版|刚才|上面|此外|我指的是|我的意思是|"
    r"also\b|and\b|keep\b|make sure\b|ensure\b|verify\b|additionally\b|preserve\b|retain\b|please also\b|"
    r"one more (?:thing|requirement)\b|to clarify\b|in (?:the )?next version\b)")
_NEGATIVE_ACTION = (
    r"不(?:比较|对比|计算|统计|汇总|分类|分组|画|绘制|输出|生成|制作|添加|增加|备份|检查|核对|"
    r"改动|改写|改为|润色|写入|运行|部署|发布|测试|修复|调整|分析|重试|验证|展示|安装|更新|修改|改)"
)
_DENIAL = re.compile(
    _NEGATIVE_ACTION + r"|"
    r"不(?:发版|上线|推送|更改|替换|变更|查找|处理|合并|打开|安装|下载|清理|删除|写入|改动)|"
    r"不用|无需|不需要|不必|不要求|不打算|先不|暂不|禁止|取消|不再|不要|不得|不用再|"
    r"不(?:做|用|必|要|想|准|允许|保留|兼容|提供|进行|支持|执行|迁移|提交|导出|联调|上传)|(?<!是)不是|"
    r"(?:^|请|先|也|还|就)别|请勿|没要求|并非|假如|如果|假设|比如|例如|尚未|还没|并未|"
    r"\b(?:not|never|avoid|without|no need|don't|cannot|can't|cancel|skip|suppose|imagine|if)\b")
# “比较甲而非乙”保留甲。排除项截至本分句，既不参与指标合并，也不遮掉下一项明确要求。
_SENTENCE = re.compile(
    r"(?:而非|而不是|\b(?:instead +of|rather +than)\b)[^，,;；。.!?！？\n]*|"
    r"但是|但(?=[不只需应要请仍改])|而是|(?<![a-z])but(?![a-z])|[;；。！？!?\n]+|\.(?:\s|$)")
_CLAUSE = re.compile(
    r"[,，]+|(?=" + _NEGATIVE_ACTION + r")|(?:并且|然后|并|再)(?=(?:检查|验证|核对|确认|查看).{0,12}(?:是否|能否|有没有))|"
    r"\band (?=(?:check|verify|confirm) (?:if|whether)\b)")
_META = re.compile(r"^(?:#|//|/\*|(?:样例|示例|原话|引用|脚本|代码|客户|客服|参考材料|原文|记录|例子|"
                   r"example|sample|quoted text|source text|customer|system|developer|shell|code)\s*[:：])")
_MENTION = re.compile(
    r"(?:介绍|讲解|翻译|改写|解释|润色|复述|转述|如何|为什么|怎么|能否|是否要|计划书|教程|原理|联调方案|迁移方案|"
    r"(?:评估|评审|设计|制定|编写|撰写|生成|写份|写一份).{0,30}(?:风险|可行性|方案|文档|指南|建议)|"
    r"示例|案例|假设|假如|据说|已经完成|已经做过|已做完|已完成|此前已|曾经|此前曾|"
    r"\b(?:explain|tutorial|describe|translate|rewrite|paraphrase|example|previously|how to|what is)\b)")
_ONLY_MENTION = re.compile(
    r"只(?:需要|要|需|用|是|想)?(?:解释|讲解|说明|告诉我|问|知道|了解)|怎么|如何|为什么|例如|示例|样例|举例|假设|教程|"
    r"(?:审查|检查|核查|审核|评审).{0,32}(?:脚本|代码|需求).{0,12}(?:是否|正确性|合理性)|"
    r"已(?:经|完成)|曾经|此前|\b(?:explain|why|how to|how can|example|tutorial|already|previously|should we)\b")
_RESUME = re.compile(r"^(?:只需|只要|你|帮我|告诉我|说明|请教|麻烦|请|仍要|改为|改成|需要|要保留|保留|保持|并保留|另请|please\b|keep\b|preserve\b)")
_ENVELOPE = re.compile(r"^# (?:files (?:mentioned by the user|in [^:\n]{1,40})|context from my ide(?: setup)?):")
_ATTACHMENT = re.compile(r"(?:^|(?<=[。，,;\n]))\s*(?:附件|文件名|文件路径|文件列表|attachments?|file ?names?)\s*:[^。，,;\n]*")
_EXAMPLE = re.compile(r"(?:实例|样本|范例|举个例子|举例说明|案例|示例|样例|例子)(?:说明|内容|输入|如下)?\s*[:\n]|"
                      r"\b(?:sample|example|illustration)(?: text| input)?\s*:")
_BODY = re.compile(r"^## my request(?: for codex)?:[ \t]*", re.M)
_LINK_ACTION = re.compile(r"(?:(?:请|你|帮我|先|麻烦|直接|请你){0,4}(?:打开|查看|看一下|看看|看下|下载|安装|阅读|读一下|检查|浏览|总结|归纳|概括)|"
                          r"(?:please )?(?:open|read|review|check|inspect|install|download|summari[sz]e))\s*:?", re.I)
_ONE_LINK = re.compile(_LINK_ACTION.pattern + r"\s*(?:" + _URL.pattern + r")[。.]?", re.I)
_SELF = re.compile(
    r"(?<!帮)(?:我|我们|本人)(?:会|要|将|可以|想)?(?:来(?!自|说|看|请教|问|找)|自己|自行|亲自|负责|正在|刚刚)|"
    r"(?<!帮)(?:我|我们|本人)(?:会|将|刚|已|之前|刚才|曾经)(?:安装|运行|提交|发布|部署|下载|上传|调整|更新|执行|修改|修复|写|测试|合并|推送|处理|打开|备份)|"
    r"\b(?:i|we)(?:[']ll| will| am going to| are going to| have just| already| just| plan to)\b|\b(?:myself|ourselves)\b")


def request_text(message):
    """取得可归属的请求正文。保留在内存里做判断，不能记录或导出。"""
    text = _first({"messages": [message]})
    # 链接在净化器中整体移除。仅在“短动词 + 唯一链接”占满消息时保留载体。
    if _LINK_ACTION.fullmatch(text):
        original, _, cut = _read(message.get("content"), _FIRST_CHARS)
        if not cut and _ONE_LINK.fullmatch(original.strip()):
            text += " 指定链接"
    # 附件标题和编辑器上下文经常含有类似指令的文件名。只接收唯一的标准正文标记。
    if _ENVELOPE.match(text):
        parts = _BODY.split(text)
        if len(parts) != 2 or _PAYLOAD.search(parts[0]):
            return ""
        text = parts[1]
    text = _ATTACHMENT.sub("", text)
    if "." in text:
        # 仅当后接明确转换指令时保留文档类型，永不保留文件名或当中的动词。
        def mask_file(m):
            if m[1].lower() in ("doc", "docx", "odt", "rtf") and re.match(r"\s*(?:转成|转为|转换为|导出为)\s*pdf", m.string[m.end():]):
                return " 文档 "
            return " "
        text = _FILE.sub(mask_file, _RELATIVE_FILE.sub(mask_file, text))
    return _EXAMPLE.split(_PAYLOAD.split(text, maxsplit=1)[0], maxsplit=1)[0].strip()


def first_request(raw):
    """与分项使用同一首问边界。无文本来源返回 None；有首问但被屏蔽则为空串。"""
    if type(raw) is not dict or "settlement" in raw or type(raw.get("messages")) is not list:
        return None
    if _forwarded(raw):
        return ""
    for message in raw["messages"][:_MAX_MESSAGES]:
        if type(message) is not dict or message.get("role") != "user":
            continue
        if _forwarded(message) or message.get("_answer") or message.get("isMeta") or message.get("isCompactSummary"):
            return ""
        text, _, cut = _read(message.get("content"), _FIRST_CHARS)
        if cut or _PRIVATE.search(text) or _INJECTED.search(text):
            return ""
        return _CHANGE.split(request_text(message), maxsplit=1)[0].strip()
    return None


def _positive(text, *, discussions=None):
    """分离肯定动作与咨询。分组位置只在本机用于插回询问，不输出原句。"""
    groups, edits = [], []
    for sentence in _SENTENCE.split(re.sub(r"\bvs\.(?=\s)", "versus", text)):
        current = []
        blocked = False
        for part in _CLAUSE.split(sentence):
            part = part.strip()
            if not part or (blocked and not _RESUME.match(part)):
                continue
            denied = _DENIAL.search(part)
            # “check if”中的 if 是核查内容，不是“如果满足条件就执行”。
            if denied and denied[0] == "if" and detail.check(part):
                denied = _DENIAL.search(part, denied.end())
            blocked = bool(denied or _META.match(part) or _SELF.search(part))
            if not blocked and detail.discussion(part):
                if discussions is not None:
                    discussions.append((len(groups) + bool(current), part))
                blocked = bool(_ONLY_MENTION.search(part))
            elif not (blocked or _ONLY_MENTION.search(part) or detail.background(part)):
                _, actions = _segments(part)
                if actions:
                    edits.append(actions)
                if actions and not _MENTION.search(part):
                    current.append(actions)
                    continue
                blocked = not any(pattern.search(actions) for _, pattern in EDIT_RULES)
            else:
                blocked = True
            if current:
                groups.append("，".join(current))
                current = []
        if current:
            groups.append("，".join(current))
    return "\n".join(groups), "\n".join(edits)


def _instructions(raw):
    """逐轮返回普通指令和可供文稿规则检查的文字，二者均不允许输出或记录。"""
    if type(raw) is not dict or _forwarded(raw) or "settlement" in raw:
        return []
    messages = raw.get("messages")
    if not isinstance(messages, list):
        return []
    requests = []
    remaining = 32_768
    for message in messages[:_MAX_MESSAGES]:
        if type(message) is not dict or message.get("role") != "user":
            continue
        if message.get("_answer") or _forwarded(message) or message.get("isMeta") or message.get("isCompactSummary"):
            break
        if len(requests) >= 12 or remaining <= 0:
            break
        original, _, cut = _read(message.get("content"), min(_FIRST_CHARS, remaining))
        if cut or _PRIVATE.search(original) or _INJECTED.search(original):
            break
        remaining -= len(original)
        text = request_text(message)
        change = _CHANGE.search(text)
        if change:
            text = text[:change.start()].strip()
        if (_REVOKED.search(text) and not (detail.question(text) or detail.background(text) or _SELF.search(text))) or (
                requests and _DENIAL.match(re.sub(r"^(?:请|现在|这次|please )", "", text))):
            return []  # 后文可能撤销原要求，无法稳妥确定生效部分。
        if not text or (requests and not _EXTRA.match(text)):
            break
        requests.append(_positive(text))
        if change:
            break
    return requests


def _evidence(text, edits):
    found = {phrase for rules in _GROUPS for phrase, pattern in rules if pattern.search(text)}
    found.update(phrase for phrase, pattern in EDIT_RULES if pattern.search(edits))
    found.update(analysis_phrases(text))
    return found


def context_from_requests(requests: list[tuple[str, str]]) -> str:
    """区分首问和可归于同一任务的补充要求，不从其他字段反推。"""
    if not requests:
        return ""
    initial = _evidence(*requests[0])
    # 先做差集再按上限选句。首问因篇幅省略的要求也不能算成后来新增的。
    later = set()
    if len(requests) > 1:
        actions, edits = zip(*requests[1:])
        later = _evidence("\n".join(actions), "\n".join(edits)) - initial
    condense(initial)
    condense(later)
    selected = []
    for prefix, _, maximum, phrases in CONTEXT_TEMPLATES:
        available = later if prefix == "后续要求" else initial
        selected.append([phrase for phrase in phrases if phrase in available][:maximum])

    def render():
        return "".join(prefix + joiner.join(parts) + "。"
                       for parts, (prefix, joiner, _, _) in zip(selected, CONTEXT_TEMPLATES) if parts)

    story = render()
    # 优先保留每一组的核心条件，不从短语中间裁剪。
    while len(story) > _LIMIT and max(map(len, selected)) > 1:
        max(selected, key=len).pop()
        story = render()
    return story if valid_context(story) else ""


def describe_context(raw: dict) -> str:
    """仅描述可证实的要求。未观察到具体关系时留空。"""
    return context_from_requests(_instructions(raw))
