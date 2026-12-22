/**
 * @file The shapes at lights and lanterns, in one mesh over everything else: the
 * shape on a firefly's light, the little board under a lantern that shows what
 * it wants, the shape in a flower and the hand of a lesson.
 *
 * On a lantern's board a hollow shape is wanted, a filled one has been there,
 * and a burning lantern has a pale board with a tick. That reads without colour.
 */

import { Color } from 'three';
import { INK } from '../../shared/colors.js';
import { lightHex, lightName } from '../figures/shared.js';
import { SHAPE_OF } from './atlas.js';
import { createQuads } from './quads.js';

/** A board stands this far down the screen from its lantern. */
const BOARD = Object.freeze({ z: 0.92, y: 0.16, h: 0.58, step: 0.44, sign: 0.46 });
const BOARD_DARK = '#8fa6c4';
const BOARD_LIT = '#fff6cf';
const TICK = '#3fbf6a';
const white = new Color('#ffffff');
const tint = new Color();

export function createSigns() {
  const quads = createQuads({ capacity: 64, name: 'signs', order: 10, material: { depthTest: false } });
  const shape = (color) => SHAPE_OF[lightName(color)] ?? 'star';

  /** A rounded board `width` long: two half discs and a straight middle. */
  function board(x, y, z, width, color, alpha) {
    const h = BOARD.h;
    const end = h / 2;
    const flat = { y, z, h, color, alpha, face: true };
    quads.add('disc', { ...flat, x: x - width / 2 + end / 2, w: end, part: [0, 0.5] });
    quads.add('disc', { ...flat, x: x + width / 2 - end / 2, w: end, part: [0.5, 1] });
    quads.add('disc', { ...flat, x, w: width - h, part: [0.49, 0.51] });
  }

  return {
    group: quads.mesh,
    begin: quads.begin,
    end: quads.end,
    /**
     * The shape of a light's colour, on its tail (`tailOf` of the fireflies).
     * @param {{ x: number, y: number, z: number }} at @param {string} color
     */
    light({ x, y, z }, color) {
      quads.add(shape(color), { x, y: y + 0.22, z, w: 0.46, face: true });
    },
    /**
     * The board under a lantern. `had[k]`: whether light k has been there.
     * `blink[k]`: 0 to 1, the missing shape calls. `alpha`: see-through, while
     * something passes under it.
     * @param {{ x: number, z: number, needs: string[], had?: number[], lit?: number,
     *           blink?: number[], alpha?: number }} lamp
     */
    lamp({ x, z, needs, had, lit = 0, blink, alpha = 1 }) {
      const burns = lit > 0.5;
      const places = needs.length + (burns ? 1 : 0);
      const width = places * BOARD.step + 0.22;
      const at = z + BOARD.z;
      board(x, BOARD.y, at, width, burns ? BOARD_LIT : INK, alpha);
      if (!burns) board(x, BOARD.y, at, width - 0.07, BOARD_DARK, 0.18 * alpha);
      const first = x - ((places - 1) * BOARD.step) / 2;
      needs.forEach((color, k) => {
        const full = burns || (had?.[k] ?? 0) > 0.05;
        const call = blink?.[k] ?? 0;
        quads.add(/** @type {any} */ (full ? shape(color) : `${shape(color)}-hollow`), {
          x: first + k * BOARD.step, y: BOARD.y + 0.01, z: at, w: BOARD.sign * (1 + call * 0.45),
          color: full ? lightHex(color) : tint.set(lightHex(color)).lerp(white, 0.3), alpha, face: true,
        });
      });
      if (!burns) return;
      const spot = { x: first + needs.length * BOARD.step, y: BOARD.y + 0.01, z: at, alpha, face: true };
      quads.add('disc', { ...spot, w: 0.44, color: TICK });
      quads.add('tick', { ...spot, w: 0.34 });
    },
    /** The shape in the middle of a flower. */
    flower({ x, z, color }) {
      quads.add(shape(color), { x, y: 0.26, z, w: 0.4, color: lightHex(color), face: true });
    },
    /**
     * The hand of a lesson, its finger on `(x, z)`. `press`: 0 to 1, down on the glass.
     * @param {{ x: number, z: number, press?: number }} at
     */
    hand({ x, z, press = 0 }) {
      const size = 1.5 - press * 0.16;
      // The tip of the finger is left of and above the middle of the drawing.
      quads.add('hand', { x: x + size * 0.07, y: 0.5, z: z + size * 0.43 * 0.85, w: size, face: true });
    },
    dispose: quads.dispose,
  };
}
