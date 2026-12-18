import test from 'node:test';
import assert from 'node:assert/strict';
import { spacing, ticks } from '../js/layout.js';

test('auto spacing: 15, 10, 5', () => {
  assert.equal(spacing(120), 15);
  assert.equal(spacing(60), 15);
  assert.equal(spacing(59), 10);
  assert.equal(spacing(30), 10);
  assert.equal(spacing(29), 5);
  assert.equal(spacing(90, 5), 5);
});

test('90 min: 15, 30, 60, 75; no tick at half-time 45', () => {
  assert.deepEqual(ticks(90), [15, 30, 60, 75]);
  assert.equal(ticks(90).includes(45), false); // the notch takes it
});

test('45 min: 10, 20, 30, 40', () => {
  assert.deepEqual(ticks(45), [10, 20, 30, 40]);
});

test('20 min: half-time replaces the tick at 10', () => {
  assert.deepEqual(ticks(20), [5, 15]);
});

test('120 min: 60 is the notch', () => {
  assert.deepEqual(ticks(120), [15, 30, 45, 75, 90, 105]);
});

test('explicit spacing', () => {
  assert.deepEqual(ticks(30, 10), [10, 20]);
  assert.deepEqual(ticks(45, 15), [15, 30]);
});
