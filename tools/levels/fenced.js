/**
 * @file What the solver does not see: fences and tickling. A plan that works for it is drawn here on
 * the real rules. With fences the lines are drawn one after another, around those that are there.
 * Ticklish lights may take a small bend to stay out of each other's way. A plan for which that does
 * not work fails.
 */
import { crossing, groundFor } from '../../src/core/apart.js';
import { fly } from '../../src/core/flight.js';
import { dist, length, lineThrough } from '../../src/core/path.js';
import { isDrawn } from '../../src/core/session/grab.js';
import { DRAWN_WAIT } from './calm.js';
import { planPoints } from './lines.js';
import { drawAround } from './route.js';

/** @typedef {import('../../src/contracts.js').Level} Level */
/** @typedef {import('../../src/contracts.js').Path} Path */
/** @typedef {import('../../src/core/solver/plans.js').Plan} Plan */
/** @typedef {NonNullable<ReturnType<typeof import('../../src/core/solver.js').study>>} Study */
/** @typedef {ReturnType<typeof import('../../src/core/solver.js').createGeometry>} Geometry */

/** How far to the side a light goes to stay out of the way. */
const BENDS = [0.8, -0.8, 1.5, -1.5, 2.2, -2.2];
const ROUNDS = 3;

/** The lines of a plan as a child draws it first: straight, and a given line as it is. */
function firstLines(/** @type {Level} */ level, /** @type {Geometry} */ geo, /** @type {Plan} */ plan) {
  return planPoints(level, geo, plan).map((points, i) => {
    const via = level.flies[i].given ?? points;
    return isDrawn(level, i) && via.length ? lineThrough(level, level.flies[i].at, via) : null;
  });
}

/** The two lights that get in each other's way with these lines, or null. */
function meet(/** @type {Level} */ level, /** @type {(Path|null)[]} */ lines) {
  if (level.apart) return crossing(level, lines)?.flies ?? null;
  return level.ticklish ? fly(level, lines).bumps[0]?.flies ?? null : null;
}

/** Whether the first try of this plan crosses a line or ends in giggles. */
export const blocked = (/** @type {Level} */ level, /** @type {Geometry} */ geo, /** @type {Plan} */ plan) =>
  !!meet(level, firstLines(level, geo, plan));

/** A few orders in which a child may draw: each light once first, and the last one first. */
function orders(/** @type {number[]} */ lights) {
  const turned = lights.map((_, k) => [...lights.slice(k), ...lights.slice(0, k)]);
  return [...turned, [...lights].reverse()];
}

/** Whether the lines can be drawn around each other, without a long way round or with one that wins. */
function around(/** @type {Level} */ level, /** @type {Geometry} */ geo, /** @type {Plan} */ plan,
  /** @type {(Path|null)[]} */ straight, /** @type {number} */ warm) {
  const points = planPoints(level, geo, plan);
  const given = straight.map((line, i) => (level.flies[i].given ? line : null));
  const lights = straight.flatMap((line, i) => (line && !level.flies[i].given ? [i] : []));
  return orders(lights).some((order) => {
    const lines = given.slice();
    for (const i of order) {
      const line = drawAround(groundFor(level, lines, i), level.flies[i].at, points[i]);
      if (!line) return false;
      lines[i] = line;
    }
    if (crossing(level, lines)) return false;
    return fly(level, lines, { warm }).ok
      || lines.every((line, i) => !line || length(line) - length(/** @type {Path} */ (straight[i])) <= DRAWN_WAIT);
  });
}

/** A plan's points with a bend to the side in one leg of light `i`. */
function bend(/** @type {Level} */ level, /** @type {[number, number][][]} */ points, /** @type {number} */ i, /** @type {number} */ leg, /** @type {number} */ side) {
  const [a, b] = [leg ? points[i][leg - 1] : level.flies[i].at, points[i][leg]];
  const long = dist(a, b) || 1;
  const via = /** @type {[number, number]} */ ([(a[0] + b[0]) / 2 - ((b[1] - a[1]) / long) * side, (a[1] + b[1]) / 2 + ((b[0] - a[0]) / long) * side]);
  return points.map((list, n) => (n === i ? [...list.slice(0, leg), via, ...list.slice(leg)] : list));
}

/**
 * Whether small bends get everybody past each other: one at a time, the one that puts the next bump
 * off the longest.
 */
function aside(/** @type {Level} */ level, /** @type {Geometry} */ geo, /** @type {Plan} */ plan) {
  /** The first bump with these points, or null. */
  const first = (/** @type {[number, number][][]} */ points) => {
    const lines = points.map((list, i) => {
      const via = level.flies[i].given ?? list;
      return isDrawn(level, i) && via.length ? lineThrough(level, level.flies[i].at, via) : null;
    });
    return fly(level, lines).bumps[0] ?? null;
  };
  let points = planPoints(level, geo, plan);
  let bump = first(points);
  for (let round = 0; bump && round < ROUNDS; round++) {
    let best = null;
    for (const i of bump.flies.filter((n) => isDrawn(level, n) && !level.flies[n].given)) {
      for (let leg = 0; leg < points[i].length; leg++) {
        for (const side of BENDS) {
          const next = bend(level, points, i, leg, side);
          const then = first(next);
          if (!then) return true;
          if (!best || then.s > best.bump.s) best = { points: next, bump: then };
        }
      }
    }
    if (!best) break;
    ({ points, bump } = best);
  }
  return !bump;
}

/**
 * What becomes of one plan of the solver on a board with fences or ticklish lights.
 * @returns {null | { who: number[] } | { again: boolean }} null: it is in nobody's way. `who`: it
 *   cannot be drawn. `again`: a light has to be drawn again after the others have flown
 */
function judged(/** @type {Level} */ level, /** @type {Geometry} */ geo, /** @type {Plan} */ plan, /** @type {number} */ warm) {
  const straight = firstLines(level, geo, plan);
  const pair = meet(level, straight);
  if (!pair) return null;
  if (level.apart) return around(level, geo, plan, straight, warm) ? { again: false } : { who: pair };
  return aside(level, geo, plan) ? { again: true } : { who: pair };
}

/**
 * The same study, with the fences or the tickling counted in.
 * @param {Level} level @param {Study} known @param {number} warm
 * @returns {Study}
 */
export function fenced(level, known, warm) {
  if (!level.apart && !level.ticklish) return known;
  const why = level.apart ? 'cross' : 'bump';
  const take = (/** @type {Study['all'][number]} */ p) => {
    if (!p.works) return p;
    const found = judged(level, known.geo, p.plan, warm);
    if (!found) return p;
    return 'who' in found ? { ...p, works: false, cause: why, who: found.who } : { ...p, again: found.again };
  };
  const all = known.all.map(take);
  const good = all.filter((p) => p.works).sort((a, b) => a.changes - b.changes || a.end - b.end);
  let nearest = known.nearest;
  if (nearest) {
    const works = nearest.works && !('who' in (judged(level, known.geo, nearest.plan, warm) ?? {}));
    nearest = { ...nearest, works, straight: works && nearest.straight && !blocked(level, known.geo, nearest.plan) };
  }
  return { ...known, all, good, nearest, total: all.length, get needed() { return known.needed; } };
}

/** Whether the idea is at work: a plan that wins without it crosses a line or bumps with it. */
export const atWork = (/** @type {Study['all']} */ among) => among.some((p) => 'who' in p || 'again' in p);
