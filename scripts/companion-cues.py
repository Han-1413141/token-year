"""Optional local request cues. Never return free text, identifiers or metrics."""
import json
import os
import re
import runpy
import sys
from collections import Counter
from pathlib import Path

api = runpy.run_path(str(Path(__file__).resolve().parents[1] / "src/prepare-stats.py"))
from modelcost_stats import context_story, task_kind, work_units

WORDS = frozenset("""
在吗 早上好 你好 您好 接着 下一个 搞定了吗 可以了 停止 暂停 撤回 先别 别 只 不是 可否
选哪 什么意思 啥 这是 哪天 几点 哪年 几月 几号 时候 啥时候 何时 多久 当前 最近 过期
哪种 想 来做 要做 写一下 填 填好 填完 填上 补 写好 补全 撰写 读 选 拿
改一下 告知 讲 讲讲 说说 怎么办 发给 提取 获取 抄 列出 理解 插入 发送 对接 下载安装
开 激活 永久 自启 共享 自动开启 不能用 突然 消失 断开 不见了 没了 无法打开 卡死 掉线 动不了
黑屏 总是 弹出 弹窗 跳出 重置 搬 移动 剪切 搬迁 误删 丢失 扫描 原本 表 字
任务书 网课 学习通 证书 做题 答题 刷题 章节 签到 填空题 判断题 简答 知识库 可行 优缺点 证据
负载 显卡 处理器 硬盘 主机 任务栏 开始菜单 蓝牙 耳机 输入法 键盘 屏幕 菜单 电源 睡眠 休眠
主页 头像 个人资料 群聊 帖子 评论 回复 论坛 发帖 归档 对话框 地方 推出 模型选择 选择器 启动器
运营 做号 产品 用户名 昵称 申请理由 理由 用途 用来 优惠 学生 单独 图片生成 生成视频 位置 时间线
zip pc git windows desktop command assistant mode launch package hello hi when choose write game
question summary 哪一项 不 只能 不允许 问 修改为
add agent ai analyze api app as asked at browser bug bugs build by can change chat check cli code
codex commit compare create data debug design display do docx download downstream edit error excel exe explain file files find
fix for fork from function github guide help how html html5 if in install interface issue issues its like llm
log main make math mcp merge model mr new no office on other page paper pdf plan please plugin png
ppt pptx pr problem project prompt prs pull push py python read release repo report request review reviews search server
setup should skill skills solve source star summarize task test the to token tool translate ui update upstream use version
want web website what which why with word work xlsx you 一样 一次 一直 一键 上下文 上传 上次 上游 上线
上限 上面 下载 下载包 下载链接 下面 不了 不可以 不对 不必 不用 不能 不要 不要再 个人 中文 中断 为什么 为啥 主题
举例 之前 也可以 习题 了吗 云端 交互 交付 交流 什么 什么情况 什么时候 仅仅 今天 今日 介绍 仓库 仔细 付费 代理
代码 代码仓库 代码块 代码库 令牌 以及 仪表盘 价格 任务 任务管理器 仿真 优先 优化 会员 会议 会话 传到 传输 估算 但是
余额 作业 作品 作图 作答 作者 你帮 你来 使用 使用方法 使用说明 例如 例子 例题 保存 保留 信息 修 修复 修改
修正 修订 假如 做 做一 做一下 做个 做出 做完 做成 先 先不 先给 克隆 免费 入口 全部 公开 公开资料 公式
关联 关闭 具体 兼容 内存 内容 写 写作 写入 写出 冲突 准备 出现 出错 分支 分数 分析 分组 切换 列举
列表 刚才 创作 创建 删 删除 判断 别人 到底 制作 刷新 前端 剪辑 功能 加载 动态 动画 助手 包 匹配
区别 升级 单个 单价 占用 卡住 卡顿 卸载 历史 历程 压缩 压缩包 原因 原有 原来 原样 原理 原话 参数 参考
参考文献 参考资料 参赛 双语 反馈 发布 发版 发表 取消 变成 只要 只读 可不可以 可以 可以吗 可用 可用量 可编辑 可能 可视化
合入 合并 合并请求 同步 同类 名字 名次 名称 后台 后续 吗 启动 启用 告诉 周期 命令 命令行 咨询 哪一个 哪个
哪些 哪儿 哪里 回归 回滚 回答 团队 图 图中 图像 图标 图片 图表 图里 在哪里 地址 域名 填充 填入 填写
填表 增加 声音 处理 备份 复制 复查 复核 复现 复算 多大 多少 多少钱 多语言 大模型 大赛 太慢 失败 奖项 好的
如何 如何使用 如果 子代理 字体 字幕 字数 学习 学校 安全 安装 安装包 完善 完成 官网 定位 定时 实时 实测 实现
实际 实验 实验室 实验报告 实验数据 审查 审核 审阅 客户端 密钥 对比 对照 对话 对齐 导入 导出 导航 封装 封面 小工具
小程序 就行 展示 崩了 崩溃 工作 工具 工具包 工具调用 工单 已有 已经 市场 布局 希望 带 帮助 帮忙 帮我 干什么
年度 年报 幻灯片 应用 应用程序 应该 延迟 建模 建立 建议 开发 开发工具 开发者 开启 开机 开源 异常 弄 引用 归纳
形式 快捷键 怎么 怎么做 怎么样 怎样 性能 总结 总计 总量 恢复 情况 想要 意思 成功 成本 成绩 我就是 我想 我是
我来 我自己 截图 截屏 手动 手机 手机端 手记 打不开 打分 打包 打开 扣费 扩充 扩展 批量 找 找不到 技术 技能
报名 报告 报告书 报表 报错 拆解 拉取 拒绝 指令 指导 指标 按照 按钮 损坏 授权 排名 排查 排版 排行 接入
接口 推导 推理 推荐 推送 描述 提交 提供 提升 提示 提示词 提问 插件 插图 搜 搜搜 搜索 搞 搭建 摘要
撤销 播放 操作 操作系统 支付 支持 收费 收集 改 改为 改名 改成 改进 放到 故事 故障 效果 效率 教 教我
教材 教程 数学 数学建模 数据 数据库 数据来源 数据集 整体 整套 整理 文件 文件大小 文件夹 文字 文本 文案 文档 文献 文稿
文章 新功能 新增 新建 新版 新的 方案 方法 无法 无法启动 无需 日志 日期 旧版 时效性 时间 时间安排 是不是 是什么 是否
是谁 显示 智能 智能体 暂时 更换 更新 更新了 替换 最后 最新 月份 月报 有什么 有办法 有哪些 有没有 有问题 服务 服务器
期刊 本地 权限 材料 条件 来源 构建 查 查一下 查一查 查找 查查 查看 查询 查阅 标准 标题 校对 校验 样式
核实 核对 核验 格式 桌面 检查 检测 检索 模型 模式 模拟 模板 次数 正在 正常 正确 步骤 比如 比赛 比较
求 求解 汇总 没有 注册 流程 流量 测试 浏览 浏览器 海报 消息 消耗 润色 添加 清理 清空 渠道 游戏 源码
漏洞 演示 演示文稿 然后 照片 版式 版本 版权 状态 玩 环境 现在 现有 现状 生成 用 用了 用什么 用户 用法
用量 申报 申请 申请表 电脑 画 画图 画面 界面 登录 登陆 皮肤 目前 目录 直接 看 看一下 看下 看到 看看
真实 知识点 研究 硬件 确认 磁盘 示例 社区 禁止 禁用 私密 私有 移动端 移除 程序 空间 窗口 立绘 竞赛 端口
等等 答案 答辩 策略 简介 简单 简历 算法 管理员 系统 素材 练习 组件 细节 终端 结构 结果 结论 绘图 给出
给我 统计 继续 维护 缓存 编写 编程 编译 编辑 编辑器 缩小 缺口 缺失 网址 网盘 网站 网络 网页 美化 美术
翻译 翻页 考试 耗时 聊天 背景 能 能不能 能做 能否 能用 脚本 脱敏 自动 自动化 自动更新 自启动 英文 草稿 补充
补齐 表单 表格 装 装上 装个 装到 要求 规划 规则 规范 视图 视觉 视频 视频图 解决 解决方案 解压 解码 解答
解读 解释 解题 计划 计算 计费 订单 订阅 认证 讨论 让你 让我 训练 记录 记忆 讲稿 讲解 许可证 论文 设备
设置 设计 访问 证明 评价 评估 评分 评委 评审 评测 识别 诊断 试卷 试试 试题 试验 话题 详细 语言 语言模型
语音 说明 说明书 请 请你 请求 读取 课件 课堂 课程 课程设计 课设 调整 调用 调研 贡献 账单 账号 贴 费用
资料 资格 资源 资源包 赛题 超时 跑 路径 身份 转录 转换 转述 软件 辅导 输入 输出 迁移 过去 过程 运行
运行环境 近年 还原 还是 还没 还要 进展 进度 进程 进行中 远程 连接 迭代 退出 适合 适配 选中 选择 选择题 选项
选题 逐项 速度 避免 邮件 邮箱 部分 部署 配图 配置 配置文件 配色 配音 重启 重命名 重新 重构 重装 重试 链接
错了 错误 闪退 问题 问题单 阅读 附件 限制 限额 难度 集合 需求 需要 面板 面试 音效 音频 页数 页码 页面
项目 预估 预测 预览 题 题干 题目 题解 颜色 额度 风格 风险 验证 麻烦 默认
""".split())
zh = "|".join(sorted((re.escape(k) for k in WORDS if not k.isascii()), key=lambda s: (-len(s), s)))
en = "|".join(sorted(re.escape(k) for k in WORDS if k.isascii()))
pattern = re.compile(zh + "|(?<![a-z0-9_])(?:" + en + ")(?![a-z0-9_])")


