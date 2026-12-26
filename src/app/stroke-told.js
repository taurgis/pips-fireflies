/**
 * @file What a finger that draws hears on the way, each once: the light of the line is used up, and
 * the line has come up against the fence of another one.
 */

/** @param {(name: import('../contracts-sound.js').SoundName) => void} sound */
export function createStrokeTold(sound) {
  /** The lights whose light was used up in this drawing. */
  const spent = new Set();
  /** @type {number|null} the light whose fence the line is up against now */
  let against = null;

  return {
    /** @param {number} fly */
    begin(fly) {
      spent.delete(fly);
      against = null;
    },
    /** @param {number} fly @param {{ empty: boolean, blocked: number|null }} drawn */
    to(fly, { empty, blocked }) {
      if (empty && !spent.has(fly)) {
        spent.add(fly);
        sound('empty');
      }
      if (blocked !== null && blocked !== against) sound('block');
      against = blocked;
    },
    /** The finger lifts. @returns {number|null} the light whose fence it was up against */
    end() {
      const last = against;
      against = null;
      return last;
    },
  };
}
