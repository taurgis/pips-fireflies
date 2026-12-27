/** One finger draws, made for a small hand that shakes and a palm that rests. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { fakePage } from './fake-page.js';

const { createDrawInput } = await import('../../src/input/DrawInput.js');

/** `grabs`: which touches land on a light. */
function open({ grabs = () => true, stops } = {}) {
  const page = fakePage();
  const calls = [];
  const input = createDrawInput(/** @type {any} */ (page.canvas), {
    onDown: (x, y) => {
      const took = grabs(x, y);
      calls.push(['down', x, y, took]);
      return took;
    },
    onMove: (points) => calls.push(['move', ...points.map((point) => [point.x, point.y])]),
    onUp: () => calls.push(['up']),
    onCancel: () => calls.push(['cancel']),
    stops,
  });
  const touch = (type, id, x = 0, y = 0, extra = {}) => page.canvas.fire(type, {
    pointerId: id, pointerType: 'touch', button: 0, clientX: x, clientY: y, ...extra,
  });
  const key = (name, extra = {}) => page.window.fire('keydown', { key: name, target: page.canvas.ownerDocument.body, ...extra });
  const names = () => calls.map(([name]) => name);
  return { page, input, calls, touch, key, names };
}

test('a finger draws: down, moves, up, with the pointer captured', () => {
  const { page, calls, touch, names } = open();
  assert.ok(touch('pointerdown', 7, 10, 20).defaultPrevented);
  assert.equal(page.canvas.captured, 7);
  touch('pointermove', 7, 12, 22);
  page.frame();
  touch('pointerup', 7);
  assert.deepEqual(names(), ['down', 'move', 'up']);
  assert.deepEqual(calls[1], ['move', [12, 22]]);
});

test('the first move answers at once, the rest of that frame arrives together', () => {
  const { page, calls, touch } = open();
  touch('pointerdown', 1);
  touch('pointermove', 1, 1, 1);
  touch('pointermove', 1, 2, 2);
  touch('pointermove', 1, 3, 3);
  assert.deepEqual(calls.slice(1), [['move', [1, 1]]]);
  page.frame();
  assert.deepEqual(calls.slice(2), [['move', [2, 2], [3, 3]]]);
  page.frame();
  page.frame();
  touch('pointermove', 1, 4, 4);
  assert.deepEqual(calls.at(-1), ['move', [4, 4]]);
});

test('points still waiting are drawn before the finger lifts', () => {
  const { calls, touch, names } = open();
  touch('pointerdown', 1);
  touch('pointermove', 1, 1, 1);
  touch('pointermove', 1, 2, 2);
  touch('pointerup', 1);
  assert.deepEqual(names(), ['down', 'move', 'move', 'up']);
  assert.deepEqual(calls[2], ['move', [2, 2]]);
});

test('every point between two frames of the screen is used where the browser gives them', () => {
  const { calls, touch } = open();
  touch('pointerdown', 1);
  touch('pointermove', 1, 3, 3, { getCoalescedEvents: () => [{ clientX: 1, clientY: 1 }, { clientX: 2, clientY: 2 }] });
  assert.deepEqual(calls.at(-1), ['move', [1, 1], [2, 2]]);
});

test('a second finger changes nothing', () => {
  const { touch, names } = open();
  touch('pointerdown', 1);
  touch('pointerdown', 2, 50, 50);
  touch('pointermove', 2, 60, 60);
  touch('pointerup', 2);
  touch('pointercancel', 2);
  assert.deepEqual(names(), ['down']);
});

test('a finger that comes too early draws as soon as the board is ready, from where it came down', () => {
  let ready = false;
  const { page, calls, touch } = open({ grabs: () => ready });
  touch('pointerdown', 1, 10, 10);
  touch('pointermove', 1, 30, 10);
  assert.deepEqual(calls.map(([name, , , took]) => [name, took]), [['down', false], ['down', false]]);
  ready = true;
  touch('pointermove', 1, 50, 10);
  assert.deepEqual(calls.slice(2), [['down', 10, 10, true], ['move', [50, 10]]]);
  assert.equal(page.canvas.captured, 1);
  touch('pointerup', 1);
  assert.deepEqual(calls.at(-1), ['up']);
});

