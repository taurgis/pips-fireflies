/** The exceptions for teaching (docs/level-plan.md section 3), on levels of docs/onboarding.md. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { analyse } from '../../tools/levels/analyse.js';
import { checkLevels } from '../../tools/levels/check.js';

const board = { w: 8, h: 10.4, place: 'garden', rocks: [] };
/** Levels 3 and 4: Pip's mistake, and the same problem turned round. */
const THREE = {
  ...board, id: 3, role: 'show', dots: 1, warm: 2.5,
  flies: [{ at: [-2.9, -0.6], color: 'yellow' }, { at: [2.4, 3.5], color: 'blue' }],
  lamps: [{ at: [-0.6, -2.7], needs: ['yellow', 'blue'] }],
  plan: [[[0, 1.1], [-0.6, -2.7]], [[-0.6, -2.7]]],
  lesson: { idea: 'together', demo: { lines: [[[-0.6, -2.7]], [[-0.6, -2.7]]], redo: 0 } },
};
const FOUR = {
  ...board, id: 4, role: 'use', dots: 1, warm: 2.5,
  flies: [{ at: [-2.5, -3.1], color: 'red' }, { at: [3, 0.1], color: 'blue' }],
  lamps: [{ at: [1.1, 3.4], needs: ['red', 'blue'] }],
  plan: [[[1.1, 3.4]], [[-0.5, 0.1], [1.1, 3.4]]],
  lesson: { idea: 'together' },
};
const TEN = {
  ...board, id: 10, role: 'feast', dots: 1,
  flies: [{ at: [-3, -4], color: 'yellow' }, { at: [0.3, -4.4], color: 'blue' }, { at: [-0.4, 4.3], color: 'red' }, { at: [3, 3.8], color: 'yellow' }],
  lamps: [{ at: [-1.6, -0.9], needs: ['yellow', 'blue'] }, { at: [1.6, 0.7], needs: ['yellow', 'red'] }],
  plan: [[[-1.6, -0.9]], [[-1.6, -0.9]], [[1.6, 0.7]], [[1.6, 0.7]]],
  lesson: { idea: 'party' },
};

test('a long way round of up to four steps passes where it teaches "together"', async () => {
  for (const result of await checkLevels([THREE, FOUR], { lesson: true })) assert.deepEqual(result.failures, [], `level ${result.id}`);
});

test('the same way round is too long anywhere else', () => {
  const plain = { ...structuredClone(FOUR), lesson: undefined };
  assert.ok(analyse(plain).failures.some((f) => f.rule === 'strict'));
});

test('a spare light is found in a level that teaches too', () => {
  // two yellow lights and two lanterns that each want one: either of them can do both
  const { failures } = analyse(TEN);
  assert.deepEqual(failures.map((f) => f.text), [
    'light 0 is not needed: a plan works without it',
    'light 3 is not needed: a plan works without it',
  ]);
});
