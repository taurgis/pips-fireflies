/** A lantern of three colours shows all three panes to the camera, in the order of its little board. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Matrix4, Vector3 } from 'three';
import { createLanterns } from '../../../src/render/figures/lantern.js';

/** Towards the camera, which looks down at 58 degrees. */
const CAMERA = new Vector3(0, 0.848, 0.53);
/** The screen's up, seen by that camera. */
const UP = new Vector3(0, 0.53, -0.848);

/** For each pane: how much of the screen it covers, and where its middle is from that of the glass. */
function panes(lanterns) {
  const mesh = lanterns.mesh.getObjectByName('thirds');
  const { index, attributes: { position } } = mesh.geometry;
  const count = index ? index.count : position.count;
  const matrix = new Matrix4();
  const corner = [new Vector3(), new Vector3(), new Vector3()];
  return Array.from({ length: mesh.count }, (_, k) => {
    mesh.getMatrixAt(k, matrix);
    matrix.setPosition(0, 0, 0);
    let area = 0;
    const middle = new Vector3();
    for (let i = 0; i < count; i += 3) {
      corner.forEach((v, j) => v.fromBufferAttribute(position, index ? index.getX(i + j) : i + j).applyMatrix4(matrix));
      const [a, b, c] = corner;
      const centre = a.clone().add(b).add(c).divideScalar(3);
      const seen = b.clone().sub(a).cross(c.clone().sub(a)).dot(CAMERA) / 2;
      if (seen <= 0) continue;
      area += seen;
      middle.addScaledVector(centre, seen);
    }
    middle.divideScalar(area);
    return { area, across: middle.x, up: middle.dot(UP) };
  });
}

test('three panes each take a third of what is seen, left, below and right', () => {
  const lanterns = createLanterns(1);
  lanterns.set(0, { x: 1, z: -2, needs: ['yellow', 'blue', 'red'] });
  const [first, second, third] = panes(lanterns);
  const all = first.area + second.area + third.area;
  for (const pane of [first, second, third]) assert.ok(pane.area / all > 0.3, `${pane.area / all}`);
  // The order of the shapes under it.
  assert.ok(first.across < -0.1 && Math.abs(second.across) < 0.01 && third.across > 0.1);
  assert.ok(second.up < first.up && second.up < third.up);
  lanterns.dispose();
});