def signals(text):
    clauses = []
    for clause in re.split(r"[，,。；;！？!?\n]", text):
        tags = [m.group() for m in pattern.finditer(clause) if m.group() in WORDS]
        if tags:
            item = "·".join(tags[:20])
            if item not in clauses:
                clauses.append(item)
        if len(clauses) >= 8:
            break
    return "；".join(clauses)


def skim(task):
    turns = []
    for m in task["messages"][:work_units._MAX_MESSAGES]:
        if (m.get("role") != "user" or task_kind._forwarded(m) or
                any(m.get(k) for k in ("_answer", "isMeta", "isCompactSummary"))):
            continue
        text, _, cut = work_units._read(m.get("content"), work_units._FIRST_CHARS)
        if cut or context_story._PRIVATE.search(text) or context_story._INJECTED.search(text):
            continue
        cue = signals(context_story.request_text(m))
        # Only the carrier type; a link alone is not a user request.
        if re.search(r"(?i)https?://github[.]com/[^/\s]+/[^/\s]+", text):
            cue = "仓库链接：" + cue
        elif re.search(r"(?i)[.](docx?|pptx?|pdf|xlsx?)\b", text):
            cue = "附文档：" + cue
        if cue and cue not in turns:
            turns.append(cue)
        if len(turns) == 7:
            break
    return " ／ ".join(turns)[:740]


