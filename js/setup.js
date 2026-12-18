// Setup: presets, duration, confirm, gear, fullscreen toggle.
import { create } from './timer.js';
import { ctx, saveE } from './state.js';
import { el, ICON, adjBtn, fsAvailable, fsButton, toggleFullscreen } from './ui.js';
import { canHoldLock } from './wakelock.js';

export function buildSetup() {
  const land = window.innerWidth > window.innerHeight;
  const screen = el('div', 'screen setup ' + (land ? 'land' : 'portrait'));
  const chips = el('div', 'chips');
  const n = el('div', 'n');
  const unit = el('div', 'unit', 'minutes');
  const dial = el('div', 'dial');
  const keys = el('div', 'keys', [-5, -1, 1, 5].map(adjBtn).join(''));
  const go = el('button', 'go', ICON.check); go.setAttribute('aria-label', 'Confirm');
  const gear = el('button', 'gear corner', ICON.gear); gear.setAttribute('aria-label', 'Settings');
  const refresh = () => {
    n.textContent = ctx.selected;
    n.className = 'n' + (String(ctx.selected).length > 2 ? ' wide' : '');
    chips.querySelectorAll('.chip').forEach((c) => c.classList.toggle('on', Number(c.dataset.v) === ctx.selected));
  };
  chips.innerHTML = ctx.settings.presets.map((v) => `<button class="chip" data-v="${v}"><b>${v}</b></button>`).join('');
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
  ctx.app.append(screen);
  chips.addEventListener('click', (e) => { const c = e.target.closest('.chip'); if (c) { ctx.selected = Number(c.dataset.v); refresh(); } });
  screen.querySelectorAll('[data-d]').forEach((b) => b.addEventListener('click', () => {
    ctx.selected = Math.min(999, Math.max(1, ctx.selected + Number(b.dataset.d)));
    refresh();
  }));
  go.addEventListener('click', () => {
    ctx.exam = create(ctx.selected);
    saveE();
    ctx.show('exam', { reveal: true });
  });
  gear.addEventListener('click', () => ctx.show('settings'));
  refresh();
}
