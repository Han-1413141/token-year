# 模型使用历程的本地分档与选图

适用范围为年报中本年有正 Token 用量的型号。用户在本地生成 Token、费用报告时，原有 CLI 的两个生成器都会经过 annualArt。只要副本带有 local-portraits/credits.json 和对应 WebP，生成器就按需装入所选图片和署名。预览和常规本机生成共用代码，未改变任何统计、计价、上传字段或客户端取数流程。[网站图鉴](https://year.modelcost-ai.com/portraits.html?lang=zh-CN) 和在线示例只使用公开清单里的作品。构建脚本按固定键复制图片和对应署名。个人添加的图片请用自定义接口，避免覆盖公开文件。可下载的示例年报仍使用项目自制插画。原有自定义插画接口保留。自定义的 variants 对象整体替代附加包，空对象可单次禁用。

## 如何识别

- public/reel.js 的 identity 先匹配开发方与系列，处理命名空间、完整日期、部分已知旧快照、路由标记、Bedrock 地区和版本标记、常见 Ollama 参数写法。客户端、价格和背景不参与判定。名称在报告中保持原样，不合并快照或改写统计。NVIDIA 的 Nemotron 即使带 Llama 前缀也按 NVIDIA 判断。未知开发方保留中性旅伴。
- lineup 只比较这一份汇总里同一个开发方的型号。优先按厂商已明确的产品线与档位判断，多代旗舰按 topLines 的明确次序分组。未单列的同厂型号按普通处理。档位相同按年度用量、已有活跃天数、稳定键选择展示代表。未知后缀不靠猜测加入旗舰。模型更新后应核对资料再更新清单。这是年报的外观分档，不能推断所有任务的实测性能。
- 可识别的同厂最高非轻量型号按基准身量的 100% 展示，其他非轻量型号约 88%，轻量约 70%，Nano 等约 62%。只有轻量型号时仍保持小号。MiniMax 是厂商名，Highspeed 和 UltraSpeed 是速度标识，均不直接当成 Mini。闪电版、Lite 等按厂商定位处理，例如豆包 2.1 Lite 居中，2.0 Mini 属轻量。
- 原画席位沿用主力规则，不用身高或出现顺序抢占。每家只有一张经典图。先在本厂用量达到最高值一半的主力里选用量最多的旗舰，若无合适旗舰则选用量第一。用量相同依次看旗舰、活跃天数与稳定键。leadShare 集中在 reel.js。只有一个型号时，即使是 Mini 也保留画师原版并缩小显示。少量试用的高档型号可以用最大身量和换装。
- portraits 先分原画，后分具体型号专属图、同族各档通用图、同系列旧服装和中性旅伴。不同型号不会分到其他厂商的服装。新系列无画师原版，单独使用 AI 设定。没有对应图时按可用素材回退。中性旅伴耗尽时允许重复。离线报告只嵌入选中的附加画稿，两个页面按相同映射重播。画师原作与社区图的条款见 [署名与许可](../public/portraits.LICENSE.txt)，新图对应关系见 [附加画稿清单](../local-portraits/credits.json)。

## 产品线核对入口

下表给出分档依据和示例，名称与定位以记录时的产品线为准。展示规则不等同实时模型排行榜。完整可识别写法见 [reel.js](../public/reel.js)。

| 开发方 | 型号示例与资料 |
|---|---|
| OpenAI | [GPT 系列](https://developers.openai.com/api/docs/models/all) 的 Astra、Sol、Luna，[GPT-5](https://openai.com/gpt-5/)、[Codex Spark](https://openai.com/index/introducing-gpt-5-3-codex-spark/) 和[旧快照](https://developers.openai.com/api/docs/deprecations) |
| Google | [Gemini](https://aistudio.google.com/docs/models) 的 Carbon、Neon、Hydrogen，以及 [Pro 与 Flash](https://blog.google/innovation-and-ai/models-and-research/google-deepmind/google-gemini-updates-io-2025/) |
| Anthropic | [Claude](https://platform.claude.com/docs/en/models/overview) 的 Fable、Opus、Sonnet、Haiku 和[版本名](https://platform.claude.com/docs/en/about-claude/models/model-ids-and-versions) |
| DeepSeek | [V4 Pro 和 Flash](https://api-docs.deepseek.com/zh-cn/news/news260910/)，[历史路由](https://api-docs.deepseek.com/updates/)可能变动 |
| 阿里云 | [Qwen](https://help.aliyun.com/zh/model-studio/text-generation-model) 的 Max、Plus、Flash 及小参数量版本 |
| 月之暗面 | [Kimi Code](https://www.kimi.com/en/help/kimi-code/models) 的 K3.1 Pro 和 [K3.2 Flash](https://www.kimi.com/en/blog/kimi-k3-2-flash) |
| 智谱 | [GLM](https://docs.bigmodel.cn/cn/update/new-releases) 的 5 系列、Flash 与 [4.5 Air](https://huggingface.co/zai-org/GLM-4.5-Air) |
| xAI | [Grok](https://docs.grok.com/developers/models) 与[历史迁移](https://docs.grok.com/developers/migration/may-15-retirement)，Fast 不一律降为 Mini |
| MiniMax | [M4 与高速版](https://platform.minimax.io/docs/guides/text-generation)，[M3.1 Flash](https://www.minimax.io/blog/minimax-m31f) |
| 小米 | [MiMo](https://mimo.mi.com/docs/zh-CN/updates/model) 的 Pro、UltraSpeed、Flash |
| 字节跳动 | [豆包 Seed](https://seed.bytedance.com/zh/seed2/) 的 Pro、Lite 与 Mini |
| 腾讯 | [混元](https://hunyuan.tencent.com/model/hy-model) 的 HY4 和 Flash |
| Meta | [Llama 4](https://ai.meta.com/blog/llama-4-multimodal-intelligence/) 的 Maverick 与 Scout，[Muse](https://dev.meta.ai/) 与 Llama 是不同系列 |
| Mistral AI | [模型目录](https://docs.mistral.ai/models) 的 Large、Medium、Small 和 Ministral |
| 百度 | [文心 5.1](https://ernie.baidu.com/blog/zh/posts/ernie-5.1-0508-release/)、[千帆](https://cloud.baidu.com/product/qianfan_home/model_3.html) 的基础版与轻量版 |
| Amazon | [Nova](https://docs.aws.amazon.com/nova/latest/userguide/what-is-nova.html) 的 Premier、Pro、Lite、Micro 和 [Nova 2](https://aws.amazon.com/cn/about-aws/whats-new/2025/12/nova-2-foundation-models-amazon-bedrock/) |
| Cohere | [Command](https://docs.cohere.com/docs/models) 的 A、R、R7B |
| NVIDIA | [Nemotron 3](https://research.nvidia.com/labs/nemotron/Nemotron-3/) 的 Ultra、Super、Nano |
