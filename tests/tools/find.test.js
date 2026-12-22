/** `find`: the same seed gives the same boards, and what it gives passes `check` as written. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { analyse } from '../../tools/levels/analyse.js';
import { askFor } from '../../tools/levels/find.js';
import { formatLevel } from '../../tools/levels/format.js';
import { searchBoards } from '../../tools/levels/search.js';

/** A level as it comes back from a part file. */
const reread = (level) => new Function(`return [${formatLevel(level)}][0];`)();

test('the same seed, the same boards', () => {
  const ask = askFor(21);
  const found = searchBoards({ ask, from: 0, to: 120 });
  assert.ok(found.length, 'no board in the first 120');
  assert.deepEqual(searchBoards({ ask, from: 0, to: 120 }), found);
  // a board does not depend on where the run starts
  assert.deepEqual(searchBoards({ ask, from: found[0].index, to: found[0].index + 1 }), [found[0]]);
  assert.notDeepEqual(searchBoards({ ask: askFor(21, { seed: 2 }), from: 0, to: 120 }), found);
});

test('a board that was found passes every rule once it is written and read again', () => {
  const [first] = searchBoards({ ask: askFor(26), from: 0, to: 400 });
  assert.ok(first, 'no board in the first 400');
  const level = reread(first.level);
  assert.deepEqual(level, first.level);
  assert.deepEqual(analyse(level).failures, []);
});

test('the place gives the role and, from its draft, the ideas', () => {
  const ask = askFor(121);
  assert.equal(ask.role, 'show');
  assert.deepEqual(ask.ideas, ['turn']);
  assert.deepEqual(askFor(121, { ideas: ['twins'] }).ideas, ['twins']);
  assert.equal(askFor(5).glow, 0, 'no limited light in part 1');
});
