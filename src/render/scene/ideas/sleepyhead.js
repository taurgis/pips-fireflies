/**
 * @file The sleepyhead on the board: it lies on a leaf with its eyes shut and its
 * light out, and jumps up when a light passes. When nobody came by it snores at
 * the end of the flight and its bed blinks: that is what this miss shows
 * (docs/onboarding.md section 6). When it sets off is in the Flight.
 */

import { createBeds } from '../../figures/sleepyhead.js';

/** @typedef {import('../moment.js').Moment} Moment */

/** How high it jumps as it wakes. */
const JUMP = 0.6;

const sleepers = (/** @type {import('../../../contracts.js').Level} */ level) => level.flies
  .flatMap((fly, i) => (fly.asleep ? [i] : []));

/** Still in bed at this moment. Under a finger that draws its line it is up. */
const inBed = (/** @type {Moment} */ { flight, s, drawing }, /** @type {number} */ i) => {
  const { from } = flight.tracks[i];
  return !(s >= from) && !(drawing === i && from === Infinity);
};

/** The flight is at its end and nobody ever came by. */
function forgotten(/** @type {Moment} */ moment, /** @type {number} */ i) {
  const { flight, s, drawing } = moment;
  return inBed(moment, i) && drawing === null && !flight.ok && flight.tracks[i].from === Infinity
    && s > 0 && s >= flight.end;
}

/** 0 to 1, what pulses; half in calm motion. */
const beat = (/** @type {Moment} */ { time, calm }, /** @type {number} */ speed) => (calm ? 0.5 : 0.5 + 0.5 * Math.sin(time * speed));

/** @type {import('./index.js').BoardIdea} */
export const sleepyhead = {
  name: 'sleepyhead',
  uses: (level) => level.flies.some((fly) => fly.asleep),
  dress(cast, moment) {
    for (const i of sleepers(moment.level)) {
      const fly = cast.flies[i];
      // It breathes deeply as it snores, and hops out of bed.
      if (forgotten(moment, i)) fly.pulse = beat(moment, 4);
      else if (!fly.asleep) fly.height = (fly.height ?? 0) + moment.pop(`up${i}`) * JUMP;
    }
  },
  pops: (event) => (event.type === 'up' ? `up${event.fly}` : null),
  props(level, preset) {
    const beds = createBeds(level.flies.length, { preset });
    return {
      object: beds.mesh,
      update(moment) {
        beds.set(sleepers(level).map((i) => {
          const [x, z] = level.flies[i].at;
          const snoring = forgotten(moment, i);
          return {
            x,
            z,
            asleep: inBed(moment, i),
            snore: snoring ? 1 : 0,
            blink: snoring ? beat(moment, 7) : 0,
            time: moment.calm ? 0 : moment.time,
          };
        }));
      },
      dispose: beds.dispose,
    };
  },
};
