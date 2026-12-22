/**
 * @file The shape of the game: two hundred levels in twenty parts of ten, each
 * part in one place of the night (docs/level-plan.md section 1), and which
 * levels are open (docs/design.md section 8). Pure facts.
 */

/** @typedef {import('../contracts.js').PlaceName} PlaceName */

export const LEVELS_PER_PART = 10;

/** The place of each part, in playing order. */
export const PARTS = Object.freeze(/** @type {PlaceName[]} */ ([
  'garden', 'garden', 'pond', 'pond', 'pond', 'forest', 'forest', 'beach', 'beach', 'beach',
  'snow', 'snow', 'roofs', 'roofs', 'roofs', 'cave', 'cave', 'clouds', 'clouds', 'clouds',
]));

/** @returns {number} the part of a level, from 1 */
export const partOf = (levelId) => Math.ceil(levelId / LEVELS_PER_PART);
/** @returns {PlaceName|undefined} nothing for a level past the night */
export const placeOf = (levelId) => PARTS[partOf(levelId) - 1];
/** @returns {number} the level at place `n` of a part, both from 1 */
export const levelAt = (part, n) => (part - 1) * LEVELS_PER_PART + n;

/** The levels that teach how to draw, Go and "together" (docs/onboarding.md). */
const FIRST_LESSONS = 4;

/**
 * A level is open when at most one level before it is unsolved and the first
 * level of its part is solved. None of the first lessons can be passed over:
 * each of them has to be solved before anything after it opens. A solved level
 * stays open.
 *
 * @param {number} id @param {readonly number[]} solved
 */
export function isOpen(id, solved) {
  if (solved.includes(id)) return true;
  for (let lesson = 1; lesson < id && lesson <= FIRST_LESSONS; lesson++) if (!solved.includes(lesson)) return false;
  const first = levelAt(partOf(id), 1);
  if (id !== first && !solved.includes(first)) return false;
  let missing = 0;
  for (let before = 1; before < id && missing < 2; before++) if (!solved.includes(before)) missing += 1;
  return missing < 2;
}

/** The open levels that are not solved, in order: two at most. */
function waiting(solved, count) {
  const found = [];
  for (let id = 1; id <= count && found.length < 2; id++) if (!solved.includes(id) && isOpen(id, solved)) found.push(id);
  return found;
}

/** What Play and Next open: the first level that waits, or level 1 when all are solved.
 *  @param {readonly number[]} solved @param {number} count how many levels are live */
export const nextLevel = (solved, count) => waiting(solved, count)[0] ?? 1;

/** The second level that waits, for the small button on the solved card, or null.
 *  @param {readonly number[]} solved @param {number} count */
export const otherLevel = (solved, count) => waiting(solved, count)[1] ?? null;
