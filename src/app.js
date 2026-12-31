/* ==========================================================================
   词隙 CIXI — 四六级速刷 · application
   Vanilla JS, zero dependencies. Data is embedded (gzip + base64) at build.
   ========================================================================== */
(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     0. Tiny helpers
     ------------------------------------------------------------------------ */
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.prototype.slice.call((root || document).querySelectorAll(sel));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = (n) => Number(n || 0).toLocaleString('en-US');
  const pad2 = (n) => (n < 10 ? '0' + n : '' + n);
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const shuffle = (arr) => { for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = arr[i]; arr[i] = arr[j]; arr[j] = t; } return arr; };
  const todayKey = (d) => { d = d || new Date(); return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); };
  const mmss = (ms) => { const s = Math.max(0, Math.round(ms / 1000)); return Math.floor(s / 60) + ':' + pad2(s % 60); };
  const fmtTime = (ms) => { const m = Math.floor(ms / 60000); const s = Math.floor((ms % 60000) / 1000); return (m ? m + ' 分 ' : '') + s + ' 秒'; };
  const fmtDate = (ts) => { const d = new Date(ts); return (d.getMonth() + 1) + '月' + d.getDate() + '日 ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes()); };
  const clone = (o) => JSON.parse(JSON.stringify(o));

  /* ------------------------------------------------------------------------
     1. Icons
     ------------------------------------------------------------------------ */
  const ICON = {
    bolt: '<path d="M13 2 5 13.5h5.5L10 22l8.5-12H13l0-8Z"/>',
    book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z"/>',
    bookmark: '<path d="M19 21l-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>',
    chart: '<path d="M3 20h18"/><path d="M7 20V11"/><path d="M12 20V4"/><path d="M17 20v-6"/>',
    sliders: '<path d="M4 6h9"/><path d="M19 6h1"/><circle cx="16" cy="6" r="2.6"/><path d="M4 12h3"/><path d="M13 12h7"/><circle cx="10" cy="12" r="2.6"/><path d="M4 18h11"/><path d="M21 18h-1"/><circle cx="18" cy="18" r="2.6"/>',
    speaker: '<path d="M11 5 6.5 8.5H3v7h3.5L11 19V5Z"/><path d="M15.2 8.6a4.8 4.8 0 0 1 0 6.8"/><path d="M18 6a8.6 8.6 0 0 1 0 12"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.2-3.2"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
    left: '<path d="M19 12H5"/><path d="m11 18-6-6 6-6"/>',
    right: '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>',
    chev: '<path d="m9 6 6 6-6 6"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><path d="M12 7.6v.4"/>',
    download: '<path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M4 19h16"/>',
    upload: '<path d="M12 16V4"/><path d="m7 9 5-5 5 5"/><path d="M4 20h16"/>',
    trash: '<path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="m6 7 1 13h10l1-13"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5Z"/>',
    monitor: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
    keyboard: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"/>',
    flame: '<path d="M12 22c4 0 6.5-2.6 6.5-6.2 0-2.5-1.4-4.3-2.8-6C14.4 8.3 13.6 6.6 13.5 4c-2 .8-3.3 2.4-3.8 4.4-.5-.3-1-.9-1.3-1.6C6.8 8.3 5.5 10.5 5.5 13c0 4.8 2.9 9 6.5 9Z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/>',
    layers: '<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 13 9 5 9-5"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    shuffle: '<path d="M3 7h3.5c4.5 0 6.5 10 11 10H21"/><path d="m18 14 3 3-3 3"/><path d="M3 17h3.5c1.3 0 2.4-.9 3.4-2.2M14.1 9.2C15.1 7.9 16.2 7 17.5 7H21"/><path d="m18 4 3 3-3 3"/>',
    spark: '<path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z"/><path d="M19 16v4M17 18h4"/>',
    repeat: '<path d="m17 2 4 4-4 4"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/>',
    file: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9l-6-6Z"/><path d="M14 3v6h6"/>',
    play: '<path d="M7 4.5v15l12-7.5-12-7.5Z"/>',
    rotate: '<path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 3v5h5"/>',
    quote: '<path d="M9.5 7C6.5 8 5 10.2 5 13v4h5v-5H7.6c.2-1.6 1-2.6 2.6-3L9.5 7Zm9 0C15.5 8 14 10.2 14 13v4h5v-5h-2.4c.2-1.6 1-2.6 2.6-3L18.5 7Z"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13"/><path d="M3.5 6h.01M3.5 12h.01M3.5 18h.01"/>',
    eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>'
  };
  function icon(name, cls) {
    return '<svg class="icon' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICON[name] || '') + '</svg>';
  }

  /* ------------------------------------------------------------------------
     2. Data (filled during boot)
     ------------------------------------------------------------------------ */
  let DATA = null;
  let W = null;         // words
  let META = null;
  const LEVELS = ['cet4', 'cet6'];
  const DECK = {};      // level -> {tiers:[[ids]], all:[ids], tierOf:Map, set:Set}
  const STATUS_TEXT = ['未学', '不认识', '模糊', '已掌握'];
  const MODE_NAME = { flash: '翻卡速刷', quiz: '辨义四选一' };
  const SCOPE_NAME = { smart: '查缺补漏', all: '全部词汇', weak: '待攻克', fresh: '从未刷过', new6: '六级新增', custom: '错题专练', list: '指定词表' };
  const ORDER_NAME = { freq: '词频优先', alpha: '字母顺序', shuffle: '随机乱序', list: '错词顺序' };

  function buildDeckIndex() {
    LEVELS.forEach((lv) => {
      const tiers = DATA.decks[lv];
      const all = [];
      const tierOf = new Map();
      tiers.forEach((arr, ti) => arr.forEach((id) => { all.push(id); tierOf.set(id, ti); }));
      DECK[lv] = { tiers: tiers, all: all, tierOf: tierOf, set: new Set(all) };
    });
  }
  const isNew6 = (id) => !DECK.cet4.set.has(id);
  const levelLabel = (lv) => META.levels[lv].name;

  /* ------------------------------------------------------------------------
     3. Store
     ------------------------------------------------------------------------ */
  const STORE_KEY = 'cixi.v1';
  const defaultProgress = () => ({ p: {}, daily: {}, sessions: [], totals: { r: 0, f: 0, w: 0 } });
  const defaultHome = () => ({ mode: 'flash', scope: 'smart', tier: 'all', count: 50, order: 'freq' });
  const defaultLib = () => ({ q: '', tier: 'all', status: 'all', letter: '', sort: 'alpha', limit: 80 });
  const defaultSettings = () => ({ theme: 'auto', accent: 'uk', autoSpeak: true, loop: true, sound: true });
  function defaultStore() {
    return { v: 1, level: 'cet4', settings: defaultSettings(), onboarded: false, home: defaultHome(), progress: { cet4: defaultProgress(), cet6: defaultProgress() } };
  }
  let S = defaultStore();
  let storageOK = true;
  let _cc = { cet4: null, cet6: null };
  const ui = {
    view: 'home', modal: null, detailId: null, drill: null,
    lib: defaultLib(), nbFilter: 'all', nbLimit: 100,
    libTier: null
  };
  let D = null; // active drill

  function loadStore() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (!raw) return;
      const obj = JSON.parse(raw);
      if (!obj || typeof obj !== 'object') return;
      const base = defaultStore();
      S = {
        v: 1,
        level: LEVELS.indexOf(obj.level) >= 0 ? obj.level : 'cet4',
        settings: Object.assign(base.settings, obj.settings || {}),
        onboarded: !!obj.onboarded,
        home: Object.assign(base.home, obj.home || {}),
        progress: {}
      };
      LEVELS.forEach((lv) => {
        const src = (obj.progress && obj.progress[lv]) || {};
        const P = defaultProgress();
        if (src.p && typeof src.p === 'object') P.p = src.p;
        if (src.daily && typeof src.daily === 'object') P.daily = src.daily;
        if (Array.isArray(src.sessions)) P.sessions = src.sessions.slice(0, 40);
        if (src.totals) P.totals = { r: +src.totals.r || 0, f: +src.totals.f || 0, w: +src.totals.w || 0 };
        S.progress[lv] = P;
      });
      if (['all', '0', '1', '2', 0, 1, 2].indexOf(S.home.tier) < 0) S.home.tier = 'all';
      if (S.home.count !== 'all' && [30, 50, 100].indexOf(Number(S.home.count)) < 0) S.home.count = 50;
    } catch (e) { storageOK = false; S = defaultStore(); }
  }
  let _saveWarned = false;
  function save() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(S)); }
    catch (e) {
      if (!_saveWarned) { _saveWarned = true; toast('浏览器无法保存进度（可能处于无痕模式），请及时导出备份', 'err'); }
    }
  }

  /* ------------------------------------------------------------------------
     4. Progress helpers
     ------------------------------------------------------------------------ */
  const P = (lv) => S.progress[lv || S.level];
  function statusOf(id, lv) { const e = S.progress[lv || S.level].p[id]; return e ? e.s : 0; }
  function invalidate(lv) { if (lv) _cc[lv] = null; else _cc = { cet4: null, cet6: null }; }

  function counts(lv) {
    lv = lv || S.level;
    if (_cc[lv]) return _cc[lv];
    const deck = DECK[lv], prog = S.progress[lv].p;
    const tiers = deck.tiers.map((arr) => {
      let known = 0, fuzzy = 0, unknown = 0;
      for (let i = 0; i < arr.length; i++) {
        const e = prog[arr[i]]; if (!e) continue;
        if (e.s === 3) known++; else if (e.s === 2) fuzzy++; else if (e.s === 1) unknown++;
      }
      return { total: arr.length, known: known, fuzzy: fuzzy, unknown: unknown, unseen: arr.length - known - fuzzy - unknown };
    });
    const sum = (k) => tiers.reduce((a, t) => a + t[k], 0);
    const total = deck.all.length, known = sum('known'), fuzzy = sum('fuzzy'), unknown = sum('unknown');
    const res = {
      total: total, known: known, fuzzy: fuzzy, unknown: unknown, weak: fuzzy + unknown,
      unseen: total - known - fuzzy - unknown, tiers: tiers, pct: total ? Math.round(known / total * 100) : 0
    };
    _cc[lv] = res;
    return res;
  }
  function tierCounts(lv) {
    // counts for the currently selected library tier (or whole deck)
    const c = counts(lv);
    if (ui.libTier === null || ui.libTier === 'all') return { all: c.total, known: c.known, fuzzy: c.fuzzy, unknown: c.unknown, unseen: c.unseen, weak: c.weak };
    const t = c.tiers[Number(ui.libTier)];
    return { all: t.total, known: t.known, fuzzy: t.fuzzy, unknown: t.unknown, unseen: t.unseen, weak: t.fuzzy + t.unknown };
  }
  function calcStreak(daily) {
    let streak = 0; const d = new Date(); d.setHours(0, 0, 0, 0);
    if (!daily[todayKey(d)]) d.setDate(d.getDate() - 1);
    while (daily[todayKey(d)]) { streak++; d.setDate(d.getDate() - 1); }
    return streak;
  }
  function todayCount() { return P().daily[todayKey()] || 0; }

  function record(id, s, lv) {
    const prog = S.progress[lv];
    let e = prog.p[id];
    if (!e) e = prog.p[id] = { s: 0, n: 0, r: 0, f: 0, w: 0, t: 0 };
    e.s = s; e.n++; e.t = Date.now();
    if (s === 3) { e.r++; prog.totals.r++; } else if (s === 2) { e.f++; prog.totals.f++; } else { e.w++; prog.totals.w++; }
    const k = todayKey();
    prog.daily[k] = (prog.daily[k] || 0) + 1;
    invalidate(lv);
    save();
  }

  function setStatus(id, s) {
    const lv = S.level, prog = S.progress[lv];
    if (s === 0) { delete prog.p[id]; }
    else if (prog.p[id]) { prog.p[id].s = s; prog.p[id].t = Date.now(); }
    else { prog.p[id] = { s: s, n: 0, r: 0, f: 0, w: 0, t: Date.now() }; }
    invalidate(lv); save();
  }

  function selectIds(lv, tier, scope) {
    const deck = DECK[lv];
    const pool = (tier === 'all' || tier === undefined || tier === null) ? deck.all : deck.tiers[Number(tier)];
    const prog = S.progress[lv].p;
    const out = [];
    for (let i = 0; i < pool.length; i++) {
      const id = pool[i], e = prog[id], s = e ? e.s : 0;
      let ok = true;
      if (scope === 'smart') ok = s !== 3;
      else if (scope === 'weak') ok = s === 1 || s === 2;
      else if (scope === 'fresh') ok = s === 0;
      else if (scope === 'new6') ok = lv === 'cet6' && isNew6(id) && s !== 3;
      if (ok) out.push(id);
    }
    return out;
  }

  /* ------------------------------------------------------------------------
     5. Feedback: toast, sound, speech
     ------------------------------------------------------------------------ */
  function toast(msg, type) {
    const root = $('#toastRoot'); if (!root) return;
    const el = document.createElement('div');
    el.className = 'toast' + (type === 'err' ? ' err' : '');
    el.innerHTML = icon(type === 'err' ? 'info' : 'check') + '<span>' + esc(msg) + '</span>';
    root.appendChild(el);
    setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 240); }, 2400);
  }

  let actx = null;
  function ensureAudio() {
    if (actx) return actx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try { actx = new AC(); } catch (e) { actx = null; }
    return actx;
  }
  function tone(f1, f2, dur, type, vol, delay) {
    const c = ensureAudio(); if (!c) return;
    if (c.state === 'suspended') c.resume().catch(() => {});
    const t0 = c.currentTime + (delay || 0);
    const o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(f1, t0);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(c.destination);
    o.start(t0); o.stop(t0 + dur + 0.03);
  }
  function sfx(kind) {
    if (!S.settings.sound) return;
    try {
      if (kind === 'good') { tone(659, 880, 0.1, 'sine', 0.045); tone(880, 1175, 0.14, 'sine', 0.04, 0.075); }
      else if (kind === 'bad') { tone(240, 150, 0.17, 'triangle', 0.05); }
      else if (kind === 'warn') { tone(440, 392, 0.11, 'sine', 0.035); }
      else if (kind === 'flip') { tone(520, 720, 0.045, 'sine', 0.02); }
      else if (kind === 'finish') { tone(523, 659, 0.12, 'sine', 0.045); tone(659, 784, 0.12, 'sine', 0.045, 0.1); tone(784, 1047, 0.2, 'sine', 0.04, 0.2); }
    } catch (e) { /* ignore */ }
  }

  let voices = [];
  function loadVoices() { try { voices = window.speechSynthesis ? window.speechSynthesis.getVoices() || [] : []; } catch (e) { voices = []; } }
  function initSpeech() {
    if (!('speechSynthesis' in window)) return;
    loadVoices();
    try { window.speechSynthesis.onvoiceschanged = loadVoices; } catch (e) { /* ignore */ }
  }
  function pickVoice(lang) {
    const norm = (v) => String(v.lang || '').replace('_', '-').toLowerCase();
    const exact = voices.filter((v) => norm(v) === lang.toLowerCase());
    if (exact.length) return exact.find((v) => /natural|google|premium|enhanced|siri/i.test(v.name)) || exact[0];
    const base = lang.slice(0, 2).toLowerCase();
    return voices.find((v) => norm(v).indexOf(base) === 0) || null;
  }
  function speak(text, accent, btn) {
    if (!('speechSynthesis' in window)) { toast('当前浏览器不支持语音朗读', 'err'); return; }
    const a = accent || S.settings.accent;
    const lang = a === 'us' ? 'en-US' : 'en-GB';
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = lang;
      const v = pickVoice(lang); if (v) u.voice = v;
      u.rate = 0.9; u.pitch = 1;
      if (btn) {
        btn.classList.add('playing');
        u.onend = () => btn.classList.remove('playing');
        u.onerror = () => btn.classList.remove('playing');
      }
      window.speechSynthesis.speak(u);
    } catch (e) { /* ignore */ }
  }

  /* ------------------------------------------------------------------------
     6. Theme
     ------------------------------------------------------------------------ */
  const mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  function applyTheme() {
    const pref = S.settings.theme || 'auto';
    const dark = pref === 'dark' || (pref === 'auto' && mq && mq.matches);
    const html = document.documentElement;
    html.setAttribute('data-theme', dark ? 'dark' : 'light');
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', dark ? '#11100E' : '#F4F0E8');
  }
  if (mq) {
    const onChange = () => { if (S.settings.theme === 'auto') applyTheme(); };
    if (mq.addEventListener) mq.addEventListener('change', onChange); else if (mq.addListener) mq.addListener(onChange);
  }

  /* ------------------------------------------------------------------------
     7. Chrome (sidebar / mobile top / tabbar)
     ------------------------------------------------------------------------ */
  function sidebarHTML() {
    const lv = S.level;
    const c = counts();
    const activeView = ui.view === 'drill' ? 'home' : ui.view;
    let lvHtml = '';
    LEVELS.forEach((x) => {
      const cx = counts(x), meta = META.levels[x];
      lvHtml += '<button class="lvl-btn' + (x === lv ? ' active' : '') + '" data-act="setLevel" data-level="' + x + '">' +
        '<span class="lvl-name">' + meta.name + '<em>' + meta.en + '</em></span>' +
        '<span class="lvl-pct">' + cx.pct + '%</span>' +
        '<span class="lvl-sub"><span class="lvl-mini"><i style="width:' + cx.pct + '%"></i></span>' + fmt(cx.total) + ' 词 · 已掌握 ' + fmt(cx.known) + '</span>' +
        '</button>';
    });
    const nav = [
      ['home', 'bolt', '速刷', 0],
      ['library', 'book', '词库', 0],
      ['notebook', 'bookmark', '错词本', c.weak],
      ['stats', 'chart', '数据', 0],
      ['settings', 'sliders', '设置', 0]
    ].map((it) => '<button class="nav-item' + (activeView === it[0] ? ' active' : '') + '" data-act="go" data-view="' + it[0] + '">' +
      icon(it[1]) + '<span>' + it[2] + '</span>' +
      (it[0] === 'notebook' ? '<span class="nav-count' + (it[3] ? '' : ' zero') + '">' + fmt(it[3]) + '</span>' : '') +
      '</button>').join('');
    const streak = calcStreak(P().daily), tc = todayCount();
    return '<div class="brand" data-act="go" data-view="home" role="button" tabindex="0" aria-label="词隙 首页">' +
      '<div class="brand-mark"><span>隙</span></div>' +
      '<div class="brand-text"><strong>词隙</strong><span>CIXI · 四六级速刷</span></div></div>' +
      '<div class="lvl-card"><div class="lvl-card-label">当前词库</div><div class="lvl-switch">' + lvHtml + '</div></div>' +
      '<nav class="side-nav" aria-label="主导航">' + nav + '</nav>' +
      '<div class="side-foot">' +
      '<div class="today-card"><div class="tc-top"><span>今日判断</span>' + icon('flame') + '</div>' +
      '<div class="tc-num"><b>' + fmt(tc) + '</b><span>次</span></div>' +
      '<div class="tc-sub">' + (tc ? (streak > 1 ? '已连续学习 ' + streak + ' 天' : '今天也来过词了') : '还没开始，今天的第一轮') + '</div></div>' +
      '<div class="side-hint"><span>词隙 v' + META.version + '</span><button data-act="help">' + icon('keyboard') + ' 快捷键 <span class="kbd">?</span></button></div>' +
      '</div>';
  }
  function mobileTopHTML() {
    let btns = '';
    LEVELS.forEach((x) => {
      btns += '<button class="' + (x === S.level ? 'active' : '') + '" data-act="setLevel" data-level="' + x + '">' + META.levels[x].name + '<em>' + META.levels[x].en + '</em></button>';
    });
    return '<div class="mt-brand"><div class="brand-mark"><span>隙</span></div>词隙</div><div class="mt-level">' + btns + '</div>';
  }
  function tabbarHTML() {
    const c = counts();
    const activeView = ui.view === 'drill' ? 'home' : ui.view;
    const items = [['home', 'bolt', '速刷'], ['library', 'book', '词库'], ['notebook', 'bookmark', '错词本'], ['stats', 'chart', '数据'], ['settings', 'sliders', '设置']];
    return items.map((it) => '<button class="' + (activeView === it[0] ? 'active' : '') + '" data-act="go" data-view="' + it[0] + '">' +
      icon(it[1]) + '<span>' + it[2] + '</span>' +
      (it[0] === 'notebook' && c.weak ? '<span class="tb-badge">' + (c.weak > 99 ? '99+' : c.weak) + '</span>' : '') +
      '</button>').join('');
  }
  function renderChrome() {
    const sb = $('#sidebar'); if (sb) sb.innerHTML = sidebarHTML();
    const mt = $('#mobileTop'); if (mt) mt.innerHTML = mobileTopHTML();
    const tb = $('#tabbar'); if (tb) tb.innerHTML = tabbarHTML();
  }
  function render() {
    const main = $('#main'); if (!main) return;
    if (ui.view === 'drill' && D) { renderDrill(); return; }
    document.body.classList.remove('in-drill');
    renderChrome();
    if (ui.view === 'home') main.innerHTML = viewHome();
    else if (ui.view === 'library') { main.innerHTML = viewLibrary(); updateLibList(); }
    else if (ui.view === 'notebook') main.innerHTML = viewNotebook();
    else if (ui.view === 'stats') main.innerHTML = viewStats();
    else if (ui.view === 'settings') main.innerHTML = viewSettings();
    else { ui.view = 'home'; main.innerHTML = viewHome(); }
  }

  /* ------------------------------------------------------------------------
     8. Small HTML builders
     ------------------------------------------------------------------------ */
  function tierBadge(ti) { return '<span class="badge t' + ti + '">' + TIER_META()[ti].name + '</span>'; }
  function wordBadges(id, lv, opts) {
    opts = opts || {};
    const ti = DECK[lv].tierOf.get(id);
    let h = '<span class="badge t' + ti + '">' + TIER_META()[ti].name + '</span>';
    if (lv === 'cet6' && isNew6(id)) h += '<span class="badge new">六级新增</span>';
    if (W[id][11].length) h += '<span class="badge exam">真题</span>';
    return h;
  }
  function statusPill(s) { return '<span class="status-pill s' + s + '"><span class="dot"></span>' + STATUS_TEXT[s] + '</span>'; }
  function phoneRow(id, accentDefault) {
    const w = W[id];
    const uk = esc(w[1]), us = esc(w[2]);
    let h = '<div class="phonetic-row">';
    h += '<button class="phone-btn" data-act="speak" data-w="' + id + '" data-accent="uk" title="英式发音">' +
      '<span class="ph-tag">UK</span><span class="ph-text">/' + uk + '/</span>' + icon('speaker') + '</button>';
    if (w[2] && w[2] !== w[1]) {
      h += '<button class="phone-btn" data-act="speak" data-w="' + id + '" data-accent="us" title="美式发音">' +
        '<span class="ph-tag">US</span><span class="ph-text">/' + us + '/</span>' + icon('speaker') + '</button>';
    } else {
      h += '<button class="phone-btn" data-act="speak" data-w="' + id + '" data-accent="us" title="美式发音">' +
        '<span class="ph-tag">US</span>' + icon('speaker') + '</button>';
    }
    return h + '</div>';
  }
  function defText(id, max) {
    const t = W[id][3].map((x) => x[0] + '. ' + x[1]).join('  ');
    return t.length > max ? t.slice(0, max - 1) + '…' : t;
  }
  function defsHTML(id, full) {
    const arr = full ? W[id][4] : W[id][3];
    return '<div class="defs' + (full ? '' : ' compact') + '">' + arr.map((x) =>
      '<div class="def-line"><span class="pos">' + esc(x[0]) + '</span><span class="def-cn">' + esc(x[1]) + '</span></div>'
    ).join('') + '</div>';
  }
  function sentHTML(sents) {
    return sents.map((s) => '<div class="sent"><div class="en">' + esc(s[0]) + '</div><div class="cn">' + esc(s[1]) + '</div></div>').join('');
  }
  function phrasesHTML(arr) {
    return '<ul class="phrase-list">' + arr.map((p) => '<li><b>' + esc(p[0]) + '</b><span>' + esc(p[1]) + '</span></li>').join('') + '</ul>';
  }
  function synosHTML(arr) {
    return '<ul class="syno-list">' + arr.map((g) => '<li><span class="sp">' + esc(g[0]) + '.</span>' + esc(g[1]) + ' — <b>' + esc(g[2]) + '</b></li>').join('') + '</ul>';
  }
  function relsHTML(arr) {
    return '<ul class="syno-list">' + arr.map((g) => '<li><span class="sp">' + esc(g[0]) + '.</span>' + esc(g[1]) + '</li>').join('') + '</ul>';
  }
  function examHTML(e) {
    return '<div class="exam-block"><div class="exam-q">' + esc(e[0]) + '</div><div class="exam-choices">' +
      e[1].map((c, i) => '<span class="exam-choice' + (i === e[2] ? ' right' : '') + '">' + String.fromCharCode(65 + i) + '. ' + esc(c) + '</span>').join('') +
      '</div><div class="exam-exp">' + esc(e[3]) + '</div></div>';
  }
  function mnemHTML(m) { return '<div class="mnem">' + icon('spark') + '<div><b>助记</b>' + esc(m) + '</div></div>'; }

  function wordRowHTML(id, lv, extra) {
    const s = statusOf(id, lv);
    const ti = DECK[lv].tierOf.get(id);
    const w = W[id];
    const defs = w[3].map((x) => '<span class="pos">' + esc(x[0]) + '</span>' + esc(x[1])).join(' ');
    return '<div class="word-row" data-s="' + s + '" data-act="detail" data-w="' + id + '" role="button" tabindex="0">' +
      '<span class="status-bar"></span>' +
      '<div class="w-main"><div class="w-line1"><span class="w-word">' + esc(w[0]) + '</span><span class="w-phon">/' + esc(w[1]) + '/</span></div>' +
      '<div class="w-def">' + defs + '</div></div>' +
      '<div class="w-side"><span class="badge t' + ti + ' tier">' + TIER_META()[ti].name + '</span>' +
      (lv === 'cet6' && isNew6(id) ? '<span class="badge new">六级新增</span>' : '') +
      (w[11].length ? '<span class="badge exam">真题</span>' : '') +
      statusPill(s) +
      '<button class="icon-btn sm row-speak" data-act="speak" data-w="' + id + '" title="朗读" aria-label="朗读">' + icon('speaker') + '</button>' +
      (extra || '') + '</div></div>';
  }

  /* ------------------------------------------------------------------------
     9. View: Home
     ------------------------------------------------------------------------ */
  const MODE_DESC = {
    flash: '看词自评：认识 / 模糊 / 不认识。不熟的词会在本轮内循环出现，直到你点「认识」。',
    quiz: '四选一辨义，专治「眼熟但想不起意思」。答错的词同样会回到本轮队列，答对自动进入下一题。'
  };
  const TIER_META = () => META.tiers;
  const SCOPE_DESC = {
    smart: '先回炉标过「模糊 / 不认识」的词，再按词频补上没判断过的词。',
    all: '不区分状态，把当前分级的全部单词按顺序过一遍。',
    weak: '只刷标过「模糊 / 不认识」的词，集中清旧账。',
    fresh: '只刷还从没判断过的词。',
    new6: '只刷六级比四级多出来的新增词。'
  };
  function scopeOptions(lv) {
    const base = [['smart', '查缺补漏'], ['all', '全部词汇'], ['weak', '待攻克'], ['fresh', '从未刷过']];
    if (lv === 'cet6') base.push(['new6', '六级新增']);
    return base;
  }
  function viewHome() {
    const lv = S.level, L = META.levels[lv], c = counts(lv), H = S.home;
    if (lv !== 'cet6' && H.scope === 'new6') H.scope = 'smart';
    const avail = selectIds(lv, H.tier, H.scope).length;
    const target = H.count === 'all' ? avail : Math.min(Number(H.count), avail);
    const perWord = H.mode === 'quiz' ? 11 : 7;
    const mins = Math.max(1, Math.round(target * perWord / 60));
    const scopes = scopeOptions(lv).map((o) => {
      const n = selectIds(lv, H.tier, o[0]).length;
      return '<button class="chip' + (H.scope === o[0] ? ' active' : '') + '" data-act="homeSet" data-field="scope" data-val="' + o[0] + '">' + o[1] + '<small>' + fmt(n) + '</small></button>';
    }).join('');
    const tiers = '<button class="chip' + (H.tier === 'all' ? ' active' : '') + '" data-act="homeSet" data-field="tier" data-val="all">全部<small>' + fmt(L.total) + '</small></button>' +
      L.tiers.map((n, i) => '<button class="chip' + (String(H.tier) === String(i) ? ' active' : '') + '" data-act="homeSet" data-field="tier" data-val="' + i + '">' + TIER_META()[i].name + '<small>' + fmt(n) + '</small></button>').join('');
    const countsHtml = [30, 50, 100, 'all'].map((v) =>
      '<button class="chip' + (String(H.count) === String(v) ? ' active' : '') + '" data-act="homeSet" data-field="count" data-val="' + v + '">' + (v === 'all' ? '全部' : v) + '</button>'
    ).join('');
    const orders = [['freq', '词频优先'], ['alpha', '字母顺序'], ['shuffle', '随机乱序']].map((o) =>
      '<button class="chip' + (H.order === o[0] ? ' active' : '') + '" data-act="homeSet" data-field="order" data-val="' + o[0] + '">' + o[1] + '</button>'
    ).join('');
    const modes = [['flash', 'bolt', '翻卡速刷'], ['quiz', 'target', '辨义四选一']].map((m) =>
      '<button class="' + (H.mode === m[0] ? 'active' : '') + '" data-act="homeSet" data-field="mode" data-val="' + m[0] + '">' + icon(m[1]) + m[2] + '</button>'
    ).join('');
    const tierCards = L.tiers.map((n, i) => {
      const t = c.tiers[i];
      return '<button class="tier-card" data-act="startTier" data-tier="' + i + '">' +
        '<div class="tier-top"><span class="tier-idx">0' + (i + 1) + '</span><span class="tier-name">' + TIER_META()[i].name + '</span><span class="tier-count">' + fmt(t.known) + ' / ' + fmt(t.total) + '</span></div>' +
        '<div class="tier-desc">' + TIER_META()[i].desc + '</div>' +
        '<div class="tier-bar-row"><span class="tier-bar"><i style="width:' + (t.total ? Math.round(t.known / t.total * 100) : 0) + '%"></i></span><span class="tier-pct">' + (t.total ? Math.round(t.known / t.total * 100) : 0) + '%</span></div>' +
        '<div class="tier-go">刷这一级 ' + icon('chev') + '</div></button>';
    }).join('');

    return '<section class="view home">' +
      '<header class="view-head"><div class="eyebrow">' + L.en + ' · ' + L.name + '词库</div>' +
      '<h1>把会的划掉，<br><em>把不会的留下。</em></h1>' +
      '<p class="lede">先凭第一反应判断，不熟的词会在本轮自动重现，直到你真正记住。为已经认识大多数单词、只想快速过筛查缺补漏的你而做。</p></header>' +
      '<div class="stat-strip">' +
      '<div class="stat"><div class="s-label">词库总数</div><div class="s-num">' + fmt(c.total) + '<small>词</small></div></div>' +
      '<div class="stat"><div class="s-label"><span class="dot s3"></span>已掌握</div><div class="s-num good">' + fmt(c.known) + '</div></div>' +
      '<div class="stat"><div class="s-label"><span class="dot s2"></span>待攻克</div><div class="s-num accent">' + fmt(c.weak) + '</div></div>' +
      '<div class="stat"><div class="s-label"><span class="dot s0"></span>未学</div><div class="s-num">' + fmt(c.unseen) + '</div></div>' +
      '</div>' +
      '<div class="home-grid">' +
      '<section class="panel start-panel">' +
      '<div class="panel-head"><h2>开始速刷</h2><span class="hint">按 <span class="kbd">Enter</span> 直接开始</span></div>' +
      '<div class="field"><label>模式</label><div class="seg">' + modes + '</div><p class="field-desc">' + MODE_DESC[H.mode] + '</p></div>' +
      '<div class="field"><label>范围</label><div class="chips">' + scopes + '</div><p class="field-desc">' + (SCOPE_DESC[H.scope] || '') + '</p></div>' +
      '<div class="field"><label>分级</label><div class="chips">' + tiers + '</div></div>' +
      '<div class="field two"><div><label>题量</label><div class="chips">' + countsHtml + '</div></div>' +
      '<div><label>顺序</label><div class="chips">' + orders + '</div></div></div>' +
      '<div class="start-row">' +
      '<button class="btn primary big" data-act="start"' + (avail ? '' : ' disabled') + '>' + icon('play') + '<span>' + (avail ? '开始速刷 · ' + fmt(target) + ' 词' : '没有符合条件的单词') + '</span>' + (avail ? '<span class="kbd">↵</span>' : '') + '</button>' +
      '<div class="start-meta">' + (avail ? '当前范围可用 <b>' + fmt(avail) + '</b> 词，预计 <b>' + mins + ' 分钟</b>' : '换个范围或分级试试') + '</div>' +
      '</div></section>' +
      '<aside class="panel tiers-panel">' +
      '<div class="panel-head"><h2>按分级攻克</h2><span class="hint">按词频划分</span></div>' +
      tierCards +
      '<div class="tiers-note">' + L.name + '词库共 <b>' + fmt(L.total) + '</b> 词，全部收录，按词频高低分为三级。' + (lv === 'cet6' ? '其中六级新增词 <b>' + fmt(L.new) + '</b> 个。' : '') + '</div>' +
      '</aside></div></section>';
  }

  /* ------------------------------------------------------------------------
     10. View: Library
     ------------------------------------------------------------------------ */
  function filteredLibIds() {
    const lv = S.level, Lib = ui.lib;
    const ids = (Lib.tier === 'all') ? DECK[lv].all : DECK[lv].tiers[Number(Lib.tier)];
    const q = Lib.q.trim().toLowerCase();
    const arr = [];
    for (let i = 0; i < ids.length; i++) {
      const id = ids[i], w = W[id];
      if (Lib.letter && w[0].charAt(0).toLowerCase() !== Lib.letter) continue;
      const s = statusOf(id, lv);
      if (Lib.status === 'known' && s !== 3) continue;
      if (Lib.status === 'fuzzy' && s !== 2) continue;
      if (Lib.status === 'unknown' && s !== 1) continue;
      if (Lib.status === 'unseen' && s !== 0) continue;
      if (Lib.status === 'weak' && !(s === 1 || s === 2)) continue;
      if (q) {
        if (w[0].toLowerCase().indexOf(q) < 0) {
          let hit = false;
          for (let k = 0; k < w[3].length && !hit; k++) if (w[3][k][1].toLowerCase().indexOf(q) >= 0) hit = true;
          for (let k = 0; k < w[4].length && !hit; k++) if (w[4][k][1].toLowerCase().indexOf(q) >= 0) hit = true;
          if (!hit) continue;
        }
      }
      arr.push(id);
    }
    if (Lib.sort === 'alpha') arr.sort((a, b) => W[a][0].localeCompare(W[b][0]));
    return arr;
  }

  function viewLibrary() {
    const lv = S.level, L = META.levels[lv], Lib = ui.lib;
    ui.libTier = Lib.tier;
    const tc = tierCounts(lv);
    const tierChips = '<button class="chip' + (Lib.tier === 'all' ? ' active' : '') + '" data-act="libSet" data-field="tier" data-val="all">全部<small>' + fmt(tc.all) + '</small></button>' +
      TIER_META().map((t, i) => {
        const tt = counts(lv).tiers[i];
        return '<button class="chip' + (String(Lib.tier) === String(i) ? ' active' : '') + '" data-act="libSet" data-field="tier" data-val="' + i + '">' + t.name + '<small>' + fmt(tt.total) + '</small></button>';
      }).join('');
    const statusDefs = [['all', '全部', tc.all], ['known', '已掌握', tc.known], ['fuzzy', '模糊', tc.fuzzy], ['unknown', '不认识', tc.unknown], ['unseen', '未学', tc.unseen], ['weak', '待攻克', tc.weak]];
    const statusChips = statusDefs.map((s) =>
      '<button class="chip' + (Lib.status === s[0] ? ' active' : '') + '" data-act="libSet" data-field="status" data-val="' + s[0] + '">' + s[1] + '<small>' + fmt(s[2]) + '</small></button>'
    ).join('');
    const letters = '<button class="letter-btn all' + (!Lib.letter ? ' active' : '') + '" data-act="libSet" data-field="letter" data-val="">全部</button>' +
      'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((ch) =>
        '<button class="letter-btn' + (Lib.letter === ch.toLowerCase() ? ' active' : '') + '" data-act="libSet" data-field="letter" data-val="' + ch.toLowerCase() + '">' + ch + '</button>'
      ).join('');
    const sorts = [['alpha', '字母 A–Z'], ['freq', '词频优先']].map((s) =>
      '<button class="chip' + (Lib.sort === s[0] ? ' active' : '') + '" data-act="libSet" data-field="sort" data-val="' + s[0] + '">' + s[1] + '</button>'
    ).join('');
    return '<section class="view library">' +
      '<header class="view-head sm"><div class="eyebrow">' + L.en + ' · ' + L.name + '词库</div><h1>词库</h1>' +
      '<p class="lede">' + L.name + '词库共收录 ' + fmt(L.total) + ' 个词条' + (lv === 'cet6' ? '，其中六级新增 ' + fmt(L.new) + ' 个' : '') + '。搜索、筛查，点开任意单词查看完整释义、例句、短语、词根与真题。</p></header>' +
      '<div class="lib-toolbar">' +
      '<div class="search-box' + (Lib.q ? ' has-q' : '') + '"><span class="icon">' + icon('search') + '</span>' +
      '<input id="libSearch" type="text" inputmode="search" autocomplete="off" spellcheck="false" placeholder="搜索单词或中文释义，如 cancel / 取消" value="' + esc(Lib.q) + '" aria-label="搜索词库">' +
      '<span class="search-kbd"><span class="kbd">/</span></span>' +
      '<button class="icon-btn sm search-clear" data-act="libClearQ" title="清空搜索" aria-label="清空搜索">' + icon('close') + '</button></div>' +
      '<div class="filter-row"><span class="f-label">分级</span><div class="chips">' + tierChips + '</div></div>' +
      '<div class="filter-row"><span class="f-label">状态</span><div class="chips">' + statusChips + '</div></div>' +
      '<div class="filter-row"><span class="f-label">字母</span><div class="letters">' + letters + '</div></div>' +
      '<div class="filter-row"><span class="f-label">排序</span><div class="chips">' + sorts + '</div></div>' +
      '</div>' +
      '<div class="lib-summary"><span id="libCount"></span><button class="clear-filters" data-act="libClearAll">清除全部筛选</button></div>' +
      '<div class="word-list" id="libList"></div>' +
      '<div id="libEmpty" class="empty-box" hidden><div class="e-ico">' + icon('search') + '</div><h3>没有找到匹配的单词</h3><p>试试换个关键词，或者清除筛选条件。词库里的释义也支持中文搜索。</p><button class="btn" data-act="libClearAll">清除全部筛选</button></div>' +
      '<div id="libSentinel" class="lib-sentinel" hidden></div>' +
      '<div id="libEnd" class="lib-end" hidden>— 已经到底了 —</div>' +
      '</section>';
  }
  let libObserver = null;
  function updateLibList() {
    const list = $('#libList'); if (!list) return;
    const lv = S.level;
    const arr = filteredLibIds();
    const shown = arr.slice(0, ui.lib.limit);
    list.innerHTML = shown.map((id) => wordRowHTML(id, lv)).join('');
    list.hidden = arr.length === 0;
    const empty = $('#libEmpty'); if (empty) empty.hidden = arr.length > 0;
    const cnt = $('#libCount');
    if (cnt) cnt.innerHTML = '共 <b>' + fmt(arr.length) + '</b> 个词' + (arr.length > shown.length ? ' · 已显示 <b>' + fmt(shown.length) + '</b>' : '');
    const more = arr.length > shown.length;
    const sentinel = $('#libSentinel'), end = $('#libEnd');
    if (sentinel) sentinel.hidden = !more;
    if (end) end.hidden = more || arr.length === 0;
    if (libObserver) { libObserver.disconnect(); libObserver = null; }
    if (more && 'IntersectionObserver' in window && sentinel) {
      libObserver = new IntersectionObserver((entries) => {
        if (entries.some((e) => e.isIntersecting)) { ui.lib.limit += 80; updateLibList(); }
      }, { rootMargin: '420px 0px' });
      libObserver.observe(sentinel);
    }
  }

  /* ------------------------------------------------------------------------
     11. View: Notebook (错词本)
     ------------------------------------------------------------------------ */
  function weakIdsByRecent(lv, filter) {
    const prog = S.progress[lv].p, out = [];
    for (let i = 0; i < DECK[lv].all.length; i++) {
      const id = DECK[lv].all[i], e = prog[id];
      if (!e) continue;
      if (filter === 'all' ? (e.s === 1 || e.s === 2) : e.s === Number(filter)) out.push(id);
    }
    out.sort((a, b) => (prog[b].t || 0) - (prog[a].t || 0));
    return out;
  }
  function viewNotebook() {
    const lv = S.level, L = META.levels[lv], c = counts(lv);
    const filter = ui.nbFilter;
    const all = weakIdsByRecent(lv, 'all');
    const unk = weakIdsByRecent(lv, '1'), fuz = weakIdsByRecent(lv, '2');
    const cur = filter === 'all' ? all : filter === '1' ? unk : fuz;
    const shown = cur.slice(0, ui.nbLimit);
    const filterChips = [['all', '全部待攻克', all.length], ['1', '不认识', unk.length], ['2', '模糊', fuz.length]].map((f) =>
      '<button class="chip' + (filter === f[0] ? ' active' : '') + '" data-act="nbSet" data-val="' + f[0] + '">' + f[1] + '<small>' + fmt(f[2]) + '</small></button>'
    ).join('');
    let body;
    if (!all.length) {
      body = '<div class="empty-box"><div class="e-ico">' + icon('bookmark') + '</div><h3>错词本还是空的</h3><p>速刷时标为「模糊」或「不认识」的词会收进这里；之后答对，它们会自动移出。先去过一遍词吧。</p><button class="btn primary" data-act="go" data-view="home">' + icon('bolt') + '去速刷</button></div>';
    } else if (!cur.length) {
      body = '<div class="empty-box"><div class="e-ico">' + icon('bookmark') + '</div><h3>这一类暂时没有词</h3><p>换个分类看看，或者继续速刷积累新的错词。</p></div>';
    } else {
      body = '<div class="word-list">' + shown.map((id) =>
        wordRowHTML(id, lv, '<button class="icon-btn sm nb-check" data-act="markKnown" data-w="' + id + '" title="标为已掌握" aria-label="标为已掌握">' + icon('check') + '</button>')
      ).join('') + '</div>' +
        (cur.length > shown.length ? '<div style="text-align:center;margin-top:14px"><button class="btn" data-act="nbMore">显示更多（还有 ' + fmt(cur.length - shown.length) + ' 个）</button></div>' : '');
    }
    return '<section class="view notebook">' +
      '<header class="view-head sm"><div class="eyebrow">待攻克 · ' + L.name + '</div><h1>错词本</h1>' +
      '<p class="lede">这里收着你标为「模糊」或「不认识」的词；之后答对（认识）会自动移出。集中火力把它们逐个击破，是查缺补漏最快的一步。</p></header>' +
      (all.length ?
        '<div class="panel nb-top"><div class="nb-stat"><b>' + fmt(all.length) + '</b><span>个待攻克</span></div>' +
        '<div class="chips">' + filterChips + '</div>' +
        '<div class="nb-actions"><button class="btn primary" data-act="startWeak" data-mode="flash">' + icon('bolt') + '翻卡攻克</button>' +
        '<button class="btn" data-act="startWeak" data-mode="quiz">' + icon('target') + '辨义攻克</button></div></div>' : '') +
      body + '</section>';
  }

  /* ------------------------------------------------------------------------
     12. View: Stats
     ------------------------------------------------------------------------ */
  function heatmapHTML(daily) {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const dow = (today.getDay() + 6) % 7; // Monday = 0
    const start = new Date(today); start.setDate(start.getDate() - dow - 11 * 7);
    const cells = []; let max = 0; let sum = 0;
    for (let i = 0; i < 12 * 7; i++) {
      const d = new Date(start); d.setDate(start.getDate() + i);
      const key = todayKey(d), n = daily[key] || 0, future = d.getTime() > today.getTime();
      if (!future) { max = Math.max(max, n); sum += n; }
      cells.push({ d: d, n: n, future: future });
    }
    const lvl = (n) => { if (!n) return 0; const r = n / Math.max(max, 1); return r > 0.72 ? 4 : r > 0.48 ? 3 : r > 0.24 ? 2 : 1; };
    const grid = '<div class="heat-wrap"><div class="heat-grid">' + cells.map((c) => {
      if (c.future) return '<span class="hm-cell future"></span>';
      const label = (c.d.getMonth() + 1) + '月' + c.d.getDate() + '日 · ' + (c.n ? c.n + ' 次判断' : '没有记录');
      return '<span class="hm-cell l' + lvl(c.n) + '" title="' + label + '"></span>';
    }).join('') + '</div></div>';
    return '<div class="heat-card panel"><div class="panel-head" style="margin-bottom:10px"><h2>学习热力</h2><span class="hint">过去 12 周 · 每日判断次数</span></div>' +
      grid +
      '<div class="heat-legend"><span>少</span><i></i><i class="l1"></i><i class="l2"></i><i class="l3"></i><i class="l4"></i><span>多</span></div>' +
      (sum === 0 ? '<div class="heat-empty">还没有记录。完成第一轮速刷，这里就会亮起来。</div>' : '') +
      '</div>';
  }

  function viewStats() {
    const lv = S.level, L = META.levels[lv], c = counts(lv), prog = S.progress[lv];
    const T = prog.totals, tot = T.r + T.f + T.w;
    const acc = tot ? Math.round(T.r / tot * 100) : 0;
    const streak = calcStreak(prog.daily);
    const C = 2 * Math.PI * 54;
    const segs = [['good', c.known], ['warn', c.fuzzy], ['bad', c.unknown]];
    let off = 0, circles = '';
    segs.forEach((s) => {
      const len = c.total ? C * s[1] / c.total : 0;
      if (len > 0.01) {
        circles += '<circle cx="78" cy="78" r="54" stroke="var(--' + s[0] + ')" stroke-dasharray="' + len.toFixed(2) + ' ' + (C - len).toFixed(2) + '" stroke-dashoffset="' + (-off).toFixed(2) + '"/>';
        off += len;
      }
    });
    const pct = (n) => c.total ? Math.round(n / c.total * 100) : 0;
    const legend = [
      ['s3', 'good', '已掌握', c.known], ['s2', '', '模糊', c.fuzzy], ['s1', '', '不认识', c.unknown], ['s0', '', '未学', c.unseen]
    ].map((x) => '<div class="legend-row"><span class="dot s' + x[0].slice(1) + '" style="' + (x[2] === '模糊' ? 'background:var(--warn)' : x[2] === '不认识' ? 'background:var(--bad)' : '') + '"></span>' + x[2] + '<b>' + fmt(x[3]) + '</b><small>' + pct(x[3]) + '%</small></div>').join('');

    const donut = '<div class="donut-card panel"><div class="donut-title"><h3>' + L.name + '词库掌握情况</h3><span>' + fmt(c.total) + ' 词</span></div>' +
      '<div class="donut-wrap"><svg viewBox="0 0 156 156"><circle cx="78" cy="78" r="54" stroke="var(--track)"/>' + circles + '</svg>' +
      '<div class="donut-center"><b>' + c.pct + '<small>%</small></b><span>已掌握</span></div></div>' +
      '<div class="donut-legend">' + legend + '</div></div>';

    const kpis = '<div class="kpi-grid">' +
      '<div class="kpi"><div class="k-label">' + icon('layers') + '累计判断</div><div><div class="k-num">' + fmt(tot) + '<small>次</small></div><div class="k-sub">所有认识、模糊、不认识的判断</div></div></div>' +
      '<div class="kpi"><div class="k-label">' + icon('target') + '认识率</div><div><div class="k-num">' + acc + '<small>%</small></div><div class="k-sub">认识 ' + fmt(T.r) + ' · 模糊 ' + fmt(T.f) + ' · 不认识 ' + fmt(T.w) + '</div></div></div>' +
      '<div class="kpi"><div class="k-label">' + icon('flame') + '连续打卡</div><div><div class="k-num">' + streak + '<small>天</small></div><div class="k-sub">今日已判断 ' + fmt(todayCount()) + ' 次</div></div></div>' +
      '<div class="kpi"><div class="k-label">' + icon('check') + '已掌握</div><div><div class="k-num">' + fmt(c.known) + '<small>词</small></div><div class="k-sub">还有 ' + fmt(c.total - c.known) + ' 个词等着过筛</div></div></div>' +
      '</div>';

    const tierStats = '<div class="tier-stats panel"><div class="panel-head" style="margin-bottom:8px"><h2>分级进度</h2><span class="hint">' + L.name + ' · 按词频</span></div>' +
      c.tiers.map((t, i) => {
        const w = (n) => t.total ? (n / t.total * 100).toFixed(2) + '%' : '0%';
        return '<div class="tier-stat"><div class="ts-head"><span class="ts-idx">0' + (i + 1) + '</span><span class="ts-name">' + TIER_META()[i].name + '</span>' +
          '<span class="ts-num"><b>' + fmt(t.known) + '</b> / ' + fmt(t.total) + ' 已掌握</span></div>' +
          '<div class="ts-bar"><i class="known" style="width:' + w(t.known) + '"></i><i class="fuzzy" style="width:' + w(t.fuzzy) + '"></i><i class="unk" style="width:' + w(t.unknown) + '"></i></div>' +
          '<div class="ts-foot"><span><span class="dot s2" style="width:6px;height:6px"></span>待攻克 ' + fmt(t.fuzzy + t.unknown) + '</span><span><span class="dot s0" style="width:6px;height:6px"></span>未学 ' + fmt(t.unseen) + '</span><span><span class="dot s3" style="width:6px;height:6px"></span>掌握率 ' + (t.total ? Math.round(t.known / t.total * 100) : 0) + '%</span></div></div>';
      }).join('') + '</div>';

    const sess = prog.sessions.slice(0, 6);
    const sessionsHtml = '<div class="sessions panel"><div class="panel-head" style="margin-bottom:6px"><h2>最近练习</h2><span class="hint">' + (sess.length ? '完成 ' + fmt(prog.sessions.length) + ' 轮' : '') + '</span></div>' +
      (sess.length ? sess.map((s) =>
        '<div class="session"><div class="s-mode">' + icon(s.mode === 'quiz' ? 'target' : 'bolt') + '</div>' +
        '<div class="s-main"><b>' + fmtDate(s.t) + '</b><small>' + levelLabel(s.level) + ' · ' + s.total + ' 词 · 用时 ' + mmss(s.ms) + '</small></div>' +
        '<div class="s-pills"><span class="sp good">认识 ' + s.known + '</span><span class="sp warn">模糊 ' + s.fuzzy + '</span><span class="sp bad">不认识 ' + s.unknown + '</span>' +
        '<span class="s-rate">' + s.rate + '%<small>首识率</small></span></div></div>'
      ).join('') :
        '<div class="heat-empty">还没有完成过一轮速刷。完成第一轮后，这里会留下你的练习记录。<div style="margin-top:12px"><button class="btn primary" data-act="go" data-view="home">' + icon('play') + '开始第一轮</button></div></div>') +
      '</div>';

    return '<section class="view stats">' +
      '<header class="view-head sm"><div class="eyebrow">学习数据 · ' + L.name + '</div><h1>数据</h1>' +
      '<p class="lede">看见进度，才知道还差多少。以下数据只统计当前「' + L.name + '」词库，四级与六级分开计算。</p></header>' +
      '<div class="stats-top">' + donut + kpis + '</div>' +
      '<div class="stats-mid">' + tierStats + heatmapHTML(prog.daily) + '</div>' +
      sessionsHtml + '</section>';
  }

  /* ------------------------------------------------------------------------
     13. View: Settings
     ------------------------------------------------------------------------ */
  function shortcutsHTML() {
    const row = (a, b) => '<tr><td>' + a + '</td><td><span class="kbds">' + b + '</span></td></tr>';
    const kb = (k) => '<span class="kbd">' + k + '</span>';
    return '<table class="shortcut-table">' +
      row('显示释义 / 下一题', kb('Space') + kb('Enter')) +
      row('不认识 · 模糊 · 认识', kb('1') + kb('2') + kb('3')) +
      row('方向键快捷评级', kb('←') + kb('↑') + kb('→')) +
      row('辨义模式选择选项', kb('1') + '–' + kb('4') + ' / ' + kb('A') + '–' + kb('D')) +
      row('朗读当前单词', kb('S')) +
      row('撤销上一题', kb('Z')) +
      row('查看完整词条', kb('I')) +
      row('退出本轮 / 关闭弹窗', kb('Esc')) +
      row('搜索词库', kb('/')) +
      row('打开快捷键帮助', kb('?')) +
      '</table>';
  }
  function viewSettings() {
    const st = S.settings;
    const themeSeg = [['auto', 'monitor', '跟随系统'], ['light', 'sun', '浅色'], ['dark', 'moon', '深色']].map((t) =>
      '<button class="' + (st.theme === t[0] ? 'active' : '') + '" data-act="setTheme" data-val="' + t[0] + '">' + icon(t[1]) + t[2] + '</button>'
    ).join('');
    const accentSeg = [['uk', '英音'], ['us', '美音']].map((a) =>
      '<button class="' + (st.accent === a[0] ? 'active' : '') + '" data-act="setAccent" data-val="' + a[0] + '">' + a[1] + '</button>'
    ).join('');
    const sw = (key, label, desc) =>
      '<div class="set-row"><div class="set-label"><b>' + label + '</b><small>' + desc + '</small></div>' +
      '<label class="switch"><input type="checkbox" data-toggle="' + key + '"' + (st[key] ? ' checked' : '') + ' aria-label="' + label + '"><span class="sw-track"></span></label></div>';
    const c4 = counts('cet4'), c6 = counts('cet6');
    return '<section class="view settings">' +
      '<header class="view-head sm"><div class="eyebrow">偏好与数据</div><h1>设置</h1>' +
      '<p class="lede">调整到最顺手的节奏。所有学习记录只保存在这台设备的浏览器里，不会上传到任何服务器。</p></header>' +
      '<div class="set-grid">' +
      '<div style="display:grid;gap:20px">' +
      '<section class="panel set-panel"><h2>' + icon('sun') + '外观</h2><p class="set-desc">随时切换，立刻生效。</p>' +
      '<div class="set-row"><div class="set-label"><b>主题</b><small>深色模式适合夜间刷词</small></div><div class="seg">' + themeSeg + '</div></div>' +
      '<div class="set-row"><div class="set-label"><b>默认口音</b><small>自动发音与朗读按钮优先使用</small></div><div class="seg">' + accentSeg + '</div></div>' +
      '</section>' +
      '<section class="panel set-panel"><h2>' + icon('bolt') + '学习</h2><p class="set-desc">这些开关会影响速刷时的行为。</p>' +
      sw('autoSpeak', '自动发音', '每张卡片出现时自动朗读单词') +
      sw('loop', '不熟的词本轮重现', '标为「模糊 / 不认识」的词回到队列，直到答对（认识）') +
      sw('sound', '按键音效', '极轻的提示音，反馈对错') +
      '</section>' +
      '</div>' +
      '<div style="display:grid;gap:20px">' +
      '<section class="panel set-panel"><h2>' + icon('download') + '数据管理</h2><p class="set-desc">进度保存在本机浏览器。换设备或清理缓存前，记得导出备份。</p>' +
      '<div class="data-actions">' +
      '<button class="btn" data-act="exportData">' + icon('download') + '导出进度备份</button>' +
      '<button class="btn" data-act="importData">' + icon('upload') + '导入备份</button>' +
      '<input type="file" id="importFile" accept=".json,application/json" hidden>' +
      '</div>' +
      '<div class="set-row" style="margin-top:8px;border-top:1px dashed var(--line);padding-top:14px"><div class="set-label"><b>重置学习进度</b><small>四级 ' + fmt(c4.known) + ' / ' + fmt(c4.total) + ' 已掌握 · 六级 ' + fmt(c6.known) + ' / ' + fmt(c6.total) + ' 已掌握</small></div></div>' +
      '<div class="data-actions">' +
      '<button class="btn" data-act="resetData" data-level="cet4">重置四级</button>' +
      '<button class="btn" data-act="resetData" data-level="cet6">重置六级</button>' +
      '<button class="btn danger" data-act="resetData" data-level="all">' + icon('trash') + '重置全部</button>' +
      '</div></section>' +
      '<section class="panel set-panel"><h2>' + icon('keyboard') + '键盘快捷键</h2><p class="set-desc">键盘优先，手不离键就能快速过完一轮。</p>' + shortcutsHTML() + '</section>' +
      '<section class="panel set-panel"><h2>' + icon('info') + '关于词隙</h2>' +
      '<div class="about-text">词隙是一套为<b>已经认识大多数单词、只想快速查缺补漏</b>的学习者设计的四六级速刷工具。先凭第一反应过筛，把模糊与不认识的词筛出来，再集中攻克。</div>' +
      '<div class="about-stats"><span>四级 <b>' + fmt(META.levels.cet4.total) + '</b> 词</span><span>六级 <b>' + fmt(META.levels.cet6.total) + '</b> 词</span><span>去重合计 <b>' + fmt(META.totalWords) + '</b> 词</span><span>版本 <b>v' + META.version + '</b></span></div>' +
      '<div class="about-foot">词库基于公开四六级词汇资料整理：完整释义、音标与词形来自公开词典；例句、短语、近义词、同根词、助记与真题练习来自公开词书。词频分级参考公开语料词频表，仅供学习参考。</div>' +
      '</section>' +
      '</div></div></section>';
  }

  /* ------------------------------------------------------------------------
     14. Modals: detail / confirm / onboard / help
     ------------------------------------------------------------------------ */
  function renderModal() {
    const root = $('#modalRoot'), body = document.body;
    if (!ui.modal) { root.innerHTML = ''; body.classList.remove('modal-open'); return; }
    body.classList.add('modal-open');
    const m = ui.modal;
    if (m.type === 'detail') root.innerHTML = detailModalHTML(m.id, m.locked);
    else if (m.type === 'confirm') {
      root.innerHTML = '<div class="modal-backdrop" data-act="confirmNo"></div>' +
        '<div class="modal narrow" role="dialog" aria-modal="true"><div class="modal-head"><div><h3>' + esc(m.title) + '</h3></div><button class="icon-btn modal-close" data-act="confirmNo" aria-label="关闭">' + icon('close') + '</button></div>' +
        '<div class="confirm-body">' + m.html + '</div>' +
        '<div class="modal-foot"><button class="btn ghost" data-act="confirmNo">' + esc(m.cancelText || '取消') + '</button><button class="btn ' + (m.danger ? 'danger' : 'primary') + '" data-act="confirmYes">' + esc(m.confirmText || '确认') + '</button></div></div>';
    } else if (m.type === 'onboard') {
      root.innerHTML = '<div class="modal-backdrop"></div>' +
        '<div class="modal onboard" role="dialog" aria-modal="true" aria-label="欢迎使用词隙">' +
        '<div class="onboard-hero"><div class="ob-brand"><span class="brand-mark"><span>隙</span></span>CIXI · 词隙</div>' +
        '<h2>把会的划掉，<br><em>把不会的留下。</em></h2>' +
        '<p>词隙是一套四六级单词速刷工具，专为「还算熟悉单词、想快速查缺补漏」的你设计。不背新词书，只把漏掉的词筛出来。</p></div>' +
        '<div class="onboard-steps">' +
        '<div class="ob-step"><div class="n">01</div><b>看词，凭第一反应</b><p>闪过脑海的意思才算数，别停下来反复回忆。</p></div>' +
        '<div class="ob-step"><div class="n">02</div><b>翻面核对释义</b><p>完整释义、例句、短语、助记都在卡片背面。<div class="kbds"><span class="kbd">Space</span></div></p></div>' +
        '<div class="ob-step"><div class="n">03</div><b>三键判断掌握度</b><p>不熟的词本轮自动重现，直到你点「认识」为止。<div class="kbds"><span class="kbd">1</span><span class="kbd">2</span><span class="kbd">3</span></div></p></div>' +
        '</div>' +
        '<div class="onboard-foot"><span class="ob-note">四级 ' + fmt(META.levels.cet4.total) + ' 词 · 六级 ' + fmt(META.levels.cet6.total) + ' 词 · 按词频分三级 · 全部离线可用</span>' +
        '<button class="btn ghost" data-act="onboardLibrary">先看看词库</button>' +
        '<button class="btn primary big" data-act="onboardStart">' + icon('bolt') + '开始速刷<span class="kbd">↵</span></button></div></div>';
    } else if (m.type === 'help') {
      root.innerHTML = '<div class="modal-backdrop" data-act="closeModal"></div>' +
        '<div class="modal narrow" role="dialog" aria-modal="true"><div class="modal-head"><div><h3>键盘快捷键</h3><p>手不离键，快速过词。</p></div><button class="icon-btn modal-close" data-act="closeModal" aria-label="关闭">' + icon('close') + '</button></div>' +
        '<div class="modal-body" style="padding-top:8px">' + shortcutsHTML() + '</div>' +
        '<div class="modal-foot"><button class="btn primary" data-act="closeModal">知道了</button></div></div>';
    }
  }
  function closeModal(silent) {
    ui.modal = null;
    if (!silent) renderModal();
    else { const root = $('#modalRoot'); if (root) root.innerHTML = ''; document.body.classList.remove('modal-open'); }
  }

  function detailSectionsHTML(id, lv) {
    const w = W[id];
    const sec = (title, ic, body) => body ? '<section class="d-sec"><h4>' + (ic ? icon(ic) : '') + title + '</h4>' + body + '</section>' : '';
    const full = '<div class="d-defs">' + w[4].map((x) => '<div class="d-def-row"><span class="pos">' + esc(x[0]) + '</span><div class="cn">' + esc(x[1]) + '</div></div>').join('') + '</div>' +
      (w[5] && w[5].length ? '<div class="d-eng">' + w[5].map((e) => '<div><b>' + esc(e[0]) + '.</b>' + esc(e[1]) + '</div>').join('') + '</div>' : '');
    let h = sec('释义', 'book', full);
    if (w[12] && w[12].length) h += sec('词形变化', 'layers', '<div class="wf-chips">' + w[12].map((f) => '<span class="wf-chip"><small>' + esc(f[0]) + '</small><b>' + esc(f[1]) + '</b></span>').join('') + '</div>');
    if (w[6] && w[6].length) h += sec('例句', 'quote', sentHTML(w[6]));
    if (w[7] && w[7].length) h += sec('常用短语', 'list', phrasesHTML(w[7]));
    if (w[8] && w[8].length) h += sec('近义词', 'repeat', synosHTML(w[8]));
    if (w[9] && w[9].length) h += sec('同根词', 'layers', relsHTML(w[9]));
    if (w[10]) h += sec('助记', 'spark', mnemHTML(w[10]));
    if (w[11] && w[11].length) h += sec('真题练习', 'file', w[11].map(examHTML).join(''));
    return h;
  }
  function detailModalHTML(id, locked) {
    const lv = S.level, w = W[id];
    const members = [];
    if (DECK.cet4.set.has(id)) members.push('CET-4');
    if (DECK.cet6.set.has(id)) members.push('CET-6');
    const s = statusOf(id, lv);
    const foot = locked ? '' :
      '<footer class="detail-foot"><span class="df-label">标记掌握度</span>' +
      [[3, '已掌握'], [2, '模糊'], [1, '不认识'], [0, '未学']].map((x) =>
        '<button class="btn' + (s === x[0] ? ' on s' + x[0] : '') + '" data-act="markStatus" data-w="' + id + '" data-s="' + x[0] + '">' + x[1] + '</button>'
      ).join('') + '</footer>';
    return '<div class="modal-backdrop" data-act="closeModal"></div>' +
      '<div class="modal wide" role="dialog" aria-modal="true" aria-label="' + esc(w[0]) + ' 词条详情">' +
      '<div class="detail-head"><div><div class="badges">' + members.map((m) => '<span class="badge lv">' + m + '</span>').join('') + wordBadges(id, lv) + statusPill(s) + '</div>' +
      '<h2 class="detail-word">' + esc(w[0]) + '</h2>' + phoneRow(id) + '</div>' +
      '<button class="icon-btn modal-close" data-act="closeModal" aria-label="关闭">' + icon('close') + '</button></div>' +
      '<div class="detail-body">' + detailSectionsHTML(id, lv) + '</div>' + foot + '</div>';
  }
  function openDetail(id, locked) {
    ui.modal = { type: 'detail', id: id, locked: !!locked };
    renderModal();
  }
  function openConfirm(opts) {
    ui.modal = { type: 'confirm', title: opts.title, html: opts.html, confirmText: opts.confirmText, cancelText: opts.cancelText, danger: opts.danger !== false, cb: opts.onConfirm };
    renderModal();
  }
  function openOnboard() { ui.modal = { type: 'onboard' }; renderModal(); }
  function openHelp() { ui.modal = { type: 'help' }; renderModal(); }

  /* ------------------------------------------------------------------------
     15. Drill engine
     ------------------------------------------------------------------------ */
  function clearDrillTimers() {
    if (D) { if (D.timer) { clearInterval(D.timer); D.timer = null; } if (D.autoTimer) { clearTimeout(D.autoTimer); D.autoTimer = null; } }
  }
  function teardownDrill() {
    if (D) clearDrillTimers();
    D = null; ui.drill = null;
  }
  function tick() {
    if (!D || D.finished) return;
    const el = document.getElementById('dTimer');
    if (el) el.textContent = mmss(Date.now() - D.startedAt);
  }
  function startTimer() {
    if (D.timer) clearInterval(D.timer);
    D.timer = setInterval(tick, 250);
  }

  function startDrill(opts) {
    const lv = opts.level || S.level;
    let ids, params;
    if (opts.ids) {
      ids = opts.ids.slice();
      params = { mode: opts.mode || 'flash', tier: opts.tier == null ? 'all' : opts.tier, scope: opts.scope || 'custom', order: 'list', count: 'all' };
    } else {
      params = {
        mode: opts.mode || 'flash', tier: opts.tier == null ? 'all' : opts.tier,
        scope: opts.scope || 'smart', order: opts.order || 'freq', count: opts.count == null ? 50 : opts.count
      };
      ids = selectIds(lv, params.tier, params.scope);
      if (params.scope === 'smart' && params.order === 'freq') {
        // 查缺补漏：先回炉待攻克的词（模糊 / 不认识），再按词频补未学的词
        const prog = S.progress[lv].p, weak = [], rest = [];
        for (let i = 0; i < ids.length; i++) {
          const e = prog[ids[i]];
          if (e && (e.s === 1 || e.s === 2)) weak.push(ids[i]); else rest.push(ids[i]);
        }
        ids = weak.concat(rest);
      }
      if (params.order === 'alpha') ids.sort((a, b) => W[a][0].localeCompare(W[b][0]));
      else if (params.order === 'shuffle') ids = shuffle(ids);
      if (params.count !== 'all') ids = ids.slice(0, Math.min(Number(params.count), ids.length));
    }
    if (!ids.length) { toast('没有符合条件的单词，换个范围试试'); return; }
    teardownDrill();
    D = {
      level: lv, mode: params.mode, tier: params.tier, scope: params.scope, order: params.order, params: params,
      queue: ids.map((id) => ({ id: id, reps: 0 })), total: ids.length, done: 0, known: 0, fuzzy: 0, unknown: 0,
      judgments: 0, firstKnown: 0, results: {}, history: [], current: null, revealed: false, quiz: null,
      startedAt: Date.now(), timer: null, autoTimer: null, finished: false, endedAt: 0, session: null
    };
    ui.drill = D; ui.view = 'drill';
    if (ui.modal) closeModal(true);
    startTimer();
    nextCard();
  }

  function nextCard() {
    if (!D) return;
    if (D.autoTimer) { clearTimeout(D.autoTimer); D.autoTimer = null; }
    if (!D.queue.length) { finishDrill(); return; }
    D.current = D.queue.shift();
    D.revealed = false; D.quiz = null;
    if (D.mode === 'quiz') D.quiz = makeQuiz(D.current.id);
    renderDrill();
    window.scrollTo(0, 0);
    sfx('flip');
    const id = D.current.id;
    if (S.settings.autoSpeak) {
      setTimeout(() => { if (D && D.current && D.current.id === id && !D.revealed) speak(W[id][0], S.settings.accent); }, 130);
    }
  }

  function makeSnapshot(id) {
    const prog = S.progress[D.level];
    const entry = prog.p[id] ? clone(prog.p[id]) : null;
    return {
      id: id, entry: entry,
      totals: { r: prog.totals.r, f: prog.totals.f, w: prog.totals.w },
      daily: clone(prog.daily),
      current: D.current ? { id: D.current.id, reps: D.current.reps } : null,
      queue: D.queue.map((x) => ({ id: x.id, reps: x.reps })),
      done: D.done, known: D.known, fuzzy: D.fuzzy, unknown: D.unknown, judgments: D.judgments, firstKnown: D.firstKnown,
      results: clone(D.results), revealed: D.revealed,
      quiz: D.quiz ? { options: D.quiz.options.map((o) => ({ id: o.id, text: o.text, correct: o.correct })), chosen: D.quiz.chosen, answered: D.quiz.answered, correctIdx: D.quiz.correctIdx } : null
    };
  }
  function undo() {
    if (!D || D.finished || !D.history.length) return;
    if (D.autoTimer) { clearTimeout(D.autoTimer); D.autoTimer = null; }
    const snap = D.history.pop(), prog = S.progress[D.level];
    if (snap.entry) prog.p[snap.id] = snap.entry; else delete prog.p[snap.id];
    prog.totals = snap.totals; prog.daily = snap.daily;
    invalidate(D.level); save();
    D.current = snap.current; D.queue = snap.queue; D.done = snap.done; D.known = snap.known; D.fuzzy = snap.fuzzy;
    D.unknown = snap.unknown; D.judgments = snap.judgments; D.firstKnown = snap.firstKnown; D.results = snap.results;
    D.revealed = snap.revealed; D.quiz = snap.quiz;
    renderDrill();
  }

  function rate(v) {
    if (!D || D.finished || D.mode !== 'flash' || !D.revealed || !D.current) return;
    const cur = D.current, id = cur.id;
    D.history.push(makeSnapshot(id));
    if (D.history.length > 30) D.history.shift();
    record(id, v, D.level);
    const res = D.results[id] || (D.results[id] = { first: null, r: 0, f: 0, w: 0, tries: 0 });
    res.tries++;
    if (res.first === null) res.first = v;
    if (v === 3) {
      res.r++; D.known++; D.done++;
      if (cur.reps === 0) D.firstKnown++;
      sfx('good');
    } else if (v === 2) {
      res.f++; D.fuzzy++;
      if (S.settings.loop) { cur.reps++; D.queue.splice(Math.min(3, D.queue.length), 0, cur); }
      else D.done++;
      sfx('warn');
    } else {
      res.w++; D.unknown++;
      if (S.settings.loop) { cur.reps++; D.queue.splice(Math.min(3, D.queue.length), 0, cur); }
      else D.done++;
      sfx('bad');
    }
    D.judgments++;
    nextCard();
  }

  function makeQuiz(id) {
    const lv = D.level, ti = DECK[lv].tierOf.get(id);
    const correct = defText(id, 72);
    const sig = (s) => s.replace(/^[a-z]+\.\s*/i, '').replace(/[^\u4e00-\u9fff]/g, '').slice(0, 3);
    const opts = [{ id: id, text: correct, correct: true }];
    const pool = DECK[lv].tiers[ti];
    let guard = 0;
    while (opts.length < 4 && guard++ < 500) {
      const cand = pool[Math.floor(Math.random() * pool.length)];
      if (!cand || opts.some((o) => o.id === cand)) continue;
      const t = defText(cand, 72);
      if (!t) continue;
      if (opts.some((o) => o.text === t || sig(o.text) === sig(t))) continue;
      opts.push({ id: cand, text: t, correct: false });
    }
    shuffle(opts);
    return { options: opts, chosen: -1, answered: false, correctIdx: opts.findIndex((o) => o.correct) };
  }

  function answerQuiz(i) {
    if (!D || D.finished || D.mode !== 'quiz' || !D.quiz || D.quiz.answered || !D.current) return;
    const q = D.quiz, cur = D.current;
    if (i < 0 || i >= q.options.length) return;
    const ok = !!q.options[i].correct;
    D.history.push(makeSnapshot(cur.id));
    if (D.history.length > 30) D.history.shift();
    q.chosen = i; q.answered = true;
    record(cur.id, ok ? 3 : 1, D.level);
    const res = D.results[cur.id] || (D.results[cur.id] = { first: null, r: 0, f: 0, w: 0, tries: 0 });
    res.tries++;
    if (res.first === null) res.first = ok ? 3 : 1;
    if (ok) {
      res.r++; D.known++; D.done++;
      if (cur.reps === 0) D.firstKnown++;
      D.judgments++; sfx('good');
      renderDrill();
      D.autoTimer = setTimeout(() => {
        if (D && D.quiz && D.quiz === q && q.answered && q.options[q.chosen] && q.options[q.chosen].correct) nextCard();
      }, 950);
    } else {
      res.w++; D.unknown++; D.judgments++;
      if (S.settings.loop) { cur.reps++; D.queue.splice(Math.min(3, D.queue.length), 0, cur); }
      else D.done++;
      sfx('bad');
      renderDrill();
    }
  }

  function finishDrill() {
    if (!D) return;
    if (D.timer) { clearInterval(D.timer); D.timer = null; }
    if (D.autoTimer) { clearTimeout(D.autoTimer); D.autoTimer = null; }
    D.finished = true; D.endedAt = Date.now();
    const ratePct = D.total ? Math.round(D.firstKnown / D.total * 100) : 0;
    const sess = {
      t: D.startedAt, ms: D.endedAt - D.startedAt, mode: D.mode, level: D.level, total: D.total,
      firstKnown: D.firstKnown, known: D.known, fuzzy: D.fuzzy, unknown: D.unknown, judgments: D.judgments, rate: ratePct
    };
    D.session = sess;
    const prog = S.progress[D.level];
    prog.sessions.unshift(sess); if (prog.sessions.length > 40) prog.sessions.length = 40;
    save();
    render();
    window.scrollTo(0, 0);
    sfx('finish');
  }

  function weakIdsOfDrill() {
    if (!D) return [];
    const ids = Object.keys(D.results).map(Number).filter((id) => D.results[id].first !== 3);
    ids.sort((a, b) => {
      const fa = D.results[a].first === 1 ? 0 : 1, fb = D.results[b].first === 1 ? 0 : 1;
      return fa - fb || (W[a][0] < W[b][0] ? -1 : 1);
    });
    return ids;
  }

  function drillSubtitle() {
    const parts = [levelLabel(D.level)];
    parts.push(D.tier === 'all' ? '全部级别' : TIER_META()[Number(D.tier)].name);
    parts.push(SCOPE_NAME[D.scope] || '');
    return parts.filter(Boolean).join(' · ');
  }

  function drillHeaderHTML() {
    const pct = D.total ? (D.done / D.total * 100) : 0;
    return '<header class="drill-head">' +
      '<button class="drill-back" data-act="exitDrill" title="退出本轮 (Esc)" aria-label="退出本轮">' + icon('left') + '</button>' +
      '<div class="drill-title"><b>' + MODE_NAME[D.mode] + '</b><span>' + esc(drillSubtitle()) + '</span></div>' +
      '<div class="drill-progress"><span class="drill-count"><b>' + fmt(D.done) + '</b> / ' + fmt(D.total) + '</span><div class="bar"><i style="width:' + pct.toFixed(1) + '%"></i></div></div>' +
      '<button class="icon-btn" data-act="undo" title="撤销上一题 (Z)" aria-label="撤销上一题"' + (D.history.length ? '' : ' disabled style="opacity:.35"') + '>' + icon('undo') + '</button>' +
      '<div class="drill-timer" id="dTimer">' + mmss(Date.now() - D.startedAt) + '</div>' +
      '</header>';
  }

  function revealHTML(id) {
    const w = W[id];
    let supp = '';
    if (w[6].length) supp += '<div class="sup-block"><div class="sup-title">' + icon('quote') + '例句</div>' + sentHTML(w[6]) + '</div>';
    const colA = w[7].length ? '<div class="sup-block"><div class="sup-title">' + icon('list') + '常用短语</div>' + phrasesHTML(w[7]) + '</div>' : '';
    const colB = w[8].length ? '<div class="sup-block"><div class="sup-title">' + icon('repeat') + '近义词</div>' + synosHTML(w[8]) + '</div>' : '';
    if (colA || colB) supp += '<div class="sup-cols' + (colA && colB ? '' : ' single') + '">' + colA + colB + '</div>';
    if (w[9].length) supp += '<div class="sup-block"><div class="sup-title">' + icon('layers') + '同根词</div>' + relsHTML(w[9]) + '</div>';
    if (w[10]) supp += mnemHTML(w[10]);
    if (w[11].length) supp += '<div class="sup-block"><div class="sup-title">' + icon('file') + '真题</div>' + examHTML(w[11][0]) + '</div>';
    supp += '<button class="detail-link" data-act="detail" data-w="' + id + '">完整释义 · 词形变化 · 更多内容 ' + icon('chev') + '</button>';
    return '<div class="reveal">' + defsHTML(id, false) + '<div class="support">' + supp + '</div></div>';
  }

  function flashCardHTML() {
    const id = D.current.id, w = W[id], loop = S.settings.loop;
    const statusHint = '';
    const remain = D.queue.length + 1;
    let h = '<article class="flash-card' + (D.revealed ? ' revealed' : '') + '">' +
      '<div class="card-top"><div class="badges">' + wordBadges(id, D.level) + '</div>' +
      '<div class="card-top-right"><span class="card-queue">本轮待过关 <b>' + remain + '</b></span>' +
      '<button class="icon-btn sm" data-act="detail" data-w="' + id + '" title="查看完整词条 (I)" aria-label="查看完整词条">' + icon('info') + '</button></div></div>' +
      '<div class="word-block"><h2 class="word">' + esc(w[0]) + '</h2>' + phoneRow(id) + '</div>';
    if (!D.revealed) {
      h += '<div class="prompt"><p>凭第一反应判断，再翻面核对释义</p>' +
        '<button class="btn flip-btn" data-act="reveal"><span>显示释义</span><span class="kbd">Space</span></button></div>';
    } else {
      h += revealHTML(id);
      h += '<div class="rate-bar">' +
        '<button class="rate bad" data-act="rate" data-v="1" title="快捷键 1 / ←"><span class="kbd">1</span><div class="r-top"><span class="r-ico">✕</span>不认识</div><small>' + (loop ? '本轮稍后重现' : '记录为不认识') + '</small></button>' +
        '<button class="rate warn" data-act="rate" data-v="2" title="快捷键 2 / ↑"><span class="kbd">2</span><div class="r-top"><span class="r-ico">≈</span>模糊</div><small>' + (loop ? '本轮稍后重现' : '记录为模糊') + '</small></button>' +
        '<button class="rate good" data-act="rate" data-v="3" title="快捷键 3 / →"><span class="kbd">3</span><div class="r-top"><span class="r-ico">✓</span>认识</div><small>移出本轮</small></button>' +
        '</div>';
    }
    return h + '</article>';
  }

  function quizCardHTML() {
    const id = D.current.id, w = W[id], q = D.quiz;
    const letters = 'ABCD';
    let opts = '';
    q.options.forEach((o, i) => {
      let cls = 'quiz-opt', mark = '';
      if (q.answered) {
        if (o.correct) { cls += ' correct'; mark = icon('check'); }
        else if (i === q.chosen) { cls += ' wrong'; mark = icon('close'); }
        else cls += ' dim';
      }
      opts += '<button class="' + cls + '" data-act="quizAnswer" data-i="' + i + '"' + (q.answered ? ' disabled' : '') + '>' +
        '<span class="letter">' + letters.charAt(i) + '</span><span class="opt-text">' + esc(o.text) + '</span><span class="opt-mark">' + mark + '</span></button>';
    });
    let after = '';
    if (q.answered) {
      const chosen = q.options[q.chosen], ok = chosen && chosen.correct;
      after = '<div class="quiz-after">' +
        '<div class="quiz-result ' + (ok ? 'ok' : 'no') + '">' + icon(ok ? 'check' : 'rotate') +
        '<span>' + (ok ? '答对了，第一反应很准' : '答错了，已放回本轮队列，稍后再见') + '</span>' +
        '<small>' + (ok ? '自动进入下一题…' : '按空格继续') + '</small></div>' +
        defsHTML(id, false) +
        (w[6].length ? '<div class="support"><div class="sup-block"><div class="sup-title">' + icon('quote') + '例句</div>' + sentHTML([w[6][0]]) + '</div></div>' : '') +
        '<div class="quiz-next"><button class="btn dark" data-act="next">' + (ok ? '立即下一题' : '下一题') + ' <span class="kbd">Space</span></button></div>' +
        '<button class="detail-link" data-act="detail" data-w="' + id + '">查看完整词条 ' + icon('chev') + '</button>' +
        '</div>';
    }
    return '<article class="flash-card quiz-card revealed">' +
      '<div class="card-top"><div class="badges">' + wordBadges(id, D.level) + '</div>' +
      '<div class="card-top-right"><span class="card-queue">本轮待过关 <b>' + (D.queue.length + 1) + '</b></span>' +
      '<button class="icon-btn sm" data-act="detail" data-w="' + id + '" title="查看完整词条 (I)" aria-label="查看完整词条">' + icon('info') + '</button></div></div>' +
      '<div class="word-block"><h2 class="word">' + esc(w[0]) + '</h2>' + phoneRow(id) + '</div>' +
      '<p class="quiz-q">选出正确的中文释义</p>' +
      '<div class="quiz-opts">' + opts + '</div>' + after + '</article>';
  }

  function summaryHTML() {
    const s = D.session, weak = weakIdsOfDrill();
    const C = 2 * Math.PI * 52, off = C * (1 - s.rate / 100);
    const title = weak.length === 0 ? '全对，干净利落。' : (s.rate >= 75 ? '这一轮，很稳。' : (s.rate >= 45 ? '过了一遍，漏网的已标出。' : '筛出了不少生词，赚到了。'));
    const sub = s.total + ' 个词，用时 ' + mmss(s.ms) + '。' +
      (weak.length === 0 ? '每一个词都是第一眼就认识，没有漏网之词。' : s.firstKnown + ' 个第一眼就认识，其余 ' + weak.length + ' 个已经回到队列里重新过了一遍。');
    const chips = weak.map((id) => '<button class="weak-chip' + (D.results[id].first === 1 ? ' s1' : '') + '" data-act="detail" data-w="' + id + '" title="查看词条"><span class="s-flag"></span>' + esc(W[id][0]) + '</button>').join('');
    return '<div class="summary"><div class="summary-top">' +
      '<div class="sum-ring"><svg viewBox="0 0 128 128"><circle class="ring-track" cx="64" cy="64" r="52"/><circle class="ring-val" cx="64" cy="64" r="52" stroke-dasharray="' + C.toFixed(2) + '" stroke-dashoffset="' + off.toFixed(2) + '"/></svg>' +
      '<div class="ring-center"><b>' + s.rate + '%</b><span>首识率</span></div></div>' +
      '<div><h2>' + title + '</h2><p class="sum-sub">' + sub + '</p></div></div>' +
      '<div class="sum-stats">' +
      '<div class="sum-stat good"><div class="n">' + fmt(s.firstKnown) + '</div><div class="l">第一眼认识</div></div>' +
      '<div class="sum-stat warn"><div class="n">' + fmt(weak.length) + '</div><div class="l">需要再巩固</div></div>' +
      '<div class="sum-stat"><div class="n">' + fmt(s.judgments) + '</div><div class="l">总判断次数</div></div>' +
      '<div class="sum-stat"><div class="n">' + mmss(s.ms) + '</div><div class="l">本轮用时</div></div>' +
      '</div>' +
      (weak.length ? '<div class="sum-weak"><h3>需要再看一眼的词 <small>' + weak.length + ' 个 · 点击可查看词条</small></h3><div class="weak-chips">' + chips + '</div></div>' :
        '<div class="sum-empty">' + icon('check') + '这一轮没有需要巩固的词，保持这个状态。</div>') +
      '<div class="sum-actions">' +
      (weak.length ? '<button class="btn primary" data-act="retryWeak">' + icon('rotate') + '再刷本轮错词 · ' + weak.length + ' 词</button>' : '') +
      '<button class="btn' + (weak.length ? '' : ' primary') + '" data-act="again">' + icon('repeat') + '再来一轮</button>' +
      '<button class="btn ghost" data-act="go" data-view="home">返回首页</button>' +
      '<button class="btn ghost" data-act="go" data-view="stats">查看数据</button>' +
      '</div></div>';
  }

  function renderDrill() {
    if (!D) return;
    document.body.classList.add('in-drill');
    renderChrome();
    const main = $('#main');
    if (D.finished) {
      main.innerHTML = '<section class="view drill"><div class="drill-wrap">' + summaryHTML() + '</div></section>';
      return;
    }
    const inner = D.mode === 'flash' ? flashCardHTML() : quizCardHTML();
    main.innerHTML = '<section class="view drill"><div class="drill-wrap">' + drillHeaderHTML() + '<div class="drill-stage">' + inner + '</div>' +
      '<footer class="drill-hints">' +
      (D.mode === 'flash'
        ? (D.revealed ? '<span><span class="kbd">1</span> 不认识</span><span><span class="kbd">2</span> 模糊</span><span><span class="kbd">3</span> 认识</span><span><span class="kbd">←</span><span class="kbd">↑</span><span class="kbd">→</span> 快捷评级</span><span><span class="kbd">S</span> 发音</span><span><span class="kbd">Z</span> 撤销</span>'
          : '<span><span class="kbd">Space</span> 显示释义</span><span><span class="kbd">S</span> 发音</span><span><span class="kbd">I</span> 完整词条</span><span><span class="kbd">Esc</span> 退出</span>')
        : '<span><span class="kbd">1</span>–<span class="kbd">4</span> 或 <span class="kbd">A</span>–<span class="kbd">D</span> 选择</span><span><span class="kbd">Space</span> 下一题</span><span><span class="kbd">S</span> 发音</span><span><span class="kbd">Z</span> 撤销</span><span><span class="kbd">Esc</span> 退出</span>') +
      '</footer></div></section>';
  }

  function exitDrill() {
    if (!D) { ui.view = 'home'; render(); return; }
    const leave = () => { teardownDrill(); ui.view = 'home'; render(); window.scrollTo(0, 0); };
    if (D.finished || D.judgments === 0) { leave(); return; }
    openConfirm({
      title: '退出本轮？',
      html: '本轮已判断 <b>' + D.judgments + '</b> 次，已判断单词的学习记录会保留；但本轮不会计入完整练习，未刷到的词下一轮再见。',
      confirmText: '退出本轮', cancelText: '继续刷',
      onConfirm: () => { closeModal(true); leave(); }
    });
  }
  function requestExit(then) {
    if (ui.view !== 'drill' || !D) { then(); return; }
    if (D.finished || D.judgments === 0) { teardownDrill(); then(); return; }
    openConfirm({
      title: '退出本轮？',
      html: '本轮已判断 <b>' + D.judgments + '</b> 次，学习记录会保留；但本轮不会计入完整练习。',
      confirmText: '退出本轮', cancelText: '继续刷',
      onConfirm: () => { closeModal(true); teardownDrill(); then(); }
    });
  }

  function go(view) {
    if (view === 'drill') return;
    const proceed = () => { ui.view = view; render(); window.scrollTo(0, 0); };
    if (ui.view === 'drill') requestExit(proceed); else proceed();
  }
  function setLevel(lv) {
    if (LEVELS.indexOf(lv) < 0 || lv === S.level) return;
    const proceed = () => {
      S.level = lv; save();
      if (lv !== 'cet6' && S.home.scope === 'new6') S.home.scope = 'smart';
      ui.lib = defaultLib(); ui.nbFilter = 'all'; ui.nbLimit = 100;
      if (ui.modal) closeModal(true);
      render(); window.scrollTo(0, 0);
    };
    if (ui.view === 'drill' && D && !D.finished) {
      requestExit(() => { ui.view = 'home'; proceed(); });
    } else {
      if (ui.view === 'drill') { teardownDrill(); ui.view = 'home'; }
      proceed();
    }
  }

  /* ------------------------------------------------------------------------
     16. Data import / export / reset
     ------------------------------------------------------------------------ */
  function exportData() {
    const payload = { app: 'cixi', v: 1, exportedAt: new Date().toISOString(), level: S.level, settings: S.settings, progress: S.progress };
    const blob = new Blob([JSON.stringify(payload)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const d = new Date();
    a.href = url; a.download = '词隙进度-' + d.getFullYear() + pad2(d.getMonth() + 1) + pad2(d.getDate()) + '.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    toast('已导出进度备份');
  }
  function handleImportFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      let obj;
      try { obj = JSON.parse(String(reader.result)); } catch (e) { toast('文件无法解析，请选择词隙导出的 JSON 备份', 'err'); return; }
      if (!obj || !obj.progress || !obj.progress.cet4 || !obj.progress.cet6) { toast('这不是有效的词隙备份文件', 'err'); return; }
      openConfirm({
        title: '导入进度备份？',
        html: '导入后将<b>覆盖当前所有学习记录</b>（包括四级与六级）。建议先导出当前进度作为备份。',
        confirmText: '确认导入', danger: true,
        onConfirm: () => {
          LEVELS.forEach((lv) => {
            const src = obj.progress[lv] || {};
            const Pn = defaultProgress();
            if (src.p && typeof src.p === 'object') Pn.p = src.p;
            if (src.daily && typeof src.daily === 'object') Pn.daily = src.daily;
            if (Array.isArray(src.sessions)) Pn.sessions = src.sessions.slice(0, 40);
            if (src.totals) Pn.totals = { r: +src.totals.r || 0, f: +src.totals.f || 0, w: +src.totals.w || 0 };
            S.progress[lv] = Pn;
          });
          invalidate(); save(); closeModal(true); render(); toast('进度已导入');
        }
      });
    };
    reader.onerror = () => toast('读取文件失败，请重试', 'err');
    reader.readAsText(file);
  }
  function resetLevel(lv) {
    if (lv === 'all') {
      openConfirm({
        title: '重置全部学习进度？', html: '四级与六级的<b>所有掌握记录、错词、统计数据与练习历史</b>都会被永久清空，且无法恢复。词库与设置不受影响。',
        confirmText: '全部清空', danger: true,
        onConfirm: () => { LEVELS.forEach((x) => { S.progress[x] = defaultProgress(); }); invalidate(); save(); closeModal(true); render(); toast('已重置全部进度'); }
      });
    } else {
      const L = META.levels[lv];
      openConfirm({
        title: '重置' + L.name + '学习进度？', html: '「' + L.name + '」词库的<b>所有掌握记录、错词、统计数据与练习历史</b>都会被清空，无法恢复。「' + (lv === 'cet4' ? '六级' : '四级') + '」的进度不受影响。',
        confirmText: '重置' + L.name, danger: true,
        onConfirm: () => { S.progress[lv] = defaultProgress(); invalidate(lv); save(); closeModal(true); render(); toast('已重置' + L.name + '进度'); }
      });
    }
  }

  /* ------------------------------------------------------------------------
     17. Global events
     ------------------------------------------------------------------------ */
  document.addEventListener('click', (e) => {
    const t = e.target.closest ? e.target.closest('[data-act]') : null;
    if (!t) return;
    const act = t.getAttribute('data-act');
    switch (act) {
      case 'go': go(t.getAttribute('data-view')); break;
      case 'setLevel': setLevel(t.getAttribute('data-level')); break;
      case 'homeSet': {
        const f = t.getAttribute('data-field'), v = t.getAttribute('data-val');
        S.home[f] = (f === 'count' && v !== 'all') ? Number(v) : v;
        save(); render();
        break;
      }
      case 'start': startDrill(Object.assign({ level: S.level }, S.home)); break;
      case 'startTier': startDrill(Object.assign({ level: S.level }, S.home, { tier: Number(t.getAttribute('data-tier')) })); break;
      case 'reveal':
        if (D && !D.finished && D.mode === 'flash' && !D.revealed) { D.revealed = true; sfx('flip'); renderDrill(); }
        break;
      case 'rate': rate(Number(t.getAttribute('data-v'))); break;
      case 'quizAnswer': answerQuiz(Number(t.getAttribute('data-i'))); break;
      case 'next': if (D && D.quiz && D.quiz.answered) nextCard(); break;
      case 'undo': undo(); break;
      case 'speak': {
        const wid = t.getAttribute('data-w');
        const word = wid != null ? W[Number(wid)][0] : (D && D.current ? W[D.current.id][0] : '');
        if (word) speak(word, t.getAttribute('data-accent') || S.settings.accent, t.classList.contains('phone-btn') ? t : null);
        break;
      }
      case 'detail': {
        const wid = Number(t.getAttribute('data-w'));
        if (wid >= 0) openDetail(wid, ui.view === 'drill' || !!ui.drill);
        break;
      }
      case 'closeModal': closeModal(); break;
      case 'confirmNo': closeModal(); break;
      case 'confirmYes': {
        const m = ui.modal;
        if (m && m.type === 'confirm' && m.cb) { const cb = m.cb; ui.modal = null; renderModal(); cb(); }
        else closeModal();
        break;
      }
      case 'markStatus': {
        const wid = Number(t.getAttribute('data-w')), s = Number(t.getAttribute('data-s'));
        setStatus(wid, s);
        if (ui.modal && ui.modal.type === 'detail' && ui.modal.id === wid) {
          $$('.detail-foot .btn', $('#modalRoot')).forEach((b) => { const bs = Number(b.getAttribute('data-s')); b.className = 'btn' + (bs === s ? ' on s' + s : ''); });
          const pill = $('.detail-head .status-pill', $('#modalRoot'));
          if (pill) pill.outerHTML = statusPill(s);
        }
        if (ui.view !== 'drill') render();
        toast('已标记为「' + STATUS_TEXT[s] + '」');
        break;
      }
      case 'markKnown': {
        const wid = Number(t.getAttribute('data-w'));
        setStatus(wid, 3); render(); toast('已移出错词本，标为「已掌握」');
        break;
      }
      case 'libSet': {
        const f = t.getAttribute('data-field'), v = t.getAttribute('data-val');
        if (f === 'tier') { ui.lib.tier = v; ui.libTier = v; }
        else ui.lib[f] = v;
        ui.lib.limit = 80;
        render();
        break;
      }
      case 'libClearQ': {
        ui.lib.q = ''; ui.lib.limit = 80; render();
        const inp = $('#libSearch'); if (inp) inp.focus();
        break;
      }
      case 'libClearAll': {
        ui.lib = defaultLib(); ui.libTier = 'all'; render();
        break;
      }
      case 'nbSet': ui.nbFilter = t.getAttribute('data-val'); ui.nbLimit = 100; render(); break;
      case 'nbMore': ui.nbLimit += 100; render(); break;
      case 'startWeak': {
        const ids = weakIdsByRecent(S.level, 'all');
        if (!ids.length) { toast('错词本里还没有词'); break; }
        startDrill({ ids: ids, mode: t.getAttribute('data-mode') || 'flash', level: S.level, tier: 'all', scope: 'custom' });
        break;
      }
      case 'setTheme': S.settings.theme = t.getAttribute('data-val'); save(); applyTheme(); render(); break;
      case 'setAccent': S.settings.accent = t.getAttribute('data-val'); save(); render();
        speak('vocabulary', S.settings.accent); break;
      case 'exportData': exportData(); break;
      case 'importData': { const f = $('#importFile'); if (f) { f.value = ''; f.click(); } break; }
      case 'resetData': resetLevel(t.getAttribute('data-level')); break;
      case 'help': openHelp(); break;
      case 'onboardStart': {
        S.onboarded = true; save(); closeModal(true);
        startDrill(Object.assign({ level: S.level }, S.home));
        break;
      }
      case 'onboardLibrary': {
        S.onboarded = true; save(); closeModal(true);
        ui.view = 'library'; render(); window.scrollTo(0, 0);
        break;
      }
      case 'exitDrill': exitDrill(); break;
      case 'retryWeak': {
        if (!D || !D.finished) break;
        const ids = weakIdsOfDrill();
        if (!ids.length) break;
        startDrill({ ids: ids, mode: D.mode, level: D.level, tier: 'all', scope: 'custom' });
        break;
      }
      case 'again': {
        const lvl = D ? D.level : S.level;
        startDrill(Object.assign({ level: lvl }, S.home));
        break;
      }
      default: break;
    }
  });

  document.addEventListener('change', (e) => {
    const el = e.target;
    if (el && el.matches && el.matches('input[data-toggle]')) {
      const k = el.getAttribute('data-toggle');
      S.settings[k] = !!el.checked; save();
      if (k === 'sound' && el.checked) sfx('flip');
      if (k === 'autoSpeak' && el.checked) speak('vocabulary', S.settings.accent);
    } else if (el && el.id === 'importFile') {
      handleImportFile(el.files && el.files[0]);
    }
  });

  document.addEventListener('input', (e) => {
    const el = e.target;
    if (el && el.id === 'libSearch') {
      ui.lib.q = el.value; ui.lib.limit = 80;
      const box = el.closest('.search-box'); if (box) box.classList.toggle('has-q', !!el.value);
      updateLibList();
    }
  });

  document.addEventListener('keydown', (e) => {
    const key = e.key;
    const target = e.target;
    const tag = target && target.tagName ? target.tagName.toLowerCase() : '';
    const typing = tag === 'input' || tag === 'textarea' || tag === 'select';
    const mod = e.ctrlKey || e.metaKey || e.altKey;

    // Esc always handled first
    if (key === 'Escape') {
      if (ui.modal) {
        if (ui.modal.type === 'onboard') { S.onboarded = true; save(); closeModal(); }
        else if (ui.modal.type === 'confirm' || ui.modal.type === 'detail' || ui.modal.type === 'help') closeModal();
        e.preventDefault(); return;
      }
      if (ui.view === 'drill' && D) { exitDrill(); e.preventDefault(); return; }
      if (typing && el_is_search(target)) { target.blur(); return; }
      return;
    }
    if (mod) return;

    // Enter on onboarding → start
    if (ui.modal && ui.modal.type === 'onboard' && key === 'Enter') {
      $('[data-act="onboardStart"]').click(); e.preventDefault(); return;
    }
    if (ui.modal) return; // no workflow shortcuts under modal

    if (key === '?') { openHelp(); e.preventDefault(); return; }

    // Row keyboard activation
    if ((key === 'Enter' || key === ' ') && target && target.classList && target.classList.contains('word-row')) {
      target.click(); e.preventDefault(); return;
    }

    if (!typing && key === '/') {
      e.preventDefault();
      if (ui.view !== 'library') { ui.view = 'library'; render(); window.scrollTo(0, 0); }
      const inp = $('#libSearch'); if (inp) { inp.focus(); inp.select(); }
      return;
    }

    // Drill shortcuts
    if (ui.view === 'drill' && D && !ui.modal) {
      if (D.finished) {
        if (key === 'Enter' && document.activeElement === document.body) { const b = $('[data-act="again"]'); if (b) b.click(); }
        return;
      }
      const k = key.length === 1 ? key.toLowerCase() : key;
      if (D.mode === 'flash') {
        if (!D.revealed) {
          if (key === ' ' || key === 'Enter') { e.preventDefault(); D.revealed = true; sfx('flip'); renderDrill(); }
          else if (k === 's') { e.preventDefault(); speak(W[D.current.id][0], S.settings.accent); }
          else if (k === 'i') { e.preventDefault(); openDetail(D.current.id, true); }
          else if (k === 'z') { e.preventDefault(); undo(); }
          return;
        }
        if (k === '1' || key === 'ArrowLeft') { e.preventDefault(); rate(1); }
        else if (k === '2' || key === 'ArrowUp') { e.preventDefault(); rate(2); }
        else if (k === '3' || key === 'ArrowRight') { e.preventDefault(); rate(3); }
        else if (k === 'z' || key === 'Backspace') { e.preventDefault(); undo(); }
        else if (k === 's') { e.preventDefault(); speak(W[D.current.id][0], S.settings.accent); }
        else if (k === 'i') { e.preventDefault(); openDetail(D.current.id, true); }
        return;
      }
      if (D.mode === 'quiz') {
        const q = D.quiz;
        if (!q.answered) {
          let idx = -1;
          if (k >= '1' && k <= '4') idx = Number(k) - 1;
          else if (k >= 'a' && k <= 'd') idx = k.charCodeAt(0) - 97;
          if (idx >= 0 && idx < q.options.length) { e.preventDefault(); answerQuiz(idx); }
          else if (k === 's') { e.preventDefault(); speak(W[D.current.id][0], S.settings.accent); }
          else if (k === 'i') { e.preventDefault(); openDetail(D.current.id, true); }
          else if (k === 'z') { e.preventDefault(); undo(); }
        } else {
          if (key === ' ' || key === 'Enter') { e.preventDefault(); nextCard(); }
          else if (k === 's') { e.preventDefault(); speak(W[D.current.id][0], S.settings.accent); }
          else if (k === 'i') { e.preventDefault(); openDetail(D.current.id, true); }
          else if (k === 'z') { e.preventDefault(); undo(); }
        }
        return;
      }
    }

    // Home: Enter starts
    if (!typing && key === 'Enter' && ui.view === 'home') {
      const ae = document.activeElement;
      if (!ae || ae === document.body || ae === document.documentElement) {
        e.preventDefault();
        const b = $('[data-act="start"]'); if (b && !b.disabled) b.click();
      }
    }
  });
  function el_is_search(el) { return el && el.id === 'libSearch'; }

  /* ------------------------------------------------------------------------
     18. Boot
     ------------------------------------------------------------------------ */
  function showBootError(err) {
    const main = $('#main');
    if (main) main.innerHTML = '<div class="boot"><div class="boot-mark"><span>隙</span></div><h1>词隙</h1><p>数据加载失败：' + esc(String(err && err.message || err)) + '</p><p class="boot-sub">请使用较新版本的 Chrome、Edge、Safari 或 Firefox 打开此文件。</p></div>';
  }
  async function loadData() {
    if (typeof DecompressionStream === 'undefined') throw new Error('当前浏览器不支持解压内嵌词库');
    const b64 = window.__CIXI_DATA__;
    if (!b64) throw new Error('缺少内嵌词库');
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
    const text = await new Response(stream).text();
    return JSON.parse(text);
  }
  async function boot() {
    loadStore();
    applyTheme();
    try {
      DATA = await loadData();
      W = DATA.words; META = DATA.meta;
      buildDeckIndex();
    } catch (err) { showBootError(err); return; }
    initSpeech();
    // keep home config sane
    if (S.home.mode !== 'quiz') S.home.mode = 'flash';
    if (LEVELS.indexOf(S.home.scope) < 0) S.home.scope = 'smart';
    ui.lib = defaultLib(); ui.libTier = 'all';
    render();
    if (!S.onboarded) openOnboard();
    // warm audio context on first pointer interaction (autoplay policies)
    document.addEventListener('pointerdown', function once() { ensureAudio(); document.removeEventListener('pointerdown', once); }, { once: true });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
