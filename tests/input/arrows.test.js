/** The arrows also count while a button of the play screen has the focus (docs/design.md, keyboard). */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createKeyboard } from '../../src/input/keyboard.js';

/** A button as a key's target: on the play screen, in a dialog, or elsewhere. */
function button({ play = true, dialog = false, role = null } = {}) {
  const node = {
    blurred: 0,
    classList: { contains: () => false },
    blur() { node.blurred += 1; },
    getAttribute: () => role,
    closest: (selector) => {
      if (selector === '.play button, .board-button') return play ? node : null;
      return dialog ? {} : null;
    },
  };
  return node;
}

test('an arrow takes the focus back from a button of the play screen, and nothing else does', (t) => {
  let listener;
  globalThis.window = /** @type {any} */ ({
    addEventListener: (name, heard) => { listener = heard; },
    removeEventListener() {},
  });
  t.after(() => { delete globalThis.window; });
  const mark = { style: {}, hidden: true, setAttribute() {}, remove() {} };
  const canvas = {
    ownerDocument: { body: { appendChild() {} }, documentElement: {}, createElement: () => mark },
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 100, height: 100 }),
  };
  const input = createKeyboard(/** @type {any} */ (canvas), /** @type {any} */ ({
    onDown: () => true, onMove() {}, onUp() {}, onCancel() {}, stops: () => [{ x: 10, y: 10 }],
  }), () => true);
  /** @returns whether the key was taken */
  const press = (key, target) => {
    let taken = false;
    listener({ key, target, preventDefault: () => { taken = true; } });
    return taken;
  };

  const home = button();
  assert.ok(press('ArrowRight', home), 'the key is taken');
  assert.equal(home.blurred, 1, 'so that Enter plays the board and not this button');
  assert.equal(mark.hidden, false, 'the ring shows');
  for (const other of [button({ dialog: true }), button({ play: false }), button({ role: 'radio' })]) {
    assert.ok(!press('ArrowRight', other), 'a card, a dialog and a setting keep their keys');
    assert.equal(other.blurred, 0);
  }
  const help = button();
  assert.ok(!press('Enter', help), 'Enter and space stay with the button');
  assert.ok(!press(' ', help));
  assert.equal(help.blurred, 0);
  input.dispose();
});
