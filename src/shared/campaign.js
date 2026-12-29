/**
 * @file The shape of the game: two hundred levels in twenty parts of ten, each
 * part in one place of the night (docs/level-plan.md section 1), and which
 * levels are open (docs/design.md section 8). Pure facts.
 */

import { createJourney, oneBehind } from 'pips-engine/shared/journey.js';

/** @typedef {import('../contracts.js').PlaceName} PlaceName */

export const LEVELS_PER_PART = 10;

/** The place of each part, in playing order. */
export const PARTS = Object.freeze(/** @type {PlaceName[]} */ ([
  'garden', 'garden', 'pond', 'pond', 'pond', 'forest', 'forest', 'beach', 'beach', 'beach',
  'snow', 'snow', 'roofs', 'roofs', 'roofs', 'cave', 'cave', 'clouds', 'clouds', 'clouds',
]));
/**
 * A level is open when at most one level before it is unsolved and the first level of its part is solved.
 * None of the first four lessons (how to draw, Go and "together", docs/onboarding.md) can be passed over:
 * each of them has to be solved before anything after it opens. A solved level stays open. Play and Next
 * open the first level that waits, the small button on the solved card the second.
 */
export const { partOf, levelAt, isOpen, nextLevel, otherLevel, completedPart } = createJourney({
  size: LEVELS_PER_PART, firstLessons: 4, rule: oneBehind(),
});
/** @returns {PlaceName|undefined} nothing for a level past the night */
export const placeOf = (levelId) => PARTS[partOf(levelId) - 1];
