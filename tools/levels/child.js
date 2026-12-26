/**
 * A simulated child that watches: it starts with the first idea, sees which lantern stays dark
 * first, and changes one thing about a light that should have been there. "Tries" is how often it
 * flies before the level is solved. It says which level is harder than another, not how often a
 * real child tries. From docs/reference/level-study/child.mjs.
 */
import { changes, pointOf } from '../../src/core/solver.js';
import { routesOf } from '../../src/core/solver/plans.js';
import { REACH } from '../../src/core/flight.js';
import { rng } from './random.js';

/** @typedef {import('../../src/contracts.js').Level} Level */
/** A plan as `fenced.js` judges it: `who` cannot be drawn together, `again` needs a second go.
 *  @typedef {NonNullable<ReturnType<typeof import('../../src/core/solver.js').study>>} Solved
 *  @typedef {Omit<Solved, 'all'|'good'> & { all: Judged[], good: Judged[] }} Study
 *  @typedef {Solved['all'][number] & { who?: number[], again?: boolean }} Judged */
/** @typedef {import('../../src/core/solver/plans.js').Plan} Plan */

const RUNS = 40;
const MOST = 20;
const DRAWS = 1500;

/** How many things differ between two plans, whichever of the two you start from. */
export const apartPlans = (/** @type {Plan} */ a, /** @type {Plan} */ b) => Math.max(changes(a, b), changes(b, a));

/** The lights that matter for the first thing that goes wrong when everybody simply flies its line. */
function seen(/** @type {Level} */ level, /** @type {Study} */ study, /** @type {ReturnType<typeof routesOf>} */ routes,
  /** @type {Plan} */ plan, /** @type {number} */ warm) {
  const t = study.time(plan, { warm, taut: true });
  const at = (/** @type {number} */ k, /** @type {import('../../src/core/solver/plans.js').Share} */ x) => {
    const source = level.flies[x.fly].mirrors;
    if (x.visit !== undefined) return t.start[x.fly] + /** @type {any} */ (routes[x.fly]).visits[x.visit].s;
    const by = source ?? x.fly;
    const type = source === undefined ? 'lamp' : 'mirrored';
    const stop = plan.stops[by].findIndex((s) => s.type === type && s.index === k && pointOf(study.geo, s) !== undefined);
    return stop < 0 ? Infinity : t.times[by][stop] - t.start[by] + t.start[x.fly];
  };
  const lit = level.lamps.map(() => 0);
  /** @type {{ s: number, flies: number[] }[]} */
  const dark = [];
  const order = level.lamps.map((_, k) => k).sort((a, b) => (level.lamps[a].n ?? 0) - (level.lamps[b].n ?? 0));
  for (const k of order) {
    const share = plan.share.filter((x) => x.lamp === k);
    const times = share.map((x) => at(k, x));
    lit[k] = Math.max(...times);
    const n = level.lamps[k].n ?? 0;
    const before = n > 1 ? lit[level.lamps.findIndex((lamp) => lamp.n === n - 1)] : -1;
    const first = Math.min(...times);
    if (lit[k] - first > warm || lit[k] === Infinity || lit[k] <= before) dark.push({ s: first, flies: share.map((x) => x.fly) });
  }
  return dark.sort((a, b) => a.s - b.s)[0]?.flies ?? null;
}

const stopsKey = (/** @type {Plan} */ plan, /** @type {number} */ i) => plan.stops[i].map((s) => s.type + s.index).join() + (plan.avoid === i ? '!' : '');

/**
 * @param {Level} level @param {Study} study judged as played @param {number} warm
 * @param {number} seed
 * @returns {{ tries: number, unlucky: number, noise: number }} the mean, what one child in ten
 *   needs at least, and how far chance may have moved the mean (two standard errors)
 */
export function tries(level, study, warm, seed) {
  const { all } = study;
  const R = rng(seed);
  const routes = routesOf(level, REACH);
  const first = study.nearest?.plan;
  let start = 0;
  let close = Infinity;
  if (first) {
    all.forEach(({ plan }, i) => {
      const d = apartPlans(first, plan);
      if (d < close) [close, start] = [d, i];
    });
  }
  /** @type {Map<number, Uint8Array>} 1: at most one thing differs, 2: more */
  const near = new Map();
  const oneStep = (/** @type {number} */ cur, /** @type {number} */ j) => {
    let row = near.get(cur);
    if (!row) near.set(cur, (row = new Uint8Array(all.length)));
    row[j] ||= apartPlans(all[cur].plan, all[j].plan) <= 1 ? 1 : 2;
    return row[j] === 1;
  };
  /** @type {Map<number, number[]|null>} */
  const eyes = new Map();
  const results = [];
  for (let run = 0; run < RUNS; run++) {
    let cur = start;
    let count = 1;
    const tried = new Set([cur]);
    while (!all[cur].works && count < MOST) {
      let who = eyes.get(cur);
      // two lines that cross or two lights that giggle are seen before any lantern
      if (who === undefined) eyes.set(cur, (who = all[cur].who ?? seen(level, study, routes, all[cur].plan, warm)));
      let next = -1;
      for (let d = 0; d < DRAWS; d++) {
        const j = Math.floor(R() * all.length);
        if (tried.has(j)) continue;
        // one thing at a time, and about the light that was seen; later anything
        if (d < 1100 && !oneStep(cur, j)) continue;
        if (who && d < 800 && !who.some((i) => stopsKey(all[cur].plan, i) !== stopsKey(all[j].plan, i))) continue;
        if (all[j].cause === 'asleep' || all[j].cause === 'closed') continue;
        next = j;
        break;
      }
      if (next < 0) break;
      cur = next;
      tried.add(cur);
      count += 1;
    }
    // after a bump the line is drawn again: one more flight
    results.push(all[cur].works ? count + (all[cur].again ? 1 : 0) : MOST);
  }
  results.sort((a, b) => a - b);
  const mean = results.reduce((a, b) => a + b, 0) / RUNS;
  const spread = results.reduce((a, b) => a + (b - mean) ** 2, 0) / (RUNS - 1);
  return { tries: mean, unlucky: results[Math.floor(RUNS * 0.9)], noise: 2 * Math.sqrt(spread / RUNS) };
}
