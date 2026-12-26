/** A run of numbered boards for one place: which of them pass every rule on their own. */
import { analyse } from './analyse.js';
import { board } from './boards.js';
import { blocked } from './fenced.js';
import { withPlan } from './candidate.js';
import { ideaFaults } from './ideas.js';
import { rng } from './random.js';
import { study } from '../../src/core/solver.js';
import { dotsOf, rangeOf } from './roles.js';
import { partOf } from '../../src/shared/campaign.js';

/** What the search asks for. `ideas` without `glow`; `glow`: how often a board gets limited light.
 *  @typedef {{ id: number, role: import('../../src/contracts.js').Role, ideas: string[], glow: number,
 *    lights: number, lamps: number, seed: number }} Ask */

/** A count from the role's range: mostly the one asked for. */
function count(/** @type {number} */ asked, /** @type {number[]} */ [low, high], /** @type {() => number} */ R) {
  if (R() < 0.7) return Math.min(high, Math.max(low, asked));
  return low + Math.floor(R() * (high - low + 1));
}

/** Whether the first idea, drawn straight, meets a fence or ends in giggles. A feast may do without. */
function firstMeets(/** @type {import('../../src/contracts.js').Level} */ level) {
  const known = study(level);
  return !!known?.nearest && blocked(level, known.geo, known.nearest.plan);
}

/** Board number `index` of this search: the same number gives the same board. */
function tryBoard(/** @type {Ask} */ ask, /** @type {number} */ index) {
  const R = rng((ask.seed * 1000003 + ask.id) * 65599 + index);
  const { lights, lamps } = rangeOf(ask.role, partOf(ask.id));
  const want = {
    id: ask.id, role: ask.role, ideas: ask.ideas,
    lights: count(ask.lights, lights, R), lamps: count(ask.lamps, lamps, R),
    symmetric: ask.role === 'feast' ? 0.8 : 0.35,
  };
  const bare = board(want, R);
  if (!bare || ideaFaults(bare, partOf(ask.id)).length) return null;
  if ((bare.apart || bare.ticklish) && ask.role !== 'feast' && !firstMeets(bare)) return null;
  const level = withPlan(bare, R() < ask.glow, R);
  if (!level) return null;
  // what is found lies inside its role, without counting on chance
  const [low, high] = rangeOf(ask.role, partOf(ask.id)).tries;
  const result = analyse(level, { quick: true });
  if (result.failures.length || !result.seen || result.facts.tries < low - 1e-6 || result.facts.tries > high + 1e-6) return null;
  // the dots follow from the tries
  level.dots = /** @type {1|2|3} */ (dotsOf(result.facts.tries));
  return { index, level, seen: result.seen, tries: result.facts.tries, unlucky: result.facts.unlucky };
}

/** The boards from `from` up to `to` that pass. */
export function searchBoards(/** @type {{ ask: Ask, from: number, to: number }} */ { ask, from, to }) {
  const found = [];
  for (let index = from; index < to; index++) {
    const good = tryBoard(ask, index);
    if (good) found.push(good);
  }
  return found;
}
