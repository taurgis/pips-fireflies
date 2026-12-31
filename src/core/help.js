/**
 * @file Help in three steps (docs/design.md section 5): the lantern that can light first, one
 * whole line, all lines. Of the plans that work it takes the one closest to what the child has
 * drawn, and every line it gives has been flown first.
 */

import { dist, length, lineThrough, lengths } from './path.js';
import { crossing } from './apart.js';
import { REACH, STRICT, fly, passes } from './flight.js';
import { isDrawn } from './session/grab.js';
import { pointOf, study, studying, waysOf } from './solver.js';

/** @typedef {import('../contracts.js').Level} Level */
/** @typedef {import('../contracts.js').Path} Path */
/** @typedef {import('../contracts.js').Help} Help */
/** `visits[i]`: the lanterns of light i in order. `paths` is made when first needed.
 *  @typedef {{ visits: number[][], paths: (() => (Path|null)[]) }} Candidate */

/** Plans besides the level's own that are tried out before giving up. */
const TRIES = 8;

/** @type {WeakMap<Level, Candidate[]>} */
const known = new WeakMap();

/** The lanterns a line comes to, in order. */
function visitsOf(/** @type {Level} */ level, /** @type {Path} */ path) {
  const len = lengths(path);
  return level.lamps
    .flatMap((lamp, k) => passes(path, len, lamp.at, REACH).map((s) => ({ k, s })))
    .sort((a, b) => a.s - b.s)
    .map((v) => v.k)
    .filter((k, i, all) => k !== all[i - 1]);
}

/** @template T @param {() => T} make @returns {() => T} */
function once(make) {
  /** @type {T | undefined} */
  let value;
  return () => (value ??= make());
}

/** The level's own plan, as a plan to choose from. @returns {Candidate} */
function ownPlan(/** @type {Level} */ level) {
  const own = level.flies.map((light, i) => (isDrawn(level, i) && level.plan[i]?.length ? lineThrough(level, light.at, level.plan[i]) : null));
  return { visits: own.map((path) => (path ? visitsOf(level, path) : [])), paths: () => own };
}

/** The level's own plan first, then every other plan the study knows to work.
 * @param {Level} level @param {ReturnType<typeof study>} studied */
function listed(level, studied) {
  const list = [ownPlan(level)];
  for (const { plan } of studied?.good ?? []) {
    const { geo } = /** @type {NonNullable<ReturnType<typeof study>>} */ (studied);
    list.push({
      visits: plan.stops.map((stops) => stops.filter((s) => s.type === 'lamp').map((s) => s.index)),
      paths: once(() => level.flies.map((light, i) => {
        if (!plan.stops[i].length) return null;
        let at = geo.ids.home[i];
        const points = plan.stops[i].flatMap((stop) => {
          const way = waysOf(geo, plan, i).way(at, pointOf(geo, stop));
          at = pointOf(geo, stop);
          return way;
        });
        return lineThrough(level, light.at, points);
      })),
    });
  }
  return list;
}

/** The study that goes on for the level on the board.
 *  @type {{ level: Level, run: ReturnType<typeof studying> } | null} */
let underway = null;

/**
 * Some milliseconds of the study of a level, so that help never waits for it: a long one takes
 * seconds on an old tablet. @param {Level} level @param {number} ms
 */
export function look(level, ms, now = () => performance.now()) {
  if (known.has(level)) return;
  if (underway?.level !== level) underway = { level, run: studying(level) };
  const until = now() + ms;
  let step = underway.run.next();
  while (!step.done && now() < until) step = underway.run.next();
  if (!step.done) return;
  known.set(level, listed(level, step.value));
  underway = null;
}

/** The plans help chooses from. While the study goes on: the level's own, which works. */
function candidates(/** @type {Level} */ level) {
  let list = known.get(level);
  if (list) return list;
  if (underway?.level === level) return [ownPlan(level)];
  list = listed(level, study(level));
  known.set(level, list);
  return list;
}

/** How many lanterns have to be added, left out or swapped to get from one order to the other. */
function distance(/** @type {number[]} */ a, /** @type {number[]} */ b) {
  let row = b.map((_, j) => j + 1);
  row.unshift(0);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length];
}

