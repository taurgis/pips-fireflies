/** The lines of a level: its plan, Pip's own try, and a drawing with a shaky finger. */
import { EDGE, dist, extend, length, lineThrough, smooth } from '../../src/core/path.js';
import { createSession } from '../../src/core/session.js';
import { isDrawn } from '../../src/core/session/grab.js';
import { pointOf } from '../../src/core/solver.js';

/** @typedef {import('../../src/contracts.js').Level} Level */
/** @typedef {import('../../src/core/solver/plans.js').Plan} Plan */
/** @typedef {import('../../src/contracts.js').Path} Path */

/** The points a light's line has to go through: its plan, else the line that is given. */
const via = (/** @type {Level} */ level, /** @type {number} */ i) => (level.plan[i]?.length ? level.plan[i] : level.flies[i].given ?? []);

/** @returns {(Path|null)[]} the lines of the plan; null for a light nobody draws */
export const planLines = (/** @type {Level} */ level) => level.flies.map((light, i) => (isDrawn(level, i) && via(level, i).length
  ? lineThrough(level, light.at, via(level, i)) : null));

/** @returns {(Path|null)[]} what is on the board after Pip's own try */
export const demoLines = (/** @type {Level} */ level) => level.flies.map((light, i) => {
  if (!isDrawn(level, i)) return null;
  const points = level.lesson?.demo?.lines[i]?.length ? level.lesson.demo.lines[i] : light.given;
  return points?.length ? lineThrough(level, light.at, points) : null;
});

/**
 * The points of a solver plan: the shortest ways past the bushes, stop by stop. Only a plan that
 * says so goes around the hedgehog.
 * @param {Level} level @param {ReturnType<typeof import('../../src/core/solver.js').createGeometry>} geo
 * @param {Plan} plan @returns {[number, number][][]} an empty list for a light that nobody draws
 */
export function planPoints(level, geo, plan) {
  return level.flies.map((_, i) => {
    const ways = plan.avoid === i && geo.around ? geo.around : geo.direct;
    let at = geo.ids.home[i];
    return plan.stops[i].flatMap((stop) => {
      const to = pointOf(geo, stop);
      const way = ways.way(at, to);
      at = to;
      return way;
    });
  });
}

/** What is on the board when a child draws this plan without any detour to wait. */
export const directLines = (level, geo, plan) => planPoints(level, geo, plan)
  .map((points, i) => (points.length ? lineThrough(level, level.flies[i].at, points) : null));

/** How far a shaky finger wanders, in board units. */
export const SHAKE = 0.3;

/**
 * Where a finger is that wanders slowly and trembles a little along these points. From
 * docs/reference/level-study/hand.mjs.
 * @returns {[number, number][]}
 */
function wander(/** @type {Level} */ level, /** @type {[number, number][]} */ points, /** @type {() => number} */ R) {
  /** @type {[number, number][]} */
  const out = [];
  const gauss = () => (R() + R() + R() - 1.5) * 1.15;
  let wx = 0;
  let wz = 0;
  for (let i = 1; i < points.length; i++) {
    const from = points[i - 1];
    const to = points[i];
    const n = Math.max(1, Math.ceil(dist(from, to) / 0.35));
    for (let k = 1; k <= n; k++) {
      wx = wx * 0.8 + gauss() * SHAKE * 0.6;
      wz = wz * 0.8 + gauss() * SHAKE * 0.6;
      const t = k / n;
      // a finger stays on the screen: not far past the edge of the board
      const x = from[0] + (to[0] - from[0]) * t + wx + gauss() * SHAKE * 0.15;
      const z = from[1] + (to[1] - from[1]) * t + wz + gauss() * SHAKE * 0.15;
      const room = [level.w / 2 - EDGE + 0.5, level.h / 2 - EDGE + 0.5];
      out.push([Math.max(-room[0], Math.min(room[0], x)), Math.max(-room[1], Math.min(room[1], z))]);
    }
  }
  return out;
}

/** The plan drawn by such a finger on the game's own drawing code, no longer than there is light. */
function shaky(/** @type {Level} */ level, /** @type {[number, number][]} */ points, /** @type {() => number} */ R) {
  /** @type {Path} */
  const path = [points[0]];
  for (const p of wander(level, points, R)) extend(level, path, p, level.light ?? Infinity);
  return smooth(level, path);
}

/** One drawing of the whole plan. A given line is there already and stays as it is. */
export function shakyLines(/** @type {Level} */ level, /** @type {() => number} */ R) {
  const calm = planLines(level);
  return calm.map((line, i) => (!line || level.flies[i].given ? line : shaky(level, [level.flies[i].at, ...via(level, i)], R)));
}

/**
 * The same drawing made in the game itself, one line after another in any order: where lines may
 * not cross, the finger slides along the ones that are there.
 * @returns {(Path|null)[]}
 */
export function gameLines(/** @type {Level} */ level, /** @type {() => number} */ R) {
  const session = createSession(level);
  const lights = level.flies.map((_, i) => i).filter((i) => isDrawn(level, i) && !level.flies[i].given && via(level, i).length);
  while (lights.length) {
    const [i] = lights.splice(Math.floor(R() * lights.length), 1);
    const stroke = session.begin({ fly: i, from: 0 });
    for (const p of wander(level, [level.flies[i].at, ...via(level, i)], R)) stroke.to(p);
    stroke.end();
  }
  return session.paths.slice();
}

/** The longest line of a list, in board units. */
export const longest = (/** @type {(Path|null)[]} */ paths) => Math.max(0, ...paths.map((path) => (path ? length(path) : 0)));
