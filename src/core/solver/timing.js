/**
 * @file The earliest times of a plan. A light arrives no earlier than its last stop plus the
 * shortest way from there, and no earlier than its partners minus the warm window. When three
 * lights each start with another lantern, the times grow for ever: they wait for each other.
 */

import { dist } from '../path.js';
import { isDrawn } from '../session/grab.js';
import { mirrored } from './geometry.js';

/** @typedef {import('../../contracts.js').Level} Level */
/** @typedef {import('../../contracts.js').Point} Point */
/** @typedef {import('./plans.js').Plan} Plan */
/** @typedef {import('./plans.js').Stop} Stop */
/** @typedef {ReturnType<typeof import('./geometry.js').createGeometry>} Geometry */
/** @typedef {ReturnType<typeof import('./plans.js').routesOf>} Routes */
/**
 * `loop`: lights wait for each other for ever; `closed`: no way there; `asleep`: nobody fetches a
 * sleeper; `early`: somebody would have to wait longer than the glow lasts; `order`: a numbered
 * lantern before its turn; `far`: more light needed than there is; `hedgehog`.
 * @typedef {'loop'|'closed'|'asleep'|'early'|'order'|'far'|'hedgehog'} Cause
 */
/** `times[i][j]`: when light i is at its j-th stop. `len`: how long each drawn line is, waiting
 *  included; `direct`: without waiting. `end`: when the last lantern lights.
 *  @typedef {{ works: boolean, cause: Cause|null, times: number[][], start: number[], lit: number[],
 *              len: number[], direct: number[], end: number }} Timing */

const LATE = 60;

/** The point of a stop in the geometry. */
export function pointOf(/** @type {Geometry} */ geo, /** @type {Stop} */ stop) {
  if (stop.type === 'bed') return geo.ids.home[stop.index];
  return geo.ids[stop.type][stop.index];
}

/** The ways this light takes: around the hedgehog when the plan says so. */
export const waysOf = (/** @type {Geometry} */ geo, /** @type {Plan} */ plan, /** @type {number} */ fly) =>
  (plan.avoid === fly && geo.around ? geo.around : geo.direct);

/** How each share entry reads its time from the stops: [light, stop number, offset in steps]. */
function visitsOf(/** @type {Level} */ level, /** @type {Plan} */ plan) {
  return level.lamps.map((_, k) => plan.share.filter((x) => x.lamp === k).map((x) => {
    const source = level.flies[x.fly].mirrors;
    if (source !== undefined) return { fly: x.fly, by: source, stop: plan.stops[source].findIndex((s) => s.type === 'mirrored' && s.index === k), route: -1 };
    if (x.visit !== undefined) return { fly: x.fly, by: x.fly, stop: -1, route: x.visit };
    return { fly: x.fly, by: x.fly, stop: plan.stops[x.fly].findIndex((s) => s.type === 'lamp' && s.index === k), route: -1 };
  }));
}

/** Where every light is at every moment near the hedgehog: two at once wake it. */
function wakes(/** @type {Level} */ level, /** @type {Geometry} */ geo, /** @type {Routes} */ routes, /** @type {Plan} */ plan, /** @type {Timing} */ t) {
  /** @type {{ fly: number, s: number, p: Point }[]} */
  const along = [];
  level.flies.forEach((light, i) => {
    const route = routes[i];
    if (route) route.path.forEach((p, k) => along.push({ fly: i, s: t.start[i] + route.len[k], p }));
    if (!isDrawn(level, i)) return;
    let at = geo.ids.home[i];
    plan.stops[i].forEach((stop, j) => {
      const to = pointOf(geo, stop);
      const way = [geo.points[at], ...waysOf(geo, plan, i).way(at, to)];
      let end = t.times[i][j];
      for (let k = way.length - 1; k > 0; k--) {
        const l = dist(way[k - 1], way[k]);
        const parts = Math.max(1, Math.ceil(l / 0.2));
        for (let q = 0; q <= parts; q++) {
          const f = q / parts;
          /** @type {Point} */
          const p = [way[k][0] + (way[k - 1][0] - way[k][0]) * f, way[k][1] + (way[k - 1][1] - way[k][1]) * f];
          along.push({ fly: i, s: end - l * f, p });
        }
        end -= l;
      }
      at = to;
    });
    level.flies.forEach((other, j) => {
      if (other.mirrors === i) for (const q of along.filter((x) => x.fly === i)) along.push({ fly: j, s: q.s - t.start[i] + t.start[j], p: mirrored(q.p) });
    });
  });
  return (level.sleepers ?? []).some((nest) => {
    const near = along.filter((q) => dist(q.p, nest.at) < 1.2);
    return near.some((a) => near.some((b) => a.fly < b.fly && Math.abs(a.s - b.s) < 0.8));
  });
}

