/** What the solver says about a level: rules 3, 4 and 5, and the card that rule 6 compares. */
import { WARM, fly } from '../../src/core/flight.js';
import { isDrawn } from '../../src/core/session/grab.js';
import { study } from '../../src/core/solver.js';
import { partOf } from '../../src/shared/campaign.js';
import { stopsOf } from './calm.js';
import { apartPlans, tries } from './child.js';
import { atWork, blocked, fenced } from './fenced.js';
import { ideasOf } from './ideas.js';
import { demoLines, directLines, planLines } from './lines.js';
import { THINKS, dotsOf, rangeOf, roleOf } from './roles.js';

/** @typedef {import('../../src/contracts.js').Level} Level */
/** @typedef {NonNullable<ReturnType<typeof study>>} Study */

/** A plan is tempting when at most two things differ from the first idea. */
const TEMPTING = 2;
/** The window in which the study asked whether the first idea works without any waiting. */
const CARD_WARM = 1.5;

/**
 * The solver tells apart at which of its two visits to a lantern the old firefly counts. A child
 * cannot choose that, so those plans are one plan: it works when one of them does.
 * @param {Study} known
 * @returns {Study} the same study, over the plans a child can tell apart
 */
function childPlans(known) {
  /** @type {Map<string, Study['all'][number]>} */
  const seen = new Map();
  for (const p of known.all) {
    const key = JSON.stringify([p.plan.share.map((x) => [x.lamp, x.color, x.fly]), p.plan.stops, p.plan.avoid]);
    const had = seen.get(key);
    if (!had || (p.works && !had.works)) seen.set(key, p);
  }
  const all = [...seen.values()];
  const good = all.filter((p) => p.works).sort((a, b) => a.changes - b.changes || a.end - b.end);
  return { ...known, all, good, total: all.length, get needed() { return known.needed; } };
}

/** The level's solver study as played, and what the simulated child does with it. */
export function think(/** @type {Level} */ level) {
  const warm = level.warm ?? WARM;
  const studied = study(level, { warm });
  if (!studied) return null;
  const known = fenced(level, childPlans(studied), warm);
  const sim = tries(level, known, warm, level.id + 91);
  const first = known.nearest?.plan;
  const tempting = known.all.map((p, i) => ({ ...p, i })).filter((p) => !first || apartPlans(first, p.plan) <= TEMPTING);
  return { level, warm, known, ...sim, tempting, blocked: !!first && blocked(level, known.geo, first) };
}
/** @typedef {NonNullable<ReturnType<typeof think>>} Thought */

const planKey = (/** @type {import('../../src/core/solver/plans.js').Plan} */ plan) => JSON.stringify([plan.share, plan.stops]);

/** Whether some tempting plan works on the board without the idea, and fails with it. */
function bites(/** @type {Thought} */ thought, /** @type {Level} */ without, among = thought.tempting) {
  const studied = study(without, { warm: thought.warm });
  if (!studied) return false;
  const other = fenced(without, studied, thought.warm);
  const free = new Set(other.all.filter((p) => p.works).map((p) => planKey(p.plan)));
  const straight = new Set(other.all.filter((p) => other.time(p.plan, { taut: true }).works).map((p) => planKey(p.plan)));
  return among.some((p) => {
    const key = planKey(p.plan);
    return (!p.works && free.has(key)) || (straight.has(key) && !thought.known.time(p.plan, { taut: true }).works);
  });
}

/** Whether the lines of a tempting plan, drawn without a detour, fail on this board and not on that one. */
function flownBites(/** @type {Thought} */ { level, known, tempting }, /** @type {Level} */ without) {
  return tempting.some((p) => {
    const lines = directLines(level, known.geo, { ...p.plan, avoid: -1 });
    return !fly(level, lines).ok && fly(without, lines).ok;
  });
}

