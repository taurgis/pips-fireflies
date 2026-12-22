/**
 * @file In turn (from level 121): the dots on a lantern say when it may light
 * (docs/onboarding.md section 6).
 */

/** @typedef {import('../../../contracts.js').Level} Level */

/** The line that sends the child to the lantern with `n` dots, or null. */
const first = (/** @type {number|undefined} */ n) => (n >= 1 && n <= 3 ? { key: `miss.${n}` } : null);

/** @type {import('./index.js').CoachIdea} */
export const turn = {
  name: 'turn',
  uses: (level) => level.lamps.some((lamp) => lamp.n),
  messages: {
    nl: {
      ask: 'Eerst de lantaarn met één stip.',
      win: 'Netjes op volgorde. Knap!',
      miss: {
        1: 'Eerst de lantaarn met één stip.',
        2: 'Nu eerst de lantaarn met twee stippen.',
        3: 'Nu eerst de lantaarn met drie stippen.',
      },
      help: { start: 'Begin bij de lantaarn met één stip.' },
    },
    en: {
      ask: 'First the lantern with one dot.',
      win: 'All in order. Clever!',
      miss: {
        1: 'First the lantern with one dot.',
        2: 'First the lantern with two dots.',
        3: 'First the lantern with three dots.',
      },
      help: { start: 'Start at the lantern with one dot.' },
    },
  },
  ask: () => ({ key: 'ask' }),
  win: () => ({ key: 'win' }),
  miss: (miss, level) => (miss.why === 'order' ? first(level.lamps[miss.before]?.n) : null),
  help: (help, level) => (help.step === 1 && level.lamps[help.lamp].n === 1 ? { key: 'help.start' } : null),
};
