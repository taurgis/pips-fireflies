/**
 * @file What `core/feats.js` sees of one visit to a level, as the game keeps it:
 * it goes where the lines go, so a level that was left half way does not start
 * a clean slate. On a level that was solved before, nothing can be "right the
 * first time": the child has seen it before.
 */

import { createVisit } from '../core/feats.js';

const FIRST_TIME = ['flash', 'first'];

/** @param {import('../contracts.js').Level} level @param {boolean} replay solved before this visit */
export function createRewardVisit(level, replay) {
  const visit = createVisit(level);
  return {
    launched: visit.launched,
    helped: visit.helped,
    moments: () => visit.moments().filter((name) => !replay || !FIRST_TIME.includes(name)),
  };
}
