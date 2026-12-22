/**
 * @file What the start screen, the night map and the jars show, worked out from
 * the live levels, the solved level numbers and the earned jars. No DOM.
 */

import { LEVELS_PER_PART, isOpen, nextLevel, partOf } from '../../shared/campaign.js';

/** @typedef {Pick<import('../../contracts.js').Level, 'id'|'place'|'dots'>} LiveLevel */
/** `open`: not solved and can be played. `ahead`: not yet. */
/** @typedef {{ id: number, state: 'done'|'open'|'ahead' }} Slot */
/**
 * `reached`: something of it can be played. `lit`: all ten are solved.
 * @typedef {{ part: number, place: import('../../contracts.js').PlaceName, slots: Slot[],
 *             reached: boolean, lit: boolean }} Part
 */

/** @param {LiveLevel[]} levels @param {number[]} solved */
const allSolved = (levels, solved) => levels.every((level) => solved.includes(level.id));

/** Where the child is: the first level that waits, or null when every live level is solved.
 *  @param {LiveLevel[]} levels @param {number[]} solved */
export const waitingLevel = (levels, solved) => (allSolved(levels, solved) ? null : nextLevel(solved, levels.length));

/**
 * The live parts, in playing order.
 * @param {LiveLevel[]} levels in playing order @param {number[]} solved @returns {Part[]}
 */
export function partsOf(levels, solved) {
  const done = new Set(solved);
  /** @type {Map<number, Part>} */
  const parts = new Map();
  for (const { id, place } of levels) {
    const number = partOf(id);
    if (!parts.has(number)) parts.set(number, { part: number, place, slots: [], reached: false, lit: false });
    let state = /** @type {Slot['state']} */ ('ahead');
    if (done.has(id)) state = 'done';
    else if (isOpen(id, solved)) state = 'open';
    parts.get(number).slots.push({ id, state });
  }
  return [...parts.values()].map((part) => ({
    ...part,
    reached: part.slots.some((slot) => slot.state !== 'ahead'),
    lit: part.slots.length === LEVELS_PER_PART && part.slots.every((slot) => slot.state === 'done'),
  }));
}

/** Parts that follow each other in one place make one stretch of the road.
 *  @param {Part[]} parts */
export function stretches(parts) {
  /** @type {{ place: Part['place'], parts: Part[] }[]} */
  const found = [];
  for (const part of parts) {
    const last = found.at(-1);
    if (last?.place === part.place) last.parts.push(part);
    else found.push({ place: part.place, parts: [part] });
  }
  return found;
}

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
