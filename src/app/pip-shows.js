/**
 * @file What Pip shows by himself, before any words: his own try on a level with
 * something new, and the picture of a miss (docs/onboarding.md sections 3 and
 * 4). A tap skips either of them and goes on to the words.
 */

import { explain } from '../core/miss.js';
import { guard, waited } from 'pips-engine/app/guard.js';

/**
 * @param {Object} deps
 * @param {import('../contracts.js').Board} deps.board
 * @param {() => import('../contracts.js').PlayUi} deps.ui
 * @param {(name: import('../contracts-sound.js').SoundName, detail?: object) => void} deps.sound
 */
export function createPipShows({ board, ui, sound }) {
  /** Pip is trying, and whether a tap has skipped that. */
  let demoing = false;
  let skipped = false;
  /** @type {{ miss: import('../contracts.js').Miss, attempts: number }|null} on screen, its words not said yet */
  let pending = null;

  /** The words for the miss that is on the screen. */
  function tell() {
    const told = pending;
    pending = null;
    if (told) ui().missed(told.miss, told.attempts);
  }

  return {
    get demoing() { return demoing; },
    get busy() { return demoing || Boolean(pending); },
    /** A new level, or a change by the child: what was on its way is over. */
    reset() {
      demoing = false;
      pending = null;
    },
    /** A tap while Pip shows something goes on. @returns {boolean} there was something to skip */
    skip() {
      if (!demoing && !pending) return false;
      if (demoing) skipped = true;
      guard(() => board.skip());
      tell();
      return true;
    },
    /**
     * The picture of a miss first, the words after it.
     * @param {import('../contracts.js').Miss} miss @param {number} attempts
     * @param {() => boolean} alive false once the board has moved on
     */
    async miss(miss, attempts, alive) {
      pending = { miss, attempts };
      // The hedgehog has a sound of its own, which the flight has played.
      if (miss.why !== 'wake' && miss.why !== 'bump') sound('late');
      await waited(() => board.miss(miss));
      if (alive()) tell();
    },
    /**
     * His own try: he draws, the lights fly, it goes wrong and he asks.
     * @param {import('../contracts.js').Level} level
     * @param {import('../contracts.js').Session} session
     * @param {{ alive(): boolean, fly(flight: import('../contracts.js').Flight): Promise<void>, redraw(): void }} game
     */
    async try(level, session, { alive, fly, redraw }) {
      demoing = true;
      skipped = false;
      await waited(() => board.teach(level.lesson));
      if (!alive()) return;
      const flight = session.demo();
      const miss = explain(level, flight);
      if (!skipped) {
        await fly(flight);
        if (!alive()) return;
      }
      if (!skipped && miss) {
        if (miss.why !== 'bump') sound('late');
        await waited(() => board.miss(miss));
      }
      if (!alive()) return;
      demoing = false;
      // His try is one change. Where more than one of his lines is wrong he takes it back: mending
      // one of two would only bring a second miss.
      // For good: stepping forward must not bring his lines back.
      if (level.lesson.demo.wipe) session.undo({ forGood: true });
      redraw();
      if (miss) ui().missed(miss, 0);
    },
  };
}
