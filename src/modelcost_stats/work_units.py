"""仅从有归属的用户指令识别可单独验收的工作，保留动作和对象的局部关系。"""
from __future__ import annotations

from bisect import bisect_left
from dataclasses import dataclass, field
import re

from . import context_story as context
from . import request_detail as detail
from . import semantic_context as semantics
from .features import _FIRST_CHARS, _MAX_MESSAGES, _read
from .task_kind import _forwarded


_LIMIT = 64
_COMPARE_KEYS = {phrase: key for key, phrase in semantics._COMPARISONS.items()}
_TOTAL_KEYS = {phrase: key for key, phrase in semantics._TOTALS.items()}
_CHARTS = tuple((phrase, re.compile(words)) for phrase, words in (
    ("折线图", r"折线图|line (?:graph|plot|chart)"),
    ("柱状图", r"柱状图|柱形图|(?:column|bar) chart"),
    ("饼图", r"饼图|饼状图|pie chart"),
    ("散点图", r"散点图|scatter ?plot"),
    ("趋势图", r"趋势图|trend chart"),
))
_NO_CHART = re.compile(
    r"(?:不要|不需要|无需|取消|不用|不再|别)(?:再|画|绘制|提供|生成|加|做|制作|任何|输出){0,3}(?:图表|图)(?:了|片)?(?:$|[，,。;!?\n])|"
    r"\b(?:without|no|remove|omit|skip|drop|do not (?:include|draw|make)) (?:the |any )?(?:charts?|graphs?|plots?)\b")
_REVISE = re.compile(
    r"^(?:请|麻烦|这次|刚才|现在|上面|还是|你|这里|之前|再|先){0,3}(?:不对|有误|漏了|错了|搞错|改为|改成|换成|"
    r"修改一下|重新|更正|纠正|改一下|不是|我说的是)|^(?:please )?(?:change|replace|switch|correct|revise|instead)\b")
_VERIFY = re.compile(
    r"^(?:(?:还要|请|再|确认一下|帮我|也|还需|最后|补充|验收时|要|一下|并|继续)\s*){0,5}"
    r"(?:验证|核查|检查|核对|确认|验收|复查|复核|复测|实测|跑一下|测试|跑回归|重测|重新测试)|"
    r"^(?:(?:also|and|please|then|now) ){0,4}(?:check|verify|confirm|test|retest|validate|double.check)\b")
_REPLACE_ZH = re.compile(r"改成|改为|替换为|换成|换为|调整为|改用|而是")
_REPLACE = re.compile(_REPLACE_ZH.pattern + r"|\b(?:with|to)\b")
_EN_REPLACE = re.compile(r"\b(?:change|replace|switch)\b")
# 拆开显式并列工作，保留“新用户和老用户”“输入和返回值”等共同对象。
_JOIN = re.compile(
    r"[，\n]|(?:然后|并且|接着|并|再|以及|和)(?=按.{0,8}(?:汇总|统计)|比较|对比|修复|检查|测试|核对|提取|计算|绘制|画|生成|导出|编写|优化|调整|改进|更新|安装|配置|运行|启动|提交|推送|下载|上传|读取|打开|审查)|"
    r"\b(?:and|then) (?=compare|aggregate|summari[sz]e|plot|draw|fix|verify|test|calculate|extract|export|write|adjust|improve|run|download|upload|install|push|commit)\b")
_PIECES = re.compile("(" + _JOIN.pattern + ")")
_COUNT = re.compile(r"统计|计算|算出|测算|\b(?:compute|calculate|estimate|count)\b")
_CHECK_CUE = re.compile(r"核对|验证|检查|验收|核查|对照|确认|实测|覆盖|测试|确保|要求|应当|必须|\b(?:test|check|verify|confirm|ensure|validate|cover)\b")
_CHAT = re.compile(r"^(?:你好呀?|嗨|hello|hi|在吗|谢谢|好的?|行|继续|继续吧|进度如何|进度怎么样|好了吗|怎么样了|还在吗|完成了吗|ok|thanks|continue|go on|any updates?)[。!?.\s]*$")


# 这些短语补足仅有动作类别时无法识别的对象。更具体的任务关系优先。
def _item(action, phrase, zh, en):
    label, regex = semantics.rule(phrase, zh, en)
    return action, label, regex


