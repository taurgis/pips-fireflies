/**
 * @file Every touch answers (GF3 of pips-engine's docs/game-feel.md). Where a
 * finger on the board has no answer of its own, a thin ring shows under it and a
 * soft tick is heard: on empty ground, on a lantern with no light chosen, behind
 * the card, and while the lights fly. On Pip there is no ring: he answers.
 */

import { readTap } from '../core/session/tap.js';

/** A fingertip, in CSS pixels, as in `game.js`. */
const FINGER = 28;

/**
 * @param {Object} deps
 * @param {{ ring(x: number, y: number): void, tick(): void }} deps.marks
 * @param {Pick<import('../contracts.js').Board, 'toGround'|'unitsFor'|'poke'>} deps.board
 * @param {Pick<ReturnType<typeof import('./game.js').createGame>, 'open'|'busy'|'skippable'>} deps.game
 * @param {Pick<ReturnType<typeof import('./tap-draw.js').createTapDraw>, 'chosen'|'handlers'>} deps.taps
 * @returns {ReturnType<typeof import('./tap-draw.js').createTapDraw>['handlers']}
 */
export function createAnswer({ marks, board, game, taps }) {
  /** Whether this tap does something that is seen or heard at once. */
  function answers(x, y) {
    if (game.skippable) return true;
    const open = game.open;
    if (!open || game.busy) return false;
    return taps.chosen !== null
      || readTap(open.level, open.session.paths, null, board.toGround(x, y), board.unitsFor(FINGER)) !== null;
  }

  return {
    ...taps.handlers,
    onDown(x, y, moving = false) {
      // Asked before the finger changes anything.
      const silent = !moving && !answers(x, y);
      const took = taps.handlers.onDown(x, y, moving);
      if (silent && !took) {
        // On Pip, he is the answer that is seen.
        if (!board.poke?.(x, y)) marks.ring(x, y);
        marks.tick();
      }
      return took;
    },
  };
}
