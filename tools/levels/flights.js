/** What the rules say about a level's lines: rules 1 and 2, and Pip's own try in a lesson. */
import { STRICT, fly } from '../../src/core/flight.js';
import { explain } from '../../src/core/miss.js';
import { length } from '../../src/core/path.js';
import { DRAWN_WAIT, TOGETHER_WAIT, WAIT, waits } from './calm.js';
import { DEMO_MISS } from './ideas.js';
import { demoLines, planLines, shakyLines } from './lines.js';
import { rng } from './random.js';

/** @typedef {import('../../src/contracts.js').Level} Level */

export const DRAWINGS = 12;
export const DRAWINGS_WON = 11;

const n1 = (/** @type {number} */ x) => Math.round(x * 10) / 10;

/** Rule 1: the plan holds strictly, within the light, without squiggles. */
export function strictFaults(/** @type {Level} */ level) {
  const lines = planLines(level);
  const flight = fly(level, lines, STRICT);
  const faults = [];
  if (!flight.ok) faults.push(`the plan fails when checked strictly (${flight.why})`);
  const long = Math.max(0, ...lines.map((path) => (path ? length(path) : 0)));
  if (level.light && long > level.light) faults.push(`the plan needs ${n1(long)} of light, there is ${level.light}`);
  if (!flight.ok) return { faults, wait: null };
  const wait = waits(level, flight);
  const together = level.lesson?.idea === 'together';
  const needed = Math.max(...wait.needed);
  const drawn = Math.max(...wait.drawn);
  if (needed > (together ? TOGETHER_WAIT : WAIT) + 1e-6) faults.push(`somebody has to wait ${n1(needed)} steps, at most ${together ? TOGETHER_WAIT : WAIT}`);
  if (drawn > (together ? TOGETHER_WAIT : DRAWN_WAIT) + 1e-6) faults.push(`a line of the plan is ${n1(drawn)} longer than it has to be`);
  return { faults, wait };
}

/** How many of twelve drawings with a shaky finger win, in the rules as played. */
export function shaky(/** @type {Level} */ level) {
  const R = rng(level.id * 101 + 77);
  let won = 0;
  for (let i = 0; i < DRAWINGS; i++) if (fly(level, shakyLines(level, R)).ok) won += 1;
  return won;
}

/** Pip's own try has to fail, with the miss it is meant to show. @returns {string[]} */
export function demoFaults(/** @type {Level} */ level) {
  if (!level.lesson?.demo) return [];
  const flight = fly(level, demoLines(level));
  const miss = explain(level, flight);
  if (!miss) return ['Pip\'s own try wins'];
  const wanted = DEMO_MISS[/** @type {keyof typeof DEMO_MISS} */ (level.lesson.idea)];
  if (wanted && miss.why !== wanted) return [`Pip's own try misses with "${miss.why}", it has to show "${wanted}"`];
  if (level.lesson.idea === 'glow' && !miss.other?.spent) return ['in Pip\'s own try the light does not run out'];
  return [];
}
