/**
 * @file Pip's coach: what he says and when he helps (docs/onboarding.md section
 * 5). The play screen only shows it. The words are in `coach-words.js`.
 *
 * Help is counted per idea, not per level. Below `KNOWN` unaided successes an
 * idea is fresh and help comes soon; a known one is left alone. A miss first
 * gets its picture and its words; more misses, silence and a tap on Pip bring
 * the next step: a lantern, one pale line, all lines.
 */

import { registerMessages } from '../../i18n/index.js';
import messages from './coach-messages.js';
import { drawn, missing, reaches } from './coach-lines.js';
import { helpWords, ideaOf, lessonWords, missWords } from './coach-words.js';

registerMessages('coach', messages);

/** From so many unaided successes an idea is known. */
export const KNOWN = 2;
/** Seconds without a touch before Pip does something, and how often that wait may be taken at most. */
export const QUIET = Object.freeze({ fresh: 7, known: 25 });
const LONGEST = 3;
/** Seconds a remark stays, and an instruction. */
const PASSING = 3.5;
const STAYING = 8;
/** Up to this level Pip also remarks on what the child does. */
const OPENING = 4;
/** And up to this one he says it when a lantern still waits for a light. */
const PLACES = 10;

/** @typedef {import('./line.js').PlayLine} PlayLine */
/** @typedef {import('../../contracts.js').Level} Level */
/** @typedef {import('../../contracts.js').Miss} Miss */

/**
 * What the play screen tells the coach and asks of it. After every call it reads
 * `line` and `pulse` again, and after `update` when that returns true.
 *
 * - `start`: a level opens. `canHelp`: Pip's help sign is shown; without it a tap on him repeats.
 * - `sync`, `drawing`, `flying`, `hold`: as the play screen got them.
 * - `blocked`: the finger lifted while the fence of `other` kept the line of light `fly` away.
 * - `notReady`: Go was tapped while a light has no line.
 * - `missed`: a flight failed and the board has shown it. 0 attempts: it was Pip's own try.
 * - `askPip`: a tap on Pip.
 * - `solved`: the heading (a message key) and Pip's line of the card; both may be left out.
 * - `say`: a line now. `sayAfter`: a line when nothing else has to be said.
 * - `pulse`: the button that stands out now, or null (Go also does when it is ready).
 *
 * @typedef {{
 *   start(level: Level, info: { resumed: boolean, isNew: boolean, canHelp: boolean }): void,
 *   sync(state: { drawn: number, total: number, ready: boolean, canUndo: boolean, canRedo: boolean }): void,
 *   drawing(state: { fly: number, color: import('../../contracts.js').Color, spent: number|null, empty: boolean } | null): void,
 *   blocked(fly: number, other: number): void,
 *   flying(on: boolean): void,
 *   hold(held: boolean): void,
 *   notReady(): void,
 *   missed(miss: Miss, attempts: number): void,
 *   askPip(): void,
 *   solved(result: Parameters<import('../../contracts.js').PlayUi['solved']>[0]): { title?: string, line?: PlayLine },
 *   say(key: string, mood?: import('../../contracts.js').PipMood): void,
 *   sayAfter(key: string, mood?: import('../../contracts.js').PipMood): void,
 *   update(dt: number): boolean,
 *   readonly line: PlayLine | null,
 *   readonly pulse: 'go' | 'help' | null,
 *   stop(): void,
 * }} Coach
 */

