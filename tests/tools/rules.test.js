/** `levels check` refuses one made-up bad level for each rule, and says which rule it is. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { analyse } from '../../tools/levels/analyse.js';
import { checkLevels, faultLines } from '../../tools/levels/check.js';
import { loadDrafts } from '../../tools/levels/load.js';

const { levels: DRAFTS } = loadDrafts();
/** A copy of a draft that passes every rule, to spoil. */
const good = (id) => structuredClone(DRAFTS[id - 1]);
const rules = (result) => [...new Set(result.failures.map((f) => f.rule))];

/** Two lights, one lantern, straight lines: the simplest level of part 2. */
const simple = () => ({
  id: 12, place: 'garden', w: 8, h: 10.4, role: 'use', dots: 1,
  flies: [{ at: [-3, 2.8], color: 'yellow' }, { at: [3, 2.8], color: 'blue' }],
  lamps: [{ at: [0, -1.4], needs: ['yellow', 'blue'] }],
  rocks: [],
  plan: [[[0, -1.4]], [[0, -1.4]]],
});

test('the levels to spoil pass', () => {
  for (const level of [simple(), good(37), good(21)]) assert.deepEqual(analyse(level).failures, [], `level ${level.id}`);
});

test('the data: a plan is missing', () => {
  const level = simple();
  level.plan = [[[0, -1.4]]];
  assert.deepEqual(rules(analyse(level)), ['form']);
});

test('ideas of the part: a hedgehog before its part', () => {
  const level = simple();
  level.sleepers = [{ at: [-3, -4] }];
  assert.ok(analyse(level).failures.some((f) => f.rule === 'part' && /hedgehog comes first in part 4/.test(f.text)));
});

test('rule 1: the plan is only just too short for a lantern', () => {
  const level = simple();
  level.plan[1] = [[1.6, 0]];
  assert.ok(rules(analyse(level)).includes('strict'));
});

test('rule 1: somebody has to fly a long way round', () => {
  const level = simple();
  // yellow lives next to the lantern and has to lose more than five steps
  level.flies[0].at = [-1.5, -1.4];
  level.plan[0] = [[-2.4, 0.6], [0, -1.4]];
  const { failures } = analyse(level);
  assert.ok(failures.some((f) => f.rule === 'strict' && /wait|longer/.test(f.text)), JSON.stringify(failures));
});

test('rule 2: both lines brush past the hedgehog', () => {
  const level = {
    ...simple(), id: 32, place: 'pond',
    flies: [{ at: [-1.35, 4.2], color: 'yellow' }, { at: [1.35, 4.2], color: 'blue' }],
    lamps: [{ at: [0, -4.2], needs: ['yellow', 'blue'] }],
    sleepers: [{ at: [0, 0] }],
    plan: [[[-1.35, 0], [0, -4.2]], [[1.35, 0], [0, -4.2]]],
  };
  // the calm plan holds, and a finger that wanders takes both lights onto the hedgehog
  assert.deepEqual(rules(analyse(level)), ['finger']);
});

test('rule 3: one of two yellow lights has nothing to do', () => {
  const level = simple();
  level.flies.push({ at: [0, 4.2], color: 'yellow' });
  level.plan.push([[0, -1.4]]);
  const { failures } = analyse(level);
  assert.ok(failures.some((f) => f.rule === 'needed' && /not needed/.test(f.text)), JSON.stringify(failures));
});

test('rule 4: a hedgehog that nobody comes near', () => {
  const level = { ...simple(), id: 32, place: 'pond', sleepers: [{ at: [-3, -4.2] }] };
  assert.ok(analyse(level).failures.some((f) => f.rule === 'idea' && /hedgehog/.test(f.text)));
});

test('rule 4: a limit of light that never matters', () => {
  const level = { ...simple(), light: 40 };
  assert.ok(analyse(level).failures.some((f) => f.rule === 'idea' && /light/.test(f.text)));
});

test('rule 5: a peak that everybody solves at once', () => {
  const level = { ...simple(), id: 29, place: 'pond', role: 'peak', dots: 3 };
  const { failures } = analyse(level);
  assert.ok(failures.some((f) => f.rule === 'role' && /tries/.test(f.text)), JSON.stringify(failures));
});

test('rule 6: the same level twice', async () => {
  const first = simple();
  const second = { ...simple(), id: 13, role: 'twist' };
  const [one, two] = await checkLevels([first, second]);
  assert.ok(!one.failures.some((f) => f.rule === 'alike'));
  assert.match(faultLines([two]).join('\n'), /level 13 {2}\[6 not too alike\]/);
});

test('rule 7: two lanterns on top of each other', () => {
  const level = good(37);
  level.lamps[1].at = [level.lamps[0].at[0] + 1, level.lamps[0].at[1]];
  assert.ok(analyse(level).failures.some((f) => f.rule === 'fits' && /apart/.test(f.text)));
});

test('rule 7: a light at the very edge', () => {
  const level = simple();
  level.flies[0].at = [-3.8, 2.8];
  assert.ok(analyse(level).failures.some((f) => f.rule === 'fits' && /edge/.test(f.text)));
});

test('Pip\'s own try has to miss', () => {
  const level = { ...simple(), lesson: { idea: 'together', demo: { lines: [[[0, -1.4]], [[0, -1.4]]], redo: 0 } } };
  assert.ok(analyse(level).failures.some((f) => f.rule === 'lesson' && /wins/.test(f.text)));
});

test('the first level with something new needs Pip\'s own try, outside the drafts', () => {
  const level = good(31);
  assert.ok(!analyse(level).failures.some((f) => f.rule === 'lesson'));
  assert.ok(analyse(level, { lesson: true }).failures.some((f) => f.rule === 'lesson'));
});
