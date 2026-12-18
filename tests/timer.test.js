import test from 'node:test';
import assert from 'node:assert/strict';
import { MIN, create, start, pause, adjust, remaining, minutes, isZero, warnAt, isWarning } from '../js/timer.js';

const T0 = 1_000_000;
const running = (min, now = T0) => start(create(min), now);

test('ready: paused with the full duration, never counts', () => {
  const e = create(90);
  assert.equal(e.state, 'ready');
  assert.equal(minutes(e, T0), 90);
  assert.equal(minutes(e, T0 + 10 * MIN), 90);
});

test('start: ends duration later', () => {
  const e = running(90);
  assert.equal(e.state, 'running');
  assert.equal(e.endAt, T0 + 90 * MIN);
});

test('wall clock: 20 minutes of sleep show 70', () => {
  assert.equal(minutes(running(90), T0 + 20 * MIN), 70);
});

test('rounds up: 89:59 is 90, 1 s is 1', () => {
  const e = running(90);
  assert.equal(minutes(e, T0 + 1000), 90);
  assert.equal(minutes(e, T0 + 90 * MIN - 1000), 1);
  assert.equal(minutes(e, T0 + 90 * MIN - 1), 1);
});

test('never 0 while time remains; 0 and stays 0 at the end', () => {
  const e = running(5);
  for (let ms = 0; ms < 5 * MIN; ms += 997) {
    assert.ok(minutes(e, T0 + ms) >= 1, `at ${ms}`);
    assert.equal(isZero(e, T0 + ms), false);
  }
  assert.equal(minutes(e, T0 + 5 * MIN), 0);
  assert.equal(minutes(e, T0 + 99 * MIN), 0);
  assert.equal(isZero(e, T0 + 5 * MIN), true);
});

test('pause freezes; resume sets a new end time', () => {
  const e = running(90);
  const p = pause(e, T0 + 50 * MIN);
  assert.equal(p.state, 'paused');
  assert.equal(minutes(p, T0 + 80 * MIN), 40);
  const r = start(p, T0 + 55 * MIN);
  assert.equal(minutes(r, T0 + 55 * MIN), 40);
  assert.equal(r.endAt, e.endAt + 5 * MIN);
});

test('pause does nothing at zero', () => {
  const e = running(5);
  assert.equal(pause(e, T0 + 6 * MIN), e);
});

test('adjust +5 while running: 36 of 90 becomes 41 of 95', () => {
  const now = T0 + 54 * MIN;
  const a = adjust(running(90), 5, now);
  assert.equal(minutes(a, now), 41);
  assert.equal(a.total, 95 * MIN);
});

test('adjust in ready and paused', () => {
  const r = adjust(create(90), -5, T0);
  assert.equal(minutes(r, T0), 85);
  assert.equal(r.total, 85 * MIN);
  assert.equal(r.state, 'ready');
  const p = adjust(pause(running(90), T0 + 10 * MIN), 1, T0 + 10 * MIN);
  assert.equal(p.state, 'paused');
  assert.equal(minutes(p, T0 + 99 * MIN), 81);
});

test('adjust that would reach zero is ignored', () => {
  const now = T0 + 86 * MIN;
  const e = running(90);
  assert.equal(remaining(e, now), 4 * MIN);
  assert.equal(adjust(e, -5, now), e);
});

test('extension at zero restarts with that many minutes', () => {
  const now = T0 + 91 * MIN;
  const a = adjust(running(90), 5, now);
  assert.equal(a.state, 'running');
  assert.equal(minutes(a, now), 5);
  assert.equal(adjust(running(90), -1, now).state, 'running'); // unchanged, still zero
  assert.equal(isZero(adjust(running(90), -1, now), now), true);
});

test('extension at zero: fresh full bar, total = added time', () => {
  const now = T0 + 95 * MIN;
  const a = adjust(running(90), 5, now);
  assert.equal(a.total, 5 * MIN);
  assert.equal(remaining(a, now) / a.total, 1); // full bar
  assert.equal(remaining(a, now + 2.5 * MIN) / a.total, 0.5); // empties over the 5 minutes
  const b = adjust(a, 1, now + MIN); // more time while running: normal adjustment
  assert.equal(b.total, 6 * MIN);
  assert.equal(minutes(b, now + MIN), 5);
});

test('extension at zero: warning follows the new total', () => {
  const now = T0 + 95 * MIN;
  const a = adjust(running(90), 5, now);
  assert.equal(isWarning(a, now, 15), false); // 5 left, threshold ceil(5/6) = 1
  assert.equal(isWarning(a, now + 4 * MIN, 15), true); // 1 left
});

test('ready 5 minutes: -5 is ignored', () => {
  const e = create(5);
  assert.equal(adjust(e, -5, T0), e);
});

test('warning threshold: the setting, at most a sixth of the total', () => {
  assert.equal(warnAt(15, 90 * MIN), 15);
  assert.equal(warnAt(15, 30 * MIN), 5);
  assert.equal(warnAt(15, 10 * MIN), 2);
  assert.equal(warnAt(15, 1 * MIN), 1);
  assert.equal(warnAt(10, 120 * MIN), 10);
  assert.equal(warnAt(0, 90 * MIN), 0);
});

test('amber: 90 min at 16 → no, at 15 → yes; off at 0; never at zero', () => {
  const e = running(90);
  assert.equal(isWarning(e, T0 + 74 * MIN, 15), false); // 16 left
  assert.equal(isWarning(e, T0 + 75 * MIN, 15), true); // 15 left
  assert.equal(isWarning(e, T0 + 75 * MIN, 0), false);
  assert.equal(isWarning(e, T0 + 90 * MIN, 15), false);
});

test('amber: 10 min exam at 3 → no, at 2 → yes', () => {
  const e = running(10);
  assert.equal(isWarning(e, T0 + 7 * MIN, 15), false);
  assert.equal(isWarning(e, T0 + 8 * MIN, 15), true);
});

test('amber: never in Ready, also for a 1-minute exam; paused keeps it', () => {
  assert.equal(isWarning(create(1), T0, 15), false);
  assert.equal(isWarning(create(10), T0, 15), false);
  assert.equal(isWarning(pause(running(10), T0 + 9 * MIN), T0 + 20 * MIN, 15), true);
});