_SIMPLE = (
    _item("revise", "清理表格中的重复记录", r"(?:清理|删除|去掉|移除).{0,8}(?:表格|工作表|csv|excel).{0,6}重复(?:行|记录|项|数据)",
          r"remove duplicate (?:rows?|records?) (?:from|in).{0,12}(?:table|spreadsheet|csv)"),
    _item("revise", "为文档补充目录", r"(?:文档|报告|论文).{0,10}(?:加|补|创建|插入|生成).{0,6}目录", r"add (?:a )?table of contents"),
    _item("execute", "部署网站", r"(?:部署|上线).{0,9}(?:网站|网页|站点|官网)|(?:把|将)(?:网站|站点|官网)(?:直接)?(?:上线|部署)$",
          r"deploy.{0,20}(?:website|site|web app)"),
    _item("execute", "打包软件", r"打包.{0,9}(?:软件|客户端|程序|安装包)|(?:生成|构建|制作).{0,10}安装包", r"(?:build|create).{0,15}installer|package (?:the )?app"),
    _item("optimize", "优化网页加载速度", r"(?:加快|优化|提高|改善|提升).{0,8}(?:网页|页面|网站).{0,8}(?:加载|速度|打开时间)", r"(?:improve|optimi[sz]e).{0,10}(?:page|website) (?:load|speed)"),
    _item("translate", "为网站增加英文版", r"(?:网站|页面|网页|站点|官网).{0,8}(?:做|加|翻译|提供|制作|支持).{0,4}英文版", r"(?:add|create).{0,8}english version.{0,10}(?:website|site)"),
    _item("fix", "修复登录功能", r"(?:修复|修好|解决).{0,8}登录(?:功能|问题|异常|故障)?(?:$|[，\s])",
          r"(?:fix|repair).{0,12}(?:login|log.in|sign.in|authentication)(?: (?:page|flow|issue))?"),
    _item("fix", "修复数据导入故障", r"(?:修复|解决).{0,12}导入.{0,6}(?:错误|失败|问题|报错)", r"fix.{0,14}import (?:errors?|failures?)"),
    _item("fix", "修复页面显示异常", r"(?:修复|解决).{0,12}(?:页面|界面|布局).{0,6}(?:错位|遮挡|显示异常|白屏|重叠)",
          r"fix.{0,12}(?:layout|display|rendering) (?:issues?|bugs?)"),
    _item("create", "开发登录功能", r"(?:实现|新增|添加|开发).{0,8}登录功能", r"(?:implement|add|build).{0,12}(?:login|sign.in)"),
    _item("create", "编写单元测试", r"(?:编写|写|补充|添加|补上|新增|补).{0,10}(?:单测|单元测试)", r"(?:write|add|create).{0,14}unit tests?"),
    _item("test", "执行回归测试", r"(?:运行|跑|重跑|做|执行|完成).{0,12}回归测试", r"(?:run|perform|repeat).{0,12}regression tests?"),
    _item("test", "验证登录流程", r"(?:验证|检查|测试|复测|实测|确认).{0,8}(?:登录流程|登录功能|登录是否|能否登录|可以登录|登录正常|登录成功|登录$)",
          r"(?:test|retest|verify|check).{0,20}(?:login|sign.in|authentication)"),
    _item("test", "检查旧版客户端能否正常使用", r"(?:验证|检查|测试|确认).{0,10}(?:旧客户端|旧版客户端|老客户端).{0,10}(?:能用|可用|兼容|正常|可以|仍能)",
          r"(?:check|verify|test).{0,20}(?:older|old|legacy) clients?"),
    _item("diagnose", "排查登录失败的原因", r"(?:排查|诊断|定位|查明).{0,10}(?:登录失败|无法登录|认证失败)",
          r"(?:diagnose|troubleshoot|debug).{0,14}(?:login|authentication)"),
    _item("review", "审查代码改动", r"(?:审查|审阅|复核|评审).{0,10}(?:源码|代码|补丁|改动|合并请求)", r"(?:review|audit).{0,12}(?:code|patch|pull request)"),
    _item("review", "核查引用来源", r"(?:核对|检查|核查|核实|验证|复核).{0,10}(?:引用|引文|参考文献)(?:来源|出处|真实性)?", r"(?:check|review|verify).{0,12}(?:citations?|references?)"),
    _item("review", "审阅论文内容", r"(?:评审|审阅|审查|审读).{0,10}(?:论文|研究稿件)", r"(?:review|critique).{0,15}(?:paper|manuscript)"),
    _item("search", "检索相关研究文献", r"(?:检索|查找|搜索|收集|查阅|搜集).{0,18}(?:文献|论文|研究资料)", r"(?:search|find|collect).{0,20}(?:papers|studies|literature)"),
    _item("create", "撰写研究报告", r"(?:撰写|编写|生成|写).{0,8}(?:研究|调研|实验)报告", r"(?:draft|write|prepare).{0,12}research report"),
    _item("create", "编写演示文稿", r"(?:制作|生成|做|编写).{0,10}(?:ppt|演示文稿|幻灯片)", r"(?:make|create|prepare).{0,12}(?:slides|presentation)"),
    _item("create", "起草邮件正文", r"(?:起草|拟写|写|拟).{0,12}(?:邮件|电子邮件)", r"(?:draft|compose|write).{0,12}e?mail"),
    _item("revise", "调整文稿排版", r"(?:调整|优化|修改|统一).{0,12}(?:文稿|文档|论文|报告).{0,12}(?:排版|版式|格式)",
          r"(?:adjust|fix|change|revise).{0,15}(?:document|report) (?:layout|formatting)"),
    _item("plan", "制定学习计划", r"(?:规划|制定|安排|设计).{0,10}(?:学习计划|复习计划|备考计划)", r"(?:design|create|plan).{0,15}study (?:plan|schedule)"),
    _item("create", "编写批量导入表格的脚本", r"(?:编写|开发|写).{0,10}脚本.{0,10}批量导入.{0,6}(?:表格|csv|excel)",
          r"(?:write|create).{0,12}script.{0,12}import.{0,12}(?:spreadsheets|csv files)"),
    _item("summarize", "概括报告的主要内容", r"(?:总结|概括|提炼).{0,10}报告", r"summari[sz]e.{0,14}report"),
    _item("summarize", "概括文档的主要内容", r"(?:总结|概括|提炼).{0,10}文档", r"summari[sz]e.{0,14}document"),
    _item("summarize", "概括文章主要内容", r"(?:总结|概括|提炼).{0,10}(?:文章|长文|全文)(?:内容|要点|主要内容)?", r"summari[sz]e.{0,14}(?:article|text)"),
    _item("classify", "对用户反馈进行分类", r"(?:用户反馈|评论|评价).{0,10}(?:分类|归类|分组)|(?:分类|归类).{0,8}(?:反馈|评论)",
          r"(?:classify|group|categori[sz]e).{0,14}(?:feedback|comments|reviews)"),
    _item("merge", "合并多份表格", r"(?:合并|拼接).{0,12}(?:表格|工作表|工作簿|电子表格|csv|excel)", r"(?:merge|combine).{0,18}(?:spreadsheets|tables|worksheets|csv files)"),
    _item("optimize", "降低内存占用", r"(?:减少|降低|优化|控制).{0,8}内存(?:占用|消耗|用量)", r"(?:reduce|optimi[sz]e).{0,12}memory usage"),
    _item("optimize", "缩短接口响应时间", r"(?:降低|缩短|优化).{0,8}(?:接口|api|请求).{0,5}(?:响应时间|延迟|时延)", r"(?:reduce|improve).{0,10}(?:api|request) latency"),
    _item("recommend", "根据比较结果推荐方案", r"(?:比较|对比).{0,15}方案.{0,16}(?:推荐|首选|优先选择)", r"compare.{0,12}options.{0,22}recommend"),
)
_ADVICE = (
    _item("plan", "制定磁盘空间清理方案", r"(?:给|生成|设计|写|列|制定|做).{0,14}清理.{0,8}(?:磁盘|硬盘|[a-z]盘).{0,6}方案",
          r"(?:create|give|design).{0,16}disk cleanup plan"),
    _item("plan", "制定数据迁移方案", r"(?:制定|设计|编写|给出).{0,10}(?:数据|历史记录|数据库)?迁移方案", r"(?:design|create|write|draft).{0,15}migration plan"),
    _item("plan", "拟定实验方案", r"(?:制定|设计|撰写|拟定).{0,10}(?:实验方案|实验计划)", r"(?:design|plan).{0,12}(?:experiment|study)"),
    _item("explain", "解释数据迁移方法", r"(?:讲解|解释|说明|如何|怎么).{0,15}迁移.{0,8}(?:数据|历史记录|数据库)", r"(?:explain|how to).{0,18}migrat.{0,15}(?:data|history|records)"),
    _item("explain", "说明登录失败的原因", r"(?:解释|说明|为什么|为何).{0,14}(?:登录失败|无法登录|认证失败)",
          r"(?:explain|why).{0,20}(?:login|authentication).{0,10}(?:fail|error)"),
)
# 优先选择明确对象。只有局部没有可直接识别的关系，才用动作和材料补足。
_OBJECTS = (
    semantics.rule("文稿", r"文稿|稿子", r"manuscripts?|drafts?"),
    semantics.rule("简历", r"简历", r"resumes?|cv"),
    semantics.rule("研究选题", r"研究选题|科研选题|研究方向", r"research topics?"),
    semantics.rule("动画效果", r"动画效果|动画|动效", r"animations?"),
    semantics.rule("网页表单", r"网页表单|申请表单", r"web forms?"),
    semantics.rule("智能助手", r"智能助手|智能体", r"assistants?|agents?"),
    semantics.rule("操作日志", r"运行日志|操作日志|访问日志", r"(?:access|activity|runtime) logs?"),
    semantics.rule("应用配置", r"配置文件|软件配置|运行配置", r"config(?:uration)? files?"),
    semantics.rule("模型额度", r"用量额度|可用额度|剩余额度|额度限制|配额", r"quota|usage limits?"),
    semantics.rule("提示词", r"提示词|系统提示语", r"prompts?"),
    semantics.rule("会话记录", r"历史会话|聊天记录|会话记录|对话记录", r"(?:chat|session|conversation) history"),
    semantics.rule("实验报告", r"实验报告|实验记录表", r"(?:lab|experiment) report"),
    semantics.rule("项目材料", r"项目材料|提交材料|申报材料", r"project materials?"),
    semantics.rule("音频", r"音频|录音", r"recordings?|audio"),
    semantics.rule("截图", r"截图|截屏", r"screenshots?"),
    semantics.rule("邮件", r"邮件|电子邮件", r"e-?mails?"),
    semantics.rule("网页", r"网页(?!布局|交互|按钮)", r"web pages?"),
    semantics.rule("应用界面", r"侧边栏|交互界面|工具栏|菜单栏|选项卡", r"sidebars?|toolbars?|menu bars?"),
    semantics.rule("压缩包", r"压缩包|压缩文件", r"zip (?:archives?|files?)"),
    semantics.rule("模型", r"模型(?!训练|推理|费用|用量|评测|额度|比较|价格)", r"models?"),
    semantics.rule("文件", r"文件(?!夹|名|格式|类型|系统|路径|包|大小)", r"files?"),
    semantics.rule("项目", r"项目(?!材料|申报|说明|名称|计划|介绍|管理|设置|目录|数据|文件|仓库)", r"projects?"),
    semantics.rule("助手技能", r"智能体技能|助手技能|(?<![a-z])skills?(?![a-z])", r"skills?"),
    semantics.rule("技术方案", r"技术方案|实施方案|解决方案", r"technical (?:proposal|solution)"),
    semantics.rule("作业要求", r"作业要求|任务要求|题目要求", r"assignment requirements?"),
    semantics.rule("文档排版", r"(?:文档|报告|稿件|文章|论文)?(?:的)?(?:排版|版式|页眉|页脚)", r"(?:document|page) (?:layout|formatting)"),
    semantics.rule("页面交互", r"(?:页面|网页|界面)(?:的)?(?:交互|操作|按钮)|交互流程", r"(?:page|interface|ui) (?:interaction|controls?)"),
    semantics.rule("页面布局", r"(?:页面|网页|界面)(?:的)?布局", r"(?:page|interface|ui) layout"),
    semantics.rule("应用设置", r"应用设置|系统设置|软件设置|偏好设置", r"(?:app|system|software) settings"),
    semantics.rule("模型训练", r"模型训练(?!数据|记录|日志|材料)|训练模型|训练流程|训练进度", r"model training|training (?:process|loop|progress)"),
    semantics.rule("模型推理", r"模型推理|推理速度|推理性能", r"(?:model )?inference"),
    semantics.rule("模型评测", r"模型评测|评测模型|性能评测|基准测试", r"(?:model )?benchmarks?|model evaluation"),
    semantics.rule("学习计划", r"学习计划|复习计划|备考计划", r"study (?:plan|schedule)"),
    semantics.rule("课程习题", r"习题|练习题|题目|试题|考试题|作业题", r"exercises?|practice (?:problems|questions)"),
    semantics.rule("解题步骤", r"解题思路|解题步骤|解法|求解过程", r"solution steps|problem.solving process"),
    semantics.rule("课程笔记", r"课程笔记|课堂笔记|学习笔记|复习笔记", r"(?:class|lecture|course) notes"),
    semantics.rule("课程材料", r"讲义|教案|教材|教学材料|课件|课程资料", r"course materials?|lecture slides?|lesson plans?"),
    semantics.rule("实验数据", r"实验数据|实验记录|实验结果", r"experiment(?:al)? (?:data|results|records)"),
    semantics.rule("实验方案", r"实验设计|实验方案|实验计划", r"experiment(?:al)? (?:design|plan)"),
    semantics.rule("研究方法", r"研究方法|实验方法|分析方法", r"research methods?|methodology"),
    semantics.rule("磁盘空间", r"磁盘空间|硬盘空间|存储空间|[a-z]盘空间", r"disk (?:space|usage)"),
    semantics.rule("桌面文件", r"桌面(?:上)?(?:的)?文件(?!夹)", r"desktop files|files on (?:my |the )?desktop"),
    semantics.rule("文件夹", r"文件夹|目录结构|文件目录", r"folders?|directories"),
    semantics.rule("网络连接", r"网络连接|网络故障|网络异常|断网|网速", r"network (?:connectivity|connection|issues?)"),
    semantics.rule("代理设置", r"代理设置|网络代理|代理配置|系统代理", r"proxy (?:settings|configuration)"),
    semantics.rule("浏览器插件", r"浏览器(?:插件|扩展)", r"browser (?:plugins?|extensions?)"),
    semantics.rule("代码仓库", r"代码仓库|仓库|代码库", r"repositories|repository|repo"),
    semantics.rule("代码改动", r"合并请求|拉取请求|代码改动|补丁|代码变更", r"pull requests?|merge requests?|patch(?:es)?|code changes?"),
    semantics.rule("技术文档", r"技术文档|使用指南|说明文档|readme", r"readme|user guide|documentation"),
    semantics.rule("版本发布", r"发版|发布版本|版本发布", r"release process"),
    semantics.rule("测试用例", r"测试用例|回归用例|单测|单元测试", r"test cases?|unit tests?"),
    semantics.rule("故障日志", r"错误日志|故障日志|报错日志", r"error logs?"),
    semantics.rule("网站", r"网站|官网|站点", r"websites?"),
    semantics.rule("插件", r"插件|扩展程序", r"plugins?|extensions?"),
    semantics.rule("软件依赖", r"依赖包|软件依赖|依赖项|依赖库", r"dependencies|packages?"),
    semantics.rule("图标", r"图标", r"icons?"),
    semantics.rule("图片", r"照片|图像|图片|插画|配图", r"pictures?|illustrations?|images?"),
    semantics.rule("视频", r"视频", r"videos?"),
    semantics.rule("数据集", r"数据集|训练集|测试集|语料", r"datasets?|corpus"),
    semantics.rule("模型用量", r"用量|消耗量", r"token usage|usage statistics"),
    semantics.rule("模型费用", r"模型费用|计费|价格表|成本统计|账单", r"model costs?|billing|pricing"),
    semantics.rule("文字内容", r"文案|原文|这段话|文字内容", r"text|copywriting"),
    semantics.rule("程序代码", r"源码|代码|源程序", r"source code|codebase|code"),
    semantics.rule("脚本", r"脚本", r"scripts?"),
    semantics.rule("接口", r"接口|端点", r"api|endpoints?"),
    semantics.rule("数据库", r"数据库|数据表", r"database|data table"),
    semantics.rule("命令行工具", r"命令行工具|终端工具", r"command.line tools?|cli"),
    semantics.rule("应用界面", r"页面|网页|界面|侧栏|按钮|弹窗", r"ui|user interface|web page"),
    semantics.rule("演示文稿", r"幻灯片|演示稿|演示文稿|ppt", r"slides?|presentation"),
    semantics.rule("软件", r"软件|应用程序|客户端", r"software|application|desktop client"),
    semantics.rule("报告", r"报告", r"report"),
    semantics.rule("论文", r"论文", r"paper|manuscript"),
    semantics.rule("文章", r"文章|原稿|稿件|长文", r"article|draft"),
    semantics.rule("文档", r"文档", r"document"),
)
_VERBS = (
    _item("review", "检查", r"检查|核查|核对|审查|审阅|审核|复查|核实|查看|检验|评审|看看|看一下|看一看|看下", r"review|check|inspect|audit|verify"),
    _item("revise", "调整", r"修改|修订|更改|调整|重构|更新|改进版式|改一下|改下|完善", r"revise|edit|adjust|change|refactor|update"),
    _item("optimize", "优化", r"优化|改进|加速|改善|提速", r"optimi[sz]e|improve|speed up"),
    _item("fix", "修复", r"修复|修正|修好", r"fix|repair"),
    _item("diagnose", "排查", r"排查|诊断|调试", r"diagnose|troubleshoot|debug"),
    _item("test", "测试", r"测试|实测|验证|复测", r"test|retest|validate"),
    _item("analyze", "分析", r"分析|评估|研究一下", r"analy[sz]e|evaluate|assess"),
    _item("create", "编写", r"编写|撰写|起草|写一|写个", r"write|draft"),
    _item("create", "开发", r"开发|实现|搭建|构建", r"develop|implement|build"),
    _item("create", "制作", r"创建|制作|新建|生成|设计|做一份|做个|做一个|搞一个|搞个", r"create|make|generate|design"),
    _item("search", "查找", r"查找|搜索|检索|搜集|查阅|找一找|找一下|搜一下|查一下|查一查", r"find|search|locate"),
    _item("summarize", "总结", r"总结|概括|归纳|提炼|梳理", r"summari[sz]e|outline"),
    _item("extract", "提取", r"提取|抽取|识别", r"extract|parse"),
    _item("compare", "比较", r"比较|对比|对照", r"compare|contrast"),
    _item("plan", "规划", r"规划|制定|拟定", r"plan|schedule"),
    _item("recommend", "推荐", r"推荐|选出", r"recommend|suggest"),
    _item("execute", "部署", r"部署(?!方案|流程|教程|指南|计划)", r"deploy"),
    _item("execute", "安装", r"安装(?!包|程序)", r"install"),
    _item("execute", "备份", r"备份", r"back up"),
    _item("execute", "清理", r"清理|清空", r"clean up|clear"),
    _item("execute", "配置", r"配置(?!文件|项)", r"configure|set up"),
    _item("execute", "运行", r"运行|启动|执行", r"run|launch|execute"),
    _item("execute", "整理", r"整理|归档", r"organi[sz]e|archive"),
    _item("convert", "导出", r"导出", r"export"),
    _item("search", "查找", r"查查|找找|搜搜|查下|找下|查一查|搜一搜|搜下|寻找|找到|帮我找|查询|搜索一下", r"look up|look for|search for|retrieve"),
    _item("review", "评阅", r"点评|评价|批改|打分|审稿|评分", r"critique|grade|rate"),
    _item("execute", "下载", r"下载(?!中|量|链接|地址|文件夹|速度|失败|错误|完成|的)", r"download"),
    _item("execute", "上传", r"上传(?!中|速度|失败|错误|完成|的)", r"upload"),
    _item("execute", "打开", r"打开(?!速度|时间|失败|的)", r"open"),
    _item("execute", "读取", r"读取|查阅", r"read"),
    _item("execute", "升级", r"升级(?!方案|指南|计划|后|的)", r"upgrade"),
    _item("execute", "同步", r"同步(?!到|中|时|的)", r"sync|synchroni[sz]e"),
    _item("convert", "转换", r"转换|转成|转为", r"convert"),
)
_TRANSFORM = (
    _item("explain", "讲解", r"^(?:请|帮我|请你|只|仅|需要|需){0,4}(?:解释|讲解|说明)", r"^(?:(?:please|just|only) ){0,3}(?:explain|describe)"),
    _item("translate", "翻译", r"^(?:请|帮我|请你|把|将){0,3}翻译", r"^(?:please )?translate"),
    _item("revise", "润色", r"^(?:请|帮我|请你){0,3}(?:润色|改写|重写|校对)", r"^(?:please )?(?:polish|rewrite|proofread)"),
)