/** Whether a tempting plan wakes the hedgehog: flown, or in the solver when the light is not counted. */
function wakes(/** @type {Thought} */ thought) {
  const { level, known, warm, tempting } = thought;
  if (tempting.some((p) => fly(level, directLines(level, known.geo, { ...p.plan, avoid: -1 })).why === 'wake')) return true;
  const open = level.light ? study({ ...level, light: undefined }, { warm }) : null;
  const first = known.nearest?.plan;
  return !!open?.all.some((p) => p.cause === 'hedgehog' && (!first || apartPlans(first, p.plan) <= TEMPTING));
}

/** Rule 4: the idea is part of every plan that works, or it makes a tempting plan fail. */
export function ideaFaults4(/** @type {Thought} */ thought) {
  const { level, known } = thought;
  // Pip's own try is a tempting plan: when the lesson's idea makes it fail, the idea is at work
  const shown = level.lesson?.demo && !fly(level, demoLines(level)).ok ? level.lesson.idea : null;
  const faults = [];
  // a limit is there when it makes a wrong plan fail: any wrong plan (section 2)
  if (level.light && shown !== 'glow' && !bites(thought, { ...level, light: undefined }, known.all)) faults.push('the limited light stops no wrong plan');
  if (level.sleepers?.length && shown !== 'hedgehog' && known.good.some((p) => p.plan.avoid < 0) && !wakes(thought)) {
    faults.push('the hedgehog stops no tempting plan');
  }
  if (level.lamps.some((lamp) => lamp.n) && shown !== 'turn'
    && !bites(thought, { ...level, lamps: level.lamps.map((lamp) => ({ ...lamp, n: undefined })) })) faults.push('the turns of the lanterns stop no tempting plan');
  if (level.flowers?.length && shown !== 'flower' && known.good.some((p) => p.plan.stops.every((stops) => stops.every((s) => s.type !== 'flower')))
    && !flownBites(thought, { ...level, flowers: undefined })) faults.push('the flower is not needed and stops no tempting plan');
  if (level.apart && shown !== 'apart' && !atWork(thought.tempting)) faults.push('the fences stop no tempting plan');
  if (level.ticklish && shown !== 'ticklish' && !atWork(thought.tempting)) faults.push('the tickling stops no tempting plan');
  return faults;
}

/** Rule 3. */
export function neededFaults(/** @type {Thought} */ { known }) {
  if (!known.good.length) return ['the solver finds no plan that works'];
  return known.needed.flatMap((needed, i) => (needed ? [] : [`light ${i} is not needed: a plan works without it`]));
}

/** Rule 5, with the exceptions for teaching. */
export function roleFaults(/** @type {Thought} */ thought) {
  const { level, known, tries: mean, noise } = thought;
  const part = partOf(level.id);
  const faults = [];
  // part 1 has no ranges; in two of its levels the straight lines to the nearest lantern fail
  if (part === 1) {
    if ([7, 9].includes(level.id) && known.nearest?.straight) faults.push('nearest lantern first works, it has to fail here');
    return faults;
  }
  const { lights, lamps, tries: range } = rangeOf(level.role, part);
  // after Pip has shown the mistake, the first level with something new may take a second flight
  const most = level.lesson?.demo ? Math.max(range[1], 2.2) : range[1];
  if (level.role !== roleOf(level.id)) faults.push(`this place is "${roleOf(level.id)}" in the rhythm, not "${level.role}"`);
  if (level.flies.length < lights[0] || level.flies.length > lights[1]) faults.push(`${level.flies.length} light(s), "${level.role}" has ${lights.join(' to ')}`);
  if (level.lamps.length < lamps[0] || level.lamps.length > lamps[1]) faults.push(`${level.lamps.length} lantern(s), "${level.role}" has ${lamps.join(' to ')}`);
  // the tries are a measurement with chance in it: refused only when chance does not explain it
  if (mean + noise < range[0] - 1e-6 || mean - noise > most + 1e-6) {
    faults.push(`${mean.toFixed(2)} tries, "${level.role}" in part ${part} has ${range[0].toFixed(1)} to ${most.toFixed(1)}`);
  }
  if (part >= 3 && THINKS.includes(level.role) && !level.flies.some((f) => f.mirrors !== undefined) && known.nearest?.works) {
    faults.push('nearest lantern first works, it has to fail here');
  }
  return faults;
}

