/** Clever moments: each can be earned, none for an ordinary level, each only once. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { FEATS, createVisit, earn } from '../../src/core/feats.js';
import { fly } from '../../src/core/flight.js';
import { lineThrough } from '../../src/core/path.js';
import { DRAFTS, planLines } from './levels.mjs';

const board = (more) => ({ id: 1, place: 'garden', w: 8, h: 10.4, rocks: [], role: 'use', dots: 2,
  flies: [{ at: [-2, 4], color: 'yellow' }, { at: [2, 4], color: 'blue' }],
  lamps: [{ at: [0, 0], needs: ['yellow', 'blue'] }, { at: [0, -3], needs: ['yellow', 'blue'] }],
  plan: [[[0, 0], [0, -3]], [[0, 0], [0, -3]]], ...more });
const lines = (level, ...stops) => level.flies.map((f, i) => lineThrough(level, f.at, stops[i]));
const win = (level) => fly(level, planLines(level));
const miss = (level, end) => fly(level, lines(level, [[0, 0], [0, -3]], [end]));
const moments = (level, flights, helped) => {
  const visit = createVisit(level);
  if (helped) visit.helped(helped);
  assert.deepEqual(visit.moments(), []);
  for (const flight of flights) visit.launched(flight);
  return visit.moments();
};

test('an ordinary level gives nothing', () => {
  assert.deepEqual(moments(board({ dots: 1 }), [win(board())]), []);
});

test('a thinking level at the first flight without help', () => {
  assert.deepEqual(moments(board(), [win(board())]), ['together', 'first']);
  assert.deepEqual(moments(board({ dots: 3 }), [win(board({ dots: 3 }))]), ['flash', 'together', 'first']);
  assert.deepEqual(moments(board(), [win(board())], 1), ['together']);
  assert.deepEqual(moments(board(), [win(board())], 3), []);
});

test('another way than Pip would', () => {
  // two lanterns side by side: either one can be first
  const level = board({ flies: [{ at: [-0.3, 4], color: 'yellow' }, { at: [0.3, 4], color: 'blue' }],
    lamps: [{ at: [-2, 0], needs: ['yellow', 'blue'] }, { at: [2, 0], needs: ['yellow', 'blue'] }],
    plan: [[[-2, 0], [2, 0]], [[-2, 0], [2, 0]]] });
  assert.ok(!moments(level, [win(level)]).includes('own'));
  const flight = fly(level, lines(level, [[2, 0], [-2, 0]], [[2, 0], [-2, 0]]));
  assert.equal(flight.ok, true);
  assert.ok(moments(level, [flight]).includes('own'));
});

test('short lines when there is light to spare', () => {
  const level = board({ light: 20 });
  assert.ok(moments(level, [win(level)]).includes('short'));
  assert.ok(!moments(board({ light: 9 }), [win(level)]).includes('short'));
});

test('a thinking level with four lights', () => {
  const level = DRAFTS.find((l) => l.flies.length === 4 && l.dots > 1 && !l.flies.some((f) => f.route || f.mirrors !== undefined));
  assert.ok(moments(level, [win(level)]).includes('crowd'));
});

test('one change after a miss', () => {
  const level = board();
  assert.ok(moments(level, [miss(level, [3, -1]), win(level)]).includes('change'));
  const both = fly(level, lines(level, [[3, -4]], [[-3, -4]]));
  assert.ok(!moments(level, [both, win(level)]).includes('change'));
});

test('going on after three misses', () => {
  const level = board({ dots: 1 });
  const wrong = miss(level, [3, -1]);
  assert.deepEqual(moments(level, [wrong, wrong, wrong, win(level)]), ['again']);
  assert.deepEqual(moments(level, [wrong, wrong, win(level)]), []);
  assert.deepEqual(moments(level, [wrong, wrong, wrong, win(level)], 3), [], 'not when Pip drew it all');
});

test('a lit part goes first, and a moment counts the first time only', () => {
  assert.deepEqual(earn({ part: 2, moments: ['first'], feats: [] }), { part: 2 });
  assert.deepEqual(earn({ part: null, moments: ['together', 'first'], feats: ['together'] }), { feat: 'first' });
  assert.equal(earn({ part: null, moments: ['first'], feats: ['first'] }), null);
  assert.equal(earn({ part: null, moments: [], feats: [] }), null);
  assert.equal(FEATS.length, 8);
});
