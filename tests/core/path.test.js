/** What core/path.js adds to the reference: a quick smooth for a growing line, and its limits. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { fly } from '../../src/core/flight.js';
import { MAX_POINTS, extend, smooth, smoothOn } from '../../src/core/path.js';
import { DRAFTS, chance } from './levels.mjs';

/** The draft with the most on it. */
const fullest = [...DRAFTS].sort((a, b) => weight(b) - weight(a))[0];
function weight(level) {
  return level.flies.length * 10 + level.lamps.length * 10 + level.rocks.length + (level.sleepers?.length ?? 0) * 5 + (level.flowers?.length ?? 0) * 5;
}

/** A line wandering all over the board, as long as a line can be. */
function wander(level, from, R) {
  const raw = [[from[0], from[1]]];
  while (raw.length < MAX_POINTS) extend(level, raw, [(R() - 0.5) * level.w, (R() - 0.5) * level.h]);
  return raw;
}

test('smoothing only the end of a line gives what smoothing all of it gives', () => {
  const R = chance(23);
  for (const level of DRAFTS.slice(0, 40)) {
    const raw = [[...level.flies[0].at]];
    let line = raw.slice();
    for (let n = 0; n < 25; n++) {
      const before = raw.length;
      const tip = raw[raw.length - 1];
      extend(level, raw, [tip[0] + (R() - 0.5) * 2, tip[1] + (R() - 0.5) * 2]);
      line = smoothOn(level, raw, line, before);
      assert.deepEqual(line, smooth(level, raw), `level ${level.id}, frame ${n}`);
      if (R() < 0.2) {
        raw.length = Math.max(1, raw.length - 1 - Math.floor(R() * 20));
        line = smoothOn(level, raw, line, raw.length);
        assert.deepEqual(line, smooth(level, raw), `level ${level.id}, cut back`);
      }
    }
  }
});

test('a line stops at its largest number of points', () => {
  const raw = wander(DRAFTS[0], DRAFTS[0].flies[0].at, chance(2));
  assert.equal(raw.length, MAX_POINTS);
  assert.equal(extend(DRAFTS[0], raw, [-3, -4]), false);
  assert.equal(raw.length, MAX_POINTS);
});

// times only count on a machine of our own, not on a shared one
test('smoothing and flying the fullest draft with the longest lines takes under 4 ms', { skip: !!process.env.CI }, () => {
  const R = chance(9);
  const lines = fullest.flies.map((f) => (f.route || f.mirrors !== undefined ? null : smooth(fullest, wander(fullest, f.at, R))));
  const drawing = lines.findIndex(Boolean);
  const raw = lines[drawing].slice(0, MAX_POINTS - 8);
  const times = [];
  for (let n = 0; n < 30; n++) {
    const start = performance.now();
    const line = smoothOn(fullest, lines[drawing], lines[drawing], raw.length);
    fly(fullest, lines.map((l, i) => (i === drawing ? line : l)));
    times.push(performance.now() - start);
  }
  times.sort((a, b) => a - b);
  assert.ok(times[15] < 4, `median ${times[15].toFixed(1)} ms on level ${fullest.id}`);
});
