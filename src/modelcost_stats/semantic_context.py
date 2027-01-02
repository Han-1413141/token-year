"""从同一分句识别汇总和比较关系，仅返回预先登记的中文短语。"""
from __future__ import annotations

import re

from .features import _rule as _pattern


def rule(phrase, zh, en):
    return phrase, _pattern(zh, en)


# 将对象、分组和指标分开识别。正则只用于判定，组合词表时没有任何用户输入。
_SOURCES = (
    rule("订单", r"订单(?!数(?!据)|量)", r"orders?(?! (?:counts?|volume))"),
    rule("订单量", r"订单量|订单数(?!据)(?:量)?", r"order (?:counts?|volume)"),
    rule("交易记录", r"交易记录|交易明细|交易流水", r"transactions?|transaction (?:records|history)"),
    rule("销售数据", r"销售(?:数据|明细|记录)", r"sales(?! revenue| volume| amounts?)"),
    rule("销售额", r"销售额|销售金额", r"sales (?:revenue|amounts?)"),
    rule("销量", r"销量|销售量", r"sales volume|units sold"),
    rule("访问记录", r"访问记录|访问日志|浏览记录", r"access logs?|page views?|visits?"),
    rule("收支明细", r"收支(?:明细|记录)?|支出明细", r"expenses?|income and expenses"),
    rule("问卷结果", r"问卷(?:结果|数据|回复)?|调查结果", r"survey (?:data|responses|results)"),
    rule("用户反馈", r"用户反馈|用户评价|产品评论|用户评论", r"(?:user|customer) (?:feedback|reviews)|product reviews"),
    rule("工单", r"工单", r"tickets?"),
    rule("实验结果", r"实验(?:结果|数据)|评测结果", r"experiment(?:al)? (?:results|data)|benchmark results"),
    rule("用量", r"(?<!内存)(?<!显存)用量|调用量|消耗量", r"(?<!memory )usage|token consumption"),
    rule("费用", r"费用|开销|花费", r"costs?|spend(?:ing)?"),
)
_BY = (
    rule("按天", r"按(?:天|日(?!期))|逐日|每日|每天", r"daily|by day|per day"),
    rule("按周", r"按(?:周|星期)(?!期)|逐周|每周", r"weekly|by week|per week"),
    rule("按月", r"按月|逐月|每月", r"monthly|by month|per month"),
    rule("按季度", r"按季(?:度)?|每季度", r"quarterly|by quarter|per quarter"),
    rule("按地区", r"按(?:地区|区域|地域)|分地区|各地区", r"(?:by|per|for each) region"),
    rule("按渠道", r"按(?:来源)?渠道|各渠道|分渠道", r"(?:by|per|for each) channel"),
    rule("按门店", r"按门店|各门店|分店铺", r"(?:by|per|for each) store"),
    rule("按产品", r"按(?:产品|商品)(?!类别)|各产品", r"(?:by|per|for each) product"),
    rule("按类别", r"按(?:类别|类型|品类|商品类别|产品类别)|分类汇总", r"(?:by|per|for each) (?:type|category)"),
    rule("按模型", r"按模型|每个模型|分模型", r"(?:by|per|for each) model"),
)
_GROUPS = (
    rule("新用户和老用户", r"新老(?:用户|客户|顾客)|新老客|新(?:用户|客户|顾客|客)(?:和|与|、|及|跟|对比)老(?:用户|客户|顾客|客)",
         r"new (?:customers? |users? |buyers? )?(?:and|vs\.?|versus|with|to|&) (?:returning|existing|repeat|old) (?:users?|customers?|buyers?)"),
    rule("不同渠道", r"(?:各|不同|多个|两种|两个)(?:来源)?渠道|按渠道", r"(?:across|by|different|each|between) (?:different )?channels?"),
    rule("不同地区", r"(?:各|不同|多个|两个)(?:地区|区域)|按地区", r"(?:across|by|different|between) (?:different )?regions?"),
    rule("不同产品", r"(?:各|不同|多个|两种|两个|两款)(?:产品|商品)", r"(?:different|two|both|across) products"),
    rule("新旧版本", r"新旧(?:版本|版|实现)|新(?:版本|版)(?:和|与|、|及|跟)旧(?:版本|版)|改动前后|优化前后",
         r"(?:new and old|old and new|previous and current) (?:versions?|releases?|implementations?)|before and after (?:the )?(?:change|optimi[sz]ation)"),
    rule("实验组和对照组", r"(?:实验组|试验组).{0,4}对照组|对照组.{0,4}(?:实验组|试验组)",
         r"(?:treatment|experimental) (?:group )?and control groups?|control and (?:treatment|experimental) groups?"),
    rule("不同模型", r"(?:各|不同|多|两|几)(?:个|种|款|家)?(?:大)?模型|模型之间|模型间",
         r"(?:models|different models|model variants)"),
    rule("不同方案", r"(?:各|不同|多|两|几)(?:个|种|套|项)?(?:备选)?方案|方案之间",
         r"alternatives|options|approaches|solutions"),
    rule("不同方法", r"(?:各|不同|多|两|几)(?:个|种|项)?(?:算法|方法)|方法之间",
         r"methods|algorithms"),
)
_MEASURES = (
    rule("复购率", r"复购率|重复购买率", r"repurchase rates?|repeat[- ](?:purchase|order|buying) rates?"),
    rule("退款率", r"退款率|退款比例", r"refund rates?|refund ratios?"),
    rule("退货率", r"退货率", r"(?:product )?return rates?"),
    rule("转化率", r"转化率|转换率", r"conversion rates?"),
    rule("留存率", r"留存率", r"retention rates?"),
    rule("流失率", r"流失率", r"churn rates?"),
    rule("点击率", r"点击率", r"click[- ]through rates?|ctr"),
    rule("客单价", r"客单价|平均订单金额", r"average order value"),
    rule("订单量", r"订单量|订单数(?!据)(?:量)?", r"order (?:counts?|volume)|number of orders"),
    rule("销售额", r"销售额|销售金额", r"sales (?:revenue|amounts?)"),
    rule("销量", r"销量|销售量", r"sales volume|units sold"),
    rule("利润率", r"利润率", r"profit margins?"),
    rule("毛利率", r"毛利率", r"gross margins?"),
    rule("准确率", r"准确率|正确率", r"accuracy"),
    rule("精确率", r"精确率|查准率", r"precision"),
    rule("召回率", r"召回率|查全率", r"recall"),
    rule("错误率", r"错误率|出错率", r"error rates?"),
    rule("失败率", r"失败率", r"failure rates?"),
    rule("成功率", r"成功率", r"success rates?"),
    rule("通过率", r"通过率", r"pass rates?"),
    rule("延迟", r"延迟|时延|响应时间", r"latency|response times?"),
    rule("吞吐量", r"吞吐量|吞吐率", r"throughput"),
    rule("耗时", r"耗时|运行时间", r"runtime|run time|execution time|elapsed time"),
    rule("内存占用", r"内存占用|内存用量|内存消耗", r"memory (?:usage|footprint|consumption)"),
    rule("显存占用", r"显存(?:占用|用量|消耗)?", r"gpu memory|vram"),
    rule("用量", r"(?<!内存)(?<!显存)用量|调用量|消耗量", r"token usage|token consumption"),
    rule("成本", r"成本|费用|开销|花费|价格", r"costs?|price|pricing"),
    rule("优缺点", r"优缺点|利弊|优劣", r"pros and cons|trade[- ]offs"),
)
_AGGREGATE = _pattern(r"汇总(?!表(?!格))|统计(?!表(?!格)|图)|聚合|合计|分组|归总",
                      r"aggregate|summari[sz]e|group(?! (?:and|of))|tally|count|break down")
