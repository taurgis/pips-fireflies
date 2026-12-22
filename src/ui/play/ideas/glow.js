/** @file Limited light (from level 11): a line can only be as long as there is light. */

import { redoColor } from './shared.js';

/** @type {import('./index.js').CoachIdea} */
export const glow = {
  name: 'glow',
  uses: (level) => Boolean(level.light),
  messages: {
    nl: {
      ask: 'Teken {redo} een kortere weg.',
      win: 'Net genoeg licht!',
      spent: 'Het licht van {out} was op.',
      shorter: 'Teken {out} een kortere weg.',
    },
    en: {
      ask: 'Draw {redo} a shorter way.',
      win: 'Just enough light!',
      spent: '{out} ran out of light.',
      shorter: 'Draw {out} a shorter way.',
    },
  },
  ask: (level) => ({ key: 'ask', colors: { redo: redoColor(level) } }),
  win: () => ({ key: 'win' }),
  miss: (miss) => (miss.other?.spent ? { key: 'spent', colors: { out: miss.other.color } } : null),
  help: (help, level, miss) => (help.step === 1 && miss?.other?.spent ? { key: 'shorter', colors: { out: miss.other.color } } : null),
};
