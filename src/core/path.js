/**
 * @file Lines a finger draws: plain lists of [x, z] points, about STEP apart.
 * A first version from docs/reference/rules/path.mjs; package C1 replaces it.
 */

/** @typedef {import('../contracts.js').Level} Level */
/** @typedef {import('../contracts.js').Point} Point */
/** @typedef {import('../contracts.js').Path} Path */

export const STEP = 0.12;

/** @param {Point} a @param {Point} b */
export const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

/** Cumulative length at every point. @param {Path} path */
export function lengths(path) {
  const out = [0];
  for (let i = 1; i < path.length; i++) out.push(out[i - 1] + dist(path[i - 1], path[i]));
  return out;
}

/** @param {Path} path */
export const length = (path) => lengths(path).at(-1) ?? 0;

/** The place `s` along the line. @param {Path} path @param {number[]} len @param {number} s */
export function at(path, len, s) {
  if (path.length < 2 || s <= 0) return path[0];
  if (s >= len[len.length - 1]) return path[path.length - 1];
  let i = 1;
  while (len[i] < s) i++;
  const k = (s - len[i - 1]) / (len[i] - len[i - 1] || 1);
  const [a, b] = [path[i - 1], path[i]];
  return /** @type {Point} */ ([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]);
}

/**
 * Push a point out of every round obstacle and back onto the board: a line slides
 * past, it never fails.
 * @param {Level} level @param {Point} p @returns {Point}
 */
export function free(level, p, room = 0.42) {
  let [x, z] = p;
  for (const [ox, oz, r] of level.rocks) {
    const d = Math.hypot(x - ox, z - oz) || 0.001;
    if (d < r + room) {
      x = ox + ((x - ox) / d) * (r + room);
      z = oz + ((z - oz) / d) * (r + room);
    }
  }
  return [
    Math.max(-level.w / 2 + 0.45, Math.min(level.w / 2 - 0.45, x)),
    Math.max(-level.h / 2 + 0.45, Math.min(level.h / 2 - 0.45, z)),
  ];
}

/**
 * Add the finger's new place to the line, in small steps. False when the line
 * would become longer than `max`.
 * @param {Level} level @param {Path} path @param {Point} target
 */
export function extend(level, path, target, max = Infinity) {
  let tip = path[path.length - 1];
  let total = length(path);
  for (let guard = 0; guard < 400 && dist(tip, target) > STEP; guard++) {
    const d = dist(tip, target);
    const next = free(level, [tip[0] + ((target[0] - tip[0]) / d) * STEP, tip[1] + ((target[1] - tip[1]) / d) * STEP]);
    const step = dist(next, tip);
    if (step < STEP * 0.25) break;
    if (total + step > max) return false;
    path.push(next);
    total += step;
    tip = next;
  }
  return true;
}

/** Take the shake out of a small hand. The ends stay. @param {Level} level @param {Path} path */
export function smooth(level, path, rounds = 14) {
  let p = path;
  for (let n = 0; n < rounds; n++) {
    p = p.map((q, i) => (i === 0 || i === p.length - 1 ? q
      : free(level, [(p[i - 1][0] + 2 * q[0] + p[i + 1][0]) / 4, (p[i - 1][1] + 2 * q[1] + p[i + 1][1]) / 4])));
  }
  return p;
}

/** A line from a light's home through these points: how a `plan` is drawn.
 *  @param {Level} level @param {Point} from @param {Point[]} points */
export function lineThrough(level, from, points) {
  /** @type {Path} */
  const path = [from];
  for (const point of points) extend(level, path, point);
  return smooth(level, path);
}
