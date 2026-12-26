/** From a board to a level: a calm plan for it, its limit of light and its dots. */
import { STRICT, fly } from '../../src/core/flight.js';
import { length } from '../../src/core/path.js';
import { study } from '../../src/core/solver.js';
import { isDrawn } from '../../src/core/session/grab.js';
import { WAIT } from './calm.js';
import { round } from './boards.js';
import { blocked } from './fenced.js';
import { fenceFaults } from './flights.js';
import { planLines, planPoints } from './lines.js';

/** @typedef {import('../../src/contracts.js').Level} Level */

/** How many bent versions of a plan are tried before the board is given up. */
const BENDS = 500;
/** With fences or ticklish lights a bend seldom saves a board, and most boards are lost. */
const FEW_BENDS = 150;

const flies = (/** @type {Level} */ level) => fly(level, planLines(level), STRICT).ok && !fenceFaults(level).length;

/**
 * The shortest ways need a window of more than one step to meet. A small bend or two in a line
 * makes a light wait (from docs/reference/level-study/drafts.mjs).
 * @returns {[number, number][][] | null}
 */
function bent(/** @type {Level} */ level, /** @type {[number, number][][]} */ plan, /** @type {() => number} */ R) {
  if (flies({ ...level, plan })) return plan;
  const most = level.apart || level.ticklish ? FEW_BENDS : BENDS;
  for (let t = 0; t < most; t++) {
    const next = plan.map((points) => points.slice());
    for (let k = 0; k <= Math.floor((t / most) * 3); k++) {
      const i = Math.floor(R() * plan.length);
      if (!next[i].length) continue;
      const j = Math.floor(R() * next[i].length);
      const a = j ? next[i][j - 1] : level.flies[i].at;
      const b = next[i][j];
      const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (long < 1) continue;
      const side = (0.4 + R() * 1.1) * (R() < 0.5 ? -1 : 1);
      const part = 0.3 + R() * 0.4;
      next[i].splice(j, 0, [
        round(a[0] + (b[0] - a[0]) * part - ((b[1] - a[1]) / long) * side),
        round(a[1] + (b[1] - a[1]) * part + ((b[0] - a[0]) / long) * side),
      ]);
    }
    if (flies({ ...level, plan: next })) return next;
  }
  return null;
}

/**
 * The shortest of the calm plans, drawn so that it holds strictly. With `limited` the level also
 * gets a limit of light: a quarter more than the longest line.
 * @returns {Level | null}
 */
export function withPlan(/** @type {Level} */ level, /** @type {boolean} */ limited, /** @type {() => number} */ R) {
  const known = study(level);
  if (!known) return null;
  const total = (p) => p.len.reduce((a, b) => a + b, 0);
  const calm = known.good
    .filter((p) => p.len.every((len, i) => !isDrawn(level, i) || len - p.direct[i] <= WAIT))
    // a plan whose lines cross cannot be the plan of a fence level
    .filter((p) => !level.apart || !blocked(level, known.geo, p.plan))
    .sort((a, b) => total(a) - total(b));
  for (const best of calm.slice(0, 3)) {
    const points = planPoints(level, known.geo, best.plan).map((list) => list.map(([x, z]) => /** @type {[number, number]} */ ([round(x), round(z)])));
    const plan = bent(level, points, R);
    if (!plan) continue;
    const done = { ...level, plan };
    if (!limited) return done;
    const longest = Math.max(...planLines(done).map((path) => (path ? length(path) : 0)));
    return { ...done, light: Math.ceil(Math.max(longest * 1.25, longest + 1.5) * 2) / 2 };
  }
  return null;
}
