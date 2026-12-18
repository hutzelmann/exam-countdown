// DOM helpers, icons and the fullscreen button shared by the screens.
import { fsToggle, installed } from './fullscreen.js';

const root = document.documentElement;
export const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
export const u = (n) => `calc(var(--u) * ${n})`;
export const box = (r) => `left:${u(r.x)};top:${u(r.y)};width:${u(r.w)};height:${u(r.h)};`;

export const ICON = {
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
export const adjBtn = (d) => `<button class="btn" data-d="${d}" aria-label="${d > 0 ? '+' : '−'}${Math.abs(d)}">${d < 0 ? ICON.minus : ICON.plus}<b>${Math.abs(d)}</b></button>`;

/* fullscreen: only through the toggle. Absent when installed or unsupported; always there to exit. */
const fsState = () => ({
  enabled: !!document.fullscreenEnabled,
  active: !!document.fullscreenElement,
  displayFull: ['fullscreen', 'standalone'].some((m) => matchMedia(`(display-mode: ${m})`).matches),
});
export const standalone = () => installed(fsState());
export const fsAvailable = () => fsToggle(fsState()) !== null;
export function toggleFullscreen() {
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  else root.requestFullscreen({ navigationUI: 'hide' }).catch(() => {});
}
export function fsButton(cls) {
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
