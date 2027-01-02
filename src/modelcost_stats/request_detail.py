"""局部的意图与对象关系。只返回预先登记的动作和中文短语，不返回匹配内容。"""
from __future__ import annotations

import re

from .semantic_context import rule


def _job(action, phrase, zh, en):
    return action, *rule(phrase, zh, en)


# 询问能否做、做法、原因和现状，均不等于委托执行。明确要求“检查是否…”仍可核查。
_ASK = re.compile(
    r"为什么|为何|为啥|怎么|如何|怎样|什么|多少|有哪些|哪些|是不是|有没有|有没|是否|能否|可否|该不该|要不要|需不需要|值得吗|能不能|可不可以|"
    r"何时|哪里|哪儿|在哪|放哪|存哪|哪个|哪种|多大|多久|能.{0,16}么$|(?:吗|了没|了没有|过没|过没有|没有|没)$|"
    r"\b(?:can|could|may|would) (?:this|we|it|the|a)\b|"
    r"\b(?:what|where|which|when|why|how|whether|should|can i|could i|do i|do we)\b|^(?:is|are|has|have|was|were|did|will) ")
_ADVICE = re.compile(
    r"只(?:想|需要|要|是|需|用)?(?:了解|讨论|问|讲|说明|告诉|解释|分析|给出)|仅(?:需|用)?(?:了解|讨论|解释|给出)|"
    r"^(?:请|你|请你|帮我|给我|麻烦){0,4}(?:解释|讲解|说明|介绍)(?:一下|下)?(?:怎么|如何)?(?:部署|安装|迁移|训练|升级|发布)|"
    r"(?:部署|安装|升级|实施|迁移|优化|解决|改造|修复|训练).{0,12}(?:方法|步骤|教程|指南|建议|风险|方案|可行性)|"
    r"(?:给|提供|设计|拟定|写|列|制定|做).{0,32}(?:方案|计划|指南|教程|建议|可行性|评估报告)|"
    r"\b(?:explain|instructions|suggestions?|tutorial|advice|guide|plan|pros and cons|feasibility|possible to)\b")
_CHECK = re.compile(
    r"^(?:(?:请|你|帮我|请你|最后|再|先|另外|也|还要|需要|麻烦|顺便|并|实际|仔细|继续|只需|只需要|只要|仅需|只|仅)\s*){0,5}"
    r"(?:检查|核实|核验|验证|测试|复测|核对|核查|确认|查一下|排查|看看|查看|看一下|审查|评审|审阅)|"
    r"^(?:(?:please|also|then|and|now|can you|could you) ){0,4}(?:check|test|verify|review|confirm|validate)\b")
# 这里识别的是叙述过去行为的线索；“已经装好了吗”仍是可独立识别的询问。
_PAST = re.compile(
    r"已经|此前|曾经|上次(?:我|让)|(?:之前|上次)(?:的)?(?:要求|需求|任务|问题)是|刚刚|原来已|(?:打开|备份|处理|清理|安装|上传|下载|提交|推送|合并|测试|运行|修复|改|更新|发布|部署|训练)(?:了|过|成功后|失败后|完成后)|"
    r"^(?:之前|当时|刚才)(?!.*(?:帮我|请))|(?<!帮)我(?:正在|在|准备|计划|尝试|打算)|"
    r"\b(?:previously|already|earlier|we tried|i tried)\b|^(?:i|we) (?:just )?[a-z]+ed\b")
_BLOCKED = re.compile(
    r"转述|举例|示例|样例|举个例子|例如|假如|假设|原话|仅供参考|这段话|如果|(?:要求|内容|问题)如下:|"
    r"(?:让|由|请)(?:客户|用户|他|她|我自己)(?:自己|自行|来|负责)|(?:用户|客户|他|她)(?:自己|自行)|"
    r"(?:用户|客户|对方|同事|别人|助手|系统|原文|邮件|他|她)(?:说|提到|要求|想让|让我|提出|建议|表示|希望|回复)|"
    r"\b(?:quote|sample|example|suppose|imagine|previously|instead of|(?:user|customer|assistant|they|he|she) (?:said|asked|suggested|says|wants))\b")
_DESCRIPTIVE = re.compile(
    r"(?:安装|合并|训练|部署|发布|下载|上传|启动|运行|连接|切换|升级|更新|提交).{0,14}(?:失败|不成功|有问题|出现问题|出错|报错|不了|好像|不生效|的说明|的版本|的记录|的日志|的文档|的过程|的结果)|"
    r"^(?:网站|页面|插件|软件|系统|应用|服务|项目|程序|模型).{0,12}(?:状态|情况|部署在|安装在|运行在|已完成|已成功|已上线)|"
    r"(?:失败|报错|出错|异常|错误|崩溃)(?:了|的说明|的截图)?$|\b(?:failed|failure|is running|installed|was deployed)\b")
_TROUBLE = re.compile(r"修复|排查|解决|诊断|处理|查明|调试|分析|检查|确认|解释|\b(?:fix|debug|diagnose|resolve|troubleshoot|investigate)\b")
_WHEN = re.compile(r"什么(?:时候|时间)|何时|哪天|日期|时间点|\bwhen\b|release date")
_WHICH = re.compile(r"选哪|选择|哪个|哪种|推荐|比较好|合适|适合|\b(?:which|recommend|choose|best)\b")
_NEED = re.compile(r"(?:是否|需不|要不|还|该不|有没|应该|能否|要)?(?:需要|必要|应该|要不要|该不该)|\b(?:need to|should|necessary)\b")
_CAUSE = re.compile(r"为什么|为何|为啥|原因|怎么回事|出什么|\b(?:why|cause|reason)\b")
_HOW = re.compile(r"如何|怎么(?!回事)|怎样|方法|步骤|流程|教程|说明一下|\b(?:how|ways? to|instructions?|tutorial|steps?)\b")
_STATE = re.compile(
    r"进度|状态|情况如何|怎么样了|是否|有没有|是不是|能否|(?:安装|更新|恢复|跑完|开始|结束|好了|完成|成功|正常|生效|可用|上线|发布|部署|通过|启动|训练)(?:了|好|过)?(?:吗|没|了没|了没有)?$|"
    r"^(?:is|are|has|have|was|were|did) |(?:check|verify|confirm) (?:if|whether) |\b(?:status|progress)\b")
