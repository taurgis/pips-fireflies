/**
 * @file What makes the old firefly old: round glasses and a white moustache. The
 * firefly itself is `firefly.js`. These ride on it: just before each picture they
 * take over where the board has put its body, so they stay on its nose as it
 * bobs, turns and rises over a lantern.
 */

import { Matrix4 } from 'three';
import { INK } from '../../shared/colors.js';
import { merge, ring, soft, tube } from '../engine/geo.js';
import { plainMaterial } from '../engine/materials.js';
import { createParts } from './shared.js';

/** The glasses stand in front of the eyes and lean back to face the camera. */
const GLASSES = Object.freeze({ x: 0.116, y: 0.265, z: 0.485, radius: 0.092, rim: 0.02, lean: -0.7 });
const WHISKERS = '#fbf7ee';

const stroke = (detail, path, radius, hex) => {
  const colour = soft(hex);
  return tube({
    path,
    steps: detail.tube[0],
    sides: detail.tube[1] - 1,
    radius,
    color: (t, theta, out) => out.copy(colour.light),
  });
};

function face(detail) {
  const { x, y, z, radius, rim, lean } = GLASSES;
  const thin = () => 0.018;
  return merge([1, -1].flatMap((side) => [
    ring({ c: [x * side, y, z], radius, tube: rim, rot: [lean, 0, 0], seg: [4, detail.ring[1]] }, INK),
    // The arm that goes back to where an ear would be.
    stroke(detail, [[(x + radius) * side, y, z], [0.25 * side, 0.22, 0.38], [0.24 * side, 0.18, 0.24]], thin, INK),
    // One half of the bridge, and one half of the moustache with its curl.
    stroke(detail, [[0, y + 0.035, z + 0.005], [0.022 * side, y + 0.02, z]], thin, INK),
    stroke(detail, [[0, 0.05, 0.52], [0.11 * side, -0.01, 0.55], [0.23 * side, -0.02, 0.5], [0.33 * side, 0.07, 0.42]],
      (t) => 0.075 - 0.052 * t, WHISKERS),
  ]));
}

const matrix = new Matrix4();

/**
 * @param {number[]} old the lights that wear them, by their number on the board
 * @param {{ preset?: import('../../contracts.js').QualityPreset }} [options]
 */
export function createOldFaces(old, { preset = 'balanced' } = {}) {
  const parts = createParts({
    preset,
    build: (detail) => ({ face: { geometry: face(detail), material: plainMaterial, max: old.length, ink: true } }),
  });
  parts.prepare();
  parts.begin();
  // Nothing to be seen until they have found their firefly.
  for (let k = 0; k < old.length; k++) parts.add('face', matrix.makeScale(0, 0, 0));
  parts.end();
  const [mesh] = parts.group.children;

  const draw = parts.group.updateMatrixWorld;
  parts.group.updateMatrixWorld = function follow(force) {
    const body = this.parent?.getObjectByName('cast')?.getObjectByName('body');
    if (body) {
      old.forEach((i, k) => {
        if (i < body.count) body.getMatrixAt(i, matrix);
        else matrix.makeScale(0, 0, 0);
        mesh.setMatrixAt(k, matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
    }
    draw.call(this, force);
  };

  return {
    /** Add this to the scene, beside the cast. */
    mesh: parts.group,
    dispose: parts.dispose,
  };
}
