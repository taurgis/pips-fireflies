/**
 * The pond and the mushroom wood. There what blocks a line is paler than the
 * floor, the other way round from the garden, and has to show in grey as well.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Color } from 'three';
import { freeScenery, placeFor } from '../../../src/render/places/index.js';

/** Three round obstacles and three long ones: the most a level may have. */
const ROCKS = [[-1.5, 3.5, 0.8], [1.5, 0.5, 0.8], [0, -3, 0.8], [3, 2, 3, 3.6, 0.3], [-3, 2, -3, 3.6, 0.3], [-0.8, -0.4, 0.8, -0.4, 0.3]];

/** The middle brightness of the corners of a mesh that `wanted` picks. */
function middle(mesh, wanted) {
  const { position, color } = mesh.geometry.attributes;
  const found = [];
  const shade = new Color();
  for (let i = 0; i < position.count; i++) {
    if (!wanted(position.getX(i), position.getY(i), position.getZ(i))) continue;
    shade.fromBufferAttribute(color, i);
    found.push(0.2126 * shade.r + 0.7152 * shade.g + 0.0722 * shade.b);
  }
  return found.sort((a, b) => a - b)[found.length >> 1];
}

for (const name of ['pond', 'forest']) {
  test(`${name}: in grey an obstacle stands out from the floor`, () => {
    const scenery = placeFor(name).build('balanced');
    const obstacles = placeFor(name).rocks(ROCKS, 'balanced');
    const free = middle(scenery.getObjectByName('ground'), (x, y, z) => Math.abs(x) < 3.5 && Math.abs(z) < 4.7);
    const blocked = middle(obstacles, (x, y) => y > 0.2);
    assert.ok(blocked > free * 1.8, `floor ${free.toFixed(2)}, obstacles ${blocked.toFixed(2)}`);
    freeScenery(scenery);
    freeScenery(obstacles);
  });
}