_FAILURE = re.compile(r"异常|错误|失败|连不上|报错|无法|不能|失效|崩溃|闪退|不了|打不开|没反应|卡住|\b(?:errors?|fail(?:s|ed|ures?)?|broken|crash(?:es|ed)?)\b")
_LOCATION = re.compile(r"哪里|在哪|哪儿|位置|路径|目录|\bwhere\b")
_DEPLOY = re.compile(r"部署|上线|\bdeploy(?:ed|ment)?\b|\blive\b")
_INSTALL = re.compile(r"安装|装好|装上|装了|\binstall(?:ed|ation)?\b")
_SITE = re.compile(r"网站|站点|网页|官网|\b(?:website|site|web app)\b")
_PLUGIN = re.compile(r"插件|扩展程序|\b(?:plugin|extension)s?\b")
_TRAIN = re.compile(r"(?:模型|网络).{0,5}训练|训练.{0,10}模型|model training|training (?:the |a )?model")
_LOG = re.compile(r"日志|\blogs?\b")
_PLAN = re.compile(r"方案|计划|\bplan\b")


def question(text):
    return bool(_ASK.search(text.rstrip("。.!?！？ ")) or _ADVICE.search(text))


def background(text):
    return bool(_PAST.search(text) or _BLOCKED.search(text) or
                (_DESCRIPTIVE.search(text) and not _TROUBLE.search(text)))


def check(text):
    return bool(_CHECK.match(text))


# 只用同一问句的主题。多义主题不能随意拼接；细分动作优先于通用对象。
_SUBJECTS = (
    rule("模型用量额度", r"额度|剩余用量|配额", r"quota|usage limits?"),
    rule("计费规则", r"计费|收费|价格|定价|费用|套餐|订阅费", r"pricing|costs?|billing|prices?"),
    rule("模型选择", r"模型选择|选择模型|模型切换|切换模型", r"model selection|switch models?"),
    rule("模型调用", r"调用.{0,4}模型|模型.{0,4}调用|接口调用|调用接口", r"model calls?|api calls?"),
    rule("接口", r"接口|(?<![a-z])api(?![a-z])", r"apis?|endpoints?"),
    rule("网络连接", r"网络连接|网速|连不上|网络代理|连接超时", r"network|connectivity|proxy settings?"),
    rule("登录", r"登录|登陆|认证失败", r"login|log in|sign in|authentication"),
    rule("浏览器", r"浏览器", r"browsers?"),
    rule("插件", r"插件|扩展程序", r"plug-?ins?|extensions?"),
    rule("助手技能", r"助手技能|智能体技能", r"skills?"),
    rule("命令行工具", r"命令行|终端工具", r"cli|command.line tools?"),
    rule("版本更新", r"更新版本|版本更新|升级|最新版|新版本", r"updates?|upgrades?|latest version"),
    rule("会话记录", r"聊天记录|会话记录|对话记录|历史会话", r"(?:chat|session) history"),
    rule("邮件", r"邮箱|邮件", r"e-?mail|mailbox"),
    rule("系统设置", r"系统设置|配置文件|软件设置|设置项", r"settings|configuration"),
    rule("文件上传", r"上传.{0,8}文件", r"files? to upload|upload files?"),
    rule("文件管理", r"文件夹|目录结构|磁盘空间", r"directories|folders?|disk space"),
    rule("代码仓库", r"仓库|代码库", r"repositories|repository|repo"),
    rule("软件", r"客户端|软件|应用程序", r"app|software|application|client"),
    rule("模型", r"模型", r"models?|llm"),
    rule("网页", r"网页|网站|页面", r"websites?|web pages?"),
    rule("实验", r"实验结果|实验设计|实验方案", r"experiment(?:al)? (?:results?|design)"),
    rule("论文", r"论文|投稿", r"papers?|manuscripts?"),
    rule("数学建模", r"数学建模", r"mathematical mode[l]+ing"),
    rule("提示词", r"提示词|提示语", r"prompts?"),
)


def subjects(text):
    return [name for name, pattern in _SUBJECTS if pattern.search(text)]


_REVIEW_OP = (
    rule("合并请求", r"拉取请求|合并请求|(?<![a-z])prs?(?![a-z])", r"pull requests?|merge requests?|prs?"),
    rule("问题单", r"问题单|缺陷单", r"issues?"),
    rule("文件上传", r"上传.{0,8}文件", r"upload(?:ed|ing)? files?"),
    rule("数据上传", r"上传.{0,8}数据|数据.{0,5}上传", r"upload(?:ed|ing)?.{0,12}data"),
    rule("代码提交", r"提交.{0,8}(?:改动|变更|代码|修改)|代码提交|推送.{0,8}(?:代码|改动|分支)", r"commits?|push(?:ed)? (?:the )?(?:code|changes)"),
    rule("数据迁移", r"迁移.{0,10}(?:数据|历史记录)|(?:数据|历史记录).{0,6}迁移", r"migrat.{0,18}(?:data|history|records)|data migration"),
    rule("下载", r"下载", r"downloads?|downloaded"),
    rule("版本更新", r"更新版本|升级|软件更新|插件更新", r"updates?|upgrades?"),
)
_DOCUMENT = re.compile(r"(?:说明文档|文档|使用说明|操作说明|教程|指南|手册|日志|记录|脚本)$|\b(?:docs?|manual|guide|logs?|script|documentation)$")
_DANGEROUS = re.compile(r"打开|启动|部署|上线|发布|训练|安装|上传|下载|合并|处理|修复|提交|推送|删除|升级|备份|迁移|执行|运行|"
                        r"\b(?:install|deploy|merge|train|upload|download|back up|fix|update|run|delete|commit|push|migrate)\w*\b")
_ASK_CHECK = re.compile(r"(?:已|是否|能否|可否|可以|有没有|可不可以|能不能|进度|状态|成功|生效|完成|结果)|\b(?:if|whether|progress|status|completed|succeeded)\b")


def discussion(text):
    """需要先按咨询识别的分句。保留核对数据、登录验证等有专门规则的验收条件。"""
    if check(text):
        return bool((_DANGEROUS.search(text) and (_ASK_CHECK.search(text) or _DOCUMENT.search(text)))
                    or (_ASK_CHECK.search(text) and re.search(r"模型|插件|登录|接口|工具|条件|账单|额度", text)))
    return bool(_ASK.search(text) or (_ADVICE.search(text) and _DANGEROUS.search(text)))


