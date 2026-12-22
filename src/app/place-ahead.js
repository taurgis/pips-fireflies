/**
 * @file The scenery of the next place, made while the child is still in this
 * one. Built all at once at the change it holds up the picture for longer than
 * a step may (docs/architecture.md, "No step blocks"); made ahead in small
 * steps, the change only hangs it in.
 */

import { createWarmUp } from './warm-up.js';

/**
 * @param {Object} deps
 * @param {import('../contracts.js').Board} deps.board
 * @param {readonly import('../contracts.js').Level[]} deps.levels
 * @param {(name: import('../contracts.js').PlaceName) => import('../contracts.js').Place} deps.placeFor
 * @param {(plan: () => Iterable<() => unknown>) => void} [deps.run] a test passes its own, so that it needs no page
 */
export function createPlaceAhead({ board, levels, placeFor, run = (plan) => createWarmUp(plan).start() }) {
  return {
    /**
     * Make ready the places of these levels, but for the one on the screen.
     * @param {import('../contracts.js').PlaceName} here @param {readonly (number|null)[]} ids
     */
    ready(here, ids) {
      const names = new Set(ids.flatMap((id) => levels.find((level) => level.id === id)?.place ?? []));
      names.delete(here);
      if (!names.size) return;
      run(function* steps() {
        for (const name of names) yield* board.ahead?.(placeFor(name)) ?? [];
      });
    },
  };
}