test('a finger that rests, or has left, does not come back later', () => {
  let ready = false;
  const { calls, touch } = open({ grabs: () => ready });
  touch('pointerdown', 1, 10, 10);
  touch('pointermove', 1, 14, 10);
  assert.equal(calls.length, 1, 'it only trembled');
  touch('pointerup', 1, 14, 10);
  ready = true;
  touch('pointermove', 1, 90, 10);
  assert.equal(calls.length, 1, 'a mouse that moves without a button');
});

test('a palm that rests on nothing does not keep the next finger out', () => {
  const { calls, touch } = open({ grabs: (x) => x < 100 });
  touch('pointerdown', 1, 300, 600);
  touch('pointerdown', 2, 40, 40, { isPrimary: false });
  touch('pointermove', 2, 45, 45);
  assert.deepEqual(calls.map(([name, , , took]) => [name, took]).slice(0, 2), [['down', false], ['down', true]]);
  assert.deepEqual(calls.at(-1), ['move', [45, 45]]);
});

test('a touch the system takes away puts the old line back', () => {
  for (const type of ['pointercancel', 'lostpointercapture']) {
    const { page, touch, names } = open();
    touch('pointerdown', 1);
    touch('pointermove', 1, 1, 1);
    touch('pointermove', 1, 2, 2);
    touch(type, 1);
    page.frame();
    assert.deepEqual(names(), ['down', 'move', 'cancel'], type);
  }
  const { page, touch, names } = open();
  touch('pointerdown', 1);
  page.window.fire('blur');
  assert.deepEqual(names(), ['down', 'cancel']);
});

test('the capture that ends after a finger lifted changes nothing', () => {
  const { touch, names } = open();
  touch('pointerdown', 1);
  touch('pointerup', 1);
  touch('lostpointercapture', 1);
  assert.deepEqual(names(), ['down', 'up']);
});

test('switched off it takes no finger, and switching off drops the line', () => {
  const { input, touch, names } = open();
  touch('pointerdown', 1);
  input.setEnabled(false);
  touch('pointerdown', 2);
  assert.deepEqual(names(), ['down', 'cancel']);
});

test('only the first mouse button draws, and a long press opens no menu', () => {
  const { page, touch, names } = open();
  touch('pointerdown', 1, 0, 0, { pointerType: 'mouse', button: 2 });
  assert.deepEqual(names(), []);
  assert.ok(page.canvas.fire('contextmenu').defaultPrevented);
});

const STOPS = () => [{ x: 40, y: 500 }, { x: 300, y: 480 }];

test('the keyboard chooses a light, draws in steps and lifts the pen', () => {
  const { page, calls, key, names } = open({ stops: STOPS });
  key('2');
  const [mark] = page.marks;
  assert.deepEqual([mark.style.left, mark.style.top, mark.hidden], ['300px', '480px', false]);
  key('Enter');
  assert.match(mark.className, /down/);
  key('ArrowUp');
  key('ArrowLeft', { shiftKey: true });
  key(' ');
  assert.deepEqual(names(), ['down', 'move', 'move', 'up']);
  assert.deepEqual(calls[0].slice(1, 3), [300, 480]);
  assert.deepEqual(calls[2], ['move', [290, 458]]);
  assert.doesNotMatch(mark.className, /down/);
});

test('Escape takes the line back, and then puts the pen away', () => {
  const { page, key, names } = open({ stops: STOPS });
  key('ArrowDown');
  key('Enter');
  key('ArrowUp');
  key('Escape');
  assert.deepEqual(names(), ['down', 'move', 'cancel']);
  assert.equal(page.marks[0].hidden, false);
  key('Escape');
  assert.equal(page.marks[0].hidden, true);
});

