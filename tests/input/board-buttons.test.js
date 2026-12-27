/** The ring of the buttons over the board, and the keys from such a button. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createKeyboard } from '../../src/input/keyboard.js';
import { fakePage } from './fake-page.js';

function setup(t, { grabs = () => true, free = () => true } = {}) {
  const page = fakePage();
  t.after(() => { delete globalThis.window; });
  const calls = [];
  const keys = createKeyboard(/** @type {any} */ (page.canvas), /** @type {any} */ ({
    onDown: (x, y) => { calls.push(['down', x, y]); return grabs(); },
    onMove: (points) => calls.push(['move', points]),
    onUp: () => calls.push(['up']),
    onCancel: () => calls.push(['cancel']),
    stops: () => [{ x: 10, y: 10 }],
  }), free);
  return { ...page, keys, calls };
}

/** A button over the board as a key's target, with its middle at x, y. */
function over(x, y) {
  return {
    blurred: 0,
    blur() { this.blurred += 1; },
    getAttribute: () => null,
    classList: { contains: (name) => name === 'board-button' },
    getBoundingClientRect: () => ({ left: x - 24, top: y - 24, width: 48, height: 48 }),
    closest(selector) { return selector.includes('.board-button') ? this : null; },
  };
}

test('the focus ring of a button is a mark of its own beside the pen', (t) => {
  const { keys, marks, window, canvas } = setup(t);
  keys.ring({ x: 30, y: 40 });
  assert.deepEqual([marks[0].style.left, marks[0].style.top, marks[0].hidden], ['30px', '40px', false]);
  window.fire('keydown', { key: 'Enter', target: canvas });
  window.fire('keydown', { key: 'Enter', target: canvas });
  assert.equal(marks.length, 2);
  keys.ring(null);
  assert.equal(marks[0].hidden, true);
  assert.equal(marks[1].hidden, false, 'the pen stays');
  keys.dispose();
});

test('arrows go on from the button that has the focus, and Escape takes the line back', (t) => {
  const { keys, calls, window, marks, canvas } = setup(t);
  const light = over(200, 300);
  window.fire('keydown', { key: 'ArrowRight', target: light });
  assert.equal(light.blurred, 1);
  assert.deepEqual([marks[0].style.left, marks[0].style.top], ['200px', '300px'], 'the first press only shows the pen');
  window.fire('keydown', { key: 'Enter', target: canvas });
  const escape = window.fire('keydown', { key: 'Escape', target: over(10, 10) });
  assert.ok(escape.defaultPrevented);
  assert.deepEqual(calls.map(([name]) => name), ['down', 'cancel']);
  keys.dispose();
});

test('the pen stays down when Tab leaves the page at its end', async (t) => {
  const { createDrawInput } = await import('../../src/input/DrawInput.js');
  const page = fakePage();
  t.after(() => { delete globalThis.window; });
  const names = [];
  const input = createDrawInput(/** @type {any} */ (page.canvas), /** @type {any} */ ({
    onDown: () => (names.push('down'), true), onMove() {}, onUp: () => names.push('up'), onCancel: () => names.push('cancel'),
    stops: () => [],
  }));
  input.setEnabled(true);
  page.window.fire('keydown', { key: 'Enter', target: page.canvas });
  page.window.fire('keydown', { key: 'Enter', target: page.canvas });
  page.window.fire('blur');
  assert.deepEqual(names, ['down'], 'the line is still under the pen');
  input.release();
  assert.deepEqual(names, ['down', 'cancel']);
  input.dispose();
});
