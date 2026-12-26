/** What a finger that draws hears on the way, each once. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createStrokeTold } from '../../src/app/stroke-told.js';

test('one tap for each time the line comes up against a fence, and the light used up once', () => {
  const heard = [];
  const told = createStrokeTold((name) => heard.push(name));
  told.begin(0);
  for (const blocked of [null, 1, 1, null, 1, 2]) told.to(0, { empty: false, blocked });
  told.to(0, { empty: true, blocked: 2 });
  told.to(0, { empty: true, blocked: 2 });
  assert.deepEqual(heard, ['block', 'block', 'block', 'empty']);
  assert.equal(told.end(), 2);
  assert.equal(told.end(), null);
});
