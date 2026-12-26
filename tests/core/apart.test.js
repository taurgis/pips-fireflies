/** Lines that may not cross (`level.apart`). Ticklish lights are in bumps.test.js. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { crossing } from '../../src/core/apart.js';
import { markOf } from '../../src/core/session/saved.js';
import { lineThrough } from '../../src/core/path.js';
import { createSession } from '../../src/core/session.js';

const base = { id: 1, place: 'cave', w: 8, h: 10.4, rocks: [], role: 'use', dots: 1, plan: [[], []] };
/** Yellow goes up; Blue's line lies across its way. */
const fence = {
  ...base, apart: true,
  flies: [{ at: [0, 3.6], color: 'yellow' }, { at: [-3.2, 0.6], color: 'blue', given: [[1.5, 0.6], [0, -2.8]] }],
  lamps: [{ at: [0, -2.8], needs: ['yellow', 'blue'] }],
};
/** Draw as a finger does. */
function draw(session, i, ...points) {
  const stroke = session.begin({ fly: i, from: 0 });
  let last = null;
  let from = session.level.flies[i].at;
  for (const to of points) {
    for (let k = 1; k <= 20; k++) last = stroke.to([from[0] + ((to[0] - from[0]) * k) / 20, from[1] + ((to[1] - from[1]) * k) / 20]);
    from = to;
  }
  stroke.end();
  return last;
}

test('a line stops at the fence of another one, and says whose it is', () => {
  const session = createSession(fence);
  const last = draw(session, 0, [0, -2.8]);
  assert.equal(last.blocked, 1);
  assert.ok(last.path.at(-1)[1] > 0.9, 'it is still on its own side');
  assert.equal(crossing(fence, session.paths), null);
  assert.ok(crossing(fence, [lineThrough(fence, [0, 3.6], [[0, -2.8]]), session.paths[1]]), 'straight through is a crossing');
});

test('around the fence it comes to the lantern, where lines may meet', () => {
  const session = createSession(fence);
  const last = draw(session, 0, [2.8, 1.4], [2.7, -0.4], [0, -2.8]);
  assert.equal(last.blocked, null);
  assert.equal(crossing(fence, session.paths), null);
  assert.ok(session.launch().ok);
});

test('without the rule nothing changes', () => {
  const session = createSession({ ...fence, apart: undefined });
  assert.equal(draw(session, 0, [0, -2.8]).blocked, null);
  assert.ok(session.paths[0].at(-1)[1] < -2.6);
});

test('a line may cross itself', () => {
  const session = createSession(fence);
  draw(session, 0, [2.5, 3.6], [2.5, 1.8], [1.2, 1.8], [1.2, 4.4], [2.8, 4.4]);
  assert.ok(session.paths[0].at(-1)[1] > 4);
  assert.equal(crossing(fence, session.paths), null);
});

test('at a lantern the fences are open', () => {
  const session = createSession(fence);
  draw(session, 0, [2.8, 1.4], [2.7, -0.4], [0, -2.8], [-0.8, -3.2]);
  assert.ok(session.paths[0].at(-1)[0] < -0.6, 'it goes on past the end of the other line');
  assert.equal(crossing(fence, session.paths), null);
});

test('the round of the old firefly is a fence too', () => {
  const route = lineThrough(fence, [-3.2, 0.6], [[3, 0.6]]);
  const old = { ...fence, flies: [fence.flies[0], { at: route[0], color: 'blue', route }] };
  const session = createSession(old);
  const last = draw(session, 0, [0, -2.8]);
  assert.equal(last.blocked, 1);
  assert.ok(last.path.at(-1)[1] > 0.9);
  assert.ok(crossing(old, [lineThrough(old, [0, 3.6], [[0, -2.8]]), null]));
});

test('a level that changes to fences or to ticklish lights is not the same level', () => {
  const plain = { ...fence, apart: undefined };
  assert.notEqual(markOf(plain), markOf(fence));
  assert.notEqual(markOf(plain), markOf({ ...plain, ticklish: true }));
});
