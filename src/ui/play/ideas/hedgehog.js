/**
 * @file The sleeping hedgehog (from level 31): two lights at once wake it. Pip
 * never says "not together" here, he says "around" (docs/onboarding.md section 6).
 */

import { redoColor } from './shared.js';

/** @type {import('./index.js').CoachIdea} */
export const hedgehog = {
  name: 'hedgehog',
  uses: (level) => Boolean(level.sleepers?.length),
  messages: {
    nl: {
      ask: 'Laat {redo} om de egel vliegen.',
      win: 'Hij slaapt nog. Knap!',
      woke: 'Oei, twee lichtjes zijn te fel! De egel is wakker.',
      around: 'Laat {one} om de egel vliegen.',
    },
    en: {
      ask: 'Take {redo} around the hedgehog.',
      win: 'Still asleep. Nicely done!',
      woke: 'Oh, two lights are too bright! The hedgehog woke up.',
      around: 'Take {one} around the hedgehog.',
    },
  },
  ask: (level) => ({ key: 'ask', colors: { redo: redoColor(level) } }),
  win: () => ({ key: 'win' }),
  miss: (miss) => (miss.why === 'wake' ? { key: 'woke' } : null),
  help: (help, level, miss) => (help.step === 1 && miss?.why === 'wake' && miss.flies
    ? { key: 'around', colors: { one: level.flies[miss.flies[0]].color } } : null),
};
