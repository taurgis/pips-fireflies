/** The first level can be drawn and solved through the session, finger point by finger point. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createSession } from '../../src/core/session.js';
import { LEVELS } from '../../src/levels/index.js';

/** Drag from each light to the points of its plan, as a finger would. */
function drawPlan(session) {
  session.level.flies.forEach((light, i) => {
    if (light.given) return; // its line is there
    const stroke = session.begin(session.grab(light.at, 0));
    for (const point of session.level.plan[i]) stroke.to(point);
    stroke.end();
  });
}

test('drawing the missing line to the lantern solves it, and Step back takes it away', () => {
  const session = createSession(LEVELS[0]);
  assert.equal(session.ready, false);
  drawPlan(session);
  assert.equal(session.ready, true);
  assert.equal(session.solved, false, 'not before Go');
  assert.equal(session.launch().why, 'win');
  assert.equal(session.solved, true);
  assert.equal(session.undo(), true);
  assert.equal(session.ready, false);
});
