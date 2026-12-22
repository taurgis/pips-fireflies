/** @file Clever moments (docs/design.md section 7). A stand-in; package C1 writes them. */

/** @typedef {import('../contracts.js').Level} Level */
/** @typedef {import('../contracts.js').Flight} Flight */
/** @typedef {import('../contracts.js').Earned} Earned */

/** @type {readonly string[]} */
export const FEATS = Object.freeze([]);

/** What happens during one visit of a level. @param {Level} level */
export function createVisit(level) {
  return {
    /** @param {Flight} flight */
    launched(flight) { return flight.ok && level.dots > 1; },
    /** @param {number} step */
    helped(step) { return step; },
    /** @returns {string[]} */
    moments() { return []; },
  };
}

/** @param {{ part: number|null, moments: string[], feats: string[] }} result @returns {Earned|null} */
export function earn({ part, moments, feats }) {
  if (part !== null) return { part };
  const feat = moments.find((name) => !feats.includes(name));
  return feat ? { feat } : null;
}
