/** The fullest board in figures, and what a renderer would be asked to draw for it. */

import { MAX_POINTS, STEP } from '../../../src/core/path.js';
import { createCast } from '../../../src/render/figures/cast.js';
import { actorInk, sceneInk } from '../../../src/render/engine/materials.js';

const COLOURS = ['yellow', 'blue', 'red', 'green'];

/** A line of the most points there can be, wandering over the board. @returns {[number, number][]} */
export function fullPath(i) {
  const out = [[-3 + i * 2, 4]];
  for (let n = 1; n < MAX_POINTS; n++) {
    const [x, z] = out[n - 1];
    const angle = -Math.PI / 2 + Math.sin(n / 17 + i) * 2.4;
    out.push([x + Math.cos(angle) * STEP, z + Math.sin(angle) * STEP]);
  }
  return out;
}

/** Four lights, four burning lanterns with rings, one hedgehog and one flower. */
export const fullState = () => ({
  flies: COLOURS.map((color, i) => ({ x: -3 + i * 2, z: 4, color, ask: 1, asleep: i === 3, light: i === 3 ? 0 : 1 })),
  lamps: COLOURS.map((color, i) => ({
    x: -3 + i * 2, z: -2, needs: [color, COLOURS[(i + 1) % 4]], had: [1, 0], lit: i % 2, ring: { color, left: 0.6 },
  })),
  sleepers: [{ x: -1, z: 1 }],
  flowers: [{ x: 2, z: 1, color: 'red' }],
  circle: { x: 0, z: 0 },
  hand: { x: 1, z: 2 },
});

export function fullCast(preset) {
  const cast = createCast({ preset });
  cast.set(fullState());
  return cast;
}

/**
 * Draw calls and triangles of these objects, with the shadow and ink passes. The
 * engine is `fresh`, so figures keep their line at every quality, and on a dark
 * floor the light edge round them is one more draw of it: counted here as such,
 * which is the most a level can take.
 * @param {any[]} roots @param {{ shadows: boolean, sceneInk: boolean }} settings
 */
export function workload(roots, { shadows, sceneInk: scenery }) {
  let calls = 0;
  let triangles = 0;
  const visit = (object) => {
    if (!object.visible) return;
    if (object.isMesh) {
      const count = object.isInstancedMesh ? object.count : 1;
      const figure = object.material === actorInk;
      const inked = figure || (object.material === sceneInk && scenery);
      if (count > 0 && (!object.userData.ink || inked)) {
        const edged = figure && object.userData.edge !== false;
        const passes = edged || (!object.userData.ink && object.castShadow && shadows) ? 2 : 1;
        const geometry = object.geometry;
        const drawn = Math.min(geometry.drawRange.count, geometry.index?.count ?? geometry.attributes.position.count);
        calls += passes;
        triangles += (drawn / 3) * count * passes;
      }
    }
    object.children.forEach(visit);
  };
  roots.forEach(visit);
  return { calls, triangles };
}
