// Local only. Consume the validated fields and projection from createResearch.add,
// never the prose, model name, original log or rounded sharing groups.
const minimum = 10;
const labels = entries => new Map(Object.entries(entries));
const categories = labels({
  coding: '编程', writing: '写作', research: '研究', data: '数据', math: '数学', translation: '翻译',
  planning: '规划', creative: '创作', support: '支持', operations: '操作', information: '信息查询', other: '其他',
});
const gaps = labels({
  no_input: '无可分析的用户轮次', screened: '无可读正文且有屏蔽或截断', no_text: '未获得请求正文',
  cancelled: '出现明确撤销', interaction: '仅问候或推进', inquiry: '有询问或方案线索', unlinked: '有请求或动作词线索',
  material: '首问含材料线索', filtered: '投影后未保留分项', other: '其他证据不足',
});
const additions = {
  constraint: '限定条件', format: '格式', acceptance: '验收标准', verification: '核验要求',
};
const difficulties = labels({ low: '低', medium: '中', high: '高' });
const forms = labels({ progress: '问进度', confirmation: '简短确认', redirect: '改向', resume: '承接',
  question: '提问', delegated: '委托', mixed: '提问与委托', other: '其他' });
const shapes = labels({ json: '结构化数据', code: '代码块', table: '表格', list: '列表',
  heading: '分节标题', plain: '普通文本', media: '媒体' });
const roles = labels({ initial: '首问', addition: '追加', revision: '修改要求', verification: '核验', new_goal: '新目标' });
const actions = labels({
  create: '新建', revise: '修改', extract: '提取', summarize: '概括', translate: '翻译', search: '检索',
  explain: '解释', analyze: '分析', calculate: '计算', diagnose: '诊断', fix: '修复', compare: '对比',
  test: '测试', execute: '执行', review: '评审', plan: '规划', optimize: '优化', convert: '转换',
  classify: '分类', merge: '合并', recommend: '推荐', other: '其他',
});

// Each numerator is a count of records, not events. Its denominator is itself
// a counter on this *same* group, shared by the CSV and the readable tables.
const measures = {
  detailed: ['有工作项', 'all'],
  known: ['工具次数已知', 'all'],
  tools: ['有工具调用', 'known'],
  trace: ['见失败迹象（下界）', 'tools'],
  complete: ['工具状态齐全', 'tools'],
  failed: ['工具曾失败', 'complete'],
  paired: ['失败后同类后继可判', 'trace'],
  later: ['失败后另见同类成功', 'paired'],
  final: ['可检查终答后文', 'all'],
  readable: ['有可读反馈', 'final'],
  feedback: ['有可分型反馈', 'all'],
  correction: ['仅纠错', 'feedback'],
  expansion: ['仅加项', 'feedback'],
  both: ['同条纠错并加项', 'feedback'],
  recheck: ['要求复核', 'feedback'],
  verifiable: ['核验终答可判', 'all'],
  reported: ['助手自报检查', 'verifiable'],
  unchecked: ['助手说明未检查', 'verifiable'],
  independent: ['独立验收登记', 'all'],
  adoption: ['采用状态有记录', 'all'],
  adopted: ['至少部分采用', 'adoption'],
  priced: ['积分可比', 'all'],
  high: ['超过5分', 'priced'],
  possible: ['不能排除工具失败（上界）', 'tools'],
  multi: ['多项工作', 'all'],
  initial: ['能识别首问工作', 'all'],
  followup: ['能识别后续工作', 'all'],
  net: ['净用量可比', 'all'],
  heavy: ['净用量超过10万', 'net'],
  comparable: ['有可比较相邻开场', 'all'],
  repeated: ['有相邻重复开场', 'comparable'],
  window: ['主回合边界可判', 'all'],
  opened: ['有未见结束标记的回合', 'window'],
  stopped: ['有中止回合', 'window'],
  resumed: ['有中断后恢复', 'resumeBase'],
  resumeBase: ['中断后恢复可判', 'window'],
  compressed: ['有上下文压缩', 'compressionBase'],
  compressionBase: ['压缩事件可判', 'window'],
  joint: ['有项且两种投入可比', 'all'],
  jointFeedback: ['同时有可分型反馈', 'joint'],
  jointIndependent: ['同时有独立验收登记', 'joint'],
  ...Object.fromEntries(Object.entries(additions).flatMap(([key, label]) => [
    [key + 'Base', ['可观察后补' + label, 'all']],
    [key, ['回合中后补' + label, key + 'Base']],
  ])),
};
const keys = Object.keys(measures);
const count = (n, max = Number.MAX_SAFE_INTEGER) => Number.isSafeInteger(n) && n >= 0 && n <= max;
const positive = n => count(n) && n > 0;


