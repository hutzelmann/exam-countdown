// Wiring: screens, controls, storage, wake lock, fullscreen.
import { MIN, create, start, pause, adjust, remaining, minutes, isZero, isWarning } from './timer.js';
import { layout, ticks, half } from './layout.js';
import { ACCENTS, DEFAULTS, TICKS, merge, encode, resolve, parsePresets } from './settings.js';
import { SETTINGS_KEY, saveExam, loadExam, clearExam } from './store.js';
import { fsToggle, installed } from './fullscreen.js';

const app = document.getElementById('app');
const root = document.documentElement;
const store = (() => { try { return window.localStorage; } catch { return { getItem: () => null, setItem() {}, removeItem() {} }; } })();

/* ---------- helpers ---------- */
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const u = (n) => `calc(var(--u) * ${n})`;
const box = (r) => `left:${u(r.x)};top:${u(r.y)};width:${u(r.w)};height:${u(r.h)};`;

const ICON = {
  play: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M7 3.5v17a1 1 0 0 0 1.5.86l14-8.5a1 1 0 0 0 0-1.72l-14-8.5A1 1 0 0 0 7 3.5z"/></svg>',
  pause: '<svg viewBox="0 0 24 24"><rect x="4" y="3" width="6" height="18" rx="1" fill="currentColor"/><rect x="14" y="3" width="6" height="18" rx="1" fill="currentColor"/></svg>',
  stop: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2" fill="currentColor"/></svg>' +
    '<svg class="ring" viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="none" stroke="currentColor" stroke-width="4" opacity=".35"/>' +
    '<circle class="prog" cx="50" cy="50" r="44" fill="none" stroke="var(--red)" stroke-width="7" stroke-linecap="round" stroke-dasharray="0 400" transform="rotate(-90 50 50)"/></svg>',
  minus: '<svg class="sg" viewBox="0 0 10 10"><rect x="0" y="3.6" width="10" height="2.8" fill="currentColor"/></svg>',
  plus: '<svg class="sg" viewBox="0 0 10 10"><rect x="0" y="3.6" width="10" height="2.8" fill="currentColor"/><rect x="3.6" y="0" width="2.8" height="10" fill="currentColor"/></svg>',
  check: '<svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" d="M4 12.5l5.5 5.5L20 6.5"/></svg>',
  fsOn: '<svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" d="M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6"/></svg>',
  fsOff: '<svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" d="M9 3v6H3M21 9h-6V3M15 21v-6h6M3 15h6v6"/></svg>',
  gear: '<svg viewBox="0 0 24 24"><path fill="currentColor" fill-rule="evenodd" d="M10.3 1.5h3.4l.5 2.7 1.7.7 2.3-1.6 2.4 2.4-1.6 2.3.7 1.7 2.8.5v3.4l-2.8.5-.7 1.7 1.6 2.3-2.4 2.4-2.3-1.6-1.7.7-.5 2.8h-3.4l-.5-2.8-1.7-.7-2.3 1.6-2.4-2.4 1.6-2.3-.7-1.7-2.8-.5v-3.4l2.8-.5.7-1.7-1.6-2.3 2.4-2.4 2.3 1.6 1.7-.7zM12 8.2a3.8 3.8 0 1 0 0 7.6 3.8 3.8 0 0 0 0-7.6z"/></svg>',
};
const adjBtn = (d) => `<button class="btn" data-d="${d}" aria-label="${d > 0 ? '+' : '−'}${Math.abs(d)}">${d < 0 ? ICON.minus : ICON.plus}<b>${Math.abs(d)}</b></button>`;

/* ---------- state ---------- */
let settings = loadSettings();
let exam = loadExam(store);
let view = exam ? 'exam' : 'setup'; // 'exam' | 'setup' | 'settings'
let selected = settings.duration;
let tickTimer = 0;

function loadSettings() {
  let stored = null;
  try { stored = JSON.parse(store.getItem(SETTINGS_KEY)); } catch { /* ignore */ }
  const s = resolve(stored, location.hash);
  persistSettings(s);
  return s;
}
function persistSettings(s) {
  try { store.setItem(SETTINGS_KEY, JSON.stringify(s)); } catch { /* ignore */ }
  const h = encode(s);
  history.replaceState(null, '', h ? '#' + h : location.pathname + location.search);
}
function setSettings(patch) {
  settings = merge(settings, patch);
  persistSettings(settings);
  applyTheme();
}
function applyTheme() {
  root.classList.toggle('light', settings.theme === 'light');
  const a = ACCENTS[settings.accent];
  root.style.setProperty('--accent', settings.theme === 'light' ? a.light : a.dark);
  document.querySelector('meta[name="theme-color"]').content = settings.theme === 'light' ? '#ffffff' : '#000000';
}
function setUnit() {
  const w = window.innerWidth, h = window.innerHeight;
  root.style.setProperty('--u', Math.min(w, h) / 100 + 'px');
}
const saveE = () => saveExam(store, exam);

