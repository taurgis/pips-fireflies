/**
 * @file The sleeping hedgehog on the board: it breathes in its circle, and sits
 * up when two lights are with it at once. The flight is over there: the night has
 * to be tried again.
 */

/** @type {import('./index.js').BoardIdea} */
export const hedgehog = {
  name: 'hedgehog',
  uses: (level) => Boolean(level.sleepers?.length),
  dress(cast, { level, flight, s }) {
    cast.sleepers = level.sleepers.map(({ at: [x, z] }, k) => ({
      x, z, awake: flight.nests[k] && s >= flight.nests[k].s ? 1 : 0,
    }));
  },
  stopsAt: (flight) => Math.min(Infinity, ...flight.nests.filter(Boolean).map((nest) => nest.s)),
};
