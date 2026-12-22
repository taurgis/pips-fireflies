/**
 * @file How the three steps of help look (docs/design.md section 5): a lantern
 * that calls, one pale line with a hand along it, or all lines. What it says is
 * the coach's; this only shows.
 */

import { at, lengths } from '../../core/path.js';

/** @typedef {import('../../contracts.js').Help} Help */
/** @typedef {import('../../contracts.js').Level} Level */
/** @typedef {import('../../contracts.js').Path} Path */
/** @typedef {import('./moment.js').Moment} Moment */
/** @typedef {import('./drawing.js').Trace} Trace */

/** Units a second the hand goes along a pale line, and seconds it waits before it starts again. */
const HAND_SPEED = 3;
const HAND_REST = 0.8;

export function createHelpShow() {
  /** @type {Help|null} */
  let help = null;
  let since = 0;
  /** True until the lines of the session are shown again: then its own lines are current. */
  let fresh = false;
  let len = null;

  const trace = (/** @type {Level} */ level, /** @type {number} */ i, /** @type {Path} */ path, pale = false) => ({
    path, pale, hues: [{ s: 0, color: level.flies[i].color }],
  });

  return {
    /** @param {Help|null} next @param {number} time seconds */
    show(next, time) {
      help = next;
      since = time;
      fresh = Boolean(next);
      len = next?.step === 2 ? lengths(next.path) : null;
    },
    /** The session's lines are on the board again. */
    settle() {
      fresh = false;
    },
    /**
     * The line that help shows for light `i`, in the place of `own`.
     * @param {Level} level @param {number} i @param {Trace} own
     * @returns {Trace}
     */
    trace(level, i, own) {
      if (help?.step === 2 && help.fly === i && (fresh || own.path.length < 2)) return trace(level, i, help.path, true);
      if (help?.step === 3 && fresh && help.paths[i]?.length > 1) return trace(level, i, help.paths[i]);
      return own;
    },
    /** @param {import('../figures/cast.js').CastState} cast @param {Moment} moment */
    dress(cast, { time, calm, drawing }) {
      if (help?.step === 1) {
        const lamp = cast.lamps[help.lamp];
        const call = calm ? 0.6 : 0.5 + 0.5 * Math.sin((time - since) * 5);
        lamp.pop = call;
        if (!lamp.lit) lamp.blink = lamp.needs.map(() => call * 0.8);
      }
      // The hand goes away while the child draws over the line.
      if (help?.step === 2 && drawing !== help.fly) {
        const total = len[len.length - 1];
        const round = total / HAND_SPEED + HAND_REST;
        const s = calm ? total / 2 : Math.min(total, ((time - since) % round) * HAND_SPEED);
        const [x, z] = at(help.path, len, s).p;
        cast.hand = { x, z, press: 1 };
      }
    },
    /** The hand is on its way. */
    get moving() { return help?.step === 2; },
  };
}
