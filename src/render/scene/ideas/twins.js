/**
 * @file Two of one colour on the board. The lantern's glass and its little board
 * already show the same shape twice; this adds what makes it two lights: while
 * one of them is there, the empty half of that colour calls for the other. So at
 * a miss one shape is full and the second one blinks (docs/onboarding.md
 * section 6). No figure and no sign of its own.
 */

/** A lantern that wants a colour twice. @param {{ needs: string[] }} lamp */
const doubled = ({ needs }) => new Set(needs).size < needs.length;

/** As much as `figures/` shows a light as having been there. */
const THERE = 0.05;

/** @type {import('./index.js').BoardIdea} */
export const twins = {
  name: 'twins',
  uses: (level) => level.lamps.some(doubled),
  dress(cast, { level, time, calm }) {
    const call = calm ? 0.45 : 0.35 + 0.3 * Math.sin(time * 6);
    cast.lamps.forEach((lamp, k) => {
      if (lamp.lit || !doubled(level.lamps[k])) return;
      const full = lamp.needs.map((_, side) => (lamp.had?.[side] ?? 0) > THERE);
      const waits = lamp.needs.map((color, side) => !full[side]
        && lamp.needs.some((other, j) => other === color && full[j]));
      if (waits.some(Boolean)) lamp.blink = waits.map((wait) => (wait ? call : 0));
    });
  },
};
