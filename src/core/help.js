/** @file Help in three steps, from the plan of the level. A first version; package C1 replaces it. */
import { lineThrough } from './path.js';

/** @typedef {import('../contracts.js').Level} Level */
/** @typedef {import('../contracts.js').Path} Path */
/** @typedef {import('../contracts.js').Help} Help */

/** @param {Level} level @param {(Path|null)[]} paths @param {1|2|3} step @returns {Help} */
export function nextHelp(level, paths, step) {
  if (step === 1) return { step, lamp: 0 };
  const drawn = (i) => lineThrough(level, level.flies[i].at, level.plan[i]);
  if (step === 2) {
    const fly = Math.max(0, paths.findIndex((path) => !path));
    return { step, fly, path: drawn(fly) };
  }
  return { step: 3, paths: level.flies.map((light, i) => drawn(i)) };
}