_COMPARE = _pattern(r"比较|对比|对照(?!组)|差异|区别", r"compare|contrast|differences?|versus|vs")
_CALCULATE = _pattern(r"算出|计算|测量|实测|测算|分析", r"calculate|compute|estimate|measure|analy[sz]e")

_TOTALS = {(group, source): group + "汇总" + source
           for group in ("", *(name for name, _ in _BY)) for source, _ in _SOURCES}
_SUBJECTS = ("", *(name for name, _ in _GROUPS))
_COMPARISONS = {(subject, measure): "比较" + subject + ("的" if subject else "") + measure
                for subject in _SUBJECTS for measure, _ in _MEASURES}
_METRICS = {measure: "分析" + measure for measure, _ in _MEASURES if measure != "优缺点"}
_PAIRINGS = (
    ("延迟", "吞吐量"), ("延迟", "成本"), ("准确率", "成本"), ("精确率", "召回率"),
    ("准确率", "召回率"), ("耗时", "内存占用"), ("耗时", "显存占用"), ("复购率", "退款率"),
    ("转化率", "留存率"), ("订单量", "销售额"), ("用量", "成本"),
)
_COMBINED_GOALS = {
    (_COMPARISONS[subject, a], _COMPARISONS[subject, b]): _COMPARISONS[subject, a] + "和" + b
    for subject in _SUBJECTS for a, b in _PAIRINGS
}
_COMBINED_GOALS["统计每个类别的数量", "统计每个类别所占的比例"] = "统计每个类别的数量和占比"
_COMBINED_CHECKS = {("测试空输入的处理", "测试异常输入的处理"): "测试空输入和异常输入的处理"}
_COMBINED = {**_COMBINED_GOALS, **_COMBINED_CHECKS}
ANALYSIS_PHRASES = (*_TOTALS.values(), *_COMBINED_GOALS.values(), *_COMPARISONS.values(), *_METRICS.values())
COMBINED_CHECKS = tuple(_COMBINED_CHECKS.values())


