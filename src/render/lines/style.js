/**
 * @file How a line looks, in one place: change it here and the board stays as
 * it is. Sizes are in world units; the board is 8 wide. The pictures are worked
 * out in `ribbon.js`, the points are put into buffers by `lines.js`.
 */

import { INK } from '../../shared/colors.js';

export const LINE = Object.freeze({
  /** Half the width of the ribbon: narrow where it leaves its firefly, full after `grow` steps. */
  ribbon: Object.freeze({ start: 0.075, full: 0.14, grow: 1.6 }),
  /** The round knob at the end, where a finger takes the line further. `flow`: how softly the ribbon runs into it. */
  knob: Object.freeze({ radius: 0.27, flow: 0.22 }),
  /** The dark edge that keeps a line readable on snow as well as in the cave. */
  edge: Object.freeze({ width: 0.05, color: INK }),
  /** Half the size of the light's own shape, at every step of flying and on the knob. */
  mark: Object.freeze({ step: 0.15, knob: 0.215 }),
  /** The soft light around a line: how far it reaches, and how strong it is on dark ground and on snow. */
  glow: Object.freeze({ reach: 0.46, dark: 0.62, light: 0.55 }),
  /** Light that runs through the ribbon to its end: one wave in `length` steps, `speed` steps a second. */
  wave: Object.freeze({ length: 3, speed: 0.9 }),
  /** Where lines may not cross: a pale fence along both sides, `gap` from the edge, with a post every `post` steps. */
  fence: Object.freeze({ gap: 0.05, width: 0.055, post: 0.5, wide: 0.1, tall: 0.055, color: '#fff4d6' }),
  /** A line that is not yet the child's own: thin dashes, paler by this much, without shapes or knob. */
  pale: Object.freeze({ on: 0.3, off: 0.22, half: 0.06, edge: 0.035, toWhite: 0.45 }),
});