# 宽泛的材料标签可供叙述，不能接在任意动词后面（例如“安装文档”）。
_TECH = {"软件", "插件", "浏览器插件", "助手技能", "软件依赖", "命令行工具", "项目"}
_MEDIA = {"图片", "图标", "截图", "视频", "音频", "压缩包", "数据集", "文件", "网页", "报告", "文档", "论文", "演示文稿", "表格", "电子表格"}
_COMPATIBLE = {
    "安装": _TECH, "升级": _TECH, "部署": _TECH | {"网站", "网页", "接口", "模型", "数据库"},
    "开发": _TECH | {"网站", "网页", "脚本", "接口", "应用界面", "页面交互", "数据库", "模型"},
    "配置": _TECH | {"接口", "数据库", "网络连接", "代理设置", "应用设置", "模型"},
    "运行": _TECH | {"脚本", "测试用例", "程序代码", "模型", "模型训练", "模型推理", "模型评测"},
    "测试": _TECH | {"脚本", "接口", "网络连接", "数据库", "模型", "应用界面", "网站", "页面交互", "网页"},
    "排查": _TECH | {"脚本", "接口", "网络连接", "数据库", "程序代码", "故障日志", "应用界面", "网站", "网页"},
    "修复": _TECH | {"脚本", "接口", "网络连接", "数据库", "程序代码", "应用界面", "页面布局", "页面交互", "网站", "网页"},
    "编写": {"文稿", "脚本", "测试用例", "技术文档", "程序代码", "报告", "文档", "课程笔记", "课程材料", "文字内容", "论文",
           "文章", "邮件", "提示词", "实验报告", "学习计划", "实验方案", "技术方案", "项目计划书", "插件", "助手技能"},
    "下载": _TECH | _MEDIA, "上传": _MEDIA | {"程序代码", "脚本", "项目材料", "实验数据"},
    "打开": _TECH | _MEDIA | {"网站", "文件夹", "应用界面"},
    "读取": _MEDIA | {"会话记录", "故障日志", "实验数据", "应用配置", "程序代码", "邮件"},
    "转换": _MEDIA, "同步": {"文件夹", "文件", "应用设置", "应用配置", "代码仓库", "会话记录", "数据集"},
    "推荐": _TECH | {"学习计划", "课程材料", "技术方案", "模型", "研究选题", "论文", "文章", "网站", "脚本"},
    "清理": {"磁盘空间", "文件夹", "桌面文件", "文件", "数据集", "会话记录", "代码仓库", "项目", "压缩包"},
    "评阅": {"文稿", "论文", "文章", "文档", "报告", "课程材料", "实验报告", "演示文稿", "程序代码", "课程习题"},
}


