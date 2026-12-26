/** The level tools and the two later ideas: fences (`apart`) and ticklish lights. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS as TRIAL } from '../../docs/reference/apart-ticklish/levels.js';
import { analyse } from '../../tools/levels/analyse.js';
import { askFor } from '../../tools/levels/find.js';
import { formatLevel } from '../../tools/levels/format.js';
import { PLANNED, needsLesson } from '../../tools/levels/ideas.js';
import { roleOf } from '../../tools/levels/roles.js';
import { searchBoards } from '../../tools/levels/search.js';
import { placeOf } from '../../src/shared/campaign.js';

/** A trial level at a place of the game. */
const placed = (trial, id) => ({ ...structuredClone(TRIAL[trial - 1]), id, place: placeOf(id), role: roleOf(id) });

/** Two lights, one lantern, straight lines: nothing in anybody's way. */
const simple = (id, idea) => ({
  id, place: placeOf(id), w: 8, h: 10.4, role: roleOf(id), dots: 1, [idea]: true,
  flies: [{ at: [-3, 2.8], color: 'yellow' }, { at: [3, 2.8], color: 'blue' }],
  lamps: [{ at: [0, -2.8], needs: ['yellow', 'blue'] }],
  rocks: [],
  plan: [[[0, -2.8]], [[0, -2.8]]],
});
/** The same two, each going to the other side first: the lines cross, and both are there at once. */
const crosswise = (id, idea) => ({ ...simple(id, idea), plan: [[[2, 0], [0, -2.8]], [[-2, 0], [0, -2.8]]] });

const texts = (level, rule, options) => analyse(level, options).failures.filter((f) => f.rule === rule).map((f) => f.text);
const has = (level, rule, pattern, options) => {
  const found = texts(level, rule, options);
  assert.ok(found.some((text) => pattern.test(text)), `${pattern}: ${JSON.stringify(found)}`);
};

test('fences come first in part 16, ticklish lights in part 18, and both with a lesson', () => {
  has(simple(142, 'apart'), 'part', /apart comes first in part 16/);
  has(simple(162, 'ticklish'), 'part', /ticklish comes first in part 18/);
  assert.ok(needsLesson(151) && needsLesson(171));
  has(simple(151, 'apart'), 'lesson', /needs a lesson/, { lesson: true });
  // the old level that still holds the place needs none
  assert.deepEqual(texts({ ...simple(151, 'apart'), apart: undefined }, 'lesson', { lesson: true }), []);
});

test('fences go with neither tickling, the mirror nor limited light', () => {
  has({ ...simple(182, 'apart'), ticklish: true }, 'part', /apart and ticklish do not go together/);
  const mirror = simple(182, 'apart');
  mirror.flies[1].mirrors = 0;
  mirror.plan[1] = [];
  has(mirror, 'part', /apart and mirror do not go together/);
  has({ ...simple(182, 'apart'), light: 20 }, 'part', /apart and glow/);
});

test('an idea is on or left out', () => {
  has({ ...simple(182, 'apart'), apart: false }, 'form', /apart is true or left out/);
});

test('a plan for a fence level neither crosses nor crowds', () => {
  assert.deepEqual(texts(simple(152, 'apart'), 'strict'), []);
  has(crosswise(152, 'apart'), 'strict', /lights 0 and 1 cross in the plan/);
  const crowded = { ...simple(152, 'apart'), plan: [[[-0.15, 1], [0, -2.8]], [[0.15, 1], [0, -2.8]]] };
  has(crowded, 'strict', /come closer than 0.4/);
});

test('a plan for ticklish lights has no bump, not even a near one', () => {
  assert.deepEqual(texts(simple(172, 'ticklish'), 'strict'), []);
  has(crosswise(172, 'ticklish'), 'strict', /fails when checked strictly \(bump\)/);
});

test('Pip\'s own try ends against a fence, or in giggles', () => {
  const fence = placed(1, 151);
  assert.deepEqual(analyse(fence, { lesson: true }).failures, []);
  fence.lesson.demo.lines[0] = [[0.3, 2.5]];
  has(fence, 'lesson', /does not end against a fence/);
  fence.lesson.demo.lines[0] = [[-1, -1]];
  has(fence, 'lesson', /two lines of Pip's own try cross/);
  const tickle = placed(6, 171);
  assert.deepEqual(analyse(tickle, { lesson: true }).failures, []);
  // a try that simply stays short is not the miss to show
  tickle.lesson.demo.lines[0] = [[0, 2]];
  has(tickle, 'lesson', /it has to show "bump"/);
});

test('the idea has to stop a plan that a child would think of', () => {
  has(simple(152, 'apart'), 'idea', /the fences stop no tempting plan/);
  has(simple(172, 'ticklish'), 'idea', /the tickling stops no tempting plan/);
});

test('trial levels pass, and the simulated child counts a second go after a bump', () => {
  for (const [trial, id] of [[2, 152], [4, 155], [8, 176], [10, 180]]) {
    const result = analyse(placed(trial, id));
    assert.deepEqual(result.failures, [], `trial ${trial}`);
    assert.equal(result.facts.blocked, true, `trial ${trial}: the first try meets the idea`);
  }
  assert.ok(analyse(placed(8, 176)).facts.tries > 1);
});

test('the places planned for them ask for them', () => {
  assert.deepEqual(askFor(153).ideas, ['apart']);
  assert.deepEqual(askFor(157).ideas, ['apart', 'three']);
  assert.equal(askFor(153).glow, 0);
  assert.deepEqual(askFor(171).ideas, ['ticklish']);
  for (const id of PLANNED.ticklish) assert.ok(askFor(id).ideas.includes('ticklish'), String(id));
});

test('a board found for a fence or a ticklish place passes the check, written and read again', () => {
  // a run of boards in which the search is known to find one
  for (const [id, from, idea] of /** @type {const} */ ([[152, 300, 'apart'], [176, 100, 'ticklish']])) {
    const [first] = searchBoards({ ask: askFor(id), from, to: from + 100 });
    assert.ok(first, `no board for ${id}`);
    const level = new Function(`return [${formatLevel(first.level)}][0];`)();
    assert.equal(level[idea], true);
    assert.deepEqual(analyse(level).failures, []);
  }
});
