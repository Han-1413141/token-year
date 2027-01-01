import { ResearchSchema } from './research-schema.js';
import { YearEntry } from './entry.js';

const { fields, models } = ResearchSchema;

const publicFamilies = ['GPT', 'Claude', 'Gemini', 'DeepSeek', 'GLM', 'Kimi', 'Qwen',
  'Grok', 'MiniMax', 'MiMo', 'Doubao', 'Hunyuan', 'Llama', 'Mistral'];

// Only exact public names qualify. Never infer a family from a private prefix.
function family(value) {
  if (value.length > 40) return 'unknown';
  const name = value.toLowerCase();
  if (models.includes(name)) return name;
  if (name === 'gpt-5.6-terra' || name === 'gpt-6.1-terra') return 'gpt';
  if (name === 'glm-4.5') return 'glm';
  return publicFamilies.find(model => YearEntry.known(name, model))?.toLowerCase() ?? 'unknown';
}

// One bounded array per observed combination, independent of input length.
let size = 0;
const offsets = fields.map(field => {
  const start = size;
  size += field.bins.length;
  return start;
});
const axes = ['category', 'difficulty', 'model_label'].map(key => fields.findIndex(field => field.key === key));

function binIndex(field, value, index) {
  if (field.kind === 'model') {
    if (typeof value !== 'string') return -1;
    return models.indexOf(family(value));
  }
  if (field.kind === 'enum') return field.bins.indexOf(value);
  if (field.kind === 'boolean') return typeof value === 'boolean' ? Number(value) : -1;
  if (field.kind === 'rating') return Number.isInteger(value) && value >= 1 && value <= 5 ? value - 1 : -1;
  if (field.unit === '比例' && !field.signed && value > 1 && index >= ResearchSchema.baseCount) return -1;
  if (!Number.isFinite(value) || (field.signed ? !Number.isSafeInteger(value) : value < 0)) return -1;
  let i = 0;
  while (i < field.cuts.length && value > field.cuts[i]) i++;
  return i;
}

// Keep only distinct, reviewable examples. Resolve ties independently of
// session timestamps and input order, and give each published group a turn.
function remember(briefs, text) {
  if (!text || briefs.includes(text)) return;
  briefs.push(text);
  briefs.sort((a, b) => b.length - a.length || (a < b ? -1 : 1));
  if (briefs.length > ResearchSchema.maxBriefs) briefs.pop();
}

function merge(groups) {
  if (groups.length === 1) return groups[0];
  const counts = new Uint32Array(size);
  const labels = groups[0].labels.slice();
  let tasks = 0;
  const briefs = [];
  for (const group of groups) {
    for (const text of group.briefs) remember(briefs, text);
    tasks += group.tasks;
    for (let i = 0; i < size; i++) counts[i] += group.counts[i];
    for (let i = 0; i < labels.length; i++) {
      if (group.labels[i] !== labels[i]) labels[i] = 'pooled';
    }
  }
  return { labels, tasks, counts, briefs };
}

function bySize(a, b) {
  return b.tasks - a.tasks || a.labels.join('/').localeCompare(b.labels.join('/'), 'en');
}

// Each row contributes to one leaf. Only residual leaves advance to a coarser
// grouping. Pool before rounding so that small bins can reach the threshold.
function partition(leaves) {
  let pending = leaves;
  const selected = [];
  for (const depth of [3, 2, 1, 0]) {
    const buckets = new Map();
    for (const leaf of pending) {
      const key = leaf.labels.slice(0, depth).join('/');
      if (!buckets.has(key)) buckets.set(key, []);
      buckets.get(key).push(leaf);
    }
    pending = [];
    for (const bucket of buckets.values()) {
      const group = merge(bucket);
      if (group.tasks >= 10) selected.push(group);
      else pending.push(group);
    }
  }
  selected.sort(bySize);
  if (pending.length) {
    if (!selected.length) throw new Error('至少需要 10 条记录才能汇总。');
    selected.push(merge([selected.pop(), ...pending]));
  }
  return selected;
}

