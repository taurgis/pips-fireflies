/** What lives and moves round the board (render/scene/extras/): it is there, rests, hides and keeps off the board. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Group, Vector3 } from 'three';
import { BOARD } from '../../../src/render/places/anchors.js';
import { createLife } from '../../../src/render/scene/extras/life.js';

const PLACES = /** @type {const} */ (['garden', 'pond', 'forest', 'roofs', 'clouds', 'snow']);

function meshes(scene) {
  const found = [];
  scene.traverse((object) => {
    if (object.isMesh) found.push(object);
  });
  return found;
}

/** Every corner of everything, as it stands in the place. */
function corners(scene) {
  scene.updateMatrixWorld(true);
  return meshes(scene).flatMap((mesh) => {
    const position = mesh.geometry.getAttribute('position');
    return Array.from({ length: position.count }, (_, i) => new Vector3().fromBufferAttribute(position, i).applyMatrix4(mesh.matrixWorld));
  });
}

const flatten = (scene) => corners(scene).flatMap((v) => v.toArray());

function shown(place, id) {
  const scene = new Group();
  const life = createLife(scene);
  life.show(/** @type {any} */ ({ place, id }));
  return { scene, life };
}

for (const place of PLACES) {
  test(`${place}: something lives there, moves, rests in calm motion and hides in "Extra clear"`, () => {
    for (const id of [1, 2, 3]) {
      const { scene, life } = shown(place, id);
      assert.ok(corners(scene).length > 0);
      const before = flatten(scene).join();
      // An owl may sit still for some seconds.
      assert.ok(Array.from({ length: 80 }).some(() => {
        life.update(0.25);
        return flatten(scene).join() !== before;
      }));
      life.setCalm(true);
      const still = flatten(scene);
      life.update(5);
      assert.deepEqual(flatten(scene), still);
      life.setExtraClear(true);
      assert.equal(scene.getObjectByName('life')?.visible, false);
      life.dispose();
      assert.equal(scene.children.length, 0);
    }
  });

  test(`${place}: a few draw calls and triangles of its own`, () => {
    for (const id of [1, 2, 3, 4, 5, 6]) {
      const { scene, life } = shown(place, id);
      const all = meshes(scene);
      assert.ok(all.length <= 5, `${all.length} calls`);
      const triangles = all.reduce((sum, mesh) => sum + mesh.geometry.index.count / 3, 0);
      assert.ok(triangles <= 1500, `${triangles} triangles`);
      life.dispose();
    }
  });
}

/** Where the camera looks from (scene/fit.js): a corner is seen over this spot of the ground. */
const TOWARDS = new Vector3(0, 0.85, 0.53).normalize();

test('nothing that lives ever lies over the board, on a flight from spot to spot either', () => {
  for (const place of PLACES) {
    for (const id of [1, 2, 3, 4, 5, 6]) {
      const { scene, life } = shown(place, id);
      let deepest = 0;
      for (let t = 0; t < 60; t += 0.5) {
        life.update(0.5);
        for (const v of corners(scene)) {
          v.addScaledVector(TOWARDS, -v.y / TOWARDS.y);
          deepest = Math.max(deepest, Math.min(BOARD.w / 2 - Math.abs(v.x), BOARD.h / 2 - Math.abs(v.z)));
        }
      }
      assert.ok(deepest < 0.02, `${place}, level ${id}: ${deepest.toFixed(2)} over the board`);
      life.dispose();
    }
  }
});

test('a place with nothing alive gets nothing', () => {
  assert.equal(corners(shown('cave', 1).scene).length, 0);
});
