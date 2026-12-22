/**
 * @file Two of one colour (from level 21): a lantern that shows the same shape
 * twice wants two lights of that colour together (docs/onboarding.md section 6).
 */

/** @typedef {import('../../../contracts.js').Level} Level */

/** The colour that lantern `lamp` wants twice, or undefined. */
const twice = (/** @type {Level} */ level, /** @type {number|undefined} */ lamp) => {
  const needs = level.lamps[lamp]?.needs ?? [];
  return needs.find((color, i) => needs.indexOf(color) !== i);
};

/** The colour of the level's first lantern of this kind: the one its lesson is about. */
const taught = (/** @type {Level} */ level) => twice(level, level.lamps.findIndex((_, k) => twice(level, k)));

/** The same line for each colour, with the name of its shape. */
const perColor = (/** @type {(shapes: string) => string} */ line, /** @type {Record<string, string>} */ shapes) => Object
  .fromEntries(Object.entries(shapes).map(([color, name]) => [color, line(name)]));

const TWO_NL = perColor((name) => `Twee ${name}. Dus twee keer {one}.`,
  { yellow: 'sterren', blue: 'druppels', red: 'hartjes', green: 'vierkantjes' });
const TWO_EN = perColor((name) => `Two ${name}. So {one} twice.`,
  { yellow: 'stars', blue: 'drops', red: 'hearts', green: 'squares' });

/** "Two stars. So Yellow twice.", in the lantern's colour. */
const two = (/** @type {import('../../../contracts.js').Color} */ color, /** @type {string} */ under) => (
  { key: `${under}.${color}`, colors: { one: color } });

/** @type {import('./index.js').CoachIdea} */
export const twins = {
  name: 'twins',
  uses: (level) => Boolean(taught(level)),
  messages: {
    nl: {
      ask: TWO_NL,
      win: 'Twee keer {one}. Knap!',
      miss: { ...TWO_NL, late: 'De een was er al. De ander nog niet.' },
      help: { one: 'Welk lichtje kan hier nog bij?' },
    },
    en: {
      ask: TWO_EN,
      win: '{one} twice. Clever!',
      miss: { ...TWO_EN, late: 'One was there. The other was not.' },
      help: { one: 'Which light can join here too?' },
    },
  },
  ask: (level) => two(taught(level), 'ask'),
  win: (level) => ({ key: 'win', colors: { one: taught(level) } }),
  // Only about its own lantern: a third colour that never came is for the common words.
  miss(miss, level) {
    const color = twice(level, miss.lamp);
    if (!color) return null;
    if (miss.why === 'alone') return miss.other?.color === color ? two(color, 'miss') : null;
    return miss.why === 'late' && miss.first?.color === miss.other?.color ? { key: 'miss.late' } : null;
  },
  help: (help, level) => (help.step === 1 && twice(level, help.lamp) ? { key: 'help.one' } : null),
};
