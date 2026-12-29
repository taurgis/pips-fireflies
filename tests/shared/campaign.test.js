/**
 * The shape of the journey (docs/design.md section 8). The rules for which level is open are pips-engine's and tested there
 * (`tests/shared/journey.test.js`); here, that this game takes the right one.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS_PER_PART, PARTS, isOpen, levelAt, partOf, placeOf } from '../../src/shared/campaign.js';
import { LEVELS } from '../../src/levels/index.js';

const upTo = (n) => Array.from({ length: n }, (_, i) => i + 1);

test('twenty parts of ten levels, two hundred in all', () => {
  assert.equal(PARTS.length * LEVELS_PER_PART, 200);
  assert.deepEqual([1, 10, 11, 200].map(partOf), [1, 1, 2, 20]);
  assert.deepEqual([1, 20, 21, 51, 71, 101, 121, 151, 171].map(placeOf),
    ['garden', 'garden', 'pond', 'forest', 'beach', 'snow', 'roofs', 'cave', 'clouds']);
  assert.equal(placeOf(201), undefined);
  assert.equal(levelAt(2, 1), 11);
  assert.equal(levelAt(20, 10), 200);
});

test('one unsolved level never closes the game, two do', () => {
  assert.equal(isOpen(1, []), true);
  assert.equal(isOpen(2, []), false, 'the first level of its part is not solved');
  assert.equal(isOpen(7, upTo(5)), true, 'only level 6 is missing');
  assert.equal(isOpen(8, upTo(5)), false);
  assert.equal(isOpen(9, [9]), true, 'a solved level stays open');
});

test('every live level is in the place of its part', () => {
  LEVELS.forEach((level, i) => {
    assert.equal(level.id, i + 1);
    assert.equal(level.place, placeOf(level.id), `level ${level.id}`);
  });
});