/* ---------- fullscreen and wake lock ---------- */
const fsState = () => ({
  enabled: !!document.fullscreenEnabled,
  active: !!document.fullscreenElement,
  displayFull: ['fullscreen', 'standalone'].some((m) => matchMedia(`(display-mode: ${m})`).matches),
});
const standalone = () => installed(fsState());
// Fullscreen only through the toggle. Absent when installed or unsupported; always there to exit.
const fsAvailable = () => fsToggle(fsState()) !== null;
function toggleFullscreen() {
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  else root.requestFullscreen({ navigationUI: 'hide' }).catch(() => {});
}
function fsButton(cls) {
  const b = el('button', cls);
  b.dataset.act = 'fs';
  syncFs(b);
  return b;
}
function syncFs(b) {
  const full = fsToggle(fsState()) === 'exit';
  b.innerHTML = full ? ICON.fsOff : ICON.fsOn;
  b.setAttribute('aria-label', full ? 'Exit full screen' : 'Full screen');
}
document.addEventListener('fullscreenchange', () => document.querySelectorAll('[data-act=fs]').forEach(syncFs));
// Wake lock: only in secure contexts (https, localhost). Missing or refused → hint on Setup.
let lock = null;
let lockFailed = false;
async function holdLock() {
  if (lock || !('wakeLock' in navigator)) return;
  try {
    lock = await navigator.wakeLock.request('screen');
    lockFailed = false;
    lock.addEventListener('release', () => { lock = null; });
  } catch { if (document.visibilityState === 'visible') lockFailed = true; /* battery saver, policy */ }
}
/** Resolves true when the screen can be kept on. Setup probes with a short request. */
async function canHoldLock() {
  if (!('wakeLock' in navigator)) return false;
  if (lockFailed) return false;
  try { const l = await navigator.wakeLock.request('screen'); l.release().catch(() => {}); return true; }
  catch { return document.visibilityState !== 'visible'; }
}
function releaseLock() { if (lock) { lock.release().catch(() => {}); lock = null; } }
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') { if (view === 'exam') holdLock(); tick(); }
});

/* ---------- screens ---------- */
function show(next) {
  view = next;
  clearTimeout(tickTimer);
  app.replaceChildren();
  if (view === 'exam') { buildExam(minutes(exam, Date.now())); holdLock(); tick(); }
  else { releaseLock(); view === 'setup' ? buildSetup() : buildSettings(); }
}

/* ----- exam ----- */
let X = null; // handles of the exam DOM
let hideTimer = 0;

function buildExam(shown) {
  const L = layout(window.innerWidth, window.innerHeight, String(Math.round(exam.total / MIN)).length, String(shown).length);
  const screen = el('div', 'screen exam');
  const num = el('div', 'num', '<span></span>');
  num.style.cssText = box(L.num) + `font-size:${u(L.fs)}`;
  const bar = el('div', 'bar');
  bar.style.cssText = box(L.bar);
  const side = L.arr === 'side';
  const fill = el('i', 'fill');
  fill.style.cssText = side ? 'left:0;right:0;bottom:0' : 'top:0;bottom:0;left:0';
  bar.append(fill);
  const along = (pos, th) => side
    ? `left:0;right:0;bottom:calc(${pos * 100}% - ${u(th / 2)});height:${u(th)};`
    : `top:0;bottom:0;left:calc(${pos * 100}% - ${u(th / 2)});width:${u(th)};`;
  const totalMin = exam.total / MIN;
  const marks = ticks(totalMin, settings.ticks).map((r) => {
    const p = r / totalMin, a = along(p, 1.1);
    const cut = el('i', 'cut'); cut.style.cssText = a;
    const s1 = el('i', 'stub'); s1.style.cssText = a + (side ? 'right:auto;width:24%' : 'bottom:auto;height:24%');
    const s2 = el('i', 'stub'); s2.style.cssText = a + (side ? 'left:auto;width:24%' : 'top:auto;height:24%');
    bar.append(cut, s1, s2);
    return { r, cut, stubs: [s1, s2] };
  });
  const notch = el('i', 'half'); notch.style.cssText = along(half(totalMin) / totalMin, 2.2);
  bar.append(notch);

  const pill = el('div', 'pill');
  pill.innerHTML = [-5, -1].map(adjBtn).join('') +
    `<button class="btn primary" data-act="toggle"></button>` +
    [1, 5].map(adjBtn).join('') +
    `<button class="btn stop" data-act="stop" aria-label="Hold to stop">${ICON.stop}</button>`;
  if (fsAvailable()) pill.prepend(fsButton('btn fs'));
  screen.append(num, bar, pill);
  app.append(screen);
  X = { screen, num, numSpan: num.firstChild, fill, side, marks, pill, toggle: pill.querySelector('[data-act=toggle]'), total: exam.total, spacing: settings.ticks, digits: String(shown).length, shown: null };
  wirePill(screen, pill);
  if (pendingReveal) { revealPill(); pendingReveal = false; }
}
let pendingReveal = false;

