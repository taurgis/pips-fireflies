/**
 * @file How the three steps of help look (docs/design.md section 5): a lantern
 * that calls (or a forgotten sleeper), one pale line with a hand along it, or all lines. What it says is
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
/** Seconds a light calls after a tap on Go while it has no line. */
const ASK = 1.6;

export function createHelpShow() {
  /** @type {Help|null} */
  let help = null;
  let since = 0;
  /** True until the lines of the session are shown again: then its own lines are current. */
  let fresh = false;
  let len = null;
  /** The lights that call, and until when. */
  let asked = { flies: /** @type {readonly number[]} */ ([]), since: 0, until: 0 };
  /** @type {Trace|null} */
  let guide = null;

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
      guide = null;
    },
    /** @param {readonly number[]} flies @param {number} time seconds */
    ask(flies, time) {
      asked = { flies, since: time, until: time + ASK };
    },
    /**
     * The pale line to draw over. It lies under the child's own, so it stays while that is drawn.
     * @param {Level} level @returns {Trace|null}
     */
    guide(level) {
      if (help?.step !== 2) return null;
      guide ??= trace(level, help.fly, help.path, true);
      return guide;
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
      // The light's old line makes way for the pale one.
      if (help?.step === 2 && help.fly === i && fresh) return trace(level, i, []);
      if (help?.step === 3 && fresh && help.paths[i]?.length > 1) return trace(level, i, help.paths[i]);
      return own;
    },
    /** @param {import('../figures/cast.js').CastState} cast @param {Moment} moment */
    dress(cast, { time, calm, drawing }) {
      if (time < asked.until) {
        for (const i of asked.flies) {
          // Far past the gentle ring that a light without a line has anyway.
          if (cast.flies[i]) cast.flies[i].ask = calm ? 3 : 1 + 2 * Math.abs(Math.sin((time - asked.since) * 6));
        }
      }
      if (help?.step === 1 && help.bed !== undefined) {
        cast.flies[help.bed].ask = calm ? 3 : 1 + 2 * Math.abs(Math.sin((time - since) * 5));
      } else if (help?.step === 1) {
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
    /** Forget the lights that call: a new level. */
    hush() {
      asked = { flies: [], since: 0, until: 0 };
    },
    /** The hand is on its way. */
    get moving() { return help?.step === 2; },
  };
}
