/**
 * The 200 drafts against the rules: what the checker refuses, so that a change to a rule or to the
 * game's own code shows here. The part files are checked by `npm run levels check`.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { alikeFaults } from '../../tools/levels/alike.js';
import { analyse } from '../../tools/levels/analyse.js';
import { loadDrafts } from '../../tools/levels/load.js';

test('at least 180 drafts pass, and the known faults are found', () => {
  const results = loadDrafts().levels.map((level) => analyse(level));
  const alike = alikeFaults(results.flatMap((r) => (r.seen ? [r.seen] : [])));
  const refused = results.flatMap((r) => (r.failures.length || alike.has(r.id) ? [r.id] : []));
  assert.ok(refused.length <= 20, `${refused.length} refused: ${refused.join()}`);
  const by = (rule) => results.filter((r) => r.failures.some((f) => f.rule === rule)).map((r) => r.id);
  // the old firefly is for nothing in these two
  assert.deepEqual(by('needed'), [114, 120]);
  // made again: too much like another draft (docs/level-plan.md section 3)
  for (const id of [28, 119, 143]) assert.ok(alike.has(id), `draft ${id}`);
});