function revealPill() { X.pill.classList.add('on'); clearTimeout(hideTimer); hideTimer = setTimeout(hidePill, 5000); }
function hidePill() { clearTimeout(hideTimer); X && X.pill.classList.remove('on'); }

function wirePill(screen, pill) {
  screen.addEventListener('pointerdown', (ev) => {
    if (pill.contains(ev.target)) { if (pill.classList.contains('on')) revealPill(); return; }
    if (pill.classList.contains('on')) hidePill();
    else revealPill();
  });
  pill.addEventListener('click', (ev) => {
    const b = ev.target.closest('button');
    if (!b || !pill.classList.contains('on')) return;
    revealPill();
    const now = Date.now();
    if (b.dataset.d) exam = adjust(exam, Number(b.dataset.d), now);
    else if (b.dataset.act === 'fs') { toggleFullscreen(); return; }
    else if (b.dataset.act === 'toggle') exam = exam.state === 'running' ? pause(exam, now) : start(exam, now);
    else return;
    saveE();
    update();
  });
  // hold to stop: 1 s, ring shows progress, release cancels
  const stop = pill.querySelector('.stop'), prog = stop.querySelector('.prog');
  const C = 2 * Math.PI * 44;
  let t0 = 0, raf = 0;
  const reset = () => { cancelAnimationFrame(raf); t0 = 0; prog.setAttribute('stroke-dasharray', '0 400'); };
  const step = () => {
    const p = Math.min(1, (performance.now() - t0) / 1000);
    prog.setAttribute('stroke-dasharray', `${p * C} 400`);
    if (p >= 1) { reset(); endExam(); return; }
    raf = requestAnimationFrame(step);
  };
  stop.addEventListener('pointerdown', (ev) => { ev.stopPropagation(); revealPill(); t0 = performance.now(); raf = requestAnimationFrame(step); });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach((n) => stop.addEventListener(n, reset));
  stop.addEventListener('contextmenu', (ev) => ev.preventDefault());
}

function endExam() {
  exam = null;
  clearExam(store);
  selected = settings.duration;
  hidePill();
  show('setup');
}

/** Redraw what changes: number, colours, fill, ticks, buttons. */
function update() {
  if (view !== 'exam' || !X) return;
  const now = Date.now();
  const mins = minutes(exam, now);
  if (exam.total !== X.total || settings.ticks !== X.spacing || String(mins).length !== X.digits) {
    const was = X.pill.classList.contains('on');
    app.replaceChildren(); buildExam(mins);
    if (was) revealPill();
  }
  const zero = isZero(exam, now);
  const rem = remaining(exam, now);
  const warn = isWarning(exam, now, settings.warn);
  const hollow = exam.state !== 'running';
  const s = X.screen;
  s.classList.toggle('zero', zero);
  s.classList.toggle('warn', warn);
  X.num.classList.toggle('hollow', hollow);
  if (X.shown !== mins) { X.numSpan.textContent = mins; X.shown = mins; }
  const f = Math.min(1, rem / exam.total) * 100;
  X.fill.style[X.side ? 'height' : 'width'] = f + '%';
  const remMin = rem / MIN;
  for (const m of X.marks) {
    const passed = m.r >= remMin;
    m.cut.hidden = passed;
    m.stubs.forEach((i) => { i.hidden = !passed; });
  }
  const icon = exam.state === 'running' ? ICON.pause : ICON.play;
  if (X.toggle.dataset.icon !== icon) { X.toggle.innerHTML = icon; X.toggle.dataset.icon = icon; }
  X.toggle.setAttribute('aria-label', exam.state === 'running' ? 'Pause' : 'Start');
  X.toggle.disabled = zero;
}

