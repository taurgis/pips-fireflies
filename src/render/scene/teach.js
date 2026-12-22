/**
 * @file The hand of a lesson and Pip's own try (docs/onboarding.md section 3).
 *
 * An empty seam: nothing is shown. Package ON writes it here. It gets the
 * board's `BoardContext` (BoardScene.js): `trace` to let Pip's lines draw
 * themselves, `tween` and `wait` for the time, `dress` for the hand.
 */

/** @typedef {import('../../contracts.js').Lesson} Lesson */
/** @typedef {import('./BoardScene.js').BoardContext} BoardContext */

/** @param {BoardContext} _board */
export function createTeach(_board) {
  return {
    /** Resolves when the hand or Pip's lines are there. @param {Lesson} _lesson */
    show(_lesson) {
      return Promise.resolve();
    },
    /** Take the hand and Pip's lines away. */
    clear() {},
  };
}
