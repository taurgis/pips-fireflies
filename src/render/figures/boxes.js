/** @file One instanced box per item: what every stand-in figure is made of. */

import { BoxGeometry, Color, InstancedMesh, MeshBasicMaterial, Object3D } from 'three';

/** @param {number} max @param {[number, number, number]} size */
export function createBoxes(max, size) {
  const mesh = new InstancedMesh(new BoxGeometry(...size), new MeshBasicMaterial(), max);
  mesh.frustumCulled = false;
  const dummy = new Object3D();
  const colour = new Color();
  return {
    mesh,
    /** @param {number} i @param {{ x: number, z: number, color?: string }} item */
    set(i, { x, z, color = '#ffffff' }) {
      dummy.position.set(x, size[1] / 2, z);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      mesh.setColorAt(i, colour.set(color));
      mesh.instanceMatrix.needsUpdate = true;
      mesh.instanceColor.needsUpdate = true;
    },
    /** @param {number} count how many of them are shown */
    show(count) {
      mesh.count = count;
    },
    dispose() {
      mesh.geometry.dispose();
      mesh.material.dispose();
      mesh.dispose();
    },
  };
}
