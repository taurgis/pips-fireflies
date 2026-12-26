/**
 * @file Ticklish lights on the board: they wear a woolly collar, and two that touch giggle with
 * their eyes shut and little stars around them. The flight is over there. While a line is drawn
 * they giggle too, so that a child sees it coming.
 */

/** Steps before and after a bump in which the two giggle while a line is drawn. */
const AROUND = 0.45;

/** Half of what two that giggle stand apart, side by side, so that both faces can be seen. */
const BESIDE = 0.46;

/** They turn to the child, next to each other. */
function sideBySide(cast, [i, j], [x, z]) {
  const [left, right] = cast.flies[i].x <= cast.flies[j].x ? [i, j] : [j, i];
  Object.assign(cast.flies[left], { x: x - BESIDE, z, turn: 0.35 });
  Object.assign(cast.flies[right], { x: x + BESIDE, z, turn: -0.35 });
}

const giggles = (cast, /** @type {readonly number[]} */ flies) => {
  for (const i of flies) {
    if (cast.flies[i].asleep) continue;
    cast.flies[i].giggle = 1;
    cast.flies[i].light = Math.max(0.6, cast.flies[i].light ?? 1);
  }
};

/** @type {import('../miss.js').MissIdea} */
export const ticklish = {
  name: 'ticklish',
  uses: (level) => Boolean(level.ticklish),
  dress(cast, { flight, s, drawing }) {
    for (const fly of cast.flies) fly.woolly = true;
    for (const bump of flight.bumps) {
      // Drawn over: just around it. In the flight: from the bump on, as it ends there.
      const over = drawing === null && s >= bump.s && bump === flight.bumps[0];
      if (over) sideBySide(cast, bump.flies, bump.at);
      if (over || (drawing !== null && Math.abs(s - bump.s) < AROUND)) giggles(cast, bump.flies);
    }
  },
  stopsAt: (flight) => flight.bumps[0]?.s ?? Infinity,
  miss: (miss) => (miss.why === 'bump' ? (cast) => {
    sideBySide(cast, miss.flies, miss.at);
    giggles(cast, miss.flies);
  } : null),
};
