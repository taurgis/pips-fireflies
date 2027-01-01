/** @file How the figures of the start screen and the jars come in. */

export const clamp = (x) => Math.min(1, Math.max(0, x));
export const easeOut = (x) => 1 - (1 - clamp(x)) ** 3;
/** Past its size and back, for something that pops up. */
export const pop = (x) => {
  const k = clamp(x) - 1;
  return 1 + 2.7 * k * k * k + 1.7 * k * k;
};
