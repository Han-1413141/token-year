// Full-bleed artwork. Only known local asset keys are ever used to build URLs.
export const ModelReel = (() => {
  'use strict';
  // Provider, portrait, landscape, glow, shadow, particle motif.
  const cast = [
    [/^(?:chatgpt|gpt|o[134](?:-|$)|codex)/, 'gpt', 'openai', '#a7ffe2', '#06242b', 'prism'],
    [/^deepseek/, 'deepseek', 'deepseek', '#8fe5ff', '#061b3b', 'tide'],
    [/^claude/, 'claude', 'anthropic', '#ffcf90', '#2d141c', 'paper'],
    [/^(gemini|gemma)/, 'gemini', 'google', '#ebbeff', '#21153b', 'twins'],
    [/^(glm|chatglm|zai)/, 'glm', 'glm', '#a3ebf0', '#091724', 'prism'],
    [/^(kimi|moonshot)/, 'kimi', 'kimi', '#dac9ff', '#161037', 'moon'],
    [/^qw(en|q)/, 'qwen', 'qwen', '#ffcedc', '#1a183d', 'petal'],
    [/^(hy[0-9]|hunyuan)/, 'hunyuan', 'dawn', '#ffdf93', '#28213d', 'prism'],
    [/^mimo/, 'mimo', 'letter', '#ffcaaf', '#32142b', 'twins'],
    [/^grok/, 'grok', 'dawn', '#ffbf83', '#2c1022', 'embers'],
    [/^m(inimax|ini-max)/, 'minimax', 'anthropic', '#ffb09f', '#3b102a', 'embers'],
    [/^(mistral|codestral|devstral)/, 'mistral', 'letter', '#ffce83', '#331b17', 'petal'],
    [/^doubao/, 'doubao', 'qwen', '#93f3e0', '#053135', 'petal'],
    [/^llama/, 'llama', 'google', '#b1e3ff', '#0f1d3c', 'twins'],
  ];
  const narrator = [null, 'guide', 'cover', '#ffdb98', '#081932', 'stars'];
  const skies = {
    ernie: [null, 'ernie', 'letter', '#bffbe7', '#07302d', 'paper'],
    nova: [null, 'nova', 'dawn', '#ffd795', '#2a1729', 'embers'],
    command: [null, 'command', 'anthropic', '#ffdec7', '#321920', 'paper'],
    nemotron: [null, 'nemotron', 'openai', '#d4ff97', '#0e2922', 'prism'],
  };
  const palette = id => cast.find(([test]) => test.test(id)) || narrator;
  // Tickets, plan stickers and board icons retain their original matching rules.
  function scene(name) {
    return frameStyle(name, palette(name.toLowerCase().split('/').at(-1)));
  }
  function historyScene(name) {
    const { id, family } = identity(name);
    return frameStyle(name, skies[family] || palette(id));
  }
  function frameStyle(name, [, actor, backdrop, accent, shadow, motif]) {
    // Version-specific framing and sky colour are independent of the portrait.
    let seed = 5381;
    for (const ch of name) seed = (Math.imul(seed, 33) ^ ch.codePointAt(0)) >>> 0;
    return { actor, backdrop, accent, shadow, motif, seed };
  }

  // Art has its own identity rules. Keep scene decoration, ticket icons and
  // report labels independent of who is eligible for a classic portrait.
  const leadShare = 0.5;
  const editions = new Map([
    ['muse-spark', '01-muse-spark'], ['scnet-max', '02-scnet-max'],
    ['gpt-6-sol', '05-gpt-6-sol'], ['gemini-4-neon', '06-gemini-4-neon'],
    ['gpt-5-mini', '09-gpt-5-mini'], ['gemini-2.5-flash', '10-gemini-2.5-flash'],
  ]);
  // One classic per developer in the current collection. A different family
  // may share the developer but has no claim on a sibling's costumes.
  const classics = {
    openai: 'gpt', deepseek: 'deepseek', anthropic: 'claude', google: 'gemini',
    zhipu: 'glm', moonshot: 'kimi', alibaba: 'qwen', tencent: 'hunyuan', xiaomi: 'mimo',
    xai: 'grok', minimax: 'minimax', mistral: 'mistral', bytedance: 'doubao', meta: 'llama',
  };
  // Match the whole model ID, including a conservative set of series suffixes.
  // A prefix such as "gpt4all" or "hunyuan-router" is not a model identity.
  const developers = [
    // NVIDIA fine-tunes can start with "llama"; identify the released model first.
    [/^(?:llama-\d+(?:\.\d+)?-)?nemotron(?:-\d+(?:\.\d+)?)?-(?:ultra|super|nano)(?:-(?:a?\d+b|vl|v\d+(?:\.\d+)?|instruct|bf16|fp8))*$/, 'nvidia', 'nemotron'],
    [/^ernie-(?:light-dt-1\.0|\d+(?:\.\d+)?|lite|speed|tiny|bot)(?:-(?:a?\d+b|\d+\.\d+b|\d+k|turbo|flash|preview|instruct|base|thinking|latest|vl|[0-9]{4}))*$/, 'baidu', 'ernie'],
    [/^(?:amazon[.-])?nova-(?:2-?)?(?:premier|pro|lite|micro)(?:-v\d+)?$/, 'amazon', 'nova'],
    [/^(?:cohere[.-])?command(?:-(?:r7b|r|a|plus|light|reasoning|vision|v\d+|\d{2}-20\d\d))*$/, 'cohere', 'command'],
    [/^gpt-(?:4(?:-32k)?-(?:0314|0613)|4-(?:0125|1106)-preview|4-1106-vision-preview|3\.5-turbo-(?:0301|0613|16k-0613|1106|0125))$/, 'openai'],
    [/^(?:(?:chatgpt|gpt)(?:-\d+(?:\.\d+)?o?)?|o[134]|codex-(?:mini|\d+))(?:-(?:oss|20b|120b|mini|nano|pro|turbo|codex|max|spark|astra|sol|luna|terra|instant|chat|latest|preview|thinking|fast))*$/, 'openai'],
    [/^deepseek(?:-(?:[vr]?\d+(?:\.\d+)?|reasoner|chat|flash|coder|math|pro|vision|exp|preview|0813|1017|1214|lite|instruct|thinking))*$/, 'deepseek'],
    [/^claude(?:-(?:\d+(?:\.\d+)?|opus|sonnet|haiku|instant|fable|latest|thinking|preview))*$/, 'anthropic'],
    [/^gemini(?:-\d+(?:\.\d+)?)?(?:-(?:flash|pro|ultra|lite|exp|preview|latest|thinking|image|neon|carbon|argon|hydrogen|helium|[0-9]{2,4}))*$/, 'google'],
    [/^gemma(?:-?\d+)?(?:-(?:\d+b|it|instruct))*$/, 'google', 'gemma'],
    [/^(?:chat)?glm(?:-?\d+(?:\.\d+)?)?(?:-(?:flashx?|air|plus|v|vplus|thinking|lite|turbo|preview))*$/, 'zhipu'],
    [/^(?:kimi|moonshot)(?:-(?:[kv]?\d+(?:\.\d+)?|\d+k|pro|thinking|latest|linear|highspeed|turbo|instruct|preview|flash))*$/, 'moonshot'],
    [/^(?:qwen|qwq)(?:-?\d+(?:\.\d+)?)?(?:-(?:max|plus|flash|coder|omni|next|moe|turbo|long|vl|instruct|thinking|preview|latest|a?\d+(?:\.\d+)?b|\d{4}))*$/, 'alibaba'],
    [/^(?:hy\d+(?:\.\d+)?|hunyuan\d*)(?:-(?:\d+(?:\.\d+)?|turbo|t1|a13b|lite|pro|preview|flash|dev|latest|vision))*$/, 'tencent'],
    [/^mimo(?:-?v?\d+(?:\.\d+)?)?(?:-(?:pro|flash|omni|ultraspeed|preview|thinking))*$/, 'xiaomi'],
    [/^grok(?:-?\d+(?:\.\d+)?)?(?:-(?:code|fast|beta|vision|mini|reasoning|non|latest|heavy|\d+))*$/, 'xai'],
    [/^mini-?max(?:-(?:m?\d+(?:\.\d+)?|text|abab\d+|highspeed|lightning|flash|preview))*$/, 'minimax'],
    [/^(?:mistral|ministral)(?:-(?:\d+(?:\.\d+)?b?|nano|flash|large|small|medium|tiny|nemo|saba|latest|instruct))*$/, 'mistral'],
    [/^(?:codestral|devstral)(?:-(?:\d+|small|medium|latest))*$/, 'mistral', 'code'],
    [/^doubao(?:-(?:\d+(?:\.\d+)?|seed|pro|lite|mini|turbo|vision|flash|thinking|preview|\d+k))*$/, 'bytedance'],
    [/^(?:meta-)?llama(?:-?\d+(?:\.\d+)?)?(?:-(?:\d+b|instruct|chat|scout|maverick|16e|128e))*$/, 'meta'],
    [/^muse-(?:spark|wonder|ember)(?:-\d+(?:\.\d+)?)?$/, 'meta', 'muse'],
  ];
  const classicKeys = Object.freeze(Object.values(classics).map(actor => 'portrait-' + actor));
  // The site only serves these approved variants. Report overrides stay local.
  const publishedVariants = Object.freeze([
    ...editions.values(),
    ...Object.values(classics).flatMap(key => [key + '-mid', key + '-small']),
    ...['ernie', 'nova', 'command', 'nemotron'].flatMap(key => [key + '-large', key + '-mid', key + '-small']),
  ]);
  function siteAsset(key) {
    const folder = classicKeys.includes(key) ? 'gallery' : publishedVariants.includes(key) ? 'portraits' : 'art';
    return folder + '/' + key + '.webp';
  }

  // Within each family, the first matching group is the highest product tier.
  // This is a presentation rule, never a cross-vendor performance score.
  // Order versions only when the named ranges are documented. See docs/reel-portraits.md.
  const topLines = {
    openai: [/^gpt-6\.3-astra$/, /^gpt-6\.2-astra$/, /^gpt-6(?:\.1)?-astra$/,
      /^gpt-5\.6(?:-sol)?$/, /^gpt-5\.5(?:-pro)?$/, /^gpt-5\.4(?:-pro)?$/,
      /^gpt-5\.2(?:-pro)?$/, /^gpt-5(?:-pro)?$/, /^o[13]-pro$/],
    anthropic: [/^claude-fable-/, /^claude-opus-5-6$/, /^claude-opus-5-5$/,
      /^claude-opus-4-8$/, /^claude-opus-4-7$/, /^claude-opus-4-6$/, /^claude-opus-4-5$/,
      /^claude-(?:opus-|3-opus|4-opus)/],
    google: [/^gemini-4-(?:carbon|argon)$/, /^gemini-3\.1-pro(?:-preview)?$/,
      /^gemini-3-pro(?:-preview)?$/, /^gemini-2\.5-pro(?:-preview)?$/, /^gemini-(?:1\.5-)?pro$/],
    deepseek: [/^deepseek-v4-pro(?:-0813)?$/],
    zhipu: [/^glm-5\.4$/, /^glm-5\.3$/, /^glm-5(?:\.[12])?$/],
    moonshot: [/^kimi-k3\.1-pro(?:-highspeed)?$/, /^kimi-k3(?:-256k)?$/, /^kimi-k2\.5$/],
    alibaba: [/^qwen4-max$/, /^qwen3\.8-max$/, /^qwen3-max/, /^qwen-max(?:-latest)?$/],
    tencent: [/^hy4(?:-preview)?$/, /^hunyuan-pro$/],
    xiaomi: [/^mimo-v2\.6-pro(?:-ultraspeed)?$/, /^mimo-v2\.5-pro$/, /^mimo-v2-pro$/],
    xai: [/^grok-5(?:-beta)?$/, /^grok-4\.7$/, /^grok-4\.3$/, /^grok-4\.1$/, /^grok-4(?:-heavy)?$/],
    minimax: [/^minimax-m4(?:-highspeed)?$/, /^minimax-m3(?:-highspeed)?$/],
    mistral: [/^mistral-large(?:-|$)/],
    bytedance: [/^doubao-seed-2\.1-pro$/, /^doubao-seed-2\.0-pro$/],
    meta: [/^muse-wonder/, /^(?:meta-)?llama-4-maverick/, /^(?:meta-)?llama-3\.1-405b/],
    baidu: [/^ernie-5\.[01]$/, /^ernie-4\.5-300b/],
    cohere: [/^(?:cohere[.-])?command-a-plus/, /^(?:cohere[.-])?command-a(?:-|$)/,
      /^(?:cohere[.-])?command-r-plus/],
    amazon: [/\bnova-2-?pro\b/, /\bnova-premier\b/],
    nvidia: [/\bnemotron-(?:3-)?ultra\b/],
  };
  // Never promote a compact edition just because an older flagship shares its prefix.
  const compact = {
    openai: /^gpt-5\.3-codex-spark$/,
    alibaba: /-(?:0\.5|0\.6|0\.8|1|1\.5|1\.7|1\.8|2|3|4|7|8)b\b/,
    meta: /-(?:1|3|8)b\b|^muse-ember/,
    google: /-(?:hydrogen|helium)\b|^gemma-?\d*-(?:1|2|4)b\b/,
    mistral: /^ministral/,
    zhipu: /-flashx\b/,
    cohere: /-(?:r7b|light)\b/,
    baidu: /-(?:light|0\.3b)\b/,
  };
  const intermediate = {
    anthropic: /-sonnet\b/,
    google: /-neon\b/,
    openai: /-(?:sol|terra)\b/,
    amazon: /-pro\b/,
    meta: /-scout\b/,
    nvidia: /-super\b/,
    alibaba: /-plus\b/,
    mistral: /-medium\b/,
    bytedance: /-(?:lite|turbo)\b/,
    cohere: /-r\b/,
  };
  function normalize(name) {
    const parts = name.trim().toLowerCase().split('/');
    let id = parts.at(-1).replace(/[_\s]+/g, '-')
      .replace(/:(?:free|nitro|floor|online|exacto|extended|fast|latest)$/, '')
      .replace(/^(?:us|eu|apac|global)\.(?=(?:anthropic|amazon|cohere|meta|mistral)\.)/, '')
      .replace(/^(?:anthropic|mistral|meta)\.(?=claude-|mistral-|llama)/, '')
      .replace(/^(claude-.*?)-v\d+:\d+$/, '$1')
      .replace(/^((?:(?:amazon|cohere)[.-])?(?:nova|command)-.+-v\d+):\d+$/, '$1')
      .replace(/^(llama|qwen|gemma)([\d.]+):([\d.]+b)$/, '$1-$2-$3')
      .replace(/[-@]20\d\d-?\d\d-?\d\d$/, '')
      .replace(/^(claude-(?:opus|sonnet|haiku|fable)-\d+)\.(\d+)(?=-|$)/, '$1-$2')
      .replace(/^mini-max-/, 'minimax-')
      .replace(/^(gpt|gemini)(?=\d)/, '$1-')
      .replace(/^(qwen)-(\d)/, '$1$2');
    if (['kimi', 'moonshot', 'moonshotai'].includes(parts.at(-2)) && /^k[23](?:[.-]|$)/.test(id))
      id = 'kimi-' + id;
    return id;
  }

  function identity(name) {
    const id = normalize(name);
    const [, developer, family = classics[developer]] = developers.find(([pattern]) => pattern.test(id)) || [];
    if (!developer) return { id, flagship: false, rank: 0, stature: 'regular' };
    const balanced = developer === 'bytedance' && /-lite\b/.test(id) ||
      developer === 'baidu' && id === 'ernie-5.5-flash-preview' ||
      developer === 'xiaomi' && id === 'mimo-v2.6-flash' ||
      developer === 'mistral' && /^mistral-5(?:-0)?-flash/.test(id);
    const tiny = (!balanced && /-(?:nano|micro|tiny|lite)\b/.test(id)) ||
      (developer === 'alibaba' && /-(?:0\.\d|1(?:\.\d)?|2)b\b/.test(id));
    const small = tiny || compact[developer]?.test(id) ||
      (!balanced && /-(?:mini|flash|small|haiku|luna)\b/.test(id));
    // A reasoning mode does not turn an otherwise identical model into a lower tier.
    const tierId = id.replace(/-(?:thinking|latest)$/, '');
    const band = topLines[developer].findIndex(line => line.test(tierId));
    const flagship = !small && band >= 0;
    const rank = tiny ? 1 : small ? 2 : flagship ? 100 - band :
      intermediate[developer]?.test(id) ? 10 : 5;
    const stature = tiny ? 'tiny' : small ? 'junior' : flagship ? 'senior' : 'regular';
    return { id, developer, family, flagship, rank, stature };
  }

  const set = (sheet, first, count) =>
    Array.from({ length: count }, (_, n) => 'cast-' + sheet + '-' + (first + n));
  const costumes = {
    gpt: [...set('astra', 0, 6), ...set('sol', 0, 6), ...set('forge', 0, 3),
      ...set('frost', 0, 6), ...set('spring', 0, 6)],
    gemini: [...set('sky', 3, 3), ...set('sky', 0, 3), ...set('star', 0, 4)],
    deepseek: [...set('sea', 0, 6), ...set('ink', 4, 2)],
    hunyuan: set('forge', 3, 3),
    claude: [...set('book', 0, 4), ...set('ink', 0, 4)],
    glm: [...set('book', 4, 2), ...set('star', 4, 2)],
    kimi: [...set('moon', 0, 2), ...set('jade', 5, 1)],
    qwen: set('jade', 0, 5), grok: set('amber', 0, 2),
    minimax: set('amber', 2, 3), mistral: set('amber', 5, 1), mimo: set('mint', 0, 2),
  };
  const crew = [...set('moon', 2, 4), ...set('train', 0, 6), ...set('mint', 2, 4)];
  // Shorter proportions, softer features and compact silhouettes in the
  // existing gallery. These are preferences inside the family pool only.
  const young = [
    'cast-frost-0', 'cast-frost-1', 'cast-spring-1', 'cast-sol-0',
    'cast-sky-4', 'cast-sky-0', 'cast-star-2', 'cast-sea-0', 'cast-sea-3',
    'cast-book-0', 'cast-ink-0', 'cast-jade-2', 'cast-amber-3', 'cast-mint-0',
  ];

  function takeCostume(pool, { id, family, stature }) {
    const small = stature === 'tiny' || stature === 'junior';
    const preferred = small ? young.filter(key => pool.includes(key)) : pool.filter(key => !young.includes(key));
    const style = family === 'gpt' && !small &&
      (/-(sol|pro)(-|$)/.test(id) ? 'sol' : /codex|oss/.test(id) ? 'forge' : 'astra');
    const match = style && preferred.find(key => key.startsWith('cast-' + style + '-'));
    const key = match || preferred[0] || pool[0];
    pool.splice(pool.indexOf(key), 1);
    return key;
  }

  // Rebuilt per report, across positive rows only. The largest silhouette follows
  // product position, while the one classic illustration still represents usage.
  function lineup(models) {
    const ordered = models.filter(m => typeof m?.name === 'string' && m.name.trim() && Number.isFinite(m.total) && m.total > 0)
      .map(m => ({ ...identity(m.name), name: m.name, total: m.total, days: m.days ?? m.activeDays ?? 0 }))
      .sort((a, b) => b.total - a.total || b.flagship - a.flagship || b.days - a.days ||
        (a.name === b.name ? 0 : a.name < b.name ? -1 : 1));
    const unique = new Map();
    for (const row of ordered) if (!unique.has(row.name)) unique.set(row.name, row);
    const groups = new Map();
    for (const row of unique.values()) {
      if (!row.developer) continue;
      if (!groups.has(row.developer)) groups.set(row.developer, []);
      groups.get(row.developer).push(row);
    }
    for (const [developer, group] of groups) {
      const best = group.reduce((top, row) => row.rank > top.rank ? row : top);
      best.strongest = true;
      best.distinctTier = group.some(row => row.rank < best.rank);
      const lead = group.find(row => row.flagship && row.total >= leadShare * group[0].total) || group[0];
      if (classics[developer]) lead.classic = 'portrait-' + classics[developer];
      for (const row of group) {
        if (row.rank > 2) row.stature = row === best ? 'senior' : 'regular';
      }
    }
    return unique;
  }

  function portraits(models, { available, variants = [] } = {}) {
    const present = key => !available || available.has(key);
    const choices = new Map();
    const unique = lineup(models);
    for (const row of unique.values()) {
      if (row.classic && present(row.classic)) choices.set(row.name, row.classic);
    }
    const unused = new Set(variants);
    const pools = new Map();
    const overflow = [];
    for (const row of unique.values()) {
      const { name, id, family, stature } = row;
      if (choices.has(name)) continue;
      const exact = editions.get(id);
      const tier = row.rank <= 2 ? 'small' : stature === 'senior' ? 'large' : 'mid';
      // Artwork keys come from fixed family IDs, never raw user labels. Reserve
      // model-specific illustrations for that model, even across snapshots.
      const sizes = tier === 'large' ? ['large', 'mid'] : [tier];
      const variantsForRow = [exact, ...sizes.map(size => family && family + '-' + size)];
      const art = variantsForRow.find(key => key && unused.delete(key));
      if (art) {
        choices.set(name, art);
        continue;
      }
      if (!pools.has(family)) pools.set(family, (costumes[family] || []).filter(present));
      const pool = pools.get(family);
      if (!pool.length) {
        overflow.push(name);
        continue;
      }
      choices.set(name, takeCostume(pool, row));
    }
    // Exhaustion is explicit: only unbranded crew may repeat, never another
    // developer's unused costume. Reserve the narrator for unknown if present.
    const neutral = ['portrait-guide', ...crew].filter(present);
    const unknown = overflow.indexOf('unknown');
    if (unknown > 0) overflow.unshift(...overflow.splice(unknown, 1));
    for (const [i, name] of overflow.entries()) choices.set(name, neutral[i % neutral.length] || 'portrait-guide');
    return choices;
  }

  // All shapes are bundled with the report. An identifier only selects a
  // known icon, it is never interpolated into the SVG or used as a URL.
  const models = { gpt: 'openai', glm: 'zhipu', grok: 'xai', mimo: 'xiaomimimo', llama: 'meta' };
  const clients = {
    codex: 'codex', claude: 'claudecode', 'claude code': 'claudecode', dsh: 'deepseek',
    'antigravity-extension': 'antigravity', 'antigravity-cli': 'antigravity',
    micode: 'xiaomimimo', mimocode: 'xiaomimimo', zcode: 'zhipu',
    opencode: 'opencode', copilot: 'copilot', workbuddy: 'workbuddy',
    gemini: 'gemini', kimi: 'kimi', qwen: 'qwen',
  };
  const neutral = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5m-9 5v10M7.5 4.5l9 5"/></svg>';
  const icons = new Map();
  function mark(name, client = false, fallbackModel = '') {
    const id = String(name || '').toLowerCase();
    const actor = scene(client ? fallbackModel || '' : id).actor;
    const key = client && Object.hasOwn(clients, id) ? clients[id] : (models[actor] || actor);
    if (!icons.has(key)) {
      const source = window.LOGOS?.[key] || neutral;
      icons.set(key, source.replace(/<title>.*?<\/title>/g, '').replace('<svg ',
        '<svg aria-hidden="true" focusable="false" class="modelMark" data-icon="' + key + '" '));
    }
    return icons.get(key);
  }
  function decorate(node, name, client, fallbackModel) {
    node.insertAdjacentHTML('afterbegin', mark(name, client, fallbackModel));
    return node;
  }

  // Each sheet is a 3 × 2 grid. The third value locates the character's
  // hands as a percentage of the cell, so they line up with the ticket.
  const friends = {
    prolite: ['plan-friends', 0, 87, '#8ce8e8'], plus: ['plan-friends', 1, 78, '#ffb7d6'],
    pro: ['plan-friends', 2, 76, '#d8bcff'], promax: ['plan-friends', 3, 87, '#ffda83'],
    team: ['plan-friends', 4, 81, '#a1cbff'], gpt: ['plan-friends', 5, 76, '#9ae7ce'],
    claude: ['friends-0', 0, 86, '#ffc89d'], deepseek: ['friends-0', 1, 80, '#99dbff'],
    gemini: ['friends-0', 2, 76, '#e2baff'], glm: ['friends-0', 3, 86, '#cfcdfa'],
    kimi: ['friends-0', 4, 81, '#c4ccff'], qwen: ['friends-0', 5, 77, '#f6bded'],
    grok: ['friends-1', 0, 80, '#ffc283'], mimo: ['friends-1', 1, 77, '#ffd1b3'],
    minimax: ['friends-1', 2, 76, '#ffacae'], mistral: ['friends-1', 3, 80, '#ffb97e'],
    hunyuan: ['friends-1', 4, 78, '#86ede0'], doubao: ['friends-1', 5, 76, '#ffd894'],
    llama: ['friends-2', 0, 86, '#9cd7ff'], copilot: ['friends-2', 1, 80, '#c7b0ff'],
    opencode: ['friends-2', 2, 76, '#cef3a5'], conductor: ['friends-2', 3, 86, '#ffda94'],
    guide: ['friends-2', 4, 80, '#a3e2ff'], collector: ['friends-2', 5, 76, '#ffbfdc'],
  };
  const toolFriends = {
    codex: 'gpt', chatgpt: 'gpt', openai: 'gpt', claude: 'claude', 'claude code': 'claude',
    anthropic: 'claude', dsh: 'deepseek', 'antigravity-extension': 'gemini',
    'antigravity-cli': 'gemini', micode: 'mimo', mimocode: 'mimo', zcode: 'glm',
    copilot: 'copilot', 'github copilot': 'copilot', opencode: 'opencode',
  };
  function planFriend(client, name, model) {
    const id = client.toLowerCase();
    const tier = name.toLowerCase().replace(/[-_ ]/g, '');
    let actor = Object.hasOwn(toolFriends, id) ? toolFriends[id] : scene(id).actor;
    if (actor === 'guide') actor = scene(model || '').actor;
    if (actor === 'gpt' && ['prolite','plus','pro','promax','team'].includes(tier)) return tier;
    return actor;
  }
  // Store one image URL per sheet, including in self-contained HTML files.
  function installFriends(asset) {
    const css = document.createElement('style');
    const sheets = new Set(Object.values(friends).map(([sheet]) => sheet));
    css.textContent = [...sheets].map((sheet) =>
      `.travelFriend[data-sheet="${sheet}"]{background-image:url("${asset(sheet)}")}`).join('\n');
    document.head.append(css);
  }
  function friend(actor) {
    const [sheet, slot, grip, color] = Object.hasOwn(friends, actor) ? friends[actor] : friends.guide;
    const sticker = document.createElement('span');
    sticker.className = 'travelFriend';
    sticker.setAttribute('aria-hidden', 'true');
    sticker.dataset.sheet = sheet;
    sticker.style.backgroundPosition = (slot % 3) * 50 + '% ' + Math.floor(slot / 3) * 100 + '%';
    return { sticker, grip: grip / 100, color };
  }

  // The wide shot shows every first use. The close-up follows the same order,
  // moving from left to right through a small window of neighbouring models.
  function route(stage, entries, { select, date, amount, reelPortraits }) {
    const rail = document.createElement('div');
    rail.className = 'starRoute';
    rail.dir = 'ltr';
    const stops = entries.map((entry, i) => {
      const { model, text } = entry;
      const item = document.createElement('button');
      item.className = 'starStop';
      item.type = 'button';
      const info = document.createElement('span');
      const day = document.createElement('time');
      day.dateTime = model.first;
      day.textContent = date(model.first);
      const name = document.createElement('bdi');
      name.textContent = text;
      decorate(name, model.name);
      const stats = document.createElement('small');
      stats.textContent = amount(entry);
      info.append(day, name, stats);
      item.append(info);
      item.style.setProperty('--star-color', historyScene(model.name).accent);
      item.title = [text, model.first + ' — ' + model.last, stats.textContent].join('  ·  ');
      item.setAttribute('aria-label', item.title);
      item.onclick = () => select(i);
      rail.append(item);
      return item;
    });
    stage.append(rail);
    let anchors = [], overview = true, lamp = 0;
    const wave = (u) => overview
      ? .584 + .052 * Math.sin(u * 8 + .7)
      : .817 + .016 * Math.sin(u * 8 + .7);
    function layout(index, wide) {
      overview = wide;
      const width = stage.clientWidth;
      const last = stops.length - 1;
      const capacity = Math.min(last + 1, Math.max(3, Math.min(8, Math.floor(width / 234))));
      const start = wide ? 0 : Math.min(Math.max(0, index - Math.floor(capacity / 2)), last + 1 - capacity);
      const length = wide ? last + 1 : capacity;
      // Stagger labels in the overview. At high density retain every star
      // and allow focus/hover to reveal the labels between the landmarks.
      const count = Math.min(length, Math.max(3, Math.min(13, Math.floor(width / 140))));
      const landmarks = new Map();
      for (let i = 0; i < count; i++)
        landmarks.set(Math.round(i * (length - 1) / Math.max(1, count - 1)), i);
      anchors = [];
      const edge = Math.max(.088, Math.min(.138, 116 / width));
      const gap = Math.min((1 - edge * 2) / Math.max(1, length - 1), .25);
      const midpoint = start + (length - 1) / 2;
      const spacing = gap * width;
      const withLabels = wide ? Math.min(width * .166, 265) : Math.min(spacing * .96, 320);
      rail.style.setProperty('--star-width', withLabels + 'px');
      rail.style.setProperty('--hit', Math.min(36, Math.max(5, spacing)) + 'px');
      for (let i = 0; i <= last; i++) {
        const item = stops[i];
        item.hidden = i < start || i >= start + length;
        if (item.hidden) continue;
        const x = .5 + (i - midpoint) * gap;
        anchors.push(x);
        item.style.left = x * 100 + '%';
        item.style.top = wave(x) * 100 + '%';
        item.style.setProperty('--cue', (wide ? x * 1.52 : .18 + x * .22) + 's');
        item.classList.toggle('upper', wide && landmarks.get(i) % 2 === 0);
        item.classList.toggle('unlabelled', wide && !landmarks.has(i));
        item.classList.toggle('lit', i === index && !wide);
        if (i === index) lamp = x;
      }
    }
    const used = entries.map(entry => entry.model);
    const selected = reelPortraits ? new Map(reelPortraits) : portraits(used);
    const roles = lineup(used);
    return { layout, wave, roles, portraits: selected, lamps: () => anchors, target: () => overview ? 1.04 : lamp };
  }

  function create(stage, asset, reduced, route) {
    const sceneBox = document.createElement('div');
    sceneBox.className = 'reelWorld';
    sceneBox.setAttribute('aria-hidden', 'true');
    const sky = document.createElement('canvas');
    sceneBox.append(sky);
    stage.prepend(sceneBox);
    const ctx = sky.getContext('2d');
    let w, h, style, current, warm;
    const picture = (key, cls) => {
      const image = new Image();
      image.alt = '';
      image.className = cls;
      image.draggable = false;
      if (cls === 'reelActor') image.dataset.portrait = key;
      image.src = asset(key);
      return image;
    };
    const images = (s, name) => ({
      background: picture(s.backdrop, 'reelLand'),
      portrait: picture(route.portraits.get(name) || 'portrait-guide', 'reelActor'),
    });
    function resize() {
      const scale = Math.min(1.5, window.devicePixelRatio || 1);
      w = stage.clientWidth;
      h = stage.clientHeight;
      sky.width = Math.round(w * scale);
      sky.height = Math.round(h * scale);
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
    }
    function switchScene(name, next) {
      style = historyScene(name);
      const { actor, motif, seed, accent, shadow } = style;
      stage.style.setProperty('--reel-accent', accent);
      stage.style.setProperty('--reel-shadow', shadow);
      const frame = document.createElement('div');
      frame.className = 'reelFrame';
      frame.dataset.actor = actor;
      frame.dataset.stature = route.roles.get(name)?.stature || 'regular';
      frame.dataset.motif = motif;
      frame.style.setProperty('--angle', (seed % 35 - 17) + 'deg');
      frame.style.setProperty('--focus', (40 + seed % 50) + '%');
      const { background, portrait } = !name
        ? { background: picture('cover', 'reelLand') }
        : warm?.name === name ? warm : images(style, name);
      const orbit = document.createElement('div');
      orbit.className = 'reelOrbit';
      frame.append(background);
      if (name) frame.append(orbit, portrait);
      // Cap even very fast keyboard seeking at two sets of decoded stage elements.
      sceneBox.querySelector('.reelDepart')?.remove();
      if (current) {
        const old = current;
        old.classList.add('reelDepart');
        if (reduced) old.remove();
        else old.addEventListener('animationend', (e) => {
          if (e.target === old) old.remove();
        });
      }
      current = frame;
      sceneBox.insertBefore(frame, sky);
      warm = next ? { name: next, ...images(historyScene(next), next) } : null;
    }
    function star(x, y, r) {
      ctx.beginPath();
      ctx.moveTo(x - r, y);
      ctx.quadraticCurveTo(x, y, x, y - r * 1.5);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.quadraticCurveTo(x, y, x, y + r * 1.5);
      ctx.quadraticCurveTo(x, y, x - r, y);
      ctx.fill();
    }
    function shimmer(t) {
      const { seed, accent, motif } = style;
      ctx.fillStyle = ctx.strokeStyle = accent;
      for (let i = 1; i <= 94; i++) {
        const spin = i * 12.17 + seed % 67;
        const x = ((i * 173 + seed % 229) % 997 / 997) * w + Math.cos(spin + t * .6) * 13;
        const y = ((i * 137 % 503 / 503 + 1 - t * (.02 + i % 4 * .014)) % 1) * h;
        const r = i % 8 === 0 ? 3.8 : 0.6 + i % 5 * .22;
        ctx.globalAlpha = (.3 + .22 * Math.cos(spin + t * 2)) * (x < w * .48 ? .56 : 1);
        if (i % 5 === 0 && motif === 'tide') {
          ctx.beginPath();
          ctx.arc(x, y, 2 + i % 10, 0, 2 * Math.PI);
          ctx.stroke();
          star(x - 1, y - 2, 1.6);
        } else if (i % 5 === 0 && ['paper', 'petal', 'embers'].includes(motif)) {
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(spin + t * .65);
          if (motif === 'paper') ctx.fillRect(-5, -3, 10, 6 * Math.cos(spin + t));
          else {
            ctx.beginPath();
            ctx.ellipse(0, 0, 5, 1.8, 0, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        } else if (r > 3) {
          star(x, y, r);
          if (motif === 'twins') star(x + 7, y - 7, r * .65);
        } else ctx.fillRect(x, y, r, r);
      }
    }
    // A comet draws the date arc from left to right in every writing direction.
    // Its travel time is an entrance cue, independent of the playback position.
    function draw(seconds) {
      if (!w || !h || !style) return;
      const t = reduced ? 2 : seconds;
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter';
      shimmer(t);
      const target = route.target();
      const course = 1 - (1 - Math.min(1, t / (target > 1 ? 1.85 : .98))) ** 2;
      const front = target > 1 ? target * course : 1;
      const wave = (u) => h * route.wave(u);
      const gradient = ctx.createLinearGradient(0, 0, w, 0);
      gradient.addColorStop(0, '#ffe3b600');
      gradient.addColorStop(.16, '#ffe5b2');
      gradient.addColorStop(.48, style.accent);
      gradient.addColorStop(.82, style.accent + '6b');
      gradient.addColorStop(1, '#ffffff00');
      ctx.strokeStyle = gradient;
      ctx.lineWidth = 1.25;
      for (let j = 0; j < 4; j++) {
        ctx.beginPath();
        ctx.globalAlpha = j ? .23 : .9;
        for (let i = 0; i <= 180; i++) {
          const u = front * i / 180;
          ctx.lineTo(u * w, wave(u) + j * h * .012 * Math.sin(u * 12 - t * 1.2 + j));
        }
        ctx.stroke();
      }
      for (let i = 0; i < 88; i++) {
        const u = i * .0116 + .005;
        if (u > front) break;
        const x = w * u, y = wave(u);
        ctx.fillStyle = '#fff2be';
        ctx.globalAlpha = .36 + .3 * Math.sin(i * 983 + t * 1.8);
        star(x, y + Math.cos(i * 11.3 + t) * (i % 21), 1 + i % 4 * .42);
      }
      ctx.fillStyle = '#ffe0a8';
      for (const u of route.lamps()) {
        if (u > front) break;
        ctx.globalAlpha = .96;
        star(w * u, wave(u), u === target ? 10 : 4);
      }
      const lead = target * course;
      if (lead < 1) {
        const x = w * lead, y = wave(lead);
        ctx.globalAlpha = 1;
        const flare = ctx.createRadialGradient(x, y, 0, x, y, 58);
        flare.addColorStop(0, '#ffda8c');
        flare.addColorStop(.15, '#ff9e47af');
        flare.addColorStop(1, '#fe9c4700');
        ctx.fillStyle = flare;
        ctx.fillRect(x - 58, y - 58, 116, 116);
        ctx.fillStyle = 'white';
        star(x, y, 13);
      }
      ctx.globalAlpha = 1;
      ctx.lineWidth = 1;
      ctx.globalCompositeOperation = 'source-over';
    }
    return { resize, switchScene, draw };
  }
  return { create, scene, portraits, identity, lineup, classicKeys, publishedVariants, siteAsset,
    route, mark, decorate, planFriend, friend, installFriends };
})();
if (typeof window !== 'undefined') window.ModelReel = ModelReel;
