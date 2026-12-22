/** @file A silent stand-in that meets the contract. Package A2 writes the sound. */

/** @typedef {import('../contracts.js').Audio} Audio */

/** @returns {Audio} */
export function createAudio() {
  return {
    unlock() {},
    setMuted() {},
    setVolumes() {},
    scene() {},
    sfx() {},
    pipSay() {},
    suspend() {},
    resume() {},
  };
}
