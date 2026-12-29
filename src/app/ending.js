/**
 * @file What happens when a level is solved: it is stored, everybody cheers, and
 * the card comes a moment later, so that the party is seen (GF1 of pips-engine's
 * docs/game-feel.md). A tap brings it at once. A finished part ends calmly after.
 */

import { createParty } from 'pips-engine/feel/party.js';
import { LEVELS_PER_PART, otherLevel, PARTS } from '../shared/campaign.js';
import { guard, waited } from 'pips-engine/app/guard.js';

/** The night map's sound comes after the one of the solved level. */
const MAP_SOUND_MS = 1600;

/**
 * @param {Object} deps
 * @param {import('../contracts.js').Board} deps.board
 * @param {() => import('../contracts.js').PlayUi} deps.ui
 * @param {(name: import('../contracts-sound.js').SoundName) => void} deps.sound
 * @param {number} deps.live how many levels there are
 * @param {(levelId: number, moments: string[]) => { isNew: boolean, earned: import('../contracts.js').Earned|null }} deps.onSolved
 * @param {() => number[]} deps.solved
 * @param {() => import('../contracts.js').Rest} deps.restNow counts a solved level
 */
export function createEnding({ board, ui, sound, live, onSolved, solved, restNow }) {
  const party = createParty();
  /** Counts up when the level is left, so that the end of a part is not heard later. */
  let run = 0;
  let mapSound = 0;

  return {
    /** The card has not come yet. */
    get waiting() { return party.waiting; },
    /** @returns {boolean} the tap brought the card */
    skip: () => party.skip(),
    /** The level is left or another one starts. */
    cancel() {
      run += 1;
      party.drop();
      globalThis.clearTimeout(mapSound);
    },
    /**
     * @param {number} levelId
     * @param {string[]} moments what `core/feats.js` saw in this visit
     * @param {() => void} shown the card is up: fit the board round it
     */
    finish(levelId, moments, shown) {
      const count = solved().length;
      const { isNew, earned } = onSolved(levelId, moments);
      const result = {
        isNew,
        earned,
        rest: restNow(),
        last: count >= live - 1 && solved().length >= live,
        other: otherLevel(solved(), live),
        more: live < LEVELS_PER_PART * PARTS.length,
      };
      const mine = run;
      ui().partying(true);
      sound('solved');
      guard(() => board.party());
      party.start(() => {
        ui().solved(result);
        shown();
        if (!earned) return;
        if ('feat' in earned) {
          sound('jar');
          return;
        }
        waited(() => board.goodNight());
        if (mine === run) mapSound = globalThis.setTimeout(() => sound('map'), MAP_SOUND_MS);
      }, { calm: board.calm === true });
    },
    /** @param {number} dt seconds */
    update(dt) {
      party.step(dt);
    },
  };
}