test('without the places of the lights the arrows start in the middle', () => {
  const { page, key, names } = open();
  key('ArrowRight');
  assert.equal(page.marks[0].style.left, '187.5px');
  assert.deepEqual(names(), []);
});

test('buttons keep their keys, and nothing happens while the board takes no finger', () => {
  const { input, key, names, page } = open({ stops: STOPS });
  const event = key('Enter', { target: { tagName: 'BUTTON' } });
  assert.equal(event.defaultPrevented, false);
  key('1', { ctrlKey: true });
  input.setEnabled(false);
  key('1');
  assert.equal(page.marks.length, 0);
  assert.deepEqual(names(), []);
});

test('a finger takes over from the keyboard', () => {
  const { page, key, touch, names } = open({ stops: STOPS });
  key('1');
  key('Enter');
  touch('pointerdown', 1, 5, 5);
  assert.deepEqual(names(), ['down', 'cancel', 'down']);
  assert.equal(page.marks[0].hidden, true);
});

test('dispose removes every listener', () => {
  const { page, input } = open();
  input.dispose();
  assert.equal(page.canvas.count() + page.window.count(), 0);
});

test('a swipe over the board cannot fling: the next tap, on a button too, stays a tap', () => {
  const { page, input } = open();
  assert.ok(page.canvas.fire('touchmove', { cancelable: true }).defaultPrevented);
  input.dispose();
  assert.equal(page.canvas.fire('touchmove', { cancelable: true }).defaultPrevented, false);
});

/** As `open`, with a place for taps. */
function tapping(grabs) {
  const page = fakePage();
  const names = [];
  const input = createDrawInput(/** @type {any} */ (page.canvas), {
    onDown: () => (names.push('down'), grabs),
    onMove: () => names.push('move'),
    onUp: () => names.push('up'),
    onCancel: () => names.push('cancel'),
    onTap: (x, y) => names.push(`tap ${x} ${y}`),
  });
  const touch = (type, id, x = 0, y = 0, timeStamp = 0) => page.canvas.fire(type, {
    pointerId: id, pointerType: 'touch', button: 0, clientX: x, clientY: y, timeStamp,
  });
  return { page, input, names, touch };
}

test('a finger that comes down and up in one place has tapped, and draws nothing by itself', () => {
  const { touch, names } = tapping(true);
  touch('pointerdown', 1, 40, 50);
  touch('pointermove', 1, 44, 52, 50);
  touch('pointerup', 1, 45, 52, 200);
  assert.deepEqual(names, ['down', 'move', 'cancel', 'tap 40 50']);
});

test('a tap beside everything counts too', () => {
  const { touch, names } = tapping(false);
  touch('pointerdown', 1, 40, 50);
  touch('pointerup', 1, 40, 50, 200);
  assert.deepEqual(names, ['down', 'tap 40 50']);
});

test('a finger that has drawn, rested long or was taken away has not tapped', () => {
  const drew = tapping(true);
  drew.touch('pointerdown', 1, 0, 0);
  drew.touch('pointermove', 1, 30, 0, 50);
  drew.touch('pointermove', 1, 0, 0, 100);
  drew.touch('pointerup', 1, 0, 0, 200);
  assert.equal(drew.names.at(-1), 'up', 'out and back again is drawing');
  const palm = tapping(false);
  palm.touch('pointerdown', 1, 0, 0);
  palm.touch('pointerup', 1, 0, 0, 2000);
  palm.touch('pointerdown', 2, 0, 0, 3000);
  palm.touch('pointercancel', 2, 0, 0, 3100);
  assert.deepEqual(palm.names, ['down', 'down']);
});

test('a finger beside a resting palm can tap, and the palm that lifts does not', () => {
  const { touch, names } = tapping(false);
  touch('pointerdown', 1, 300, 600);
  touch('pointerdown', 2, 40, 50, 100);
  touch('pointerup', 2, 40, 50, 200);
  touch('pointerup', 1, 300, 600, 300);
  assert.deepEqual(names, ['down', 'down', 'tap 40 50']);
});
