/** What the screens show for nothing, half and everything solved (docs/plan.md, H1). */
import test from 'node:test';
import assert from 'node:assert/strict';
import { stretches } from 'pips-engine/ui/walk/progress.js';
import { jarsBeside, partsOf, waitingLevel } from '../../../src/ui/home/progress.js';
import { levels, upTo } from './harness.js';

test('the child is at the first level that waits, and nowhere when all are solved', () => {
  assert.equal(waitingLevel(levels(40), []), 1);
  assert.equal(waitingLevel(levels(40), upTo(20)), 21);
  assert.equal(waitingLevel(levels(40), upTo(40)), null);
  // One stubborn level does not hold the child up.
  assert.equal(waitingLevel(levels(40), [1, 2, 4]), 3);
});

test('parts: nothing solved, half solved and everything solved', () => {
  const flags = (solved) => partsOf(levels(40), solved).map((part) => [part.reached, part.finished]);
  assert.deepEqual(flags([]), [[true, false], [false, false], [false, false], [false, false]]);
  assert.deepEqual(flags(upTo(20)), [[true, true], [true, true], [true, false], [false, false]]);
  assert.deepEqual(flags(upTo(40)), [[true, true], [true, true], [true, true], [true, true]]);
  const [first] = partsOf(levels(40), upTo(4));
  assert.deepEqual(first.slots.map((slot) => slot.state), [
    'done', 'done', 'done', 'done', 'open', 'open', 'ahead', 'ahead', 'ahead', 'ahead',
  ]);
});

test('a part with fewer than ten live levels is not lit yet', () => {
  const parts = partsOf(levels(15), upTo(15));
  assert.deepEqual(parts.map((part) => part.finished), [true, false]);
  assert.equal(parts[1].slots.length, 5);
});

test('parts in one place make one stretch of the road', () => {
  const found = stretches(partsOf(levels(60), []));
  assert.deepEqual(found.map((stretch) => [stretch.place, stretch.parts.length]), [['garden', 2], ['pond', 3], ['forest', 1]]);
});

test('beside Pip: the newest jar first, three at most', () => {
  assert.deepEqual(jarsBeside([], null), []);
  assert.deepEqual(jarsBeside(['first'], null), ['first']);
  assert.deepEqual(jarsBeside(['first', 'own', 'crowd', 'again'], null), ['again', 'crowd', 'own']);
  assert.deepEqual(jarsBeside(['first', 'own', 'crowd', 'again'], { feat: 'first' }), ['first', 'again', 'crowd']);
  assert.deepEqual(jarsBeside(['first'], { part: 1 }), ['first']);
});
