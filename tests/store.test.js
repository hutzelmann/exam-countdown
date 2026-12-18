import test from 'node:test';
import assert from 'node:assert/strict';
import { EXAM_KEY, saveExam, loadExam, clearExam } from '../js/store.js';
import { MIN, create, start, pause, minutes, isZero } from '../js/timer.js';

const fake = () => {
  const m = new Map();
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
};
const T0 = 5_000_000;

test('running exam survives a reload and keeps counting', () => {
  const s = fake();
  saveExam(s, start(create(90), T0));
  assert.equal(minutes(loadExam(s), T0 + 20 * MIN), 70);
});

test('paused and ready survive unchanged', () => {
  const s = fake();
  const p = pause(start(create(90), T0), T0 + 10 * MIN);
  saveExam(s, p);
  assert.deepEqual(loadExam(s), p);
  saveExam(s, create(60));
  assert.equal(loadExam(s).state, 'ready');
});

test('expired exam loads as zero', () => {
  const s = fake();
  saveExam(s, start(create(5), T0));
  assert.equal(isZero(loadExam(s), T0 + 60 * MIN), true);
});

test('clear and garbage', () => {
  const s = fake();
  saveExam(s, create(90));
  clearExam(s);
  assert.equal(loadExam(s), null);
  s.setItem(EXAM_KEY, '{nope');
  assert.equal(loadExam(s), null);
  s.setItem(EXAM_KEY, JSON.stringify({ v: 1, state: 'running', total: 1 }));
  assert.equal(loadExam(s), null);
});