/** @param {import('../../contracts.js').PlayCallbacks} callbacks @returns {Coach} */
export function createCoach(callbacks) {
  /** @type {PlayLine|null} */
  let line = null;
  /** @type {PlayLine|null} */
  let last = null;
  /** @type {PlayLine|null} */
  let after = null;
  let left = 0;
  /** @type {Level|null} */
  let level = null;
  let idea = 'order';
  let isNew = false;
  let canHelp = false;
  /** @type {'go'|'help'|null} */
  let pulse = null;
  /** What happened on this visit to the level. */
  let visit = fresh();

  function fresh() {
    return {
      misses: 0, step: 0, lowered: false, counted: false, solved: false,
      /** Pip's own try is still to come, or it has been and has pointed the way. */
      demo: false, pointed: false,
      /** @type {Miss|null} */ miss: null,
      /** Seconds without a touch, and how often that has been too long. */
      quiet: 0, ignored: 0,
      drawn: 0, total: 0, ready: false,
      /** The child has drawn here; a finger draws; it has just lifted; a miss and no change since. */
      drew: false, drawing: false, lifted: false, unchanged: false,
      flying: false, held: false, asking: false,
      /** @type {readonly unknown[]} */ paths: [],
    };
  }

  const known = () => callbacks.known(idea) || 0;
  const isFresh = () => known() < KNOWN;
  const lines = () => callbacks.paths?.() ?? [];
  const touched = () => {
    visit.quiet = 0;
    visit.ignored = 0;
  };

  /** @param {PlayLine} next @param {import('../../contracts.js').PipMood} [mood] */
  function show(next, mood = 'talk', seconds = PASSING) {
    line = { ...next, mood };
    last = line;
    left = seconds;
  }

  const remark = (/** @type {string} */ name, /** @type {PlayLine['colors']} */ colors = undefined) => show({ key: `coach.while.${name}`, ...(colors && { colors }) });

  /** One step further, and what Pip says with it. */
  function takeStep() {
    visit.asking = true;
    const help = callbacks.onHelp();
    visit.asking = false;
    visit.step = typeof help === 'number' ? help : help.step;
    pulse = visit.step === 3 ? 'go' : null;
    return helpWords(level, help, visit.miss);
  }

  /** The light a hand may show: the lesson's, else one without a line. */
  function handLight() {
    const paths = lines();
    const open = level.flies.findIndex((_, i) => drawn(level, i) && !paths[i]);
    return level.lesson?.hand ?? level.lesson?.demo?.redo ?? Math.max(0, open);
  }

  /** It has been quiet for long enough. Returns whether there is something new to show. */
  function nudge() {
    // Before the first line only a hand that makes a short stroke, never an answer.
    if (!visit.drew) {
      callbacks.onNudge?.(handLight());
      return false;
    }
    if (visit.ready && !visit.unchanged && !level.lesson?.auto) {
      remark('ready');
      pulse = 'go';
      return true;
    }
    if (visit.step < (isFresh() ? 2 : 1)) {
      show(takeStep(), 'point', STAYING);
      return true;
    }
    if (visit.drawn < visit.total) callbacks.onNudge?.(handLight());
    return false;
  }

  /** Words about what a finger just drew, in the first levels. */
  function afterStroke(changed) {
    if (level.id > PLACES) return;
    const paths = lines();
    // With one light to draw or all lines there: who is still wanted somewhere?
    const open = visit.drawn < visit.total ? null : missing(level, paths);
    if (open !== null && reaches(level, paths[open])) remark('more', { one: level.flies[open].color });
    else if (level.id > OPENING) return;
    else if (changed.some((i) => paths[i] && !reaches(level, paths[i]))) remark('further');
    else if (!isFresh() || level.lesson?.auto) return;
    else if (visit.ready) remark('ready');
    else if (visit.drawn < visit.total) remark('nice');
  }

  return {
    start(next, info) {
      level = next;
      idea = ideaOf(next);
      isNew = info.isNew;
      canHelp = info.canHelp;
      visit = fresh();
      // A level that goes on where it was has had its help already.
      visit.step = callbacks.helped?.() ?? 0;
      visit.demo = info.isNew && !info.resumed && Boolean(next.lesson?.demo);
      visit.paths = lines().slice();
      line = null;
      last = null;
      after = null;
      pulse = null;
      if (!info.isNew) return;
      const say = lessonWords(next, 'say') ?? (visit.demo ? { key: 'coach.demo' } : null);
      if (say) show(say, 'talk', STAYING);
    },
    sync(state) {
      if (!level) return;
      visit.solved = false;
      visit.drawn = state.drawn;
      visit.total = state.total;
      visit.ready = state.ready;
      const paths = lines();
      const changed = level.flies.map((_, i) => i).filter((i) => paths[i] !== visit.paths[i]);
      visit.paths = paths.slice();
      // Lines that help changes are Pip's doing, not the child's.
      if (!changed.length || visit.asking) return;
      // What was said about the old lines is not said again.
      line = null;
      after = null;
      touched();
      visit.unchanged = false;
      pulse = null;
      if (visit.lifted) afterStroke(changed);
      visit.lifted = false;
    },
    drawing(state) {
      if (!state) {
        visit.lifted ||= visit.drawing;
        visit.drawing = false;
        return;
      }
      visit.drawing = true;
      visit.drew = true;
      // A finger on the board ends Pip's try.
      visit.demo = false;
      pulse = null;
      touched();
    },
    blocked(fly, other) {
      if (!level || reaches(level, lines()[fly] ?? [])) return;
      show({ key: 'pip-apart.fence', colors: { other: level.flies[other].color } }, 'point', STAYING);
    },
    flying(on) {
      if (on === visit.flying) return;
      visit.flying = on;
      visit.quiet = 0;
      if (on && level && isNew && !visit.demo && level.id <= OPENING) remark('off');
    },
    hold(held) {
      visit.held = held;
      visit.quiet = 0;
    },
    // The light without a line pulses on the board; Pip adds nothing.
    notReady() {},
    missed(miss, attempts) {
      if (!level) return;
      touched();
      visit.miss = miss;
      visit.unchanged = true;
      visit.lifted = false;
      after = null;
      if (attempts === 0) {
        visit.demo = false;
        visit.pointed = true;
        show(lessonWords(level, 'ask') ?? { key: 'coach.ask' }, 'point', STAYING);
        return;
      }
      visit.misses += 1;
      show(missWords(level, miss, lines()), 'oops', STAYING);
      if (visit.misses === 2 && !visit.lowered) {
        visit.lowered = true;
        callbacks.onKnown(idea, Math.max(0, known() - 1));
      }
      // Pip's own try has pointed already, so his help starts one step further.
      const count = visit.misses + (visit.pointed ? 1 : 0);
      if (count >= 4 && visit.step < 3) pulse = 'help';
      // The second step draws one line; the third comes only with a tap on Pip.
      if (Math.min(2, count - 1) > visit.step) {
        const words = takeStep();
        // First what went wrong, then the help.
        left = PASSING;
        after = { ...words, mood: 'point' };
      }
    },
    askPip() {
      if (!level) return;
      touched();
      after = null;
      if (canHelp && !visit.demo) show(takeStep(), 'point', STAYING);
      else if (last) show(last, last.mood, STAYING);
    },
    solved(result) {
      line = null;
      after = null;
      pulse = null;
      if (!level) return {};
      visit.solved = true;
      if (!visit.counted && visit.step === 0 && visit.misses <= 1) {
        visit.counted = true;
        callbacks.onKnown(idea, Math.min(9, known() + 1));
      }
      const win = result.isNew ? lessonWords(level, 'win') : null;
      return win ? { line: { ...win, mood: 'cheer' } } : {};
    },
    say(key, mood) {
      show({ key }, mood);
    },
    sayAfter(key, mood = 'talk') {
      after = { key, mood };
    },
    update(dt) {
      if (!level) return false;
      let changed = false;
      if (line && !visit.held && !visit.drawing) {
        left -= dt;
        if (left <= 0) {
          line = null;
          changed = true;
        }
      }
      if (!line && after) {
        show(after, after.mood, STAYING);
        after = null;
        changed = true;
      }
      if (visit.solved || visit.flying || visit.drawing || visit.held || visit.demo) return changed;
      visit.quiet += dt;
      const wait = (isFresh() ? QUIET.fresh : QUIET.known) * Math.min(LONGEST, 1 + visit.ignored);
      if (visit.quiet < wait) return changed;
      visit.quiet = 0;
      visit.ignored += 1;
      return nudge() || changed;
    },
    get line() { return line; },
    get pulse() { return pulse; },
    stop() {
      level = null;
      line = null;
      after = null;
      pulse = null;
    },
  };
}
