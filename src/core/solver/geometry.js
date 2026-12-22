/**
 * @file Shortest ways past bushes and hedges, between the places a plan can stop at. A bush is a
 * hedge of no length. From docs/reference/level-study/geo.mjs.
 */

import { EDGE, ROOM, dist, free } from '../path.js';

/** @typedef {import('../../contracts.js').Level} Level */
/** @typedef {import('../../contracts.js').Point} Point */
/** @typedef {[number, number, number, number, number]} Capsule  from, to, half width */

/** @returns {Capsule} */
const capsule = (/** @type {import('../../contracts.js').Rock} */ rock) => (rock.length === 3 ? [rock[0], rock[1], rock[0], rock[1], rock[2]] : rock);
/** @returns {Point} */
export const mirrored = (/** @type {Point} */ p) => [-p[0], p[1]];

function segmentPoint(/** @type {Point} */ a, /** @type {Point} */ b, /** @type {Point} */ p) {
  const dx = b[0] - a[0];
  const dz = b[1] - a[1];
  const l = dx * dx + dz * dz;
  const t = Math.max(0, Math.min(1, l ? ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / l : 0));
  return Math.hypot(a[0] + dx * t - p[0], a[1] + dz * t - p[1]);
}

const side = (/** @type {Point} */ a, /** @type {Point} */ b, /** @type {Point} */ c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);

function segmentGap(/** @type {Point} */ a, /** @type {Point} */ b, /** @type {Point} */ c, /** @type {Point} */ d) {
  if (side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0) return 0;
  return Math.min(segmentPoint(a, b, c), segmentPoint(a, b, d), segmentPoint(c, d, a), segmentPoint(c, d, b));
}

/** Whether a line may go straight from a to b. */
function clear(/** @type {Point} */ a, /** @type {Point} */ b, /** @type {Capsule[]} */ walls) {
  return walls.every((w) => segmentGap(a, b, [w[0], w[1]], [w[2], w[3]]) >= w[4] + ROOM - 1e-6);
}

/** Points set around every obstacle: a shortest way bends only there. @returns {Point[]} */
function corners(/** @type {Level} */ level, /** @type {Capsule[]} */ walls) {
  /** @type {Point[]} */
  const out = [];
  for (const w of walls) {
    const radius = (w[4] + ROOM) / Math.cos(Math.PI / 12) + 0.001;
    /** @type {Point[]} */
    const hearts = w[0] === w[2] && w[1] === w[3] ? [[w[0], w[1]]] : [[w[0], w[1]], [w[2], w[3]]];
    for (const [x, z] of hearts) {
      for (let k = 0; k < 12; k++) {
        /** @type {Point} */
        const p = [x + radius * Math.cos((k * Math.PI) / 6), z + radius * Math.sin((k * Math.PI) / 6)];
        if (Math.abs(p[0]) <= level.w / 2 - EDGE && Math.abs(p[1]) <= level.h / 2 - EDGE && clear(p, p, walls)) out.push(p);
      }
    }
  }
  return out;
}

/** All shortest distances between the first `points.length` nodes, with the ways themselves. */
function ways(/** @type {Level} */ level, /** @type {Point[]} */ points, /** @type {Capsule[]} */ walls) {
  const nodes = [...points, ...corners(level, walls)];
  const n = nodes.length;
  const links = new Float64Array(n * n).fill(Infinity);
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      if (!clear(nodes[i], nodes[j], walls)) continue;
      links[i * n + j] = dist(nodes[i], nodes[j]);
      links[j * n + i] = links[i * n + j];
    }
  }
  const table = [];
  const back = [];
  for (let start = 0; start < points.length; start++) {
    const far = new Array(n).fill(Infinity);
    const previous = new Array(n).fill(-1);
    const done = new Uint8Array(n);
    far[start] = 0;
    for (;;) {
      let u = -1;
      for (let i = 0; i < n; i++) if (!done[i] && far[i] < Infinity && (u < 0 || far[i] < far[u])) u = i;
      if (u < 0) break;
      done[u] = 1;
      for (let v = 0; v < n; v++) {
        if (far[u] + links[u * n + v] < far[v]) {
          far[v] = far[u] + links[u * n + v];
          previous[v] = u;
        }
      }
    }
    table.push(far.slice(0, points.length));
    back.push(previous);
  }
  return {
    /** @param {number} a @param {number} b @returns {number} */
    far: (a, b) => table[a][b],
    /** The corners and the end of the way from a to b, without a itself. @param {number} a @param {number} b */
    way: (a, b) => {
      /** @type {Point[]} */
      const out = [];
      for (let i = b; i >= 0 && i !== a; i = back[a][i]) out.unshift(nodes[i]);
      return out;
    },
  };
}

/**
 * @param {Level} level
 * @returns `ids` gives the number of each place; `direct` are the ways, `around` those that also
 *   stay out of every sleeping place (null without a hedgehog)
 */
export function createGeometry(level) {
  const mirror = level.flies.some((light) => light.mirrors !== undefined);
  /** @type {Point[]} */
  const points = [];
  // a place too close to a bush is moved to where a line can be
  const add = (/** @type {Point} */ p) => points.push(free(level, p)) - 1;
  const ids = {
    home: level.flies.map((light) => add(light.at)),
    lamp: level.lamps.map((lamp) => add(lamp.at)),
    mirrored: mirror ? level.lamps.map((lamp) => add(mirrored(lamp.at))) : [],
    flower: (level.flowers ?? []).map((flower) => add(flower.at)),
  };
  const walls = level.rocks.map(capsule);
  if (mirror) walls.push(...walls.map((w) => /** @type {Capsule} */ ([-w[0], w[1], -w[2], w[3], w[4]])));
  const nests = (level.sleepers ?? []).map((s) => /** @type {Capsule} */ ([s.at[0], s.at[1], s.at[0], s.at[1], 1.2 - ROOM]));
  return {
    points,
    ids,
    direct: ways(level, points, walls),
    around: nests.length ? ways(level, points, [...walls, ...nests]) : null,
  };
}
