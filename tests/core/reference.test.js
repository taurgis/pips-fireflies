/** The rules and the drawing give the same answers as the tested ones in docs/reference. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { STRICT, fly } from '../../src/core/flight.js';
import * as path from '../../src/core/path.js';
import * as rules from '../../docs/reference/ideas/rules.mjs';
import * as theirs from '../../docs/reference/rules/path.mjs';
import { draw } from '../../docs/reference/rules/wobble.mjs';
import { isDrawn } from '../../src/core/session/grab.js';
import { DRAFTS, EXAMPLES, chance, scribbles } from './levels.mjs';

/** What both say about a flight. The reference has no `out`, and lets a light that never gets up paint "at infinity". */
const facts = (flight) => ({
  ok: flight.ok,
  why: flight.why,
  lamps: flight.lamps.map(({ visits, best, lit }) => ({ visits, best: best && { gap: best.gap, pair: best.pair, s: best.s }, lit })),
  nests: flight.nests,
  events: flight.events.filter((e) => e.s < Infinity && e.type !== 'out'),
  end: flight.end,
  tracks: flight.tracks.map(({ path: line, len, from, end, hues }) => ({ line, len, from, end, hues })),
});

const wrongWay = (level) => {
  const stops = [...level.lamps].sort((a, b) => (b.n ?? 0) - (a.n ?? 0)).map((lamp) => lamp.at);
  return level.flies.map((f, i) => (isDrawn(level, i) ? path.lineThrough(level, f.at, stops) : null));
};

test('2,000 random flights give the answers of the reference rules, with every idea in them', () => {
  const levels = [...DRAFTS, ...EXAMPLES];
  const R = chance(11);
  const whys = new Set();
  const ideas = new Set();
  for (let n = 0; n < 2000; n++) {
    const level = levels[n % levels.length];
    // now and then everybody takes the numbered lanterns the wrong way round
    const backwards = level.lamps.some((lamp) => lamp.n) && R() < 0.4;
    const lines = backwards ? wrongWay(level) : scribbles(level, R);
    const window = n % 2 ? STRICT : undefined;
    const mine = fly(level, lines, window);
    assert.deepEqual(facts(mine), facts(rules.play(level, lines, window)), `level ${level.id ?? level.idea}, flight ${n}`);
    whys.add(mine.why);
    for (const idea of level.draft?.ideas ?? []) ideas.add(idea);
  }
  assert.deepEqual([...whys].sort(), ['abed', 'alone', 'late', 'order', 'wake', 'win']);
  assert.deepEqual([...ideas].sort(), ['flower', 'hedgehog', 'mirror', 'round', 'sleepyhead', 'three', 'turn', 'twins']);
});

test('a line through the same points is drawn as in the reference', () => {
  const R = chance(5);
  for (const level of DRAFTS) {
    level.flies.forEach((f, i) => {
      if (f.route || f.mirrors !== undefined) return;
      const stops = R() < 0.5 ? level.plan[i] : [level.lamps[0].at, [(R() - 0.5) * 8, (R() - 0.5) * 10]];
      assert.deepEqual(path.lineThrough(level, f.at, stops), draw(level, f.at, stops), `level ${level.id}`);
    });
  }
});

test('lengths, positions and obstacles are those of the reference', () => {
  const R = chance(3);
  for (const level of DRAFTS.slice(0, 60)) {
    for (let n = 0; n < 20; n++) {
      const p = [(R() - 0.5) * 12, (R() - 0.5) * 14];
      assert.deepEqual(path.free(level, p), theirs.free(level, p));
    }
    const line = path.lineThrough(level, level.flies[0].at, [level.lamps[0].at, [2, -3]]);
    const len = path.lengths(line);
    assert.deepEqual(len, theirs.lengths(line));
    assert.equal(path.length(line), theirs.length(line));
    for (const s of [-1, 0, 0.3, len[len.length - 1] / 2, len[len.length - 1], 99]) {
      assert.deepEqual(path.at(line, len, s), theirs.at(line, len, s));
      assert.deepEqual(path.position(line, len, s), theirs.at(line, len, s).p);
    }
  }
});