/** What is worth a look and refuses nothing. @returns {string[]} */
export function notes(/** @type {Thought} */ { level, tries: mean, noise }) {
  return partOf(level.id) === 1 || [mean - noise, mean, mean + noise].some((t) => dotsOf(t) === level.dots) ? []
    : [`${level.dots} dot(s), but ${mean.toFixed(2)} tries give ${dotsOf(mean)}`];
}

/** Whether the board is the same seen in a mirror. */
function symmetric(/** @type {Level} */ level) {
  const has = (list, x, z) => list.some((q) => Math.hypot(q[0] - x, q[1] - z) < 0.05);
  const mirrored = (list) => list.every(([x, z]) => has(list, -x, z));
  const rocks = level.rocks.flatMap((r) => (r.length === 5 ? [[r[0], r[1]], [r[2], r[3]]] : [[r[0], r[1]]]));
  return mirrored(level.flies.map((f) => f.at)) && mirrored(level.lamps.map((l) => l.at)) && mirrored(/** @type {[number, number][]} */ (rocks));
}

const bucket = (/** @type {number} */ share) => (share > 0.5 ? 'a' : share > 0.25 ? 'b' : share > 0.12 ? 'c' : share > 0.05 ? 'd' : 'e');

/** Why tempting plans fail: every cause that is behind at least 15% of them. */
export function causes(/** @type {Thought} */ { tempting }) {
  /** @type {Record<string, number>} */
  const count = {};
  for (const p of tempting) if (p.cause && p.cause !== 'asleep' && p.cause !== 'closed') count[p.cause] = (count[p.cause] ?? 0) + 1;
  const total = Object.values(count).reduce((a, b) => a + b, 0);
  return Object.entries(count).filter(([, n]) => n / total >= 0.15).map(([cause]) => cause).sort();
}

/** Ten things a child could notice. */
export function cardOf(/** @type {Thought} */ thought) {
  const { level, known } = thought;
  const flight = fly(level, planLines(level));
  // a lantern, the place where the reflection is at one, a flower: the stops of a line
  const visits = level.flies.map((light, i) => (isDrawn(level, i) ? stopsOf(level, flight, i).filter((s) => s.type !== 'bed').length
    : light.route ? flight.lamps.filter((lamp) => lamp.best?.pair.some((a) => a.fly === i)).length : 0)).sort().join('');
  const first = known.nearest?.plan;
  const straight = !!first && !thought.blocked && known.time(first, { warm: CARD_WARM, taut: true }).works;
  const bushes = level.rocks.filter((r) => r.length === 3 || (r[0] === r[2] && r[1] === r[3])).length;
  const side = ([x, z]) => (z >= 2.8 ? 'B' : z <= -2.8 ? 'T' : x < 0 ? 'L' : 'R');
  const from = [...new Set(level.flies.map((f) => side(f.at)))].sort().join('');
  const last = Math.max(0, ...flight.lamps.map((lamp) => lamp.best?.s ?? 0));
  return [
    String(level.flies.length),
    String(level.lamps.length),
    ideasOf(level).join('+') || '-',
    visits,
    `${bushes}/${level.rocks.length - bushes}`,
    from,
    straight ? 's' : String(known.good[0]?.changes ?? '-'),
    bucket(known.good.length / Math.max(1, known.all.filter((p) => p.cause !== 'asleep' && p.cause !== 'closed').length)),
    causes(thought).join() || '-',
    symmetric(level) ? 'sym' : last > 9 ? 'long' : 'short',
  ];
}
