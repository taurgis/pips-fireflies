/**
 * @file Lines that may not cross (`level.apart`). A line that is there is a fence for the others: a
 * new one slides along it, as along a hedge. Only at a lantern the fences are open, so that lines can
 * meet there. A line may cross itself: a loop is a way to wait. The round of the old firefly is a
 * fence too. Not the mirror, whose line would cross its friend's: the level check refuses the two
 * together.
 */

import { dist, ROOM } from './path.js';

/** @typedef {import('../contracts.js').Level} Level */
/** @typedef {import('../contracts.js').Path} Path */
/** @typedef {import('../contracts.js').Point} Point */
/** @typedef {import('../contracts.js').Rock} Rock */

/** This close to a lantern lines may meet. */
export const OPEN = 1;
/** A fence is this thick, on top of the room that every line keeps from an obstacle. */
const THICK = 0.03;
/** One piece of fence for so many points of a line. */
const PIECE = 3;
/** This little further than a line can get to a fence still counts as against it. */
const NEAR = 0.12;
/** So far ahead of the tip the finger means to go over the fence. */
const HELD = 0.5;

const open = (/** @type {Level} */ level, /** @type {Point} */ p) => level.lamps.some((lamp) => dist(lamp.at, p) < OPEN);

/** The lines that stand: what is drawn, and the round of the old firefly, which nobody draws. */
const standing = (/** @type {Level} */ level, /** @type {(Path|null)[]} */ paths) => paths.map((path, i) => level.flies[i].route ?? path);

/** The fences for the line of light `fly`: all other lines, and the other lights at home. */
export function fencesOf(/** @type {Level} */ level, /** @type {(Path|null)[]} */ paths, /** @type {number} */ fly) {
  /** @type {Rock[]} */
  const out = [];
  standing(level, paths).forEach((path, i) => {
    if (i === fly) return;
    if (!path || path.length < 2) {
      out.push([level.flies[i].at[0], level.flies[i].at[1], THICK]);
      return;
    }
    for (let k = 0; k < path.length - 1; k += PIECE) {
      const a = path[k];
      const b = path[Math.min(path.length - 1, k + PIECE)];
      if (!open(level, a) && !open(level, b)) out.push([a[0], a[1], b[0], b[1], THICK]);
    }
  });
  return out;
}

const side = (/** @type {Point} */ a, /** @type {Point} */ b, /** @type {Point} */ c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);

/** Points of a line are never further apart than this. */
const FAR = 0.6;

/** Whether the step from a to b goes over this line, away from every lantern. */
export function stepsOver(/** @type {Level} */ level, /** @type {Point} */ a, /** @type {Point} */ b, /** @type {Path} */ line) {
  for (let k = 1; k < line.length; k++) {
    const c = line[k - 1];
    const d = line[k];
    if (Math.abs(a[0] - c[0]) > FAR || Math.abs(a[1] - c[1]) > FAR) continue;
    const [from, to] = [side(c, d, a), side(c, d, b)];
    if (from * to > 0 || side(a, b, c) * side(a, b, d) > 0) continue;
    // The place itself decides, so that it does not matter which of the two lines was there first.
    const part = from === to ? 0 : from / (from - to);
    if (!open(level, [a[0] + (b[0] - a[0]) * part, a[1] + (b[1] - a[1]) * part])) return true;
  }
  return false;
}

/** Where line `a` goes over line `b` first, or null: nothing where lines may cross. */
function crossed(/** @type {Level} */ level, /** @type {Path} */ a, /** @type {Path} */ b) {
  const k = a.findIndex((p, i) => i > 0 && stepsOver(level, a[i - 1], p, b));
  return k < 0 ? null : a[k];
}

/** Whether these two lines cross on a level where they may not. @param {Level} level @param {Path} a @param {Path} b */
export const crosses = (level, a, b) => Boolean(level.apart && crossed(level, a, b));

/** The first two of these lines that cross, or null. @param {Level} level @param {(Path|null)[]} paths */
export function crossing(level, paths) {
  const lines = standing(level, paths);
  for (let i = 0; i < lines.length; i++) {
    for (let j = i + 1; j < lines.length; j++) {
      const [a, b] = [lines[i], lines[j]];
      const at = a && b && crossed(level, a, b);
      if (at) return { flies: [i, j], at };
    }
  }
  return null;
}

/** How far a line at `p` is from another line. */
const away = (/** @type {Point} */ p, /** @type {Path} */ line) => line.reduce((least, q) => Math.min(least, dist(p, q)), Infinity);

/** The light whose line the tip `p` runs along, or null. @param {(Path|null)[]} paths */
export function touching(/** @type {Level} */ level, paths, /** @type {number} */ fly, /** @type {Point} */ p) {
  if (open(level, p)) return null;
  const at = standing(level, paths).findIndex((path, i) => i !== fly && path && path.length > 1 && away(p, path) < ROOM + THICK + NEAR);
  return at < 0 ? null : at;
}

/**
 * The light whose line keeps the tip away from the finger, or null.
 * @param {Level} level @param {(Path|null)[]} paths @param {number} fly @param {Point} tip @param {Point} finger
 */
export const blockedBy = (level, paths, fly, tip, finger) => (dist(tip, finger) > HELD ? touching(level, paths, fly, tip) : null);

/**
 * The ground that light `fly` draws on: the level itself, with the other lines as fences where lines
 * may not cross.
 * @param {Level} level @param {(Path|null)[]} paths @param {number} fly
 * @returns {import('./path.js').Ground}
 */
export function groundFor(level, paths, fly) {
  if (!level.apart) return level;
  const others = standing(level, paths).flatMap((path, i) => (i !== fly && path && path.length > 1 ? [path] : []));
  return {
    w: level.w,
    h: level.h,
    rocks: [...level.rocks, ...fencesOf(level, paths, fly)],
    over: (from, to) => others.some((line) => stepsOver(level, from, to, line)),
  };
}
