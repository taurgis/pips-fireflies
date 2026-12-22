/**
 * @file Three colours (from level 81): a lantern with three panes wants all
 * three together (docs/onboarding.md section 6).
 */

/** @typedef {import('../../../contracts.js').Level} Level */

const triple = (/** @type {Level} */ level, /** @type {number|undefined} */ lamp) => level.lamps[lamp]?.needs.length > 2;

/** @type {import('./index.js').CoachIdea} */
export const three = {
  name: 'three',
  uses: (level) => level.lamps.some((_, k) => triple(level, k)),
  messages: {
    nl: {
      ask: 'Deze lantaarn wil er drie.',
      win: 'Alle drie samen. Knap!',
      miss: { late: '{other} was nog hier. Alle drie samen!' },
      help: { which: 'Welke drie horen bij deze lantaarn?' },
    },
    en: {
      ask: 'This lantern wants three.',
      win: 'All three together. Clever!',
      miss: { late: '{other} was still here. All three together!' },
      help: { which: 'Which three belong to this lantern?' },
    },
  },
  ask: () => ({ key: 'ask' }),
  win: () => ({ key: 'win' }),
  // A colour that never came is said by the common words, which name it and "three".
  miss: (miss, level) => (miss.why === 'late' && triple(level, miss.lamp)
    ? { key: 'miss.late', colors: { other: miss.other.color } } : null),
  help: (help, level) => (help.step === 1 && triple(level, help.lamp) ? { key: 'help.which' } : null),
};
