/** Help in three steps: every line it gives belongs to a plan that wins. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { STRICT, fly } from '../../src/core/flight.js';
import { look, nextHelp } from '../../src/core/help.js';
import { DRAFTS, EXAMPLES, chance, planLines, scribbles } from './levels.mjs';

const full = (paths) => paths.map((path) => (path.length ? path : null));

test('after the second step a plan that wins still exists with that line', () => {
  const R = chance(51);
  for (const level of DRAFTS) {
    const drawn = scribbles(level, R);
    const two = nextHelp(level, drawn, 2);
    const three = nextHelp(level, drawn, 3);
    assert.deepEqual(three.paths[two.fly], two.path, `draft ${level.id}`);
    assert.equal(fly(level, full(three.paths), STRICT).why, 'win', `draft ${level.id}`);
  }
});

test('with nothing drawn it shows the plan of the level', () => {
  const level = DRAFTS[20];
  const nothing = level.flies.map(() => null);
  assert.deepEqual(full(nextHelp(level, nothing, 3).paths), planLines(level));
});

test('the first step names a lantern that can light first', () => {
  for (const level of [...DRAFTS.slice(100, 140), ...EXAMPLES]) {
    const nothing = level.flies.map(() => null);
    const { lamp } = nextHelp(level, nothing, 1);
    const flight = fly(level, full(nextHelp(level, nothing, 3).paths));
    assert.ok(flight.lamps.every((other) => other.best.s >= flight.lamps[lamp].best.s), `level ${level.id}`);
    if (level.lamps[lamp].n) assert.equal(level.lamps[lamp].n, 1);
  }
});

test('the child that drew another order that works is helped along its own', () => {
  const level = { id: 1, place: 'garden', w: 8, h: 10.4, rocks: [], role: 'use', dots: 2,
    flies: [{ at: [-0.3, 4], color: 'yellow' }, { at: [0.3, 4], color: 'blue' }],
    lamps: [{ at: [-2, 0], needs: ['yellow', 'blue'] }, { at: [2, 0], needs: ['yellow', 'blue'] }],
    plan: [[[-2, 0], [2, 0]], [[-2, 0], [2, 0]]] };
  const theirs = nextHelp(level, [null, null], 3).paths;
  const other = { ...level, plan: [[[2, 0], [-2, 0]], [[2, 0], [-2, 0]]] };
  const started = [planLines(other)[0], null];
  const two = nextHelp(level, started, 2);
  assert.equal(two.fly, 1);
  const three = nextHelp(level, started, 3).paths;
  assert.notDeepEqual(three, theirs);
  const end = three[0][three[0].length - 1];
  assert.ok(Math.hypot(end[0] + 2, end[1]) < 1, 'its own way: it ends at the left lantern');
  assert.equal(fly(level, three).why, 'win');
});

test('help does not wait for the study of a level: until it is done the plan of the level is given', () => {
  const level = { id: 1, place: 'garden', w: 8, h: 10.4, rocks: [], role: 'use', dots: 2,
    flies: [{ at: [-0.3, 4], color: 'yellow' }, { at: [0.3, 4], color: 'blue' }],
    lamps: [{ at: [-2, 0], needs: ['yellow', 'blue'] }, { at: [2, 0], needs: ['yellow', 'blue'] }],
    plan: [[[-2, 0], [2, 0]], [[-2, 0], [2, 0]]] };
  const other = { ...level, plan: [[[2, 0], [-2, 0]], [[2, 0], [-2, 0]]] };
  const started = [planLines(other)[0], null];
  look(level, 0);
  assert.deepEqual(full(nextHelp(level, started, 3).paths), planLines(level), 'still looking');
  look(level, Infinity);
  assert.notDeepEqual(full(nextHelp(level, started, 3).paths), planLines(level), 'done: its own way');
});

test('help takes less than 100 ms, also the first time', { skip: !!process.env.CI }, () => {
  const R = chance(61);
  let slowest = 0;
  for (const level of DRAFTS) {
    const fresh = structuredClone(level);
    const drawn = scribbles(fresh, R);
    const start = performance.now();
    nextHelp(fresh, drawn, 3);
    slowest = Math.max(slowest, performance.now() - start);
  }
  assert.ok(slowest < 100, `${slowest.toFixed(0)} ms`);
});

test('the first step names a sleeper that the drawn lines leave asleep, and only then', () => {
  const level = EXAMPLES.find((candidate) => candidate.idea === 'sleepyhead');
  const plan = planLines(level);
  const sleeper = level.flies.findIndex((light) => light.asleep);
  const other = level.flies.findIndex((light) => !light.asleep);
  assert.equal(nextHelp(level, level.flies.map(() => null), 1).bed, undefined, 'nothing drawn yet');
  assert.equal(nextHelp(level, plan, 1).bed, undefined, 'the plan wakes it');
  // Every other line goes somewhere that is not past the bed.
  const past = plan.map((path, i) => (i === other ? [level.flies[i].at, [level.flies[i].at[0], level.flies[i].at[1] - 0.6]] : path));
  assert.equal(nextHelp(level, past, 1).bed, sleeper);
});
