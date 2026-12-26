/**
 * @file Ticklish lights (`level.ticklish`): two that touch on the way start to giggle, and then they
 * cannot fly on. At a lantern, and at the bed of a sleepyhead, they may be close together.
 */

import { dist, position } from '../path.js';

/** @typedef {import('../../contracts.js').Level} Level */
/** @typedef {import('../../contracts.js').Point} Point */
/** @typedef {import('../../contracts.js').Flight['tracks'][number]} Track */
/** @typedef {{ s: number, flies: [number, number], at: Point }} Bump */

/** Two lights closer than this touch: about the length of one. */
export const TOUCH = 0.5;
/** This close to a lantern or a bed they sit still, and nobody is tickled. */
export const STILL = 1.3;
const SAMPLE = 0.05;

/**
 * Every time two lights come to touch, in order.
 * @param {Level} level @param {Track[]} tracks @param {number} end
 * @param {{ touch?: number, still?: number }} [how]
 * @returns {Bump[]}
 */
export function bumpsOf(level, tracks, end, { touch = TOUCH, still = STILL } = {}) {
  if (!level.ticklish) return [];
  const quiet = [...level.lamps.map((lamp) => lamp.at), ...level.flies.flatMap((light) => (light.asleep ? [light.at] : []))];
  /** @type {Bump[]} */
  const out = [];
  const flying = tracks.map((track, i) => ({ track, i })).filter(({ track }) => track.path.length > 1 && track.from < Infinity);
  flying.forEach(({ track: a, i }, n) => {
    for (const { track: b, i: j } of flying.slice(n + 1)) {
      let touching = false;
      for (let s = Math.max(a.from, b.from); s <= end; s += SAMPLE) {
        const p = position(a.path, a.len, s - a.from);
        const q = position(b.path, b.len, s - b.from);
        const near = dist(p, q) < touch && !quiet.some((place) => dist(place, p) < still && dist(place, q) < still);
        if (near && !touching) out.push({ s, flies: [i, j], at: [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2] });
        touching = near;
      }
    }
  });
  return out.sort((a, b) => a.s - b.s);
}