def _fallback(part, rules=_VERBS):
    # 只允许一个近邻对象。动词必须独立于对象，不把“安装包”“配置文件”当成要求。
    for action, verb, trigger in rules:
        found = trigger.search(part)
        if not found:
            continue
        options = []
        for label, pattern in _OBJECTS:
            if verb in _COMPATIBLE and label not in _COMPATIBLE[verb]:
                continue
            hit = pattern.search(part)
            if not hit:
                continue
            if hit.start() >= found.end():
                distance = hit.start() - found.end()
            elif hit.end() <= found.start() and re.search(r"把|将|对|给|为", part[:hit.start()]):
                distance = found.start() - hit.end()
            else:
                continue
            bridge = part[min(found.end(), hit.end()):max(found.start(), hit.start())]
            if re.search(r"(?:为了|之前|而非|提到|涉及|示例|例如|关于|引用|已经|找到的|的说明|的记录|以前|而不|只是|用来|用于|需要|\b(?:instead|before|using|for|from|about|mentioning)\b)", bridge):
                continue
            if distance <= (36 if found.group().isascii() else 12):
                options.append((distance, -len(hit.group()), label))
        if options:
            return action, verb + min(options)[2]
    return None


# 匹配的是受控短语本身，不检查私有名称或代码来推断动作。
_ACTION_RULES = (
    ("execute", "部署|备份|更新软件|接续模型训练|迁移后|继续|同步已有"),
    ("merge", "合并"), ("revise", "清理表格"), ("create", "补充单元测试|补充回归用例"),
    ("compare", "比较|对照同类"), ("calculate", "统计每|核算"), ("summarize", "汇总|整理纪要|压缩成摘要"),
    ("classify", "分类|归类|按优先级|按文件类型"), ("revise", "修改|修订|润色|调整|回应评审"),
    ("translate", "译成"), ("test", "测试|验证"), ("review", "核查|核对|逐条对应"),
    ("diagnose", "故障的原因|排查"), ("fix", "修复"), ("optimize", "优化"),
    ("extract", "提取|识别成可编辑"), ("convert", "转换|导出|转成|编排成"),
)
_ACTION = tuple((name, re.compile(pattern)) for name, pattern in _ACTION_RULES)


