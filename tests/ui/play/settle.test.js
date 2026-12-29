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
  at.find('next').dispatch('click', { detail: 1 });
  at.find('again').dispatch('click', { detail: 1 });
  assert.equal(at.called('next').length + at.called('again').length, 0);
  // From a keyboard.
  at.find('next').click();
  assert.equal(at.called('next').length, 1);
});
