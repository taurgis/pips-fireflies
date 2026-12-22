/**
 * @file The old firefly (from level 101): it flies its own round, so a child has
 * to fit in with it (docs/onboarding.md section 6).
 */

import { REACH } from '../coach-lines.js';

/** @typedef {import('../../../contracts.js').Level} Level */

/** Whether light `i` is the old firefly. */
const old = (/** @type {Level} */ level, /** @type {number|undefined} */ i) => Boolean(level.flies[i]?.route);

/** Whether the old firefly comes by lantern `lamp`. */
const comes = (/** @type {Level} */ level, /** @type {number} */ lamp) => {
  const [x, z] = level.lamps[lamp].at;
  return level.flies.some((fly) => fly.route?.some(([px, pz]) => Math.hypot(px - x, pz - z) < REACH));
};

/** @type {import('./index.js').CoachIdea} */
export const round = {
  name: 'round',
  uses: (level) => level.flies.some((fly) => fly.route),
  messages: {
    nl: {
      ask: 'Wacht op de oude vuurvlieg.',
      win: 'Precies op tijd. Knap!',
      miss: {
        early: 'Wacht op de oude vuurvlieg.',
        late: 'De oude vuurvlieg was er al. Korter?',
        never: 'De oude vuurvlieg komt hier niet langs.',
      },
      help: { when: 'Wanneer komt de oude vuurvlieg hier?' },
    },
    en: {
      ask: 'Wait for the old firefly.',
      win: 'Just in time. Clever!',
      miss: {
        early: 'Wait for the old firefly.',
        late: 'The old firefly was there. Shorter way?',
        never: 'The old firefly never comes here.',
      },
      help: { when: 'When does the old firefly come here?' },
    },
  },
  ask: () => ({ key: 'ask' }),
  win: () => ({ key: 'win' }),
  miss(miss, level) {
    if (miss.why === 'late' && old(level, miss.other?.fly)) return { key: 'miss.early' };
    if (miss.why === 'late' && old(level, miss.first?.fly)) return { key: 'miss.late' };
    return miss.why === 'alone' && old(level, miss.other?.fly) ? { key: 'miss.never' } : null;
  },
  // Only when the last miss was about the old one, and it comes to the lantern that help points at.
  help: (help, level, miss) => (help.step === 1 && comes(level, help.lamp)
    && (old(level, miss?.first?.fly) || old(level, miss?.other?.fly)) ? { key: 'help.when' } : null),
};
