/** @file The colour flower (from level 141): a light that flies over it takes its colour. */

import { redoColor } from './shared.js';

/** The flower that gives the colour this miss asks for, or undefined. */
const bloom = (level, miss) => (miss?.why === 'alone' && miss.other
  ? level.flowers.find((flower) => flower.color === miss.other.color) : undefined);

/** @type {import('./index.js').CoachIdea} */
export const flower = {
  name: 'flower',
  uses: (level) => Boolean(level.flowers?.length),
  messages: {
    nl: {
      ask: 'Vlieg {redo} over de bloem.',
      win: {
        yellow: '{redo} werd geel!', blue: '{redo} werd blauw!', red: '{redo} werd rood!', green: '{redo} werd groen!',
      },
      over: 'Vlieg {one} over de bloem.',
    },
    en: {
      ask: 'Fly {redo} over the flower.',
      win: {
        yellow: '{redo} turned yellow!', blue: '{redo} turned blue!', red: '{redo} turned red!', green: '{redo} turned green!',
      },
      over: 'Fly {one} over the flower.',
    },
  },
  ask: (level) => ({ key: 'ask', colors: { redo: redoColor(level) } }),
  win: (level) => ({ key: `win.${level.flowers[0].color}`, colors: { redo: redoColor(level) } }),
  help: (help, level, miss) => (help.step === 1 && bloom(level, miss)
    ? { key: 'over', colors: { one: level.flies[miss.other.fly].color } } : null),
};
