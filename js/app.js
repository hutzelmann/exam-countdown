// Boot: unit size, screens, global events, service worker.
import { encode, resolve } from './settings.js';
import { ctx, persistSettings, applyTheme } from './state.js';
import { holdLock, releaseLock } from './wakelock.js';
import { openExam, closeExam, tick } from './exam.js';
import { buildSetup } from './setup.js';
import { buildSettings } from './settings-view.js';

const root = document.documentElement;

function setUnit() {
  root.style.setProperty('--u', Math.min(window.innerWidth, window.innerHeight) / 100 + 'px');
}

function show(next, { reveal = false } = {}) {
  ctx.view = next;
  closeExam();
  ctx.app.replaceChildren();
  if (next === 'exam') { openExam(reveal); holdLock(); }
  else { releaseLock(); next === 'setup' ? buildSetup() : buildSettings(); }
}
ctx.show = show;

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && ctx.view === 'exam') { holdLock(); tick(); }
});
window.addEventListener('resize', () => { setUnit(); if (ctx.view !== 'settings') show(ctx.view); });
window.addEventListener('hashchange', () => {
  if (location.hash.slice(1) === encode(ctx.settings)) return;
  ctx.settings = resolve(ctx.settings, location.hash);
  persistSettings(ctx.settings);
  applyTheme();
  ctx.selected = ctx.settings.duration;
  show(ctx.view);
});

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});

setUnit();
applyTheme();
show(ctx.view);
