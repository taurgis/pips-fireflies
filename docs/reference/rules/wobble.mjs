// A shaky finger: how often does the right plan still win when the aim is off and the hand trembles?
import { extend, length, smooth } from './path.mjs';
import { play } from './rules.mjs';

/** The line through these points, as the game would draw it. */
export const draw = (level, from, via) => {
  const path = [from.slice()];
  for (const v of via) extend(level, path, v);
  return smooth(level, path);
};

/** `rules` is the `play` to use: that of ../ideas/rules.mjs for levels with an idea.
 *  @returns {number} the share of `tries` in which the plan wins; `off` is how far a stop is missed at most */
export function wobble(level, off, tries = 300, seed = 7, rules = play) {
  let s = seed;
  const shift = () => { s = (s * 16807) % 2147483647; return (s / 2147483647) * 2 - 1; };
  let won = 0;
  for (let n = 0; n < tries; n++) {
    const paths = level.flies.map((fly, i) => {
      const raw = [fly.at.slice()]; let from = fly.at;
      for (const v of level.plan[i]) {
        const to = [v[0] + shift() * off, v[1] + shift() * off];
        for (let q = 1; q <= 8; q++) {
          extend(level, raw, [from[0] + ((to[0] - from[0]) * q) / 8 + shift() * 0.15, from[1] + ((to[1] - from[1]) * q) / 8 + shift() * 0.15]);
        }
        from = to;
      }
      return smooth(level, raw);
    });
    if (rules(level, paths).ok && (!level.light || paths.every((p) => length(p) <= level.light))) won += 1;
  }
  return won / tries;
}
