/**
 * @file What a finger landed on. It may land well beside: the nearest of a light, the end of a line
 * and a line halfway counts, and a light or an end a little before a line that is as near. A line
 * that is given is not to be drawn again, so its light takes no finger.
 */

import { dist } from '../path.js';

/** @typedef {import('../../contracts.js').Level} Level */
/** @typedef {import('../../contracts.js').Path} Path */
/** @typedef {import('../../contracts.js').Point} Point */
/** @typedef {import('../../contracts.js').Grab} Grab */

/** A light whose line the child draws: not the old firefly and not a reflection. */
export const isDrawn = (/** @type {Level} */ level, /** @type {number} */ i) => !level.flies[i].route && level.flies[i].mirrors === undefined;

/** The lights whose line a child can change so that `flies` go another way: a reflection through its
 *  friend. A given line and the old firefly are left out. */
export const changeable = (/** @type {Level} */ level, /** @type {readonly number[]} */ flies) => [
  ...new Set(flies.map((i) => level.flies[i].mirrors ?? i).filter((i) => isDrawn(level, i) && !level.flies[i].given)),
];

/**
 * @param {Level} level @param {(Path|null)[]} paths @param {Point} p
 * @param {number} room a fingertip in world units (28 CSS pixels); a light takes at least 1.15
 * @returns {Grab | null}
 */
export function grabAt(level, paths, p, room) {
  /** @type {(Grab & { score: number }) | null} */
  let best = null;
  const offer = (/** @type {number} */ fly, /** @type {number} */ from, /** @type {number} */ score) => {
    if (!best || score < best.score) best = { fly, from, score };
  };
  level.flies.forEach((light, i) => {
    if (!isDrawn(level, i) || light.given) return;
    const home = dist(p, light.at);
    if (home < Math.max(1.15, room)) offer(i, 0, home - 0.5);
    const path = paths[i];
    if (!path) return;
    const end = dist(p, path[path.length - 1]);
    if (end < Math.max(0.95, room * 0.85)) offer(i, path.length - 1, end - 0.2);
    let halfway = -1;
    let near = Math.max(0.5, room * 0.45);
    path.forEach((q, k) => {
      const d = dist(p, q);
      if (d < near) {
        near = d;
        halfway = k;
      }
    });
    if (halfway > 0) offer(i, halfway, near);
  });
  const found = /** @type {(Grab & { score: number }) | null} */ (best);
  return found && { fly: found.fly, from: found.from };
}
