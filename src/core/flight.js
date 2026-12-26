/**
 * @file Everything that will happen with the lines (docs/design.md sections 3 and 4). The preview
 * under the finger, the flight, the explanation after a miss, the help and the level tools all read
 * what `fly` gives. From docs/reference/ideas/rules.mjs: tests hold the two side by side.
 */

import { dist, lengths, position } from './path.js';
import { huesOf, passes } from './flight/passes.js';
import { judgeLamps } from './flight/lamps.js';
import { bumpsOf } from './flight/bumps.js';

export { colourAt, passes } from './flight/passes.js';

/** @typedef {import('../contracts.js').Level} Level */
/** @typedef {import('../contracts.js').Path} Path */
/** @typedef {import('../contracts.js').Flight} Flight */
/** @typedef {import('../contracts.js').Flight['tracks'][number]} Track */
/** @typedef {{ reach?: number, warm?: number, touch?: number, still?: number }} Window */

// Played kindly, checked strictly: a level only gets in when its plan also works with STRICT, so a
// wandering finger does not spoil a good plan (docs/research/levels.md).
/** So close counts as "at" a lantern, a flower or a bed. */
export const REACH = 1;
/** Steps of flying that a first light keeps glowing in a lantern. */
export const WARM = 2;
export const STRICT = Object.freeze({ reach: 0.75, warm: 1, touch: 0.8, still: 1.1 });
/** The hedgehog's sleeping place. */
export const NEST = 1.2;
const NEST_SAMPLE = 0.05;

/**
 * The lines that are really flown: the old firefly always its own round, the reflection the line
 * of its friend with left and right swapped, everybody else what was drawn.
 * @param {Level} level @param {(Path|null)[]} drawn @returns {(Path|null)[]}
 */
export function ownLines(level, drawn) {
  return level.flies.map((light, i) => {
    if (light.route) return light.route;
    if (light.mirrors === undefined) return drawn[i] ?? null;
    return drawn[light.mirrors]?.map(([x, z]) => /** @type {[number, number]} */ ([-x, z])) ?? null;
  });
}

/** When does every light set off? A sleeping one starts when another flies past its bed. */
function wake(/** @type {Level} */ level, /** @type {Track[]} */ tracks, /** @type {number} */ reach) {
  const from = level.flies.map((light) => (light.asleep ? Infinity : 0));
  // the first moment at which light j passes the bed of sleeper i
  const passBed = level.flies.map((light, i) => (light.asleep
    ? tracks.map((track, j) => (j !== i && track.path.length > 1 ? passes(track.path, track.len, light.at, reach)[0] ?? Infinity : Infinity))
    : null));
  for (let round = 0; round < level.flies.length; round++) {
    passBed.forEach((moments, i) => {
      if (moments) moments.forEach((s, j) => { from[i] = Math.min(from[i], from[j] + s); });
    });
  }
  return from;
}

/** The first moment at which two lights are at the hedgehog together, or null. */
function disturb(/** @type {Level} */ level, /** @type {Track[]} */ tracks, /** @type {number} */ end) {
  return (level.sleepers ?? []).map((sleeper) => {
    for (let s = 0; s <= end; s += NEST_SAMPLE) {
      const near = [];
      for (let i = 0; i < tracks.length; i++) {
        const track = tracks[i];
        if (track.path.length > 1 && dist(position(track.path, track.len, s - track.from), sleeper.at) < NEST) near.push(i);
      }
      if (near.length > 1) return { s, flies: near };
    }
    return null;
  });
}

/**
 * @param {Level} level
 * @param {(Path|null)[]} drawn one line for every light; null: that light stays home
 * @param {Window} [window] how strictly: `STRICT` for the level checks, nothing for play, where the
 *   level may give a wider one (`level.warm`)
 * @returns {Flight}
 */
export function fly(level, drawn, { reach = REACH, warm = level.warm ?? WARM, touch, still } = {}) {
  /** @type {Track[]} */
  const tracks = ownLines(level, drawn).map((line, i) => {
    const path = line && line.length > 1 ? line : [level.flies[i].at];
    const len = lengths(path);
    return { path, len, from: 0, end: len[len.length - 1], hues: huesOf(level, level.flies[i].color, path, len, reach) };
  });
  wake(level, tracks, reach).forEach((from, i) => { tracks[i].from = from; });

  const { lamps, events: atLamps } = judgeLamps(level, tracks, reach, warm);
  /** @type {Flight['events']} */
  const events = [];
  tracks.forEach((track, i) => {
    if (level.flies[i].asleep && track.from < Infinity) events.push({ s: track.from, type: 'up', fly: i });
  });
  events.push(...atLamps);
  tracks.forEach((track, i) => {
    if (track.from === Infinity) return;
    for (const hue of track.hues.slice(1)) events.push({ s: hue.s + track.from, type: 'paint', fly: i, color: hue.color });
  });
  const end = Math.max(0, ...tracks.map((track) => (track.from < Infinity ? track.from + track.end : 0)));
  const nests = disturb(level, tracks, end);
  nests.forEach((nest, k) => { if (nest) events.push({ s: nest.s, type: 'wake', nest: k }); });
  const bumps = bumpsOf(level, tracks, end, { touch, still });
  for (const bump of bumps) events.push({ s: bump.s, type: 'bump', flies: bump.flies });
  events.sort((a, b) => a.s - b.s);

  const woken = nests.some(Boolean);
  const all = lamps.every((lamp) => lamp.lit);
  /** @type {Flight['why']} */
  let why = 'order';
  if (bumps.length && !nests.some((nest) => nest && nest.s < bumps[0].s)) why = 'bump';
  else if (woken) why = 'wake';
  else if (all) why = 'win';
  else if (tracks.some((track, i) => track.from === Infinity && level.flies[i].asleep)) why = 'abed';
  else if (lamps.some((lamp) => !lamp.best)) why = 'alone';
  else if (lamps.some((lamp) => lamp.best && lamp.best.gap > warm)) why = 'late';
  return { ok: all && !woken && !bumps.length, why, lamps, nests, bumps, events, end, tracks };
}
