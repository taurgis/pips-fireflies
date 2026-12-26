/**
 * Rule 1 beyond the strict flight: the plan needs no squiggles. Two measures, per light:
 *
 * - what the plan's order makes it wait in a window of one step, on the shortest ways, as the level
 *   study judged it: at most 0.6;
 * - how much longer its drawn line is than that shortest way. A bend that does the waiting is never
 *   exactly as long as the waiting, so this may be twice as much.
 *
 * A level that teaches "together" may make its long way round of up to six and a half steps: room to draw a figure.
 */
import { NEST, STRICT, passes } from '../../src/core/flight.js';
import { dist } from '../../src/core/path.js';
import { isDrawn } from '../../src/core/session/grab.js';
import { createGeometry, pointOf } from '../../src/core/solver.js';
import { routesOf } from '../../src/core/solver/plans.js';
import { judge } from '../../src/core/solver/timing.js';

/** @typedef {import('../../src/contracts.js').Level} Level */
/** @typedef {import('../../src/contracts.js').Flight} Flight */
/** @typedef {import('../../src/core/solver/plans.js').Stop} Stop */
/** @typedef {import('../../src/core/solver/plans.js').Plan} Plan */

export const WAIT = 0.6;
export const DRAWN_WAIT = 2 * WAIT;
export const TOGETHER_WAIT = 6.5;

/** Where a light does something on its own line: lanterns it helps to light, flowers and beds it
 *  passes (as in the solver, a bed that somebody else reaches first is still a stop). */
export function stopsOf(/** @type {Level} */ level, /** @type {Flight} */ flight, /** @type {number} */ i) {
  /** @type {(Stop & { s: number })[]} */
  const stops = [];
  flight.lamps.forEach((lamp, k) => {
    for (const { fly, s } of lamp.best?.pair ?? []) {
      const local = s - flight.tracks[fly].from;
      if (fly === i) stops.push({ type: 'lamp', index: k, s: local });
      else if (level.flies[fly].mirrors === i) stops.push({ type: 'mirrored', index: k, s: local });
    }
  });
  const track = flight.tracks[i];
  (level.flowers ?? []).forEach((flower, index) => {
    for (const s of passes(track.path, track.len, flower.at, STRICT.reach)) stops.push({ type: 'flower', index, s });
  });
  level.flies.forEach((other, index) => {
    if (!other.asleep || index === i) return;
    const s = passes(track.path, track.len, other.at, STRICT.reach)[0];
    if (s !== undefined) stops.push({ type: 'bed', index, s });
  });
  return stops.sort((a, b) => a.s - b.s);
}

/** Who serves which lantern in this flight, in the solver's form. */
function shareOf(/** @type {Level} */ level, /** @type {Flight} */ flight, /** @type {ReturnType<typeof routesOf>} */ routes) {
  return flight.lamps.flatMap((lamp, k) => (lamp.best?.pair ?? []).map(({ fly, s }, side) => {
    const visits = routes[fly]?.visits;
    const visit = visits?.findIndex((v) => v.lamp === k && Math.abs(v.s + flight.tracks[fly].from - s) < 0.5);
    return { lamp: k, color: level.lamps[k].needs[side], fly, ...(visit !== undefined && visit >= 0 && { visit }) };
  }));
}

/**
 * @param {Level} level @param {Flight} flight the plan, flown strictly
 * @returns {{ needed: number[], drawn: number[] }} both per light; 0 for one that nobody draws
 */
export function waits(level, flight) {
  const geo = createGeometry(level);
  const routes = routesOf(level, STRICT.reach);
  const stops = level.flies.map((_, i) => (isDrawn(level, i) ? stopsOf(level, flight, i) : []));
  // a line that stays out of every sleeping place is measured against ways that do the same
  const clear = level.flies.map((_, i) => !!geo.around && (level.sleepers ?? []).every((nest) => flight.tracks[i].path.every((p) => dist(p, nest.at) >= NEST)));
  const drawn = stops.map((list, i) => {
    if (!list.length) return 0;
    const ways = clear[i] && geo.around ? geo.around : geo.direct;
    let at = geo.ids.home[i];
    let shortest = 0;
    for (const stop of list) {
      const to = pointOf(geo, stop);
      shortest += ways.far(at, to);
      at = to;
    }
    return Math.max(0, list[list.length - 1].s - shortest);
  });
  // the solver knows one light that goes around the hedgehog: the best choice counts
  const avoids = geo.around ? [-1, ...level.flies.map((_, i) => i).filter((i) => clear[i] && isDrawn(level, i))] : [-1];
  const share = shareOf(level, flight, routes);
  const timings = avoids.map((avoid) => {
    const plan = { share, stops: stops.map((list) => list.map(({ type, index }) => ({ type, index }))), avoid };
    const t = judge(level, geo, routes, plan, { warm: STRICT.warm });
    return { works: t.works, needed: level.flies.map((_, i) => (stops[i].length ? Math.max(0, t.len[i] - t.direct[i]) : 0)) };
  });
  const best = timings.filter((t) => t.works).sort((a, b) => Math.max(...a.needed) - Math.max(...b.needed))[0];
  // the solver works with shortest ways; where it cannot follow the drawn plan, the drawing counts
  return { needed: best ? best.needed : drawn.map(() => 0), drawn };
}
