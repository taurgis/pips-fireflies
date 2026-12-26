/**
 * @file Ticklish lights (`level.ticklish`): two that touch on the way giggle and cannot fly on. It is
 * funny and never wrong, and one new line is enough.
 */

import { redoColor } from './shared.js';

/** The lights of a bump that the child can draw. @param {import('../../../contracts.js').Level} level */
const mine = (level, /** @type {number[]} */ flies) => flies
  .map((i) => level.flies[i]).filter((fly) => !fly.route && !fly.given && fly.mirrors === undefined).map((fly) => fly.color);

/** @type {import('./index.js').CoachIdea} */
export const ticklish = {
  name: 'ticklish',
  uses: (level) => Boolean(level.ticklish),
  messages: {
    nl: {
      ask: 'Ze kietelen elkaar! Geef {redo} een andere weg.',
      win: 'Niemand gekieteld. Knap!',
      miss: { two: 'Hihi, dat kietelt! Teken {one} of {two} opnieuw.', one: 'Hihi, dat kietelt! Teken {one} opnieuw.' },
      around: 'Geef {one} een andere weg, of een langere.',
    },
    en: {
      ask: 'They tickle each other! Give {redo} another way.',
      win: 'Nobody got tickled. Clever!',
      miss: { two: 'Hee hee, that tickles! Draw {one} or {two} again.', one: 'Hee hee, that tickles! Draw {one} again.' },
      around: 'Give {one} another way, or a longer one.',
    },
  },
  ask: (level) => ({ key: 'ask', colors: { redo: redoColor(level) } }),
  win: () => ({ key: 'win' }),
  miss: (miss, level) => {
    if (miss.why !== 'bump') return null;
    const [one, two] = mine(level, miss.flies);
    if (!one) return null;
    return two && two !== one ? { key: 'miss.two', colors: { one, two } } : { key: 'miss.one', colors: { one } };
  },
  help: (help, level, miss) => {
    const [one] = help.step === 1 && miss?.why === 'bump' ? mine(level, miss.flies) : [];
    return one ? { key: 'around', colors: { one } } : null;
  },
};
