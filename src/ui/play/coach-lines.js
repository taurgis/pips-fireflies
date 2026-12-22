/**
 * @file What the coach, and the game, can tell from the lines on the board. The
 * screens may not import `core/`, so this is the little they need of it.
 */

/** As `REACH` in core/flight.js: so close counts as "at" a lantern. A test keeps the two equal. */
export const REACH = 1;
/** A way this much longer than the plan's is a big detour: so many times, and so many units more. */
const DETOUR = Object.freeze({ times: 1.35, more: 1.5 });

/** @typedef {import('../../contracts.js').Level} Level */
/** @typedef {import('../../contracts.js').Path} Path */

const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const length = (/** @type {readonly [number, number][]} */ points) => points.reduce((sum, p, i) => (i ? sum + dist(points[i - 1], p) : 0), 0);

/** A light whose line the child draws. A given line is there already. */
export const drawn = (/** @type {Level} */ level, /** @type {number} */ i) => {
  const fly = level.flies[i];
  return !fly.route && fly.mirrors === undefined && !fly.given;
};

/** Whether a line comes to any lantern. */
export const reaches = (/** @type {Level} */ level, /** @type {Path} */ path) => (
  path.some((p) => level.lamps.some((lamp) => dist(p, lamp.at) < REACH)));

/**
 * Whether the lights leave by themselves (`lesson.auto`): every line is there and each comes to a
 * lantern. A line that ends short can still be taken further.
 * @param {Level} level @param {readonly (Path|null)[]} paths
 */
export const goesByItself = (level, paths) => Boolean(level.lesson?.auto) && level.flies.every((fly, i) => {
  if (!drawn(level, i)) return true;
  const path = paths[i];
  return Boolean(path) && reaches(level, path);
});

/**
 * The light whose line is a long way round compared with the plan, or null.
 * @param {Level} level @param {readonly (Path|null)[]} paths
 */
export function detourOf(level, paths) {
  let worst = null;
  let over = 0;
  level.flies.forEach((fly, i) => {
    if (!drawn(level, i) || !paths[i] || !level.plan[i]?.length) return;
    const best = length([fly.at, ...level.plan[i]]);
    const excess = length(paths[i]) - (best * DETOUR.times + DETOUR.more);
    if (excess > over) [worst, over] = [i, excess];
  });
  return worst;
}