def key(text, units):
    return json.dumps([text, units], ensure_ascii=False)


def align(expected, rows):
    remaining = Counter(expected)
    lookup = {}
    duplicates = set()
    for row in rows:
        k = key(row["brief"], row.get("units", []))
        if not remaining[k]:
            raise ValueError
        remaining[k] -= 1
        cue = row["cue"] or "无词表线索"
        if k in lookup:
            duplicates.add(k)
            if lookup[k] != cue:
                cue = None
        lookup[k] = cue
    if any(remaining.values()):
        raise ValueError
    for k in duplicates:
        lookup[k] = "同文共用：" + lookup[k] if lookup[k] else "同文，不补证"
    return [lookup[k] for k in expected]


def main():
    if sys.stdin.isatty() or sys.stdout.isatty():
        raise ValueError
    year = int(sys.argv[1])
    expected = [key(*pair) for pair in json.load(sys.stdin)]
    home = Path.home()
    codex = Path(os.getenv("CODEX_HOME") or home / ".codex")
    if (not expected or not 1970 <= year <= 9999 or not codex.is_absolute() or
            any(str(p).replace(chr(92), "/").startswith("//") for p in (home, codex))):
        raise ValueError
    rows = api["sessions"](home, codex, year, Counter(), briefs=True, cue_builder=skim)
    print(json.dumps(align(expected, rows), ensure_ascii=False))


if __name__ == "__main__":
    try:
        main()
    except Exception:
        sys.exit(1)