def _action(phrase):
    if phrase in _COMPARE_KEYS:
        return "compare"
    if phrase in _TOTAL_KEYS:
        return "summarize"
    return next((name for name, pattern in _ACTION if pattern.search(phrase)), "create")


@dataclass
class _Unit:
    role: str
    action: str
    phrase: str
    details: list[str] = field(default_factory=list)
    segment: int = 0  # 只在内存中区分明确换题，不发送会话索引。

    def attach(self, phrase):
        if phrase not in self.details and phrase not in self.phrase and len(self.details) < 8:
            self.details.append(phrase)

    def row(self):
        return [self.role, self.action, "，".join((self.phrase, *self.details)) + "。"]


# 与首问统计共用同一套任务类型词表，但绝不把后续要求写回首问字段。
_GENERAL_ACTIONS = {
    "feature": "create", "bugfix": "fix", "refactor": "revise", "test": "create",
    "docs": "revise", "tooling": "execute", "writing_draft": "create", "writing_edit": "revise",
    "translation": "translate", "research_search": "search", "research_synthesis": "summarize",
    "fact_check": "review", "data_cleaning": "revise", "data_analysis": "analyze",
    "data_visualization": "create", "visual_design": "create", "media_editing": "revise",
    "product_design": "create", "office_document": "create", "office_workflow": "execute",
    "content_operation": "plan", "support_case": "execute", "project_planning": "plan",
    "learning_material": "create", "learning_support": "explain",
    "debug": "diagnose", "code_review": "review", "test_run": "test", "migrate": "execute",
    "train": "execute", "optimize": "optimize", "deploy": "execute",
}
_DIRECT = re.compile(
    r"^(?:请|帮我|麻烦|现在|下一步|直接|你|给我|先|然后|接下来|再|顺便|继续|也|能否|能不能|来){0,5}"
    r"(?:把|将|看看|看一下|检查|修复|写|做|搞|核实|比较|对比|修改|整理|绘制|优化|分析|补充|生成|查找|开发|"
    r"提供|实施|执行|运行|增加|添加|新增|实现|安装|配置|调整|更新|设计|制作|测试|查一下|搜索|部署|做一下|"
    r"完善|排查|检索|总结|重构|合并|导出|发布|编写|统计|计算|清理|帮忙|确认|查阅|训练|查查)|"
    r"^(?:(?:please|now|then|also|next|can you|could you) ){0,4}(?:fix|implement|write|create|"
    r"add|build|deploy|adjust|check|update|test|summarize|review|search|compare|verify|clean|run|develop|prepare)\b")


