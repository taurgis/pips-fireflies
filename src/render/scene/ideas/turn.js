/**
 * @file Lanterns that light in turn: each wears its number as the dots of a die.
 * When a lantern had its lights before its turn, the dots of the one that had to
 * go first call, on top of the common picture of that miss (docs/onboarding.md
 * section 6). The order itself is in the Flight.
 */

/** Calls in a second. */
const CALLS = 2;

/** @type {import('../miss.js').MissIdea} */
export const turn = {
  name: 'turn',
  uses: (level) => level.lamps.some((lamp) => lamp.n),
  dress(cast, { level }) {
    cast.lamps.forEach((lamp, k) => {
      lamp.dots = level.lamps[k].n;
    });
  },
  miss(miss) {
    if (miss.why !== 'order' || miss.before === undefined) return null;
    return (cast, { time, calm }) => {
      cast.lamps[miss.before].call = calm ? 0.7 : 0.5 + 0.5 * Math.sin(time * CALLS * Math.PI * 2);
    };
  },
};
