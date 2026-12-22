/**
 * @file Every plan of a level: which light serves which lantern, and in which order each one makes
 * its stops. A longer line is a wait, so a plan says nothing about times. From
 * docs/reference/level-study/solve.mjs.
 */

import { lengths } from '../path.js';
import { colourAt, huesOf, passes } from '../flight/passes.js';
import { isDrawn } from '../session/grab.js';

/** @typedef {import('../../contracts.js').Level} Level */
/** @typedef {import('../../contracts.js').Color} Color */
/** `lamp`: at a lantern; `mirrored`: where the reflection is at it; `flower`; `bed` of a sleeper.
 *  @typedef {{ type: 'lamp'|'mirrored'|'flower'|'bed', index: number }} Stop */
/** `visit`: which of the old firefly's visits.
 *  @typedef {{ lamp: number, color: Color, fly: number, visit?: number }} Share */
/** `avoid`: the light that takes the way around the hedgehog, or -1.
 *  @typedef {{ share: Share[], stops: Stop[][], avoid: number }} Plan */

/** What the old firefly does on its round: its visits and the beds it passes, in steps after it sets off. */
export function routesOf(/** @type {Level} */ level, /** @type {number} */ reach) {
  return level.flies.map((light, i) => {
    if (!light.route) return null;
    const path = light.route;
    const len = lengths(path);
    const hues = huesOf(level, light.color, path, len, reach);
    const visits = level.lamps.flatMap((lamp, k) => passes(path, len, lamp.at, reach).map((s) => ({ lamp: k, s, color: colourAt(hues, s) })));
    visits.sort((a, b) => a.s - b.s);
    const beds = level.flies.flatMap((other, k) => (other.asleep && k !== i ? passes(path, len, other.at, reach).slice(0, 1).map((s) => ({ fly: k, s })) : []));
    return { path, len, visits, beds };
  });
}

/** @template T @param {T[]} list @returns {T[][]} */
const permutations = (list) => (list.length < 2 ? [list]
  : list.flatMap((x, i) => permutations([...list.slice(0, i), ...list.slice(i + 1)]).map((rest) => [x, ...rest])));

const same = (/** @type {Stop} */ a, /** @type {Stop} */ b) => a.type === b.type && a.index === b.index;

/** Which lights can give one lantern what it wants, in every combination. */
function shares(/** @type {Level} */ level, /** @type {ReturnType<typeof routesOf>} */ routes, /** @type {Set<number>} */ out) {
  const painted = new Set((level.flowers ?? []).map((flower) => flower.color));
  const options = (/** @type {number} */ lamp, /** @type {Color} */ color) => level.flies.flatMap((light, fly) => {
    if (out.has(fly)) return [];
    const route = routes[fly];
    if (route) return route.visits.flatMap((v, visit) => (v.lamp === lamp && v.color === color ? [{ lamp, color, fly, visit }] : []));
    return light.color === color || (painted.has(color) && isDrawn(level, fly)) ? [{ lamp, color, fly }] : [];
  });
  /** @type {Share[][]} */
  let all = [[]];
  level.lamps.forEach((lamp, k) => lamp.needs.forEach((color) => {
    const choices = options(k, color);
    // one light serves a lantern once; of two with the same colour it does not matter which is first
    all = all.flatMap((list) => choices
      .filter((c) => !list.some((x) => x.lamp === k && (x.fly === c.fly || (x.color === color && x.fly > c.fly))))
      .map((c) => [...list, c]));
  }));
  return all;
}

/** Stops that serve no lantern and may be worth a detour. */
function detours(/** @type {Level} */ level, /** @type {number} */ fly) {
  /** @type {Stop[]} */
  const list = (level.flowers ?? []).map((_, index) => ({ type: 'flower', index }));
  level.flies.forEach((other, index) => { if (other.asleep && index !== fly) list.push({ type: 'bed', index }); });
  return list;
}

/** A light has to carry the right colour at every lantern it serves. */
function rightColours(/** @type {Level} */ level, /** @type {number} */ fly, /** @type {Stop[]} */ stops, /** @type {Share[]} */ share) {
  let color = level.flies[fly].color;
  return stops.every((stop) => {
    if (stop.type === 'flower') color = /** @type {NonNullable<Level['flowers']>} */ (level.flowers)[stop.index].color;
    return stop.type !== 'lamp' || share.some((x) => x.fly === fly && x.lamp === stop.index && x.color === color);
  });
}

/** Every order in which one light can make its stops, with up to `extra` detours. */
function sequences(/** @type {Level} */ level, /** @type {number} */ fly, /** @type {Share[]} */ share, /** @type {number} */ extra) {
  if (!isDrawn(level, fly)) return [[]];
  /** @type {Stop[]} */
  const must = share.flatMap((x) => {
    /** @type {Stop[]} */
    const stops = [];
    if (x.fly === fly) stops.push({ type: 'lamp', index: x.lamp });
    else if (level.flies[x.fly].mirrors === fly) stops.push({ type: 'mirrored', index: x.lamp });
    return stops;
  });
  let all = permutations(must);
  let last = all;
  for (let e = 0; e < extra; e++) {
    /** @type {Stop[][]} */
    const more = [];
    for (const stops of last) {
      for (const detour of detours(level, fly)) {
        if (stops.some((s) => same(s, detour))) continue;
        // ending on a flower would be for nothing, ending at a bed wakes somebody
        for (let p = 0; p <= (detour.type === 'bed' ? stops.length : stops.length - 1); p++) more.push([...stops.slice(0, p), detour, ...stops.slice(p)]);
      }
    }
    last = more;
    all = all.concat(more);
  }
  const seen = new Set();
  const flowers = !!level.flowers?.length;
  return all.filter((stops) => {
    const key = stops.map((s) => s.type + s.index).join();
    if (seen.has(key)) return false;
    seen.add(key);
    return !flowers || rightColours(level, fly, stops, share);
  });
}

/**
 * @param {Level} level @param {ReturnType<typeof routesOf>} routes
 * @param {{ extra: number, cap: number, grounded?: number }} options `grounded`: a light that
 *   stays at home, and with it its reflection
 * @returns {Plan[] | null} null when there are more than `cap`
 */
export function enumerate(level, routes, { extra, cap, grounded }) {
  const out = new Set();
  if (grounded !== undefined) {
    out.add(grounded);
    level.flies.forEach((light, i) => { if (light.mirrors === grounded) out.add(i); });
  }
  const avoiders = level.sleepers?.length ? level.flies.map((_, i) => i).filter((i) => isDrawn(level, i) && !out.has(i)) : [];
  /** @type {Plan[]} */
  const all = [];
  for (const share of shares(level, routes, out)) {
    /** @type {Stop[][][]} */
    let combos = [[]];
    for (let i = 0; i < level.flies.length; i++) {
      const own = out.has(i) ? [[]] : sequences(level, i, share, extra);
      combos = combos.flatMap((c) => own.map((s) => [...c, s]));
      if (combos.length > cap) return null;
    }
    for (const stops of combos) {
      all.push({ share, stops, avoid: -1 });
      for (const avoid of avoiders) all.push({ share, stops, avoid });
    }
    if (all.length > cap) return null;
  }
  return all;
}
