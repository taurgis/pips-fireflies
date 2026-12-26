/**
 * @file Lines a finger draws: plain lists of [x, z] points, about STEP apart. No pictures in here.
 * From docs/reference/rules/path.mjs, with `lineThrough` and an incremental `smooth` added.
 */

/** @typedef {import('../contracts.js').Point} Point */
/** @typedef {import('../contracts.js').Path} Path */
/** @typedef {import('../contracts.js').Rock} Rock */
/** The part of a level that a line cares about. */
/** `over`: says no to a step, for a line that may not cross the others.
 *  @typedef {{ w: number, h: number, rocks?: Rock[], over?: (from: Point, to: Point) => boolean }} Ground */

export const STEP = 0.12;
/** A line never has more points than this: about 60 units, six times the width and back. */
export const MAX_POINTS = 512;
/** How far a line stays from the edge of an obstacle, and from the edge of the board. */
export const ROOM = 0.42;
export const EDGE = 0.45;
/** How often a line is smoothed: a point depends on this many on each side. */
export const ROUNDS = 14;
/** @type {Rock[]} */
const NONE = [];

/** @param {Point} a @param {Point} b */
export const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

/** Cumulative length at every point. @param {Path} path @returns {number[]} */
export function lengths(path) {
  const out = [0];
  for (let i = 1; i < path.length; i++) out.push(out[i - 1] + dist(path[i - 1], path[i]));
  return out;
}

/** @param {Path} path */
export function length(path) {
  let sum = 0;
  for (let i = 1; i < path.length; i++) sum += dist(path[i - 1], path[i]);
  return sum;
}

/** The index of the point at or before distance s, for 0 < s < total. */
function indexAt(/** @type {number[]} */ len, /** @type {number} */ s) {
  let lo = 0;
  let hi = len.length - 1;
  while (hi - lo > 1) {
    const m = (lo + hi) >> 1;
    if (len[m] <= s) lo = m;
    else hi = m;
  }
  return lo;
}

/** @returns {Point} */
function between(/** @type {Path} */ path, /** @type {number[]} */ len, /** @type {number} */ lo, /** @type {number} */ s) {
  const k = (s - len[lo]) / (len[lo + 1] - len[lo] || 1);
  const a = path[lo];
  const b = path[lo + 1];
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
}

/**
 * Where a light is after s steps along its line: at home before it starts, at the end after it.
 * @param {Path} path @param {number[]} len `lengths(path)` @param {number} s @returns {Point}
 */
export function position(path, len, s) {
  if (path.length < 2 || s <= 0) return path[0];
  if (s >= len[len.length - 1]) return path[path.length - 1];
  return between(path, len, indexAt(len, s), s);
}

