/** @file When a line comes to a place, and which colour its light has by then. */

import { dist } from '../path.js';

/** @typedef {import('../../contracts.js').Level} Level */
/** @typedef {import('../../contracts.js').Point} Point */
/** @typedef {import('../../contracts.js').Path} Path */
/** @typedef {import('../../contracts.js').Color} Color */
/** @typedef {{ s: number, color: Color }} Hue */

/**
 * Every moment this line comes to a place: one for each visit, at the closest point.
 * @param {Path} path @param {number[]} len `lengths(path)` @param {Point} place @param {number} reach
 * @returns {number[]} distances along the line
 */
export function passes(path, len, place, reach) {
  const out = [];
  let near = false;
  let bestD = 0;
  let bestS = 0;
  for (let i = 0; i < path.length; i++) {
    const d = dist(path[i], place);
    if (d < reach) {
      if (!near || d < bestD - 0.02) {
        near = true;
        bestD = d;
        bestS = len[i];
      }
    } else if (near) {
      out.push(bestS);
      near = false;
    }
  }
  if (near) out.push(bestS);
  return out;
}

/**
 * The colours of a light along its own line: a flower paints it from its closest point on.
 * @param {Level} level @param {Color} color @param {Path} path @param {number[]} len @param {number} reach
 * @returns {Hue[]}
 */
export function huesOf(level, color, path, len, reach) {
  const list = [{ s: 0, color }];
  for (const flower of level.flowers ?? []) {
    for (const s of passes(path, len, flower.at, reach)) list.push({ s, color: flower.color });
  }
  return list.sort((a, b) => a.s - b.s);
}

/** The colour after s steps along the own line. @param {Hue[]} hues @param {number} s @returns {Color} */
export function colourAt(hues, s) {
  let color = hues[0].color;
  for (const hue of hues) if (hue.s <= s + 1e-6) color = hue.color;
  return color;
}
