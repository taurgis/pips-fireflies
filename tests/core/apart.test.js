/** Lines that may not cross, and lights that are ticklish. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { crossing } from '../../src/core/apart.js';
import { STRICT, fly } from '../../src/core/flight.js';
import { explain } from '../../src/core/miss.js';
import { lineThrough } from '../../src/core/path.js';
import { createSession } from '../../src/core/session.js';

const base = { id: 1, place: 'cave', w: 8, h: 10.4, rocks: [], role: 'use', dots: 1, plan: [[], []] };
/** Yellow goes up; Blue's line lies across its way. */
const fence = {
  ...base, apart: true,
  flies: [{ at: [0, 3.6], color: 'yellow' }, { at: [-3.2, 0.6], color: 'blue', given: [[1.5, 0.6], [0, -2.8]] }],
  lamps: [{ at: [0, -2.8], needs: ['yellow', 'blue'] }],
};
/** Four lights whose lines cross halfway, two by two. */
const cross = {
  ...base, ticklish: true,
  flies: [{ at: [-3, 0], color: 'yellow' }, { at: [3, 0], color: 'blue' }, { at: [-3, 4.2], color: 'red' }, { at: [3, 4.2], color: 'green' }],
  lamps: [{ at: [0, 4.2], needs: ['yellow', 'blue'] }, { at: [0, -2.8], needs: ['red', 'green'] }],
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
  assert.equal(fly({ ...cross, ticklish: undefined }, []).bumps.length, 0);
});

test('two ticklish lights that touch end the flight; one new line is enough', () => {
  const session = createSession(cross);
  cross.flies.forEach((light, i) => draw(session, i, cross.lamps.find((lamp) => lamp.needs.includes(light.color)).at));
  assert.ok(session.ready);
  const flight = session.launch();
  assert.equal(flight.why, 'bump');
  assert.deepEqual(explain(cross, flight).flies, [...session.again]);
  assert.equal(session.ready, false, 'the same lines would only bump again');
  const [one, other] = session.again;
  const kept = session.paths[other];
  draw(session, one, [-2.8, 3], [0, 4.2]);
  assert.ok(session.ready);
  assert.equal(session.paths[other], kept);
  assert.deepEqual([...session.again], []);
  session.undo();
  assert.equal(session.ready, false, 'the lines that bumped are back');
});

test('at a lantern they may be close together, and the strict check asks for more room', () => {
  const lines = cross.flies.map((light) => lineThrough(cross, light.at, [light.color === 'yellow' || light.color === 'blue' ? [0, 4.2] : [0, -2.8]]));
  assert.ok(fly(cross, lines).bumps.every((bump) => bump.s < 4));
  assert.ok(fly(cross, lines, STRICT).bumps[0].s < fly(cross, lines).bumps[0].s);
});
