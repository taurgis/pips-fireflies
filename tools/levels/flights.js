/** What the rules say about a level's lines: rules 1 and 2, and Pip's own try in a lesson. */
import { OPEN, crossing } from '../../src/core/apart.js';
import { STRICT, fly } from '../../src/core/flight.js';
import { explain } from '../../src/core/miss.js';
import { dist, length } from '../../src/core/path.js';
import { DRAWN_WAIT, TOGETHER_WAIT, WAIT, waits } from './calm.js';
import { DEMO_MISS } from './ideas.js';
import { demoLines, gameLines, planLines, shakyLines } from './lines.js';
import { rng } from './random.js';

/** @typedef {import('../../src/contracts.js').Level} Level */

export const DRAWINGS = 12;
export const DRAWINGS_WON = 11;
/** The lines of a plan keep this far from each other where they may not meet. */
const APART = 0.4;
/** A line of Pip's that ends this close to another has run into it. */
const AGAINST = 0.7;

const n1 = (/** @type {number} */ x) => Math.round(x * 10) / 10;

/** With fences: the lines of the plan neither cross nor crowd each other, away from the lanterns. */
export function fenceFaults(/** @type {Level} */ level, lines = planLines(level)) {
  if (!level.apart) return [];
  const crossed = crossing(level, lines);
  if (crossed) return [`lights ${crossed.flies.join(' and ')} cross in the plan`];
  const away = lines.map((line, i) => (level.flies[i].route ?? line ?? [])
    .filter((p) => level.lamps.every((lamp) => dist(lamp.at, p) >= OPEN)));
  for (let i = 0; i < away.length; i++) {
    for (let j = i + 1; j < away.length; j++) {
      if (away[i].some((p) => away[j].some((q) => dist(p, q) < APART))) {
        return [`the lines of lights ${i} and ${j} come closer than ${APART} away from a lantern`];
      }
    }
  }
  return [];
}

/** Rule 1: the plan holds strictly, within the light, without squiggles. */
export function strictFaults(/** @type {Level} */ level) {
  const lines = planLines(level);
  const flight = fly(level, lines, STRICT);
  const faults = [];
  if (!flight.ok) faults.push(`the plan fails when checked strictly (${flight.why})`);
  faults.push(...fenceFaults(level, lines));
  const long = Math.max(0, ...lines.map((path) => (path ? length(path) : 0)));
  if (level.light && long > level.light) faults.push(`the plan needs ${n1(long)} of light, there is ${level.light}`);
  if (!flight.ok) return { faults, wait: null };
  const wait = waits(level, flight);
  // the first level of fences or tickling shows a long way round, like the one that teaches "together"
  const together = ['together', 'apart', 'ticklish'].includes(level.lesson?.idea ?? '');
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
  const draw = level.apart ? gameLines : shakyLines;
  for (let i = 0; i < DRAWINGS; i++) if (fly(level, draw(level, R)).ok) won += 1;
  return won;
}

/** With fences: Pip's lines do not cross, and the one he mends ends against another. */
function againstFence(/** @type {Level} */ level, /** @type {ReturnType<typeof demoLines>} */ lines) {
  if (crossing(level, lines)) return ['two lines of Pip\'s own try cross'];
  const redo = level.lesson?.demo?.redo ?? 0;
  const tip = lines[redo]?.at(-1);
  const others = lines.map((line, i) => (i === redo ? null : level.flies[i].route ?? line));
  return tip && others.some((line) => line?.some((p) => dist(p, tip) < AGAINST)) ? [] : ['Pip\'s own try does not end against a fence'];
}

/** Pip's own try has to fail, with the miss it is meant to show. @returns {string[]} */
export function demoFaults(/** @type {Level} */ level) {
  if (!level.lesson?.demo) return [];
  const lines = demoLines(level);
  if (level.lesson.idea === 'apart') {
    const faults = againstFence(level, lines);
    if (faults.length) return faults;
  }
  const flight = fly(level, lines);
  const miss = explain(level, flight);
  if (!miss) return ['Pip\'s own try wins'];
  const wanted = DEMO_MISS[/** @type {keyof typeof DEMO_MISS} */ (level.lesson.idea)];
  if (wanted && miss.why !== wanted) return [`Pip's own try misses with "${miss.why}", it has to show "${wanted}"`];
  if (level.lesson.idea === 'glow' && !miss.other?.spent) return ['in Pip\'s own try the light does not run out'];
  return [];
}
