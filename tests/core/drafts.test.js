/** The 200 drafts and the examples in the rules and the solver. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { STRICT, fly } from '../../src/core/flight.js';
import { length } from '../../src/core/path.js';
import { study } from '../../src/core/solver.js';
import { DRAFTS, EXAMPLES, planLines } from './levels.mjs';

test('the plan of every draft passes strictly, within its light', () => {
  assert.equal(DRAFTS.length, 200);
  for (const level of DRAFTS) {
    const lines = planLines(level);
    assert.equal(fly(level, lines, STRICT).why, 'win', `draft ${level.id}`);
    if (level.light) assert.ok(lines.every((line) => !line || length(line) <= level.light), `draft ${level.id}: light`);
  }
});

test('the plan of every example wins as played', () => {
  for (const level of EXAMPLES) assert.equal(fly(level, planLines(level)).why, 'win', level.idea ?? level.place);
});

test('the solver finds a plan for every draft, and sees which lights are needed', () => {
  const spare = [];
  for (const level of DRAFTS) {
    const found = study(level);
    assert.ok(found && found.good.length, `draft ${level.id}: no plan`);
    if (found.needed.includes(false)) spare.push(level.id);
  }
  // in these two the old firefly is for nothing: whoever makes these levels has to change them
  assert.deepEqual(spare, [114, 120]);
});