# 仅当原有领域规则未解释该问句，才尝试材料类咨询。不能由文件名或相邻句补对象。
_MATERIAL_TOPICS = (
    rule("演示文稿", r"幻灯片|演示文稿|演示稿|(?<![a-z])ppt(?![a-z])", r"slides?|presentation"),
    rule("实验报告", r"实验报告|实验记录表", r"lab reports?|experiment reports?"),
    rule("课程习题", r"这道题|这个题|习题|练习题|题目|试题|作业题", r"exercises?|practice problems?"),
    rule("竞赛", r"竞赛|比赛|大赛", r"competition|contest"),
    rule("申请材料", r"申请材料|申请表|申报材料", r"application (?:materials?|forms?)"),
    rule("图标", r"图标|图示符号", r"icons?"),
    rule("程序代码", r"(?<!验)代码(?!仓库)|源码|源程序", r"code|source code"),
    rule("脚本", r"脚本", r"scripts?"),
    rule("文档", r"文档|文稿", r"documents?|manuscripts?"),
    rule("压缩包", r"压缩包|压缩文件", r"zip (?:files?|archives?)"),
    rule("文件", r"(?<!压缩)文件(?!夹|系统|服务器)", r"(?<!zip )files?"),
    rule("数学公式", r"数学公式|计算公式|推导公式|这个公式|这条公式", r"formulas?|equations?"),
    rule("会话", r"会话|这段对话|当前对话|这个对话", r"conversation|chat session"),
    rule("用量", r"(?<!使)用量|(?<![a-z])tokens?(?![a-z])", r"token usage"),
)
_PROGRESS_ONLY = re.compile(r"做到哪|进度|还要多久|还需多久|还要多长|处理完|做完|弄好|完成.{0,3}(?:吗|没|了没)$|"
                            r"\b(?:finished|done yet|progress|how much longer)\b")


def _material_inquiry(text, checking):
    if len(text) > 96 or _PROGRESS_ONLY.search(text) or re.search(r"示范|例句|复述|这句话|翻译这句|验证码", text):
        return None
    if re.search(r"(?:哪些|什么).{0,5}文件.{0,8}上传", text):
        return "explain", "说明需要上传哪些文件"
    if re.search(r"(?:文件|文档|脚本|压缩包|演示文稿|幻灯片).{0,8}(?:放哪|存哪|保存到哪|保存在哪|存放在?哪|在哪|哪个目录)|"
                 r"\bwhere (?:is|are|did|can i find).{0,24}\b(?:files?|documents?|scripts?)\b", text):
        return "search", "查找指定材料的存放位置"
    topics = [name for name, pattern in _MATERIAL_TOPICS if pattern.search(text)]
    if len(topics) != 1:
        return None
    topic = topics[0]
    if topic == "用量":
        if re.search(r"多少|消耗|统计|剩余|用了|用掉|how many|how much|used|remaining", text):
            return "review", "查询用量情况"
        return None  # token 也可能指凭据，不作计费推断。
    if topic == "压缩包" and re.search(r"(?:什么|哪个|哪些).{0,6}(?:工具|软件).{0,12}(?:打开|解压)", text):
        return "recommend", "推荐解压工具"
    if topic == "竞赛" and (_WHEN.search(text) or re.search(r"截止|时间安排|赛程|deadline", text)):
        return "review", "核对竞赛时间安排"
    if topic == "会话" and _CAUSE.search(text) and re.search(r"中断|停止|卡住|断开|interrupt", text):
        return "explain", "说明会话中断或停滞的原因"
    if topic in ("脚本", "程序代码") and _CAUSE.search(text) and _FAILURE.search(text):
        return "explain", "说明" + topic + "出现异常的原因"
    if topic == "课程习题" and re.search(r"怎么做|怎么解|解法|思路|步骤|求解|解答|答案|how to solve", text):
        return "explain", "讲解习题的解法"
    if topic == "程序代码" and re.search(r"什么作用|什么功能|什么意思|做什么|干什么|what does", text):
        return "explain", "说明代码的作用"
    if topic == "文件" and re.search(r"打开|读取|查看|open|read", text) and _HOW.search(text):
        return "explain", "说明文件的打开或读取方法"
    if topic == "实验报告" and _HOW.search(text) and re.search(r"写|制作|完成|write", text):
        return "explain", "讲解实验报告的编写方法"
    if re.search(r"(?:能否|能不能|是否可以|可不可以|可以.{0,16}吗)|\bcan (?:i|we|it)\b", text):
        return "review", "评估与" + topic + "相关的要求是否可行"
    if checking or (_ASK_CHECK.search(text) and not re.search(r"哪些|什么|怎么|如何", text)):
        return "review", "核查" + topic + "的相关情况"
    return "explain", "解答关于" + topic + "的问题"


def intent_clue(first, normal):
    """只描述首问形式，不用类别或工具给意图补对象。"""
    if not first or _BLOCKED.search(first):
        return ""
    for clause in re.split(r"[，,。;?\n]", first):
        if not question(clause):
            continue
        if _PROGRESS_ONLY.search(clause):
            return "首问询问进展。"
        if _CAUSE.search(clause):
            return "首问询问原因。"
        if _HOW.search(clause):
            return "首问询问处理办法。"
        if re.search(r"可不可以|能不能|能否|是否可以|能.{0,18}吗|\b(?:could|can) (?:it|we|i)\b", clause):
            return "首问涉及能否实现某项要求。"
        if _ASK.search(clause):
            return "首问提出了咨询。"
    for pattern, note in ((r"安装", "安装"), (r"更新|升级", "更新"), (r"下载", "下载"), (r"读取", "读取内容"),
                          (r"查找|找一下|找找|找一找", "查找资料"), (r"修复|修一下|修好", "修复")):
        if re.search(r"(?:^|帮我|请|麻烦|你)(?:在.{0,10}中|把.{0,14})?(?:" + pattern + ")", normal):
            return "首问有" + note + "要求。"
    return ""


