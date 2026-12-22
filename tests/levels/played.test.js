/**
 * Every level there is, live or waiting in its part file, played the way the game plays it: a finger
 * draws the plan into a session, and Go. The rules themselves are `npm run levels check`.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createSession } from '../../src/core/session.js';
import { LEVELS } from '../../src/levels/index.js';
import { planLines } from '../../tools/levels/lines.js';
import { loadDrafts, loadParts } from '../../tools/levels/load.js';

/** Put the finger on each light and follow its line. */
function playPlan(level) {
  const session = createSession(level);
  planLines(level).forEach((line, i) => {
    if (!line || level.flies[i].given) return; // nobody draws this light, or its line is there
    const grab = session.grab(level.flies[i].at, 1);
    assert.equal(grab?.fly, i, `level ${level.id}: the finger finds light ${i}`);
    const stroke = session.begin(grab);
    for (const p of line) stroke.to(p);
    stroke.end();
  });
  return session.launch();
}

test('the plan of every level wins in the game', async () => {
  const parts = await loadParts();
  const levels = new Map([...parts.levels, ...LEVELS].map((level) => [level.id, level]));
  for (const level of levels.values()) assert.ok(playPlan(level).ok, `level ${level.id}`);
});

// the drafts are what the parts are made from: they keep this honest while there are few parts
test('so does the plan of every draft', () => {
  for (const level of loadDrafts().levels) assert.ok(playPlan(level).ok, `draft ${level.id}`);
});