def condense(found: set[str]) -> None:
    """只合并事先批准的并列项。先区分首问和后续要求，再分别压缩。"""
    for (left, right), combined in _COMBINED.items():
        if left in found and right in found:
            found.difference_update((left, right))
            found.add(combined)
    for specific, generic in (
        ("从扫描件或文档里的表格提取数据，整理成电子表格", "将结果整理成表格"),
        ("保留原文中的引用和数据", "保留已有数据"),
        ("保留当前网络设置", "沿用原来的配置"),
        ("从会话记录汇总模型用量和费用", "分析成本"),
        ("从会话记录汇总模型用量和费用", "分析用量"),
    ):
        if specific in found:
            found.discard(generic)


def _matches(rules, clause):
    return [name for name, pattern in rules if pattern.search(clause)]


def analysis_phrases(text):
    """同句有明确操作才组合对象与指标。多对象时宁可省略对象，也不推测配对。"""
    for clause in re.split(r"[，\n]", text):
        if _AGGREGATE.search(clause):
            sources = _matches(_SOURCES, clause)
            groups = _matches(_BY, clause)
            if len(groups) <= 1 and len(sources) == 1:
                yield _TOTALS[groups[0] if groups else "", sources[0]]
        if _COMPARE.search(clause):
            subjects = _matches(_GROUPS, clause)
            subject = subjects[0] if len(subjects) == 1 else ""
            for measure in _matches(_MEASURES, clause):
                yield _COMPARISONS[subject, measure]
        elif _CALCULATE.search(clause):
            for measure in _matches(_MEASURES, clause):
                if measure in _METRICS:
                    yield _METRICS[measure]