def inquiry(text):
    """不把咨询、状态核对、资料定位或计划写成执行任务。"""
    if not text or _BLOCKED.search(text):
        return None
    asking = question(text)
    checking = check(text)
    status = bool(_STATE.search(text) or _ASK_CHECK.search(text))
    if checking and _LOG.search(text) and _LOCATION.search(text):
        return "search", "查找训练日志的位置" if "训练" in text else "查找日志的位置"
    if not (asking or (checking and (status or _DOCUMENT.search(text)))):
        return None
    if _LOG.search(text) and _LOCATION.search(text):
        return "search", "查找模型训练日志的位置" if _TRAIN.search(text) or "训练日志" in text else "查找日志的位置"
    if _WHEN.search(text) and re.search(r"发布|推出|上线|发版|release|launch", text):
        return "review", "查询发布时间"
    if checking and _DOCUMENT.search(text):
        if _LOG.search(text):
            return "review", "查看训练日志" if "训练" in text or _TRAIN.search(text) else "检查日志"
        if _INSTALL.search(text):
            return "review", "检查安装说明"
        if _DEPLOY.search(text):
            return "review", "检查部署材料"
    if re.search(r"(?:能|可以|支持).{0,8}训练.{0,6}(?:多大|哪种|哪些|什么).{0,4}模型|how (?:big|large).{0,30}train", text):
        return "review", "评估可训练的模型规模"
    if _DEPLOY.search(text):
        target = "网站部署" if _SITE.search(text) else "部署"
    elif _INSTALL.search(text):
        target = "插件安装" if _PLUGIN.search(text) else "安装"
    elif _TRAIN.search(text):
        target = "模型训练"
    else:
        target = ""
    if target:
        if _HOW.search(text) and _ASK_CHECK.search(text) and re.search(r"检查|确认|查看|判断|核对|\b(?:check|verify|confirm)\b", text):
            return "explain", "说明如何检查" + target + "状态"
        if re.search(r"(?:是否可以|能不能|可不可以|能否|可否|是否能)|\bcan (?:we|i|it)\b", text) and not _FAILURE.search(text):
            return "review", "评估" + target + "的可行性"
        if _NEED.search(text) and not checking and not re.search(r"只(?:要|需要)|不需要", text):
            return "review", "评估" + target + "的必要性"
        if _CAUSE.search(text) and _FAILURE.search(text):
            return "explain", "说明" + target + "异常的原因"
        if _HOW.search(text) or _PLAN.search(text) or _ADVICE.search(text):
            if _DEPLOY.search(text) or _PLAN.search(text):
                return "plan", "了解" + target + "方案"
            return "explain", "说明" + target + "方法"
        if status or re.search(r"了吗|过没|过.{0,12}没有|了没有|^(?:is|did|can|has|have) ", text):
            return "review", "核查" + target + ("进度" if target == "模型训练" else "状态")
    if _PLUGIN.search(text) and _CAUSE.search(text) and re.search(r"加载失败|加载不了|无法加载|fail.{0,10}load", text):
        return "explain", "说明插件加载失败的原因"
    if _HOW.search(text) and re.search(r"迁移.{0,8}(?:数据|历史记录)|migrat.{0,15}(?:data|history)", text):
        return "explain", "说明如何迁移数据"
    if _HOW.search(text) and re.search(r"修复|解决|处理|fix|resolve", text) and (_FAILURE.search(text) or "登录" in text):
        return "explain", "说明登录故障的处理方法" if "登录" in subjects(text) else "说明所述故障的处理方法"
    if _CAUSE.search(text) and re.search(r"登录失败|无法登录|认证失败|login.{0,10}fail", text):
        return "explain", "说明登录失败的原因"
    if checking and re.search(r"能否登录|登录是否|是否.{0,6}登录|能不能登录", text):
        return "test", "验证登录流程"
    if not checking and re.search(r"上传.{0,8}文件|files? to upload", text) and re.search(r"哪些|什么|which|what", text):
        return "explain", "说明需要上传哪些文件"
    if _PLAN.search(text) and re.search(r"迁移|migration", text):
        return "plan", "制定数据迁移方案"
    if status or asking:
        for noun, pattern in _REVIEW_OP:
            if not pattern.search(text):
                continue
            if _HOW.search(text) or (not checking and ("什么" in text or _CAUSE.search(text))):
                return "explain", "解答关于" + noun + "的问题"
            if noun == "合并请求" and re.search(r"已(?:经)?(?:合并|合入)|\bmerged\b", text):
                return "review", "核查合并请求的处理状态"
            if noun == "合并请求" and re.search(r"合并$|merge[? ]|merge$|合入", text):
                return "review", "核查合并请求是否可以合入"
            return "review", "核查" + noun + "的相关情况"
    if not asking or not _ASK.search(text):
        return None
    topics = subjects(text)
    if not topics:
        return _material_inquiry(text, checking)
    topic = topics[0]
    if topic in ("计费规则", "模型用量额度"):
        if _CAUSE.search(text) and _FAILURE.search(text):
            return "explain", "说明" + topic + "异常的原因"
        if re.search(r"剩余|还剩|还可用|多少|how much|remaining", text):
            return ("review", "查询剩余额度") if topic == "模型用量额度" and re.search(r"剩|余|remaining", text) else ("explain", "说明" + topic + "的计算或限额")
        return "explain", "解释" + topic + "相关问题"
    if len(topics) > 1 and set(topics) != {"模型", "模型选择"}:
        return None
    if _CAUSE.search(text) and _FAILURE.search(text):
        return "explain", "说明" + topic + "相关异常的原因"
    if _WHICH.search(text) and topic in ("插件", "软件", "模型", "命令行工具", "浏览器"):
        return "recommend", "就" + topic + "选择给出建议"
    if _HOW.search(text):
        return "explain", "说明与" + topic + "有关的操作方法"
    if re.search(r"是否|能否|正常|成功|有效|可用|进度|生效|状态|支持|兼容|\b(?:available|working|status|enabled|supported)\b", text):
        return "review", "核查" + topic + "的相关情况"
    return "explain", "解答关于" + topic + "的问题"

