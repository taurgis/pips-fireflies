/**
 * @file Lines that may not cross on the board: each line has a little fence on both sides
 * (`render/lines`, `fenced`). When the line under the finger runs into the fence of another one, a
 * white circle stands where it stops and the light of that other line calls.
 */

import { touching } from '../../../core/apart.js';

/** @type {import('./index.js').BoardIdea} */
export const apart = {
  name: 'apart',
  uses: (level) => Boolean(level.apart),
  dress(cast, { level, flight, drawing, time, calm }) {
    if (drawing === null) return;
    const { path } = flight.tracks[drawing];
    if (path.length < 2) return;
    const tip = path[path.length - 1];
    const other = touching(level, flight.tracks.map((track) => track.path), drawing, tip);
    if (other === null) return;
    cast.circle = { x: tip[0], z: tip[1] };
    cast.flies[other].ask = calm ? 1.5 : 1 + Math.abs(Math.sin(time * 6));
  },
};
