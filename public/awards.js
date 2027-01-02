// The optional model is the family of ONE top model, not a sum over its siblings.
const companions = {
  DeepSeek: {
    company: ['深度求索', 'DeepSeek', 'DeepSeek'], version: 'V4 · V4.1 Flash',
    name: ['鲸尾精算师', 'The exact-fit whale', '一枠も余らせないクジラ'],
    text: [
      '百万 Token 的账本翻得动，多给一格内存？免谈。',
      'You ask for 191 slots. One flick of her whale tail and the line stops at exactly 191.',
      '青いスカートを揺らして尾びれで線を引く。191 枠の注文なら、ぴったり 191 枠。',
    ],
    fact: [
      'V4 支持百万 Token 上下文。一位游戏开发者请 V4.1 Flash 修一个越界问题，它建议把缓冲区从 128 扩到正好够用的 191，而不是 256。',
      'V4 brought a million-token context. Yet in one C++ test, V4.1 Flash proposed growing a buffer from 128 to the required 191 instead of rounding up to 256.',
      'V4 の文脈長は 100 万トークン。一方、ある開発者の C++ テストでは V4.1 Flash はバッファを 128 から必要な 191 に拡大する案を出した。256 には丸めなかった。',
    ],
    source: 'https://api-docs.deepseek.com/zh-cn/news/news260424',
    post: 'https://news.ycombinator.com/item?id=50129977',
  },
  GPT: {
    company: ['OpenAI', 'OpenAI', 'OpenAI'], version: 'GPT-5.5 · Codex',
    name: ['哥布林召唤师', 'Goblin summoner', 'ゴブリン召喚士'],
    text: [
      '你让白龙抓个 bug，她顺手给它编了一段地下城身世。',
      'You asked the white dragon to find a bug. She found it, then gave it a dungeon backstory.',
      '白竜にバグ探しを頼んだら、バグの生い立ちまでダンジョン仕立てで語ってくれた。',
    ],
    fact: [
      '网友调侃 GPT 怎么总惦记哥布林。4 月，OpenAI 专门发文追查这个习惯，连 Codex 里的 GPT-5.5 早期测试也出现过这种比喻。',
      'Readers joked about GPT’s goblin obsession. In April OpenAI traced the habit, including goblin metaphors in early GPT-5.5 tests in Codex.',
      'ゴブリン好きだと話題になった GPT。4 月に OpenAI が調査を公開し、Codex の GPT-5.5 初期テストでもこの比喩が見られたと報告した。',
    ],
    source: 'https://openai.com/index/where-the-goblins-came-from/',
    post: 'https://news.ycombinator.com/item?id=47959231',
  },
  Claude: {
    company: ['Anthropic', 'Anthropic', 'Anthropic'], version: 'Opus 4.6 · Claude Code',
    name: ['十六蟹编译队长', 'Captain of the compiler crabs', 'コンパイラ蟹隊長'],
    text: [
      '橙发队长翻开书，你交给她一道编程题。一回头，桌上横着走过一整支工程队。',
      'The redhead opens her book. You hand her a coding task. A whole engineering team scuttles across your desk.',
      '赤毛の隊長が本を開く。コードを頼んで目を離した隙に、机の上を開発チームが横歩き。',
    ],
    fact: [
      'Anthropic 用 16 个 Claude 智能体合写了能编译 Linux 的 C 编译器。社区桌宠 FlyingClawdPet 则把每个子智能体画成了一只迷你蟹。',
      'Anthropic used 16 Claude agents to build a C compiler that can compile Linux. Community app FlyingClawdPet gives each subagent a tiny crab.',
      'Anthropic は 16 の Claude エージェントで Linux をビルドできる C コンパイラを開発。ファン作の FlyingClawdPet では子エージェントが小さな蟹になる。',
    ],
    source: 'https://www.anthropic.com/research/building-c-compiler',
    post: 'https://github.com/PrincessCirno9/FlyingClawdPet/blob/2266ae247a0f387f99a3a93d67c2a514630000eb/README.md',
  },
  Gemini: {
    company: ['谷歌', 'Google', 'Google'], version: 'Gemini 3.1 Pro',
    name: ['鹈鹕的随车画师', 'Pelican cycling art director', 'ペリカン自転車部の美術監督'],
    text: [
      '猫耳一动，画笔一挥。你只说鹈鹕要骑车，没说还得给它带午饭。',
      'A flick of her cat ears, a stroke of the brush. You asked for a cycling pelican, not a packed lunch.',
      '猫耳がぴくり。自転車に乗るペリカンを頼んだだけなのに、お弁当まで付いてきた。',
    ],
    fact: [
      'Google 展示了用文字生成 SVG 动画。开发者 Simon Willison 拿骑车的鹈鹕出题，3.1 Pro 还往车筐里添了条鱼。',
      'Google showed text-to-SVG animation. When Simon Willison asked 3.1 Pro for a pelican on a bike, it even tucked a fish into the basket.',
      'Google が紹介した SVG アニメ生成。Simon Willison が 3.1 Pro に自転車に乗るペリカンを描かせると、かごには魚が一匹。',
    ],
    source: 'https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-3-1-pro/',
    post: 'https://simonwillison.net/2026/Feb/19/gemini-31-pro/',
  },
  Qwen: {
    company: ['阿里巴巴', 'Alibaba', 'Alibaba'], version: 'Qwen3.5',
    name: ['奶茶外交官', 'The 201-language tea shop', '201 言語のミルクティー店長'],
    text: [
      '折扇一收，千问只问你一句：少冰三分糖，今天想用哪种方言点？',
      'She folds her fan. Light ice, a little sugar. Which dialect are we ordering in today?',
      '扇子を閉じた千問から一問。氷少なめ、甘さ控えめ、今日はどの方言で注文する？',
    ],
    fact: [
      'Qwen3.5 支持 201 种语言和方言。春节请客的梗还进了社区桌宠 CrossPet：干完活，千问就双手递来一杯奶茶。',
      'Qwen3.5 supports 201 languages and dialects. Inspired by a holiday giveaway, community pet CrossPet has Qwen offer milk tea after a big job.',
      'Qwen3.5 は 201 の言語・方言に対応。春節のキャンペーンにちなみ、ファン作の CrossPet では仕事を終えた千問がミルクティーを差し出す。',
    ],
    source: 'https://github.com/QwenLM/Qwen3.8/blob/2ea10dc725823bf7c3e21ce8557cbe15245132ae/README.md',
    post: 'https://github.com/lokicorvus/crosspet/blob/397864f8b1d9b20f15181ad26bc5e738cddf3fe6/docs/prompts/角色-千问/README.md',
  },
  Kimi: {
    company: ['月之暗面', 'Moonshot AI', 'Moonshot AI'], version: 'Kimi K2.5 · Agent Swarm',
    name: ['月面百人团团长', 'Lunar swarm dispatcher', '月面の百人司令塔'],
    text: [
      '你只叫了一声 Kimi，白发女仆却抖开一张百人排班表。查资料的往左，做表格的往右。',
      'You called one Kimi. The silver-haired maid unfolded a hundred-person roster. Researchers left, spreadsheets right.',
      '一人を呼んだら銀髪のメイドが百人分のシフト表を広げた。調査班は左、表計算班は右。',
    ],
    fact: [
      'K2.5 的智能体集群测试版能调度最多 100 个子智能体，合计最多调用 1,500 次工具。到了 K2.6，网友让它画骑车的鹈鹕，它还配了动画调速器。',
      'K2.5’s Agent Swarm beta can coordinate up to 100 subagents and 1,500 tool calls across the parallel workflow. In a later K2.6 test, even a cycling pelican got animation speed controls.',
      'K2.5 の Agent Swarm ベータ版は最大 100 の子エージェントをまとめ、並列処理全体で最大 1,500 回ツールを呼び出せる。 後の K2.6 はペリカンの自転車に速度調整まで付けた。',
    ],
    source: 'https://www.kimi.com/blog/kimi-k2-5.html',
    post: 'https://news.ycombinator.com/item?id=47837045',
  },
  GLM: {
    company: ['智谱', 'Z.ai', 'Z.ai'], version: 'GLM-5.1',
    name: ['八小时桌面狐', 'Eight-hour desktop fox', '八時間で仕上げるキツネ'],
    text: [
      '黑耳狐狸搭完了桌面，又把工时表推回来：工时？咱们按 Token 算呀。',
      'The fox slides the timesheet aside. “Kidding. I bill by token.” The desktop, however, is real.',
      '狐がタイムカードを脇へ。「冗談よ、トークン払いでね」。デスクトップのほうは本物だ。',
    ],
    fact: [
      '智谱展示过一次 8 小时、1,200 多步的 Linux 桌面搭建。按 Token 收费的狐狸笑话，出自社区的 ZCode 角色卡。',
      'Z.ai showed an eight-hour Linux desktop build with over 1,200 steps. The fox’s billing joke comes from a community ZCode persona.',
      '智譜が公開した Linux デスクトップ構築の例は 8 時間、1,200 ステップ超。料金の冗談はコミュニティの ZCode キャラ設定から。',
    ],
    source: 'https://www.zhipuai.cn/zh/research/157',
    post: 'https://github.com/tzzzzzzzx/zcode-persona-modes/blob/c903098d696e78ce626596fe78efcc57cbda2d2c/README.md',
  },
  Grok: {
    company: ['xAI', 'xAI', 'xAI'], version: 'Grok 4.20',
    name: ['举斧查证官', 'Axe-wielding fact-checker', '斧の検証官'],
    text: [
      '“Grok，这是真的吗？”金斧还没落下，提问的人已经自己敲完了验证命令。',
      '“Grok, is this true?” Before the axe lands, the person asking has run the check themselves.',
      '「Grok、これ本当？」金の斧が下りる前に、質問者が自分で検証コマンドを打っていた。',
    ],
    fact: [
      '一位网友看到 Rust 统计时真的这么问了，又自己动手查了一遍。遇到更复杂的问题，Grok 4.20 的多智能体模式可派 4 或 16 个智能体分工。',
      'A reader did just that over some Rust stats. For bigger questions, Grok 4.20 offers teams of 4 or 16 agents to investigate in parallel.',
      'Rust の統計にこう反応し、自分で確かめた読者がいた。より複雑な調査なら Grok 4.20 は 4 または 16 のエージェントで分担できる。',
    ],
    source: 'https://docs.grok.com/developers/model-capabilities/text/multi-agent.md',
    post: 'https://news.ycombinator.com/item?id=48790179',
  },
  MiniMax: {
    company: ['稀宇科技', 'MiniMax', 'MiniMax'], version: 'MiniMax M2.7',
    name: ['百遍重拍导演', 'Director of one more take', 'もう一回！の監督'],
    text: [
      '场记板一响，第 101 条开拍。这回导演要改的不是剧本，是自己的工作方法。',
      'The clapperboard is wearing out. The director watches the failed take, restores the last cut and calls for another.',
      'カチンコがすり減りそうだ。失敗映像を見て「前のほうがいい。戻してもう一回！」。',
    ],
    fact: [
      '阮一峰问，MiniMax 是在“卷”自己吗？M2.7 跑了上百轮实验，分析失败、修改辅助框架，再按评测结果保留或回退。',
      'Writer Ruan Yifeng asked if MiniMax was competing with itself. M2.7 ran over 100 rounds of experiments, revising its harness and keeping or reverting changes after evaluation.',
      '阮一峰が「自分と競争しているのか」と評した M2.7。100 回を超す実験で失敗を分析し、実行基盤の修正を評価して採用か撤回を決めた。',
    ],
    source: 'https://www.minimax.io/news/minimax-m27-en',
    post: 'https://github.com/ruanyf/articles/blob/9530717208612ed9dd1ad7897f3aaf95adfe8052/2026/ar/20260318-minimax2.7.md',
  },
  MiMo: {
    company: ['小米', 'Xiaomi', 'Xiaomi'], version: 'MiMo-V2.5-TTS',
    name: ['方块世界配音兔', 'Block-world voice bunny', 'ブロック世界の声優うさぎ'],
    text: [
      '兔耳朵竖起来了。今天村口的招呼，是用方言慢悠悠地说，还是一口气喊到矿洞里？',
      'Ears up! Should the village greeting come in a lazy local drawl or echo all the way down the mine?',
      'うさ耳がぴん。村の挨拶はのんびり方言で、それとも坑道まで届く大声で？',
    ],
    fact: [
      'MiMo 的 VoiceDesign 能用一句话定义新音色。还有玩家为《我的世界》的女仆模组提交了接入提案，支持方言、语速和情绪调节。',
      'VoiceDesign defines a new voice from one sentence. A Minecraft mod contributor proposed adding MiMo speech with dialect, pace and emotion controls.',
      'VoiceDesign は一文で新しい声を設計できる。マインクラフトのメイド MOD には、方言・速さ・感情の指定に対応する MiMo の導入案も。',
    ],
    source: 'https://mimo.xiaomi.com/mimo-v2-5-tts/index-zh',
    post: 'https://github.com/TartaricAcid/TouhouLittleMaid/pull/1143',
  },
  Doubao: {
    company: ['字节跳动', 'ByteDance', 'ByteDance'], version: 'Seed 2.0',
    name: ['摇耳朵哄睡员', 'Bedtime ear wiggler', '耳を揺らす寝かしつけ係'],
    text: [
      '长片看得下，晚安说得短。她刚捧起小豆包，枕边那对毛绒耳朵就动了。',
      'Long films, short goodnights. As she lifts little Doubao, a pair of plush ears wiggles by the pillow.',
      '長い映画も、おやすみの短い一言も。小さな豆包を抱くと枕元のぬいぐるみの耳が動く。',
    ],
    fact: [
      'Seed 2.0 能看小时级长视频。ToyMom 的作者却给豆包安排了个短活：为侄女的玩偶写温柔短句，由控制板带动耳朵。',
      'Seed 2.0 handles hour-long videos. The maker of ToyMom gave Doubao a shorter job: gentle lines for a niece’s toy. A microcontroller moves its ears.',
      '1 時間級の動画も扱う Seed 2.0。一方 ToyMom の作者は姪のために豆包で優しい短文を作り、マイコンで人形の耳を動かした。',
    ],
    source: 'https://seed.bytedance.com/zh/blog/seed-2-0-official-launch',
    post: 'https://github.com/jiegenghua/ToyMom',
  },
  Hunyuan: {
    company: ['腾讯', 'Tencent', 'Tencent'], version: 'Hunyuan3D · HY-World 2.0',
    name: ['雪屋道具师', 'Snow-cabin prop maker', '雪の山小屋の小道具係'],
    text: [
      '红围巾一系，带着小企鹅进组。门、卧榻都备好了，至于家具能不能踢，得看游戏导演。',
      'Red scarf on, penguin in tow. Door and daybed ready. Whether you can kick the furniture is up to the game designer.',
      '赤いマフラーにペンギンを連れて現場入り。扉も寝椅子も完成。家具を蹴れるかはゲーム監督次第。',
    ],
    fact: [
      '独立游戏作者用 Hunyuan3D 做了雪屋里的五件道具。腾讯今年还开放了 HY-World 2.0 的推理代码，能从单张图生成可漫游的三维场景。',
      'An indie game used Hunyuan3D for five cabin props. Tencent also released HY-World 2.0 inference code to turn a single image into an explorable 3D scene.',
      'インディーゲームの雪の家に Hunyuan3D 製の小道具が五つ。テンセントは一枚の画像から歩き回れる 3D 空間を作る HY-World 2.0 の推論コードも公開。',
    ],
    source: 'https://github.com/Tencent-Hunyuan/HY-World-2.0/blob/main/README_zh.md',
    post: 'https://github.com/aignoblin/image-blaster-unity',
  },
  Llama: {
    company: ['Meta', 'Meta', 'Meta'], version: 'Llama 3.2 · 1B',
    name: ['替鱼验船的羊驼', 'The fish’s boat inspector', '魚目線の船舶検査員'],
    text: [
      '羊驼钻进鱼的角色里，仰头盯着船底：这船影每次都换角度，是不是在躲我？',
      'A fluffy llama plays a fish and looks up. The boat’s shadow keeps changing angle. Is it hiding from me?',
      'ふわふわのラマが魚になって見上げる。「船影の角度が毎回違う。私から隠れてる？」',
    ],
    fact: [
      '8 月的一次社区实验让三个小模型扮鱼点评渔船。作者觉得，只有 Llama 3.2 1B 既没出戏，又真对发动机位置提了意见。',
      'In an August experiment, three small models played fish reviewing a boat. The author singled out Llama 3.2 1B for staying in character and critiquing the engine placement.',
      '8 月に三つの小型モデルが魚になって漁船を審査。実験者は、魚になりきってエンジンの位置にまで意見した Llama 3.2 1B に注目した。',
    ],
    source: 'https://github.com/SuperInstance/lucineer-system/blob/master/wesley-journal/experiment-015-three-fish-review-the-boat.md',
  },
  Mistral: {
    company: ['Mistral AI', 'Mistral AI', 'Mistral AI'], version: 'Voxtral Realtime',
    name: ['法棍速记员', 'Baguette stenographer', 'バゲット速記士'],
    text: [
      '你还没讲完巴黎那家面包店的地址，红帽速记员就挥着法棍，把前半句敲在了屏幕上。',
      'You’re halfway through a Paris bakery address. A wave of the baguette and the first words are already on screen.',
      'パリのパン屋の住所を言い終える前に、赤帽の速記士がバゲットを振り、画面にはもう前半が。',
    ],
    fact: [
      'Voxtral Realtime 支持 13 种语言实时转写。开发者把它装进 Mac 菜单栏，断网也能边说边出字，不用等一句话说完。',
      'Voxtral Realtime transcribes 13 languages. A developer put it in the Mac menu bar for local dictation, with words appearing before the speaker stops.',
      '13 言語をリアルタイムで文字にする Voxtral。開発者が Mac のメニューバーに入れ、端末内で話し終わる前から文字が出るようにした。',
    ],
    source: 'https://mistral.ai/news/voxtral-transcribe-2/',
    post: 'https://news.ycombinator.com/item?id=47178784',
  },
};
const milestones = {
  seasons: [
    ['四季随行者', 'Four-season rider', '四季の旅人'],
    ['一年有三百多天，你为它盖下了至少三百枚日期章。', 'At least 300 different dates bear your stamp this year.', '一年に少なくとも300個の日付印を集めた。'],
  ],
  hundred: [
    ['百日旅人', 'Hundred-day traveler', '百日の旅人'],
    ['数到第一百个有记录的日子，车窗外的风景也换了几轮。', 'By your hundredth active day, the view had changed more than once.', '百日目を迎えるまでに、車窓の景色も何度か変わった。'],
  ],
  billion: [
    ['银河摆渡人', 'Galaxy ferryman', '銀河の渡し守'],
    ['每一枚 Token 都是星尘，你送过河的已经有十亿枚。', 'A billion grains of stardust have crossed the river on your ferry.', '星屑を十億粒も、向こう岸まで運んだ。'],
  ],
  pass: [
    ['星光持票人', 'Starlight passenger', '星の乗客'],
    ['这一年的 Token 攒成了一张票。下一站，由你来定。', 'A year of tokens makes one ticket. You choose the next stop.', '一年分のトークンが一枚の切符に。次の駅を決めるのはあなた。'],
  ],
};

export const albums = Object.freeze(Object.keys(companions));

export function portrait(model) {
  return albums.includes(model) ? `gallery/portrait-${model.toLowerCase()}.webp` : 'art/portrait-guide.webp';
}

export function award(entry, pick) {
  const model = entry.model;
  if (albums.includes(model)) {
    const { company, version, name, text, fact, source, post } = companions[model];
    const artist = model === 'DeepSeek' ? '上善无形 × ZipZipPipe' : model === 'MiMo' ? '甶丶' : 'ZipZipPipe';
    const license = ['DeepSeek', 'GPT', 'Claude', 'Grok'].includes(model) ? 'CC BY-NC-SA 4.0'
      : model === 'MiMo' ? 'CC BY-NC' : pick('仅限非商用', 'Noncommercial', '非商用');
    return { id: model, title: pick(...name), story: pick(...text), company: pick(...company),
      version, fact: pick(...fact), source, post, artist, license };
  }
  const id = entry.activeDays >= 300 ? 'seasons'
    : entry.activeDays >= 100 ? 'hundred'
    : entry.total >= 1e9 ? 'billion' : 'pass';
  const [name, text] = milestones[id];
  return { id, title: pick(...name), story: pick(...text) };
}