# 每条规则同时约束动作与宾语，不将首问标签、附件名和工具记录做笛卡尔积。
_WEB = r"(?:制作|开发|写一个|实现|设计|画一个|画个|创建|做成|做一个|做个|生成|搭建)"
_GET = r"(?:搜一搜|搜搜|搜索|搜一下|搜集|查查|查一查|查找|查询|查一下|查阅|找一下|找找|找到|找一找|帮我找|检索|寻找)"
# 引用对象的内部动作不代表本次要执行它。“开发上传文件的插件”只有开发这一项。
_OUTER = re.compile(r"编写|撰写|写(?:一个|个|一份|份)|新建|新增|添加|增加|创建|制作|开发|实现|设计|生成|做个|做一个|\b(?:build|create|design|write|develop|make|implement)\b")
_NESTED = (
    _job("create", "开发文件上传功能", r"(?:文件上传|上传文件)(?:的)?(?:功能|按钮|接口)$", r"(?:file )?upload (?:button|feature|endpoint)"),
    _job("create", "开发文件下载功能", r"(?:文件下载|下载文件)(?:的)?(?:功能|按钮|接口)$", r"(?:file )?download (?:button|feature|endpoint)"),
    _job("create", "开发新功能", r"(?:功能|按钮|接口)$", r"(?:feature|button|endpoint) (?:to|for) .+$"),
    _job("create", "编写脚本", r"脚本$", r"script(?: to .*| for .*)?$"),
    _job("create", "开发插件", r"(?:插件|扩展程序)$", r"(?:plug-?in|extension)(?: to .*| for .*)?$"),
    _job("create", "开发辅助工具", r"(?:工具|程序)$", r"(?:utility|tool|program)(?: to .*| for .*)?$"),
    _job("create", "编写操作指南", r"(?:操作说明|指南|教程|手册|说明文档)$", r"(?:manual|guide|instructions|documentation)(?: to .*| for .*)?$"),
)
_SEEK = re.compile(r"^(?:(?:请|你|帮我|麻烦|先|再|给我|详细|仔细|顺便|在.{0,12}上)\s*){0,6}" + _GET +
                   r"|^(?:please )?(?:find|search|look for|locate|retrieve)\b")


def finding(text):
    return _SEEK.match(text) or re.match(r"^(?:你|请|帮我|能否|给我|能不能|可不可以){0,4}推荐", text)


def outer(text):
    if _FAILURE.search(text) and _DANGEROUS.search(text):
        if re.search(r"修复|修正|解决|修好|\b(?:fix|resolve|repair)\b", text):
            for phrase, pattern in (("软件安装", _INSTALL), ("部署", _DEPLOY), ("下载", re.compile(r"下载|download")),
                                    ("上传", re.compile(r"上传|upload")), ("应用启动", re.compile(r"打开|启动|launch"))):
                if pattern.search(text):
                    return "fix", "处理" + phrase + "故障"
            return "fix", "修复软件问题"
        if re.search(r"诊断|分析|排查|查明|定位|\b(?:diagnose|debug|investigate)\b", text):
            return "diagnose", "排查故障原因"
    for action, phrase, pattern in _NESTED:
        hit = pattern.search(text)
        if hit and _OUTER.search(text, 0, hit.start()) and _DANGEROUS.search(text):
            return action, phrase
    if _SEEK.match(text) and re.search(r"会话记录|对话记录|聊天记录|历史会话|(?:chat|session|conversation) history", text):
        return "search", "查找历史会话"
    if re.search(r"(?:分析|查看|检查|审核|清理|整理).{0,14}(?:上传|下载|训练).{0,12}(?:数据集|数据|文件)|"
                 r"(?:analy[sz]e|review|check|clean).{0,16}(?:training|uploaded|downloaded) (?:data|files?)", text):
        obj = "文件" if re.search(r"文件|files?", text) else "训练数据" if re.search(r"训练|training", text) else "数据集" if re.search(r"数据集|dataset", text) else "数据"
        if re.search(r"分析|analy[sz]e", text):
            return "analyze", "分析" + obj
        if re.search(r"清理|整理|clean", text):
            return "revise", "整理" + obj
        return "review", "检查" + obj
    if re.search(r"(?:^|帮我|请|你|再|并|先)下载.{0,30}(?:skills?|助手技能|智能体技能)$", text):
        return "execute", "下载助手技能"
    return None


