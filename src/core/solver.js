/**
 * @file The exact study of a level: every plan, which ones work and what each needs, whether every
 * light is needed, and what "nearest lantern first" does. The help and the level tools read it.
 * It works with shortest ways between places; `fly` on real lines has the last word.
 */

import { dist } from './path.js';
import { REACH, STRICT, WARM } from './flight.js';
import { isDrawn } from './session/grab.js';
import { createGeometry } from './solver/geometry.js';
import { enumerate, routesOf } from './solver/plans.js';
import { judge, pointOf } from './solver/timing.js';

export { createGeometry } from './solver/geometry.js';
export { pointOf, waysOf } from './solver/timing.js';

/** @typedef {import('../contracts.js').Level} Level */
/** @typedef {import('./solver/plans.js').Plan} Plan */
/** @typedef {import('./solver/plans.js').Stop} Stop */
/** @typedef {import('./solver/timing.js').Timing} Timing */
/** @typedef {{ plan: Plan } & Timing & { changes: number }} Judged */

/**
 * How many things a child does differently in plan b than in plan a: another light for a lantern,
 * another order, a detour, a way around.
 * @param {Plan} a @param {Plan} b
 */
export function changes(a, b) {
  let n = a.share.filter((x) => !b.share.some((y) => y.lamp === x.lamp && y.color === x.color && y.fly === x.fly)).length;
  a.stops.forEach((stops, i) => {
    const first = stops.map((s) => s.type + s.index);
    const second = b.stops[i].map((s) => s.type + s.index);
    if (first.filter((s) => second.includes(s)).join() !== second.filter((s) => first.includes(s)).join()) n += 1;
    n += b.stops[i].filter((s) => (s.type === 'flower' || s.type === 'bed') && !first.includes(s.type + s.index)).length;
  });
  return b.avoid >= 0 && b.avoid !== a.avoid ? n + 1 : n;
}

/** How long the lines of a plan are without any waiting. */
function total(/** @type {ReturnType<typeof createGeometry>} */ geo, /** @type {Plan} */ plan) {
  return plan.stops.reduce((sum, stops, i) => {
    let at = geo.ids.home[i];
    return stops.reduce((more, stop) => {
      const to = pointOf(geo, stop);
      const d = geo.direct.far(at, to);
      at = to;
      return more + d;
    }, sum);
  }, 0);
}

/**
 * What a child does without thinking: the nearest light for every wish, the nearest lantern first,
 * nothing extra; somebody has to wake a sleeper. With a colour flower the first idea is simply the
 * shortest lines.
 */
function nearestPlan(/** @type {Level} */ level, /** @type {ReturnType<typeof createGeometry>} */ geo,
  /** @type {ReturnType<typeof routesOf>} */ routes, /** @type {Plan[]} */ plans) {
  if (level.flowers?.length) {
    const woken = plans.filter((p) => level.flies.every((light, k) => !light.asleep
      || p.stops.some((stops) => stops.some((s) => s.type === 'bed' && s.index === k))));
    return woken.map((p) => ({ p, d: total(geo, p) })).sort((a, b) => a.d - b.d)[0]?.p ?? null;
  }
  const far = (/** @type {number} */ a, /** @type {number} */ b) => geo.direct.far(a, b);
  /** @type {Plan['share']} */
  const share = [];
  level.lamps.forEach((lamp, k) => lamp.needs.forEach((color) => {
    const free = level.flies.map((_, i) => i).filter((i) => level.flies[i].color === color && !share.some((x) => x.lamp === k && x.fly === i)
      && (!routes[i] || routes[i]?.visits.some((v) => v.lamp === k)));
    free.sort((a, b) => far(geo.ids.home[a], geo.ids.lamp[k]) - far(geo.ids.home[b], geo.ids.lamp[k]));
    const fly = free[0];
    if (fly === undefined) return;
    const visit = routes[fly]?.visits.findIndex((v) => v.lamp === k);
    share.push({ lamp: k, color, fly, ...(visit !== undefined && { visit }) });
  }));
  if (share.length < level.lamps.reduce((sum, lamp) => sum + lamp.needs.length, 0)) return null;

  const nearestFirst = (/** @type {number} */ from, /** @type {Stop[]} */ stops) => {
    const left = [...stops];
    const out = [];
    let at = from;
    while (left.length) {
      left.sort((a, b) => far(at, pointOf(geo, a)) - far(at, pointOf(geo, b)));
      const next = /** @type {Stop} */ (left.shift());
      out.push(next);
      at = pointOf(geo, next);
    }
    return out;
  };
  const stops = level.flies.map((_, i) => {
    if (!isDrawn(level, i)) return [];
    const own = nearestFirst(geo.ids.home[i], share.filter((x) => x.fly === i).map((x) => ({ type: /** @type {const} */ ('lamp'), index: x.lamp })));
    // the reflection's lanterns come as an afterthought
    const theirs = share.filter((x) => level.flies[x.fly].mirrors === i).map((x) => ({ type: /** @type {const} */ ('mirrored'), index: x.lamp }));
    return [...own, ...nearestFirst(own.length ? pointOf(geo, own[own.length - 1]) : geo.ids.home[i], theirs)];
  });
  level.flies.forEach((light, k) => {
    if (!light.asleep) return;
    const waker = level.flies.map((_, i) => i).filter((i) => !level.flies[i].asleep && isDrawn(level, i))
      .sort((a, b) => dist(level.flies[a].at, light.at) - dist(level.flies[b].at, light.at))[0];
    if (waker !== undefined) stops[waker].unshift({ type: 'bed', index: k });
  });
  return { share, stops, avoid: -1 };
}