# 改写和翻译单独处理。提到的原文主题不能据此变成待执行的操作。
EDIT_RULES = (
    rule("润色论文摘要", r"(?:润色|改写|重写|修改|修订|精简).{0,12}(?:论文|学术).{0,4}摘要",
         r"(?:edit|rewrite|polish|revise|shorten).{0,24}abstract"),
    rule("修改论文正文", r"(?:润色|改写|重写|修改|修订|校对).{0,12}论文(?:正文|全文|初稿|稿件|草稿|$)",
         r"(?:edit|rewrite|polish|revise|proofread).{0,20}(?:paper|manuscript)(?:$|，)"),
    rule("修订报告内容", r"(?:润色|改写|重写|修改|修订|校对).{0,12}报告",
         r"(?:edit|rewrite|polish|revise|proofread).{0,20}report"),
    rule("把长文压缩成摘要", r"(?:长文|全文|文章|原文|稿件|长篇报告).{0,10}(?:改写成|压缩成|提炼成|概括成|缩写成|整理成|总结成).{0,6}摘要",
         r"(?:condense|summari[sz]e|turn).{0,22}(?:article|long text|draft|report).{0,16}(?:summary|abstract)"),
    rule("按修改意见修订文稿", r"(?:根据|结合|按照|按|针对).{0,16}(?:反馈|修改意见|评审意见|批注|审稿意见).{0,14}(?:润色|修订|修改|改写|重写|修正|调整).{0,8}(?:稿件|稿子|文稿|文章|长文|全文|正文|原稿|论文|报告)",
         r"(?:revise|rewrite|edit).{0,24}(?:draft|paper|manuscript|article|report).{0,35}(?:comments?|feedback|reviews?)"),
    rule("把中文文稿译成英文", r"(?:中文|汉语).{0,12}(?:译成|翻译为|翻译成|译为).{0,4}(?:英文|英语)|中译英",
         r"translate.{0,30}chinese.{0,24}(?:into|to) english"),
    rule("把英文文稿译成中文", r"(?:英文|英语).{0,12}(?:译成|翻译为|翻译成|译为).{0,4}(?:中文|汉语)|英译中",
         r"translate.{0,30}english.{0,24}(?:into|to) chinese"),
)

