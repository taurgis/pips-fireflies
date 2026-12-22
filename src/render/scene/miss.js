/**
 * @file What a miss shows, before any words (docs/onboarding.md section 4).
 *
 * An empty seam: the lights glide home and that is all. Package ON writes the
 * picture here. It gets the board's `BoardContext` (BoardScene.js): `show` and
 * `glide` to go back to `miss.s`, `wait` to hold it, `dress` for the circle, the
 * ring and what blinks, `rest` for the piece that was left.
 */

/** @typedef {import('../../contracts.js').Miss} Miss */
/** @typedef {import('./BoardScene.js').BoardContext} BoardContext */

/** @param {BoardContext} board */
export function createMissShow(board) {
  return {
    /** Resolves when the lights are home; only then come the words. @param {Miss} _miss */
    show(_miss) {
      return board.glide(0, 0.45);
    },
    /** Take away what stayed on the board. */
    clear() {},
  };
}
