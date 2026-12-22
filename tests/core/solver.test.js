/** The solver on small boards made to show one thing each. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { changes, study } from '../../src/core/solver.js';

const board = (more) => ({ id: 1, place: 'garden', w: 8, h: 10.4, rocks: [], plan: [], role: 'use', dots: 1, ...more });
const lamp = (x, z, needs = ['yellow', 'blue'], more = {}) => ({ at: [x, z], needs, ...more });
const light = (x, z, color, more = {}) => ({ at: [x, z], color, ...more });

/** Three lights, three lanterns: going to the nearest first, they wait for each other for ever. */
const circle = board({
  flies: [light(-3, 3, 'yellow'), light(3, 3, 'blue'), light(0, -4, 'red')],
  lamps: [lamp(-1.5, 2), lamp(1.5, 0, ['blue', 'red']), lamp(-1.5, -2, ['red', 'yellow'])],
});

test('lights that each start at another lantern wait for each other for ever', () => {
  const found = study(circle);
  assert.equal(found.nearest.works, false);
  assert.equal(found.nearest.cause, 'loop');
  assert.ok(found.good.length > 0 && found.good.length < found.total);
  assert.ok(changes(found.nearest.plan, found.good[0].plan) > 0);
  assert.deepEqual(found.needed, [true, true, true]);
});

test('a second light of one colour is for nothing with ordinary lanterns, and needed with two', () => {
  const flies = [light(-3, 3, 'yellow'), light(3, 3, 'blue'), light(0, 3, 'yellow')];
  assert.deepEqual(study(board({ flies, lamps: [lamp(0, -2)] })).needed, [false, true, false]);
  assert.deepEqual(study(board({ flies, lamps: [lamp(0, -2, ['yellow', 'yellow'])] })).needed, [true, false, true]);
});

test('less light than the way there is too little', () => {
  const found = study(board({ flies: [light(-3, 3, 'yellow'), light(3, 3, 'blue')], lamps: [lamp(0, -3)], light: 4 }));
  assert.equal(found.good.length, 0);
  assert.equal(found.nearest.cause, 'far');
});

test('numbered lanterns have to light in turn', () => {
  const found = study(board({
    flies: [light(-3, 3, 'yellow'), light(3, 3, 'blue')],
    lamps: [lamp(0, 1.5, undefined, { n: 2 }), lamp(0, -3, undefined, { n: 1 })],
  }));
  assert.ok(found.good.length);
  for (const { times, plan } of found.good) assert.equal(plan.stops[0][0].index, 1, JSON.stringify(times));
});

test('without waiting and with waiting are told apart', () => {
  const found = study(board({ flies: [light(-3, -3, 'yellow'), light(3, 3, 'blue')], lamps: [lamp(-3, 0)] }));
  assert.equal(found.nearest.works, true);
  assert.equal(found.nearest.straight, false);
});

test('too many plans give null', () => {
  assert.equal(study(circle, { cap: 2 }), null);
});
