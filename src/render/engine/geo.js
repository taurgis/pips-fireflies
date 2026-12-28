/** @file The shapes every model is built from, from pips-engine, and one detail of this game's own. */

import { DETAIL } from 'pips-engine/look/geo.js';

export * from 'pips-engine/look/geo.js';

/**
 * What is large in a place and shows its corners from above: a bush, a parasol, a
 * cloud. A place gives it to those makers only. The garden is looked at from above,
 * so it has more corners the way round and fewer rings: nearly the same triangles.
 * An even number of rings keeps one at the widest point. `tiny` stays as it was:
 * nobody sees the corners of a flower's heart. Battery saver stays coarse.
 */
export const LARGE_DETAIL = Object.freeze({
  high: { ...DETAIL.high, big: [22, 6], mid: [15, 4], small: [10, 4], sides: 16, ring: [5, 16] },
  balanced: { ...DETAIL.balanced, big: [18, 4], mid: [12, 4], small: [9, 4], sides: 14, ring: [4, 14] },
  saver: DETAIL.saver,
});
