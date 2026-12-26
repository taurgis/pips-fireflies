/**
 * @file Lines that may not cross (`level.apart`). Every line has a little fence, and Pip only ever
 * says what a child can do: around it.
 */

import { redoColor } from './shared.js';

/** @type {import('./index.js').CoachIdea} */
export const apart = {
  name: 'apart',
  uses: (level) => Boolean(level.apart),
  messages: {
    nl: {
      ask: 'Over een hekje kan niet. Vlieg met {redo} eromheen.',
      win: 'Mooi eromheen gevlogen!',
      fence: 'Vlieg om het hekje van {other}.',
    },
    en: {
      ask: 'Not over a fence. Take {redo} around it.',
      win: 'All the way around. Lovely!',
      fence: "Fly around {other}'s fence.",
    },
  },
  ask: (level) => ({ key: 'ask', colors: { redo: redoColor(level) } }),
  win: () => ({ key: 'win' }),
};
