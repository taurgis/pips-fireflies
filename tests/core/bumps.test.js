/** Ticklish lights (`level.ticklish`): when two lights bump, and what the session does about it. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { STRICT, fly } from '../../src/core/flight.js';
import { TOUCH } from '../../src/core/flight/bumps.js';
import { explain } from '../../src/core/miss.js';
import { lineThrough } from '../../src/core/path.js';
import { createSession } from '../../src/core/session.js';
import { keepLevel, openKept } from '../../src/core/session/saved.js';

const base = { id: 1, place: 'cave', w: 8, h: 10.4, rocks: [], role: 'use', dots: 1, plan: [[], []], ticklish: true };
const board = (flies, lamps) => ({ ...base, flies, lamps });
const two = board(
  [{ at: [-3, 0], color: 'yellow' }, { at: [3, 0], color: 'blue' }],
  [{ at: [0, -4], needs: ['yellow', 'blue'] }],
);
/** Four lights whose lines cross halfway, two by two. */
const cross = board(
  [{ at: [-3, 0], color: 'yellow' }, { at: [3, 0], color: 'blue' }, { at: [-3, 4.2], color: 'red' }, { at: [3, 4.2], color: 'green' }],
  [{ at: [0, 4.2], needs: ['yellow', 'blue'] }, { at: [0, -2.8], needs: ['red', 'green'] }],
);

const lines = (level, ...ways) => ways.map((way, i) => (way ? lineThrough(level, level.flies[i].at, way) : null));

/** Draw as a finger does. */
function draw(session, i, ...points) {
  const stroke = session.begin({ fly: i, from: 0 });
  let from = session.level.flies[i].at;
  for (const to of points) {
    for (let k = 1; k <= 20; k++) stroke.to([from[0] + ((to[0] - from[0]) * k) / 20, from[1] + ((to[1] - from[1]) * k) / 20]);
    from = to;
  }
  stroke.end();
}

/** Every line straight to the lantern that wants its light: here they cross. */
function straight(session) {
  const { flies, lamps } = session.level;
  flies.forEach((light, i) => draw(session, i, lamps.find((lamp) => lamp.needs.includes(light.color)).at));
}

test('two lights that meet on the way bump, and that is the miss', () => {
  const flight = fly(two, lines(two, [[3, 0]], [[-3, 0]]));
  assert.equal(flight.ok, false);
  assert.equal(flight.why, 'bump');
  const [bump] = flight.bumps;
  assert.deepEqual(bump.flies, [0, 1]);
  assert.ok(Math.abs(bump.s - (6 - TOUCH) / 2) < 0.15, `they meet halfway, at ${bump.s}`);
  assert.ok(Math.abs(bump.at[0]) < 0.1 && Math.abs(bump.at[1]) < 0.1);
  assert.ok(flight.events.some((event) => event.type === 'bump' && event.s === bump.s));
  assert.deepEqual(explain(two, flight), { why: 'bump', s: bump.s, flies: [0, 1], at: bump.at });
});

test('at a lantern they sit still', () => {
  const flight = fly(two, lines(two, [[0, -4]], [[0, -4]]));
  assert.equal(flight.bumps.length, 0);
  assert.ok(flight.ok);
});

test('at the bed of a sleepyhead they sit still too', () => {
  const beds = board(
    [{ at: [-3, 0], color: 'yellow' }, { at: [3, 0], color: 'blue' }, { at: [0, 0], color: 'red', asleep: true }],
    [{ at: [0, -4], needs: ['yellow', 'blue'] }],
  );
  const ways = lines(beds, [[3, 0]], [[-3, 0]]);
  assert.equal(fly(beds, [...ways, null]).bumps.length, 0);
  assert.equal(fly({ ...beds, flies: beds.flies.slice(0, 2) }, ways).bumps.length, 1, 'without the bed they bump there');
});

test('the strict check of a level asks for more room', () => {
  const near = board(
    [{ at: [-3, 0], color: 'yellow' }, { at: [3, 0.65], color: 'blue' }],
    [{ at: [0, -4], needs: ['yellow', 'blue'] }],
  );
  const ways = lines(near, [[3, 0]], [[-3, 0.65]]);
  assert.equal(fly(near, ways).bumps.length, 0);
  assert.equal(fly(near, ways, STRICT).bumps.length, 1);
});

test('without the rule nobody bumps', () => {
  assert.equal(fly({ ...two, ticklish: undefined }, lines(two, [[3, 0]], [[-3, 0]])).bumps.length, 0);
});

test('after a bump one new line is enough, and the other one stays', () => {
  const session = createSession(cross);
  straight(session);
  assert.ok(session.ready);
  const flight = session.launch();
  assert.equal(flight.why, 'bump');
  assert.deepEqual([...session.again], [...flight.bumps[0].flies]);
  assert.equal(session.ready, false, 'the same lines would only bump again');
  const [one, other] = session.again;
  const kept = session.paths[other];
  draw(session, one, [-2.8, 3], [0, 4.2]);
  assert.ok(session.ready);
  assert.equal(session.paths[other], kept);
  assert.deepEqual([...session.again], []);
});

test('stepping back to the lines that bumped does not make Go ready, forward again does', () => {
  const session = createSession(cross);
  straight(session);
  session.launch();
  const [one] = session.again;
  draw(session, one, [-2.8, 3], [0, 4.2]);
  session.undo();
  assert.equal(session.ready, false, 'the lines that bumped are back');
  assert.equal(session.again.length, 2);
  session.redo();
  assert.ok(session.ready);
});

test('after a reload the lines are there and they may giggle once more', () => {
  const session = createSession(cross);
  straight(session);
  session.launch();
  const kept = keepLevel(cross, session.snapshot(), { moments: [], help: 0, before: null });
  const back = createSession(cross, openKept(cross, JSON.parse(JSON.stringify(kept))).snapshot);
  assert.deepEqual([...back.again], []);
  assert.ok(back.ready);
  assert.equal(back.launch().why, 'bump');
  assert.equal(back.again.length, 2);
});

test('a given line is not drawn again: only the other light is asked', () => {
  const given = { ...two, flies: [{ ...two.flies[0], given: [[3, 0]] }, two.flies[1]] };
  const session = createSession(given);
  draw(session, 1, [-3, 0]);
  assert.equal(session.launch().why, 'bump');
  assert.deepEqual([...session.again], [1]);
});

test('for a reflection its friend is asked', () => {
  const mirrored = board(
    [{ at: [-3, 0], color: 'yellow' }, { at: [3, 0], color: 'blue', mirrors: 0 }],
    [{ at: [0, -4], needs: ['yellow', 'blue'] }],
  );
  const session = createSession(mirrored);
  draw(session, 0, [2, 0]);
  assert.equal(session.launch().why, 'bump');
  assert.deepEqual([...session.again], [0]);
});