_FIND = tuple(rule for rule in _VERBS if rule[0] in ("search", "recommend"))


def _discussion(part, image):
    # 先判查找/推荐等用户明确指定的操作，不能把“查查有没有论文”写成解答论文问题。
    if not detail.background(part) and detail.finding(part):
        found = detail.specific(part)
        if found and found[0] in ("search", "review", "recommend"):
            return found
        if not detail.check(part):
            return _fallback(part, _FIND)
    return detail.inquiry(part) or detail.reference(part, image)


def _general_work(part):
    # 最后才退到已有分类。单独的主题名、示例、咨询和验收条件都不能产生操作。
    if not part or context._MENTION.search(part) or context._ONLY_MENTION.search(part) or detail.question(part):
        return None
    if re.search(r"(?:用于|为了|用来|引用|提到|写着|名称|文件名|部署在|训练日志|训练数据|训练材料|训练过程|训练结果|部署文档)|\b(?:named|mentions?|for training|training logs?)\b", part):
        return None
    if re.search(r"已(?:上线|合并|发布|发版|推送|部署|安装|迁移|训练)|发版(?:说明|时间|计划|记录|日期)|发布说明", part):
        return None
    if re.search(r"(?:安装|部署|发布|运行|合并|训练|上传|下载).{0,12}(?:的|后|时|了|之前|成功|失败|状态|异常|错误|进度|过程|说明|结果|文档|教程|指南|记录|日志)", part):
        return None
    from .narrative import _GOALS, _WORK
    from .task_kind import _rules
    for kind, labels in (("kind", _WORK), ("goal", _GOALS)):
        for key, label in labels.items():
            if key == "train" and not re.search(r"(?:^|请|帮我|继续|开始|使用|进行|启动|用来|重新|来)(?:训练|微调|蒸馏)|\b(?:train|fine.tune|retrain)\b", part):
                continue
            if key == "migrate" and not re.search(r"迁移到|^(?:请|把|将|帮我|现在|继续|先){0,4}(?:迁移|移植|适配)|\b(?:migrate|upgrade|port)\b", part):
                continue
            if _rules[kind]["task_" + kind + "_" + key].search(part):
                return _GENERAL_ACTIONS[key], label
    return None


def _locate(part, general, image):
    """优先选择明确关系。背景、咨询、执行、查验不能因共用一个动词而串类。"""
    if not part or context._META.match(part) or context._SELF.search(part):
        return []
    if detail.background(part):
        return []
    target = detail.outer(part)
    if target:
        return [target]
    if detail.question(part) and "清理" in part and "方案" in part and not detail.check(part):
        planned = detail.specific(part)
        if planned and planned[0] == "plan":
            return [planned]
    if detail.question(part) and not detail.check(part):
        return [(a, s) for a, s, p in _SIMPLE if a == "plan" and p.search(part)]
    if detail.check(part):
        enquiry = detail.inquiry(part)
        if enquiry:
            return [enquiry]
    changes = list(detail.repository(part))
    if changes:
        return changes
    target = detail.specific(part) or detail.reference(part, image)
    if target:
        return [target]
    for action, phrase, pattern in _SIMPLE:
        if pattern.search(part):
            return [(action, phrase)]
    target = _fallback(part) or (general and _general_work(part))
    return [target] if target else []


def _matches(text, image=False):
    """按证据在句中的位置返回关系。短语来自固定词表，不拼接正则捕获。"""
    discussions = []
    normal, edits = context._positive(text, discussions=discussions)
    hits, covered = [], []
    for phrase, pattern in semantics.EDIT_RULES:
        if pattern.search(edits):
            visible = pattern.search(normal)
            hits.append((visible.start() if visible else -1, "work", _action(phrase), phrase))
    for group, rules in zip(("work", "output", "check"), context._GROUPS):
        for phrase, pattern in rules:
            for match in pattern.finditer(normal):
                # 宽规则可能从前一分句的“测试环境”开始匹配。能在当前分句内确认就用较近的依据。
                boundary = normal.rfind("，", match.start(), match.end())
                if boundary >= 0:
                    match = pattern.search(normal, boundary + 1, match.end()) or match
                if group == "work":
                    covered.append((match.start(), match.end()))
                if phrase == "检索相关研究并撰写文献综述":
                    hits.append((match.start(), "work", "search", "检索相关研究文献"))
                    hits.append((match.end() - 1, "work", "create", "撰写文献综述"))
                else:
                    hits.append((match.start(), group, _action(phrase) if group == "work" else "", phrase))
    starts = sorted(at for at, kind, _, _ in hits if kind == "work")
    details = sorted(at for at, kind, _, _ in hits if kind != "work")
    covered.sort(reverse=True)
    span_end = 0
    offset = 0
    for index, part in enumerate(_PIECES.split(normal)):
        end = offset + len(part)
        if part and index % 2 == 0:
            first = bisect_left(starts, offset)
            while covered and covered[-1][0] <= offset:
                span_end = max(span_end, covered.pop()[1])
            known = (first < len(starts) and starts[first] < end) or offset < span_end
            for phrase in semantics.analysis_phrases(part):
                action = _action(phrase) if phrase in _COMPARE_KEYS or phrase in _TOTAL_KEYS else "analyze"
                if action == "analyze" and _COUNT.search(part):
                    action, phrase = "calculate", "计算" + phrase[2:]
                hits.append((offset, "work", action, phrase))
                known = True
            if not known:
                # 只在条件前面寻找遗漏的动作，条件自身的“核对”“导出”不重复成项。
                extra = bisect_left(details, offset)
                if extra < len(details):
                    part = part[:details[extra] - offset]
                for action, phrase in _locate(part, not starts and not details, image):
                    hits.append((offset, "work", action, phrase))
        offset = end
    if discussions:
        # 被分离的询问按原位置插回；不接收前后动作的交付条件。
        offsets = [0] + [m.end() for m in re.finditer("\n", normal)] + [len(normal) + 1]
        queries = []
        for index, part in discussions:
            target = _discussion(part, image)
            if target:
                queries.append((offsets[index], "work", *target))
        hits = queries + hits
    if not any(group == "work" for _, group, _, _ in hits) and not (
            detail.background(text) or
            context._DENIAL.search(text) or context._META.match(text) or context._SELF.search(text)
            or re.search(r"样例|示例|举例|例子|案例|此前|曾经|已经|\b(?:sample|example|previously|already)\b", text)):
        for action, phrase, pattern in _ADVICE:
            if pattern.search(text):
                hits.append((0, "work", action, phrase))
                break
        else:
            target = _fallback(re.split("[,，:]", text, maxsplit=1)[0], _TRANSFORM)
            if target:
                hits.append((-1, "work", *target))
    return sorted(hits, key=lambda hit: hit[0])


