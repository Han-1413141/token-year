// Display only. Keep the original labels for journal exports and report lookups.
// Callers escape the returned text and skip user-authored notes and quotations.
(() => {
  const locale = window.YearLocale;
  const tr = (en, ja) => locale.pick('', en, ja);
  const labels = new Map();
  function add(zh, en, ja) {
    labels.set(zh, [en, ja]);
  }

  add('月之暗面', window.YearLocale.msg('Moonshot AI'), 'Moonshot AI');
  add('通义千问', window.YearLocale.msg('Qwen'), 'Qwen');
  add('智谱', window.YearLocale.msg('Zhipu AI'), 'Zhipu AI');
  add('小米 MiMo', window.YearLocale.msg('Xiaomi MiMo'), 'Xiaomi MiMo');
  add('腾讯混元', window.YearLocale.msg('Tencent Hunyuan'), 'Tencent Hunyuan');
  add('豆包', window.YearLocale.msg('Doubao'), 'Doubao');
  add('其他模型', window.YearLocale.msg('Other models'), 'その他のモデル');
  add('未归类', window.YearLocale.msg('Unclassified'), '未分類');
  add(
    '部分 Codex 会话同时有新旧格式。已优先采用逐响应记录，未重复累加旧快照，只有旧快照的片段可能漏计。',
    window.YearLocale.msg('Some Codex sessions used both formats. We counted individual responses and skipped older snapshots to avoid double counting. Usage recorded only in those snapshots may be missing.'),
    '一部の Codex セッションに新旧両方の形式が含まれています。二重集計を避けるため、応答ごとの記録を優先しました。古いスナップショットにしかない使用量は集計から漏れている可能性があります。',
  );

  // The terms in topics.mjs and scenes.mjs can also appear in pairs in a sentence.
  const terms = new Map();
  function term(zh, en, ja) {
    terms.set(zh, [en, ja]);
  }
  term('排查与修复', window.YearLocale.msg('debugging and fixes'), '不具合の調査と修正');
  term('检索与研究', window.YearLocale.msg('search and research'), '検索と調査');
  term('数据分析', window.YearLocale.msg('data analysis'), 'データ分析');
  term('视觉与设计', window.YearLocale.msg('visual design'), 'ビジュアルデザイン');
  term('编程与开发', window.YearLocale.msg('coding and development'), 'プログラミングと開発');
  term('文字与表达', window.YearLocale.msg('writing and editing'), '文章作成と推敲');
  term('整理与规划', window.YearLocale.msg('organizing and planning'), '整理と計画');
  term('论文修改', window.YearLocale.msg('paper revisions'), '論文の修正');
  term('文献检索', window.YearLocale.msg('literature searches'), '文献検索');
  term('论文与实验', window.YearLocale.msg('papers and experiments'), '論文と実験');
  term('网页排版', window.YearLocale.msg('web page layout'), 'ウェブページのレイアウト');
  term('数据图表', window.YearLocale.msg('data visualization'), 'データの可視化');
  term('资料检索', window.YearLocale.msg('information retrieval'), '情報検索');
  term('模型评测', window.YearLocale.msg('model evaluation'), 'モデルの評価');
  term('模型选择', window.YearLocale.msg('model selection'), 'モデルの選択');
  term('模型训练', window.YearLocale.msg('model training'), 'モデルの学習');
  term('图片与插画', window.YearLocale.msg('images and illustrations'), '画像とイラスト');
  term('相册整理', window.YearLocale.msg('organizing photo albums'), 'アルバム整理');
  term('动画与视频', window.YearLocale.msg('animation and video'), 'アニメーションと動画');
  term('演示文稿', window.YearLocale.msg('presentations'), 'プレゼン資料');
  term('文字翻译', window.YearLocale.msg('translation'), '翻訳');
  term('写作与修改', window.YearLocale.msg('drafting and revising'), '執筆と修正');
  term('表格与数据', window.YearLocale.msg('spreadsheets and data'), '表計算とデータ');
  term('文件整理', window.YearLocale.msg('file organization'), 'ファイル整理');
  term('行程安排', window.YearLocale.msg('trip planning'), '旅行の計画');
  term('接口调试', window.YearLocale.msg('API debugging'), 'API のデバッグ');
  term('代码测试', window.YearLocale.msg('software testing'), 'コードのテスト');
  term('代码评审', window.YearLocale.msg('code review'), 'コードレビュー');
  term('网站开发', window.YearLocale.msg('web development'), 'ウェブ開発');
  term('构建与部署', window.YearLocale.msg('builds and deployment'), 'ビルドとデプロイ');
  term('按钮的位置', window.YearLocale.msg('button placement'), 'ボタンの位置');
  term('标题的字号', window.YearLocale.msg('title font size'), 'タイトルの文字サイズ');
  term('图片的间距', window.YearLocale.msg('image spacing'), '画像の間隔');
  term('页面布局', window.YearLocale.msg('page layout'), 'ページのレイアウト');
  term('相册里的照片', window.YearLocale.msg('photos in the album'), 'アルバムの写真');
  term('照片的拍摄日期', window.YearLocale.msg('photo dates'), '写真の撮影日');
  term('视频剪辑', window.YearLocale.msg('video editing'), '動画編集');
  term('动画的关键帧', window.YearLocale.msg('animation keyframes'), 'アニメーションのキーフレーム');
  term('透明背景', window.YearLocale.msg('transparent backgrounds'), '背景の透過');
  term('文献引用', window.YearLocale.msg('citations'), '文献の引用');
  term('论文摘要', window.YearLocale.msg('the paper’s abstract'), '論文の要旨');
  term('实验对照组', window.YearLocale.msg('the control group'), '実験の対照群');
  term('答题准确率', window.YearLocale.msg('answer accuracy'), '正答率');
  term('模型的调用方式', window.YearLocale.msg('how to call the model'), 'モデルの呼び出し方');
  term('单元测试', window.YearLocale.msg('unit tests'), '単体テスト');
  term('回归测试', window.YearLocale.msg('regression tests'), '回帰テスト');
  term('报错信息', window.YearLocale.msg('error messages'), 'エラーメッセージ');
  term('接口调用', window.YearLocale.msg('API calls'), 'API 呼び出し');
  term('表格里的数据', window.YearLocale.msg('spreadsheet data'), '表のデータ');
  term('重复的文件', window.YearLocale.msg('duplicate files'), '重複ファイル');
  term('车票', window.YearLocale.msg('tickets'), '乗車券');
  term('住宿', window.YearLocale.msg('lodging'), '宿泊先');
  term('演示文稿的封面', window.YearLocale.msg('the title slide'), '表紙スライド');

  function role(zh, en, ja, line, enLine, jaLine) {
    add(zh, en, ja);
    add(line, enLine, jaLine);
  }
  role(
    '赛博包工头',
    window.YearLocale.msg('Agent Foreman'),
    'エージェントの現場監督',
    '活可以不亲自干，但子代理得交作业。',
    window.YearLocale.msg('You delegate. Your subagents deliver.'),
    '任せた仕事は、サブエージェントにきっちり仕上げてもらう。',
  );
  role(
    '细节判官',
    window.YearLocale.msg('Detail Inspector'),
    '細部の審判',
    'AI 说做完了？先把证据端上来。',
    window.YearLocale.msg('The AI says it’s done? Let’s see the proof.'),
    'AI が「完了」だって？ まずは証拠を見せて。',
  );
  role(
    '报错驱魔师',
    window.YearLocale.msg('Bug Exorcist'),
    'バグ退治の達人',
    '报错可以吓人，但今天谁也别想装没看见。',
    window.YearLocale.msg('Scary error? Nobody’s looking away today.'),
    'どんなに怖いエラーでも、今日は見て見ぬふりはさせない。',
  );
  role(
    '资料囤囤鼠',
    window.YearLocale.msg('Research Squirrel'),
    '資料をため込むリス',
    '再存一篇，真的就最后一篇。',
    window.YearLocale.msg('Just one more paper. Last one, I promise.'),
    'もう一本だけ保存。今度こそ、これで最後。',
  );
  role(
    '表格炼金师',
    window.YearLocale.msg('Spreadsheet Alchemist'),
    '表計算の錬金術師',
    '给我一堆数，还你一点眉目。',
    window.YearLocale.msg('Give me a pile of numbers and I’ll find the pattern.'),
    '数字の山から、手がかりを見つけます。',
  );
  role(
    '性能榨汁机',
    window.YearLocale.msg('Speed Chaser'),
    '高速化の達人',
    '还能快一点？那就再挤一滴。',
    window.YearLocale.msg('A little faster? Let’s squeeze out one more drop.'),
    'まだ速くなる？ なら、もうひと絞り。',
  );
  role(
    '平行宇宙导演',
    window.YearLocale.msg('Multiverse Director'),
    '並行宇宙の映画監督',
    '现实只活一次，仿真先跑十种剧情。',
    window.YearLocale.msg('You only live once. Simulate ten endings first.'),
    '人生は一度きり。まずはシミュレーションで十通り試そう。',
  );
  role(
    '接口和事佬',
    window.YearLocale.msg('API Diplomat'),
    'API の仲裁役',
    '你俩别吵了，先把数据格式对上。',
    window.YearLocale.msg('No more arguing. Agree on a data format first.'),
    'けんかはそこまで。まずはデータ形式をそろえよう。',
  );
  role(
    '脑洞施工队',
    window.YearLocale.msg('Creative Crew'),
    'ひらめき工房',
    '别人说有个想法，你已经开始上色。',
    window.YearLocale.msg('They’re still pitching the idea. You’re already adding color.'),
    'みんながアイデアを語る頃には、もう色を塗り始めている。',
  );
  role(
    '文案气氛组',
    window.YearLocale.msg('Copy Charmer'),
    '言葉の演出家',
    '这段话差点意思？我给它加点人味。',
    window.YearLocale.msg('Something missing? I’ll give it a human touch.'),
    '文章がちょっと硬い？ 人の温もりを足してみよう。',
  );
  role(
    '从零起楼侠',
    window.YearLocale.msg('Ground-Up Builder'),
    'ゼロからの建築家',
    '文件夹空空，脑子里已经封顶。',
    window.YearLocale.msg('The folder is empty. In your head, the roof is on.'),
    'フォルダは空っぽ。頭の中ではもう屋根までできている。',
  );
  role(
    '需求拆迁队',
    window.YearLocale.msg('Task Splitter'),
    'タスク分解の達人',
    '大需求先别慌，拆开之后逐个安排。',
    window.YearLocale.msg('Big project? Break it down and take it one task at a time.'),
    '大きな依頼も慌てずに。小さく分けて一つずつ。',
  );
  role(
    '漏洞守门员',
    window.YearLocale.msg('Security Keeper'),
    'セキュリティの門番',
    '这道门想进可以，先过我的规矩。',
    window.YearLocale.msg('Want in? You’ll have to pass my checks.'),
    'ここを通るなら、まずは私のチェックを受けて。',
  );
  role(
    '出处追债人',
    window.YearLocale.msg('Source Sleuth'),
    '出典探偵',
    '话说得挺好，出处呢？',
    window.YearLocale.msg('Sounds good. What’s your source?'),
    'なるほど。で、出典は？',
  );
  role(
    '格式驯兽师',
    window.YearLocale.msg('Format Tamer'),
    '書式の調教師',
    '内容随便跑，格式必须站整齐。',
    window.YearLocale.msg('Let the ideas run wild. Keep the formatting in line.'),
    '発想は自由に。書式はきちんとそろえて。',
  );
  role(
    '兼容性端水大师',
    window.YearLocale.msg('Compatibility Ace'),
    '互換性の達人',
    '新老系统都是家人，一个也不能掉队。',
    window.YearLocale.msg('Old systems, new systems. Nobody gets left behind.'),
    '新しいシステムも古いシステムも、みんな置いていかない。',
  );
  role(
    '需求劝架大师',
    window.YearLocale.msg('Requirements Referee'),
    '要件の仲裁役',
    '两条需求打起来了，先让我劝劝。',
    window.YearLocale.msg('Two requirements at odds? Let me step in.'),
    '要件同士がけんかを始めたら、私の出番。',
  );
  role(
    '材料失踪案侦探',
    window.YearLocale.msg('Missing File Detective'),
    '紛失資料の名探偵',
    '线索少一半，案子还得往下办。',
    window.YearLocale.msg('Half the clues are missing. The case goes on.'),
    '手がかりは半分。それでも捜査は続く。',
  );
  role(
    '杂音过滤仙人',
    window.YearLocale.msg('Noise Filter'),
    '雑音を見抜く達人',
    '材料叽叽喳喳，重点自己站出来。',
    window.YearLocale.msg('Through all the chatter, the key points come through.'),
    '資料がどんなに騒がしくても、要点は浮かび上がる。',
  );
  role(
    '祖传方案终结者',
    window.YearLocale.msg('Tradition Breaker'),
    '前例破りの名人',
    '以前都这么做？今天试试别的。',
    window.YearLocale.msg('Always done it that way? Let’s try something new.'),
    'いつもこのやり方？ 今日は別の方法で。',
  );
  role(
    '模板续命大师',
    window.YearLocale.msg('Template Reviver'),
    'テンプレ再生職人',
    '祖传模板别扔，还能再战一轮。',
    window.YearLocale.msg('Keep that trusty template. It’s got another round in it.'),
    'その古いテンプレ、捨てないで。まだ使えるよ。',
  );
  role(
    '论文深海潜水员',
    window.YearLocale.msg('Research Diver'),
    '論文の深海ダイバー',
    '资料区太浅，往研究深处游一会儿。',
    window.YearLocale.msg('Time to leave the shallows and dive into the research.'),
    '浅瀬を離れて、研究の深みまで潜ってみよう。',
  );
  role(
    '专业课代表',
    window.YearLocale.msg('Resident Expert'),
    '専門知識の代表選手',
    '通用答案先等等，这题得上专业的。',
    window.YearLocale.msg('Hold the generic answer. This one needs a specialist.'),
    '一般論はひとまず置いて。ここは専門家の出番。',
  );
  role(
    '思路十八弯',
    window.YearLocale.msg('Logic Navigator'),
    '思考のナビゲーター',
    '不是绕远路，是这题真得拐几个弯。',
    window.YearLocale.msg('Some problems really do take a few twists and turns.'),
    'この問題を解くには、何度か角を曲がる必要がある。',
  );
  role(
    '证明题钉子户',
    window.YearLocale.msg('Proof Stickler'),
    '証明のこだわり派',
    '看起来对还不行，逻辑得走到最后。',
    window.YearLocale.msg('Looks right? Prove it all the way to the end.'),
    '正しそう？ 最後まで論理を追って証明しよう。',
  );
  role(
    '脑洞不打烊',
    window.YearLocale.msg('All-Night Inventor'),
    '年中無休の発明家',
    '标准答案没营业？那就自己开一家。',
    window.YearLocale.msg('No standard answer in stock? Let’s make our own.'),
    '模範解答は品切れ？ なら、自分で作ろう。',
  );
  role(
    '算力铁算盘',
    window.YearLocale.msg('Compute Accountant'),
    '計算資源のやりくり上手',
    '资源有上限，算盘没有下班时间。',
    window.YearLocale.msg('Resources have limits. Your calculator never clocks out.'),
    '使える資源には限りがある。そろばんは今日も休まない。',
  );
  role(
    '截止日特种兵',
    window.YearLocale.msg('Deadline Commando'),
    '締切の仕事人',
    '时间写进需求，行动立刻进入倒计时。',
    window.YearLocale.msg('Put a deadline in the brief and the countdown begins.'),
    '締切が決まった瞬間、カウントダウンが始まる。',
  );
  role(
    '全民通关设计师',
    window.YearLocale.msg('Inclusive Designer'),
    'みんなのための設計者',
    '别把门槛做成关卡，让大家都能进来。',
    window.YearLocale.msg('Skip the obstacle course. Let everyone in.'),
    '入り口を難関にしないで。誰でも入れるようにしよう。',
  );
  role(
    '对话连续剧主演',
    window.YearLocale.msg('Chat Series Star'),
    '会話ドラマの主役',
    '这段对话还有下一集，而且你是主演。',
    window.YearLocale.msg('There’s another episode of this chat, and you’re the star.'),
    'この会話には続きがある。主役はもちろん、あなた。',
  );
  role(
    '工具箱八爪鱼',
    window.YearLocale.msg('Toolbox Octopus'),
    '道具使いのタコ',
    '手里没点工具，都不好意思接这活。',
    window.YearLocale.msg('You’ve got a tool for every tentacle.'),
    'この仕事、八本の腕に道具をそろえてから引き受けたい。',
  );
  role(
    '代理套娃厂长',
    window.YearLocale.msg('Agent Nesting Pro'),
    '入れ子のエージェント使い',
    '我找个代理，代理说它也找了个代理。',
    window.YearLocale.msg('I hired an agent. Turns out my agent hired one too.'),
    'エージェントに頼んだら、その先でも別のエージェントに頼んでいた。',
  );
  add('按每项任务的拆解指数取平均', window.YearLocale.msg('Average task breakdown score'), '各タスクの分解指数の平均');
  add(
    '缺少计算比例所需的记录，暂不参与主类型排序',
    window.YearLocale.msg('Too few records to calculate a share. Excluded from the primary type ranking.'),
    '割合の計算に必要な記録が足りないため、メインタイプの順位付けから除外しました。',
  );

  // The three fictional stories in scripts/demo.mjs.
  add('一卷旧照片，又有了日期', window.YearLocale.msg('Old photos get their dates back'), '古い写真に日付が戻った夜');
  add(
    '你给旅行相册设了个小任务，每晚核对一批照片。那一晚，AI 把海边的日落和第二天的日出排回了正确的顺序。',
    window.YearLocale.msg('You asked AI to check a batch of travel photos every night. That night, it put the seaside sunset and the next morning’s sunrise back in order.'),
    '旅の写真を毎晩少しずつ確認するよう、AI に頼んでいました。その夜、海辺の夕日と翌朝の日の出の写真が、ようやく正しい順に並びました。',
  );
  add(
    '按约定的时间，开始检查旧相册。',
    window.YearLocale.msg('Right on schedule, AI started checking the old album.'),
    '予定どおり、古いアルバムの確認が始まりました。',
  );
  add(
    '对照另外一台相机的时间，找出了几张跨过零点的照片。',
    window.YearLocale.msg('A second camera’s timestamps helped identify a few photos taken after midnight.'),
    'もう一台のカメラの時刻と照らし合わせ、日付をまたいで撮った写真を何枚か見つけました。',
  );
  add(
    '照片排好了。还拿不准拍摄日期的那几张，被单独留给你确认。',
    window.YearLocale.msg('The photos were in order. AI set aside a few with uncertain dates for you to check.'),
    '並べ替えが終わりました。撮影日が曖昧な数枚は、あなたが確認できるように分けてあります。',
  );

  add('夜班列车，终于停对了站', window.YearLocale.msg('The night train finally hit its mark'), '夜行列車がぴたりと止まった');
  add(
    '你和 AI 做了一张会动的旅行地图。最后一处小毛病，是列车每次都要开过站台几像素才肯停下。',
    window.YearLocale.msg('You and AI made an animated travel map. One little glitch remained. The train kept rolling a few pixels past the platform.'),
    'AI と一緒に作った、動く旅の地図。最後に残ったのは、列車がいつもホームを数ピクセル通り過ぎてから止まる、小さな不具合でした。',
  );
  add(
    '给旅途中的每个停靠点加上站名，再把途经的城市用细线连起来。',
    window.YearLocale.msg('You labeled each stop and drew thin lines between the cities along the way.'),
    '停車する駅に一つずつ名前を付け、旅で通った街を細い線で結びました。',
  );
  add(
    '试了三次，列车都越过终点。你把动画放慢，逐帧看它从哪里开始偏。',
    window.YearLocale.msg('Three tries, three overshoots. You slowed the animation down and checked each frame to see where the train drifted off course.'),
    '三度試しても、列車は終点を通り過ぎます。動きを遅くして、どこからずれるのか一コマずつ確かめました。',
  );
  add(
    '改用站牌中心做坐标。最后一次试跑，小火车正好停在灯下。',
    window.YearLocale.msg('You used the center of the station sign as the target. On the last test run, the little train stopped right under the lamp.'),
    '駅名標の中心を目印に変えました。最後の試運転で、小さな列車は明かりの真下にぴたりと止まりました。',
  );

  add('给一整年的照片找个家', window.YearLocale.msg('A home for a year of photos'), '一年分の写真に居場所を');
  add(
    '旧照片散落在十几个文件夹里。那天，你和 AI 按地点和日期把它们排好，还为每次旅行选了一张封面。',
    window.YearLocale.msg('Old photos were scattered across more than ten folders. That day, you and AI sorted them by place and date and chose a cover photo for each trip.'),
    '十数個のフォルダに散らばっていた昔の写真。その日、AI と一緒に場所と日付で整理し、旅ごとに表紙の一枚を選びました。',
  );
  add(
    '先找同一张照片的不同副本，保留分辨率最高的那份。',
    window.YearLocale.msg('First you found the duplicates and kept the highest-resolution copy of each photo.'),
    'まずは重複した写真を探し、いちばん解像度の高いものを残しました。',
  );
  add(
    '对照车票日期，把相机时钟慢了几小时的那批照片重新排好。',
    window.YearLocale.msg('One camera was several hours slow. You used the dates on your tickets to put those photos back in order.'),
    'カメラの時計が数時間遅れていたときの写真は、切符の日付を手がかりに並べ直しました。',
  );
  add(
    '你选了海边那张天刚亮的照片，放在相册第一页。',
    window.YearLocale.msg('You chose a photo of the beach at dawn for the album’s first page.'),
    'アルバムの最初のページには、夜が明けたばかりの海辺の一枚を選びました。',
  );
  add('当天的 Codex 对话', window.YearLocale.msg('That day’s Codex chats'), 'その日の Codex での会話');
  add(
    '你又发来一条消息，让 AI 接着往下做。',
    window.YearLocale.msg('You sent another message asking AI to keep going.'),
    'もう一度メッセージを送り、AI に続きを頼みました。',
  );

  const capital = (s) => s[0].toUpperCase() + s.slice(1);
  const count = (n, unit) => n + ' ' + window.YearLocale.msg(unit + (n === '1' ? '' : 's'));
  function metrics(text) {
    let m = /^工具调用 (\d+) 次 \/ 用户对话 (\d+) 轮$/.exec(text);
    if (m)
      return tr(
        count(m[1], 'tool call') + ' / ' + count(m[2], 'user turn'),
        'ツール呼び出し ' + m[1] + ' 回 / ユーザーの発言 ' + m[2] + ' 回',
      );
    m = /^子代理 (\d+) \/ 全部代理 (\d+)$/.exec(text);
    if (m)
      return tr(
        count(m[1], 'subagent') + ' / ' + count(m[2], 'agent') + window.YearLocale.msg(' total'),
        'サブエージェント ' + m[1] + ' 件 / 全エージェント ' + m[2] + ' 件',
      );
    m = /^最大代理层级 (\d+)$/.exec(text);
    if (m) return tr(window.YearLocale.msg('Maximum agent depth ') + m[1], 'エージェントの最大深度 ' + m[1]);
    m = /^用户对话 (\d+) 轮 \/ 工作记录 (\d+) 条$/.exec(text);
    if (m)
      return tr(
        count(m[1], 'user turn') + ' / ' + count(m[2], 'work record'),
        'ユーザーの発言 ' + m[1] + ' 回 / 作業記録 ' + m[2] + ' 件',
      );
    m = /^相关要求：(\d+) \/ (\d+) 项已知任务；全部 (\d+) 项任务$/.exec(text);
    if (m)
      return tr(
        window.YearLocale.msg('Matching requirements in ') + m[1] + window.YearLocale.msg(' of ') + count(m[2], 'known task') + ' (' + m[3] + window.YearLocale.msg(' total)'),
        '該当する要件あり ' + m[1] + ' 件 / 判定可能 ' + m[2] + ' 件（全 ' + m[3] + ' 件）',
      );
    m = /^相关类别：(\d+) \/ (\d+) 条已完成工作记录$/.exec(text);
    if (m)
      return tr(
        window.YearLocale.msg('Matching categories in ') + m[1] + window.YearLocale.msg(' of ') + count(m[2], 'completed work record'),
        '該当する分類 ' + m[1] + ' 件 / 完了した作業記録 ' + m[2] + ' 件',
      );
    m = /^(\d+) 天的分时记录与日汇总不一致，年度总量按日汇总。$/.exec(text);
    if (m)
      return tr(
        window.YearLocale.msg('Hourly and daily totals differed on ') +
          count(m[1], 'day') +
          window.YearLocale.msg('. The annual total uses daily figures.'),
        m[1] + ' 日分の時間別集計と日別集計が一致しなかったため、年間合計には日別集計を使いました。',
      );
    m = /^(\d+) 项本地记录或文件未能完整解析。$/.exec(text);
    if (m)
      return tr(
        window.YearLocale.msg('Could not fully read ') +
          m[1] +
          (m[1] === '1' ? window.YearLocale.msg(' local record or file.') : window.YearLocale.msg(' local records or files.')),
        m[1] + ' 件のローカル記録またはファイルを完全には読み取れませんでした。',
      );
  }

  // An individual term can itself contain 与. Only split where both sides
  // are whole known labels. In particular, never translate part of a free-form note.
  function subject(text, heading = false) {
    const one = terms.get(text);
    if (one) return heading ? capital(tr(...one)) : tr(...one);
    if (text.length > 32) return;
    for (let i = 1; i < text.length - 1; i++) {
      if (text[i] !== '和' && text[i] !== '与') continue;
      const left = terms.get(text.slice(0, i));
      const right = terms.get(text.slice(i + 1));
      if (!left || !right) continue;
      const a = tr(...left),
        b = tr(...right);
      if (heading) return capital(a) + tr(' & ', 'と') + capital(b);
      return a + tr(window.YearLocale.msg(' and '), 'と') + b;
    }
  }

  function time(s) {
    return s.startsWith('前晚 ') ? tr(s.slice(3) + window.YearLocale.msg(' the night before'), '前夜の' + s.slice(3)) : s;
  }
  const messages = [
    [
      '你和 AI 聊起了',
      (s) => 'You and AI talked about ' + s + '.',
      (s) => 'AI と' + s + 'について話しました。',
    ],
    [
      '你在消息里提到了',
      (s) => 'You mentioned ' + s + ' in your message.',
      (s) => 'メッセージで' + s + 'に触れました。',
    ],
    ['这次聊的是', (s) => 'This time you discussed ' + s + '.', (s) => '今回の話題は' + s + 'でした。'],
    [
      '你又和 AI 说起了',
      (s) => 'You spoke with AI again about ' + s + '.',
      (s) => 'また AI と' + s + 'の話をしました。',
    ],
    [
      '在这条消息里，你和 AI 聊到了',
      (s) => 'In this message, you discussed ' + s + ' with AI.',
      (s) => 'このメッセージでは、AI と' + s + 'について話しました。',
    ],
    [
      '从这条消息的关键词看，当时的任务涉及',
      (s) => 'Keywords in this message suggest the task involved ' + s + '.',
      (s) => 'メッセージのキーワードから、' + s + 'に関する作業だったと考えられます。',
    ],
    [
      '这次交接的任务涉及',
      (s) => 'The handoff involved ' + s + '.',
      (s) => '引き継いだのは' + s + 'に関する作業でした。',
    ],
    [
      '这次定时任务涉及',
      (s) => 'This scheduled task involved ' + s + '.',
      (s) => '定期タスクの内容は' + s + 'でした。',
    ],
  ];

  function story(text) {
    if (!text.endsWith('。')) return;
    for (const [prefix, en, ja] of messages) {
      if (!text.startsWith(prefix)) continue;
      const topic = subject(text.slice(prefix.length, -1));
      if (topic) return tr(en(topic), ja(topic));
    }
    let m = /^这段对话先聊到([^，]+)，后来又说起([^。]+)。到了 (\d\d:\d\d)，你又回来让 AI 接着做。$/.exec(
      text,
    );
    if (m) {
      const first = subject(m[1]),
        second = subject(m[2]);
      if (!first || !second) return;
      return tr(
        window.YearLocale.msg('You started with ') +
          first +
          window.YearLocale.msg(', then moved on to ') +
          second +
          window.YearLocale.msg('. At ') +
          m[3] +
          window.YearLocale.msg(', you came back and asked AI to continue.'),
        '最初は' +
          first +
          '、次は' +
          second +
          'の話でした。' +
          m[3] +
          'に戻ってきて、AI に続きを頼みました。',
      );
    }
    m =
      /^((?:前晚 )?\d\d:\d\d)，你在这段对话里提到([^。]+)。到了 (\d\d:\d\d)，你又发来一句简短的叮嘱，让 AI 继续。$/.exec(
        text,
      );
    if (m) {
      const topic = subject(m[2]);
      if (!topic) return;
      return tr(
        window.YearLocale.msg('At ') +
          time(m[1]) +
          window.YearLocale.msg(', you mentioned ') +
          topic +
          window.YearLocale.msg('. At ') +
          m[3] +
          window.YearLocale.msg(', you sent a short message asking AI to continue.'),
        time(m[1]) + 'に' + topic + 'に触れ、' + m[3] + 'に短いメッセージで AI に続きを頼みました。',
      );
    }
    m = /^前面聊的是([^。]+)。到了 (\d\d:\d\d)，这段对话又说到了([^。]+)。$/.exec(text);
    if (m) {
      const first = subject(m[1]),
        second = subject(m[3]);
      if (!first || !second) return;
      return tr(
        window.YearLocale.msg('You were discussing ') + first + window.YearLocale.msg('. At ') + m[2] + window.YearLocale.msg(', the conversation turned to ') + second + '.',
        '最初は' + first + 'の話でした。' + m[2] + 'には' + second + 'に話題が移りました。',
      );
    }
    m = /^从 ((?:前晚 )?\d\d:\d\d) 到 (\d\d:\d\d)，你在同一段对话里不止一次提到([^。]+)。$/.exec(text);
    if (m) {
      const topic = subject(m[3]);
      if (!topic) return;
      return tr(
        window.YearLocale.msg('From ') +
          time(m[1]) +
          window.YearLocale.msg(' to ') +
          m[2] +
          window.YearLocale.msg(', you mentioned ') +
          topic +
          window.YearLocale.msg(' more than once in the same chat.'),
        time(m[1]) + 'から' + m[2] + 'まで、同じ会話で' + topic + 'に何度か触れました。',
      );
    }
    m = /^这天有 (\d+) 条发言能看出主题，其中 (\d+) 条提到([^，。]+)(?:，(\d+) 条提到([^。]+))?。$/.exec(
      text,
    );
    if (m) {
      const first = subject(m[3]),
        second = m[5] && subject(m[5]);
      if (!first || (m[5] && !second)) return;
      return tr(
        window.YearLocale.msg('We could identify the topic of ') +
          count(m[1], 'message') +
          window.YearLocale.msg(' that day. ') +
          m[2] +
          window.YearLocale.msg(' mentioned ') +
          first +
          (second ? window.YearLocale.msg(', and ') + m[4] + window.YearLocale.msg(' mentioned ') + second : '') +
          '.',
        'この日は、話題を特定できた発言が' +
          m[1] +
          '件ありました。' +
          first +
          'への言及が' +
          m[2] +
          '件' +
          (second ? '、' + second + 'への言及が' + m[4] + '件' : '') +
          'ありました。',
      );
    }
    m =
      /^按当天的首条发言归类，(\d+) 段对话中，有 (\d+) 段涉及([^，。]+)(?:，另有 (\d+) 段涉及([^。]+))?。$/.exec(
        text,
      );
    if (m) {
      const first = subject(m[3]),
        second = m[5] && subject(m[5]);
      if (!first || (m[5] && !second)) return;
      return tr(
        window.YearLocale.msg('We grouped ') +
          count(m[1], 'chat') +
          window.YearLocale.msg(' that day by opening message. ') +
          m[2] +
          window.YearLocale.msg(' involved ') +
          first +
          (second ? window.YearLocale.msg(', and ') + m[4] + window.YearLocale.msg(' involved ') + second : '') +
          '.',
        'その日の会話を最初の発言で分類すると、全' +
          m[1] +
          '件の会話のうち' +
          m[2] +
          '件が' +
          first +
          (second ? '、' + m[4] + '件が' + second : '') +
          'に関するものでした。',
      );
    }
  }

  locale.label = function label(text) {
    if (locale.lang === 'zh' || typeof text !== 'string') return locale.han(text);
    const pair = labels.get(text);
    if (pair) return tr(...pair);
    return subject(text, true) ?? metrics(text) ?? story(text) ?? text;
  };
})();
