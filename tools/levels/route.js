/**
 * @file A way around the fences: the shortest over a fine grid, pulled tight, then drawn as the
 * game draws a line. From docs/reference/apart-ticklish/child.mjs.
 */
import { EDGE, dist, extend, free, smooth } from '../../src/core/path.js';

/** @typedef {import('../../src/core/path.js').Ground} Ground */
/** @typedef {import('../../src/contracts.js').Path} Path */
/** @typedef {import('../../src/contracts.js').Point} Point */

const CELL = 0.25;
/** A way may brush an obstacle a little: the drawn line slides off it. */
const ROOM = 0.4;
/** A line that ends further than this from where it should has not got there. */
const THERE = 0.8;

/** The corners of a way from `from` to `to`, without `from`; null when there is none. */
function route(/** @type {Ground} */ ground, /** @type {Point} */ from, /** @type {Point} */ to) {
  const nx = Math.floor((ground.w / 2 - EDGE) / CELL);
  const nz = Math.floor((ground.h / 2 - EDGE) / CELL);
  const wide = 2 * nx + 1;
  const cells = wide * (2 * nz + 1);
  const point = (/** @type {number} */ i) => /** @type {Point} */ ([((i % wide) - nx) * CELL, (Math.floor(i / wide) - nz) * CELL]);
  const room = (/** @type {Point} */ p) => dist(p, free(ground, p, ROOM)) < 0.03;
  /** Whether a finger can go straight from p to q. */
  const straight = (/** @type {Point} */ p, /** @type {Point} */ q) => {
    const steps = Math.ceil(dist(p, q) / 0.12);
    let last = p;
    for (let k = 1; k <= steps; k++) {
      const next = /** @type {Point} */ ([p[0] + ((q[0] - p[0]) * k) / steps, p[1] + ((q[1] - p[1]) * k) / steps]);
      if ((k < steps && !room(next)) || ground.over?.(last, next)) return false;
      last = next;
    }
    return true;
  };
  if (straight(from, to)) return [to];

  const known = new Int8Array(cells);
  const open = (/** @type {number} */ i) => {
    known[i] ||= room(point(i)) ? 1 : 2;
    return known[i] === 1;
  };
  const near = (/** @type {Point} */ p) => {
    let best = -1;
    let least = THERE;
    for (let i = 0; i < cells; i++) {
      const d = dist(point(i), p);
      if (d < least && open(i) && !ground.over?.(p, point(i))) [best, least] = [i, d];
    }
    return best;
  };
  const start = near(from);
  const goal = near(to);
  if (start < 0 || goal < 0) return null;

  const cost = new Float64Array(cells).fill(Infinity);
  const previous = new Int32Array(cells).fill(-1);
  const done = new Uint8Array(cells);
  cost[start] = 0;
  const queue = [start];
  while (queue.length) {
    let first = 0;
    let least = Infinity;
    queue.forEach((i, k) => {
      const f = cost[i] + dist(point(i), point(goal));
      if (f < least) [first, least] = [k, f];
    });
    const [u] = queue.splice(first, 1);
    if (done[u]) continue;
    done[u] = 1;
    if (u === goal) break;
    for (let dx = -1; dx <= 1; dx++) {
      for (let dz = -1; dz <= 1; dz++) {
        const x = (u % wide) + dx;
        const v = u + dz * wide + dx;
        if ((!dx && !dz) || x < 0 || x >= wide || v < 0 || v >= cells || done[v] || !open(v)) continue;
        const c = cost[u] + Math.hypot(dx, dz) * CELL;
        if (c >= cost[v] - 1e-9 || ground.over?.(point(u), point(v))) continue;
        cost[v] = c;
        previous[v] = u;
        queue.push(v);
      }
    }
  }
  if (!done[goal]) return null;
  /** @type {Point[]} */
  const way = [to];
  for (let i = goal; i >= 0; i = previous[i]) way.unshift(point(i));
  way.unshift(from);
  /** @type {Point[]} */
  const tight = [];
  for (let i = 0; i < way.length - 1;) {
    let j = way.length - 1;
    while (j > i + 1 && !straight(way[i], way[j])) j--;
    tight.push(way[j]);
    i = j;
  }
  return tight;
}

/**
 * The line from `from` past every stop on this ground, as a finger would draw it.
 * @param {Ground} ground @param {Point} from @param {Point[]} stops
 * @returns {Path | null} null when it cannot get there
 */
export function drawAround(ground, from, stops) {
  let at = from;
  /** @type {Path} */
  const path = [[from[0], from[1]]];
  for (const stop of stops) {
    const way = route(ground, at, stop);
    if (!way) return null;
    for (const p of way) extend(ground, path, p);
    at = stop;
  }
  const line = smooth(ground, path);
  return dist(line[line.length - 1], at) > THERE ? null : line;
}
