/**
 * @file The hand of a lesson and Pip's own try (docs/onboarding.md section 3).
 *
 * A hand only shows the gesture. Pip's try draws his lines with that hand; the
 * game then flies them like any others (`session.demo`), shows the miss, and the
 * light to mend pulses until a finger comes down (`show(null)` or a new line).
 */

import { ownLines } from '../../core/flight.js';
import { at, lengths, lineThrough } from '../../core/path.js';
import { PALE } from './picture.js';

/** @typedef {import('../../contracts.js').Lesson} Lesson */
/** @typedef {import('../../contracts.js').Path} Path */
/** @typedef {import('../../contracts.js').Point} Point */
/** @typedef {import('./BoardScene.js').BoardContext} BoardContext */

/** Seconds Pip takes for one line, and between two. */
export const TEACH = Object.freeze({ line: 1, between: 0.25 });
/** Units a second of a hand that shows the gesture, and seconds it waits before it starts again. */
const HAND_SPEED = 2.4;
const HAND_REST = 0.9;
/** The short stroke of a hand that shows no way. */
const STROKE = 1.6;

const smooth = (k) => k * k * (3 - 2 * k);

/** The first part of a line, `share` of its length, and the point where it ends. */
function cut(/** @type {Path} */ path, /** @type {number[]} */ len, /** @type {number} */ share) {
  const s = share * len[len.length - 1];
  const end = at(path, len, s).p;
  return { path: [...path.filter((_, i) => len[i] < s), end], end };
}

/** @param {BoardContext} board */
export function createTeach(board) {
  /** Counts up at every clear, so that an older lesson stops. */
  let shown = 0;
  /** The lights whose line Pip is drawing. */
  const drawn = new Set();

  function clear() {
    shown += 1;
    board.dress('teach', null);
    for (const i of drawn) board.trace(i, null);
    board.trace(PALE, null);
    drawn.clear();
  }

  /** The line a hand goes along: the whole plan, or a stroke to the nearest lantern that wants this light. */
  function way(/** @type {number} */ i, /** @type {boolean} */ whole) {
    const level = board.level();
    const { at: from, color } = level.flies[i];
    const far = (/** @type {{ at: Point }} */ lamp) => Math.hypot(lamp.at[0] - from[0], lamp.at[1] - from[1]);
    const wanted = level.lamps.filter((lamp) => lamp.needs.includes(color));
    const target = (wanted.length ? wanted : level.lamps).slice().sort((a, b) => far(a) - far(b))[0];
    const path = lineThrough(level, from, whole ? level.plan[i] : [target.at]);
    const len = lengths(path);
    return whole ? path : cut(path, len, Math.min(1, STROKE / len[len.length - 1])).path;
  }

  /** The hand over and over, until it is taken away. */
  function hand(/** @type {number} */ i, /** @type {boolean} */ whole) {
    const path = way(i, whole);
    const len = lengths(path);
    const total = len[len.length - 1];
    const trip = Math.max(0.7, total / HAND_SPEED);
    let since = null;
    board.dress('teach', (cast, { time, calm, drawing, s }) => {
      if (drawing === i || s > 0) return;
      since ??= time;
      const t = (time - since) % (trip + HAND_REST);
      const k = calm ? 1 : smooth(Math.min(1, t / trip));
      const [x, z] = at(path, len, k * total).p;
      cast.hand = { x, z, press: t < trip ? 1 : 0 };
    });
  }

  /** Pip's try: his lines draw themselves one after the other. */
  async function demo(/** @type {NonNullable<Lesson['demo']>} */ lesson) {
    const mine = shown;
    const alive = board.token();
    const level = board.level();
    const lines = lesson.lines.map((points, i) => (points.length ? lineThrough(level, level.flies[i].at, points) : null));
    const show = (/** @type {number} */ i, /** @type {Path} */ path) => {
      drawn.add(i);
      board.trace(i, { path, hues: [{ s: 0, color: level.flies[i].color }] });
    };
    /** Pip's line of light `i`, and at the same time the line of a light that mirrors it. */
    const trace = (/** @type {number} */ i, /** @type {Path} */ path) => {
      show(i, path);
      const theirs = ownLines(level, level.flies.map((_, j) => (j === i ? path : null)));
      level.flies.forEach((light, j) => {
        if (light.mirrors === i) show(j, /** @type {Path} */ (theirs[j]));
      });
    };
    /** @type {Point|null} */
    let tip = null;
    // What he asks for: a pale line and a hand along it, until the child draws.
    const wish = lesson.show ? lineThrough(level, level.flies[lesson.redo].at, lesson.show) : null;
    const wishLen = wish && lengths(wish);
    let asked = 0;
    let done = false;
    let flown = false;
    let touched = false;
    board.dress('teach', (cast, { flight, s, drawing, time, calm }) => {
      // Once the board flies these lines itself, its own are shown.
      for (const i of drawn) {
        if (flight.tracks[i].path.length < 2) continue;
        drawn.delete(i);
        board.trace(i, null);
      }
      // A light that Pip has a line for does not ask for one.
      for (const i of drawn) cast.flies[i].ask = 0;
      if (tip) cast.hand = { x: tip[0], z: tip[1], press: 1 };
      if (!done) return;
      flown ||= s > 0;
      touched ||= drawing !== null;
      // Home again, or skipped: the light to mend asks.
      if (touched || s !== 0 || !(flown || !alive())) return;
      cast.flies[lesson.redo].ask = calm ? 0.7 : 0.5 + 0.5 * Math.sin(time * 6);
      if (!wish || cast.hand) return;
      if (!asked) {
        asked = time;
        board.trace(PALE, { path: wish, pale: true, hues: [{ s: 0, color: level.flies[lesson.redo].color }] });
      }
      const total = wishLen[wishLen.length - 1];
      const along = calm ? total : Math.min(total, ((time - asked) % (total / HAND_SPEED + HAND_REST)) * HAND_SPEED);
      const [x, z] = at(wish, wishLen, along).p;
      cast.hand = { x, z, press: 1 };
    });

    for (const [i, path] of lines.entries()) {
      if (!path || !alive()) continue;
      const len = lengths(path);
      await board.tween(TEACH.line, (k) => {
        if (mine !== shown) return;
        const part = cut(path, len, smooth(k));
        trace(i, part.path);
        tip = part.end;
      });
      if (mine !== shown) return;
      if (alive()) await board.wait(TEACH.between);
      if (mine !== shown) return;
    }
    // Tapped away: the lines are all there at once.
    lines.forEach((path, i) => {
      if (path && board.flight().tracks[i].path.length < 2) trace(i, path);
    });
    tip = null;
    done = true;
    board.stir();
  }

  return {
    /** Resolves when the hand or Pip's lines are there. @param {Lesson} lesson */
    show(lesson) {
      clear();
      if (lesson.demo) return demo(lesson.demo);
      // The hand of the level itself may show the whole way; a later nudge only the gesture.
      if (lesson.hand !== undefined) hand(lesson.hand, lesson === board.level().lesson);
      board.stir();
      return Promise.resolve();
    },
    /** Take the hand and Pip's lines away. */
    clear,
  };
}
