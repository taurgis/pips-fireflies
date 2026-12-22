/**
 * @file The figures at one moment of a flight: where every light is, what it
 * shows, and what every lantern has had by then. Pure: the same level, flight and
 * step always give the same picture, forwards and back. It decides no rule; it
 * reads the Flight (docs/architecture.md section 1).
 */

import { colourAt, WARM } from '../../core/flight.js';
import { at, position } from '../../core/path.js';

/** @typedef {import('../../contracts.js').Level} Level */
/** @typedef {import('../../contracts.js').Flight} Flight */
/** @typedef {import('../figures/cast.js').CastState} CastState */

/**
 * `s`: steps after the start. `drawing`: the light under the finger, which stands at the tip of its
 * line, or null. `time`: seconds, for what pulses. `pop(key)`: 0 to 1, a figure that jumps.
 * @typedef {{ level: Level, flight: Flight, s: number, drawing: number|null, time: number,
 *             calm: boolean, pop: (key: string) => number }} Moment
 */

/** Within this of a lantern's middle a light rises over it, so that the glass does not hide it. */
const NEAR = 0.9;
const RISE = 1.1;
/** And each light keeps its own side up there, so that two never sit inside each other. */
const ASIDE = Object.freeze([[-0.36, 0], [0.36, 0], [0, 0.4], [0, -0.3]]);
/** Steps over which the warmth of a first light fades at its end. */
const FADE = 0.5;

const smooth = (k) => k * k * (3 - 2 * k);

/** Where a light is drawn when its line has it at (x, z). */
function overLantern(/** @type {Level} */ level, /** @type {number} */ i, /** @type {number} */ x, /** @type {number} */ z) {
  let near = 0;
  for (const lamp of level.lamps) near = Math.max(near, 1 - Math.hypot(x - lamp.at[0], z - lamp.at[1]) / NEAR);
  if (near <= 0) return { x, z, height: 0 };
  const k = smooth(Math.min(1, near * 1.6));
  return { x: x + ASIDE[i][0] * k, z: z + ASIDE[i][1] * k, height: RISE * k };
}

/** A light whose line the child draws. */
const drawable = (/** @type {Level} */ level, /** @type {number} */ i) => !level.flies[i].route && level.flies[i].mirrors === undefined;

function light(/** @type {Moment} */ { level, flight, s, drawing, time, calm }, /** @type {number} */ i) {
  const fly = level.flies[i];
  const track = flight.tracks[i];
  const own = drawing === i && track.from === Infinity;
  // Its own steps: a sleepyhead counts from the moment it got up.
  const local = own ? s : s - track.from;
  const asleep = Boolean(fly.asleep) && !(s >= track.from) && !own;
  const [px, pz] = position(track.path, track.len, Math.max(0, local));
  const flying = local > 0 && (local < track.end || (drawing === i && track.path.length > 1));
  let turn = 0;
  if (flying) {
    const { dir } = at(track.path, track.len, Math.min(local, track.end));
    turn = Math.atan2(dir[0], dir[1]);
  }
  const asks = drawable(level, i) && track.path.length < 2 && drawing !== i;
  return {
    ...overLantern(level, i, px, pz),
    color: colourAt(track.hues, Math.max(0, local)),
    turn,
    asleep,
    light: asleep ? 0 : 1,
    ask: asks ? (calm ? 0.6 : 0.5 + 0.5 * Math.sin(time * 4)) : 0,
  };
}

/** How full each half of an unlit lantern is, and the ring of the glow that runs out. */
function warmth(/** @type {Moment} */ { level, flight, s }, /** @type {number} */ k) {
  const { needs } = level.lamps[k];
  const warm = level.warm ?? WARM;
  const taken = new Set();
  /** @type {{ s: number, color: string } | null} */
  let newest = null;
  const had = needs.map((color, side) => {
    const now = flight.lamps[k].visits[side].filter((visit) => visit.s <= s && s < visit.s + warm);
    // Twice the same colour asks for two lights: one light fills one half.
    const mine = now.find((visit) => !taken.has(`${color} ${visit.fly}`));
    if (!mine) return 0;
    taken.add(`${color} ${mine.fly}`);
    if (!newest || mine.s > newest.s) newest = { s: mine.s, color };
    return Math.min(1, (mine.s + warm - s) / FADE);
  });
  return { had, ring: newest && { color: newest.color, left: (newest.s + warm - s) / warm } };
}

function lantern(/** @type {Moment} */ moment, /** @type {number} */ k) {
  const { level, flight, s, pop } = moment;
  const { at: [x, z], needs } = level.lamps[k];
  const result = flight.lamps[k];
  const lit = result.lit && s > result.best.s;
  return {
    x, z, needs, pop: pop(`lamp${k}`),
    ...(lit ? { lit: 1, had: needs.map(() => 1), ring: null } : { lit: 0, ...warmth(moment, k) }),
  };
}

/** Lights and lanterns; what an idea adds comes from `ideas/`. @param {Moment} moment @returns {CastState} */
export function castAt(moment) {
  return {
    flies: moment.level.flies.map((_, i) => light(moment, i)),
    lamps: moment.level.lamps.map((_, k) => lantern(moment, k)),
    sleepers: [],
    flowers: [],
    circle: null,
    hand: null,
  };
}
