/**
 * @file The mirror (from level 71): one light flies the line of another with
 * left and right swapped, and nobody draws it (docs/onboarding.md section 6).
 */

/** @typedef {import('../../../contracts.js').Level} Level */

const reflected = (/** @type {Level} */ level, /** @type {number|undefined} */ fly) => level.flies[fly]?.mirrors !== undefined;

/** The lantern wants the colour of a light that is not drawn. */
const needsOther = (/** @type {Level} */ level, /** @type {number|undefined} */ lamp) => (
  Boolean(level.lamps[lamp]?.needs.some((color) => level.flies.some((fly, i) => fly.color === color && reflected(level, i)))));

/** @type {import('./index.js').CoachIdea} */
export const mirror = {
  name: 'mirror',
  uses: (level) => level.flies.some((fly) => fly.mirrors !== undefined),
  messages: {
    nl: {
      ask: 'Kijk waar de ander vliegt.',
      win: 'Knap gespiegeld!',
      miss: 'Kijk waar de ander vliegt.',
      help: { other: 'Waar vliegt de ander dan?' },
    },
    en: {
      ask: 'Watch where the other one flies.',
      win: 'Nicely mirrored!',
      miss: 'Watch where the other one flies.',
      help: { other: 'Where does the other one go?' },
    },
  },
  ask: () => ({ key: 'ask' }),
  win: () => ({ key: 'win' }),
  // Only when the light that cannot be drawn is the one that came too late or not at all.
  miss: (miss, level) => (reflected(level, miss.other?.fly) ? { key: 'miss' } : null),
  help: (help, level) => (help.step === 1 && needsOther(level, help.lamp) ? { key: 'help.other' } : null),
};
