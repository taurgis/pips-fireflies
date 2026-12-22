/** Roofs, cave and clouds: what a child has to see at first sight. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Color, Vector3 } from 'three';
import { freeScenery, placeFor } from '../../../src/render/places/index.js';

const ROCKS = [[-1.5, 3.5, 0.8], [1.5, 0.5, 0.8], [0, -3, 0.8], [3, 2, 3, 3.6, 0.3], [-3, 2, -3, 3.6, 0.3], [-0.8, -0.4, 0.8, -0.4, 0.3]];
const luminance = ({ r, g, b }) => 0.2126 * r + 0.7152 * g + 0.0722 * b;

function firstMesh(object) {
  let found = null;
  object.traverse((node) => {
    if (node.isMesh && !found && !node.userData.ink) found = node;
  });
  return found;
}

/** The middle brightness of the corners that `wanted` picks. */
function middle(mesh, wanted) {
  const { color, position } = mesh.geometry.attributes;
  const point = new Vector3();
  const found = [];
  for (let i = 0; i < position.count; i++) {
    if (wanted(point.fromBufferAttribute(position, i))) found.push(luminance(new Color().fromBufferAttribute(color, i)));
  }
  return found.sort((a, b) => a - b)[found.length >> 1];
}

for (const name of ['roofs', 'cave', 'clouds']) {
  test(`${name} shows in grey where a line may go`, () => {
    const place = placeFor(name).build('balanced');
    const rocks = placeFor(name).rocks(ROCKS, 'balanced');
    const free = middle(firstMesh(place), ({ x, z }) => Math.abs(x) < 3.5 && Math.abs(z) < 4.7);
    const blocked = middle(firstMesh(rocks), ({ y }) => y > 0.2);
    const apart = Math.max(free, blocked) / Math.min(free, blocked);
    assert.ok(apart > 1.8, `ground ${free.toFixed(2)}, obstacles ${blocked.toFixed(2)}`);
    freeScenery(rocks);
    freeScenery(place);
  });
}