function tick() {
  clearTimeout(tickTimer);
  if (view !== 'exam') return;
  update();
  tickTimer = setTimeout(tick, 1000 - (Date.now() % 1000) + 5);
}

/* ----- setup ----- */
function buildSetup() {
  const land = window.innerWidth > window.innerHeight;
  const screen = el('div', 'screen setup ' + (land ? 'land' : 'portrait'));
  const chips = el('div', 'chips');
  const n = el('div', 'n');
  const unit = el('div', 'unit', 'minutes');
  const dial = el('div', 'dial');
  const keys = el('div', 'keys', [-5, -1, 1, 5].map(adjBtn).join(''));
  const go = el('button', 'go', ICON.check); go.setAttribute('aria-label', 'Confirm');
  const gear = el('button', 'gear corner', ICON.gear); gear.setAttribute('aria-label', 'Settings');
  const num = el('div', 'dial-n');
  num.append(n);
  const refresh = () => {
    n.textContent = selected;
    n.className = 'n' + (String(selected).length > 2 ? ' wide' : '');
    chips.querySelectorAll('.chip').forEach((c) => c.classList.toggle('on', Number(c.dataset.v) === selected));
  };
  chips.innerHTML = settings.presets.map((v) => `<button class="chip" data-v="${v}"><b>${v}</b></button>`).join('');
  if (land) {
    const [m5, m1, p1, p5] = [...keys.children];
    dial.append(m5, m1, n, p1, p5);
    screen.append(chips, dial, unit, go, gear);
  } else {
    dial.append(n);
    screen.append(chips, dial, unit, keys, go, gear);
  }
  if (fsAvailable()) { const f = fsButton('fsbtn corner'); screen.append(f); f.addEventListener('click', toggleFullscreen); }
  canHoldLock().then((ok) => { if (!ok && screen.isConnected) screen.append(el('p', 'hint', 'Screen may sleep: set the screen timeout manually')); });
  app.append(screen);
  chips.addEventListener('click', (e) => { const c = e.target.closest('.chip'); if (c) { selected = Number(c.dataset.v); refresh(); } });
  screen.querySelectorAll('[data-d]').forEach((b) => b.addEventListener('click', () => {
    selected = Math.min(999, Math.max(1, selected + Number(b.dataset.d)));
    refresh();
  }));
  go.addEventListener('click', () => {
    exam = create(selected);
    saveE();
    pendingReveal = true;
    show('exam');
  });
  gear.addEventListener('click', () => show('settings'));
  refresh();
}

