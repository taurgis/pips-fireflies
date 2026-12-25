/** A card that comes by itself does not take the tap that was meant for Go. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createSettle, LATEST_MS, QUIET_MS } from '../../../src/ui/play/settle.js';
import { level, open, result } from './harness.js';

/** A finger and a clock: `tap` at a moment says whether a tap on the card would count. */
function setup() {
  let now = 0;
  let down = () => {};
  const settle = createSettle({ addEventListener: (_, listener) => { down = listener; } }, () => now);
  const tap = (at) => {
    now = at;
    down();
    return settle.takes(/** @type {MouseEvent} */ ({ detail: 1 }));
  };
  return { tap, settle, come: (at) => { now = at; settle.come(); }, at: (moment) => { now = moment; } };
}

test('a child who keeps on tapping does not skip the card', () => {
  const { tap, come } = setup();
  tap(0);
  come(100);
  for (let at = 230; at < 100 + LATEST_MS; at += 230) assert.equal(tap(at), false, `a tap at ${at} ms`);
});

test('after a moment without taps, and after a while anyway, a tap counts', () => {
  const quiet = setup();
  quiet.tap(1000);
  quiet.come(1100);
  assert.equal(quiet.tap(1000 + QUIET_MS), true);
  assert.equal(quiet.tap(1000 + QUIET_MS + 50), true, 'and stays counting');

  const long = setup();
  long.tap(0);
  long.come(0);
  for (let at = 200; at < LATEST_MS; at += 200) long.tap(at);
  assert.equal(long.tap(LATEST_MS), true);
});

test('the first tap on a card that came in a quiet moment counts, and a key always does', () => {
  const { tap, come, settle } = setup();
  tap(0);
  come(5000);
  assert.equal(tap(5001), true);
  come(6000);
  assert.equal(settle.takes(/** @type {MouseEvent} */ ({ detail: 0 })), true);
});

test('Next on a card that has just come under a tapping finger does nothing yet', () => {
  const at = open();
  at.ui.start(level(), false, false);
  at.browser.document.dispatch('pointerdown');
  at.ui.solved(result());
  at.browser.document.dispatch('pointerdown');
  at.find('next').dispatch('click', { detail: 1 });
  at.find('again').dispatch('click', { detail: 1 });
  assert.equal(at.called('next').length + at.called('again').length, 0);
  // From a keyboard.
  at.find('next').click();
  assert.equal(at.called('next').length, 1);
});

test('a slow device hears late of a tap from before the card: it counts for when the finger landed', () => {
  let now = 0;
  let down = () => {};
  const settle = createSettle({ addEventListener: (_, listener) => { down = listener; } }, () => now);
  now = 5000;
  settle.come();
  now = 5200;
  down(/** @type {any} */ ({ timeStamp: 4900 }));
  assert.equal(settle.takes(/** @type {MouseEvent} */ ({ detail: 1 })), false);
  now = 6000;
  down(/** @type {any} */ ({ timeStamp: 5990 }));
  assert.equal(settle.takes(/** @type {MouseEvent} */ ({ detail: 1 })), true);
});
