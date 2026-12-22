/**
 * @file One level being played. A first version: draw, step back, wipe and go.
 * Package C1 replaces it.
 */
import { extend, free, smooth, dist } from './path.js';
import { fly } from './flight.js';
import { nextHelp } from './help.js';

/** @typedef {import('../contracts.js').Level} Level */
/** @typedef {import('../contracts.js').Path} Path */
/** @typedef {import('../contracts.js').Point} Point */
/** @typedef {import('../contracts.js').Grab} Grab */
/** @typedef {import('../contracts.js').Stroke} Stroke */
/** @typedef {import('../contracts.js').Session} Session */

/** @param {Level} level @returns {Session} */
export function createSession(level) {
  /** @type {(Path|null)[]} */
  let paths = level.flies.map(() => null);
  /** @type {(Path|null)[][]} */
  const history = [];
  let helped = 0;
  let attempts = 0;
  let won = false;

  const flight = () => fly(level, paths);
  const change = (next) => {
    history.push(paths);
    paths = next;
  };

  /** @param {Grab} grab @returns {Stroke} */
  function begin({ fly: i, from }) {
    const before = paths;
    /** @type {Path} */
    const path = from > 0 && paths[i] ? paths[i].slice(0, from + 1) : [level.flies[i].at];
    return {
      fly: i,
      to(point) {
        const room = level.light ?? Infinity;
        const full = !extend(level, path, free(level, point), room);
        paths = before.map((old, k) => (k === i ? path : old));
        return { path, spent: level.light ? 0 : null, empty: full };
      },
      end() {
        const line = path.length > 3 ? smooth(level, path) : null;
        paths = before;
        change(before.map((old, k) => (k === i ? line : old)));
        return line;
      },
      cancel() {
        paths = before;
      },
    };
  }

  return {
    level,
    get paths() { return paths; },
    grab(point, room) {
      const reach = Math.max(1.15, room);
      const i = level.flies.findIndex((light) => dist(light.at, point) <= reach);
      if (i >= 0) return { fly: i, from: 0 };
      const end = paths.findIndex((path) => path && dist(path[path.length - 1], point) <= reach);
      return end < 0 ? null : { fly: end, from: paths[end].length - 1 };
    },
    begin,
    undo() {
      if (!history.length) return false;
      paths = history.pop();
      return true;
    },
    clear() {
      if (paths.every((path) => !path)) return false;
      change(paths.map(() => null));
      return true;
    },
    flight,
    launch() {
      attempts += 1;
      const next = flight();
      won = won || next.ok;
      return next;
    },
    help() {
      helped = Math.min(3, helped + 1);
      return nextHelp(level, paths, /** @type {1|2|3} */ (helped));
    },
    get helped() { return helped; },
    get attempts() { return attempts; },
    get ready() { return paths.every(Boolean); },
    get canUndo() { return history.length > 0; },
    get solved() { return won; },
  };
}
