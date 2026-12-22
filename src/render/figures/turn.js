/**
 * @file The die face of a numbered lantern: a pale tile on the front of its glass
 * with one to four dots, laid out as on a die. `lantern.js` places it, so that it
 * jumps and grows with its lantern. A dot that calls swells and turns orange.
 */

import { Color, Matrix4 } from 'three';
import { INK } from '../../shared/colors.js';
import { blob, box, merge, soft } from '../engine/geo.js';
import { plainMaterial } from '../engine/materials.js';
import { lightMaterial } from './glass.js';
import { compose } from './shared.js';

/** Width of the tile, and how far the dots are from its middle. */
const TILE = Object.freeze({ side: 0.5, deep: 0.06, apart: 0.125, dot: 0.064 });
/** Where the tile stands, seen from the foot of the lantern: low on the front of the glass. */
const AT = Object.freeze({ y: 0.96, z: 0.59 });
/** It leans back to face the camera, which looks down at 58 degrees. */
const LEAN = -1.01;
const DOT = new Color(INK);
const CALL = new Color('#ff7a1f');

/** Left and up on the tile, in steps of `apart`, as on a die. */
export const DOTS = Object.freeze({
  1: [[0, 0]],
  2: [[-1, 1], [1, -1]],
  3: [[-1, 1], [0, 0], [1, -1]],
  4: [[-1, 1], [1, 1], [-1, -1], [1, -1]],
});

const tile = (detail) => merge([box(
  { c: [0, 0, 0], size: [TILE.side, TILE.side, TILE.deep], radius: 0.028, detail }, soft('#fff3d6'),
)]);
const dot = (detail) => blob({ c: [0, 0, 0], r: [TILE.dot, TILE.dot, 0.025], seg: detail.small }, '#ffffff');

/** The parts of the die faces, for `createParts`. @param {any} detail @param {number} max lanterns */
export const dieParts = (detail, max) => ({
  die: { geometry: tile(detail), material: plainMaterial, max, ink: true },
  dots: { geometry: dot(detail), material: lightMaterial(), max: max * 4 },
});

const face = new Matrix4();
const local = new Matrix4();
const colour = new Color();

/**
 * @param {{ add(name: string, matrix: Matrix4, colour?: Color): void }} parts
 * @param {{ x: number, z: number, size: number, dots: number, call?: number }} lamp `call`: 0 to 1
 */
export function addDie(parts, { x, z, size, dots, call = 0 }) {
  compose(face, [x, AT.y * size, z + AT.z * size], [LEAN, 0, 0], size * (1 + call * 0.24));
  parts.add('die', face);
  colour.copy(DOT).lerp(CALL, Math.min(1, call));
  for (const [right, up] of DOTS[dots] ?? DOTS[1]) {
    compose(local, [right * TILE.apart, up * TILE.apart, TILE.deep / 2 + 0.012], 0, 1 + call * 0.45);
    parts.add('dots', local.premultiply(face), colour);
  }
}
