// UI dictionaries ship with the HTML. No report content is sent to a translation service.
(() => {
  'use strict';
  const names = {
    "zh-CN": "简体中文",
    "zh-TW": "繁體中文",
    "en": "English",
    "es": "Español",
    "hi": "हिन्दी",
    "ar": "العربية",
    "fr": "Français",
    "bn": "বাংলা",
    "pt": "Português",
    "ru": "Русский",
    "id": "Bahasa Indonesia",
    "ur": "اردو",
    "de": "Deutsch",
    "ja": "日本語",
    "pa": "ਪੰਜਾਬੀ",
    "mr": "मराठी",
    "te": "తెలుగు",
    "tr": "Türkçe",
    "ta": "தமிழ்",
    "vi": "Tiếng Việt",
    "ko": "한국어",
    "it": "Italiano",
    "fa": "فارسی",
    "sw": "Kiswahili",
    "gu": "ગુજરાતી",
    "th": "ไทย",
    "pl": "Polski",
    "uk": "Українська",
    "ms": "Bahasa Melayu",
    "fil": "Filipino",
    "nl": "Nederlands",
    "he": "עברית",
    "ha": "Hausa",
    "kn": "ಕನ್ನಡ",
    "ml": "മലയാളം",
    "am": "አማርኛ",
    "ro": "Română",
    "my": "မြန်မာ",
    "ne": "नेपाली"
  };
  const key = 'modelcost.year.language';
  const normalize = (raw) => {
    const tag = String(raw || '').trim().replaceAll('_', '-').toLowerCase();
    if (/^zh(?:-|$)/.test(tag)) return /-(?:tw|hk|mo|hant)\b/.test(tag) ? 'zh-TW' : 'zh-CN';
    const base = tag.split('-')[0];
    const alias = { iw: 'he', in: 'id', tl: 'fil' };
    const code = Object.hasOwn(alias, base) ? alias[base] : base;
    return Object.hasOwn(names, code) ? code : null;
  };
  let saved;
  try { saved = localStorage.getItem(key); } catch {}
  const query = new URLSearchParams(location.search);
  const code = normalize(query.get('lang')) || normalize(saved)
    || (navigator.languages || []).map(normalize).find(Boolean) || normalize(navigator.language) || 'en';
  const lang = code.startsWith('zh-') ? 'zh' : code === 'ja' ? 'ja' : 'en';
  const { strings, variants, traditional } = window.YearTranslations;
  const values = variants[code];
  const words = new Map(values ? strings.map((k,i) => [k, values[i]]) : []);
  // Phrases come exclusively from templates, with markup and values kept outside the dictionary.
  // Interpret numbered slots in the translation once, before inserting caller-escaped values.
  const msg = (parts, ...args) => {
    const input = typeof parts === 'string' ? parts : parts.reduce((text, part, i) =>
      text + (i ? '{' + (i-1) + '}' : '') + part, '');
    if (!values) return typeof parts === 'string' ? parts : parts.reduce((text, part, i) =>
      text + (i ? String(args[i-1]) : '') + part, '');
    const output = input.split(/(<\/?[A-Za-z][^<>]*>)/g).map((s,i) => {
      if (i % 2 || !s.trim()) return s;
      const t = words.get(s.trim());
      return t ? s.replace(s.trim(), () => t) : s;
    }).join('');
    if (typeof parts === 'string') return output;
    return output.replace(/\{(\d+)\}/g, (slot,i) => +i < args.length ? String(args[i]) : slot);
  };
  const han = (text) => typeof text === 'string' && code === 'zh-TW'
    ? text.replace(/[\u3400-\u9fff]/gu, ch => traditional[ch] || ch) : text;
  const pick = (zh, en, ja) => {
    if (lang === 'zh') return han(zh);
    if (lang === 'ja') return ja;
    if (en === 'en-US') return code === 'en' ? 'en-US' : code;
    return typeof en === 'string' && (words.has(en.trim()) || en.includes('<')) ? msg(en) : en;
  };
  const el = id => document.getElementById(id);
  const doc = document.documentElement;
  doc.lang = code;
  doc.dir = ['ar', 'he', 'fa', 'ur'].includes(code) ? 'rtl' : 'ltr';
  doc.dataset.typography = lang === 'en' ? 'wide' : 'cjk';
  doc.style.setProperty('--hidden-label', JSON.stringify(' · ' + pick('不公开', 'Hidden', '非公開')));
  const menu = el('language');
  for (const [id, name] of Object.entries(names)) {
    const item = new Option(name, id, false, id === code);
    item.lang = id;
    item.dir = 'auto';
    menu.add(item);
  }
  const aria = (id, label) => el(id).setAttribute('aria-label', label);
  aria('language', pick('语言', 'Language', '言語'));
  aria('brand', pick('返回封面', 'Back to cover', '表紙に戻る'));
  if (el('help')) {
    aria('help', pick('生成方法和统计说明', 'How to create your report', '作成方法と集計について'));
    aria('pages', pick('年度回顾', 'Your year in review', '年間の振り返り'));
    aria('route', pick('章节', 'Chapters', '章'));
    aria('close', pick('关闭窗口', 'Close dialog', '閉じる'));
    el('soundless').title = pick('切换动效', 'Toggle animations', 'アニメーションの切り替え');
    el('ranking').lastChild.textContent = pick('年度榜单', 'Leaderboard', 'ランキング');
    el('cast').textContent = '✦　' + pick('AI 伙伴', 'AI companions', 'AI パートナー');
  }
  menu.onchange = () => {
    if (!Object.hasOwn(names, menu.value)) return;
    try { localStorage.setItem(key, menu.value); } catch {}
    const next = new URL(location.href);
    next.searchParams.set('lang', menu.value);
    if (window.YearLocale.chapter != null && !next.hash) {
      // Only a chapter number and the sample flag. No identifiers, usage or dates enter the URL.
      next.hash = (window.YearLocale.sample ? 'sample-' : 'chapter-') + window.YearLocale.chapter;
    }
    location.replace(next.href);
  };
  // Several languages naturally put “with AI” before the year.
  const covers = {
    'zh-CN': '和 <em>AI</em> 走过的<br>那些日夜',
    'zh-TW': '和 <em>AI</em> 走過的<br>那些日夜',
    ja: '<em>AI</em> と<br>過ごした日々',
    es: 'Mi año<br>con <em>IA</em>',
    fr: 'Mon année<br>avec l’<em>IA</em>',
    it: 'Il mio anno<br>con l’<em>IA</em>',
    pt: 'Meu ano<br>com <em>IA</em>',
    ro: 'Anul meu<br>cu <em>IA</em>',
    ko: '<em>AI</em>와 함께한<br>나의 한 해',
    hi: '<em>AI</em> के साथ<br>मेरा साल',
    bn: '<em>AI</em> নিয়ে<br>আমার বছর',
    ur: '<em>AI</em> کے ساتھ<br>میرا سال',
    pa: '<em>AI</em> ਨਾਲ<br>ਮੇਰਾ ਸਾਲ',
    mr: '<em>AI</em> सोबत<br>माझं वर्ष',
    te: '<em>AI</em>తో<br>నా ఏడాది',
    tr: '<em>AI</em> ile<br>bir yılım',
    ta: '<em>AI</em> உடன்<br>என் ஆண்டு',
    gu: '<em>AI</em> સાથે<br>મારું વર્ષ',
    kn: '<em>AI</em> ಜೊತೆ<br>ನನ್ನ ವರ್ಷ',
    ml: '<em>AI</em>ക്കൊപ്പം<br>എന്റെ വർഷം',
    am: 'ከ<em>AI</em> ጋር<br>ያሳለፍኩት ዓመት',
    my: '<em>AI</em> နဲ့အတူ<br>ဖြတ်သန်းခဲ့တဲ့နှစ်',
    ne: '<em>AI</em> सँग<br>मेरो वर्ष',
  };
  const cover = covers[code] || msg('My year<br>with <em>AI</em>');
  window.YearLocale = { lang, code, msg, pick, han, cover, label: han };
})();