// Compare recorded main-thread volume only. A zero must be explicitly observed,
// not imputed from missing cache accounting, partial coverage or an open turn.
function netUsage(f) {
  const { input_tokens: input, output_tokens: output, cache_read_tokens: cached, turns_started: turns } = f;
  if (!positive(f.calls) || f.usage_gap_reported !== false || f.coverage_input !== 1 || f.coverage_output !== 1 ||
      f.coverage_cache_read !== 1 || !count(input, 1e12) || !count(output, 1e12) || !count(cached, input) ||
      (f.turns_open ?? 0) !== 0 || (f.usage_discontinuities ?? 0) !== 0) return null;
  const net = input - cached + output;
  if (turns != null && (!positive(turns) || f.calls < turns || f.turn_usage_coverage !== 1 ||
      f.turns_open !== 0 || f.usage_discontinuities !== 0 || f.noncache_plus_output !== net)) return null;
  return net;
}

// Explicit stop and no observed closing event are distinct. Do not assume a
// later resume or a compression event belongs to one particular stopped turn.
function turnEvents(f) {
  const { turns_started: n, turns_completed: done, turns_aborted: abort, turns_open: open,
    turns_resumed: resumed, context_compactions: compactions } = f;
  const window = positive(n) && n <= 100000 && [done, abort, open].every(x => count(x, n)) && done + abort + open === n;
  const resumeBase = window && count(resumed, n), compressionBase = window && count(compactions, 100000);
  return { window, opened: window && open > 0, stopped: window && abort > 0, resumeBase, compressionBase,
    resumed: resumeBase && resumed > 0, compressed: compressionBase && compactions > 0 };
}

function patterns(f) {
  const result = {};
  for (const [key, source] of [['repeated', 'next_repeat'], ...Object.keys(additions).map(k => [k, 'late_' + k])]) {
    const base = f['pattern_' + source + '_n'], n = f['pattern_' + source];
    const eligible = f.pattern_scan_limited === false && positive(base) && count(n, base);
    result[key === 'repeated' ? 'comparable' : key + 'Base'] = eligible;
    result[key] = eligible && n > 0;
  }
  return result;
}

function material(f) {
  if (f.first_truncated !== false || f.has_prompt !== true) return '未知';
  if (f.first_image === true) return '带图';
  if (f.first_document === true || f.first_audio === true || f.first_video === true) return '其他附件';
  if (f.context_ref_file === true || f.context_ref_path === true) return '文件或路径';
  if (f.context_ref_web === true) return '网页';
  return f.context_ref_web === false && f.context_ref_file === false && f.context_ref_path === false ? '无上述线索' : '未知';
}

