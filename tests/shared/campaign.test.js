import test from 'node:test';
import assert from 'node:assert/strict';
import {
  LEVELS_PER_PART, PARTS, isOpen, levelAt, nextLevel, otherLevel, partOf, placeOf,
} from '../../src/shared/campaign.js';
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
  assert.equal(isOpen(3, [1]), true);
  assert.equal(isOpen(4, [1]), false);
  assert.equal(isOpen(5, [1, 3, 4]), true, 'only level 2 is missing');
  assert.equal(isOpen(9, [9]), true, 'a solved level stays open');
});

test('a part opens with its first level', () => {
  assert.equal(isOpen(11, upTo(9)), true, 'level 10 was skipped');
  assert.equal(isOpen(12, upTo(9)), false, 'level 11 comes first');
  assert.equal(isOpen(12, [...upTo(9), 11]), true);
});

test('Play opens the first level that waits, and the card offers the one after it', () => {
  assert.deepEqual([nextLevel([], 200), otherLevel([], 200)], [1, null]);
  assert.deepEqual([nextLevel([1, 2, 3], 200), otherLevel([1, 2, 3], 200)], [4, 5]);
  assert.deepEqual([nextLevel([1, 2, 3, 5], 200), otherLevel([1, 2, 3, 5], 200)], [4, 6]);
  assert.deepEqual([nextLevel(upTo(10), 10), otherLevel(upTo(10), 10)], [1, null]);
});

test('every live level is in the place of its part', () => {
  LEVELS.forEach((level, i) => {
    assert.equal(level.id, i + 1);
    assert.equal(level.place, placeOf(level.id), `level ${level.id}`);
  });
});
