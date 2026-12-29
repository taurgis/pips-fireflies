/** A card that comes by itself does not take the tap that was meant for Go (the engine's `ui/play/settle.js`). */
import test from 'node:test';
import assert from 'node:assert/strict';
import { level, open, result } from './harness.js';

test('Next on a card that has just come under a tapping finger does nothing yet', () => {
  const at = open();
  at.ui.start(level(), false, false);
  at.browser.document.dispatch('pointerdown');
  at.ui.solved(result());
  at.browser.document.dispatch('pointerdown');
  // The screen's guard hears a click before the button does, and stops it there.
  const reaches = (key) => {
    let reached = true;
    at.byClass('play').dispatch('click', { target: at.find(key), detail: 1, stopPropagation() { reached = false; } });
    return reached;
  };
  assert.equal(reaches('next'), false);
  assert.equal(reaches('again'), false);
  // From a keyboard.
  at.find('next').click();
  assert.equal(at.called('next').length, 1);
});

test('a button that has just come waits, Home does not, and Go keeps its look', () => {
  const at = open();
  at.ui.start(level(), false, false);
  const waits = (key) => at.find(key).getAttribute('data-settling') === '';
  assert.equal(waits('home'), false);
  for (const key of ['undo', 'clear', 'help']) assert.equal(waits(key), true, key);
  // Go is not ready yet: it stays as the game wrote it, and a tap on it is answered.
  assert.equal(waits('go'), false);
  assert.equal(at.find('go').getAttribute('aria-disabled'), 'true');
});
