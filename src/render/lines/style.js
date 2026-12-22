/**
 * @file How a line looks, in one place: change it here and the board stays as
 * it is. Widths are in world units; the board is 8 wide.
 */

import { INK } from '../../shared/colors.js';

export const LINE = Object.freeze({
  /** The dark edge that keeps a line readable on snow as well as in the cave. */
  edge: Object.freeze({ width: 0.36, color: INK }),
  /** The light's own colour inside it. */
  core: Object.freeze({ width: 0.23 }),
  /** Both ends of a line are round, in this many segments for half a circle. */
  endSegments: 6,
  /** One white dot for every unit of flying. */
  dot: Object.freeze({ radius: 0.062, color: '#ffffff' }),
  /** A line that is not yet the child's own: dashed, and paler by this much. */
  pale: Object.freeze({ on: 0.3, off: 0.22, toWhite: 0.2, edgeToWhite: 0.12 }),
});