_SPECIFIC = (
    _job("revise", "修改实验报告", r"(?:把|将).{0,10}实验报告.{0,10}(?:改成|改为|调整为|转换为)|(?:修改|修订|润色).{0,10}实验报告",
         r"(?:revise|polish|modify).{0,15}(?:lab|experiment) report"),
    _job("review", "查看指定链接的内容", r"(?:查看|看一下|看看|看下|阅读|读一下|检查|浏览)\s*指定链接",
         r"(?:read|review|check|inspect)\s*指定链接"),
    _job("execute", "安装链接所指的资源", r"安装\s*指定链接", r"install\s*指定链接"),
    _job("execute", "下载链接所指的资源", r"下载\s*指定链接", r"download\s*指定链接"),
    _job("summarize", "概括链接指向的内容", r"(?:总结|概括|归纳)\s*指定链接", r"summari[sz]e\s*指定链接"),
    _job("plan", "制定磁盘空间清理方案", r"(?:磁盘|硬盘|[a-z]盘|空间).{0,12}清理方案|清理.{0,8}(?:磁盘|[a-z]盘|硬盘).{0,6}方案",
         r"(?:plan.{0,12}disk cleanup|disk cleanup plan)"),
    _job("execute", "清理磁盘空间", r"清理.{0,8}(?:磁盘|硬盘|[a-z]盘)(?:的|上)?空间", r"clean up.{0,8}disk space"),
    _job("create", "编写版本更新说明", r"(?:写|编写|生成|整理|更新|撰写|补充).{0,10}(?:发版说明|发布说明|更新日志|更新说明|版本说明)",
         r"(?:write|draft|prepare|update).{0,12}(?:release notes|changelog)"),
    _job("search", "查找可用工具", _GET + r".{0,12}(?:可用的工具|相关工具|合适的工具)", r"(?:find|look for).{0,12}(?:available|suitable) tools?"),
    _job("execute", "迁移数据", r"(?:迁移|转移).{0,8}(?:数据集|数据库|数据文件|全部数据)|(?:把|将).{0,6}数据.{0,8}迁移到",
         r"migrate.{0,12}(?:data|database)"),
    _job("convert", "将文档转为 PDF", r"(?:文档|报告|文稿)\s*(?:转成|转为|转换为|导出为)\s*pdf", r"(?:convert|export).{0,12}document to pdf"),
    _job("revise", "调整子代理设置", r"(?:修改|调整|更改).{0,12}子代理.{0,10}(?:上限|设置|数量|配置|并发)",
         r"(?:change|adjust|edit).{0,12}subagent (?:settings|concurrency|limit)"),
    _job("execute", "填写网页表单", r"(?:填写|填好|填一下).{0,8}(?:网页|页面|表单|申请表)|(?:网页|页面|表单).{0,4}填(?:好|一下|写)",
         r"(?:fill out|complete).{0,12}(?:form|application form)"),
    _job("revise", "按模板填写内容", r"(?:填入|填写|填好|填到).{0,10}(?:模板|表格)|按照.{0,8}模板.{0,8}填写",
         r"(?:fill in|complete).{0,10}template"),
    _job("convert", "将演示页面转为可编辑内容", r"(?:把|将).{0,8}(?:ppt|幻灯片|演示稿).{0,12}(?:转|改|变).{0,6}(?:可编辑|能编辑)",
         r"convert.{0,12}(?:slides?|ppt).{0,8}editable"),
    _job("create", "编写简历", r"(?:制作|做一份|做个|写一份|编写|生成|做一个).{0,6}简历", r"(?:write|create|prepare).{0,10}(?:resume|cv)"),
    _job("create", "编写文稿", r"(?:请|帮我|你|负责)(?:代|来)?写(?:一下|一份|一篇).{0,5}(?:文稿|申请材料|个人介绍|个人简介)",
         r"(?:write|draft).{0,12}(?:application|personal statement|bio)"),
    _job("review", "检查可清理的磁盘内容", r"(?:检查|看看|找找|查看).{0,6}(?:有没有|哪些|什么).{0,8}(?:可清理|可以清理|能删|可以删).{0,6}(?:文件|内容|缓存|空间)",
         r"(?:check|find).{0,10}(?:files|cache).{0,16}(?:delete|clean up|remove)"),
    _job("execute", "清理存储空间", r"(?:清理|清空|释放).{0,8}(?:电脑|系统)空间|(?:电脑|磁盘|硬盘|系统).{0,12}空间清理",
         r"(?:free up|reclaim).{0,8}disk space"),
    _job("fix", "处理会话异常", r"(?:解决|修复|恢复).{0,8}(?:对话|会话).{0,6}(?:异常|故障|问题|中断)",
         r"(?:fix|resolve).{0,12}(?:chat|session) (?:errors?|issues?)"),
    _job("search", "查找使用记录", _GET + r".{0,12}(?:使用|操作|访问|调用).{0,6}记录", r"(?:find|retrieve|locate).{0,12}(?:usage|activity) (?:history|records?|logs?)"),
    _job("search", "查找比赛信息", _GET + r".{0,14}(?:竞赛|比赛)", r"(?:find|search).{0,12}(?:competitions?|contests?)"),
    _job("search", "查找图片素材", _GET + r".{0,14}(?:图片|配图|插画|照片)", r"(?:find|look for).{0,14}(?:images?|pictures?|illustrations?)"),
    _job("search", "检索算法资料", _GET + r".{0,16}算法", r"(?:find|look for).{0,16}algorithms?"),
    _job("create", "制作动态网页", _WEB + r".{0,24}(?:动态|交互式|带动画|有动画).{0,9}(?:网页|页面|网站)",
         r"(?:build|draw|create|make|design).{0,24}(?:interactive|dynamic|animated) (?:web ?page|site|website)"),
    _job("create", "制作网页", _WEB + r".{0,24}(?:网页|html(?:文件|页面)?)(?:$|[ ，])",
         r"(?:build|create|make|design).{0,20}(?:web ?page|html page|html file)"),
    _job("create", "创建开源项目", r"(?:创建|新建|建立|做一个|开发).{0,16}(?:开源项目|开源仓库)",
         r"(?:start|create|build).{0,16}open.source (?:project|repository)"),
    _job("create", "开发插件", _WEB + r".{0,36}(?:插件|扩展程序)$",
         r"(?:create|develop|build|write).{0,32}(?:plug-?in|extension)$"),
    _job("create", "增加用量额度查询功能", r"(?:支持|添加|新增|增加|实现).{0,8}(?:查询|查看).{0,18}(?:用量|余额|额度|配额)",
         r"(?:add|support|implement).{0,18}(?:quota|usage) (?:query|lookup|display)"),
    _job("revise", "调整软件配置", r"(?:修改|调整|更新|更改).{0,10}(?:配置文件|软件设置)|(?:配置文件|软件设置).{0,10}(?:改成|改回|改为|恢复)",
         r"(?:modify|update|edit|adjust).{0,12}(?:config(?:uration)? file|app settings)"),
    _job("execute", "更新到最新版本", r"(?:更新|升级)(?:一下)?(?:到|至|为)(?:当前)?最新版",
         r"(?:update|upgrade).{0,20}to (?:the )?latest version"),
    _job("execute", "启动桌面应用", r"(?:启动|打开|运行).{0,20}(?:桌面端|桌面版|桌面应用|桌面程序|桌面客户端)",
         r"(?:start|launch|open).{0,12}desktop (?:app|client|application)"),
    _job("execute", "启动指定任务", r"(?:启动|重启|重新启动|执行).{0,12}(?:后台|定时|指定|暂停|状态|中断).{0,5}任务",
         r"(?:start|restart|run).{0,18}(?:scheduled|paused|pending|background) tasks?"),
    _job("execute", "下载网页到本地", r"(?:下载|保存).{0,10}(?:页面|网页|网站).{0,6}(?:本地|离线|到电脑)",
         r"(?:download|save).{0,12}(?:page|website).{0,10}(?:locally|offline)"),
    _job("execute", "打开指定页面", r"(?:打开|访问|进入).{0,9}(?:网页|网站|页面|链接|官网)$",
         r"(?:open|visit|navigate to).{0,14}(?:page|site|url|website|link)$"),
    _job("execute", "下载训练材料", r"下载.{0,8}(?:用来|用于|用以|作为|给).{0,8}(?:训练|微调).{0,12}(?:模型|语料|数据|材料|资料)",
         r"download.{0,18}training (?:data|corpus|dataset)"),
    _job("execute", "下载数据集", r"下载.{0,16}(?:数据集|语料|训练集|测试集)",
         r"download.{0,16}(?:data ?sets?|corpus|corpora)"),
    _job("execute", "上传数据", r"(?:把|将).{0,8}数据上传|上传.{0,6}(?:数据集|实验数据|数据文件)",
         r"upload.{0,14}(?:data ?sets?|data files?)"),
    _job("execute", "清理项目数据", r"清理.{0,14}(?:项目数据|项目文件|缓存数据)", r"clean up.{0,18}project (?:files|data)"),
    _job("execute", "归档压缩文件夹", r"(?:打包|压缩).{0,8}(?:文件夹|目录)|(?:把|将).{0,10}(?:文件夹|目录).{0,6}(?:打包|压缩)",
         r"(?:zip|compress|archive).{0,18}(?:folder|directory)"),
    _job("convert", "压缩文档体积", r"压缩.{0,6}(?:pdf|文档)|(?:pdf|文档).{0,6}(?:压缩到|减小体积)",
         r"compress.{0,15}(?:pdf|document)"),
    _job("convert", "压缩图片体积", r"压缩.{0,5}(?:图片|图像|照片)", r"compress.{0,16}(?:images?|photos?|pictures?)"),
    _job("revise", "裁剪图片", r"(?:裁剪|裁切|裁掉).{0,6}(?:图片|图像|照片)|(?:把|将).{0,8}(?:图片|图像|照片).{0,6}(?:裁剪|裁切)",
         r"crop.{0,14}(?:images?|photos?|pictures?)"),
    _job("revise", "调整图片尺寸", r"(?:缩小|放大|调整|修改).{0,8}(?:图片|图像|照片)(?:的)?(?:尺寸|大小|分辨率)",
         r"resize.{0,14}(?:images?|photos?|pictures?)"),
    _job("explain", "描述图片中的内容", r"(?:描述|解读|说明).{0,6}(?:图片|照片|图中|截图)",
         r"describe.{0,10}(?:photo|image|screenshot)"),
    _job("create", "制作演示视频", r"(?:做|制作|生成|弄|剪辑).{0,22}演示视频", r"(?:make|produce|create).{0,12}demo video"),
    _job("create", "绘制对比图", r"(?:做|画|绘制|制作|生成).{0,10}对比图", r"(?:draw|generate|make).{0,12}comparison chart"),
    _job("create", "编写实验报告", r"(?:完成|补全|撰写|写|编写|整理|填好).{0,8}实验报告",
         r"(?:complete|draft|write|prepare).{0,14}(?:experiment|lab) report"),
    _job("create", "完成报告编写", r"(?:帮我|请|需要|你来|负责)完成.{0,8}报告$", r"(?:finish|complete).{0,15}report$"),
    _job("revise", "更新简历内容", r"(?:更新|完善|修改|润色|调整|补充).{0,16}简历", r"(?:edit|update|improve).{0,10}(?:resume|cv)"),
    _job("summarize", "概括邮件内容", r"(?:总结|概括|归纳|整理).{0,10}邮件", r"summari[sz]e.{0,15}e-?mails?"),
    _job("search", "查找历史会话", _GET + r".{0,12}(?:会话|对话记录|聊天记录)|(?:把|将).{0,10}(?:会话|对话|聊天记录).{0,5}找(?:到|出来|回)",
         r"(?:find|locate|retrieve).{0,16}(?:chat history|past sessions?|previous conversations?)"),
    _job("search", "查找文件", _GET + r".{0,16}(?:本地文件|文件|文档)$", r"(?:find|locate).{0,12}files?$"),
    _job("search", "查找截图", _GET + r".{0,12}截图", r"(?:find|look for|locate).{0,14}screenshots?"),
    _job("search", "查找开源项目", _GET + r".{0,42}(?:开源项目|开源工具|开源仓库|github.{0,8}(?:仓库|项目))",
         r"(?:find|look for|search for).{0,22}open.source (?:projects?|repositories|tools?)"),
    _job("search", "检索研究资料", _GET + r".{0,14}(?:文献|论文|参考资料|相关研究)",
         r"(?:look up|look for|seek).{0,14}(?:papers?|literature|sources?)"),
    _job("review", "评阅演示文稿", r"(?:点评|评价|打分|评分|评估|审阅|评审).{0,12}(?:演示文稿|ppt|幻灯片)",
         r"(?:assess|evaluate|critique|grade|rate).{0,20}(?:slides?|presentation)"),
    _job("analyze", "分析数学建模问题", r"(?:开展|完成|进行|分析|求解).{0,12}数学建模(?:问题|任务|题|比赛|竞赛)",
         r"(?:solve|analy[sz]e).{0,12}mathematical mode[l]+ing problem"),
    _job("explain", "解答选择题", r"(?:解答|回答|作答|完成|解出).{0,8}选择题", r"answer.{0,14}multiple.choice questions?"),
    _job("explain", "解答课程习题", r"(?:解答|批改|解出|求解|讲解).{0,8}(?:习题|这道题|试题|作业题)|(?:帮我|请)完成.{0,16}作业$",
         r"(?:answer|solve|explain).{0,12}(?:exercise|practice question|homework problem)s?"),
    _job("create", "编写助手技能", r"(?:创建|制作|编写|写个|开发|做一个|生成|做个).{0,10}(?:skills?|智能体技能|助手技能)(?:$|[ ，])",
         r"(?:create|develop|build|write).{0,18}(?:agent )?skills?"),
    _job("execute", "安装助手技能", r"安装.{0,24}(?:skills?|智能体技能|助手技能)(?:$|[ ，])", r"install.{0,16}(?:agent )?skills?"),
    _job("execute", "下载助手技能", r"下载.{0,24}(?:skills?|智能体技能|助手技能)(?:$|[ ，])", r"download.{0,16}(?:agent )?skills?"),
    _job("optimize", "优化提示词", r"(?:优化|完善|改进).{0,10}(?:提示词|提示语|prompt)", r"(?:improve|optimi[sz]e).{0,18}prompts?"),
    _job("fix", "处理软件安装故障", r"(?:解决|修复|处理).{0,10}安装.{0,8}(?:错误|失败|异常|报错|故障)",
         r"(?:fix|resolve).{0,14}installation (?:errors?|failures?|issues?)"),
    _job("diagnose", "排查故障原因", r"(?:查|分析|看看|找|检查|查明|排查).{0,14}(?:故障|报错|异常|出错|崩溃|失败|问题)(?:的)?原因|(?:帮我|请你|你)分析一下原因$",
         r"(?:find|analy[sz]e|check).{0,14}(?:cause of|reason for).{0,10}(?:error|failure|crash)"),
)


