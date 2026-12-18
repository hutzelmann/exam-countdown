// Settings screen and device check.
import { ACCENTS, DEFAULTS, TICKS, merge, encode, parsePresets } from './settings.js';
import { ctx, setSettings, persistSettings, applyTheme } from './state.js';
import { el, u, standalone } from './ui.js';
import { maySleep } from './wakelock.js';

const ACCENT_NAMES = Object.keys(ACCENTS);
export function buildSettings() {
  const wrap = el('div', 'settings');
  // An input sits in its <label>; button groups are named groups.
  let ids = 0;
  const row = (label, help, ctl) => {
    const text = el('span', '', `<span>${label}</span>${help ? `<small>${help}</small>` : ''}`);
    if (ctl.tagName === 'INPUT') { const r = el('label', 'f'); r.append(text, ctl); return r; }
    const r = el('div', 'f');
    text.id = `f${++ids}`;
    r.setAttribute('role', 'group');
    r.setAttribute('aria-labelledby', text.id);
    r.append(text, ctl);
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
  const sync = () => { const h = encode(ctx.settings); link.textContent = location.origin + location.pathname + (h ? '#' + h : ''); syncs.forEach((f) => f()); };

  const head = el('h1', '', '<span>Settings</span>');
  const close = el('button', '', '✕'); close.setAttribute('aria-label', 'Close');
  close.addEventListener('click', () => { ctx.selected = ctx.settings.duration; ctx.show('setup'); });
  head.append(close);

  const presets = input('', { type: 'text', inputmode: 'numeric' }, ctx.settings.presets.join(', '), (i) => {
    const before = ctx.settings.presets.join(',');
    const v = parsePresets(i.value);
    i.classList.toggle('bad', !v);
    if (v) { setSettings({ presets: v }); if (before !== v.join(',')) sync(); }
  });
  const dur = input('short', { type: 'number', min: 1, max: 999, inputmode: 'numeric' }, ctx.settings.duration, (i) => numField(i, 'duration', 1, 999));
  const warn = input('short', { type: 'number', min: 0, max: 999, inputmode: 'numeric' }, ctx.settings.warn, (i) => numField(i, 'warn', 0, 999));
  function numField(i, key, min, max) {
    const n = Number(i.value);
    const ok = i.value !== '' && Number.isInteger(n) && n >= min && n <= max;
    i.classList.toggle('bad', !ok);
    if (ok) { setSettings({ [key]: n }); sync(); }
  }
  const ticksSeg = segment(TICKS.map((t) => [t === 'auto' ? 'Auto' : t, t]), () => ctx.settings.ticks, (v) => setSettings({ ticks: v }));
  const themeSeg = segment([['Dark', 'dark'], ['Light', 'light']], () => ctx.settings.theme, (v) => setSettings({ theme: v }));
  const sw = el('div', 'sw');
  ACCENT_NAMES.forEach((name) => {
    const b = el('button'); b.dataset.v = name; b.setAttribute('aria-label', name);
    b.style.background = ACCENTS[name].dark;
    b.addEventListener('click', () => { setSettings({ accent: name }); sync(); });
    sw.append(b);
  });
  sw.sync = () => sw.querySelectorAll('button').forEach((b) => {
    b.style.background = ACCENTS[b.dataset.v][ctx.settings.theme];
    b.setAttribute('aria-pressed', String(b.dataset.v === ctx.settings.accent));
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
    ctx.settings = merge(DEFAULTS, {});
    persistSettings(ctx.settings);
    applyTheme();
    presets.value = ctx.settings.presets.join(', '); dur.value = ctx.settings.duration; warn.value = ctx.settings.warn;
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
  ctx.app.append(wrap);
  sync();
}

async function deviceChecks() {
  let offline = false;
  if ('serviceWorker' in navigator) { try { offline = !!(await navigator.serviceWorker.getRegistration())?.active; } catch { /* ignore */ } }
  return [
    [offline, offline ? 'Offline ready' : 'Offline not ready yet. Reload once online'],
    (await maySleep()) ? [false, 'Screen may sleep. Set the screen timeout manually'] : [true, 'Screen stays awake'],
    [!!document.fullscreenEnabled, document.fullscreenEnabled ? 'Full screen' : 'No full screen here'],
    [standalone(), standalone() ? 'Installed' : 'Not installed. Use “Add to Home screen”'],
  ];
}
