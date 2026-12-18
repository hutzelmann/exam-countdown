import test from 'node:test';
import assert from 'node:assert/strict';
import { fit, layout } from '../js/layout.js';

const near = (a, b, tol = 0.6) => assert.ok(Math.abs(a - b) <= tol, `${a} vs ${b}`);

test('16:10 landscape, 2 digits: bar at the side, digits 92u', () => {
  const L = fit(1280, 800, 2);
  assert.equal(L.arr, 'side');
  near(L.num.h, 92);
  near(L.bar.w, 20.6);
  near(L.bar.h, 92);
});

test('10:16 portrait, 2 digits: bar below, digits 67u, bar 24u, equal space above and below', () => {
  const L = fit(800, 1280, 2);
  assert.equal(L.arr, 'below');
  near(L.num.h, 67);
  near(L.bar.h, 24);
  const top = L.num.y, bottom = 160 - (L.bar.y + L.bar.h);
  near(top, bottom, 0.01);
  near(top, 32);
});

test('16:10 landscape, 3 digits: bar below, digits 72u', () => {
  const L = fit(1280, 800, 3);
  assert.equal(L.arr, 'below');
  near(L.num.h, 72);
  near(L.bar.h, 15);
});

test('bar thickness stays within 14u–24u', () => {
  for (const [w, h] of [[1280, 800], [800, 1280], [1920, 1080], [1080, 1920], [1024, 768]]) {
    for (const d of [1, 2, 3]) {
      const L = fit(w, h, d);
      const t = L.arr === 'side' ? L.bar.w : L.bar.h;
      assert.ok(t >= 13.99 && t <= 24.01, `${w}x${h}/${d}: ${t}`);
    }
  }
});

test('10 → 9 in portrait: digit doubles, bar to the bottom edge, 14u', () => {
  const two = layout(800, 1280, 2, 2), one = layout(800, 1280, 2, 1);
  near(one.num.h, 133, 1);
  near(one.num.h / two.num.h, 2, 0.05);
  near(one.bar.h, 14);
  near(160 - (one.bar.y + one.bar.h), 4, 0.01);
});

test('10 → 9 in landscape: identical to the two-digit layout', () => {
  assert.deepEqual(layout(1280, 800, 2, 1), layout(1280, 800, 2, 2));
});

test('below ten nothing moves again; 0 too', () => {
  const a = layout(800, 1280, 2, 1);
  assert.deepEqual(layout(800, 1280, 2, 1), a);
  assert.deepEqual(layout(1280, 800, 2, 1), fit(1280, 800, 2));
});

test('time added returns the two-digit layout (stateless)', () => {
  assert.deepEqual(layout(800, 1280, 2, 2), fit(800, 1280, 2));
});

test('120 min landscape: 3 digits below, 99 → side, then unchanged', () => {
  assert.equal(layout(1280, 800, 3, 3).arr, 'below');
  assert.equal(layout(1280, 800, 3, 2).arr, 'side');
  near(layout(1280, 800, 3, 2).num.h, 92);
  assert.deepEqual(layout(1280, 800, 3, 1), layout(1280, 800, 3, 2));
});

// Other screens: 4:3, 16:9, both orientations, and desktop windows.
const SCREENS = {
  '16:10 landscape': [1280, 800], '16:10 portrait': [800, 1280],
  '4:3 landscape': [1024, 768], '4:3 portrait': [768, 1024],
  '16:9 landscape': [1920, 1080], '16:9 portrait': [1080, 1920],
  'desktop window': [1366, 657], 'wide window': [1600, 500], 'narrow window': [500, 900],
};

function check(name, w, h, L) {
  const k = Math.min(w, h) / 100, W = w / k, H = h / k, n = L.num, b = L.bar, eps = 0.01;
  const msg = `${name} ${L.arr}`;
  for (const r of [n, b]) {
    assert.ok(r.x >= 4 - eps && r.y >= 4 - eps, `${msg}: margin`);
    assert.ok(r.x + r.w <= W - 4 + eps && r.y + r.h <= H - 4 + eps, `${msg}: margin`);
  }
  const t = L.arr === 'side' ? b.w : b.h;
  assert.ok(t >= 14 - eps && t <= 24 + eps, `${msg}: bar ${t}`);
  if (L.arr === 'side') {
    assert.ok(b.x - (n.x + n.w) >= 5 - eps, `${msg}: gap`);
    near(n.x, W - b.x - b.w, eps); // group centred left/right
    near(n.y + n.h / 2, H / 2, eps);
  } else {
    assert.ok(b.y - (n.y + n.h) >= 5 - eps, `${msg}: gap`);
    near(n.y, H - b.y - b.h, eps); // group centred top/bottom
    near(n.x + n.w / 2, W / 2, eps);
  }
}

test('every screen: inside 4u margins, bar 14u–24u, gap 5u, group centred', () => {
  for (const [name, [w, h]] of Object.entries(SCREENS))
    for (const [t, s] of [[2, 2], [2, 1], [3, 3], [3, 2], [1, 1]]) check(`${name} ${t}/${s}`, w, h, layout(w, h, t, s));
});

test('4:3 and 16:9: digits stay large (landscape ≥ 75u, portrait ≥ 66u)', () => {
  for (const name of ['4:3 landscape', '16:9 landscape', 'desktop window'])
    assert.ok(layout(...SCREENS[name], 2, 2).num.h >= 75, name);
  for (const name of ['4:3 portrait', '16:9 portrait'])
    assert.ok(layout(...SCREENS[name], 2, 2).num.h >= 66, name);
});

test('4:3 landscape: side, digits 77u, bar 14u', () => {
  const L = layout(1024, 768, 2, 2);
  assert.equal(L.arr, 'side'); near(L.num.h, 77.4); near(L.bar.w, 14);
});

test('16:9 landscape: side, digits 92u, bar 24u, extra width as even side margins', () => {
  const L = layout(1920, 1080, 2, 2);
  assert.equal(L.arr, 'side'); near(L.num.h, 92); near(L.bar.w, 24); near(L.num.x, 11.2);
});

test('4:3 and 16:9 portrait: below, digits 67u, bar 24u', () => {
  for (const [w, h] of [[768, 1024], [1080, 1920]]) {
    const L = layout(w, h, 2, 2);
    assert.equal(L.arr, 'below'); near(L.num.h, 67); near(L.bar.h, 24);
  }
});

test('3 digits: below on 16:10 and 16:9 landscape, side on a wide window', () => {
  assert.equal(layout(1280, 800, 3, 3).arr, 'below');
  assert.equal(layout(1920, 1080, 3, 3).arr, 'below');
  assert.equal(layout(1600, 500, 3, 3).arr, 'side');
  near(layout(1920, 1080, 3, 3).num.h, 73);
});

test('10 → 9 in 4:3 and 16:9 portrait: the digit grows', () => {
  for (const [w, h] of [[768, 1024], [1080, 1920]])
    assert.ok(layout(w, h, 2, 1).num.h > 1.7 * layout(w, h, 2, 2).num.h, `${w}x${h}`);
});

test('control pill (7 buttons) fits the width of every screen', () => {
  const pill = 7 * 11 + 6 * 1.2 + 2 * 1.8 + 2 * 0.5 + 2 * 1; // buttons, gaps, padding, border, fs/stop spacing
  for (const [name, [w, h]] of Object.entries(SCREENS)) assert.ok(pill <= (w / (Math.min(w, h) / 100)) - 8, name);
});
