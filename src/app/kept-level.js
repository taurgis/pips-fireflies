/**
 * @file A level that was left half way goes on where it was: in memory as it was left, and in the
 * save, so that its lines and its steps back are still there after the page was closed, dropped or
 * reloaded. The save holds the last one only, as Pip's Wind-Ups and Burrow do.
 */

import { createSession } from '../core/session.js';
import { keepLevel, openKept } from '../core/session/saved.js';
import { createRewardVisit } from './visit.js';

/** @typedef {import('../contracts.js').Level} Level */
/** @typedef {import('../contracts.js').Halfway} Halfway */
/** A level on the screen: its session, and what counts for a light jar. */
/** @typedef {{ session: import('../contracts.js').Session, visit: ReturnType<typeof createRewardVisit> }} Play */

/** @param {{ get(): Halfway | null, set(halfway: Halfway | null): void }} store the save's `halfway` */
export function createKept(store) {
  /** The levels that were left since the page was opened. @type {Map<number, Play>} */
  const left = new Map();

  const drop = (/** @type {number} */ id) => {
    if (store.get()?.level === id) store.set(null);
  };

  return {
    /** A level as it is to be opened. @param {Level} level @param {boolean} replay it was solved before */
    open(level, replay) {
      const found = left.get(level.id);
      if (found) return { play: found, resumed: true };
      const saved = openKept(level, store.get());
      const play = {
        session: createSession(level, saved?.snapshot),
        visit: createRewardVisit(level, replay, saved?.seen),
      };
      return { play, resumed: Boolean(saved) };
    },
    /** A level is left. @param {Level} level @param {Play} play @param {boolean} worked there is something to go on with */
    leave(level, play, worked) {
      if (worked) left.set(level.id, play);
      else left.delete(level.id);
    },
    /** After every change of an open level: store what a reload must not lose.
     * @param {Level} level @param {Play} play @param {boolean} worked */
    note(level, { session, visit }, worked) {
      if (worked) store.set(keepLevel(level, session.snapshot(), visit.state()));
      else drop(level.id);
    },
    /** A level is solved. @param {number} id */
    done(id) {
      left.delete(id);
      drop(id);
    },
    clear() {
      left.clear();
    },
  };
}
