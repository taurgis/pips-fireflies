/**
 * @file Three colours on the board. The lantern's glass has three panes and its
 * little board three shapes without help. This adds to the picture of a miss:
 * every light that was there in time stands at the lantern with its pane full, so
 * that two parts are full while the third one is still on its line
 * (docs/onboarding.md section 6).
 */

import { WARM } from '../../../core/flight.js';
import { position } from '../../../core/path.js';

const triple = (/** @type {{ needs: string[] }} */ lamp) => lamp.needs.length > 2;

/**
 * Besides the first light, who was at the lantern while it still glowed: one visit for each other
 * colour it wants, by a light that is not the one the miss is about.
 * @returns {{ fly: number, side: number, s: number }[]}
 */
function inTime(level, flight, miss) {
  const { needs } = level.lamps[miss.lamp];
  const warm = level.warm ?? WARM;
  const taken = new Set([miss.first.fly, miss.other?.fly]);
  const firstSide = needs.indexOf(miss.first.color);
  return needs.flatMap((color, side) => {
    if (side === firstSide) return [];
    const [visit] = flight.lamps[miss.lamp].visits[side]
      .filter(({ fly, s, until }) => !taken.has(fly) && s - miss.first.until <= warm && miss.first.s - until <= warm)
      .sort((a, b) => Math.abs(a.s - miss.first.s) - Math.abs(b.s - miss.first.s));
    if (!visit) return [];
    taken.add(visit.fly);
    return [{ fly: visit.fly, side, s: visit.s }];
  });
}

/** @type {import('../miss.js').MissIdea} */
export const three = {
  name: 'three',
  uses: (level) => level.lamps.some(triple),
  miss(miss, { level, flight }) {
    if (miss.lamp === undefined || !miss.first || !triple(level.lamps[miss.lamp])) return null;
    if (miss.why !== 'late' && miss.why !== 'alone') return null;
    const there = inTime(level, flight, miss);
    if (!there.length) return null;
    const firstSide = level.lamps[miss.lamp].needs.indexOf(miss.first.color);
    return (cast) => {
      const lamp = cast.lamps[miss.lamp];
      for (const { fly, side, s } of there) {
        // Their panes empty with the first one's, as the glow runs out; an empty pane that calls stays.
        if (!(lamp.blink?.[side] > 0)) lamp.had[side] = lamp.had[firstSide];
        const track = flight.tracks[fly];
        [cast.flies[fly].x, cast.flies[fly].z] = position(track.path, track.len, Math.max(0, s - track.from));
      }
    };
  },
};