/** @returns {Point} */
function heading(/** @type {Path} */ path, /** @type {number} */ i) {
  const a = path[Math.max(0, i - 2)];
  const b = path[Math.min(path.length - 1, i + 3)];
  const d = dist(a, b) || 1;
  return [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
}

/**
 * Position, heading and point index at distance s along the line.
 * @param {Path} path @param {number[]} len @param {number} s
 * @returns {{ p: Point, dir: Point, i: number }}
 */
export function at(path, len, s) {
  if (path.length < 2 || s <= 0) return { p: path[0], dir: heading(path, 0), i: 0 };
  const last = path.length - 1;
  if (s >= len[last]) return { p: path[last], dir: heading(path, last), i: last };
  const i = indexAt(len, s);
  return { p: between(path, len, i, s), dir: heading(path, i), i };
}

/**
 * Push a point out of every obstacle and back onto the board: a line slides past, it never fails.
 * A bush is [x, z, r], a hedge [x1, z1, x2, z2, r].
 * @param {Ground} level @param {Point} p @param {number} [room] @returns {Point}
 */
export function free(level, p, room = ROOM) {
  const maxX = level.w / 2 - EDGE;
  const maxZ = level.h / 2 - EDGE;
  const rocks = level.rocks ?? NONE;
  let x = p[0];
  let z = p[1];
  for (let n = 0; n < 3; n++) {
    const beforeX = x;
    const beforeZ = z;
    let pushed = false;
    for (let k = 0; k < rocks.length; k++) {
      const rock = rocks[k];
      let ox = rock[0];
      let oz = rock[1];
      let r = rock[2];
      if (rock.length === 5) {
        const vx = rock[2] - ox;
        const vz = rock[3] - oz;
        const t = Math.max(0, Math.min(1, ((x - ox) * vx + (z - oz) * vz) / (vx * vx + vz * vz || 1)));
        ox += vx * t;
        oz += vz * t;
        r = rock[4];
      }
      const d = Math.hypot(x - ox, z - oz) || 0.001;
      if (d < r + room) {
        x = ox + ((x - ox) / d) * (r + room);
        z = oz + ((z - oz) / d) * (r + room);
        pushed = true;
      }
    }
    x = Math.max(-maxX, Math.min(maxX, x));
    z = Math.max(-maxZ, Math.min(maxZ, z));
    // nothing moved, so another round cannot move anything either
    if (!pushed && x === beforeX && z === beforeZ) break;
  }
  return [x, z];
}

/**
 * Add the finger's new place to the line, in small steps. Changes `path` in place.
 * @param {Ground} level @param {Path} path @param {Point} target
 * @param {number} [max] the line does not get longer than this
 * @returns {boolean} false when it stopped because the line may not grow any further
 */
export function extend(level, path, target, max = Infinity) {
  let tip = path[path.length - 1];
  let total = max < Infinity ? length(path) : 0;
  let guard = 0;
  while (dist(tip, target) > STEP && guard++ < 400) {
    if (path.length >= MAX_POINTS) return false;
    const d = dist(tip, target);
    const next = free(level, [tip[0] + ((target[0] - tip[0]) / d) * STEP, tip[1] + ((target[1] - tip[1]) / d) * STEP]);
    const moved = dist(next, tip);
    if (moved < STEP * 0.25) break; // pressed straight against an obstacle
    if (level.over?.(tip, next)) break;
    if (total + moved > max) return false;
    total += moved;
    path.push(next);
    tip = next;
  }
  return true;
}

/**
 * Take the shake out of a small hand. Ends stay where they are. Gives a new line.
 * @param {Ground} level @param {Path} path @param {number} [rounds] @returns {Path}
 */
export function smooth(level, path, rounds = ROUNDS) {
  let p = path;
  for (let n = 0; n < rounds; n++) {
    const next = p.slice();
    for (let i = 1; i < p.length - 1; i++) {
      next[i] = free(level, [(p[i - 1][0] + 2 * p[i][0] + p[i + 1][0]) / 4, (p[i - 1][1] + 2 * p[i][1] + p[i + 1][1]) / 4]);
    }
    p = next;
  }
  return p;
}

/**
 * `smooth(level, raw)` for a line that only changed at its end, in the time of a short line. A
 * point depends on no more than 14 points on each side, so what lies further back stays.
 * @param {Ground} level @param {Path} raw the line as drawn
 * @param {Path} before what this gave for the earlier `raw`
 * @param {number} kept how many points at the start of `raw` are still the same
 * @returns {Path}
 */
export function smoothOn(level, raw, before, kept) {
  const stable = Math.max(0, Math.min(kept, before.length) - 1 - ROUNDS);
  const from = Math.max(0, stable - ROUNDS);
  const tail = smooth(level, raw.slice(from));
  return before.slice(0, stable).concat(tail.slice(stable - from));
}

/**
 * The line through these points, as the game would draw it: used for `given`, plans and help.
 * @param {Ground} level @param {Point} from @param {Point[]} via @returns {Path}
 */
export function lineThrough(level, from, via) {
  /** @type {Path} */
  const path = [[from[0], from[1]]];
  for (const v of via) extend(level, path, v);
  return smooth(level, path);
}
