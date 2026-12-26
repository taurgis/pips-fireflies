/** @file One line while the finger draws it: from a light, from the end of its line, or halfway. */

import { dist, extend, lengths, ROUNDS, smoothOn } from '../path.js';
import { blockedBy } from '../apart.js';

/** @typedef {import('../../contracts.js').Level} Level */
/** @typedef {import('../../contracts.js').Path} Path */
/** @typedef {import('../../contracts.js').Point} Point */

/** So far the finger moves before the line changes, so that a tap never does any harm. */
const MOVE = 0.25;
/** A shorter line means nothing and disappears. */
export const MIN_POINTS = 5;

/** Whether the part of a line that changed since point `kept` goes over a fence. */
function goesOver(/** @type {import('../path.js').Ground} */ ground, /** @type {Path} */ line, /** @type {number} */ kept) {
  const { over } = ground;
  return Boolean(over) && line.some((p, i) => i > Math.max(0, kept - 2 * ROUNDS) && over(line[i - 1], p));
}

/**
 * @param {Level} level @param {Path|null} old the line of this light before @param {number} fly
 * @param {number} from the point the new drawing starts at, 0 for the light itself
 * @param {Point|null} down where the finger came down, when that is known
 * @param {import('../path.js').Ground} [ground] what the line slides past; the other lines too where they may not cross
 * @param {(Path|null)[]} [others] the lines on the board
 */
export function drawStroke(level, old, fly, from, down, ground = level, others = []) {
  const limit = level.light;
  /** @type {Path | null} the line as the finger draws it */
  let raw = null;
  /** @type {Path | null} the same, smoothed: what is shown and flown */
  let path = old;
  let empty = false;

  const spent = () => {
    if (!limit) return null;
    if (empty) return 1;
    return path ? Math.min(1, lengths(path)[path.length - 1] / limit) : 0;
  };

  /** Cut the line back to what there is light for. */
  function trim(/** @type {number} */ max) {
    let line = /** @type {Path} */ (path);
    let len = lengths(line);
    const drawn = /** @type {Path} */ (raw);
    while (len[len.length - 1] > max && drawn.length > 1) {
      empty = true;
      const within = len.findIndex((s) => s > max);
      drawn.length = Math.max(1, Math.min(drawn.length - 1, within < 0 ? drawn.length : within));
      line = smoothOn(ground, drawn, line, drawn.length);
      len = lengths(line);
    }
    path = line;
  }

  return {
    /** The line as it is now; the old one until the finger has moved. */
    get path() { return path; },
    /** Whether the finger changed anything yet. */
    get moved() { return raw !== null; },
    /** @param {Point} p */
    to(p) {
      if (!raw && (!down || dist(p, down) >= MOVE)) {
        raw = old && from > 0 ? old.slice(0, from + 1) : [[level.flies[fly].at[0], level.flies[fly].at[1]]];
        path = raw.slice();
      }
      if (raw && !empty) {
        const before = raw.length;
        extend(ground, raw, p);
        if (raw.length > before) {
          const line = smoothOn(ground, raw, /** @type {Path} */ (path), before);
          // Rounding a corner off may take a line over a fence: then the finger has not moved.
          if (goesOver(ground, line, before)) raw.length = before;
          else path = line;
          if (limit) trim(limit);
        }
      }
      const blocked = raw && level.apart ? blockedBy(level, others, fly, raw[raw.length - 1], p) : null;
      return { path: path ?? [level.flies[fly].at], spent: spent(), empty, blocked };
    },
    /** The line to keep: the old one after a tap, null when there is too little to mean anything. */
    result() {
      if (!raw) return old;
      return path && path.length >= MIN_POINTS ? path : null;
    },
  };
}
