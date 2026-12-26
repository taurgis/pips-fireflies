/** One level against every rule that needs no other level. Rule 6 is in alike.js. */
import { partOf } from '../../src/shared/campaign.js';
import { seenOf } from './alike.js';
import { fitFaults, formFaults } from './fits.js';
import { DRAWINGS, DRAWINGS_WON, demoFaults, shaky, strictFaults } from './flights.js';
import { ideaFaults, ideasOf, needsLesson } from './ideas.js';
import { cardOf, causes, ideaFaults4, neededFaults, notes, roleFaults, think } from './thinking.js';

/** @typedef {import('../../src/contracts.js').Level} Level */
/** @typedef {{ rule: string, text: string }} Failure */

/** The rules by name; the numbers are those of docs/level-plan.md section 3. */
export const RULES = Object.freeze({
  form: 'the data', part: 'ideas of the part', strict: '1 holds strictly', finger: '2 a shaky finger',
  needed: '3 every light', idea: '4 its idea', role: '5 its role', alike: '6 not too alike', fits: '7 it fits', lesson: 'Pip\'s own try',
});

/**
 * @param {Level} level
 * @param {{ lesson?: boolean, quick?: boolean }} [options] `lesson`: ask for Pip's own try in the
 *   first level of a part with something new (drafts have none yet). `quick`: stop at the first
 *   rule that fails, for searching.
 */
export function analyse(level, { lesson = false, quick = false } = {}) {
  /** @type {Failure[]} */
  const failures = [];
  const add = (/** @type {string} */ rule, /** @type {string[]} */ texts) => failures.push(...texts.map((text) => ({ rule, text })));
  /** @type {Record<string, any>} */
  const facts = {};
  /** @type {string[]} */
  const noted = [];
  const result = () => ({ id: level.id, failures, notes: noted, facts, seen: facts.card ? seenOf(level, facts.card) : null });
  const stop = () => quick && failures.length > 0;

  add('form', formFaults(level));
  if (failures.length) return result();
  const part = partOf(level.id);
  add('fits', fitFaults(level));
  add('part', ideaFaults(level, part));
  if (stop()) return result();

  const strict = strictFaults(level);
  add('strict', strict.faults);
  facts.wait = strict.wait;
  add('lesson', demoFaults(level));
  if (lesson && needsLesson(level.id, level) && !level.lesson?.demo) {
    add('lesson', ['the first level with something new needs a lesson with a demo (docs/onboarding.md section 6)']);
  }
  if (stop()) return result();

  const thought = think(level);
  if (!thought) {
    add('needed', ['too many plans to look at']);
    return result();
  }
  const { known } = thought;
  Object.assign(facts, {
    tries: thought.tries, unlucky: thought.unlucky, noise: thought.noise, plans: known.total, good: known.good.length,
    nearest: known.nearest ? { works: known.nearest.works, straight: known.nearest.straight } : null,
    changes: known.good[0]?.changes ?? null, causes: causes(thought), ideas: ideasOf(level),
    ...((level.apart || level.ticklish) && { blocked: thought.blocked }),
  });
  add('role', roleFaults(thought));
  noted.push(...notes(thought));
  if (stop()) return result();
  add('needed', neededFaults(thought));
  if (stop() || !known.good.length) return result();
  add('idea', ideaFaults4(thought));
  if (stop()) return result();
  if (!strict.faults.length) {
    facts.shaky = shaky(level);
    if (facts.shaky < DRAWINGS_WON) add('finger', [`a shaky finger wins ${facts.shaky} of ${DRAWINGS} drawings, at least ${DRAWINGS_WON} have to`]);
  }
  facts.card = cardOf(thought);
  return result();
}
