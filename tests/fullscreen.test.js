import test from 'node:test';
import assert from 'node:assert/strict';
import { fsToggle, installed } from '../js/fullscreen.js';

test('browser tab: enter button', () => {
  assert.equal(fsToggle({ enabled: true, active: false, displayFull: false }), 'enter');
});

test('full screen through the toggle: exit button, also when Chrome reports display-mode fullscreen', () => {
  assert.equal(fsToggle({ enabled: true, active: true, displayFull: false }), 'exit');
  assert.equal(fsToggle({ enabled: true, active: true, displayFull: true }), 'exit');
  assert.equal(installed({ active: true, displayFull: true }), false);
});

test('installed app or no support: no button', () => {
  assert.equal(fsToggle({ enabled: true, active: false, displayFull: true }), null);
  assert.equal(fsToggle({ enabled: false, active: false, displayFull: false }), null);
  assert.equal(installed({ active: false, displayFull: true }), true);
});