GOAL_RULES = (
    rule("根据会议记录整理纪要", r"(?:会议记录|会议录音|会议转写|会议实录|讨论记录|会议笔记).{0,16}(?:整理|生成|提炼|写|转).{0,8}纪要|(?:整理|总结).{0,8}会议纪要",
         r"(?:turn|convert|summari[sz]e).{0,24}(?:meeting notes|transcript|meeting recording).{0,22}minutes|(?:draft|write|create|prepare).{0,15}meeting minutes"),
    rule("从会议内容中提取待办事项", r"(?:会议|纪要|会议记录).{0,20}(?:提取|列出|梳理|整理|列明).{0,8}(?:待办|行动项|后续任务)",
         r"(?:list|extract|identify).{0,15}action items.{0,28}(?:meeting|minutes|transcript)|(?:meeting|minutes).{0,32}(?:list|extract|identify).{0,12}action items"),
    rule("检索相关研究并撰写文献综述", r"(?:检索|查阅|搜索|搜集|收集|查找|调研|梳理).{0,14}(?:文献|论文|研究).{0,24}综述",
         r"(?:search|collect|find|gather).{0,22}(?:papers?|studies|literature).{0,35}(?:literature review|synthesis)"),
    rule("根据参考资料撰写研究报告", r"(?:资料|文献|论文|调研结果|研究结果|调查结果|实验结果|实验数据).{0,20}(?:写|生成|整理成|编制|汇编).{0,8}(?:研究|调研|实验|分析|调查)报告",
         r"(?:write|draft|create|prepare).{0,20}(?:research|experiment|survey) report.{0,30}(?:sources|studies|papers|results|data)"),
    rule("比较文献中的研究方法和结论", r"(?:比较|对比|对照).{0,12}(?:论文|文献|研究).{0,10}方法.{0,10}(?:结论|结果)",
         r"(?:compare|contrast).{0,16}methods?.{0,20}(?:findings|conclusions|results).{0,20}(?:papers|studies)"),
    rule("逐条回应评审意见", r"(?:逐条|逐项|逐一).{0,10}(?:回复|回应|答复).{0,8}(?:审稿|评审|评阅|审查)(?:人|专家)?(?:的)?(?:意见|建议|问题)",
         r"(?:respond|reply).{0,24}(?:each|every|individual) reviewer(?:'s)? (?:comment|suggestion|question)"),
    rule("将多轮反馈合并为修改清单", r"(?:多轮|多次|几轮|各轮|不同轮次).{0,12}(?:反馈|修改意见|评审意见|批注).{0,18}(?:整理成|合并为|整合成|汇总成|列成|形成).{0,8}清单",
         r"(?:combine|merge|consolidate).{0,20}(?:rounds of feedback|review comments).{0,20}(?:checklist|list)"),
    rule("根据会议内容起草跟进邮件", r"(?:会议纪要|会议记录|会议内容|会议笔记|讨论记录).{0,14}(?:起草|拟|写|整理成|生成).{0,10}(?:跟进)?邮件",
         r"(?:draft|write|compose).{0,18}(?:follow.up )?email.{0,25}(?:meeting notes|minutes|transcript)"),
    rule("将文稿按主题分类", r"(?:文章|文稿|文档|文本|资料).{0,12}按(?:照)?主题.{0,8}(?:分类|归类|分组|整理)",
         r"(?:classify|group|sort|categori[sz]e).{0,20}(?:documents|articles|texts).{0,10}by (?:topic|theme)"),
    rule("按文件类型归档", r"(?:按|根据)(?:照)?(?:文件类型|文件格式|扩展名|后缀名).{0,12}(?:分类|归类|分组|整理|归档)",
         r"(?:sort|organi[sz]e|group|classify|archive).{0,15}files by (?:type|format|extension)"),
    rule("按主题归类用户反馈", r"(?:反馈|评论|评价|留言).{0,10}按(?:照)?主题.{0,6}(?:分类|归类|分组|聚类|整理)|按(?:照)?主题.{0,8}(?:分类|归类|整理).{0,8}(?:反馈|评论|评价|留言)",
         r"(?:classify|group|cluster|categori[sz]e).{0,20}(?:feedback|comments|reviews).{0,10}by (?:theme|topic)"),
    rule("按情感倾向对评论进行分类", r"(?:评论|评价|反馈).{0,20}(?:情感分类|情感分析|正面.{0,8}负面|正向.{0,8}负向|按情感.{0,6}分类)",
         r"(?:classify|group|categori[sz]e).{0,22}(?:comments|feedback|reviews).{0,16}(?:sentiment|positive.{0,18}negative)"),
    rule("按优先级整理工单", r"(?:工单.{0,10}按(?:照)?优先级.{0,8}(?:分类|整理|分组|排序)|按优先级.{0,8}(?:整理|分类|排序).{0,8}工单)",
         r"(?:sort|classify|group|categori[sz]e).{0,16}tickets.{0,10}by priority"),
    rule("统计每个类别的数量", r"(?:统计|汇总|计算|列出).{0,10}(?:各类|每类|每种|每个类别|各类别|各组|每组).{0,10}(?:数量|总数|条数|次数|个数)",
         r"(?:count|tally).{0,26}(?:per|by|each) (?:group|category|class|type|theme|topic)"),
    rule("统计每个类别所占的比例", r"(?:统计|计算|汇总|列出).{0,10}(?:各类|每类|每种|每个类别|各类别|各组|每组).{0,14}(?:比例|占比|百分比)",
         r"(?:calculate|compute|report).{0,18}(?:share|percentage|proportion).{0,18}(?:category|group|class|type|theme|topic)"),
    rule("清理表格中的重复记录", r"(?:表格|工作表|电子表格|csv|excel).{0,12}(?:去重|删除重复|去掉重复|清理重复|移除重复)",
         r"(?:deduplicate|remove duplicates from).{0,18}(?:spreadsheet|csv|worksheet|table)"),
    rule("开发批量导入表格的工具", r"(?:编写|开发|实现|制作|写|做).{0,10}(?:批量导入|批量读取).{0,8}(?:表格|工作表|csv|excel).{0,8}(?:脚本|工具|程序|功能)",
         r"(?:write|build|create|implement).{0,20}(?:tool|script|program).{0,22}(?:import|read).{0,18}(?:spreadsheets|csv files|excel files)"),
    rule("从日志中查找服务故障的原因", r"(?:根据|通过|从|查看|分析|检查).{0,10}(?:错误日志|运行日志|服务日志|日志).{0,10}(?:排查|定位|分析|找出|查明).{0,8}(?:服务|接口|请求|连接|系统).{0,8}(?:失败|超时|报错|故障|崩溃|异常|原因)",
         r"(?:inspect|check|analy[sz]e|use).{0,12}logs?.{0,30}(?:diagnose|identify|investigate|debug|troubleshoot).{0,32}(?:outage|failures?|timeouts?|errors?|crash)"),
    rule("排查网络连接超时的原因", r"(?:排查|定位|分析|查明|诊断).{0,14}(?:网络|连接|代理|访问|请求).{0,8}超时",
         r"(?:diagnose|investigate|troubleshoot|debug).{0,22}(?:connection|network|proxy|request) timeouts?"),
    rule("为数据库制作备份", r"(?:备份.{0,10}数据库|数据库.{0,6}(?:制作备份|做一次备份|做备份|进行备份))",
         r"(?:back up|backup|create a backup of).{0,18}database"),
    rule("把服务部署到测试环境", r"(?:应用|服务|站点|网站|后端).{0,10}(?:部署|发布|上线).{0,6}(?:测试环境|预发环境|预发布环境)",
         r"deploy.{0,18}(?:service|application|app|site).{0,10}(?:staging|test environment)"),
    rule("修复重复导入产生的重复记录", r"(?:修复|解决|修正|排除).{0,12}(?:重复导入|再次导入|多次导入|导入).{0,15}(?:重复记录|重复行|重复数据|数据重复|重复写入)",
         r"(?:fix|resolve|prevent).{0,22}duplicate (?:records?|entries|rows?).{0,20}(?:import|reimport)"),
    rule("为列表增加搜索和筛选功能", r"列表.{0,12}(?:增加|加上|加入|新增|添加|支持|实现).{0,8}(?:搜索|查询).{0,6}(?:筛选|过滤)",
         r"(?:add|implement).{0,12}search.{0,12}filter(?:ing|s)?.{0,18}(?:table|list)"),
    rule("为接口增加分页查询", r"(?:接口|api).{0,12}(?:实现|增加|加上|添加|新增|支持|补上).{0,8}分页|(?:实现|增加|开发|新增|编写).{0,10}分页.{0,8}(?:接口|api)",
         r"(?:add|implement|support).{0,18}pagination.{0,16}(?:endpoint|api)"),
    rule("修复登录失败的问题", r"(?:修复|解决|修正).{0,12}(?:登录|登陆|认证).{0,6}(?:失败|报错|异常|错误|超时)|(?:修复|解决).{0,8}(?:无法登录|登录不上|登录不了)",
         r"(?:fix|resolve).{0,16}(?:login|sign.in|authentication).{0,12}(?:failure|errors?|timeouts?|issues?)"),
    rule("优化数据库查询速度", r"(?:优化|加速|提速|改善).{0,12}(?:数据库查询|慢查询|查询性能|查询速度|sql查询)|降低.{0,10}查询延迟",
         r"(?:optimi[sz]e|speed up).{0,18}(?:database queries|sql queries|query performance|slow queries)"),
    rule("为接口补充单元测试", r"(?:接口|api).{0,14}(?:编写|写|加|增加|添加|补|新增|补充).{0,8}(?:单元测试|单测)|(?:编写|写|补充|添加|新增).{0,10}(?:接口|api).{0,4}(?:单元测试|单测)",
         r"(?:add|write|create).{0,12}unit tests?.{0,20}(?:api|endpoints?)"),
    rule("为现有功能补充回归用例", r"(?:补充|编写|写|加上|新增|添加|补上|增加).{0,10}(?:回归测试|回归用例)",
         r"(?:write|add|create|implement).{0,18}regression tests?"),
)


