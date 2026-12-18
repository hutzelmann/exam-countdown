// Exam screen: number, bar, control pill, tick loop.
import { MIN, start, pause, adjust, remaining, minutes, isZero, isWarning } from './timer.js';
import { layout, ticks } from './layout.js';
import { clearExam } from './store.js';
import { ctx, store, saveE } from './state.js';
import { el, u, box, ICON, adjBtn, fsAvailable, fsButton, toggleFullscreen } from './ui.js';
import { keepAwake } from './wakelock.js';

const AWAKE_AFTER_ZERO = 5 * MIN; // then the device's own screen timeout applies

let X = null; // handles of the exam DOM
let hideTimer = 0;
let tickTimer = 0;

/** Show the exam screen; `reveal` shows the controls at once. */
export function openExam(reveal = false) {
  buildExam(minutes(ctx.exam, Date.now()), reveal);
  tick();
}
export function closeExam() { clearTimeout(tickTimer); clearTimeout(hideTimer); X = null; }

/** On resize: rebuild only when the layout changes; the controls stay as they were. */
export function refitExam() {
  if (!X) return;
  if (JSON.stringify(fitFor(X.shown ?? minutes(ctx.exam, Date.now()))) !== X.key) { rebuild(); update(); }
}

const fitFor = (shown) => layout(window.innerWidth, window.innerHeight, String(Math.round(ctx.exam.total / MIN)).length, String(shown).length);

/** Rebuild for the current exam; keep the controls shown and their hide timer running. */
function rebuild() {
  const on = X.pill.classList.contains('on');
  ctx.app.replaceChildren();
  buildExam(minutes(ctx.exam, Date.now()));
  if (on) X.pill.classList.add('on');
}

function buildExam(shown, reveal) {
  const L = fitFor(shown);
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
  const totalMin = ctx.exam.total / MIN;
  const marks = ticks(totalMin, ctx.settings.ticks).map((r) => {
    const p = r / totalMin, a = along(p, 1.1);
    const cut = el('i', 'cut'); cut.style.cssText = a;
    const s1 = el('i', 'stub'); s1.style.cssText = a + (side ? 'right:auto;width:24%' : 'bottom:auto;height:24%');
    const s2 = el('i', 'stub'); s2.style.cssText = a + (side ? 'left:auto;width:24%' : 'top:auto;height:24%');
    bar.append(cut, s1, s2);
    return { r, cut, stubs: [s1, s2] };
  });
  const notch = el('i', 'half'); notch.style.cssText = along(0.5, 2.2);
  bar.append(notch);

  const pill = el('div', 'pill');
  pill.innerHTML = [-5, -1].map(adjBtn).join('') +
    `<button class="btn primary" data-act="toggle"></button>` +
    [1, 5].map(adjBtn).join('') +
    `<button class="btn stop" data-act="stop" aria-label="Hold to stop">${ICON.stop}</button>`;
  if (fsAvailable()) pill.prepend(fsButton('btn fs'));
  screen.append(num, bar, pill);
  ctx.app.append(screen);
  X = { key: JSON.stringify(L), screen, num, numSpan: num.firstChild, fill, side, marks, pill, toggle: pill.querySelector('[data-act=toggle]'), total: ctx.exam.total, spacing: ctx.settings.ticks, digits: String(shown).length, shown: null };
  wirePill(screen, pill);
  if (reveal) revealPill();
}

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
    if (b.dataset.d) ctx.exam = adjust(ctx.exam, Number(b.dataset.d), now);
    else if (b.dataset.act === 'fs') { toggleFullscreen(); return; }
    else if (b.dataset.act === 'toggle') ctx.exam = ctx.exam.state === 'running' ? pause(ctx.exam, now) : start(ctx.exam, now);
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
  ctx.exam = null;
  clearExam(store);
  ctx.selected = ctx.settings.duration;
  hidePill();
  ctx.show('setup');
}

/** Redraw what changes: number, colours, fill, ticks, buttons. */
function update() {
  if (ctx.view !== 'exam' || !X) return;
  const now = Date.now();
  const mins = minutes(ctx.exam, now);
  if (ctx.exam.total !== X.total || ctx.settings.ticks !== X.spacing || String(mins).length !== X.digits) rebuild();
  const zero = isZero(ctx.exam, now);
  keepAwake(!zero || now - ctx.exam.endAt < AWAKE_AFTER_ZERO);
  const rem = remaining(ctx.exam, now);
  const warn = isWarning(ctx.exam, now, ctx.settings.warn);
  const hollow = ctx.exam.state !== 'running';
  const s = X.screen;
  s.classList.toggle('zero', zero);
  s.classList.toggle('warn', warn);
  X.num.classList.toggle('hollow', hollow);
  if (X.shown !== mins) { X.numSpan.textContent = mins; X.shown = mins; }
  const f = Math.min(1, rem / ctx.exam.total) * 100;
  X.fill.style[X.side ? 'height' : 'width'] = f + '%';
  const remMin = rem / MIN;
  for (const m of X.marks) {
    const passed = m.r >= remMin;
    m.cut.hidden = passed;
    m.stubs.forEach((i) => { i.hidden = !passed; });
  }
  const icon = ctx.exam.state === 'running' ? ICON.pause : ICON.play;
  if (X.toggle.dataset.icon !== icon) { X.toggle.innerHTML = icon; X.toggle.dataset.icon = icon; }
  X.toggle.setAttribute('aria-label', ctx.exam.state === 'running' ? 'Pause' : 'Start');
  X.toggle.disabled = zero;
}

export function tick() {
  clearTimeout(tickTimer);
  if (ctx.view !== 'exam') return;
  update();
  tickTimer = setTimeout(tick, 1000 - (Date.now() % 1000) + 5);
}