def _work(text, role, change=None, *, image=False):
    units = [change] if change else []
    for _, group, action, phrase in _matches(text, image):
        if group == "work":
            units.append(_Unit(role, action, phrase))
        elif units:
            if phrase == "将结果整理成表格" and "电子表格" in units[-1].phrase:
                continue
            units[-1].attach(phrase)
        elif group == "check" and _CHECK_CUE.search(text):
            units.append(_Unit(role, "test" if "测试" in phrase or "验证" in phrase else "review", phrase))
        elif group == "output" and phrase.startswith(("绘制", "将结果整理成表格", "提供可继续编辑")):
            units.append(_Unit(role, "create", phrase))
    for unit in units:
        details = set(unit.details)
        semantics.condense(details)
        unit.details = [p for p in unit.details if p in details] + sorted(details.difference(unit.details))
    return units


def _replacement(text, history):
    """只对当前任务内可唯一定位的旧指标或分组做替换，绝不跨换题边界。"""
    if not _REVISE.search(text) and not _REPLACE_ZH.search(text):
        return None
    if (context._ONLY_MENTION.search(text) or context._META.match(text) or context._SELF.search(text)
            or detail.background(text) or detail.question(text) or detail.check(text)):
        return None
    if context._DENIAL.search(text) and not re.search(r"不是.+而是", text):
        return None
    if _EN_REPLACE.search(text):
        text = _EN_REPLACE.split(text, maxsplit=1)[1]
    halves = _REPLACE.split(text, maxsplit=1)
    if len(halves) != 2:
        return None
    # 明确的新对象优先。只有省略对象时才从上文补齐。
    explicit = list(semantics.analysis_phrases(halves[1]))
    if explicit:
        history.clear()
        if len(explicit) == 1 and (explicit[0] in _COMPARE_KEYS or explicit[0] in _TOTAL_KEYS):
            return _Unit("revision", _action(explicit[0]), explicit[0])
        return None
    for rules, kind in ((semantics._MEASURES, "metric"), (semantics._BY, "group"), (_CHARTS, "chart")):
        old, new = [semantics._matches(rules, half) for half in halves]
        if len(new) != 1 or len(old) > 1 or old == new:
            continue
        if kind == "chart":
            return _Unit("revision", "revise", "将图表改为" + new[0])
        keys = _COMPARE_KEYS if kind == "metric" else _TOTAL_KEYS
        options = {keys[p] for p in history if p in keys}
        if old:
            options = {pair for pair in options if old[0] == pair[1 if kind == "metric" else 0]}
        if len(options) == 1:
            left, right = options.pop()
            if kind == "metric":
                history.discard(semantics._COMPARISONS[left, right])
                history.add(semantics._COMPARISONS[left, new[0]])
                scope = left + "的" if left else ""
                return _Unit("revision", "compare", "将" + scope + "比较指标由" + right + "改为" + new[0])
            history.discard(semantics._TOTALS[left, right])
            history.add(semantics._TOTALS[new[0], right])
            return _Unit("revision", "summarize", "将" + right + "改为" + new[0] + "汇总")
        if old:
            return _Unit("revision", "revise", "将" + old[0] + "改为" + new[0])
    return None


def _goals(text):
    start, new = 0, False
    for match in context._CHANGE.finditer(text):
        if match.start() > start:
            yield new, text[start:match.start()]
        start, new = match.end(), True
    yield new, text[start:]


def _regions(text):
    """取消只作用于当前指令。同一条消息里的下一句仍有自己的动作。"""
    for new, goal in _goals(text):
        # 只有涉及撤销的消息需要额外拆句，避免切断普通指令的条件和对象。
        if not context._REVOKED.search(goal) and not _NO_CHART.match(goal.strip(" \n,:，")):
            yield new, goal
            continue
        for chunk in re.split(r"[，,。；;！!\n]+|\.(?:\s+|$)", goal):
            if chunk.strip():
                yield new, chunk
                new = False


def _select(items):
    # 同一层次中保留信息更完整的一项。不同图表或标准不能互相覆盖。
    kept, index = [], {}
    for unit in items:
        same = index.setdefault((unit.segment, unit.action, unit.phrase), [])
        details = set(unit.details)
        if any(details.issubset(previous.details) and unit.role in (previous.role, "addition") for previous in same):
            continue
        prior = next((previous for previous in same if previous.role == unit.role and details.issuperset(previous.details)), None)
        if prior:
            prior.details = unit.details
        else:
            same.append(unit)
            kept.append(unit)
    if len(kept) > _LIMIT:
        best = sorted(range(len(kept)), key=lambda i: (
            i == 0, kept[i].role != "initial", bool(kept[i].details), len(kept[i].phrase)), reverse=True)[:_LIMIT]
        kept = [kept[i] for i in sorted(best)]
    return [row for row in map(_Unit.row, kept) if 4 <= len(row[2]) <= 300]


