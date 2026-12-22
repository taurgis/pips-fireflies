/**
 * @file The scenery of what comes next, made while the child is still busy with
 * something else: the next place, and the bushes and stones of the next levels.
 * Built all at once at the tap it holds up the picture for longer than a step
 * may (docs/architecture.md, "No step blocks"); made ahead in small steps, the
 * tap only hangs it in.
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
  const found = (ids) => [...new Set(ids)].flatMap((id) => levels.find((level) => level.id === id) ?? []);

  /**
   * The places of these levels, but for the one on the screen. All eight
   * together take about 8 MB, so none is ever given up to save memory.
   * @yields {() => unknown}
   * @param {import('../contracts.js').PlaceName} here @param {readonly (number|null)[]} ids
   */
  function* places(here, ids) {
    const names = new Set(found(ids).map((level) => level.place));
    names.delete(here);
    for (const name of names) yield* board.ahead?.(placeFor(name)) ?? [];
  }

  return {
    places,
    /**
     * Make ready now, one small step at a time, what these levels need: their
     * places, then the bushes and stones of each but the one on the screen.
     * @param {import('../contracts.js').Level} now @param {readonly (number|null)[]} ids
     */
    ready(now, ids) {
      run(function* steps() {
        yield* places(now.place, ids);
        for (const level of found(ids)) {
          if (level.id !== now.id) yield* board.ahead?.(placeFor(level.place), level) ?? [];
        }
      });
    },
    /** For the night map: only the places. A child picks any level there.
     * @param {import('../contracts.js').PlaceName} here @param {readonly (number|null)[]} ids */
    map(here, ids) {
      run(() => places(here, ids));
    },
  };
}
