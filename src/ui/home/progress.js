/**
 * @file What the start screen, the night map and the jars show, worked out from
 * the live levels, the solved level numbers and the earned jars. No DOM.
 */

import { progressOf } from 'pips-engine/ui/walk/progress.js';
import { LEVELS_PER_PART, isOpen, nextLevel, partOf } from '../../shared/campaign.js';

/** Where the child is, and the parts of ten with what is solved in them: the engine's. */
export const { partsOf, waitingLevel } = progressOf({ size: LEVELS_PER_PART, partOf, isOpen, nextLevel });

/** How many jars can stand beside Pip on the start screen. */
const BESIDE_PIP = 3;

/**
 * The jars that stand beside Pip: the newest first, then the ones earned last.
 * @param {string[]} feats in the order they were earned
 * @param {import('../../contracts.js').Earned|null} newest
 */
export function jarsBeside(feats, newest) {
  const latest = [...feats].reverse();
  const last = newest && 'feat' in newest && latest.includes(newest.feat) ? newest.feat : null;
  return [...(last ? [last] : []), ...latest.filter((feat) => feat !== last)].slice(0, BESIDE_PIP);
}