def _chart(label, zh, en):
    return rule("绘制" + label,
                rf"(?:绘制|绘出|画|生成|制作|做成|输出|导出|提供|附上|给出|加上|增加|要|改成|改为|用).{{0,10}}(?:{zh})",
                rf"(?:draw|plot|create|generate|produce|make|include|provide|add|use|show.{{0,16}} as).{{0,22}}(?:{en})")


DELIVERY_RULES = (
    _chart("折线图", "折线图|折线统计图", "line (?:graph|plot|chart)"),
    _chart("柱状图", "柱状图|柱形图", "column chart|bar (?:chart|plot|graph)"),
    _chart("饼图", "饼图|饼状图", "pie chart"),
    _chart("散点图", "散点图", "scatter ?plot|scatter chart"),
    _chart("趋势图", "趋势图|趋势曲线", "trend (?:line|chart|plot)"),
    rule("将结果整理成表格", r"(?:输出|导出|整理成|汇总成|生成|制成|写入|列成|做成|给出|提供|附上|增加|补充|要).{0,8}(?:表格|汇总表|统计表|对照表|对比表|结果表|明细表|excel|csv)",
         r"(?:produce|return|provide|generate|export|deliver|save|put|present|create|include).{0,22}(?:table|spreadsheet|csv|excel)"),
    rule("附上可核查的来源链接", r"(?:附上|提供|标出|列出|注明|标注|给出|附带|加上).{0,10}(?:来源|原文|参考文献|文献|证据|出处).{0,5}链接",
         r"(?:include|provide|attach|add|list).{0,16}(?:source links?|links? to.{0,12}(?:papers?|sources?|references?))"),
    rule("标明待办事项的负责人和期限", r"(?:列出|标注|标明|注明|写明|列明|给出|包括|包含|补充).{0,12}(?:负责人|责任人).{0,8}(?:期限|截止时间|截止日期|完成时间)",
         r"(?:list|include|specify|add).{0,15}(?:owners?|assignees?).{0,12}(?:due dates?|deadlines?)"),
    rule("保留原文中的引用和数据", r"(?:保留|保持|留住).{0,12}(?:引用|引文|参考文献).{0,10}(?:数据|数字|数值)|(?:保留|保持).{0,12}(?:数据|数字|数值).{0,10}(?:引用|引文|参考文献)",
         r"(?:keep|retain|preserve).{0,14}(?:(?:citations?|references?).{0,12}(?:data|figures|numbers)|(?:data|figures|numbers).{0,12}(?:citations?|references?))"),
    rule("沿用原稿的章节结构", r"(?:沿用|保留|保持|维持).{0,10}(?:章节结构|章节顺序|章节层级|标题层级|原有结构)",
         r"(?:preserve|retain|keep).{0,16}(?:section order|heading hierarchy|chapter structure|document structure)"),
    rule("保持原接口的输入和返回格式", r"(?:保留|保持|沿用|兼容).{0,12}(?:入参|参数|输入|请求).{0,10}(?:返回格式|返回值|响应格式|输出格式)|(?:入参|请求参数).{0,10}(?:返回值|返回格式|响应格式).{0,6}不变",
         r"(?:preserve|keep|retain).{0,18}(?:inputs?|parameters?|requests?).{0,12}(?:response|return|output) (?:types?|formats?|schema)"),
    rule("兼容桌面端和移动端", r"(?:适配|兼容|支持).{0,8}(?:(?:手机|移动端).{0,6}(?:桌面端|电脑端)|(?:桌面端|电脑端).{0,6}(?:手机|移动端))|(?:桌面端.{0,6}移动端|移动端.{0,6}桌面端).{0,6}(?:兼容|适配|可用)",
         r"(?:support|compatible with|work on).{0,12}(?:desktop and mobile|mobile and desktop)"),
    rule("保留当前网络设置", r"(?:保留|保持|沿用|维持).{0,8}(?:网络配置|网络设置|代理设置|代理配置)",
         r"(?:keep|preserve|retain).{0,16}(?:network|proxy) (?:configuration|settings)"),
)

