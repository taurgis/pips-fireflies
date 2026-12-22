/**
 * @file The seam for Pip's coach: it decides what he says and when he helps, the
 * play screen only shows it. This is a stand-in that says one line after a miss
 * and passes a tap on Pip on as help. Package ON writes the coach (and its
 * messages) in place of this file and keeps the calls below.
 */

import { registerMessages } from '../../i18n/index.js';
import messages from './coach-messages.js';

registerMessages('coach', messages);

/** Seconds a line stays. */
const PASSING = 4;

/**
 * What the play screen tells the coach and asks of it. After every call it reads
 * `line` and `pulse` again, and after `update` when that returns true.
 *
 * - `start`: a level opens. `canHelp`: Pip's help sign is shown; without it a tap on him repeats.
 * - `sync`, `drawing`, `flying`, `hold`: as the play screen got them.
 * - `notReady`: Go was tapped while a light has no line.
 * - `missed`: a flight failed and the board has shown it.
 * - `askPip`: a tap on Pip.
 * - `solved`: the heading (a message key) and Pip's line of the card; both may be left out.
 * - `say`: a line now. `sayAfter`: a line when nothing else has to be said.
 * - `pulse`: the button that stands out now, or null (Go also does when it is ready).
 *
 * @typedef {{
 *   start(level: import('../../contracts.js').Level, info: { resumed: boolean, isNew: boolean, canHelp: boolean }): void,
 *   sync(state: { drawn: number, total: number, ready: boolean, canUndo: boolean }): void,
 *   drawing(state: { fly: number, color: import('../../contracts.js').Color, spent: number|null, empty: boolean } | null): void,
 *   flying(on: boolean): void,
 *   hold(held: boolean): void,
 *   notReady(): void,
 *   missed(miss: import('../../contracts.js').Miss, attempts: number): void,
 *   askPip(): void,
 *   solved(result: Parameters<import('../../contracts.js').PlayUi['solved']>[0]): { title?: string, line?: import('./line.js').PlayLine },
 *   say(key: string, mood?: import('../../contracts.js').PipMood): void,
 *   sayAfter(key: string, mood?: import('../../contracts.js').PipMood): void,
 *   update(dt: number): boolean,
 *   readonly line: import('./line.js').PlayLine | null,
 *   readonly pulse: 'go' | 'help' | null,
 *   stop(): void,
 * }} Coach
 */

/** @param {import('../../contracts.js').PlayCallbacks} callbacks @returns {Coach} */
export function createCoach(callbacks) {
  /** @type {import('./line.js').PlayLine | null} */
  let line = null;
  /** @type {import('./line.js').PlayLine | null} */
  let last = null;
  /** @type {import('./line.js').PlayLine | null} */
  let after = null;
  let left = 0;
  let canHelp = false;

  /** @param {string} key @param {import('../../contracts.js').PipMood} [mood] */
  function say(key, mood = 'talk') {
    line = { key, mood };
    last = line;
    left = PASSING;
  }

  return {
    start(_level, info) {
      line = null;
      last = null;
      after = null;
      canHelp = info.canHelp;
    },
    sync() {},
    drawing() {},
    flying() {},
    hold() {},
    notReady() {},
    missed: () => say('coach.missed', 'oops'),
    askPip() {
      if (canHelp) say(`coach.help${callbacks.onHelp()}`, 'point');
      else if (last) say(last.key, last.mood);
    },
    solved() {
      line = null;
      after = null;
      return {};
    },
    say,
    sayAfter(key, mood = 'talk') {
      after = { key, mood };
    },
    update(dt) {
      if (line) {
        left -= dt;
        if (left > 0) return false;
        line = null;
        return true;
      }
      if (!after) return false;
      say(after.key, after.mood);
      after = null;
      return true;
    },
    get line() { return line; },
    get pulse() { return null; },
    stop() {
      line = null;
      after = null;
    },
  };
}
