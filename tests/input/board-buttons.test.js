/** The pen that the buttons over the board draw with, and the keys from such a button. */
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

test('a press on a light puts the pen down, and the next draws straight on to there', (t) => {
  const { keys, calls, marks } = setup(t);
  assert.ok(keys.pen.down({ x: 100, y: 200 }));
  assert.equal(keys.pen.drawing, true);
  keys.pen.to({ x: 100, y: 176 }, false);
  assert.equal(keys.pen.drawing, true, 'a flower: the line goes on');
  keys.pen.to({ x: 130, y: 176 }, true);
  assert.equal(keys.pen.drawing, false, 'a lantern: the pen is lifted');
  const points = calls.filter(([name]) => name === 'move').flatMap(([, list]) => list);
  assert.deepEqual(points.at(-1), { x: 130, y: 176 });
  let at = { x: 100, y: 200 };
  for (const point of points) {
    assert.ok(Math.hypot(point.x - at.x, point.y - at.y) <= 8, 'in small pieces, as a finger draws');
    at = point;
  }
  assert.equal(calls.at(-1)[0], 'up', 'the line stays');
  assert.equal(marks[0].hidden, true, 'the pen is put away');
  keys.dispose();
});

test('a light that gives no line, or a board that is busy, leaves no pen behind', (t) => {
  let grabbed = false;
  let listens = true;
  const { keys, calls } = setup(t, { grabs: () => grabbed, free: () => listens });
  assert.equal(keys.pen.down({ x: 1, y: 2 }), false);
  keys.pen.to({ x: 50, y: 2 }, true);
  assert.deepEqual(calls, [['down', 1, 2]], 'nothing is drawn');
  grabbed = true;
  listens = false;
  assert.equal(keys.pen.down({ x: 1, y: 2 }), false);
  assert.equal(calls.length, 1);
  keys.dispose();
});

test('the focus ring of a button is a mark of its own beside the pen', (t) => {
  const { keys, marks } = setup(t);
  keys.pen.focus({ x: 30, y: 40 });
  assert.deepEqual([marks[0].style.left, marks[0].style.top, marks[0].hidden], ['30px', '40px', false]);
  keys.pen.down({ x: 100, y: 200 });
  assert.equal(marks.length, 2);
  keys.pen.focus(null);
  assert.equal(marks[0].hidden, true);
  assert.equal(marks[1].hidden, false, 'the pen stays');
  keys.dispose();
});

test('arrows go on from the button that has the focus, and Escape takes the line back', (t) => {
  const { keys, calls, window, marks } = setup(t);
  const light = over(200, 300);
  window.fire('keydown', { key: 'ArrowRight', target: light });
  assert.equal(light.blurred, 1);
  assert.deepEqual([marks[0].style.left, marks[0].style.top], ['200px', '300px'], 'the first press only shows the pen');
  window.fire('keydown', { key: 'ArrowRight', target: {} });
  keys.pen.down({ x: 100, y: 200 });
  const escape = window.fire('keydown', { key: 'Escape', target: over(10, 10) });
  assert.ok(escape.defaultPrevented);
  assert.equal(keys.pen.drawing, false);
  assert.equal(calls.at(-1)[0], 'cancel');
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
  input.pen.down({ x: 1, y: 2 });
  page.window.fire('blur');
  assert.equal(input.pen.drawing, true);
  assert.deepEqual(names, ['down']);
  input.release();
  assert.deepEqual(names, ['down', 'cancel']);
  input.dispose();
});
