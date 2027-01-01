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
  function scene(name) {
    const id = name.toLowerCase().split('/').at(-1);
    const [, actor, backdrop, accent, shadow, motif] = cast.find(([test]) => test.test(id)) || narrator;
    // Version-specific framing and sky colour are independent of the portrait.
    let seed = 5381;
    for (const ch of name) seed = (Math.imul(seed, 33) ^ ch.codePointAt(0)) >>> 0;
    return { actor, backdrop, accent, shadow, motif, seed };
  }

  // Keep the classic portrait for the most-used version in each family.
  // Siblings take distinct costumes before borrowing a neutral crew portrait.
  // Public and private films share only the original, project-owned extras.
  const set = (sheet, first, count) =>
    Array.from({ length: count }, (_, n) => 'cast-' + sheet + '-' + (first + n));
  const costumes = {
    gpt: [...set('astra', 0, 6), ...set('sol', 0, 6), ...set('forge', 0, 3),
      ...set('frost', 0, 6), ...set('spring', 0, 6)],
    gemini: [...set('sky', 0, 6), ...set('star', 0, 4)],
    deepseek: [...set('sea', 0, 6), ...set('ink', 4, 2)],
    hunyuan: set('forge', 3, 3),
    claude: [...set('book', 0, 4), ...set('ink', 0, 4)],
    glm: [...set('book', 4, 2), ...set('star', 4, 2)],
    kimi: [...set('moon', 0, 2), ...set('jade', 5, 1)],
    qwen: set('jade', 0, 5), grok: set('amber', 0, 2),
    minimax: set('amber', 2, 3), mistral: set('amber', 5, 1), mimo: set('mint', 0, 2),
  };
  const crew = [...set('moon', 2, 4), ...set('train', 0, 6), ...set('mint', 2, 4)];

  function portraits(models) {
    const parts = new Map();
    const choices = new Map();
    const overflow = [];
    // A stable tie-break keeps the same characters in both documents even
    // when prices or the report language change their display order.
    const sorted = [...models].sort((a, b) => b.total - a.total ||
      (a.name === b.name ? 0 : a.name < b.name ? -1 : 1));
    for (const { name } of sorted) {
      const { actor } = scene(name);
      if (!parts.has(actor)) parts.set(actor, []);
      parts.get(actor).push(name);
    }
    for (const [actor, names] of parts) {
      if (actor === 'guide' && names.includes('unknown')) {
        names.splice(names.indexOf('unknown'), 1);
        names.unshift('unknown');
      }
      choices.set(names[0], 'portrait-' + actor);
      const variants = [...(costumes[actor] || [])];
      for (const name of names.slice(1)) {
        const preferred = actor === 'gpt' &&
          (/sol|pro/i.test(name) ? 'sol' : /codex|oss/i.test(name) ? 'forge' : 'astra');
        const index = preferred ? variants.findIndex(x => x.startsWith('cast-' + preferred + '-')) : 0;
        if (variants.length) choices.set(name, variants.splice(Math.max(index, 0), 1)[0]);
        else overflow.push(name);
      }
    }
    // Aliases and routers do not imply a provider identity. Crew members
    // intentionally carry no provider-specific icon.
    // Only after exhausting the crew, use spare original artwork. Never
    // substitute another provider's classic portrait or brand mark.
    const assigned = new Set(choices.values());
    const spare = [...crew, ...Object.values(costumes).flat().filter(key => !assigned.has(key))];
    for (const [i, name] of overflow.entries()) choices.set(name, spare[i % spare.length]);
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
  function route(stage, entries, { select, date, amount }) {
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
      item.style.setProperty('--star-color', scene(model.name).accent);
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
    return { layout, wave, portraits: portraits(entries.map(entry => entry.model)), lamps: () => anchors, target: () => overview ? 1.04 : lamp };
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
      image.src = asset(key);
      return image;
    };
    const images = (s, name) => ({
      background: picture(s.backdrop, 'reelLand'),
      portrait: picture(route.portraits.get(name) || 'portrait-' + s.actor, 'reelActor'),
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
      style = scene(name);
      const { actor, motif, seed, accent, shadow } = style;
      stage.style.setProperty('--reel-accent', accent);
      stage.style.setProperty('--reel-shadow', shadow);
      const frame = document.createElement('div');
      frame.className = 'reelFrame';
      frame.dataset.actor = actor;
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
      warm = next ? { name: next, ...images(scene(next), next) } : null;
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
  return { create, scene, portraits, route, mark, decorate, planFriend, friend, installFriends };
})();
if (typeof window !== 'undefined') window.ModelReel = ModelReel;
