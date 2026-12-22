/**
 * @file The sleepyhead (from level 51): it only sets off when another light
 * flies past its bed (docs/onboarding.md section 6).
 */

/** @type {import('./index.js').CoachIdea} */
export const sleepyhead = {
  name: 'sleepyhead',
  uses: (level) => level.flies.some((fly) => fly.asleep),
  messages: {
    nl: {
      ask: 'Vlieg langs het bedje.',
      win: 'Goedemorgen, slaapkop!',
      miss: { abed: 'Hij slaapt nog. Vlieg langs zijn bedje.' },
      help: { who: 'Wie vliegt langs het bedje?' },
    },
    en: {
      ask: 'Fly past the little bed.',
      win: 'Good morning, sleepyhead!',
      miss: { abed: 'Still asleep. Fly past the bed!' },
      help: { who: 'Who flies past the bed?' },
    },
  },
  ask: () => ({ key: 'ask' }),
  win: () => ({ key: 'win' }),
  miss: (miss) => (miss.why === 'abed' ? { key: 'miss.abed' } : null),
  // Help points at the bed while it is forgotten, and the words ask about it.
  help: (help) => (help.step === 1 && help.bed !== undefined ? { key: 'help.who' } : null),
};
