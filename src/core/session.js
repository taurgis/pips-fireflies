/**
 * @file One level being played: the lines, drawing them, taking a change back and putting it
 * forward again, and help.
 */

import { lineThrough } from './path.js';
import { fly } from './flight.js';
import { look, nextHelp } from './help.js';
import { crosses, groundFor } from './apart.js';
import { changeable, grabAt, isDrawn } from './session/grab.js';
import { drawStroke } from './session/stroke.js';

/** @typedef {import('../contracts.js').Level} Level */
/** @typedef {import('../contracts.js').Path} Path */
/** @typedef {import('../contracts.js').Point} Point */
/** @typedef {import('../contracts.js').Grab} Grab */
/** @typedef {import('../contracts.js').Stroke} Stroke */
/** @typedef {import('../contracts.js').Help} Help */
/** @typedef {import('../contracts.js').Session} Session */

/**
 * @param {Level} level
 * @param {{ lines: (Path|null|undefined)[], history: (Path|null|undefined)[][], ahead?: (Path|null|undefined)[][],
 *           attempts: number, helped: number } | null} [kept]
 *   a level that goes on where it was (`session/saved.js`); undefined: the line the level opens with
 * @returns {Session}
 */
export function createSession(level, kept = null) {
  /** The board as the level opens: nothing but the lines that are given. */
  const start = level.flies.map((light, i) => (light.given && isDrawn(level, i) ? lineThrough(level, light.at, light.given) : null));
  /** A row of a kept level as the board takes it. */
  const own = (/** @type {(Path|null|undefined)[]} */ row) => start.map((opening, i) => {
    const line = row[i];
    return line !== undefined && isDrawn(level, i) ? line : opening;
  });
  /** @type {(Path|null)[]} */
  let lines = kept ? own(kept.lines) : start;
  /** @type {(Path|null)[][]} */
  const history = kept ? kept.history.map(own) : [];
  /** What was taken back, the next step forward last. @type {(Path|null)[][]} */
  const ahead = kept?.ahead ? kept.ahead.map(own) : [];
  /** @type {{ fly: number, draw: ReturnType<typeof drawStroke> } | null} */
  let open = null;
  /** @type {{ grab: Grab, p: Point } | null} where the finger came down for the last grab */
  let touched = null;
  let attempts = kept?.attempts ?? 0;
  let helped = kept?.helped ?? 0;
  let solved = false;
  /** @type {{ lines: (Path|null)[], flies: readonly number[] } | null} the lines with which two lights bumped */
  let bumped = null;

  /** The lines as they are, the one under the finger included. */
  const paths = () => {
    const now = open;
    return now ? lines.map((line, i) => (i === now.fly ? now.draw.path : line)) : lines;
  };

  /** The board with these lines for the lights that are drawn, and the others as they are. */
  const put = (/** @type {Path[]} */ all) => lines.map((line, i) => (isDrawn(level, i) && all[i]?.length ? all[i] : line));

  /** Keep a change, so that it can be taken back. */
  function change(/** @type {(Path|null)[]} */ next) {
    if (next.every((line, i) => line === lines[i])) return false;
    // What was taken back and not put forward again stays within reach of Step back: a finger that
    // draws by accident after going back too far loses nothing.
    if (ahead.length) history.push(lines, ...ahead.splice(0).reverse());
    history.push(lines);
    lines = next;
    return true;
  }

  /** The lights that have to be drawn again: as long as nothing changed since they bumped. */
  const again = () => (bumped && bumped.lines === lines && !open?.draw.moved ? bumped.flies : []);

  /** End the line under the finger, with or without keeping it. */
  function close(/** @type {boolean} */ keep) {
    const now = open;
    open = null;
    if (!now || !keep) return false;
    const result = now.draw.result();
    return change(lines.map((line, i) => (i === now.fly ? result : line)));
  }

  /** @param {Grab} grab @returns {Stroke} */
  function begin({ fly: i, from }) {
    close(true); // a stroke that was never ended keeps its line
    const down = touched && touched.grab.fly === i && touched.grab.from === from ? touched.p : null;
    touched = null;
    const draw = drawStroke(level, lines[i], i, from, down, groundFor(level, lines, i), lines);
    const mine = { fly: i, draw };
    open = mine;
    return {
      fly: i,
      to(p) {
        if (open !== mine) return { path: lines[i] ?? [level.flies[i].at], spent: null, empty: false, blocked: null };
        return draw.to(p);
      },
      end() {
        if (open === mine) close(true);
        return lines[i];
      },
      cancel() {
        if (open === mine) close(false);
      },
    };
  }

  const flight = () => fly(level, paths());

  return {
    level,
    get paths() { return paths(); },
    grab(p, room) {
      const grab = grabAt(level, paths(), p, room);
      touched = grab && { grab, p };
      return grab;
    },
    begin,
    undo({ forGood = false } = {}) {
      // the line under the finger is the last change: taking it back is all there is to do
      const drawing = open?.draw.moved ?? false;
      close(false);
      if (drawing) return true;
      const before = history.pop();
      if (!before) return false;
      if (!forGood) ahead.push(lines);
      lines = before;
      return true;
    },
    redo() {
      // a line under the finger is left alone
      if (open?.draw.moved) return false;
      close(false);
      const next = ahead.pop();
      if (!next) return false;
      history.push(lines);
      lines = next;
      return true;
    },
    clear() {
      close(false);
      return change(start.every((line, i) => line === lines[i]) ? lines : start.slice());
    },
    flight,
    launch() {
      close(true);
      attempts += 1;
      const result = flight();
      solved = solved || result.ok;
      if (result.why === 'bump') {
        bumped = { lines, flies: changeable(level, result.bumps[0].flies) };
      }
      return result;
    },
    look(ms) {
      look(level, ms);
    },
    help() {
      close(true);
      helped = Math.min(3, helped + 1);
      const help = nextHelp(level, lines, /** @type {1|2|3} */ (helped));
      // step 2 is only shown, pale: the old line of that light makes way, and the child draws
      // Where lines may not cross, every line in the way of the pale one goes too.
      if (help.step === 2) {
        change(lines.map((line, i) => (i === help.fly || (line && isDrawn(level, i) && !level.flies[i].given
          && crosses(level, line, help.path)) ? null : line)));
      }
      if (help.step === 3) change(put(help.paths));
      return help;
    },
    demo() {
      const theirs = level.lesson?.demo?.lines;
      if (!theirs) return null;
      close(true);
      change(put(theirs.map((points, i) => (points.length ? lineThrough(level, level.flies[i].at, points) : []))));
      return flight();
    },
    get helped() { return helped; },
    get attempts() { return attempts; },
    get again() { return again(); },
    get ready() { return !again().length && paths().every((path, i) => !!path || !isDrawn(level, i)); },
    get canUndo() { return history.length > 0 || (open?.draw.moved ?? false); },
    get canRedo() { return ahead.length > 0 && !open?.draw.moved; },
    get solved() { return solved; },
    snapshot: () => ({ start, lines, history: history.slice(), ahead: ahead.slice(), attempts, helped }),
  };
}
