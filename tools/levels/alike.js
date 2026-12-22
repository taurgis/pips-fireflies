/** Rule 6: no level is too like another one. From docs/reference/level-study/choose.mjs. */
import { dist } from '../../src/core/path.js';
import { partOf } from '../../src/shared/campaign.js';

/** `taught`: a level that teaches: one of part 1, or one in which Pip shows something new.
 *  `together`: a level of part 1 that teaches arriving together.
 *  @typedef {{ id: number, card: string[]|null, flies: [number, number][], lamps: [number, number][], taught: boolean,
 *    together: boolean }} Seen */

const NEAR = 8;
const NEAR_SAME = 8;
export const SAME_PICTURE = 0.6;

/** What rule 6 needs to know of a level. */
export const seenOf = (level, card) => /** @type {Seen} */ ({
  id: level.id, card, flies: level.flies.map((f) => f.at), lamps: level.lamps.map((l) => l.at), taught: partOf(level.id) === 1 || !!level.lesson?.demo,
  together: partOf(level.id) === 1 && level.lesson?.idea === 'together',
});

/** How many of the ten points two cards share. */
export const samePoints = (a, b) => (a && b ? a.reduce((n, x, i) => n + (x === b[i] ? 1 : 0), 0) : 0);

/** The mean distance between two boards, the best of the four ways of mirroring one. */
export function pictureGap(/** @type {Seen} */ a, /** @type {Seen} */ b) {
  if (a.flies.length !== b.flies.length || a.lamps.length !== b.lamps.length) return Infinity;
  let best = Infinity;
  for (const sx of [1, -1]) {
    for (const sz of [1, -1]) {
      let total = 0;
      let count = 0;
      for (const key of /** @type {const} */ (['flies', 'lamps'])) {
        const left = b[key].map(([x, z]) => /** @type {[number, number]} */ ([x * sx, z * sz]));
        for (const at of a[key]) {
          left.sort((p, q) => dist(p, at) - dist(q, at));
          total += dist(/** @type {[number, number]} */ (left.shift()), at);
          count += 1;
        }
      }
      best = Math.min(best, total / count);
    }
  }
  return best;
}

/**
 * Why `level` is too like the earlier `other`, or null.
 * @param {Seen} level @param {Seen} other
 */
export function tooAlike(level, other) {
  // the two levels that teach "together" are one problem on purpose, turned round
  if (level.together && other.together) return null;
  // a level that teaches is simple and like the one before it on purpose: only its picture counts
  const same = level.taught ? 0 : samePoints(level.card, other.card);
  if (same === 10) return `all ten points of the card are those of level ${other.id}`;
  if (Math.abs(level.id - other.id) <= NEAR && same >= NEAR_SAME) return `${same} of the ten points are those of level ${other.id}, close by`;
  if (pictureGap(level, other) < SAME_PICTURE) return `nearly the same picture as level ${other.id}`;
  return null;
}

/** For every level, the first earlier one it is too like. @param {Seen[]} levels @returns {Map<number, string>} */
export function alikeFaults(levels) {
  const sorted = [...levels].sort((a, b) => a.id - b.id);
  /** @type {Map<number, string>} */
  const faults = new Map();
  sorted.forEach((level, i) => {
    for (const other of sorted.slice(0, i)) {
      const why = tooAlike(level, other);
      if (why) {
        faults.set(level.id, why);
        break;
      }
    }
  });
  return faults;
}
