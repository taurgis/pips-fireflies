/**
 * @file The colour flower on the board. The light takes its colour in `moment.js`,
 * from the Flight; the flower jumps as it paints.
 */

import { position } from '../../../core/path.js';

/** @type {import('./index.js').BoardIdea} */
export const flower = {
  name: 'flower',
  uses: (level) => Boolean(level.flowers?.length),
  dress(cast, { level, pop }) {
    cast.flowers = level.flowers.map(({ at: [x, z], color }, k) => ({ x, z, color, pop: pop(`flower${k}`) }));
  },
  pops(event, { level, flight }) {
    if (event.type !== 'paint') return null;
    const track = flight.tracks[event.fly];
    const [x, z] = position(track.path, track.len, event.s - track.from);
    const far = level.flowers.map(({ at }) => Math.hypot(at[0] - x, at[1] - z));
    return `flower${far.indexOf(Math.min(...far))}`;
  },
};
