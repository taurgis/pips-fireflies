/** After a miss: the lantern, the lights and the spot that the board shows. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { fly } from '../../src/core/flight.js';
import { explain } from '../../src/core/miss.js';
import { lengths, lineThrough, position } from '../../src/core/path.js';
import { DRAFTS, chance, planLines, scribbles } from './levels.mjs';

const board = (more) => ({ id: 1, place: 'garden', w: 8, h: 10.4, rocks: [], plan: [], role: 'use', dots: 1, ...more });
const two = [{ at: [-3, 3], color: 'yellow' }, { at: [3, -4], color: 'blue' }];
const run = (level, ...stops) => {
  const lines = level.flies.map((f, i) => (stops[i] ? lineThrough(level, f.at, stops[i]) : null));
  const flight = fly(level, lines);
  return { lines, flight, miss: explain(level, flight) };
};

test('a win has nothing to explain', () => {
  const level = DRAFTS[0];
  assert.equal(explain(level, fly(level, planLines(level))), null);
});

test('too late: who came first, how long it waited, and where the other was then', () => {
  const level = board({ flies: two, lamps: [{ at: [-3, 0], needs: ['yellow', 'blue'] }] });
  const { lines, flight, miss } = run(level, [[-3, 0]], [[-3, 0]]);
  assert.equal(miss.why, 'late');
  assert.equal(miss.lamp, 0);
  assert.equal(miss.first.fly, 0);
  assert.equal(miss.first.color, 'yellow');
  assert.equal(miss.other.fly, 1);
  assert.equal(miss.gap, flight.lamps[0].best.gap);
  assert.ok(miss.gap > 2);
  assert.equal(miss.s, miss.first.s);
  assert.deepEqual(miss.other.at, position(lines[1], lengths(lines[1]), miss.s));
  assert.deepEqual(miss.other.rest[0], miss.other.at);
  assert.ok(Math.hypot(miss.other.rest.at(-1)[0] + 3, miss.other.rest.at(-1)[1]) < 1, 'up to the lantern');
});

test('circles at the lantern are waiting: the light is there from its first moment to its last', () => {
  const level = board({ flies: two, lamps: [{ at: [-2, 0], needs: ['yellow', 'blue'] }] });
  const round = (/** @type {number} */ turns) => Array.from({ length: turns * 12 + 1 }, (_, k) => [-2 + Math.sin((k * Math.PI) / 6), Math.cos((k * Math.PI) / 6)]);
  const passed = run(level, [[-2, 0]], [[-2, 0]]).flight.lamps[0].visits[0][0];
  assert.equal(passed.until, passed.s, 'a line that ends there is there once');
  const short = run(level, [[-2, 0], ...round(1)], [[3, 4], [-2, 0]]);
  assert.equal(short.miss.why, 'late');
  assert.equal(short.miss.first.fly, 0);
  assert.ok(short.miss.first.until - short.miss.first.s > 5, 'it waited for one circle');
  assert.equal(short.miss.gap, short.flight.lamps[0].best.gap);
  assert.deepEqual(short.miss.other.at, position(short.lines[1], lengths(short.lines[1]), short.miss.first.until), 'where the other was when it stopped');
  const long = run(level, [[-2, 0], ...round(2)], [[3, 4], [-2, 0]]);
  assert.ok(long.flight.ok, 'one more circle and they are together');
  assert.equal(long.flight.lamps[0].best.gap, 0);
  // Circles somewhere else are only a longer line.
  const away = run(level, [[-2, 0], [1, 1], [1, 2], [2, 2], [2, 1]], [[3, 4], [-2, 0]]);
  assert.equal(away.flight.ok, false);
});

test('alone: the empty half says which colour, and which light has it', () => {
  const level = board({ flies: two, lamps: [{ at: [-3, 0], needs: ['yellow', 'blue'] }] });
  const { miss } = run(level, [[-3, 0]], [[3, -2]]);
  assert.equal(miss.why, 'alone');
  assert.equal(miss.first.fly, 0);
  assert.deepEqual(miss.other, { fly: 1, color: 'blue', at: null });
  const nobody = run(level, [[0, 3]], [[3, -2]]).miss;
  assert.equal(nobody.first, undefined);
  assert.equal(nobody.other.color, 'yellow');
});

test('alone: of two lanterns it shows the one that is nearly there', () => {
  const level = board({ flies: two, lamps: [{ at: [3, 3], needs: ['yellow', 'blue'] }, { at: [-3, 0], needs: ['yellow', 'blue'] }] });
  assert.equal(run(level, [[-3, 0]], [[3, -2]]).miss.lamp, 1);
});

test('light that ran out: the line ends short, and the rest of the way is given', () => {
  const level = board({ flies: two, lamps: [{ at: [-3, -2], needs: ['yellow', 'blue'] }], light: 3 });
  const flight = fly(level, [lineThrough(level, two[0].at, [[-3, 0.1]]), lineThrough(level, two[1].at, [[2, -3]])]);
  const miss = explain(level, flight);
  assert.equal(miss.why, 'alone');
  assert.equal(miss.other.spent, true);
  assert.deepEqual(miss.other.rest, [flight.tracks[miss.other.fly].path.at(-1), [-3, -2]]);
});

