/**
 * @file The mirror: a shining strip down the middle of the board, flat on the
 * ground and under the lines. Pale glass with a bright rim and a thin ink edge,
 * so that it shows on snow as well as at night, and pairs of slanting streaks,
 * the usual sign for something that shines. One mesh.
 */

import {
  BufferAttribute, BufferGeometry, Color, DoubleSide, Mesh, MeshBasicMaterial,
} from 'three';
import { INK } from '../../shared/colors.js';

/** Half the width of the glass, the width of its rim and of the ink, and the height over the ground. */
const STRIP = Object.freeze({ half: 0.22, rim: 0.05, ink: 0.03, y: 0.02 });
/** Units between two pairs of streaks, and how strong the strip is while nothing calls it. */
const EVERY = 1.3;
const QUIET = 0.75;
const GLASS = '#bfe6ff';
const SHINE = '#ffffff';

/** The corners of all the flat pieces, two triangles each. @param {number} long half the length */
function pieces(long) {
  const { half, rim, ink, y } = STRIP;
  const positions = [];
  const colors = [];
  const tone = new Color();
  const quad = (/** @type {number[][]} */ [a, b, c, d], /** @type {string} */ color, /** @type {number} */ alpha) => {
    tone.set(color);
    for (const [x, z] of [a, b, c, a, c, d]) {
      positions.push(x, y, z);
      colors.push(tone.r, tone.g, tone.b, alpha);
    }
  };
  const band = (/** @type {number} */ from, /** @type {number} */ to, color, alpha) => quad(
    [[from, -long], [to, -long], [to, long], [from, long]], color, alpha);
  band(-half, half, GLASS, 0.55);
  for (const side of [-1, 1]) {
    band(side * half, side * (half + rim), SHINE, 1);
    band(side * (half + rim), side * (half + rim + ink), INK, 0.7);
  }
  // Two slanting streaks, the second one thinner.
  for (let z = -long + 0.6; z < long - 0.4; z += EVERY) {
    for (const [off, thick] of [[0, 0.12], [0.22, 0.06]]) {
      quad([[-half, z + off + 0.22], [half, z + off - 0.22], [half, z + off - 0.22 + thick], [-half, z + off + 0.22 + thick]], SHINE, 0.95);
    }
  }
  return { positions, colors };
}

/** @param {number} h the length of the board */
export function createStrip(h) {
  const { positions, colors } = pieces(h / 2);
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3));
  geometry.setAttribute('color', new BufferAttribute(new Float32Array(colors), 4));
  const material = new MeshBasicMaterial({
    vertexColors: true, transparent: true, opacity: QUIET, depthWrite: false, toneMapped: false, side: DoubleSide,
  });
  const mesh = new Mesh(geometry, material);
  mesh.name = 'mirror';
  // Before the lines, their glow and the marks, which all lie on it.
  mesh.renderOrder = 0.2;

  return {
    /** Add this to the scene. */
    mesh,
    /** @param {number} call 0 to 1: it lights up and swells */
    set(call) {
      material.opacity = QUIET + (1 - QUIET) * call;
      mesh.scale.x = 1 + call * 0.35;
    },
    dispose() {
      geometry.dispose();
      material.dispose();
    },
  };
}
