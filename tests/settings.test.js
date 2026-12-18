import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULTS, merge, encode, decode, resolve, parsePresets } from '../js/settings.js';

test('defaults', () => {
  assert.deepEqual(DEFAULTS, { presets: [45, 60, 90, 120], duration: 90, warn: 15, ticks: 'auto', theme: 'dark', accent: 'cyan' });
});

test('hash round trip', () => {
  const s = { presets: [30, 50], duration: 50, warn: 5, ticks: 10, theme: 'light', accent: 'pink' };
  assert.equal(encode(s), 'd=50&p=30,50&w=5&t=10&th=light&a=pink');
  assert.deepEqual(decode('#' + encode(s)), s);
  assert.deepEqual(decode(encode(DEFAULTS)), DEFAULTS);
});

test('hash holds only non-default settings', () => {
  assert.equal(encode(DEFAULTS), '');
  assert.equal(encode({ ...DEFAULTS, theme: 'light' }), 'th=light');
  assert.equal(encode({ ...DEFAULTS, presets: [60, 120], duration: 120 }), 'd=120&p=60,120');
});

test('parsePresets', () => {
  assert.deepEqual(parsePresets('45, 60 90'), [45, 60, 90]);
  assert.equal(parsePresets(''), null);
  assert.equal(parsePresets('1,x'), null);
  assert.equal(parsePresets('1,2,3,4,5,6,7'), null);
});

test('invalid fields are ignored one by one', () => {
  const base = { ...DEFAULTS, warn: 7 };
  const s = decode('#w=abc&d=60&th=neon&a=red&t=7&p=1,x', base);
  assert.equal(s.warn, 7);
  assert.equal(s.duration, 60);
  assert.equal(s.theme, 'dark');
  assert.equal(s.accent, 'cyan');
  assert.equal(s.ticks, 'auto');
  assert.deepEqual(s.presets, DEFAULTS.presets);
});

test('limits', () => {
  assert.equal(decode('d=0').duration, 90);
  assert.equal(decode('d=1000').duration, 90);
  assert.equal(decode('d=999').duration, 999);
  assert.equal(decode('w=0').warn, 0);
  assert.equal(decode('w=-1').warn, 15);
  assert.deepEqual(decode('p=1,2,3,4,5,6,7').presets, DEFAULTS.presets);
  assert.deepEqual(decode('p=60,60,90').presets, [60, 90]);
});

test('precedence: a hash is the whole setup; without one, stored', () => {
  const stored = { duration: 60, warn: 5, theme: 'light' };
  assert.deepEqual(resolve(null, ''), DEFAULTS);
  assert.deepEqual(resolve(stored, ''), { ...DEFAULTS, ...stored });
  assert.deepEqual(resolve(stored, '#foo=1'), { ...DEFAULTS, ...stored });
  const s = resolve(stored, '#d=120&p=60,120');
  assert.equal(s.duration, 120);
  assert.equal(s.warn, 15); // omitted in the link → default, not the stored 5
  assert.equal(s.theme, 'dark');
  assert.deepEqual(s.presets, [60, 120]);
  assert.deepEqual(resolve(stored, '#' + encode(s)), s);
});

test('merge ignores junk and does not mutate', () => {
  const s = merge(DEFAULTS, { warn: 'x', theme: 'light', extra: 1 });
  assert.equal(s.theme, 'light');
  assert.equal(s.warn, 15);
  assert.equal('extra' in s, false);
  assert.equal(DEFAULTS.theme, 'dark');
  assert.deepEqual(merge(DEFAULTS, 'nope'), DEFAULTS);
});
