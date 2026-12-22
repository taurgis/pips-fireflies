/** @file What went wrong, facts only. A first version; package C1 replaces it. */

/** @typedef {import('../contracts.js').Level} Level */
/** @typedef {import('../contracts.js').Flight} Flight */
/** @typedef {import('../contracts.js').Miss} Miss */

/** The first lantern that stayed dark. @param {Level} level @param {Flight} flight @returns {Miss|null} */
export function explain(level, flight) {
  const lamp = flight.lamps.findIndex((result) => !result.lit);
  if (lamp < 0) return null;
  return { why: flight.why === 'late' ? 'late' : 'alone', lamp };
}