CHECK_RULES = (
    rule("核对图表和原始数据是否一致", r"(?:核对|对照|验证|确认|检查|确保).{0,10}(?:图表|图中|图上|图里).{0,16}(?:原始数据|原表|源数据|明细|原数据)|(?:图表|图中数据).{0,10}(?:原表|原始数据|明细|源数据).{0,6}(?:一致|相符)",
         r"(?:check|verify|ensure|validate).{0,18}(?:charts?|plots?).{0,25}(?:source|original|raw) data"),
    rule("检查分类结果是否有遗漏或重复", r"(?:核对|检查|确认|验证|确保).{0,14}(?:分类|分组|归类).{0,12}(?:无遗漏|没有遗漏|不重不漏|没有重复|无重复)",
         r"(?:verify|check|ensure).{0,18}(?:categories|groups|classification).{0,24}(?:missing|duplicates|complete)"),
    rule("逐项核对修改意见是否落实", r"(?:逐条|逐项|逐一).{0,10}(?:检查|核对|复核|确认|验证).{0,12}(?:意见|批注|反馈|建议).{0,8}(?:落实|采纳|处理|回应)",
         r"(?:verify|confirm|check).{0,16}(?:every|each|all).{0,12}(?:comment|feedback|suggestion).{0,16}addressed"),
    rule("验证备份能否成功恢复", r"(?:验证|确认|测试|检查|实测|确保).{0,12}(?:备份|备份文件).{0,10}(?:还原|恢复)|(?:测试|验证|执行|进行).{0,8}(?:恢复演练|还原演练)",
         r"(?:test|verify|check|ensure).{0,12}(?:backup.{0,20}restor|restor.{0,12}backup)\w*"),
    rule("检查服务能否正常响应", r"(?:验证|确认|检查|确保|测试).{0,12}(?:服务|接口|站点).{0,10}(?:正常响应|可以访问|正常访问|正常运行|恢复正常|可用)|(?:运行|执行|通过).{0,8}健康检查",
         r"(?:verify|check|ensure|confirm).{0,14}(?:service|endpoint|site).{0,15}(?:responds|available|healthy|reachable)|(?:run|perform|pass).{0,10}health checks?"),
    rule("测试空输入的处理", r"(?:测试|覆盖|验证|检查|补充|测试用例).{0,15}(?:空输入|空值|空数据|空数组|空列表|空字符串|空文件)",
         r"(?:test|cover|verify|check).{0,20}(?:empty|null|blank) (?:input|value|list|array|file|string)s?"),
    rule("测试边界值的处理", r"(?:测试|覆盖|验证|检查|补充|测试用例).{0,22}(?:边界值|边界情况|边界条件|边界用例)",
         r"(?:test|cover|verify|check).{0,28}(?:boundary|edge) (?:cases?|conditions?|values?)"),
    rule("测试异常输入的处理", r"(?:测试|覆盖|验证|检查|补充|测试用例).{0,22}(?:异常输入|非法输入|无效输入|异常参数|非法参数|错误输入|无效参数)",
         r"(?:test|cover|verify|check).{0,44}(?:invalid|malformed|bad) (?:inputs?|parameters?|arguments?|requests?)"),
    rule("测试超时或失败后的重试行为", r"(?:测试|覆盖|验证|检查|测试用例).{0,20}(?:超时|失败).{0,8}重试",
         r"(?:test|cover|verify|check).{0,22}(?:retries|retry).{0,14}(?:timeouts?|failures?)"),
    rule("检查新旧版本的兼容性", r"(?:验证|检查|测试|确认|测试用例覆盖).{0,10}(?:向后兼容|向下兼容|(?:新旧|旧版|老版|旧客户端).{0,8}兼容)",
         r"(?:test|verify|check|confirm).{0,18}(?:backwards?[- ]compatibility|compatibility with (?:old|legacy|older) (?:versions?|clients?))"),
)