function roundDown(count) {
  return count - count % 5;
}

function publish({ labels, tasks, counts }) {
  const [category, difficulty, model] = labels;
  const columns = fields.map((field, i) => {
    const start = offsets[i];
    const bins = field.bins.map((_, bin) => roundDown(counts[start + bin]));
    return bins.some(Boolean) ? bins : [];
  });
  return { category, difficulty, model, tasks: roundDown(tasks), columns };
}

function pack(groups, basis) {
  // Distinct residual combinations can have the same display labels, including
  // groups with missing dimensions. Never publish that key twice.
  const unique = new Map();
  for (const group of groups) {
    const key = group.labels.join('/');
    if (!unique.has(key)) unique.set(key, []);
    unique.get(key).push(group);
  }
  const items = Array.from(unique.values(), merge);
  const result = { version: ResearchSchema.version, basis, groups: items.map(publish) };
  const briefs = [];
  const seen = new Set();
  let bytes = ResearchSchema.byteSize(result) + ',"briefs":[]'.length;
  for (let rank = 0; rank < ResearchSchema.maxBriefs; rank++) {
    for (const [group, item] of items.entries()) {
      const text = item.briefs[rank];
      if (!text || seen.has(text) || rank >= result.groups[group].tasks) continue;
      const example = { group, text };
      const cost = ResearchSchema.byteSize(example) + (briefs.length ? 1 : 0);
      if (bytes + cost > ResearchSchema.limit) continue;
      seen.add(text);
      briefs.push(example);
      bytes += cost;
      if (briefs.length === ResearchSchema.maxBriefs) return { ...result, briefs };
    }
  }
  return briefs.length ? { ...result, briefs } : result;
}

export function createResearch(basis = 'features') {
  const leaves = new Map();
  const bins = new Int16Array(fields.length);
  let total = 0;
  function add(row, brief) {
    if (total >= 1000000) throw new Error('统计最多支持 100 万条记录。');
    const width = row && typeof row === 'object' && !Array.isArray(row) && Object.keys(row).length;
    if (width !== fields.length && width !== ResearchSchema.baseCount)
      throw new Error('需要 task-features/1.3 或 modelcost-research/2 的完整记录。');
    // Do not touch the accumulator until the entire record is validated.
    for (let i = 0; i < fields.length; i++) {
      const field = fields[i];
      if (i >= width) { bins[i] = -1; continue; }
      if (!Object.hasOwn(row, field.key)) throw new Error('记录缺少必需字段。');
      const value = row[field.key];
      if (value === null) bins[i] = -1;
      else {
        bins[i] = binIndex(field, value, i);
        if (bins[i] < 0) throw new Error('字段值不符合字典要求。');
      }
    }
    const labels = axes.map(i => fields[i].bins[bins[i]] ?? 'pooled');
    const key = labels.join('/');
    if (!leaves.has(key)) leaves.set(key, { labels, tasks: 0, counts: new Uint32Array(size), briefs: [] });
    const group = leaves.get(key);
    if (ResearchSchema.validBrief(brief)) remember(group.briefs, brief);
    group.tasks++;
    total++;
    for (let i = 0; i < bins.length; i++) {
      if (bins[i] >= 0) group.counts[offsets[i] + bins[i]]++;
    }
  }
  function finish(source = basis) {
    if (total < 10) throw new Error('至少需要 10 条记录才能汇总。');
    const groups = partition([...leaves.values()]);
    // Dense inputs can hit the wire limit before they reach twelve groups.
    for (let n = Math.min(12, groups.length); n >= 1; n--) {
      const result = pack([...groups.slice(0, n - 1), merge(groups.slice(n - 1))], source);
      if (result.groups.some(g => !g.columns.some(c => c.length))) continue;
      if (ResearchSchema.byteSize(result) > ResearchSchema.limit) continue;
      if (!ResearchSchema.valid(result)) throw new Error('统计分组未通过校验。');
      return result;
    }
    throw new Error('没有达到分享门槛的统计列。');
  }
  return { add, finish };
}
