/**
 * `find`: boards for one place, unlike the levels that are there. Boards are numbered and looked at
 * in order, so the same seed gives the same answer; a limit of time can only cut the list short.
 */
import { partOf } from '../../src/shared/campaign.js';
import { pictureGap, samePoints, tooAlike } from './alike.js';
import { analyseAll } from './check.js';
import { FIRST_PART, PLANNED } from './ideas.js';
import { everyPlace, loadDrafts } from './load.js';
import { WORKERS, createPool } from './pool.js';
import { rangeOf, roleOf } from './roles.js';

/** How many boards one thread takes at a time. */
const RUN = 40;

/** The ideas a place is planned for since its draft was made: fences or tickling. */
function plannedFor(/** @type {number} */ id, /** @type {string} */ role) {
  const idea = /** @type {(keyof typeof PLANNED)[]} */ (['apart', 'ticklish']).find((key) => PLANNED[key].includes(id));
  if (!idea) return null;
  return role === 'mix' ? [idea, 'three'] : [idea];
}

/**
 * What the place asks: its role from the rhythm, its ideas from the plan or else its draft, unless
 * others are named.
 * @param {number} id @param {{ ideas?: string[], lights?: number, lamps?: number, seed?: number }} options
 */
export function askFor(id, { ideas, lights, lamps, seed = 1 } = {}) {
  const { levels, notes } = loadDrafts();
  const draft = levels.find((level) => level.id === id);
  if (!draft) throw new Error(`there is no place ${id}`);
  const role = roleOf(id);
  const all = ideas ?? plannedFor(id, role) ?? notes.get(id)?.ideas ?? [];
  const part = partOf(id);
  const range = rangeOf(role, part);
  const chosen = all.filter((idea) => idea !== 'glow');
  return {
    id, role, seed, ideas: chosen,
    // limited light: asked for by name, else in two of five boards from part 2 on
    // never together with fences: there is no room to go around
    glow: all.includes('glow') ? 1 : part < FIRST_PART.glow || ideas || all.includes('apart') ? 0 : part === FIRST_PART.glow ? 0.7 : 0.4,
    lights: lights ?? Math.max(range.lights[0], Math.min(range.lights[1], draft.flies.length)),
    lamps: lamps ?? Math.max(range.lamps[0], Math.min(range.lamps[1], draft.lamps.length)),
  };
}

/**
 * @param {ReturnType<typeof askFor>} ask
 * @param {{ count: number, boards: number, seconds: number }} limits
 */
export async function find(ask, { count, boards, seconds }) {
  const started = Date.now();
  const places = await everyPlace();
  places.delete(ask.id);
  const others = (await analyseAll([...places.values()])).flatMap((r) => (r.seen ? [r.seen] : []));
  const range = rangeOf(ask.role, partOf(ask.id));
  const middle = (range.tries[0] + range.tries[1]) / 2;

  const pool = createPool();
  /** @type {any[]} */
  const good = [];
  let looked = 0;
  let stopped = 'boards';
  try {
    while (looked < boards) {
      // one round: every thread a run of boards, taken in order
      const froms = Array.from({ length: WORKERS }, (_, i) => looked + i * RUN);
      const runs = await Promise.all(froms.map((from) => pool.run({ job: 'search', ask, from, to: from + RUN })));
      looked += WORKERS * RUN;
      for (const found of runs.flat()) {
        // like neither a level elsewhere nor an earlier find
        if (others.some((other) => tooAlike(found.seen, other))) continue;
        if (good.some((other) => pictureGap(found.seen, other.seen) < 1)) continue;
        good.push(found);
      }
      if (good.length >= count) {
        stopped = 'count';
        break;
      }
      if (Date.now() - started > seconds * 1000) {
        stopped = 'time';
        break;
      }
    }
  } finally {
    await pool.close();
  }
  const near = others.filter((other) => Math.abs(other.id - ask.id) <= 8);
  const scored = good.map((c) => ({
    ...c,
    same: Math.max(0, ...near.map((o) => samePoints(c.seen.card, o.card))),
    gap: Math.min(...others.map((o) => pictureGap(c.seen, o))),
  }));
  // the least like its neighbours first, then the tries closest to the middle of the role
  scored.sort((a, b) => a.same - b.same || Math.abs(a.tries - middle) - Math.abs(b.tries - middle) || a.index - b.index);
  return { candidates: scored.slice(0, count), looked, stopped, seconds: (Date.now() - started) / 1000 };
}
