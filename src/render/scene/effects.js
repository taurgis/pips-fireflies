/**
 * @file The movements that are not the flight: figures that jump, the short wave
 * in which they arrive, and the good night at the end of a part. Each changes the
 * figures of one moment (`moment.js`).
 */

/** @typedef {import('../../contracts.js').Level} Level */
/** @typedef {import('../figures/cast.js').CastState} CastState */

/** Seconds a jump takes. */
const JUMP = 0.5;
/** Seconds in which all figures of a new level are there, the last one included. */
export const ARRIVE = 0.45;
const EACH = 0.25;
const LATER = 0.04;

const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const ease = (k) => k * k * (3 - 2 * k);

/** Figures that jump once, by name: `lamp0`, `flower1`. */
export function createPops() {
  /** @type {Map<string, number>} */
  const started = new Map();
  return {
    /** @param {string} key @param {number} time seconds, may lie ahead */
    start(key, time) {
      started.set(key, time);
    },
    /** 0 at rest, up to 1 in the middle of the jump. */
    value(/** @type {string} */ key, /** @type {number} */ time) {
      const from = started.get(key);
      if (from === undefined || time < from) return 0;
      if (time >= from + JUMP) {
        started.delete(key);
        return 0;
      }
      return Math.sin(((time - from) / JUMP) * Math.PI);
    },
    clear: () => started.clear(),
    /** Whether a jump is still to be seen. */
    busy(/** @type {number} */ time) {
      for (const [key, from] of started) {
        if (time < from + JUMP) return true;
        started.delete(key);
      }
      return false;
    },
  };
}

/**
 * Lanterns, then lights, come in one a moment after the other. `k` runs from 0 to 1.
 * @param {CastState} cast @param {number} k
 */
export function arriving(cast, k) {
  const part = (/** @type {number} */ n) => ease(clamp01((k * ARRIVE - Math.min(n * LATER, ARRIVE - EACH)) / EACH));
  cast.lamps.forEach((lamp, n) => {
    lamp.size = part(n);
  });
  cast.flies.forEach((fly, n) => {
    const here = part(cast.lamps.length + n);
    fly.size = here;
    // And a little from above.
    fly.height = (1 - here) * 1.5;
  });
  for (const thing of [...cast.sleepers, ...cast.flowers]) thing.size = part(0);
}

/**
 * The lights settle on the lanterns. `k` runs from 0 to 1 and stays there.
 * @param {CastState} cast @param {Level} level @param {number} k
 */
export function goodNight(cast, level, k) {
  const e = ease(k);
  cast.flies.forEach((fly, i) => {
    // At a lantern a light rises by itself, and two there stand side by side.
    const [x, z] = level.lamps[i % level.lamps.length].at;
    fly.x += (x - fly.x) * e;
    fly.z += (z - fly.z) * e;
    fly.turn *= 1 - e;
  });
}