/* ----- settings ----- */
const ACCENT_NAMES = Object.keys(ACCENTS);
function buildSettings() {
  const wrap = el('div', 'settings');
  const row = (label, help, ctl) => {
    const r = el('div', 'f');
    r.append(el('div', '', `<span>${label}</span>${help ? `<small>${help}</small>` : ''}`), ctl);
    return r;
  };
  const input = (cls, attrs, value, onInput) => {
    const i = el('input', 'in ' + cls);
    Object.entries(attrs).forEach(([k, v]) => i.setAttribute(k, v));
    i.value = value;
    i.addEventListener('input', () => onInput(i));
    return i;
  };
  const segment = (items, current, onPick) => {
    const s = el('div', 'seg');
    items.forEach(([label, val]) => {
      const b = el('button', '', label);
      b.dataset.v = val;
      b.addEventListener('click', () => { onPick(val); sync(); });
      s.append(b);
    });
    s.sync = () => s.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === String(current()))));
    return s;
  };
  const link = el('div', 'link');
  const syncs = [];
  const sync = () => { const h = encode(settings); link.textContent = location.origin + location.pathname + (h ? '#' + h : ''); syncs.forEach((f) => f()); };

  const head = el('h1', '', '<span>Settings</span>');
  const close = el('button', '', '✕'); close.setAttribute('aria-label', 'Close');
  close.addEventListener('click', () => { selected = settings.duration; show('setup'); });
  head.append(close);

  const presets = input('', { type: 'text', inputmode: 'numeric', 'aria-label': 'Presets' }, settings.presets.join(', '), (i) => {
    const before = settings.presets.join(',');
    const v = parsePresets(i.value);
    i.classList.toggle('bad', !v);
    if (v) { setSettings({ presets: v }); if (before !== v.join(',')) sync(); }
  });
  const dur = input('short', { type: 'number', min: 1, max: 999, inputmode: 'numeric', 'aria-label': 'Default duration' }, settings.duration, (i) => numField(i, 'duration', 1, 999));
  const warn = input('short', { type: 'number', min: 0, max: 999, inputmode: 'numeric', 'aria-label': 'Warning' }, settings.warn, (i) => numField(i, 'warn', 0, 999));
  function numField(i, key, min, max) {
    const n = Number(i.value);
    const ok = i.value !== '' && Number.isInteger(n) && n >= min && n <= max;
    i.classList.toggle('bad', !ok);
    if (ok) { setSettings({ [key]: n }); sync(); }
  }
  const ticksSeg = segment(TICKS.map((t) => [t === 'auto' ? 'Auto' : t, t]), () => settings.ticks, (v) => setSettings({ ticks: v }));
  const themeSeg = segment([['Dark', 'dark'], ['Light', 'light']], () => settings.theme, (v) => setSettings({ theme: v }));
  const sw = el('div', 'sw');
  ACCENT_NAMES.forEach((name) => {
    const b = el('button'); b.dataset.v = name; b.setAttribute('aria-label', name);
    b.style.background = ACCENTS[name].dark;
    b.addEventListener('click', () => { setSettings({ accent: name }); sync(); });
    sw.append(b);
  });
  sw.sync = () => sw.querySelectorAll('button').forEach((b) => {
    b.style.background = ACCENTS[b.dataset.v][settings.theme];
    b.setAttribute('aria-pressed', String(b.dataset.v === settings.accent));
  });
  syncs.push(ticksSeg.sync, themeSeg.sync, sw.sync);

  const copy = el('button', '', 'Copy link');
  const reset = el('button', '', 'Reset to defaults');
  const acts = el('div', 'seg'); acts.append(copy, reset);
  acts.style.marginTop = u(1.2);
  copy.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(link.textContent); copy.textContent = 'Copied'; }
    catch { copy.textContent = 'Select and copy above'; }
    setTimeout(() => { copy.textContent = 'Copy link'; }, 1500);
  });
  reset.addEventListener('click', () => {
    settings = merge(DEFAULTS, {});
    persistSettings(settings);
    applyTheme();
    presets.value = settings.presets.join(', '); dur.value = settings.duration; warn.value = settings.warn;
    wrap.querySelectorAll('.bad').forEach((i) => i.classList.remove('bad'));
    sync();
  });
  const linkBox = el('div'); linkBox.append(link, acts);

  const checks = el('div', 'checks');
  deviceChecks().then((items) => { checks.innerHTML = items.map(([ok, text]) => `<span>${ok ? '●' : '○'} ${text}</span>`).join(''); });

  wrap.append(
    head,
    row('Presets', 'Minutes, shown on the setup screen. Up to 6.', presets),
    row('Default duration', 'Selected when the app opens.', dur),
    row('Warning', 'Amber for the last … minutes, at most a sixth of the exam. 0 = off.', warn),
    row('Milestone ticks', 'Auto picks 15, 10 or 5 minutes.', ticksSeg),
    row('Theme', '', themeSeg),
    row('Accent', 'Half-time mark and start button.', sw),
    row('Link to this setup', 'Bookmark it or share it.', linkBox),
    checks,
  );
  app.append(wrap);
  sync();
}

async function deviceChecks() {
  let offline = false;
  if ('serviceWorker' in navigator) { try { offline = !!(await navigator.serviceWorker.getRegistration())?.active; } catch { /* ignore */ } }
  return [
    [offline, offline ? 'Offline ready' : 'Offline not ready yet. Reload once online'],
    ['wakeLock' in navigator, 'wakeLock' in navigator ? 'Screen stays awake' : 'Screen may sleep. No wake lock here'],
    [!!document.fullscreenEnabled, document.fullscreenEnabled ? 'Full screen' : 'No full screen here'],
    [standalone(), standalone() ? 'Installed' : 'Not installed. Use “Add to Home screen”'],
  ];
}

/* ---------- boot ---------- */
window.addEventListener('resize', () => { setUnit(); if (view !== 'settings') show(view); });
window.addEventListener('hashchange', () => {
  if (location.hash.slice(1) === encode(settings)) return;
  settings = resolve(settings, location.hash);
  persistSettings(settings);
  applyTheme();
  selected = settings.duration;
  show(view);
});
window.addEventListener('pageshow', () => { if (view === 'exam') tick(); });

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});

setUnit();
applyTheme();
show(view);
