/**
 * @file Clever moments (docs/design.md section 7): what a child really achieved in one visit to a
 * level. A visit lasts from opening a level until it is solved or another one opens.
 */

import { length, lineThrough } from './path.js';
import { fly } from './flight.js';
import { isDrawn } from './session/grab.js';

/** @typedef {import('../contracts.js').Level} Level */
/** @typedef {import('../contracts.js').Flight} Flight */
/** @typedef {import('../contracts.js').Earned} Earned */

/**
 * Every clever moment, the rarest first: of the moments of one visit, the first that is new to the
 * child is the one that counts. Only these names are saved. A thinking level has 2 or 3 dots.
 *
 * - `flash`: a level with 3 dots, right at the first flight without help
 * - `own`: a thinking level solved without help in another way than Pip would
 * - `short`: limited light, and every line used at most three quarters of it
 * - `crowd`: a thinking level with four lights
 * - `together`: every lantern got its lights at the very same moment
 * - `change`: after a miss, one line changed and it was right
 * - `first`: a thinking level right at the first flight without help
 * - `again`: solved after three misses
 */
export const FEATS = Object.freeze(['flash', 'own', 'short', 'crowd', 'together', 'change', 'first', 'again']);

/** Which lanterns each colour served, in order: two lights of one colour count as the same. */
function way(/** @type {Level} */ level, /** @type {Flight} */ flight) {
  return level.flies.map((light, i) => {
    const visits = flight.lamps.flatMap((lamp, k) => (lamp.best?.pair ?? []).filter((a) => a.fly === i).map((a) => ({ k, s: a.s })));
    return `${light.color}:${visits.sort((a, b) => a.s - b.s).map((v) => v.k).join()}`;
  }).sort().join(' ');
}

/** How far apart the lights of a lantern came there. Circles are a way to wait, not the same moment. */
const spread = (/** @type {import('../contracts.js').Arrival[]} */ pair) => Math.max(...pair.map((a) => a.s)) - Math.min(...pair.map((a) => a.s));

/** The lines a child drew for this flight. */
const drawnLines = (/** @type {Level} */ level, /** @type {Flight} */ flight) => flight.tracks.filter((_, i) => isDrawn(level, i)).map((t) => t.path);

const sameLine = (/** @type {Flight['tracks'][number]['path']} */ a, /** @type {Flight['tracks'][number]['path']} */ b) =>
  a.length === b.length && a.every((p, i) => p[0] === b[i][0] && p[1] === b[i][1]);

/** @param {Level} level @param {import('../contracts.js').Seen | null} [from] what an earlier visit saw */
export function createVisit(level, from = null) {
  let launches = from?.launches ?? 0;
  let misses = from?.misses ?? 0;
  let step = from?.step ?? 0;
  /** @type {Flight | null} */
  let won = null;
  /** @type {Flight['tracks'][number]['path'][] | null} the lines of the last miss */
  let before = from?.before ?? null;
  let oneChange = from?.oneChange ?? false;

  return {
    /** What a level that is left half way has to remember. @returns {import('../contracts.js').Seen} */
    state: () => ({ launches, misses, step, oneChange, before }),

    /** Every time the lights set off. @param {Flight} flight */
    launched(flight) {
      if (won) return;
      launches += 1;
      const lines = drawnLines(level, flight);
      if (flight.ok) {
        won = flight;
        const old = before;
        oneChange = !!old && lines.filter((line, i) => !sameLine(line, old[i])).length === 1;
      } else {
        misses += 1;
        before = lines;
      }
    },

    /** Pip helped: 1 showed a lantern, 2 a line, 3 the whole plan. @param {number} given */
    helped(given) {
      step = Math.max(step, given);
    },

    /** @returns {string[]} the moments of this visit, in the order of `FEATS`; none before it is solved */
    moments() {
      const flight = won;
      if (!flight) return [];
      const alone = step === 0;
      const noLine = step < 2;
      const thought = level.dots >= 2;
      const light = level.light;
      const own = () => {
        const plan = level.flies.map((f, i) => (isDrawn(level, i) && level.plan[i]?.length ? lineThrough(level, f.at, level.plan[i]) : null));
        return way(level, flight) !== way(level, fly(level, plan));
      };
      /** @type {Record<string, boolean>} */
      const met = {
        flash: alone && launches === 1 && level.dots === 3,
        own: thought && alone && own(),
        short: thought && noLine && !!light && drawnLines(level, flight).every((path) => length(path) <= light * 0.75),
        crowd: thought && noLine && level.flies.length >= 4,
        together: thought && noLine && flight.lamps.every((lamp) => !!lamp.best && spread(lamp.best.pair) <= 0.2),
        change: thought && noLine && oneChange,
        first: thought && alone && launches === 1,
        again: misses >= 3 && step < 3,
      };
      return FEATS.filter((name) => met[name]);
    },
  };
}

/**
 * The one thing a solved level brings. A lit part of the night goes first, and the moments of that
 * visit wait for their next chance; a moment counts the first time only.
 * @param {{ part: number|null, moments: string[], feats: string[] }} visit `part`: the part that
 *   this level completed; `feats`: what the save holds already
 * @returns {Earned | null}
 */
export function earn({ part, moments, feats }) {
  if (part != null) return { part };
  const feat = moments.find((name) => !feats.includes(name));
  return feat ? { feat } : null;
}
