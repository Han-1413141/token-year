// Motion is drawn on a transparent layer. The landscape and portraits keep their original geometry.
window.railScene = (lookup, button) => {
  const L = window.YearLocale?.pick ?? ((zh) => zh);
  const canvas = document.querySelector('#sky'),
    ctx = canvas.getContext('2d');
  const land = document.querySelector('#land'),
    reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = reduce.matches,
    w = 0,
    h = 0,
    scene = '',
    epoch = 0,
    frame = 0,
    seed = 0,
    particles = [],
    constellation = null,
    previous = 0,
    phase = 0;
  const patterns = {
    cover: [0.98, 0.46, 0.59, 0.51, 0.5, 0.62, 0.69, 0.72],
    openai: [0.98, 0.09, 0.79, 0.42, 0.69, 0.03, 0.63, 0.42],
    deepseek: [0.94, 0.84, 0.67, 0.92, 0.32, 0.54, 0.74, 0.18],
    kimi: [0.99, 0.28, 0.42, 0.85, 0.37, 0.12, 0.9, 0.23],
    letter: [0.55, 0.99, 0.33, 0.69, 0.77, 0.49, 0.93, 0.12],
    google: [0.97, 0.2, 0.74, -0.1, 0.6, 0.51, 0.45, 0.27],
    dawn: [0.95, 0.66, 0.28, 0.62, 0.31, 0.26, 0.86, 0.08],
  };
  const hue = {
    openai: '#9ef7d2',
    anthropic: '#ffab76',
    deepseek: '#94d8ff',
    google: '#bac6ff',
    glm: '#76edff',
    kimi: '#dcc2ff',
    qwen: '#ffc4dd',
    letter: '#ffd68d',
    dawn: '#ffecc6',
  };
  function resize() {
    const dpr = Math.min(2, devicePixelRatio);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (paused) draw(0);
  }
  function star(x, y, r, alpha, color) {
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    ctx.fillStyle = color;
    ctx.beginPath();
    if (r <= 1.6) ctx.arc(x, y, r, 0, Math.PI * 2);
    else {
      ctx.moveTo(x - r, y);
      ctx.quadraticCurveTo(x, y, x, y - 1.4 * r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.quadraticCurveTo(x, y, x, y + 1.4 * r);
      ctx.quadraticCurveTo(x, y, x - r, y);
    }
    ctx.fill();
  }
  function glow(x, y, r, color, strength) {
    const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, color);
    grad.addColorStop(1, color + '00');
    ctx.globalAlpha = strength;
    ctx.fillStyle = grad;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  // A model name always draws the same constellation, even as its rank changes.
  function modelStars(name, random) {
    const palette = ['#82e7ff', '#a2ffde', '#ffd185', '#ffb9df', '#c3b3ff', '#ffeeb9'];
    const color = palette[Math.floor(random() * palette.length)];
    const size = 5 + Math.floor(random() * 4);
    const [x, y, width, height] = {
      deepseek: [0.45, 0.53, 0.2, 0.18],
      kimi: [0.47, 0.3, 0.21, 0.21],
      openai: [0.46, 0.14, 0.22, 0.22],
      cover: [0.45, 0.16, 0.21, 0.19],
    }[name] || [0.49, 0.18, 0.23, 0.23];
    const points = Array.from({ length: size }, (_, i) => [
      x + (width * (i + random() * 0.36)) / size,
      y + height * random(),
      2.9 + random() * 3.4,
    ]);
    return { color, points };
  }
  function drawConstellation(t) {
    const { color, points } = constellation;
    const scale = Math.min(w / 1366, h / 768);
    ctx.save();
    ctx.beginPath();
    for (const [x, y] of points) ctx.lineTo(x * w, y * h);
    ctx.globalAlpha = 0.56;
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.15 * scale;
    ctx.stroke();
    for (const [i, [x, y, r]] of points.entries()) {
      const pulse = 0.72 + 0.27 * Math.cos(t * 1.95 - i * 0.95);
      glow(w * x, h * y, 4.7 * r * scale, color, pulse * 0.55);
      star(w * x, h * y, r * scale, pulse, '#fffbe9');
    }
    ctx.restore();
  }
  // Project the points in illustration space using the same crop as CSS object-fit.
  function draw(t) {
    ctx.clearRect(0, 0, w, h);
    const cw = Math.max(w, (h * 1672) / 941),
      ch = (cw * 941) / 1672;
    const dx = (w - cw) * 0.72,
      dy = (h - ch) * 0.5;
    const c = hue[scene] || '#ffdb89',
      route = patterns[scene] || patterns.kimi;
    ctx.globalCompositeOperation = 'lighter';
    if (constellation) drawConstellation(t);
    for (const [x, y, r, s] of particles) {
      const yy = (((y + 1 - t * (0.003 + 0.004 * s)) % 1) + 1) % 1;
      star(
        w * x + Math.sin(t * 0.6 + s * 60) * 6,
        yy * h,
        r,
        0.45 + 0.42 * Math.sin(t * (s + 1) + x * 55),
        s < 0.5 ? c : '#fff9e9',
      );
    }
    for (let i = 0; i < 65; i++) {
      const p = (t / (scene === 'cover' ? 5.8 : 8) + 0.16 - i * 0.0023) % 1;
      const q = 1 - p;
      const at = (k) =>
        q * q * q * route[k] +
        3 * q * q * p * route[k + 2] +
        3 * q * p * p * route[k + 4] +
        p * p * p * route[k + 6];
      const x = dx + cw * at(0),
        y = dy + ch * at(1);
      const a = (1 - i / 65) * Math.sin(p * Math.PI);
      star(x, y + Math.sin(i * 3.2) * i * 0.085, i === 0 ? 5 : 1.7 - i * 0.023, a, c);
      if (i === 0) glow(x, y, 19, c, a * 0.52);
    }
    if (scene === 'cover') {
      glow(dx + 0.717 * cw, dy + 0.489 * ch, 26, '#ffdc85', 0.4 + 0.12 * Math.cos(t * 3));
      for (let i = 0; i < 16; i++) {
        const vx = 0.738 + i * 0.01;
        glow(
          dx + cw * vx,
          dy + ch * (0.512 - i * 0.0017),
          10,
          '#ffac43',
          0.1 + 0.14 * Math.max(0, Math.cos(i * 0.7 + t * 2)),
        );
      }
      glow(dx + 0.765 * cw, dy + 0.23 * ch, cw * 0.14, '#ffb33d', 0.11 + 0.04 * Math.cos(t));
    }
    if (scene === 'google' || scene === 'openai')
      glow(dx + 0.7 * cw, dy + 0.2 * ch, cw * 0.25, c, 0.06 + 0.05 * Math.cos(t * 0.8));
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }
  function tick(now) {
    if (document.body.matches('.watchingHistory, .readingBoard')) return;
    if (now - previous > 32) {
      phase += Math.min(80, now - previous) / 1000;
      draw(phase);
      previous = now;
    }
    if (!paused && !document.hidden) frame = requestAnimationFrame(tick);
  }
  function refresh() {
    document.body.classList.toggle('quiet', paused);
    button.setAttribute(
      'aria-label',
      paused
        ? L('开启动效', 'Play animations', 'アニメーションを再生')
        : L('暂停动效', 'Pause animations', 'アニメーションを一時停止'),
    );
    button.title = button.getAttribute('aria-label');
    button.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${paused ? '<path d="M7 5l12 7-12 7z"/>' : '<path d="M7 5v14M17 5v14" stroke-width="3"/>'}</svg>`;
    cancelAnimationFrame(frame);
    if (!paused && !document.hidden) frame = requestAnimationFrame(tick);
    else draw(phase);
  }
  button.onclick = () => {
    paused = !paused;
    refresh();
  };
  reduce.onchange = () => {
    paused = reduce.matches;
    refresh();
  };
  document.addEventListener('visibilitychange', refresh);
  new ResizeObserver(resize).observe(canvas);
  resize();
  refresh();
  function show(name, variant = '') {
    const seq = ++epoch;
    seed = 7;
    for (const c of name + variant) seed = (Math.imul(seed, 31) + c.codePointAt(0)) >>> 0;
    const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
    const nextStars = variant ? modelStars(name, random) : null;
    particles = Array.from({ length: 95 }, (_, i) => [
      random(),
      random(),
      i % 14 === 0 ? random() * 3 + 2 : random() * 1.2 + 0.25,
      random(),
    ]);
    phase = 0;
    const el = new Image();
    el.onload = () => {
      if (seq !== epoch) return;
      scene = name;
      constellation = nextStars;
      const old = land.lastElementChild;
      land.appendChild(el);
      const duration = paused ? 0 : 700;
      if (old) {
        el.animate([{ opacity: 0 }, { opacity: 1 }], { duration, easing: 'ease-out' });
        setTimeout(() => old.remove(), duration);
      }
      draw(0);
    };
    el.alt = '';
    el.src = lookup(name);
  }
  return { show, paused: () => paused, resume: refresh };
};
