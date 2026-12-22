/**
 * @file The mirror on the board: a shining strip down the middle. The mirrored
 * light and its line are in the Flight, so they draw themselves under the finger
 * in the same frame. When the mirrored one is what went wrong, the miss shows
 * both ends side by side: the strip lights up and both lights of the pair pulse
 * (docs/onboarding.md section 6).
 */

import { position } from '../../../core/path.js';
import { createStrip } from '../../figures/mirror.js';

/** @typedef {import('../moment.js').Moment} Moment */

/** How strongly the strip calls in a moment's picture; the miss sets it, the strip reads it. */
const calls = new WeakMap();

/** 0 to 1, what pulses; half in calm motion. */
const beat = (/** @type {Moment} */ { time, calm }) => (calm ? 0.5 : 0.5 + 0.5 * Math.sin(time * 6));

/** @type {import('../miss.js').MissIdea} */
export const mirror = {
  name: 'mirror',
  uses: (level) => level.flies.some((fly) => fly.mirrors !== undefined),
  miss(miss, { level }) {
    const source = miss.other === undefined ? undefined : level.flies[miss.other.fly].mirrors;
    if (source === undefined) return null;
    const pair = [source, miss.other.fly];
    return (cast, moment) => {
      calls.set(moment, beat(moment));
      for (const i of pair) {
        const fly = cast.flies[i];
        fly.ask = beat(moment) || 0.01;
        // Nobody came: both stand where their lines end. The one that waits at a lantern stays there.
        if (miss.why !== 'alone' || i === miss.first?.fly) continue;
        const track = moment.flight.tracks[i];
        [fly.x, fly.z] = position(track.path, track.len, track.end);
      }
    };
  },
  props(level) {
    const strip = createStrip(level.h);
    return {
      object: strip.mesh,
      update: (moment) => strip.set(calls.get(moment) ?? 0),
      dispose: strip.dispose,
    };
  },
};