function evidence(f) {
  const { tool_calls: calls, tool_failures: failures, tool_observed_failures: visible,
    coverage_tool_state: state, process_failed_tool_same_kind_later_n: same } = f;
  const known = count(calls), tools = positive(calls);
  const complete = tools && state === 1 && count(failures, calls) && (visible == null || visible === failures);
  // Partial states can add a witnessed failure to the lower bound, never a
  // negative observation to the complete-state comparison.
  const partial = tools && Number.isFinite(state) && state > 0 && state < 1 && count(visible, calls - 1);
  const seen = complete ? failures : partial ? visible : null;
  const trace = positive(seen);
  const paired = trace && count(same, seen) && (same === 0 || calls > seen) &&
    [f.process_failed_tool_later_success_n, f.process_failed_tool_followup_n]
      .every(n => n == null || (count(n, seen) && n >= same));

  const { after_final_n: answers, after_feedback_n: messages, after_new_goal_n: changed,
    after_correction_only_n: fix, after_expansion_only_n: extra, after_combined_n: both,
    after_verify_request_n: check } = f;
  // followup_evidence.adjacency skips the entire row beyond 512 messages.
  const final = count(answers, 512) && answers > 0 && count(messages, answers);
  const readable = final && messages > 0;
  const remaining = readable && count(changed, messages) ? messages - changed : 0;
  const feedback = remaining > 0 && [fix, extra, both, check].every(n => count(n, remaining)) &&
    fix + extra + both <= remaining;

  const { pattern_verify_requests: requested, pattern_verify_final_n: replies,
    pattern_verify_report: report, pattern_verify_unchecked: unchecked } = f;
  const verifiable = f.pattern_scan_limited === false && positive(requested) && count(replies, requested) &&
    replies > 0 && count(report, replies) && count(unchecked, replies);
  const independent = f.independent_review === true && ['tests', 'review', 'benchmark'].includes(f.evaluation);
  const adoption = ['recorded_log', 'artifact_parser', 'human_report'].includes(f.after_delivery_source) &&
    ['as_is', 'edited', 'partial', 'unused'].includes(f.after_adoption);
  const credits = f.std_credits;
  const volume = netUsage(f);
  const priced = positive(f.calls) && f.std_coverage === 1 && f.usage_gap_reported === false &&
    (f.usage_discontinuities ?? 0) === 0 && (f.turns_open ?? 0) === 0 &&
    Number.isFinite(credits) && credits >= 0 && credits <= 1e15;
  return {
    ...patterns(f), ...turnEvents(f), volume, net: volume !== null, heavy: volume !== null && volume > 100000,
    possible: tools && (!complete || failures > 0),
    toolCount: known ? calls : null, credits: priced ? credits : null, messages: final ? messages : null,
    known, tools, trace, complete, failed: complete && failures > 0, paired, later: paired && same > 0,
    final, readable, feedback, correction: feedback && fix > 0, expansion: feedback && extra > 0,
    both: feedback && both > 0, recheck: feedback && check > 0,
    verifiable, reported: verifiable && report > 0, unchecked: verifiable && unchecked > 0,
    independent, adoption, adopted: adoption && f.after_adoption !== 'unused', priced, high: priced && credits > 5,
  };
}

function firstCheck(f) {
  if (f.has_prompt !== true || f.first_truncated !== false || !['text', 'multimodal'].includes(f.first_input_form))
    return '未知';
  return f.has_verification_request === true ? '命中' : f.has_verification_request === false ? '未命中' : '未知';
}

const percent = (x, n) => (x / n * 100).toFixed(1);
function rate(x, n) {
  if (!n) return '—';
  return `${x}/${n}` + (n < minimum ? '' : `（${percent(x, n)}%）`);
}

function table(rows, columns) {
  const header = ['分层', '组别', '记录数', ...columns.map(k => measures[k][0])];
  const line = values => '| ' + values.join(' | ') + ' |';
  return [line(header), line(header.map((_, i) => i < 2 ? '---' : '---:')),
    ...rows.map(g => line([g.axis, g.label, g.all, ...columns.map(k => rate(g[k], g[measures[k][1]]))])),
  ].join('\n');
}

