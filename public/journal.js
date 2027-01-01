// Adapted from OpenCost-AI client/manual-summary.ts (MIT). This client only exports local files.
// Sampling and task selection are separate from the public leaderboard. No HTTP methods here.
(() => {
  const kinds = new Map([
    ['排查与修复', ['bugfix', 'requirement']],
    ['检索与研究', ['research_search', 'source']],
    ['数据分析', ['data_analysis', 'dataset']],
    ['编程与开发', ['feature', 'requirement']],
    ['视觉与设计', ['visual_design', 'visual_asset']],
    ['文字与表达', ['writing_draft', 'document_section']],
    ['整理与规划', ['project_planning', 'workflow']],
  ]);
  const available = (log) => log.tasks.map(([label]) => label).filter((label) => kinds.has(label));
  const canonical = (o) => {
    if (o === null || typeof o !== 'object') return JSON.stringify(o);
    if (Array.isArray(o)) return '[' + o.map(canonical).join(',') + ']';
    return (
      '{' +
      Object.keys(o)
        .sort()
        .map((k) => JSON.stringify(k) + ':' + canonical(o[k]))
        .join(',') +
      '}'
    );
  };
  async function hash(o) {
    const bin = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(canonical(o)));
    return Array.from(new Uint8Array(bin), (n) => n.toString(16).padStart(2, '0')).join('');
  }
  function number(x) {
    if (x === null || x === undefined) return null;
    if (!Number.isSafeInteger(x) || x < 0 || x > 1e12) throw Error('无效计量');
    return x;
  }
  async function exportDay(log, selected = []) {
    if (!log || !/^2026-\d\d-\d\d$/.test(log.date) || !log.timeZone || !log.startAt || !log.endAt)
      throw Error('日期不可用');
    const uniqueLabels = new Set(selected);
    if (!log.agentCount || log.agentCount > 100000 || log.agentCount < uniqueLabels.size)
      throw Error('记录数量不支持导出');
    const id = crypto.randomUUID(),
      salt = crypto.randomUUID();
    const tasks = [];
    for (const label of uniqueLabels) {
      if (!available(log).includes(label)) throw Error('未知类型');
      const [kind, unit] = kinds.get(label);
      tasks.push({
        sourceRefs: [await hash({ salt, task: kind })],
        kind,
        workType: 'unknown',
        unit,
        reportedStatus: 'unknown',
        reportedCompleted: null,
      });
    }
    const agents = number(log.agentCount);
    const roots = number(log.rootAgents);
    const validRoots = roots > 0 && roots <= agents;
    const depth = number(log.maxAgentDepth);
    const unknown = { inputTokens: null, cachedInputTokens: null, outputTokens: null, reasoningTokens: null };
    const measurements = {
      sourceRecords: agents,
      ...unknown,
      knownTokenSubtotals: unknown,
      userTurns: number(log.userTurns),
      assistantTurns: null,
      modelCalls: number(log.modelCalls),
      toolCalls: number(log.toolCalls),
      agentCount: agents,
      rootAgentCount: validRoots ? roots : null,
      maxAgentDepth: validRoots && depth > 0 && depth <= agents - roots ? depth : null,
      observedSpanMs: null,
    };
    const scope = { day: log.date, timeZone: log.timeZone, startAt: log.startAt, endAt: log.endAt };
    return {
      format: 'opencost-daily-summary-1',
      id,
      ...scope,
      createdAt: new Date().toISOString(),
      revision: 1,
      origin: 'real',
      evidence: 'local_unverified',
      coverage: 'partial',
      collector: {
        id: 'opencost-contribute',
        version: '1.0',
        digest: await hash({ source: 'token-year', salt, ...scope, tasks, measurements }),
      },
      harnesses: [{ id: 'codex', version: 'unknown' }],
      models: [],
      tasks,
      measurements,
      processing: {
        harness: 'codex',
        durationMs: null,
        inputTokens: null,
        outputTokens: null,
        costMinor: null,
        currency: null,
      },
      processingHistory: [],
      consent: { store: false, statistics: false, publicSummary: false },
    };
  }
  globalThis.YearJournal = { available, exportDay };
})();