/**
 * @param {Level} level
 * @param {{ warm?: number, extra?: number, cap?: number }} [options] `warm`: how strictly the plans
 *   are judged (by default as the level checks do); `extra`: detours a light may make; `cap`: give
 *   up above this many plans
 * @returns null when there are too many plans to look at
 */
export function study(level, options = {}) {
  const run = studying(level, options);
  let step = run.next();
  while (!step.done) step = run.next();
  return step.value;
}

/**
 * `study` in pieces: it hands back after every plan it has judged, so that a level on the screen
 * can be studied a little every frame.
 * @param {Level} level @param {Parameters<typeof study>[1]} [options]
 */
export function* studying(level, options = {}) {
  const warm = options.warm ?? STRICT.warm;
  const reach = warm <= STRICT.warm ? STRICT.reach : REACH;
  const special = (level.flowers?.length ? 1 : 0) + (level.flies.some((light) => light.asleep) ? 1 : 0);
  const extra = options.extra ?? Math.max(1, special);
  const cap = options.cap ?? 40000;
  const geo = createGeometry(level);
  const routes = routesOf(level, reach);
  const plans = enumerate(level, routes, { extra, cap });
  if (!plans) return null;
  const first = nearestPlan(level, geo, routes, plans);
  /** Times and verdict of any plan of this level, e.g. as played (`warm: 2`) or without waiting. */
  const time = (/** @type {Plan} */ plan, /** @type {{ warm?: number, taut?: boolean }} */ how = {}) =>
    judge(level, geo, routes, plan, { warm: how.warm ?? warm, taut: how.taut });
  /** @type {Judged[]} */
  const all = [];
  for (const plan of plans) {
    all.push({ plan, ...time(plan), changes: first ? changes(first, plan) : 0 });
    yield;
  }
  /** @type {boolean[] | null} */
  let needed = null;
  return {
    geo,
    total: all.length,
    all,
    /** The plans that work, the closest to the first idea first. */
    good: all.filter((p) => p.works).sort((a, b) => a.changes - b.changes || a.end - b.end),
    /** The first idea, or null. `works` with longer lines to wait, `straight` without. */
    nearest: first && { plan: first, ...time(first), straight: time(first, { taut: true }).works },
    /** For every light: whether no plan works without it, even as played. */
    get needed() {
      needed ??= level.flies.map((_, i) => {
        const without = enumerate(level, routes, { extra, cap, grounded: i }) ?? [];
        const rest = routes.map((route, k) => (k === i ? null : route));
        return !without.some((plan) => judge(level, geo, rest, plan, { warm: level.warm ?? WARM }).works);
      });
      return needed;
    },
    time,
  };
}