test('of several dark lanterns it shows where it went wrong first', () => {
  const level = board({ flies: two, lamps: [{ at: [-3, -3], needs: ['yellow', 'blue'] }, { at: [-3, 0], needs: ['yellow', 'blue'] }] });
  const { miss, flight } = run(level, [[-3, -3]], [[-3, -3]]);
  assert.equal(miss.lamp, 1, 'the one the first light passes first');
  assert.ok(miss.s < flight.lamps[0].best.pair[0].s);
});

test('the glow that nobody answers runs out, and a lit lantern does not', () => {
  const level = board({ flies: two, lamps: [{ at: [-3, 0], needs: ['yellow', 'blue'] }] });
  const { flight } = run(level, [[-3, 0]], [[3, -2]]);
  const [glow] = flight.events.filter((e) => e.type === 'glow');
  assert.deepEqual(flight.events.filter((e) => e.type === 'out'), [{ s: glow.s + 2, type: 'out', lamp: 0, side: 0 }]);
  const late = run(level, [[-3, 0]], [[-3, 0]]).flight;
  assert.equal(late.events.filter((e) => e.type === 'out').length, 2);
  for (const draft of DRAFTS) {
    const won = fly(draft, planLines(draft));
    for (const out of won.events.filter((e) => e.type === 'out')) {
      assert.ok(out.s < won.lamps[out.lamp].best.s, `draft ${draft.id}: out after lit`);
    }
  }
});

test('a level may keep its lanterns warm longer, but not for the strict check', () => {
  const flies = [{ at: [-1.5, 3], color: 'yellow' }, { at: [2.5, 4], color: 'blue' }];
  const level = board({ flies, lamps: [{ at: [-1.5, -1], needs: ['yellow', 'blue'] }] });
  assert.equal(run(level, [[-1.5, -1]], [[-1.5, -1]]).miss.why, 'late');
  assert.equal(run({ ...level, warm: 4 }, [[-1.5, -1]], [[-1.5, -1]]).miss, null);
  const lines = flies.map((f) => lineThrough(level, f.at, [[-1.5, -1]]));
  assert.equal(fly({ ...level, warm: 4 }, lines, { reach: 0.75, warm: 1 }).ok, false);
});

test('abed: the sleeper that nobody fetched', () => {
  const level = board({ flies: [{ at: [-3, -3], color: 'yellow', asleep: true }, { at: [3, 3], color: 'blue' }], lamps: [{ at: [0, 0], needs: ['yellow', 'blue'] }] });
  const { miss } = run(level, [[0, 0]], [[0, 0]]);
  assert.equal(miss.why, 'abed');
  assert.deepEqual(miss.other, { fly: 0, color: 'yellow', at: null });
});

test('order: the lantern that had to burn first', () => {
  const level = board({ flies: [{ at: [-3, 3], color: 'yellow' }, { at: [3, 3], color: 'blue' }], lamps: [{ at: [0, 1], needs: ['yellow', 'blue'], n: 2 }, { at: [0, -3], needs: ['yellow', 'blue'], n: 1 }] });
  const { miss } = run(level, [[0, 1], [0, -3]], [[0, 1], [0, -3]]);
  assert.equal(miss.why, 'order');
  assert.equal(miss.lamp, 0);
  assert.equal(miss.before, 1);
});

test('wake: the nest and the two lights', () => {
  const level = board({ flies: [{ at: [-1, 3], color: 'yellow' }, { at: [1, 3], color: 'blue' }], lamps: [{ at: [0, -3], needs: ['yellow', 'blue'] }], sleepers: [{ at: [0, 0] }] });
  const { miss } = run(level, [[0, -3]], [[0, -3]]);
  assert.deepEqual({ ...miss, s: 0 }, { why: 'wake', s: 0, nest: 0, flies: [0, 1] });
  assert.ok(miss.s > 0);
});

test('every miss on the drafts points at a lantern that is dark', () => {
  const R = chance(31);
  for (let n = 0; n < 1200; n++) {
    const level = DRAFTS[n % DRAFTS.length];
    const flight = fly(level, scribbles(level, R));
    const miss = explain(level, flight);
    if (!miss) continue;
    // the earliest moment that went wrong, which need not be what `flight.why` names first
    if (flight.why === 'wake' || flight.why === 'abed') assert.equal(miss.why, flight.why);
    else assert.ok(['alone', 'late', 'order'].includes(miss.why));
    assert.ok(miss.s >= 0 && miss.s < Infinity, `level ${level.id}`);
    if (miss.lamp !== undefined) assert.equal(flight.lamps[miss.lamp].lit, false, `level ${level.id}`);
    if (miss.why === 'wake') assert.ok(miss.flies.length > 1);
    else assert.ok(level.flies[miss.other.fly], `level ${level.id}`);
    if (miss.why === 'order') assert.equal(level.lamps[miss.before].n, level.lamps[miss.lamp].n - 1);
  }
});
