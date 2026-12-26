/**
 * @file A half-played level as it goes into the save, and back. A line is whole numbers of a
 * thousandth: the first point, then the step from each point to the next. Every different line
 * stands once in `lines`, and a row says for every light which one it has: -1 no line, -2 the
 * line the level opens with.
 */

import { MAX_POINTS } from '../path.js';
import { isDrawn } from './grab.js';

/** @typedef {import('../../contracts.js').Level} Level */
/** @typedef {import('../../contracts.js').Path} Path */
/** @typedef {import('../../contracts.js').Snapshot} Snapshot */
/** @typedef {import('../../contracts.js').Seen} Seen */
/** @typedef {import('../../contracts.js').Halfway} Halfway */

const SCALE = 1000;
/** So many points at the most, to keep the save small: the lines on the board always, and the
 *  steps back and forward that still fit, the nearest first. */
export const MOST_POINTS = 4096;
export const MOST_STEPS = 32;

/** @param {Path} path @returns {number[]} */
function pack(path) {
  const out = [];
  let x0 = 0;
  let z0 = 0;
  for (const [x, z] of path) {
    const a = Math.round(x * SCALE);
    const b = Math.round(z * SCALE);
    out.push(a - x0, b - z0);
    x0 = a;
    z0 = b;
  }
  return out;
}

/** @param {number[]} numbers @returns {Path} */
function unpack(numbers) {
  /** @type {Path} */
  const path = [];
  let x = 0;
  let z = 0;
  for (let i = 0; i < numbers.length; i += 2) {
    x += numbers[i];
    z += numbers[i + 1];
    path.push([x / SCALE, z / SCALE]);
  }
  return path;
}

/** Tells a level from a changed one: its lines must not be put on another board. @param {Level} level */
export function markOf(level) {
  const text = JSON.stringify([level.w, level.h, level.flies, level.lamps, level.rocks, level.sleepers, level.light,
    ...(level.apart ? ['apart'] : []), ...(level.ticklish ? ['ticklish'] : [])]);
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) hash = Math.imul(hash ^ text.charCodeAt(i), 0x01000193);
  return (hash >>> 0).toString(16).padStart(8, '0');
}

/** @param {Level} level @param {Snapshot} now @param {Seen} seen @returns {Halfway} */
export function keepLevel(level, { start, lines, history, ahead = [], attempts, helped }, seen) {
  /** @type {number[][]} */
  const all = [];
  /** @type {Map<Path, number>} */
  const index = new Map();
  let points = 0;
  const known = (/** @type {Path} */ line) => {
    let k = index.get(line);
    if (k === undefined) {
      k = all.push(pack(line)) - 1;
      index.set(line, k);
      points += line.length;
    }
    return k;
  };
  const row = (/** @type {(Path|null)[]} */ paths) => paths.map((line, i) => {
    if (line === start[i]) return -2;
    return line ? known(line) : -1;
  });
  const board = row(lines);
  const before = seen.before && seen.before.map(known);
  /** The rows of a stack that still fit, its end (the nearest step) first. */
  const nearest = (/** @type {(Path|null)[][]} */ stack) => {
    /** @type {number[][]} */
    const rows = [];
    for (let i = stack.length - 1; i >= 0 && rows.length < MOST_STEPS; i -= 1) {
      const fresh = stack[i].reduce((sum, line, j) => (line && line !== start[j] && !index.has(line) ? sum + line.length : sum), 0);
      if (points + fresh > MOST_POINTS) break;
      rows.unshift(row(stack[i]));
    }
    return rows;
  };
  const steps = nearest(history);
  const forward = nearest(ahead);
  return {
    level: level.id, of: markOf(level), lines: all, now: board, steps, ...(forward.length && { ahead: forward }), helped, attempts,
    seen: { ...seen, before },
  };
}

/**
 * The level as it was, or null when what is kept is of another level or does not fit this board.
 *
 * @param {Level} level @param {Halfway|null|undefined} kept
 * @returns {{ snapshot: { lines: (Path|null|undefined)[], history: (Path|null|undefined)[][],
 *             ahead: (Path|null|undefined)[][], attempts: number, helped: number }, seen: Seen } | null}
 */
export function openKept(level, kept) {
  if (!kept || kept.level !== level.id || kept.of !== markOf(level)) return null;
  const all = kept.lines.map(unpack);
  const maxX = level.w / 2;
  const maxZ = level.h / 2;
  const onBoard = all.every((path) => path.length <= MAX_POINTS
    && path.every(([x, z]) => Math.abs(x) <= maxX && Math.abs(z) <= maxZ));
  if (!onBoard) return null;
  let fits = true;
  /** A line of light `i`: it starts where that light does. */
  const line = (/** @type {number} */ k, /** @type {number} */ i) => {
    const path = all[k];
    const [x, z] = level.flies[i].at;
    fits &&= Boolean(path) && Math.hypot(path[0][0] - x, path[0][1] - z) < 0.01;
    return path;
  };
  const row = (/** @type {number[]} */ numbers) => {
    fits &&= numbers.length === level.flies.length;
    return level.flies.map((_, i) => {
      if (numbers[i] === -1) return null;
      return numbers[i] === -2 || numbers[i] === undefined ? undefined : line(numbers[i], i);
    });
  };
  const drawn = level.flies.flatMap((_, i) => (isDrawn(level, i) ? [i] : []));
  const { before } = kept.seen;
  if (before && before.length !== drawn.length) return null;
  const snapshot = {
    lines: row(kept.now), history: kept.steps.map(row), ahead: (kept.ahead ?? []).map(row),
    attempts: kept.attempts, helped: kept.helped,
  };
  const seen = { ...kept.seen, before: before && before.map((k, n) => line(k, drawn[n])) };
  return fits ? { snapshot, seen } : null;
}