export function createResearchInsights() {
  const groups = new Map();
  let items = 0, allCredits = 0, emptyCredits = 0;
  // All bucket labels are constants or translations from the closed maps above.
  function bucket(axis, label, cross = '') {
    const id = axis + '/' + label + '/' + cross;
    if (!groups.has(id)) groups.set(id, { axis, label, cross, all: 0, messages: 0,
      credits: 0, volume: 0,
      ...Object.fromEntries(keys.map(k => [k, 0])) });
    return groups.get(id);
  }
  const total = bucket('总体', '全部');
  const empty = bucket('工作项覆盖', '零项');
  const some = bucket('工作项覆盖', '有项');
  bucket('工作项数', '0 项');

  function add(fields, record, gap) {
    const f = fields ?? {};
    const hit = evidence(f);
    const selected = new Set([total]);
    const units = record?.units;
    const limit = Array.isArray(units) ? Math.min(64, units.length) : 0;
    let n = 0;
    const kinds = new Set();
    hit.initial = hit.followup = false;
    for (let i = 0; i < limit; i++) {
      const unit = units[i];
      if (!Array.isArray(unit) || unit.length !== 3) continue;
      const role = roles.get(unit[0]), action = actions.get(unit[1]);
      if (!role || !action) continue;
      n++;
      if (unit[0] === 'initial') hit.initial = true;
      else hit.followup = true;
      kinds.add(action);
      selected.add(bucket('工作项角色', role));
      selected.add(bucket('工作项动作', action));
      selected.add(bucket('角色×动作', role, action));
    }
    items += n;
    hit.detailed = n > 0;
    hit.multi = n > 1;
    if (!n) selected.add(bucket('零项线索', gaps.get(gap) ?? '其他证据不足'));
    const stage = !n ? '零项' : !hit.initial ? '仅后续有项' : hit.followup ? '首问及后续有项' : '仅首问有项';
    selected.add(bucket('工作项来源', stage));
    selected.add(bucket('首问材料', material(f)));
    const turns = f.turns_user_led;
    selected.add(bucket('指令主回合', !positive(turns) ? '未知或无指令' : turns === 1 ? '1 回合' :
      turns <= 3 ? '2 至 3 回合' : turns <= 8 ? '4 至 8 回合' : '9 回合及以上'));
    const distinct = [...kinds].sort();
    for (let i = 0; i < distinct.length; i++) for (let j = i + 1; j < distinct.length; j++) {
      selected.add(bucket('动作共现', distinct[i], distinct[j]));
    }
    const coverage = n ? some : empty;
    const category = categories.get(f.category ?? record?.category) ?? '未知';
    const difficulty = difficulties.get(f.difficulty ?? record?.difficulty) ?? '未知';
    const check = firstCheck(f);
    const { toolCount: t, credits: c } = hit;
    selected.add(coverage);
    selected.add(bucket('工作项数', !n ? '0 项' : n === 1 ? '1 项' : n <= 3 ? '2 至 3 项' : '4 项及以上'));
    selected.add(bucket('首问类别', category));
    selected.add(bucket('首问复杂度', difficulty));
    selected.add(bucket('类别×复杂度', category, difficulty));
    selected.add(bucket('首问方式', f.has_prompt === true && f.first_truncated === false ?
      forms.get(f.ask_form) ?? '未知' : '未知'));
    selected.add(bucket('末次回复形态', f.dialogue_scan_limited === false && positive(f.dialogue_assistant_messages) ?
      shapes.get(f.dialogue_output_shape) ?? '未知' : '未知'));
    selected.add(bucket('投入可比性', hit.priced ? (hit.net ? '两项均可比' : '仅积分可比') :
      (hit.net ? '仅净用量可比' : '两项均不可比')));
    hit.joint = hit.detailed && hit.priced && hit.net;
    hit.jointFeedback = hit.joint && hit.feedback;
    hit.jointIndependent = hit.joint && hit.independent;
    selected.add(bucket('首问要求核验', check));
    selected.add(bucket('类别×工作项覆盖', category, coverage.label));
    selected.add(bucket('复杂度×要求核验', difficulty, check));
    selected.add(bucket('工具调用量', !hit.known ? '未知' : !t ? '0 次' : t <= 8 ? '1 至 8 次' :
      t <= 50 ? '9 至 50 次' : '51 次及以上'));
    selected.add(bucket('主线程标准积分', !hit.priced ? '不可比' : !c ? '0 分' : c <= 1 ? '大于0至1分' :
      c <= 5 ? '大于1至5分' : '超过5分'));

    const hits = keys.filter(key => hit[key]);
    if (hit.priced) {
      allCredits += c;
      if (!n) emptyCredits += c;
    }
    for (const group of selected) {
      group.all++;
      if (hit.priced) group.credits += c;
      if (hit.net) group.volume += hit.volume;
      for (const key of hits) group[key]++;
      if (hit.final) group.messages += hit.messages;
    }
  }

  function rows(axis) {
    return [...groups.values()].filter(g => g.axis === axis).sort((a, b) => b.all - a.all ||
      a.label.localeCompare(b.label, 'zh') || a.cross.localeCompare(b.cross, 'zh'));
  }

  // Compare volumes only if both the selected records and the other comparable
  // records are numerous enough; totals across overlapping groups must not be added.
  function share(g, key) {
    const amount = key === 'priced' ? 'credits' : 'volume';
    if (!['net', 'priced'].includes(key) || g[key] < minimum || total[key] - g[key] < minimum || !total[amount]) return '';
    return percent(g[amount], total[amount]);
  }

  // Total variation distance: half the sum of the absolute differences in
  // group shares. Only complete, disjoint partitions (including unknowns).
  function composition() {
    const metrics = ['initial', 'detailed', 'priced', 'net', 'readable'];
    const axes = ['首问类别', '首问复杂度', '类别×复杂度', '首问方式', '首问材料', '指令主回合', '工具调用量', '末次回复形态'];
    function distance(axis, key) {
      const n = total[key];
      if (n < minimum || total.all - n < minimum) return '—';
      const sum = rows(axis).reduce((s, g) => s + Math.abs(g[key] * total.all - g.all * n), 0);
      return (50 * sum / (total.all * n)).toFixed(1);
    }
    const line = cells => '| ' + cells.join(' | ') + ' |';
    return [line(['分层', ...metrics.map(k => `${measures[k][0]}（${total[k]}）`)]),
      line(['---', ...metrics.map(() => '---:')]),
      ...axes.map(axis => line([axis, ...metrics.map(k => distance(axis, k))])),
    ].join('\n');
  }

  function markdown() {
    const title = '# 工作项、执行与反馈（仅供本机查看）';
    if (!total.all) return title + '\n\n暂无记录。\n';
    const overview = [total, empty, some];
    const bias = empty.priced >= minimum && some.priced >= minimum && allCredits > 0
      ? `零项占积分可比记录的 ${rate(empty.priced, total.priced)}，占这些可比记录积分总量的 ${percent(emptyCredits, allCredits)}%。`
      : `两组各需至少 ${minimum} 条积分可比记录且积分合计为正，才比较零项记录所占的积分份额。`;
    const feedback = total.final
      ? `可检查终答后文的记录有 ${total.final} 条，其中有可读反馈的记录 ${rate(total.readable, total.final)}；可读反馈共 ${total.messages} 条（含明示换题）。`
      : '没有可检查终答后文的记录，无法判断相邻反馈。';
    return [title,
      `纳入 **${total.all} 条记录**（会话或导入任务）。其中 ${rate(some.all, total.all)} 识别出工作项，共 ${items} 项，每条最多保留 64 项。`,
      `表中为命中记录数/分母（比例）。分母不足 ${minimum} 条只列计数，— 表示无适用分母。含精确计数，请勿上传。`,
      '## 只看有工作项的记录，会遗漏什么？',
      '无工作项（零项）指未识别或来源不提供工作项，不代表没有任务。旧版 600 字段输入和仅结算记录无法还原工作项。',
      table(overview, ['tools', 'trace', 'failed', 'priced', 'high']),
      '有工具调用以次数已知者为分母。失败迹象以有调用者为分母，含状态不全时可见的失败，仅是下界。工具曾失败只在有调用且状态齐全者中计算。',
      bias + '主线程标准积分要求有调用、标准价覆盖全部已记录调用且未报用量缺口；不含子代理，不是实付。超过5分以积分可比的记录为分母。',
      '## 只分析部分记录，样本构成会改变多少？',
      composition(),
      '各列分别独立选样，括号内是记录数。对每个分层，把子样本和全体记录在各组的占比差取绝对值后相加再除以二（总变差距离，单位：百分点）。例如 8 表示需重新分配 8 个百分点的组别占比才能与总体一致。含未知组；子样本或其余记录少于 10 条时不展示。越小只表示在该维度越接近，不是识别准确率，也不排除其他偏差。',
      '## 同一条记录能否同时分析任务、投入和质量？',
      table([total, ...rows('投入可比性')], ['detailed', 'joint', 'jointFeedback', 'jointIndependent']),
      '两种投入指主线程标准积分与净用量。后两列以有工作项且两种投入均可比者为分母，分别核实反馈与独立登记；两者不是同一种质量证据。',
      '## 空缺与工作来源',
      table(rows('工作项来源'), ['priced', 'net', 'heavy', 'readable']),
      empty.all ? table(rows('零项线索'), ['tools', 'trace', 'readable', 'priced']) : '没有零项记录。',
      '零项线索每条只取一组，依次看来源、撤销、无可读请求、仅互动、询问或方案、动作词、首问材料和其他。屏蔽与截断不再尝试复原。指令或动作词可能来自背景，不是确定的漏判原因。',
      '## 哪些投入会被漏掉？',
      table(overview, ['net', 'heavy', 'possible', 'trace', 'complete']),
      share(empty, 'net') ? `零项占净用量可比记录的 ${rate(empty.net, total.net)}，占这些记录净用量的 ${share(empty, 'net')}%。` : '没有足够的两组可比用量，不比较用量份额。',
      '净用量按已记录的输入减缓存读取再加输出。只计覆盖齐全、未报用量缺口、没有已知中断或开放回合的记录；原生记录另核主回合覆盖和总量。工具失败下界只计确有失败的记录，上界再纳入所有状态不全而尚未观察到失败的记录，均以有工具调用者为分母；这不是置信区间。',
      '## 哪些要求在执行中才出现？',
      table([total, ...rows('指令主回合')], ['constraint', 'format', 'verification', 'acceptance', 'repeated']),
      '后补条件按同一主回合的开场与中途追加比较。每列只看至少有一个回合开场未提该条件、且开场和追加均可读的记录，统计其中在对应回合追加时提到该条件的记录。分母各异。相邻重复仅看相邻两次开场可比较的记录，忽略大小写和空白，未认定重复扣费或失败。均排除扫描受限者。',
      '## 过程是否观察完整？',
      table([total, ...rows('工作项数')], ['window', 'opened', 'stopped', 'resumed', 'compressed']),
      '仅当开始回合数为正，且等于自然结束、中止、未观察到结束之和时，才比较边界。恢复和压缩还分别要求相应计数有效。各项可重叠，恢复不一定针对本次中止，压缩不是质量下降的证据。未见结束可能因为截尾，不能当作失败。',
      table([...rows('首问方式'), ...rows('末次回复形态')], ['initial', 'detailed', 'net', 'feedback']),
      '首问方式来自可读且未截断的首问线索，不代表整个任务。末次回复形态取未受限扫描中最后一条助手消息的主要形式，不证明交付物存在或已验收。',
      '## 首问要求核验与检查说明',
      table([total, ...rows('首问要求核验')], ['verifiable', 'reported', 'unchecked', 'independent', 'adoption', 'adopted']),
      '首问只看未截断文本的核验关键词，未命中不代表没有要求。核验终答可判指扫描未受限，且任一提出核验的回合有可读终答和两种说明计数；未必对应首问或同一目标。',
      '两种助手说明以核验终答可判的记录为分母，可重叠。自报检查包括报告测试失败，不等于验收。独立验收只统计独立测试、基准或人工复核登记，不判通过；采用须有来源，含修改后或部分采用。',
      '## 终答后的相邻反馈', feedback,
      table(overview, ['feedback', 'correction', 'expansion', 'both', 'recheck']),
      '可分型反馈指最终答复后下一主回合的可读开场，扣除明示换题且四种计数齐全。仅纠错、仅加项、二者兼有按同条开场区分；复核可重叠。同一记录可命中多类，每类只计一次。沉默不能推断成功。',
      '## 各组的执行与反馈',
      table([...rows('工作项数'), ...rows('首问类别').slice(0, 6), ...rows('首问复杂度'), ...rows('首问要求核验'),
        ...rows('工作项角色'), ...rows('工作项动作').slice(0, 6), ...rows('工具调用量')],
        ['detailed', 'trace', 'later', 'correction', 'high']),
      '失败后另见同类成功仅看有失败且时序与类别可判的记录，不代表同一操作已修复。仅纠错的分母是有可分型反馈的记录。',
      '首问类别和复杂度来自声明或规则，核验词也参与估计复杂度。类别与动作各列记录数最多的六组。动作和角色可多选，同一记录在每组只计一次，不可跨组相加。投入、反馈和验收属于整条记录，不能归给某一项。',
      '## 工作项的组合与输入材料',
      table(rows('首问材料'), ['detailed', 'initial', 'followup', 'multi', 'priced']),
      '首问材料按带图、其他附件、文件或路径、网页的顺序归组，未知和截断另计。引用不能证明材料可访问。首问与后续有项可重叠。',
      ...rows('动作共现').filter(g => g.all >= minimum).slice(0, 6).map(g =>
        `- ${g.label} + ${g.cross}：同一记录内见于 ${rate(g.all, some.all)} 条有项记录。`),
      '共现只表示同一记录包含两类动作，同一对只计一次，不表示先后、因果或完成。仅展示至少 10 条的前六对。',
      'CSV 中“可比总量份额”只在净用量可比、积分可比两行出现，分别为组内可比记录净用量或标准积分之和占全体相应可比总量的比例。组内、组外各至少 10 条可比记录且总量为正才列。不是记录占比，重叠组不能求和。',
      '本机 CSV 列出各组、积分档、角色×动作、类别×工作项覆盖、复杂度×要求核验的明细。组内记录数和可读反馈条数按指标重复，勿累加。未入分母包括缺失及不适用。覆盖差异可能造成选择偏差，不能据此推断因果。',
    ].join('\n\n') + '\n';
  }

  function csv() {
    const lines = ['分层,组别,交叉组别,组内记录数,可读反馈条数,指标,分母口径,分子,分母,未入分母记录数,比例（%）,可比总量份额（%）,提示'];
    // No input strings in cells: only Chinese constants without CSV delimiters and computed numbers.
    const axes = ['总体', '工作项覆盖', '工作项数', '首问类别', '首问复杂度', '首问要求核验', '工作项角色', '工作项动作',
      '工具调用量', '主线程标准积分', '角色×动作', '类别×工作项覆盖', '复杂度×要求核验',
      '指令主回合', '工作项来源', '零项线索', '首问材料', '动作共现',
      '首问方式', '末次回复形态', '类别×复杂度', '投入可比性'];
    if (total.all) for (const axis of axes) {
      for (const g of rows(axis)) for (const key of keys) {
        const [label, base] = measures[key], n = g[base];
        lines.push([g.axis, g.label, g.cross, g.all, g.final ? g.messages : '', label,
          base === 'all' ? '组内全部记录' : measures[base][0], n ? g[key] : '', n, g.all - n,
          n >= minimum ? percent(g[key], n) : '', share(g, key),
          !n ? '无适用分母' : n < minimum ? '样本少仅列计数' : ''].join(','));
      }
    }
    return '\uFEFF' + lines.join('\r\n') + '\r\n';
  }
  return { add, markdown, csv };
}
