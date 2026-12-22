/**
 * The ten places of a part: their roles in the two rhythms, and what each role asks
 * (docs/level-plan.md section 2).
 */

/** @typedef {import('../../src/contracts.js').Role} Role */

/** Odd parts use the first rhythm, even parts the second. */
export const RHYTHMS = Object.freeze(/** @type {Role[][]} */ ([
  ['show', 'use', 'twist', 'breather', 'stretch', 'sly', 'breather', 'mix', 'peak', 'feast'],
  ['show', 'use', 'sly', 'stretch', 'breather', 'twist', 'mix', 'breather', 'peak', 'feast'],
]));

export const roleOf = (/** @type {number} */ id) => RHYTHMS[(Math.ceil(id / 10) - 1) % 2][(id - 1) % 10];

/** `first` and `last`: the tries in part 1 and in part 20, in between they grow evenly. */
const ROLES = Object.freeze({
  show: { lights: [2, 3], lamps: [1, 2], first: [1, 1], last: [1, 1] },
  use: { lights: [2, 3], lamps: [1, 2], first: [1, 2.2], last: [1, 2.2] },
  twist: { lights: [2, 4], lamps: [2, 3], first: [1.6, 3], last: [1.6, 5.2] },
  breather: { lights: [2, 3], lamps: [2, 3], first: [1, 2.2], last: [1, 2.2] },
  stretch: { lights: [2, 4], lamps: [2, 3], first: [1.8, 3.2], last: [1.8, 5.8] },
  sly: { lights: [2, 4], lamps: [2, 3], first: [1.8, 3.4], last: [1.8, 6.2] },
  mix: { lights: [2, 4], lamps: [2, 3], first: [1.8, 3.2], last: [1.8, 5.8] },
  peak: { lights: [2, 4], lamps: [2, 4], first: [2.6, 4.2], last: [5, 8.2] },
  feast: { lights: [2, 4], lamps: [2, 4], first: [1, 2.2], last: [1, 2.2] },
});

/** What a role asks in a part. Parts 1 and 2 may stay under the lower limit of the tries. */
export function rangeOf(/** @type {Role} */ role, /** @type {number} */ part) {
  const { lights, lamps, first, last } = ROLES[role];
  const t = (part - 1) / 19;
  const tries = first.map((value, i) => value + (last[i] - value) * t);
  if (part <= 2) tries[0] = 1;
  return { lights, lamps, tries };
}

export const dotsOf = (/** @type {number} */ tries) => (tries <= 1.5 ? 1 : tries <= 3.5 ? 2 : 3);

/** The roles whose obvious plan has to fail from part 3 on. */
export const THINKS = Object.freeze(['sly', 'peak']);
