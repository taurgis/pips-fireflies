/**
 * @file Which words Pip uses: at the start and the end of a level, after a miss
 * and with a step of help. The coach (`coach.js`) decides when.
 */

import { detourOf } from './coach-lines.js';
import { IDEAS, lineOf } from './ideas/index.js';
import { sleepyhead } from './ideas/sleepyhead.js';
import { redoColor } from './ideas/shared.js';

/** @typedef {import('../../contracts.js').Level} Level */
/** @typedef {import('../../contracts.js').Miss} Miss */
/** @typedef {import('../../contracts.js').Help} Help */
/** @typedef {import('./line.js').PlayLine} PlayLine */

const COLORS = Object.freeze({ yellow: 'yellow', blue: 'blue', red: 'red', green: 'green' });

/** A light that stays at a lantern for so many steps flies circles there. */
const CIRCLED = 0.6;

/** A line of a level's lesson: it may name any light, and `{redo}` is the one to mend. */
const lessonLine = (/** @type {Level} */ level, /** @type {string} */ key) => ({ key, colors: { ...COLORS, redo: redoColor(level) } });

const pieces = (/** @type {Level} */ level) => IDEAS.filter((idea) => idea.uses(level));

/**
 * What the save counts help for (`help` in the save): the level's lesson, else the newest piece on
 * its board, else the order.
 */
export function ideaOf(/** @type {Level} */ level) {
  if (level.lesson?.idea) return level.lesson.idea;
  const mine = pieces(level);
  return mine.length ? mine[mine.length - 1].name : 'order';
}

/** @returns {PlayLine|null} `say`, `ask` or `win` of a level: its own, else its new piece's. */
export function lessonWords(/** @type {Level} */ level, /** @type {'say'|'ask'|'win'} */ moment) {
  const own = level.lesson?.[moment];
  if (own) return lessonLine(level, own);
  const idea = IDEAS.find((candidate) => candidate.name === level.lesson?.idea);
  const line = idea?.[moment]?.(level);
  return line ? lineOf(idea, line) : null;
}

/** The first answer of the pieces on this board, or null. */
function fromPieces(/** @type {Level} */ level, ask) {
  for (const idea of pieces(level)) {
    const line = ask(idea);
    if (line) return lineOf(idea, line);
  }
  return null;
}

/**
 * The words after a miss. The picture has been shown; this names it.
 * @param {Level} level @param {Miss} miss @param {readonly (import('../../contracts.js').Path|null)[]} paths
 * @returns {PlayLine}
 */
export function missWords(level, miss, paths) {
  const special = fromPieces(level, (idea) => idea.miss?.(miss, level));
  if (special) return special;
  // It flew circles to wait, only not long enough.
  if (miss.why === 'late' && miss.first.until - miss.first.s > CIRCLED) return { key: 'coach.miss.round', colors: { first: miss.first.color } };
  // Where the order is the answer, a long way round says more than who came too early.
  const far = ideaOf(level) === 'order' ? detourOf(level, paths) : null;
  if (far !== null) return { key: 'coach.miss.detour', colors: { far: level.flies[far].color } };
  if (miss.why === 'abed') return { key: 'coach.miss.abed' };
  if (miss.why === 'order') return { key: 'coach.miss.order' };
  if (miss.why === 'alone') {
    const key = level.lamps[miss.lamp].needs.length > 2 ? 'coach.miss.three' : 'coach.miss.two';
    return { key, colors: { other: miss.other.color } };
  }
  return { key: 'coach.miss.late', colors: { first: miss.first.color, other: miss.other.color } };
}

/**
 * The words with a step of help. The game may give only the number of the step.
 * @param {Level} level @param {Help|number} help @param {Miss|null} miss the last one here
 * @returns {PlayLine}
 */
export function helpWords(level, help, miss) {
  const step = typeof help === 'number' ? help : help.step;
  if (step === 3) return { key: 'coach.help.all' };
  if (typeof help !== 'number') {
    // A forgotten bed is what the board points at: its words go before those about a lantern.
    const abed = help.step === 1 && help.bed !== undefined ? sleepyhead.help(help, level, miss) : null;
    const special = abed ? lineOf(sleepyhead, abed) : fromPieces(level, (idea) => idea.help?.(help, level, miss));
    if (special) return special;
    if (help.step === 2) return { key: 'coach.help.line', colors: { one: level.flies[help.fly].color } };
  }
  if (step === 2) return { key: 'coach.help.lineAny' };
  const idea = ideaOf(level);
  if (idea === 'together' && miss?.why === 'late') return { key: 'coach.help.longer', colors: { first: miss.first.color } };
  return { key: idea === 'order' ? 'coach.help.first' : 'coach.help.here' };
}
