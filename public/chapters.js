// The private report and the synthetic tour use the same views.
window.yearChapters = ({ $, get, intro, full, fmt, pct, esc, safeModel, arrow, modal, asset, toast, costText }) => {
  const L = window.YearLocale?.pick ?? ((zh) => zh);
  const translate = window.YearLocale?.label ?? ((text) => text);
  const enCount = (n, noun) => full(n) + ' ' + window.YearLocale.msg(noun + (n === 1 ? '' : 's'));
  const turns = (n) => L(`${full(n)} 轮`, enCount(n, 'turn'), `${full(n)} ターン`);
  const modelCostDocs = 'https://github.com/Han-1413141/ModelCost/blob/main/';
  const readme = 'README.' + window.YearLocale.code + '.md';
  const collectorGuide = modelCostDocs + 'modelcost-stats/i18n/' + readme;
  const contributionGuide = modelCostDocs + 'docs/i18n/' + readme + '#contribute';
  const siteURL = (path) => {
    const target = new URL(path, 'https://modelcost-ai.com/');
    target.searchParams.set('lang', window.YearLocale.code);
    return target.href;
  };
  const open = (hash, text) =>
    `<a class="portal" href="${siteURL(hash)}" target="_blank" rel="noopener noreferrer">${text} ↗</a>`;
  const action = (name, label) => `<button class="minor" data-act="${name}">${label} ${arrow}</button>`;
  const costLink = () => costText
    ? `<a class="portal" href="./cost-year-2026.html?lang=${window.YearLocale.code}">${esc(costText.title)} →</a>`
    : '';
  const summaryLink = () =>
    `<button type="button" class="portal guideLink" data-act="summary">${L('什么是脱敏摘要？', 'What’s a redacted summary?', '匿名化した概要とは？')}</button>`;

  // The example never goes through exportDay, the leaderboard, or the network.
  function summary() {
    const d = get();
    const canChoose = !d?.demo && d?.activity?.journals?.length;
    const exampleOnly = !d || d.demo;
    modal(
      `<span class="guideKicker">${L('MODELCOST　 /　 脱敏工作摘要', 'MODELCOST　 /　 Redacted work summary', 'MODELCOST　 /　 作業概要の匿名化')}</span>${L('一天一张工作卡，原话留在电脑里', 'One card per day. Your words stay on your device.', '1日1枚の作業記録。会話は端末に残ります。')}`,
      `<p class="guideIntro">${L('你让 AI 修了个网页报错。来回问了几轮？调了多少次工具？脱敏摘要只记下这些数字和你选的类别。可以留给自己复盘，也可以单独提交为私人日记，看看 ModelCost 给你的 VBTI 协作反馈。', 'You asked AI to fix a web page. How many turns did it take? How many tools did it call? A redacted summary keeps the counts and the categories you choose. Keep it for yourself or submit it separately as a private journal entry for VBTI feedback from ModelCost.', 'AI にウェブページのエラー修正を頼んだとき、何回やり取りし、何回ツールを使いましたか？ 匿名化した概要に残すのは、こうした数値と選んだ分類です。手元で振り返るほか、非公開の日記として別途送信すると、ModelCost から VBTI のフィードバックを受け取れます。')}</p>
      <div class="guideGrid">
        <section class="guideSample">
          <div class="guideBadge">${L('虚构示例　·　试着勾选', 'Fictional example · Try the checkbox', '架空の例 · チェックしてみよう')}</div>
          <h3>${L('这一天，你让 AI 修了个网页报错', 'You asked AI to fix a web page error', 'AI にウェブページのエラー修正を頼んだ日')}</h3>
          <div class="miniReceipt">
            <span>${L('12 月 30 日　/　Codex', 'Dec 30　/　Codex', '12月30日　/　Codex')}</span>
            <div><b>5<small>${L('轮输入', 'inputs', '回の入力')}</small></b><b>18<small>${L('次工具调用', 'tool calls', '回のツール呼び出し')}</small></b><b>3<small>${L('个线程', 'threads', 'スレッド')}</small></b></div>
            <output id="sampleResult" aria-live="polite">${L('仅计量 · 不含任务类别', 'Counts only · No task category', '集計値のみ · タスク分類なし')}</output>
          </div>
          <label class="checkExample"><input type="checkbox" id="sampleKind">${L('附上任务类别「排查与修复」', 'Include the “Debugging and fixes” category', '「不具合の調査と修正」を含める')}</label>
        </section>
        <section class="guideLimit">
          <strong class="localBadge"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3M12 14v3"/></svg>${L('看年报、在本机预览和保存文件，都不会上传', 'Viewing, previewing and saving files on your device never uploads data.', '年次レポートの閲覧、端末でのプレビュー、ファイル保存ではデータを送信しません。')}</strong>
          <h3>${L('单独确认提交后，ModelCost 才会收到', 'What ModelCost receives after you confirm submission', '送信を別途承認すると ModelCost に届く情報')}</h3>
          <p>${L('所选日期、时区和时段，Codex 输入轮数、工具与已记录的模型调用次数、线程数量和层级，以及你勾选的类别。另含生成时间、随机编号、校验值和格式信息。', 'The date, time zone and time range you select, Codex input turns, tool calls, recorded model calls, thread counts and depth, and selected categories. The file also includes a creation timestamp, a random ID, a checksum and format details.', '選んだ日付、タイムゾーン、時間帯、Codex の入力回数、ツールと記録済みのモデルの呼び出し回数、スレッド数と階層、選択した分類です。作成日時、ランダム ID、チェックサム、形式情報も含みます。')}</p>
          <h3>${L('日记文件里没有', 'What the journal file leaves out', '日記ファイルに含まれない情報')}</h3>
          <p>${L('原话、AI 回复、代码、文件和路径、账号、密钥、会话 ID、常用字词，也不含模型名、Token 数值、费用或全年明细。', 'Your messages, AI replies, code, files, paths, accounts, keys, session IDs, frequent words or phrases, model names, token counts, costs and annual details.', 'あなたの発言、AI の返答、コード、ファイル、パス、アカウント、鍵、セッション ID、頻出語句、モデル名、トークン数、費用、年間の明細です。')}</p>
        </section>
      </div>
      <div class="guideFooter"><div class="actions">
       ${
         canChoose
           ? `<button class="primary" data-act="journal">${L('选一天，先看预览', 'Choose a day to preview', '日付を選んで確認')} ${arrow}</button>`
           : exampleOnly
             ? `<button class="primary" data-act="generate">${L('生成我的年报', 'Create my report', '年次レポートを作成')} ${arrow}</button>`
             : `<span>${L('这份报告没有可导出的 Codex 单日记录。', 'This report has no daily Codex records to export.', 'エクスポートできる Codex の日別記録がありません。')}</span>`
       }
       ${action('features', d?.activity?.requestStats ? L('查看我的首问统计', 'My opening prompts', '最初の依頼を集計') : L('了解 600 项本地统计', 'Explore 600 local metrics', '端末で集計する600項目'))}
       <button class="portal" data-act="contributeInfo">${L('怎样用 ModelCost 比较成本？', 'How does ModelCost compare costs?', 'ModelCost で費用を比べるには？')}</button></div>
       <p class="fine">${L('正式提交时，客户端另带 ModelCost 访问凭据。站点能看到连接 IP，也能关联同一身份的记录。若已绑定 GitHub，日记可归入该账号。日记不参与公开排名或共享统计。日期和数字仍可能让人认出你，请保管好私人链接。', 'When you submit, the client sends ModelCost credentials separately. The site can see your IP address and link records from the same identity. If GitHub is linked, the entry may be associated with that account. Journals stay off public leaderboards and out of shared statistics. Dates and counts can still identify you. Keep private links to yourself.', '送信時にはクライアントが ModelCost の認証情報を別途送ります。サイトは接続元の IP アドレスを確認し、同一利用者の記録を関連付けられます。GitHub と連携済みの場合、日記がそのアカウントに紐づくことがあります。日記は公開ランキングや共有統計の対象外です。日付や数値で個人が特定される可能性があるため、非公開リンクは共有しないでください。')}</p>
      </div>`,
      'summaryGuide',
    );
    $('#sampleKind').onchange = (event) => {
      $('#sampleResult').textContent = event.target.checked
        ? L(
            '计量 + 排查与修复 · 不含原话',
            'Counts + debugging and fixes · No messages',
            '集計値 ＋「不具合の調査と修正」· 発言なし',
          )
        : L('仅计量 · 不含任务类别', 'Counts only · No task category', '集計値のみ · タスク分類なし');
    };
  }

  function contributeInfo() {
    modal(
      `<span class="guideKicker">${L('MODELCOST　 /　 工作贡献', 'MODELCOST　 /　 Share work data', 'MODELCOST　 /　 作業データの提供')}</span>${L('做成同一件事，哪个模型更划算？', 'Which model costs less for the same job?', '同じ作業なら、どのモデルがお得？')}`,
      `<p>${L('一次调用便宜的模型，反复返工后还便宜吗？ModelCost 把相近任务的用量、费用、耗时和验收结果放在一起看。你可以用自己的记录复盘，也可以自愿贡献统计，让别人选模型时多一份参考。', 'A model may cost less per call. Does it still save money after retries? ModelCost compares usage, cost, time and acceptance results for similar tasks. Review your own records or opt in to share statistics that help others choose a model.', '1回の呼び出しが安いモデルでも、やり直しが続いたらどうでしょう。ModelCost では似た作業の使用量、費用、時間、検収結果を比べられます。手元で振り返ったり、希望すれば統計を提供して他の人のモデル選びに役立てたりできます。')}</p>
      <div class="featureDemo">
       <div><small>${L('01　选范围', '01　Scope', '01　範囲を選ぶ')}</small><b>${L('先看一项工作', 'Pick one job', '作業を1つ選ぶ')}</b>${L('例如一次修复。把重试和子代理的投入算在一起，单独查看验收证据。', 'Take a bug fix. Include retries and subagent work, then check the evidence that it passed.', '例えば不具合の修正なら、再試行とサブエージェントの分も含め、検収の根拠は別に確認します。')}</div>
       <div><small>${L('02　本机核对', '02　Review locally', '02　端末で確認')}</small><b>${L('比较付出与结果', 'Compare cost and outcome', '費用と成果を比べる')}</b>${L('核对任务类别、交付量、模型、Token 和费用。价格估算和实际账单分开看。', 'Check the category, deliverables, model, tokens and cost. Keep estimates separate from actual bills.', '分類、成果物の量、モデル、トークン数、費用を確認します。見積額と実際の請求額は別々に見ます。')}</div>
       <div><small>${L('03　你来决定', '03　Your choice', '03　公開範囲を決める')}</small><b>${L('选好再提交', 'Review before sending', '送る前に選ぶ')}</b>${L('可只保存私人记录、参与统计，或允许公开分组摘要。以客户端最终预览为准。', 'Keep a private record, contribute to statistics or allow a public group summary. Check the final client preview.', '非公開で保存するか、統計に参加するか、グループ別の概要を公開するかを選びます。クライアントの最終プレビューで確認してください。')}</div>
      </div>
      <h3>${L('贡献工作数据需要单独授权', 'Sharing work data requires separate consent', '作業データの提供には別途同意が必要です')}</h3>
      <p>${L('确认工作贡献时，可能提交时间范围、随机标识、任务类别和验收、代理与轮次、模型和用量、资源及费用等结构化字段。请逐项检查。对话、源码、路径、原始账单和密钥不应放进提交包。', 'A submission may include dates and times, random IDs, task categories and acceptance results, agents and turns, models and usage, resources and costs. Check each field. Leave out conversations, source code, paths, raw bills and keys.', '送信内容には期間、ランダム ID、タスク分類と検収結果、エージェントとターン数、モデルと使用量、リソースと費用などが含まれる場合があります。各項目を確認し、会話、ソースコード、パス、請求書の原本、鍵は含めないでください。')}</p>
      <p class="fine">${L('也可以先用仓库自带的虚构任务离线试跑，不需要登录或提供自己的记录。下方外链不附带年报数据。', 'Try the sample task in the repository offline. No sign-in or personal records needed. The links below carry no report data.', 'リポジトリの架空のタスクをオフラインで試せます。ログインや自分の記録は不要です。下のリンクにレポートのデータは含まれません。')}</p>
      <div class="actions"><a class="portal" href="${collectorGuide}" target="_blank" rel="noopener noreferrer">${L('试跑一份合成任务 ↗', 'Try a sample task ↗', 'サンプルタスクを試す ↗')}</a>
      <a class="portal" href="${contributionGuide}" target="_blank" rel="noopener noreferrer">${L('查看参与步骤 ↗', 'How to contribute ↗', '参加手順を見る ↗')}</a>
      ${open('', L('打开 ModelCost', 'Open ModelCost', 'ModelCost を開く'))}${action('summary', L('返回脱敏摘要', 'Back to redacted summaries', '匿名化した概要に戻る'))}</div>`,
      'summaryGuide',
    );
  }

  const requestLabels = {
    demand_apply: L('直接要求动手', 'Asked for action', '実行を依頼'),
    demand_mutation: L('修改已有成果', 'Requested a revision', '既存の成果物を修正'),
    has_verification_request: L('主动要求核验', 'Asked for verification', '検証を依頼'),
    has_constraints: L('明确提出限制', 'Set explicit constraints', '制約を明示'),
    brief_multi_pass: L('多轮处理或复核', 'Requested multiple passes', '複数回の作業や確認を依頼'),
    brief_official_check: L('要求查官方来源', 'Requested official sources', '公式情報を指定'),
    brief_editable_output: L('要求可编辑文件', 'Requested editable files', '編集可能なファイルを指定'),
    demand_expansion: L('提出扩展范围', 'Expanded the scope', '範囲の拡大を依頼'),
    demand_inquiry: L('只有提问线索', 'Question only', '質問のみ'),
    brief_per_item_result: L('要求逐项交付', 'Requested itemized results', '項目別の結果を依頼'),
    has_acceptance: L('写明验收条件', 'Set acceptance criteria', '検収条件を明示'),
    has_decomposition: L('要求分步处理', 'Requested a step-by-step approach', '段階的な作業を依頼'),
  };
  function features() {
    const s = get()?.activity?.requestStats;
    const cards = s
      ? Object.entries(requestLabels)
          .filter(([k]) => s.counts[k]?.[1])
          .sort(([a], [b]) => s.counts[b][0] - s.counts[a][0])
          .map(([k, label]) => {
            const [n, base] = s.counts[k];
            return `<div><span>${label}</span><strong>${full(n)} <small>/ ${full(base)}</small></strong></div>`;
          })
          .join('')
      : '';
    modal(
      '<span class="guideKicker">MODELCOST STATS　 /　 1.3</span>' +
        (s
          ? L(
              '这一年，你怎么开口请 AI 帮忙？',
              'How did you start conversations with AI this year?',
              '今年、AI にどう切り出しましたか？',
            )
          : L(
              '同样修一个报错，哪次更省力？',
              'Which attempt fixed the same bug with less work?',
              '同じエラーを少ない手間で直せたのは？',
            )),
      `${
        s
          ? `<p>${L(`从 ${full(s.analyzed)} 段 Codex 主对话中，各取今年第一条可识别的发言。下表给出命中次数和有依据的对话数，一句话可以命中多项。`, window.YearLocale.msg`We took the first identifiable message this year from each of ${enCount(s.analyzed, 'main Codex conversation')}. Each row shows matches out of conversations with enough evidence. A message can match several rows.`, `Codex のメイン会話 ${full(s.analyzed)} 件から、今年最初に識別できた発言を1件ずつ抽出しました。表には該当件数と判定できた会話数を示します。1つの発言が複数の項目に該当することがあります。`)}${s.shortened ? L(`${full(s.shortened)} 条长输入只读了部分内容。`, window.YearLocale.msg` We read only part of ${enCount(s.shortened, 'long prompt')}.`, `長い入力 ${full(s.shortened)} 件は一部のみ読み取りました。`) : ''}</p>
          <div class="featureCounts">${cards}</div>`
          : `<p>${L('假设两个模型都说修好了。一个只试了一次，另一个重试了三次，最后谁通过了测试？把相近的工作放在一起看，才能判断花在哪儿、哪种模型更合算。', 'Two models say they fixed the bug. One tried once, the other retried three times. Which one passed the tests? Comparing similar tasks shows where the effort went and which model gave better value.', '2つのモデルが「直りました」と答えました。片方は一度で、もう片方は3回やり直しました。テストを通ったのはどちらでしょう？ 似た作業を比べると、何に手間がかかり、どちらがお得だったかが見えてきます。')}</p>
        <div class="featureDemo"><div><small>${L('开始时', 'At the start', '開始時')}</small><b>${L('要交付什么？', 'What was requested?', '何を納品する？')}</b>${L('修改已有功能、要求兼容、交付前跑测试。', 'Modify a feature, maintain compatibility and run tests before delivery.', '既存機能を修正し、互換性を保ち、納品前にテストします。')}</div>
        <div><small>${L('过程中', 'Along the way', '作業中')}</small><b>${L('花了多少？', 'What did it take?', 'どれだけ使った？')}</b>${L('工具调用、模型切换、重试、耗时和 Token。', 'Tool calls, model switches, retries, time and tokens.', 'ツール呼び出し、モデル切り替え、再試行、時間、トークン数。')}</div>
        <div><small>${L('结束后', 'At the end', '終了後')}</small><b>${L('结果如何？', 'Did it work?', '結果は？')}</b>${L('分别看检查结果、独立验收和有依据的费用。', 'Review checks, independent acceptance and documented costs separately.', 'チェック結果、第三者の検収、根拠のある費用を別々に確認します。')}</div></div>`
      }
      <h3>${L('为什么有 600 项？这些会上传吗？', 'Why 600 fields? Are they uploaded?', 'なぜ600項目？ 送信されるの？')}</h3>
      <p>${L('ModelCost 的本地采集器有 600 项字段，其中 207 项只用提问当时能获得的信息。其余要靠后续记录，缺少证据就留空。年报只汇总其中 12 个首问特征，既不据此判断任务完成，也不把这些特征装进日记或榜单。', 'Of the 600 fields in the local ModelCost collector, 207 use only information available at the time of the request. The rest need later records and stay blank without evidence. This report summarizes 12 opening prompt features. It never uses them to judge completion or includes them in journals or leaderboard submissions.', 'ModelCost が端末で集計する600項目のうち、207項目は依頼時の情報だけを使います。残りはその後の記録が必要で、根拠がなければ空欄です。年次レポートでは最初の依頼の特徴を12項目だけ集計します。完了判定には使わず、日記やランキングの送信内容にも含めません。')}</p>
      <p class="fine">${L('要逐项核算，可用采集器读取自己选的任务文件。想让其他人参考同类工作的费用，可另走 ModelCost 的工作贡献流程，先看预览再决定是否参与统计。', 'To check each field, run the collector on task files you choose. To share cost data for similar jobs, use the separate ModelCost contribution flow. Preview the data before opting in.', '項目ごとの確認には、選んだタスクファイルを収集ツールで読み込みます。同じ作業の費用を他の人に役立てたい場合は、ModelCost の作業データ提供画面で内容を確認してから統計への参加を決められます。')}</p>
      <div class="actions">${action('summary', L('返回脱敏摘要', 'Back to redacted summaries', '匿名化した概要に戻る'))}<a class="portal" href="${collectorGuide}" target="_blank" rel="noopener noreferrer">${L('试用本地采集器 ↗', 'Try the local collector ↗', 'ローカル収集ツールを試す ↗')}</a>${action('contributeInfo', L('怎样比较成本？', 'How do I compare costs?', '費用を比べるには？'))}</div>`,
      'summaryGuide featureGuide',
    );
  }

  const strip = (items) =>
    '<div class="metrics">' +
    items.map(([v, t]) => `<div><b>${v}</b><small>${t}</small></div>`).join('') +
    '</div>';
  const bars = (list, total) =>
    `<div class="insightBars">${list
      .map(
        ([label, n], i) => `<div style="--i:${i}">
    <span>${esc(label)}</span><i><b style="width:${(100 * n) / total}%"></b></i><strong>${full(n)}</strong></div>`,
      )
      .join('')}</div>`;
  const sorted = (obj) => Object.entries(obj).sort(([, a], [, b]) => b - a);
  const sum = (x) => Object.values(x).reduce((a, b) => a + b, 0);
  const effortName = {
    minimal: L('极低', 'Minimal', '最小'),
    low: L('低', 'Low', '低'),
    medium: L('中', 'Medium', '中'),
    high: L('高', 'High', '高'),
    xhigh: L('超高', 'Extra high', '非常に高い'),
    max: L('最高', 'Maximum', '最大'),
    none: L('关闭', 'Off', 'オフ'),
  };
  const modeName = {
    default: L('默认', 'Default', 'デフォルト'),
    task: L('任务', 'Task', 'タスク'),
    plan: L('计划', 'Plan', '計画'),
    execute: L('执行', 'Execute', '実行'),
    code: L('代码', 'Code', 'コード'),
    agent: L('代理', 'Agent', 'エージェント'),
    pair_programming: L('结对', 'Pair programming', 'ペアプログラミング'),
  };
  const time = (n) =>
    n >= 3600000
      ? (n / 3600000).toFixed(1) + L(' 小时', ' hr', ' 時間')
      : n >= 60000
        ? (n / 60000).toFixed(1) + L(' 分钟', ' min', ' 分')
        : Math.round(n / 1000) + L(' 秒', ' sec', ' 秒');
  const index = (a) => a.indexOf(Math.max(...a));
  const dollars = (n) =>
    n.toLocaleString('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: n > 0 && n < 0.01 ? 6 : 2,
    });
  const number = (n) => (n == null ? L('未记录', 'Not recorded', '記録なし') : full(n));

  const noCodex = L(
    '<h2>这一页，留给下一次。</h2><p>没有读到可用的 Codex 记录。其他工具的用量仍保留在年报里。</p>',
    '<h2>Maybe next time.</h2><p>No usable Codex records were found. Usage from other tools is still in your report.</p>',
    '<h2>このページは、また次回。</h2><p>利用できる Codex の記録がありません。ほかのツールの使用量はレポートに残っています。</p>',
  );

  function words() {
    const { activity: a, word } = get(),
      quote = a?.phrases?.[0];
    const heading = quote
      ? `<p>${L('这一年，你最常对 AI 说', 'What you said to AI most often this year', '今年、AI にいちばんよく言ったこと')}</p>
    <h2 class="quote">${L('「', '“', '「')}${esc(quote[0])}${L('」', '”', '」')}</h2><p>${L(`这句话在 <strong>${full(quote[1])} 条消息</strong>里出现过。`, window.YearLocale.msg`You used this phrase in <strong>${enCount(quote[1], 'message')}</strong>.`, `この言葉を使ったメッセージは <strong>${full(quote[1])} 件</strong>でした。`)}${quote[0] === '继续' ? L('<br>有些事情，一次回答还不够。', '<br>Sometimes one reply just isn’t enough.', '<br>一度の返事では終わらないこともありますね。') : ''}</p>`
      : word
        ? L(
            `<h2>写得最多的汉字是 <em>「${esc(word[0])}」</em></h2><p>它出现了 ${full(word[1])} 次。这次没有找到重复的短句。</p>`,
            window.YearLocale.msg`<h2>Your most frequent Chinese character was <em>“${esc(word[0])}”</em></h2><p>It appeared ${enCount(word[1], 'time')}. No repeated phrases were found.</p>`,
            `<h2>いちばん書いた漢字は <em>「${esc(word[0])}」</em></h2><p>${full(word[1])} 回登場しました。繰り返し使った短いフレーズは見つかりませんでした。</p>`,
          )
        : L(
            '<h2>这一页，留白。</h2><p>你关闭了文字统计，或没有可识别的用户消息。</p>',
            '<h2>A blank page for now.</h2><p>Text statistics are off, or no user messages could be identified.</p>',
            '<h2>このページは空白です。</h2><p>テキスト集計がオフか、識別できるユーザーの発言がありません。</p>',
          );
    const stats = [];
    if (quote && word)
      stats.push([
        L('「', '“', '「') + esc(word[0]) + L('」', '”', '」'),
        L(
          `${full(word[1])} 次 · 最常用汉字`,
          window.YearLocale.msg`${enCount(word[1], 'use')} · top Chinese character`,
          `${full(word[1])} 回 · 最頻出の漢字`,
        ),
      ]);
    if (a?.inputs)
      stats.push(
        [full(a.inputs), L('条可识别的发言', 'messages identified', '識別できた発言数')],
        [pct(a.questions, a.inputs), L('的发言带有问号', 'with a question mark', '疑問符のある発言の割合')],
      );
    return (
      intro(5, L('写给 AI 的话', 'Your words to AI', 'AI にかけた言葉')) +
      heading +
      (stats.length ? strip(stats) : '') +
      `<button class="note" data-act="help">${L('短句和字频只在本机显示，不进入分享图片或榜单。↗', 'Phrases and character counts stay on this device, out of share images and rankings. ↗', '語句と文字の頻度は端末内のみで表示し、共有画像やランキングには載せません。↗')}</button>`
    );
  }
  function work() {
    const c = get().activity?.codex;
    const head = intro(6, L('工作手记', 'Work notes', '仕事の記録'));
    if (!c?.taskCount)
      return (
        head +
        L(
          '<h2>你的任务，由你来定义。</h2><p>没有可归类的 Codex 首条发言。启用本地文字统计后，才能生成任务分类。</p>',
          '<h2>You define the task.</h2><p>No opening Codex messages could be classified. Task categories require local text statistics.</p>',
          '<h2>何を頼むかは、あなた次第。</h2><p>分類できる Codex の最初の発言がありません。タスクの分類には端末でのテキスト集計が必要です。</p>',
        ) +
        action('calendar', L('看看用量规律', 'Explore usage patterns', '使用傾向を見る'))
      );
    const known = c.tasks.filter(([s]) => s !== '未归类'),
      top = known[0];
    const classified = full(sum(known.map((x) => x[1])));
    return (
      head +
      (top
        ? `<h2>${L(`在能归类的对话里，<br><em>${esc(translate(top[0]))}</em>最多。`, window.YearLocale.msg`Your most common category<br>was <em>${esc(translate(top[0]))}</em>.`, `分類できた会話の中で<br>最多は <em>${esc(translate(top[0]))}</em>。`)}</h2>`
        : L(
            '<h2>这些对话还难以归类。</h2>',
            '<h2>These chats were hard to classify.</h2>',
            '<h2>まだ分類できない会話です。</h2>',
          )) +
      `<p>${L(`在 ${full(c.taskCount)} 段 Codex 对话里，${classified} 段可以从首条发言看出方向。`, window.YearLocale.msg`The first message gave a clear topic in ${classified} of ${enCount(c.taskCount, 'Codex conversation')}.`, `Codex の会話 ${full(c.taskCount)} 件のうち、最初の発言から目的がわかったのは ${classified} 件でした。`)}</p>` +
      bars(
        known.slice(0, 4).map(([name, n]) => [translate(name), n]),
        c.taskCount,
      ) +
      `<div class="actions tight">${action('taskList', L('查看任务摘要', 'View task summary', 'タスク概要を見る'))}${get().activity?.requestStats ? action('features', L('我的首问统计', 'My opening prompts', '最初の依頼を集計')) : action('calendar', L('我的高峰时段', 'My peak hours', 'よく使う時間帯'))}</div>
      <small class="note">${L('按关键词粗分，一段对话只归一类。次数不代表完成的任务数。', 'Each chat gets one approximate category based on keywords. Counts reflect chats, not completed tasks.', 'キーワードを基に1つの会話を1分類に振り分けます。件数は完了したタスクの数とは異なります。')}</small>`
    );
  }
  function taskList() {
    const c = get().activity.codex;
    modal(
      L('这些事，你常找 AI 帮忙', 'What you asked AI to help with', 'AI によく頼んだこと'),
      `<p>${L('每段 Codex 主对话取首条可识别的用户输入。多次追问仍算一段，没匹配到关键词的单列。', 'We use the first identifiable user message in each main Codex conversation. Follow-ups stay in the same conversation. Chats without a keyword match are listed separately.', 'Codex のメイン会話ごとに、最初に識別できたユーザーの発言を使います。追加の質問は同じ会話として数え、キーワードに一致しないものは別にまとめます。')}</p>
    ${bars(
      c.tasks.map(([name, n]) => [translate(name), n]),
      c.taskCount,
    )}<p class="fine">${L('这些分类留在本机。只有你在 VBTI 日记里单独核对并选中的目标，才会写入导出文件。', 'These categories stay on your device. Only goals you review and select separately in your VBTI journal go into the export.', '分類は端末に残ります。VBTI 日記で個別に確認して選んだ目標だけをファイルに書き出します。')}</p>
    <div class="actions">${summaryLink()}${action('features', L('查看首问与统计口径', 'Opening prompts and methods', '最初の依頼と集計方法'))}</div>`,
    );
  }
  function calendar() {
    const { months, weekdays, clock, total } = get(),
      peak = index(clock);
    const days = L(
      ['一', '二', '三', '四', '五', '六', '日'],
      [window.YearLocale.msg('Monday'), window.YearLocale.msg('Tuesday'), window.YearLocale.msg('Wednesday'), window.YearLocale.msg('Thursday'), window.YearLocale.msg('Friday'), window.YearLocale.msg('Saturday'), window.YearLocale.msg('Sunday')],
      ['月', '火', '水', '木', '金', '土', '日'],
    );
    const month = index(months);
    const monthName = (i, width) =>
      new Date(2026, i, 1).toLocaleDateString(window.YearLocale.code, { month: width });
    const peakTokens = fmt(Math.max(...months));
    const share = pct(Math.max(...months), total);
    const weekday = days[index(weekdays)];
    const mini = (values, labels) =>
      `<div class="hist">${values.map((v, i) => `<button title="${labels[i]} · ${full(v)} ${L('Token', 'tokens', 'トークン')}" aria-label="${labels[i]}${L('，', ', ', '、')}${full(v)} ${L('Token', 'tokens', 'トークン')}" data-chart-info="${labels[i]}　${fmt(v)}"><i style="height:${Math.max(2, (92 * v) / (Math.max(...values) || 1))}px"></i><span>${labels[i]}</span></button>`).join('')}</div>`;
    modal(
      L('这一年的节奏', 'Your busiest times', 'この1年のリズム'),
      `<p>${L(`<strong>${month + 1} 月</strong>最忙，共 ${peakTokens} Token，占全年 ${share}。按星期汇总，周${weekday}最多。`, window.YearLocale.msg`<strong>${monthName(month, 'long')}</strong> was your busiest month with ${peakTokens} tokens, ${share} of your yearly total. ${weekday} was your busiest day of the week.`, `最も使用量が多かったのは <strong>${month + 1}月</strong>。${peakTokens} トークンで年間の ${share} を占めました。曜日別では${weekday}曜日が最多でした。`)}</p>
      ${mini(
        months,
        months.map((_, i) => L(i + 1 + '月', monthName(i, 'short'), i + 1 + '月')),
      )}
      <h3>${sum(clock) ? L(`全年最忙的时段　${peak}:00 到 ${peak + 1}:00`, window.YearLocale.msg`Peak hour　${peak}:00–${peak + 1}:00`, `最もよく使った時間帯　${peak}:00〜${peak + 1}:00`) : L('缺少小时记录', 'No hourly records', '時間別の記録なし')}</h3>
      ${mini(
        clock,
        clock.map((_, i) => String(i).padStart(2, '0')),
      )}<p class="fine" id="barValue" aria-live="polite">${L('选中一根柱子查看用量，小时按生成时的本地时区统计。', 'Select a bar to see usage. Hours use the local time zone when the report was generated.', '棒を選ぶと使用量が表示されます。時刻はレポート作成時の現地時間です。')}</p>`,
    );
    for (const el of document.querySelectorAll('[data-chart-info]'))
      for (const k of ['focus', 'mouseenter', 'click'])
        el.addEventListener(k, () => ($('#barValue').textContent = el.dataset.chartInfo));
  }
  function modes() {
    const c = get().activity?.codex;
    if (!c?.sessions) return intro(7, L('工作方式', 'How you worked', '作業スタイル')) + noCodex;
    const entries = sorted(c.effort),
      n = sum(c.effort);
    return (
      intro(7, L('工作方式', 'How you worked', '作業スタイル')) +
      (n
        ? `<h2>${L(`最常用的思考强度<br>是 <em>${effortName[entries[0][0]]} · ${esc(entries[0][0])}</em>。`, window.YearLocale.msg`Your go-to reasoning effort<br>was <em>${effortName[entries[0][0]]}</em>.`, `最もよく使った推論の強度は<br><em>${effortName[entries[0][0]]} · ${esc(entries[0][0])}</em>。`)}</h2>
      <p>${L(`有记录的 ${full(n)} 轮里，你有 ${pct(entries[0][1], n)} 使用了这一档。`, window.YearLocale.msg`You used this setting in ${pct(entries[0][1], n)} of ${enCount(n, 'recorded turn')}.`, `記録のある ${full(n)} ターンのうち ${pct(entries[0][1], n)} でこの設定を使いました。`)}</p>
      ${bars(
        entries
          .slice(0, 4)
          .map(([s, v]) => [window.YearLocale?.lang === 'en' ? effortName[s] : effortName[s] + ' ' + s, v]),
        n,
      )}`
        : L(
            '<h2>一次提问，背后有多少步？</h2>',
            '<h2>How much went into one request?</h2>',
            '<h2>1つの依頼の裏には、どれだけの作業が？</h2>',
          ) +
          strip([
            [number(c.tools), L('次工具调用', 'tool calls', 'ツール呼び出し回数')],
            [number(c.children), L('个子代理', 'subagents', 'サブエージェント数')],
          ])) +
      `<div class="actions tight">${n || sum(c.mode) || sum(c.speed) ? action('modeList', sum(c.speed) ? L('思考、协作与快速模式', 'Reasoning, collaboration and speed', '推論・協働・高速モード') : L('思考与协作模式', 'Reasoning and collaboration', '推論と協働モード')) : ''}${action('details', L('运行与缓存', 'Runtime and cache', '実行時間とキャッシュ'))}</div>
      <small class="note">${L(`主线程共记录 ${full(c.turns)} 轮。各项只统计有明确标记的轮次。`, window.YearLocale.msg`Main threads recorded ${enCount(c.turns, 'turn')}. Each metric counts only explicitly tagged turns.`, `メインスレッドに ${full(c.turns)} ターンの記録があります。各項目は明示的な記録があるターンだけを集計します。`)}</small>`
    );
  }
  function modeList() {
    const c = get().activity.codex;
    function group(title, info, labels) {
      const total = sum(info);
      if (!total) return '';
      return (
        `<h3>${title}　${turns(total)}</h3>` +
        bars(
          sorted(info).map(([k, n]) => [labels[k], n]),
          total,
        )
      );
    }
    modal(
      L('你是怎样使用 Codex 的', 'How you used Codex', 'Codex の使い方'),
      group(L('思考强度', 'Reasoning effort', '推論の強度'), c.effort, effortName) +
        group(L('协作模式', 'Collaboration mode', '協働モード'), c.mode, modeName) +
        group(L('快速模式', 'Fast mode', '高速モード'), c.speed, {
          fast: L('快速 / 优先', 'Fast / priority', '高速 / 優先'),
          normal: L('标准', 'Standard', '標準'),
        }) +
        `<p class="fine">${L('协作模式按日志原始标记计数。调用计划工具不算进入计划模式。', 'Collaboration mode follows the original log tags. Calling a planning tool doesn’t count as entering plan mode.', '協働モードはログの記録に従います。計画ツールを呼び出しただけでは計画モードに数えません。')}${sum(c.speed) ? L('快速模式按 fast_mode 或明确的服务档位判断，模型名里的 Flash 不参与判断。', ' Fast mode is identified by fast_mode or an explicit service tier. “Flash” in a model name doesn’t count.', '高速モードは fast_mode または明示されたサービス階層で判定します。モデル名の Flash は考慮しません。') : ''}</p>`,
    );
  }
  function details() {
    const c = get().activity?.codex,
      t = get().totals;
    modal(
      L('一次对话背后的工作量', 'The work behind a conversation', '会話の裏で進んだ作業'),
      `<p>${L(`Codex 主线程中，${full(c.completed)} 轮记录到结束，${full(c.aborted)} 轮中断。结束事件不代表任务验收通过。`, window.YearLocale.msg`In main Codex threads, ${enCount(c.completed, 'turn')} reached an end event and ${full(c.aborted)} stopped early. An end event alone doesn’t mean the task passed review.`, `Codex のメインスレッドで ${full(c.completed)} ターンの終了と ${full(c.aborted)} ターンの中断を記録しました。終了しただけでは検収に合格したとは限りません。`)}</p>
    ${c.timed ? `<p>${L(`${full(c.timed)} 轮保留时长，典型一轮约 <strong>${time(c.medianMs)}</strong>，最长一轮 ${time(c.longestMs)}。`, window.YearLocale.msg`Timing was available for ${enCount(c.timed, 'turn')}. The median was <strong>${time(c.medianMs)}</strong> and the longest was ${time(c.longestMs)}. `, `時間の記録がある ${full(c.timed)} ターンの中央値は約 <strong>${time(c.medianMs)}</strong>、最長は ${time(c.longestMs)} でした。`)}${c.durationMs ? L(`累计运行 <strong>${time(c.durationMs)}</strong>。`, window.YearLocale.msg`Total runtime was <strong>${time(c.durationMs)}</strong>. `, `累計実行時間は <strong>${time(c.durationMs)}</strong> です。`) : ''}${L('时长包含工具等待，典型值取中位数，并行回合分开累加。', 'Durations include time waiting for tools. Parallel turns count separately.', 'ツールの待ち時間を含み、並行するターンは別々に加算します。')}</p>` : ''}
    <h3>${L('工具与委派', 'Tools and delegation', 'ツールと作業の委任')}</h3><p>${L(`识别到 ${full(c.roots)} 个主线程、${full(c.children)} 个子代理线程。共调用工具 ${full(c.tools)} 次，其中子代理调用 ${full(c.childTools)} 次。`, window.YearLocale.msg`We found ${enCount(c.roots, 'main thread')} and ${enCount(c.children, 'subagent thread')}. Subagents made ${full(c.childTools)} of ${enCount(c.tools, 'tool call')}.`, `メインスレッド ${full(c.roots)} 件とサブエージェントのスレッド ${full(c.children)} 件を確認しました。ツール呼び出し ${full(c.tools)} 回のうち ${full(c.childTools)} 回はサブエージェントによるものです。`)}</p>
    <h3>${L('可核对分项的 Codex 用量', 'Codex usage with a verified breakdown', '内訳を確認できた Codex の使用量')}</h3>${t.input || t.output ? `<p>${L(`输入 ${fmt(t.input)}，其中 ${fmt(t.cached)} 来自缓存${t.input ? '，占 ' + pct(t.cached, t.input) : ''}。输出 ${fmt(t.output)}。`, window.YearLocale.msg`Input totaled ${fmt(t.input)} tokens, including ${fmt(t.cached)} from cache${t.input ? ' (' + pct(t.cached, t.input) + ')' : ''}. Output totaled ${fmt(t.output)} tokens.`, `入力は ${fmt(t.input)} トークンで、うち ${fmt(t.cached)} がキャッシュ分${t.input ? '（' + pct(t.cached, t.input) + '）' : ''}です。出力は ${fmt(t.output)} トークンでした。`)}${t.reasoningKnown ? L(`在明确区分推理的 ${fmt(t.reasoningKnown)} 输出里，推理用了 ${fmt(t.reasoning)}。`, window.YearLocale.msg` Of the ${fmt(t.reasoningKnown)} output tokens with a reasoning breakdown, ${fmt(t.reasoning)} went to reasoning.`, `推論の内訳がある出力 ${fmt(t.reasoningKnown)} トークンのうち、推論に ${fmt(t.reasoning)} トークンを使いました。`) : ''}</p>` : L('<p>暂无完整分项。</p>', '<p>No complete breakdown available.</p>', '<p>内訳の記録が不足しています。</p>')}
    <p class="fine">${L('缓存已包含在输入里，推理已包含在输出里。这里不会重复累加。', 'Input already includes cached tokens. Output already includes reasoning tokens. Each token is counted once.', 'キャッシュ分は入力に、推論分は出力に含め、重複して数えません。')}</p>`,
    );
  }

  function vbti() {
    const { vbti: v, activity } = get(),
      c = activity?.codex;
    const role = v?.roles?.find((r) => r.code === v.primary[0]);
    const head = intro(
      8,
      L(
        'ModelCost　/　VBTI 年度侧写',
        'ModelCost　/　Your VBTI year',
        'ModelCost　/　年間 VBTI プロフィール',
      ),
    );
    if (!v || !role)
      return (
        head +
        L(
          '<h2>还缺几条线索。</h2><p>记录不足，暂时无法判断类型。你可以去 ModelCost 了解完整的 VBTI。</p>',
          '<h2>A few more clues needed.</h2><p>There isn’t enough data to suggest a type yet. Explore the full VBTI on ModelCost.</p>',
          '<h2>もう少し手がかりが必要です。</h2><p>記録が少なく、まだタイプを判定できません。ModelCost で VBTI の詳細をご覧ください。</p>',
        ) +
        open('vbti/', L('认识 VBTI', 'Explore VBTI', 'VBTI を知る'))
      );
    const cell = role.sprite % 16,
      sheet = 'personas-pixel-0' + (1 + Math.floor(role.sprite / 16));
    return (
      head +
      `<div class="persona"><span class="avatar" style="background-image:url(${asset(sheet)});background-position:${((cell % 4) * 100) / 3}% ${(Math.floor(cell / 4) * 100) / 3}%"></span>
    <div><small>${esc(role.code)}　/　${L('年度工作画像', 'Your work style this year', '今年の仕事スタイル')}</small><h2>${esc(translate(role.name))}</h2></div></div>
    <p>${esc(translate(role.line))}</p>
    ${strip([...(v.toolsPerTurn !== null ? [[v.toolsPerTurn.toFixed(1), L('次工具调用 / 用户轮次', 'tool calls per user turn', 'ユーザー発言あたりのツール呼び出し')]] : []), ...(v.delegation !== null ? [[v.delegation.toFixed(1) + '%', L('线程为子代理', 'subagent threads', 'サブエージェントの割合')]] : []), ...(c.depth ? [[number(c.depth), L('最深代理层级', 'max agent depth', 'エージェントの最大階層')]] : [])])}
    <div class="actions tight">${summaryLink()}${open('vbti/', L('打开 VBTI', 'Open VBTI', 'VBTI を開く'))}</div>
    <button class="note" data-act="personaInfo">${L('本地只用可核对的计量作趣味推算。查看评分依据 ↗', 'Just for fun, based on local counts you can verify. See how it works ↗', '端末の集計値を使ったお楽しみ診断です。判定方法を見る ↗')}</button>`
    );
  }
  function personaInfo() {
    const v = get().vbti;
    modal(
      L('这份 VBTI 从哪里来？', 'How did we get your VBTI?', 'VBTI はどうやって判定したの？'),
      `<p>${L('沿用 ModelCost 的角色判定与排序。按 Codex 线程统计主代理和子代理，工具调用包含子代理。工具密度按每轮调用次数折算成 0–100 指数。', 'We use the ModelCost rules for assigning and ranking roles. Codex threads identify main agents and subagents. Tool calls include those by subagents. Calls per turn are converted to a tool use index from 0 to 100.', 'ModelCost のタイプ判定と順位付けに従い、Codex のスレッドからメインとサブのエージェントを数えます。ツール呼び出しはサブエージェント分も含め、1ターンあたりの回数を0〜100の指数に換算します。')}</p>
      ${v.roles.map((r) => `<div class="plan"><b>${esc(translate(r.name))}　${v.primary.includes(r.code) ? L('主类型', 'Primary type', 'メインタイプ') : ''}</b><span>${L('排序分', 'Score', 'スコア')} ${esc(String(r.score))}</span><small>${esc(translate(r.basis))}</small></div>`).join('')}
      <p class="fine">${L('排序分按倾向值、覆盖率和样本数加权，不能用来比较人的能力。缺少可靠任务结构时，不计算拆解、探索、较真和跨界四项。单日回执的样本范围不同，结果可能与全年不同。', 'Scores weigh how strong a pattern is, how much of the data it covers and the sample size. They don’t measure ability. Without reliable task structure we skip decomposition, exploration, scrutiny and cross-domain work. Daily receipts draw on a different sample and may give a different result.', '傾向の強さ、データの網羅率、サンプル数を加味したスコアです。能力の比較には使えません。タスク構造が不明な場合、分解、探索、こだわり、分野横断の4項目は計算しません。日別の結果は集計対象が異なるため、年間の結果と違うことがあります。')}</p>
      <div class="actions">${open('vbti/test/', L('去测完整 VBTI', 'Take the full VBTI', 'VBTI の全項目を試す'))}${open('#feedback', L('我的 ModelCost 反馈', 'My ModelCost feedback', 'ModelCost のフィードバック'))}</div>`,
    );
  }
  function journal() {
    const d = get(),
      entries = d?.activity?.journals || [];
    if (d?.demo || !entries.length) return summary();
    modal(
      L(
        '准备 ModelCost 私人日记',
        'Prepare a private ModelCost journal entry',
        'ModelCost の非公開日記を準備',
      ),
      `<p class="fine">${L('你可以选择一天的 Codex 计量。选择日期只更新本地预览，导出也不会上传。', 'Choose one day of Codex counts. Changing the date only updates the local preview. Exporting won’t upload anything.', 'Codex の集計値を1日分選べます。日付を変えると端末のプレビューだけが更新されます。エクスポートしても送信されません。')}</p>
    <label for="whichDay">${L('记录日期', 'Date', '記録日')} · ${esc(entries[0].timeZone)}</label><select id="whichDay">${entries.map((x, i) => `<option value="${i}">${esc(x.date)}　${turns(x.userTurns)}</option>`).join('')}</select>
    <div id="journalContent"></div><p class="fine">${L('只含单日区间、随机编号、来源标记、计数和你勾选的分类。无对话、文件名、身份、型号、账单或年度数据。日期与计数仍可能被关联识别。', 'The file includes a one-day time range, random ID, source tags, counts and selected categories. It excludes chats, filenames, identity, model names, bills and yearly data. Someone could still link dates and counts to you.', '記録するのは1日分の期間、ランダム ID、出典を示すタグ、集計値、選んだ分類だけです。会話、ファイル名、個人情報、モデル名、請求書、年間データは含みません。日付と数値の組み合わせから個人が特定される可能性はあります。')}</p>
    <div class="actions tight">${action('prepareJournal', L('核对将导出的字段', 'Review export fields', '書き出す項目を確認'))}${summaryLink()}</div>`,
    );
    const select = $('#whichDay');
    const prev = entries.findIndex((e) => e.date < d.asOf);
    select.selectedIndex = prev < 0 ? 0 : prev;
    select.onchange = () => {
      const log = entries[+select.value];
      const labels = YearJournal.available(log);
      $('#journalContent').innerHTML =
        `<p>${L(`${full(log.userTurns)} 轮用户输入　·　${full(log.toolCalls)} 次工具调用　·　${full(log.agentCount)} 个线程`, `${enCount(log.userTurns, 'user turn')} · ${enCount(log.toolCalls, 'tool call')} · ${enCount(log.agentCount, 'thread')}`, `ユーザー入力 ${full(log.userTurns)} 回　·　ツール呼び出し ${full(log.toolCalls)} 回　·　スレッド ${full(log.agentCount)} 件`)}</p>
        <h3>${L('当日目标（可选）', 'Goals for the day (optional)', 'その日の目標（任意）')}</h3><p class="fine">${L('默认仅带计量。根据当天每段首次发言推荐分类，只勾选你确认做过的独立目标，同类只记一项，完成情况留空。', 'By default, only counts are included. Suggestions come from the first message of each chat that day. Select only distinct goals you worked on, one per category. Completion status stays blank.', '初期設定では集計値のみです。当日の各会話の最初の発言から分類を提案します。実際に取り組んだ個別の目標だけを、分類ごとに1件選んでください。完了状況は空欄のままです。')}</p>
        <div class="selection">${labels.map((label) => `<label><input type="checkbox" name="category" value="${esc(label)}">${esc(translate(label))}</label>`).join('') || L('没有合适的分类建议', 'No matching categories', '該当する分類がありません')}</div>`;
    };
    select.onchange();
  }
  async function prepareJournal() {
    const dateEl = $('#whichDay');
    const record = get().activity.journals[+dateEl.value];
    const labels = [...document.querySelectorAll('input[name=category]:checked')].map((e) => e.value);
    const result = await YearJournal.exportDay(record, labels);
    if (!dateEl.isConnected || !$('#box').open) return;
    const file = 'opencost-' + result.day + '.json';
    const text = JSON.stringify(result, null, 2);
    modal(
      L('核对单日脱敏摘要', 'Review your redacted daily summary', '匿名化した1日分の概要を確認'),
      `<p>${esc(result.day)} · Codex　/　${labels.length ? esc(labels.map((name) => translate(name)).join(L('、', ', ', '、'))) : L('仅计量', 'Counts only', '集計値のみ')}</p>
      <pre class="payload">${esc(text)}</pre>
      <p class="fine">${L('先保存 JSON。在本机助手里指定这个文件的本地路径，再使用接入提示词。请勿把文件传给在线聊天。ModelCost 客户端会生成私人存储预览，等你确认后才提交。提交后可以通过私人回执查看 VBTI 反馈，样本不足时可能没有完整画像。', 'Save the JSON first. Give your local assistant the file path, then use the setup prompt. Never attach the file to an online chat. The ModelCost client previews what it would store privately and waits for your confirmation before submitting. After submission, use your private receipt to see VBTI feedback. Small samples may yield an incomplete profile.', 'まず JSON を保存し、端末のアシスタントにファイルのローカルパスを指定してから、連携用プロンプトを使います。オンラインチャットにファイルを送らないでください。ModelCost クライアントは非公開で保存する内容をプレビューし、承認後に送信します。送信後、非公開の受領記録から VBTI のフィードバックを確認できます。記録が少ない場合、一部の結果が出ないことがあります。')}</p>
      <div class="actions tight"><button id="downloadJournal" class="primary">${L('保存单日 JSON', 'Save daily JSON', '1日分の JSON を保存')}</button><button class="textbtn" id="journalPrompt">${L('复制接入提示词', 'Copy setup prompt', '連携用プロンプトをコピー')}</button><button data-act="journal" class="textbtn">${L('重新选择', 'Choose again', '選び直す')}</button></div>
      <p class="fine">${L('提交时客户端会另带站点访问凭据。已绑定 GitHub 的记录可归入同一账号。私人日记不上榜，请勿转发日记、回执或私人链接。', 'The client sends site credentials separately at submission. Entries linked to GitHub may be grouped under the same account. Private journals stay off the leaderboard. Keep entries, receipts and private links to yourself.', '送信時にクライアントがサイトの認証情報を別途送ります。GitHub と連携済みの記録は同じアカウントに紐づく場合があります。非公開日記はランキング対象外です。日記、受領記録、非公開リンクは共有しないでください。')}</p>`,
    );
    $('#downloadJournal').onclick = () => {
      const a = document.createElement('a');
      a.download = file;
      a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 20000);
    };
    const prepare = `npm run contribute -- journal-prepare --input "${file}" --out "${result.day}-preview.json"`;
    const prompt = L(
      `请使用 ModelCost 官方客户端 https://github.com/Han-1413141/ModelCost ，仅处理我提供的 ${file}，不要读取其他记录，也不要上传年度报告。先在本机用 ${prepare} 验证，向我展示完整预览、日期、字段与私人存储范围。此时停止并等我明确确认。确认后方可按官方流程使用 journal-submit、相同预览及确认摘要提交到 https://modelcost-ai.com。保持 statistics 和 publicSummary 关闭，不开启自动上传。提交时仅由本机子进程捕获标准输出与错误流。把回执存进仅本人可读的本地文件，从中在本机打开 VBTI 私人反馈。不要将提交输出、凭证或私人地址回显至终端日志、助手、聊天或年报。`,
      window.YearLocale.msg`Use the official ModelCost client at https://github.com/Han-1413141/ModelCost to process only the ${file} I provide. Do not read other records or upload my annual report. First run ${prepare} locally to validate the file. Show me the complete preview, date, fields and scope of private storage. Stop here and wait for my explicit confirmation. Only after I confirm, follow the official journal-submit process to submit the same preview and confirmation digest to https://modelcost-ai.com. Keep statistics and publicSummary off. Do not enable automatic uploads. Capture submission stdout and stderr only in a local subprocess. Save the receipt to a local file readable only by me and use it to open the private VBTI feedback locally. Never echo submission output, credentials or private URLs to terminal logs, an assistant, a chat or my annual report.`,
      `ModelCost 公式クライアント https://github.com/Han-1413141/ModelCost を使い、私が渡した ${file} だけを処理してください。他の記録を読んだり、年次レポートを送信したりしないでください。まず端末で ${prepare} を実行して検証し、プレビューの全文、日付、項目、非公開で保存する範囲を見せてください。ここで停止し、私が明示的に承認するまで待ってください。承認後に限り、公式の手順に従い journal-submit で同じプレビューと確認用ダイジェストを https://modelcost-ai.com に送信してください。statistics と publicSummary はオフのままにし、自動送信は有効にしないでください。送信時の標準出力と標準エラーは端末内の子プロセスだけで取得してください。受領記録を私だけが読めるローカルファイルに保存し、そこから端末で非公開の VBTI フィードバックを開いてください。送信結果、認証情報、非公開 URL は端末ログ、アシスタント、チャット、年次レポートに一切出力しないでください。`,
    );
    $('#journalPrompt').onclick = async () => {
      try {
        await navigator.clipboard.writeText(prompt);
        toast(
          L(
            '接入提示词已复制，日记未上传',
            'Prompt copied. Your journal hasn’t been uploaded.',
            'プロンプトをコピーしました。日記は未送信です。',
          ),
        );
      } catch {
        modal(
          L('接入提示词', 'Setup prompt', '連携用プロンプト'),
          '<textarea readonly>' + esc(prompt) + '</textarea>',
        );
        $('#panel textarea').select();
      }
    };
  }

  const cny = (n) =>
    n.toLocaleString(L('zh-CN', 'en-US', 'ja-JP'), {
      style: 'currency',
      currency: 'CNY',
      currencyDisplay: window.YearLocale?.lang === 'zh' ? 'symbol' : 'code',
      maximumFractionDigits: n > 0 && n < 0.01 ? 6 : 2,
    });
  const yuan = (n) =>
    window.YearLocale?.lang !== 'en' && n >= 1e4
      ? (n / 1e4).toFixed(2) + L(' 万元', ' × 10,000 CNY', ' 万人民元')
      : cny(n);
  function costs() {
    const { equivalent: c, total, billing } = get();
    const unpriced = total - c.covered;
    return (
      intro(9, L('算一笔账', 'The cost of your year', '今年の費用')) +
      (c.covered
        ? `<h2>${L(`按 API 价格折算，<br>约合 <em>${yuan(c.cny)}</em>。`, window.YearLocale.msg`At API rates, that’s about<br><em>${yuan(c.cny)}</em>.`, `API 料金に換算すると<br>約 <em>${yuan(c.cny)}</em>。`)}</h2>
      <p>${L(`已计价 ${fmt(c.covered)} Token，占全年 <strong>${pct(c.covered, total)}</strong>。`, window.YearLocale.msg`Prices were available for ${fmt(c.covered)} tokens, <strong>${pct(c.covered, total)}</strong> of your yearly total.`, `価格がわかったのは ${fmt(c.covered)} トークン。年間の <strong>${pct(c.covered, total)}</strong> です。`)}<br>${unpriced ? L(`另有 ${fmt(unpriced)} 未计价。`, window.YearLocale.msg`Another ${fmt(unpriced)} tokens had no price. `, `ほかに ${fmt(unpriced)} トークンの価格が不明です。`) : ''}${L('金额仅供参考，实际支出以账单为准。', 'This is an estimate. Check your bills for actual spending.', '金額は目安です。実際の支払額は請求書でご確認ください。')}</p>
      ${strip([
        [cny(c.cny), L('人民币等值', 'Equivalent in CNY', '人民元換算')],
        [dollars(c.cny / c.fx), L('折合美元', 'Equivalent in USD', '米ドル換算')],
      ])}`
        : L(
            '<h2>这份用量值多少钱？</h2><p>目前的记录缺少分项或价格。可以填入自己的单价，试算一整年的费用。</p>',
            '<h2>What would your usage cost?</h2><p>Breakdowns or prices are missing. Enter your own rate to estimate the cost for the year.</p>',
            '<h2>この使用量、いくらになる？</h2><p>内訳または価格が不足しています。自分で単価を入力して年間費用を試算できます。</p>',
          )) +
      `<div class="actions tight">${action('costInfo', L('明细与全年试算', 'Details and yearly estimate', '明細と年間試算'))}${billing.length ? action('calculator', L('按模型试算', 'Estimate by model', 'モデル別に試算')) : ''}${costLink() || open('#trends', L('ModelCost 成本趋势', 'ModelCost trends', 'ModelCost の費用推移'))}</div>
      <button class="note" data-act="costInfo">${esc(c.priceDay)}　${L(`1 美元 = ${esc(String(c.fx))} 元　·　查看价格来源 ↗`, window.YearLocale.msg`USD 1 = CNY ${esc(String(c.fx))} · View pricing sources ↗`, `1米ドル = ${esc(String(c.fx))} 人民元　·　価格の出典を見る ↗`)}</button>`
    );
  }
  function calculator() {
    const bills = get().billing;
    modal(
      L('按单个模型试算', 'Estimate costs for one model', 'モデルを1つ選んで試算'),
      `<p class="fine">${L('只取能对上输入、缓存和输出的 Codex 记录。按每百万 Token 的美元单价填写，修改后立即重算，关闭窗口就清空。', 'Only Codex records with matching input, cache and output counts are included. Enter USD rates per million tokens. Estimates update as you type. Closing this window clears your entries.', '入力、キャッシュ、出力の内訳がそろった Codex の記録のみを使います。100万トークンあたりの単価を米ドルで入力してください。変更するとすぐに再計算し、閉じると入力値を消去します。')}</p>
    <label for="whichModel">${L('选择模型', 'Choose a model', 'モデルを選択')}</label><select id="whichModel">${bills.map((b, i) => `<option value="${i}">${safeModel(b.model)}　${fmt(b.input + b.output)}</option>`).join('')}</select>
    <div class="tariffs">${[L('未缓存输入', 'Uncached input', '通常入力'), L('缓存命中', 'Cache hits', 'キャッシュヒット'), L('输出（含推理）', 'Output incl. reasoning', '出力（推論を含む）')].map((l, i) => `<label>${l}<input id="fee${i}" inputmode="decimal" type="number" step="any" min="0" placeholder="${L('美元 / M', 'USD / M', '米ドル / 100万')}"></label>`).join('')}</div>
    <p id="formula"></p><div class="myRank" id="totalFee" role="status"></div>
    <p class="fine">${L('仅比较该模型在固定单价下的 API 等价费用，未叠加上方参考费用。阶梯价、套餐折扣和其他费用需另计。', 'This standalone estimate uses flat API rates for the selected model. It excludes tiered rates, plan discounts and other charges.', '選んだモデルを一律の API 単価で試算し、上の参考額には加算しません。段階料金、プラン割引、その他の費用は別途計算してください。')}</p>
    <div class="actions">${open('#compare', L('比较模型', 'Compare models', 'モデルを比較'))}${open('#plans', L('比较套餐', 'Compare plans', 'プランを比較'))}${open('#recommend', L('按预算选方案', 'Find a plan by budget', '予算から選ぶ'))}</div>`,
    );
    const rates = [0, 1, 2].map((i) => $('#fee' + i));
    function refresh() {
      const b = bills[+$('#whichModel').value],
        n = [b.input - b.cached, b.cached, b.output];
      $('#formula').textContent = n.map((x) => fmt(x)).join('　 /　 ');
      const valid = rates.every(
        (r, i) =>
          !n[i] || (r.value !== '' && r.validity.valid && r.valueAsNumber >= 0 && r.valueAsNumber < 1e8),
      );
      const total = rates.reduce((s, r, i) => s + (n[i] ? (n[i] * r.valueAsNumber) / 1e6 : 0), 0);
      $('#totalFee').textContent = valid
        ? L('约合 ', 'About ', '約 ') + cny(total * get().equivalent.fx) + '　/　' + dollars(total)
        : L(
            '请填写有用量的各项单价，免费项填 0。',
            'Enter a rate for every item with usage. Enter 0 if it’s free.',
            '使用量のある項目は単価を入力してください。無料の場合は 0 です。',
          );
    }
    for (const input of rates) input.oninput = refresh;
    $('#whichModel').onchange = () => {
      for (const input of rates) input.value = '';
      refresh();
    };
    refresh();
  }
  function costInfo() {
    const { total, equivalent: c } = get();
    const labels = {
      agentrates: 'AgentRates',
      estimated: L('目录估价', 'Catalog estimate', 'カタログ見積額'),
      providerReported: L('工具报告', 'Tool-reported cost', 'ツールの報告額'),
    };
    const avg = c.covered ? (c.cny * 1e6) / c.covered : 0;
    modal(
      L('全年费用试算', 'Estimate your yearly cost', '年間費用を試算'),
      `<p class="fine">${L(`${fmt(total)} Token　×　每百万 Token 综合单价。`, window.YearLocale.msg`${fmt(total)} tokens at a blended rate per million tokens. `, `${fmt(total)} トークンを100万トークンあたりの平均単価で計算します。`)}${avg ? L('默认取已计价部分的平均单价，假设其余用量的模型和缓存比例相同。', 'The default rate averages priced usage and assumes the same model and cache mix for the rest. ', '初期値には価格がわかる分の平均単価を使い、残りもモデルとキャッシュの割合が同じと仮定します。') : L('请输入每百万 Token 的人民币单价。', 'Enter a CNY rate per million tokens. ', '100万トークンあたりの単価を人民元で入力してください。')}${L('仅用于比较。', 'For comparison only.', '比較用の試算です。')}</p>
    <label for="unitPrice">${L('综合单价（元 / 百万 Token）', 'Blended rate (CNY per million tokens)', '平均単価（人民元 / 100万トークン）')}</label>
    <input type="number" id="unitPrice" min="0" max="1000000" step="any" placeholder="${L('元 / M', 'CNY / M', '人民元 / 100万')}" value="${avg ? Number(avg.toFixed(8)) : ''}">
    <div class="myRank" role="status" id="wholeFee"></div>
    ${
      c.covered
        ? `<h3>${L('已计价', 'Priced', '価格判明分')} ${pct(c.covered, total)}　·　${cny(c.cny)}</h3>
    <p class="fine">${costText ? esc(costText.note) : L('下方为各型号已计价的用量。单价依次为未缓存输入、缓存读取、输出，单位为每百万 Token。单独的缓存写入按可查到的短时价。', 'Priced usage by model appears below. Rates per million tokens are shown in this order — uncached input, cache reads and output. Separate cache writes use the available short-term rate.', '以下はモデル別に価格が判明した使用量です。単価は通常入力、キャッシュ読み取り、出力の順で、100万トークンあたりの金額です。キャッシュ書き込みが別料金の場合、確認できる短期の単価を使います。')}</p>
    <div class="costlines">${c.items.map(({ model, total: n, cny: amount, rate, source }) => `<div><span>${safeModel(model)}<small>${fmt(n)}　·　${rate ? esc(rate.currency + ' ' + [rate.input, rate.cached, rate.output].join(' / ')) : labels[source]}</small></span><strong>${cny(amount)}</strong></div>`).join('')}</div>`
        : ''
    }
    <h3>${L('怎么换算', 'How we estimate costs', '換算方法')}</h3><p class="fine">${costText ? esc(costText.basis + ' ' + costText.scope) : L('本地按型号和分项套用公开文本价。OpenAI、Google 取标准短上下文，DeepSeek 取空闲价。未做长上下文、分时、服务档位、历史调价及订阅折扣还原。缓存读取与推理各算一次。没有匹配价格时，仅采用工具明确回报或目录估算的美元金额。没有价格的记录只进入全年试算，费用不随榜单上传。', 'Your device applies published text rates by model and usage type. We use standard short-context rates for OpenAI and Google and off-peak rates for DeepSeek. We don’t adjust for long contexts, time of day, service tiers, past price changes or subscription discounts. Cache reads and reasoning count once. If no price matches, we use only USD amounts reported by the tool or estimated from a catalog. Unpriced records contribute only to the full-year projection. Costs stay out of leaderboard submissions.', '端末内でモデルと使用項目ごとに公開テキスト料金を適用します。OpenAI と Google は標準の短いコンテキスト料金、DeepSeek は閑散時料金を使います。長いコンテキスト、時間帯、サービス階層、過去の価格改定、サブスクリプション割引は反映しません。キャッシュ読み取りと推論は各1回だけ数えます。価格が一致しない場合はツールの報告額またはカタログからの推定額（米ドル）のみを使います。価格不明の記録は年間試算だけに含め、ランキング送信時に費用は送りません。')}</p>
    <p class="fine">${esc(c.priceDay)}　${L(`1 美元 = ${esc(String(c.fx))} 元。`, window.YearLocale.msg`USD 1 = CNY ${esc(String(c.fx))}. `, `1米ドル = ${esc(String(c.fx))} 人民元。`)}${(costText ? [['https://rates.modelcost-ai.com/', 'AgentRates · ' + esc(costText.catalog)]] : [
      [
        'https://www1.xinhuanet.com/fortune/20261231/84274289c8bb42bdbfc99fe53ad90667/c.html',
        L('人民币中间价', 'CNY reference rate', '人民元の基準レート'),
      ],
      ['https://developers.openai.com/api/docs/pricing', 'OpenAI'],
      ['https://aistudio.google.com/docs/pricing', 'Google'],
      [
        L(
          'https://api-docs.deepseek.com/zh-cn/quick_start/pricing/',
          'https://api-docs.deepseek.com/quick_start/pricing/',
          'https://api-docs.deepseek.com/quick_start/pricing/',
        ),
        'DeepSeek',
      ],
    ])
      .map(([url, name]) => `<a href="${url}" target="_blank" rel="noopener noreferrer">${name} ↗</a>`)
      .join('　')}</p>
    <div class="actions tight">${open('', L('ModelCost 首页', 'ModelCost home', 'ModelCost ホーム'))}${summaryLink()}${open('#method', L('统计方法', 'Methodology', '集計方法'))}</div>`,
    );
    const input = $('#unitPrice');
    input.oninput = () => {
      $('#wholeFee').textContent =
        input.value !== '' && input.validity.valid
          ? L('全年试算约 ', 'Estimated yearly cost ≈ ', '年間試算額は約 ') +
            cny((input.valueAsNumber * total) / 1e6)
          : L('请填写有效单价。', 'Enter a valid rate.', '有効な単価を入力してください。');
    };
    input.oninput();
  }
  return {
    words,
    work,
    modes,
    vbti,
    costs,
    open,
    costLink,
    summaryLink,
    actions: {
      modeList,
      details,
      calendar,
      taskList,
      personaInfo,
      summary,
      contributeInfo,
      features,
      journal,
      prepareJournal,
      costInfo,
      calculator,
    },
  };
};
