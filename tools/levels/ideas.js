/**
 * The ideas of a level, when each may first appear, and which do not go together
 * (docs/level-plan.md section 1). `glow` is the limited light.
 */

/** @typedef {import('../../src/contracts.js').Level} Level */

/** The part in which each idea is introduced. */
export const FIRST_PART = Object.freeze({
  glow: 2, twins: 3, hedgehog: 4, sleepyhead: 6, mirror: 8, three: 9, round: 11, turn: 13, flower: 15, apart: 16, ticklish: 18,
});

/**
 * Whether this is the first level of a part that brings something new, which Pip has to show. Fences
 * and ticklish lights take over places of old levels: a level there asks for it once it has them.
 * @param {number} id @param {Level} [level]
 */
export function needsLesson(id, level) {
  if (id % 10 !== 1) return false;
  const idea = /** @type {(keyof typeof FIRST_PART)[]} */ (Object.keys(FIRST_PART)).find((key) => FIRST_PART[key] === Math.ceil(id / 10));
  if (!idea) return false;
  return !level || !(idea === 'apart' || idea === 'ticklish') || !!level[idea];
}

/** Pairs that hardly ever give a fair level. */
const CLASH = [['twins', 'hedgehog'], ['twins', 'mirror'], ['twins', 'sleepyhead'], ['twins', 'turn'], ['hedgehog', 'mirror'],
  // a fence across the mirror would cross its friend's line
  ['apart', 'mirror'], ['apart', 'ticklish']];

const HAS = {
  twins: (/** @type {Level} */ level) => level.lamps.some((lamp) => new Set(lamp.needs).size < lamp.needs.length),
  three: (level) => level.lamps.some((lamp) => lamp.needs.length > 2),
  hedgehog: (level) => !!level.sleepers?.length,
  sleepyhead: (level) => level.flies.some((light) => light.asleep),
  mirror: (level) => level.flies.some((light) => light.mirrors !== undefined),
  round: (level) => level.flies.some((light) => light.route),
  turn: (level) => level.lamps.some((lamp) => lamp.n),
  flower: (level) => !!level.flowers?.length,
  apart: (level) => !!level.apart,
  ticklish: (level) => !!level.ticklish,
};

/** The ideas on the board, the limited light not counted. @param {Level} level @returns {string[]} */
export const ideasOf = (level) => Object.keys(HAS).filter((idea) => HAS[idea](level)).sort();

/** What is wrong with the ideas of a level in its part. @returns {string[]} */
export function ideaFaults(level, part) {
  const ideas = ideasOf(level);
  const faults = [];
  for (const idea of [...ideas, ...(level.light ? ['glow'] : [])]) {
    if (part < FIRST_PART[idea]) faults.push(`${idea} comes first in part ${FIRST_PART[idea]}`);
  }
  if (ideas.length > 2) faults.push(`more than two ideas (${ideas.join(', ')})`);
  for (const [a, b] of CLASH) if (ideas.includes(a) && ideas.includes(b)) faults.push(`${a} and ${b} do not go together`);
  // with little light there is no room to go around
  if (level.apart && level.light) faults.push('apart and glow do not go together');
  return faults;
}

/** The places the two later ideas are planned for (docs/crossing-and-bumping.md section 3). */
export const PLANNED = Object.freeze({
  apart: Object.freeze([151, 152, 153, 154, 156, 157, 159, 160, 163, 169, 183, 193]),
  ticklish: Object.freeze([171, 172, 173, 174, 176, 177, 179, 180, 186, 189, 196, 199]),
});

/**
 * The miss that Pip's own try has to give, for the ideas that fix it (docs/onboarding.md section 6).
 * Fences have no miss: there Pip's line has to end against one.
 */
export const DEMO_MISS = Object.freeze({
  together: 'late', glow: 'alone', hedgehog: 'wake', flower: 'alone', twins: 'alone',
  sleepyhead: 'abed', three: 'late', turn: 'order', ticklish: 'bump',
});
