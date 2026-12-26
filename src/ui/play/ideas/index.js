/**
 * @file What Pip says about each new piece, one file for each idea and one line
 * here (docs/architecture.md, "An idea in Pip's words"). The common words are in
 * `../coach-messages.js`; a file here only adds what its piece changes.
 *
 * `messages` holds the idea's own texts in Dutch and English; the other
 * languages of all ideas are in the `messages-*.js` files here, by
 * language and then by idea. Every hook gives a line whose `key` is a key of
 * those messages, or null to leave it to the common words. `say`, `ask` and
 * `win` belong to the level that introduces the piece (its `lesson.idea` is the
 * idea's `name`): at the start, after Pip's own try and when it is solved. A key
 * in the level's own `lesson` comes first. Without `say`, a level with a
 * demonstration starts with "Look, Pip is trying.". `miss` and `help` work on
 * every level that `uses` the piece; `help` is asked for step 1 (a lantern
 * pulses, or a sleeper left in bed) and step 2 (a pale line).
 *
 * A line is at most six words; `ask`, and what `miss` and `help` give, at most
 * twelve. A light is named with a placeholder, and `colors` says which one it
 * is, so that its shape stands beside the name: `{ redo: 'yellow' }`.
 *
 * @typedef {{ key: string, colors?: Record<string, import('../../../contracts.js').Color>,
 *             vars?: Record<string, string|number> }} IdeaLine
 * @typedef {{
 *   name: string,
 *   uses: (level: import('../../../contracts.js').Level) => boolean,
 *   messages: { nl: Record<string, any>, en: Record<string, any> },
 *   say?: (level: import('../../../contracts.js').Level) => IdeaLine|null,
 *   ask?: (level: import('../../../contracts.js').Level) => IdeaLine|null,
 *   win?: (level: import('../../../contracts.js').Level) => IdeaLine|null,
 *   miss?: (miss: import('../../../contracts.js').Miss, level: import('../../../contracts.js').Level) => IdeaLine|null,
 *   help?: (help: import('../../../contracts.js').Help, level: import('../../../contracts.js').Level,
 *           miss: import('../../../contracts.js').Miss|null) => IdeaLine|null
 * }} CoachIdea
 */

import { registerMessages } from '../../../i18n/index.js';
import asia from './messages-asia.js';
import later from './messages-later.js';
import middle from './messages-middle.js';
import west from './messages-west.js';
import { apart } from './apart.js';
import { flower } from './flower.js';
import { glow } from './glow.js';
import { hedgehog } from './hedgehog.js';
import { mirror } from './mirror.js';
import { round } from './round.js';
import { sleepyhead } from './sleepyhead.js';
import { three } from './three.js';
import { ticklish } from './ticklish.js';
import { turn } from './turn.js';
import { twins } from './twins.js';

/** In the order in which a child meets them. @type {CoachIdea[]} */
export const IDEAS = [
  glow,
  twins,
  hedgehog,
  sleepyhead,
  mirror,
  three,
  round,
  turn,
  flower,
  apart,
  ticklish,
];

const OTHERS = { ...west, ...middle, ...asia };

/** The idea's texts in every language. @param {CoachIdea} idea */
export const messagesOf = (idea) => ({
  ...idea.messages,
  ...Object.fromEntries(Object.entries(OTHERS).map(([locale, ideas]) => [locale, { ...ideas, ...later[locale] }[idea.name]])),
});

for (const idea of IDEAS) registerMessages(`pip-${idea.name}`, messagesOf(idea));

/** A line of an idea, as `readLine` takes it. @param {CoachIdea} idea @param {IdeaLine} line */
export const lineOf = (idea, line) => ({ ...line, key: `pip-${idea.name}.${line.key}` });
