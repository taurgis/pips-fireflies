/** The hanging notes of a lantern: one light sounds once, also where its colour is wanted twice. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { fly } from '../../src/core/flight.js';
import { lineThrough } from '../../src/core/path.js';

const LAMP = [0, -2];
const level = (needs, colors) => ({
  w: 8, h: 10.4, rocks: [], lamps: [{ at: LAMP, needs }],
  flies: colors.map((color, i) => ({ at: [-3 + i * 3, 3], color })),
});
/** Every light whose `stops` are given flies them; the others stay home. */
const flight = (board, ...stops) => fly(board, board.flies.map((light, i) => (stops[i]
  ? lineThrough(board, light.at, stops[i]) : null)));
const heard = (result, type) => result.events.filter((event) => event.type === type).map((event) => event.side);

test('one light at a lantern that wants its colour twice plays one note', () => {
  const board = level(['yellow', 'yellow'], ['yellow', 'yellow']);
  const one = flight(board, [LAMP]);
  assert.deepEqual(heard(one, 'glow'), [0]);
  assert.deepEqual(heard(one, 'out'), [0]);
});

test('the second light of that colour plays the other note', () => {
  const board = level(['yellow', 'yellow'], ['yellow', 'yellow']);
  const both = flight(board, [LAMP], [LAMP]);
  assert.ok(both.ok);
  assert.deepEqual(heard(both, 'glow'), [0, 1]);
  // Too late for each other: each note dies away on its own half.
  const apart = flight(board, [LAMP], [[3.5, 4.5], [3.5, -4.5], LAMP]);
  assert.equal(apart.why, 'late');
  assert.deepEqual(heard(apart, 'glow'), [0, 1]);
  assert.deepEqual(heard(apart, 'out'), [0, 1]);
});

test('a light that comes twice keeps its own half', () => {
  const board = level(['blue', 'yellow', 'yellow'], ['yellow', 'blue']);
  const twice = flight(board, [LAMP, [3, -2], LAMP]);
  assert.deepEqual(heard(twice, 'glow'), [1, 1]);
});