/** What the hedgehog, the window, the turns and the light have to say about finished times. */
function verdict(/** @type {Level} */ level, /** @type {Geometry} */ geo, /** @type {Routes} */ routes, /** @type {Plan} */ plan, /** @type {Timing} */ t,
  /** @type {number[][]} */ arrivals, /** @type {number} */ warm) {
  if (arrivals.some((list) => Math.max(...list) - Math.min(...list) > warm + 1e-6)) return 'early';
  for (let k = 0; k < level.lamps.length; k++) {
    const n = level.lamps[k].n ?? 0;
    if (n > 1 && t.lit[k] < t.lit[level.lamps.findIndex((lamp) => lamp.n === n - 1)] + 0.3) return 'order';
  }
  const light = level.light;
  if (light && t.len.some((l) => l > light + 1e-6)) {
    if (t.direct.some((l) => l > light + 1e-6)) return 'far';
    return level.lamps.some((lamp) => lamp.n) ? 'order' : 'early';
  }
  return level.sleepers?.length && wakes(level, geo, routes, plan, t) ? 'hedgehog' : null;
}

/**
 * @param {Level} level @param {Geometry} geo @param {Routes} routes @param {Plan} plan
 * @param {{ warm: number, taut?: boolean }} options `taut`: nobody makes its line longer to wait
 * @returns {Timing}
 */
export function judge(level, geo, routes, plan, { warm, taut = false }) {
  const visits = visitsOf(level, plan);
  const times = plan.stops.map((stops) => stops.map(() => 0));
  const start = level.flies.map(() => 0);
  const lit = level.lamps.map(() => 0);
  /** @type {Timing} */
  const t = { works: false, cause: null, times, start, lit, len: start.slice(), direct: start.slice(), end: 0 };
  const fail = (/** @type {Cause} */ cause) => { t.cause = cause; return t; };

  // a sleeper that has to fly needs somebody who passes its bed
  const wakers = level.flies.map((light, k) => {
    if (!light.asleep || (!plan.stops[k].length && !plan.share.some((x) => x.fly === k))) return null;
    return {
      stops: plan.stops.flatMap((stops, i) => stops.flatMap((s, j) => (s.type === 'bed' && s.index === k ? [{ i, j }] : []))),
      routes: routes.flatMap((route, i) => (route?.beds ?? []).filter((b) => b.fly === k).map((b) => ({ i, s: b.s }))),
    };
  });
  if (wakers.some((w) => w && !w.stops.length && !w.routes.length)) return fail('asleep');

  const timeOf = (/** @type {{ fly: number, by: number, stop: number, route: number }} */ v) => (v.route >= 0
    ? start[v.fly] + /** @type {NonNullable<Routes[number]>} */ (routes[v.fly]).visits[v.route].s
    : times[v.by][v.stop] - start[v.by] + start[v.fly]);

  let moved = true;
  const up = (/** @type {number[]} */ list, /** @type {number} */ i, /** @type {number} */ value) => {
    if (value > list[i] + 1e-6) {
      list[i] = value;
      moved = true;
    }
  };
  /** Make a visit no earlier than `value`; the old firefly waits for nobody. */
  const delay = (/** @type {{ fly: number, by: number, stop: number, route: number }} */ v, /** @type {number} */ value) => {
    if (v.route < 0) up(times[v.by], v.stop, value + start[v.by] - start[v.fly]);
  };

  for (let round = 0; moved; round++) {
    if (round === 60) return fail('loop');
    moved = false;
    for (let i = 0; i < level.flies.length; i++) {
      const way = waysOf(geo, plan, i);
      let at = geo.ids.home[i];
      let s = start[i];
      plan.stops[i].forEach((stop, j) => {
        const to = pointOf(geo, stop);
        up(times[i], j, s + way.far(at, to));
        s = times[i][j];
        at = to;
      });
    }
    wakers.forEach((w, k) => {
      if (w) up(start, k, Math.min(...w.stops.map(({ i, j }) => times[i][j]), ...w.routes.map(({ i, s }) => start[i] + s)));
    });
    for (let k = 0; k < level.lamps.length; k++) {
      const latest = Math.max(...visits[k].map(timeOf));
      up(lit, k, latest);
      if (taut) continue;
      const n = level.lamps[k].n ?? 0;
      const after = n > 1 ? lit[level.lamps.findIndex((lamp) => lamp.n === n - 1)] + 0.5 : 0;
      for (const v of visits[k]) delay(v, Math.max(latest - warm, after));
    }
    if (times.some((row) => row.some((s) => s === Infinity))) return fail('closed');
    if (times.some((row) => row.some((s) => s > LATE))) return fail('loop');
  }

  for (let i = 0; i < level.flies.length; i++) {
    const way = waysOf(geo, plan, i);
    let at = geo.ids.home[i];
    let s = start[i];
    plan.stops[i].forEach((stop, j) => {
      const to = pointOf(geo, stop);
      const d = way.far(at, to);
      t.direct[i] += d;
      t.len[i] += taut ? d : times[i][j] - s;
      s = times[i][j];
      at = to;
    });
  }
  t.end = Math.max(0, ...lit);
  t.cause = verdict(level, geo, routes, plan, t, visits.map((list) => list.map(timeOf)), warm);
  t.works = t.cause === null;
  return t;
}