/** How far a line is from another, on average. No line at all is furthest. */
function apart(/** @type {Path|null} */ a, /** @type {Path} */ b) {
  if (!a) return 1000;
  const at = (/** @type {Path} */ path, /** @type {number} */ k) => path[Math.round((k / 20) * (path.length - 1))];
  let sum = 0;
  for (let k = 0; k <= 20; k++) sum += dist(at(a, k), at(b, k));
  return sum / 21;
}

/** Whether these lines really win, and are short enough for the light there is. */
function wins(/** @type {Level} */ level, /** @type {(Path|null)[]} */ lines) {
  const light = level.light;
  if (level.apart && crossing(level, lines)) return false;
  return fly(level, lines, STRICT).ok && (!light || lines.every((path) => !path || length(path) <= light));
}

/** The plan to show: the closest to the child's lines that flies, else the level's own. */
function choose(/** @type {Level} */ level, /** @type {number[][]} */ drawn, /** @type {boolean[]} */ has) {
  const list = candidates(level);
  const score = (/** @type {Candidate} */ c) => c.visits.reduce((sum, v, i) => sum + (has[i] ? distance(drawn[i], v) : 0), 0);
  const order = list.map((c, i) => ({ c, i, score: score(c) })).sort((a, b) => a.score - b.score || a.i - b.i);
  let tried = 0;
  for (const { c, i } of order) {
    if (i > 0 && tried++ >= TRIES) continue;
    if (wins(level, c.paths())) return c;
  }
  return list[0];
}

/**
 * The light that the lines on the board leave asleep, once there is a line for every other one:
 * of several the one that the plan wakes first.
 * @param {Level} level @param {(Path|null)[]} drawn @param {(Path|null)[]} plan
 * @returns {number|undefined}
 */
function leftAbed(level, drawn, plan) {
  if (level.flies.some((light, i) => !light.asleep && isDrawn(level, i) && !drawn[i])) return undefined;
  const { tracks } = fly(level, drawn);
  const abed = level.flies.flatMap((light, i) => (light.asleep && tracks[i].from === Infinity ? [i] : []));
  if (abed.length < 2) return abed[0];
  const planned = fly(level, plan).tracks;
  return abed.sort((a, b) => planned[a].from - planned[b].from)[0];
}

/**
 * @param {Level} level @param {(Path|null)[]} paths the lines on the board
 * @param {1|2|3} step
 * @returns {Help}
 */
export function nextHelp(level, paths, step) {
  const drawn = level.flies.map((_, i) => (isDrawn(level, i) ? paths[i] ?? null : null));
  const visits = drawn.map((path) => (path ? visitsOf(level, path) : []));
  const plan = choose(level, visits, drawn.map(Boolean));
  const lines = plan.paths();
  if (step === 1) {
    const flight = fly(level, lines);
    const lit = flight.lamps.map((lamp, k) => ({ k, s: lamp.lit && lamp.best ? lamp.best.s : Infinity })).sort((a, b) => a.s - b.s);
    const bed = leftAbed(level, drawn, lines);
    return { step, lamp: lit[0].k, ...(bed !== undefined && { bed }) };
  }
  if (step === 2) {
    // never a given line: the child could not draw over it
    const movable = level.flies.map((_, i) => i).filter((i) => isDrawn(level, i) && !level.flies[i].given && lines[i]);
    const wrong = movable.filter((i) => drawn[i] && distance(visits[i], plan.visits[i]) > 0);
    // a line that takes the lanterns in another order, else the one that differs most
    const flyer = wrong.length
      ? wrong.sort((a, b) => plan.visits[b].length - plan.visits[a].length)[0]
      : movable.sort((a, b) => apart(drawn[b], /** @type {Path} */ (lines[b])) - apart(drawn[a], /** @type {Path} */ (lines[a])))[0];
    return { step, fly: flyer, path: /** @type {Path} */ (lines[flyer]) };
  }
  return { step: 3, paths: level.flies.map((_, i) => lines[i] ?? []) };
}
