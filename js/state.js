// Shared state: settings, the exam and the current screen. app.js sets `show` at boot.
import { ACCENTS, merge, encode, resolve } from './settings.js';
import { SETTINGS_KEY, saveExam, loadExam } from './store.js';

const root = document.documentElement;
export const store = (() => { try { return window.localStorage; } catch { return { getItem: () => null, setItem() {}, removeItem() {} }; } })();

export const ctx = {
  app: document.getElementById('app'),
  settings: loadSettings(),
  exam: loadExam(store),
  view: 'setup', // 'exam' | 'setup' | 'settings'
  selected: 0, // duration chosen on Setup
  show: (view, opts) => {}, // eslint-disable-line no-unused-vars
};
ctx.view = ctx.exam ? 'exam' : 'setup';
ctx.selected = ctx.settings.duration;

export const saveE = () => saveExam(store, ctx.exam);

function loadSettings() {
  let stored = null;
  try { stored = JSON.parse(store.getItem(SETTINGS_KEY)); } catch { /* ignore */ }
  const s = resolve(stored, location.hash);
  persistSettings(s);
  return s;
}
export function persistSettings(s) {
  try { store.setItem(SETTINGS_KEY, JSON.stringify(s)); } catch { /* ignore */ }
  const h = encode(s);
  history.replaceState(null, '', h ? '#' + h : location.pathname + location.search);
}
export function setSettings(patch) {
  ctx.settings = merge(ctx.settings, patch);
  persistSettings(ctx.settings);
  applyTheme();
}
export function applyTheme() {
  const s = ctx.settings;
  root.classList.toggle('light', s.theme === 'light');
  const a = ACCENTS[s.accent];
  root.style.setProperty('--accent', s.theme === 'light' ? a.light : a.dark);
  document.querySelector('meta[name="theme-color"]').content = s.theme === 'light' ? '#ffffff' : '#000000';
}