def plan_before_action(text):
    # 只在当前请求明确要求先给清理方案时生效，不根据“磁盘空间”倒推清理。
    if re.search(r"(?:先|只|仅).{0,12}(?:清理方案|清理计划|清理建议|清理清单)", text) and re.search(r"(?:磁盘|硬盘|[a-z]盘|存储空间)", text):
        return True
    return False


def specific(text):
    if re.search(r"(?:已(?:经)?|曾|刚)(?:上线|合并|发布|发版|推送|部署|安装|迁移|训练|完成)", text):
        return None
    if re.search(r"发版(?!说明|方案|记录|计划|文档|时间|日期|的)|发布(?:一个|新的|新|最新)?版本", text):
        if re.search(r"(?:等我|我|我来|需要我|经我)(?:确认|同意|批准)", text):
            return "execute", "经用户确认后发布版本"
        if re.search(r"(?:没|没有|无)问题|(?:检查|审核|测试|验证)通过", text):
            return "execute", "确认无问题后发布版本"
        return "execute", "发布软件版本"
    return next(((action, phrase) for action, phrase, pattern in _SPECIFIC if pattern.search(text)), None)

# 问题单、变更请求与合并属于不同操作；提到一张工单并不等于已经修复或合并。
_ISSUE = re.compile(r"(?<![a-z0-9_])issues?(?![a-z0-9_])|问题单|缺陷单")
_PR = re.compile(r"(?<![a-z0-9_])(?:prs?|pull requests?|merge requests?)(?![a-z0-9_])|拉取请求|合并请求")
_HANDLE = re.compile(r"处理|解决|修复|修好|跟进|\b(?:address|handle|resolve|fix|close)\b")
_AUDIT = re.compile(r"审查|审阅|评审|复核|审核|\b(?:audit|review)\b")
_MERGE = re.compile(r"合并(?!请求)|合入|\bmerge(?! requests?)\b")
_SOURCE_CHANGE = re.compile(r"提交(?:本次|这些|所有|代码)?(?:修改|改动|变更)|推送(?:本地|代码|改动|提交|更新|分支)|\bpush (?:the )?(?:commits?|changes|code|branch)\b")


