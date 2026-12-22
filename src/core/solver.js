/** @file Every plan of a level and which ones work. A stand-in; package C1 writes it. */

/** @typedef {import('../contracts.js').Level} Level */

/** @param {Level} level */
export function study(level) {
  return { total: 0, all: [], near: null, level: level.id };
}