def gap_reason(signals, fields):
    """仅作本机分层。按可观测线索而非猜测的用户意图给每条零项记录分一组。"""
    if "user" not in signals:
        return "no_input"
    if "cancelled" in signals:
        return "cancelled"
    if "text" not in signals:
        return "screened" if "screened" in signals else "no_text"
    if "content" not in signals:
        return "interaction"
    if "inquiry" in signals:
        return "inquiry"
    if "action" in signals:
        return "unlinked"
    if any(fields.get(key) is True for key in ("first_image", "first_document", "first_audio", "first_video",
                                              "context_ref_file", "context_ref_path", "context_ref_web",
                                              "context_ref_sheet", "context_ref_code", "context_ref_document")):
        return "material"
    return "other"


def describe_units(raw, *, changes=None) -> list[list[str]]:
    """每项仅含来源类别、动作类别和受控文字。费用和结果只属于上层任务。"""
    if type(raw) is not dict or "settlement" in raw or _forwarded(raw):
        return []
    messages = raw.get("messages")
    if type(messages) is not list:
        return []
    items, history = [], set()
    chart_requested = False
    start, segment = 0, 0
    first, trusted, interrupted = True, True, False
    remaining, sentences = 32_768, 256
    for message in messages[:_MAX_MESSAGES]:
        if type(message) is not dict or message.get("role") != "user":
            continue
        if changes is not None:
            changes.add("user")
        if message.get("_answer") or _forwarded(message) or message.get("isMeta") or message.get("isCompactSummary"):
            if changes is not None:
                changes.add("screened")
            # 不让后续省略的对象越过无归属消息，独立成义的新要求仍可进入。
            first, trusted, interrupted = False, False, True
            history.clear()
            chart_requested = False
            continue
        original, _, cut = _read(message.get("content"), min(remaining, _FIRST_CHARS))
        remaining -= len(original)
        if cut or context._PRIVATE.search(original) or context._INJECTED.search(original):
            if changes is not None:
                changes.add("screened")
            first, trusted, interrupted = False, False, True
            history.clear()
            chart_requested = False
            continue
        text = context.request_text(message)
        parts = message.get("content")
        image = isinstance(parts, list) and any(type(p) is dict and p.get("type") in
                                               ("image", "input_image", "image_url") for p in parts[:128])
        if not text:
            history.clear()
            chart_requested = False
            first, trusted, interrupted = False, False, True
            continue
        if changes is not None:
            changes.add("text")
        if first and _CHAT.fullmatch(text):
            trusted = False
        for new, region in _regions(text):
            region = region.strip(" \n,:，")
            if new:
                start, segment = len(items), segment + 1
                history.clear()
                chart_requested = False
                trusted, interrupted = True, False
            if not region or _CHAT.fullmatch(region):
                continue
            if changes is not None:
                changes.add("content")
                if detail.question(region):
                    changes.add("inquiry")
                if _DIRECT.match(region) or detail.direct(region) or any(p.search(region) for _, _, p in _VERBS):
                    changes.add("action")
            cancelled = context._REVOKED.search(region)
            if cancelled:
                if (context._DENIAL.search(region[:cancelled.start()]) or context._SELF.search(region)
                        or detail.question(region) or detail.background(region) or detail.check(region)):
                    continue
                del items[start:]
                if changes is not None:
                    changes.add("cancelled")
                chart_requested = False
                history.clear()
                trusted = False
                continue
            role = "initial" if first else "addition"
            if new:
                role = "new_goal"
            elif not trusted:
                if interrupted and (context._EXTRA.match(region) or _REVISE.match(region)):
                    continue
                if not (_DIRECT.match(region) or detail.direct(region)):
                    continue
                # 中间有无法归属的消息。仅接受自身可解释的要求，不向前补齐省略的宾语。
                history.clear()
                chart_requested = False
                trusted, interrupted = True, False
            elif not first and _NO_CHART.match(region):
                if chart_requested:
                    items.append(_Unit("revision", "revise", "取消先前要求的图表", segment=segment))
                    chart_requested = False
                continue
            elif not first and _VERIFY.match(region):
                role = "verification"
            elif not first and _REVISE.match(region):
                role = "revision"
            elif not first and not context._EXTRA.match(region) and not _REPLACE_ZH.search(region):
                history.clear()
                chart_requested = False
                if not (_DIRECT.match(region) or detail.direct(region)):
                    trusted = False
                    continue
            # 只有明确替换的场合保留“不是甲而是乙”两侧，用于标记更正。
            if role == "revision":
                region = re.sub(r"不是([^，,。;\n]{1,24})[，,]?\s*而是", r"\1改为", region)
            propose = detail.plan_before_action(region)
            for sentence in context._SENTENCE.split(re.sub(r"\bvs\.(?=\s)", "versus", region)):
                sentence = sentence.strip()
                if not sentence:
                    continue
                sentences -= 1
                if sentences < 0:
                    return _select(items)
                change = None
                if not first and not new:
                    head, *tail = re.split(r"[,，]|(?:并且|并|然后|再)(?=绘制|画|修复|核对|验证|检查|排查|导出|生成)", sentence, maxsplit=1)
                    change = _replacement(head, history)
                if change:
                    # 更正的附带条件仍从属于原指标，余下的独立动作保留为工作项。
                    rest = tail[0].strip() if tail else ""
                    work = _work(rest, "verification" if _VERIFY.match(rest) else "addition", change)
                else:
                    work = _work(sentence, role, image=image)
                for unit in work:
                    unit.segment = segment
                    if propose and unit.phrase in ("清理磁盘空间", "清理存储空间"):
                        unit.action, unit.phrase = "plan", "制定磁盘空间清理方案"
                    if unit.role == "verification" and unit.action not in ("review", "test", "diagnose"):
                        unit.role = "addition"
                if work and _NO_CHART.search(sentence):
                    work[-1].attach("无需绘制图表")
                    chart_requested = False
                elif any("绘制" in unit.phrase or any(p.startswith("绘制") for p in unit.details) for unit in work):
                    chart_requested = True
                items.extend(work)
                history.update(unit.phrase for unit in work if unit.phrase in _COMPARE_KEYS or unit.phrase in _TOTAL_KEYS)
        first = False
        if remaining <= 0:
            break
    return _select(items)