def repository(text):
    """只在当前肯定分句中寻找已知动作，不从上下文推测授权或结果。"""
    issue, pr = _ISSUE.search(text), _PR.search(text)
    if pr and re.search(r"合并冲突|冲突.{0,6}(?:合并|合入)|merge conflicts?", text):
        if _HANDLE.search(text):
            yield "fix", "解决代码合并冲突"
        return
    if re.search(r"提到|涉及|包括|介绍|关于|有关|相关|说明|记录|方法|用来|用于|\b(?:mentions?|about|for|related to)\b", text):
        return
    if issue or pr:
        handle = _HANDLE.search(text)
        audit = _AUDIT.search(text)
        merge = _MERGE.search(text)
        if audit and pr and audit.start() < pr.start() and not (handle and handle.start() < audit.start()):
            yield "review", "审查合并请求"
            if merge and merge.start() > audit.start() and re.search(r"(?:并|然后|再|and |then )(?:合并|合入|merge)", text):
                yield "merge", "合入代码变更"
            return
        if issue and handle and abs(issue.start() - handle.start()) <= 20:
            if re.search(r"修复|修好|\bfix\b", handle[0]):
                yield "fix", "修复问题单所指的故障"
            else:
                yield "execute", "处理问题单"
        if pr:
            if audit and abs(pr.start() - audit.start()) <= 16:
                yield "review", "审查合并请求"
            if merge and abs(pr.start() - merge.start()) <= 16:
                yield "merge", "合入代码变更"
            if not audit and not merge and handle and abs(pr.start() - handle.start()) <= 24:
                yield "execute", "处理合并请求"
    if _SOURCE_CHANGE.search(text):
        yield "execute", "提交或推送代码变更"


_DIRECT = re.compile(
    r"^(?:(?:请|你|请你|帮我|帮忙|麻烦|先|再|另外|还有|也|继续|直接|现在|接下来|最后|顺便|给我|仔细|详细|能不能|可不可以)\s*){0,6}"
    r"(?:审查|审阅|评审|点评|评估|审核|核验|核查|核对|复核|验证|解释|讲解|翻译|推荐|润色|改写|补全|回答|总结|压缩|"
    r"提交|推送|读取|重启|下载|上传|处理|解决|修好|创建|整理|切换|升级|打开|启动|找找|找一下|搜搜|搜一下|查阅|找一找|导入|打包|绘制|备份|裁剪|"
    r"查一下|修改|完善|安装|运行|看看|分析|查看|写|做|给出|增加|删除|调整|添加|优化|实现|开发|制作|生成|更新|完成|设计)|"
    r"^(?:(?:please|now|also|next|then|could you|can you) ){0,5}(?:explain|describe|translate|polish|rewrite|recommend|"
    r"summari[sz]e|analy[sz]e|evaluate|download|upload|install|remove|upgrade|revise|optimi[sz]e|edit|find|locate|open|merge|resolve|export|organize)\b")


def direct(text):
    return bool(_DIRECT.match(text) or (_ASK.search(text) and not _BLOCKED.search(text) and inquiry(text)))


_PICTURE = re.compile(r"(?:图中|图上|图里|这张图|截图(?!工具|功能|快捷键|按键|软件|方法)|图片里|图片上|图片中|\b(?:screenshot|image|picture)\b)")
_POINT = re.compile(r"这(?:里|个|种|些|张图)|该问题|上述|当前|所示|\b(?:this|that|shown)\b")
_FIX = re.compile(r"(?:帮我|请|你)?(?:修复|解决|处理|修好)(?:一下|下)?(?:这个|当前|图中|图里|图上|所示|该|上面|这些|截图中|的|里|上|出现){0,5}(?:故障|错误|异常|提示|报错|问题)|\b(?:fix|resolve).{0,15}(?:error|issue|problem)\b")


def reference(text, image=False):
    """必须有指向该材料的动作。附件只提供载体类型，不能据它猜内容。"""
    points = _POINT.search(text) or re.fullmatch(r"(?:这|那)?(?:是什么|什么)(?:意思|情况|问题|原因)?|怎么回事", text)
    if re.search(r"截图(?:工具|功能|快捷键|按键|软件|方法)|screenshot (?:tool|shortcut|command|utility)", text):
        return None
    if not (_PICTURE.search(text) or (image and points)):
        return None
    if _FIX.search(text) and not question(text):
        return "fix", "处理图片中指出的问题"
    if re.search(r"什么意思|是什么(?:意思|情况)?|怎么看|什么情况|怎么回事|为什[么麽]|\b(?:what|why|explain)\b", text):
        return "explain", "解释图片中所指的内容"
    if _HOW.search(text) and re.search(r"解决|处理|办|修复|fix|resolve", text):
        return "explain", "说明图片中所指问题的处理方法"
    return None
