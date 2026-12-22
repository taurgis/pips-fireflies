/**
 * @file Everything that will happen with these lines. A first version with the
 * basic rules only (lanterns); package C1 replaces it with all of
 * docs/design.md sections 3 and 4.
 */
import { dist, lengths } from './path.js';

/** @typedef {import('../contracts.js').Level} Level */
/** @typedef {import('../contracts.js').Path} Path */
/** @typedef {import('../contracts.js').Flight} Flight */
/** @typedef {import('../contracts.js').Arrival} Arrival */
/** @typedef {import('../contracts.js').FlightEvent} FlightEvent */
/** @typedef {import('../contracts.js').LampResult} LampResult */

export const REACH = 1;
export const WARM = 2;
export const NEST = 1.2;
export const STRICT = Object.freeze({ reach: 0.75, warm: 1 });

/** The length along the line at each closest visit of a place. */
function passes(path, len, place, reach) {
  const out = [];
  let best = null;
  for (let i = 0; i < path.length; i++) {
    const d = dist(path[i], place);
    if (d < reach) {
      if (!best || d < best.d - 0.02) best = { d, s: len[i] };
    } else if (best) {
      out.push(best.s);
      best = null;
    }
  }
  if (best) out.push(best.s);
  return out;
}

/** The two arrivals, of different lights, that come closest together. */
function closest(visits) {
  /** @type {LampResult['best']} */
  let best = null;
  for (const a of visits[0]) {
    for (const b of visits[1]) {
      const gap = Math.abs(a.s - b.s);
      if (a.fly !== b.fly && (!best || gap < best.gap)) best = { gap, pair: [a, b], s: Math.max(a.s, b.s) };
    }
  }
  return best;
}

/**
 * @param {Level} level @param {(Path|null)[]} paths
 * @param {{ reach: number, warm: number }} [window]
 * @returns {Flight}
 */
export function fly(level, paths, { reach, warm } = { reach: REACH, warm: WARM }) {
  const tracks = level.flies.map((light, i) => {
    const drawn = paths[i];
    const path = drawn && drawn.length > 1 ? drawn : [light.at];
    const len = lengths(path);
    return { path, len, from: 0, end: len[len.length - 1], hues: [{ s: 0, color: light.color }] };
  });
  /** @type {FlightEvent[]} */
  const events = [];
  const lamps = level.lamps.map((lamp, k) => {
    const visits = lamp.needs.map((color) => tracks.flatMap((track, i) => (level.flies[i].color !== color || track.path.length < 2
      ? [] : passes(track.path, track.len, lamp.at, reach).map((s) => ({ fly: i, s })))));
    visits.forEach((list, side) => list.forEach(({ fly: i, s }) => events.push({ s, type: 'glow', lamp: k, side, fly: i })));
    const best = closest(visits);
    const lit = best !== null && best.gap <= warm;
    if (lit) events.push({ s: best.s + 0.01, type: 'lit', lamp: k });
    return /** @type {LampResult} */ ({ visits, best, lit });
  });
  events.sort((a, b) => a.s - b.s);
  const all = lamps.every((lamp) => lamp.lit);
  const missing = lamps.some((lamp) => lamp.visits.some((list) => !list.length));
  return {
    ok: all,
    why: all ? 'win' : missing ? 'alone' : 'late',
    lamps,
    nests: [],
    events,
    end: Math.max(0, ...tracks.map((track) => track.end)),
    tracks,
  };
}
