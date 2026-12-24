/**
 * The start screen, where the canvas is the whole screen and the place is around
 * Pip (docs/design.md section 9): what it costs to draw, that nothing stands in
 * his way, and that everything is freed. Counted from the scenes, without a
 * renderer. How it looks and how long a frame takes are not seen here.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Box3, Scene, Vector3 } from 'three';
import { LANDS } from '../../../src/render/land/recipes.js';
import { placeFor } from '../../../src/render/places/index.js';
import { aroundSteps, BACK, KEEP, settle } from '../../../src/render/places/around.js';
import { FLIGHTS, orbit, TILT } from '../../../src/render/stage/layout.js';
import { createPrint } from '../../../src/render/stage/print.js';
import { createStageScene } from '../../../src/render/stage/stageScene.js';

const DT = 1 / 30;
const PLACES = ['garden', 'pond', 'forest', 'beach', 'snow', 'roofs', 'cave', 'clouds'];
/** Canvas, Pip's part of it and the name: a tablet on its side and an upright phone. */
const SCREENS = {
  tablet: [1024, 768, { x: 0, y: 90, width: 540, height: 600 }, { x: 567, y: 240, width: 420, height: 110 }],
  phone: [375, 667, { x: 0, y: 160, width: 375, height: 330 }, { x: 36, y: 80, width: 300, height: 75 }],
};

function open(place, screen = 'tablet', preset = 'balanced') {
  const content = createStageScene();
  content.setQuality(preset);
  content.showPip(place, []);
  content.resize(...SCREENS[screen]);
  for (let n = 0; n < 400 && !content.settled; n++) content.update(DT);
  assert.ok(content.settled, `${place} settles`);
  return content;
}

function meshes(scene) {
  const found = [];
  const look = (node) => {
    if (!node.visible) return;
    if (node.isMesh && node.count !== 0) found.push(node);
    node.children.forEach(look);
  };
  look(scene);
  return found;
}

const triangles = (mesh) => ((mesh.geometry.index?.count ?? mesh.geometry.attributes.position.count) / 3) * (mesh.isInstancedMesh ? mesh.count : 1);

test('every place has a land', () => {
  assert.deepEqual(Object.keys(LANDS).sort(), [...PLACES].sort());
});

for (const place of PLACES) {
  test(`${place}: the start screen keeps within its draw calls and triangles`, () => {
    for (const screen of Object.keys(SCREENS)) {
      const content = open(place, screen);
      const { scene: still, far } = content.still;
      // Everything, as when the still picture is made; laid from then on (print.js).
      const all = [still, far, content.scene].flatMap(meshes);
      const count = all.reduce((sum, mesh) => sum + triangles(mesh), 0);
      assert.ok(all.length <= 16, `${screen}: ${all.length} draw calls`);
      assert.ok(count <= 40_000, `${screen}: ${Math.round(count)} triangles`);
      content.dispose();
    }
  });

  test(`${place}: nothing stands in front of Pip or through his tail`, () => {
    for (const screen of Object.keys(SCREENS)) {
      const content = open(place, screen, 'high');
      const things = content.still.scene.getObjectByName('things');
      const standing = things.getObjectByName('things').getObjectByName('standing');
      const { position } = standing.geometry.attributes;
      let inside = 0;
      let top = 0;
      for (let i = 0; i < position.count; i++) {
        const [x, y, z] = [position.getX(i), position.getY(i), position.getZ(i)];
        if (Math.abs(x) < 1.9 && z > -0.9 && z < 2.2 && y > 0.3) {
          inside += 1;
          top = Math.max(top, y);
        }
      }
      assert.equal(inside, 0, `${screen}: ${inside} corners in his room, up to ${top.toFixed(2)} high`);
      content.dispose();
    }
  });
}

test('a thing goes out of his way, and what is not seen is left out', () => {
  const view = { left: -6, right: 6, front: 8, quiet: { side: 0, from: 0 }, tilt: TILT };
  const box = (x, z, high = 1, half = 0.5) => new Box3(new Vector3(x - half, 0, z - half), new Vector3(x + half, high, z + half));
  for (const [x, z, high] of [[0, 0], [1, 1.5], [-1, -0.5], [2.4, 0.5], [0, 3], [0.2, 1, 0.2]]) {
    const at = box(x, z, high);
    const to = settle(at, view);
    at.translate(new Vector3(to.dx, 0, to.dz));
    const clear = at.min.x >= KEEP.x - 1e-9 || at.max.x <= -KEEP.x + 1e-9 || at.max.z <= KEEP.back + 1e-9 || at.min.z >= KEEP.front - 1e-9;
    assert.ok(clear, `${x}, ${z} ends at ${at.min.x}..${at.max.x}, ${at.min.z}..${at.max.z}`);
  }
  assert.equal(settle(box(9, 0), view), null);
  assert.equal(settle(box(0, 10), view), null);
  assert.ok(box(4, -6).min.z + settle(box(4, -6), view).dz > BACK - 0.5);
});

test('the fireflies around him never fly through each other', () => {
  for (let i = 0; i < FLIGHTS.length; i++) {
    for (let j = i + 1; j < FLIGHTS.length; j++) {
      let near = Infinity;
      for (let t = 0; t < 200; t += 0.05) {
        const [a, b] = [orbit(i, t), orbit(j, t)];
        near = Math.min(near, Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z));
      }
      // A firefly is 0.46 of his units long; its body is half as high.
      assert.ok(near > 0.25, `${FLIGHTS[i].color} and ${FLIGHTS[j].color}: ${near.toFixed(2)}`);
    }
  }
});

test('everything a place made is freed when the screen is left or the place changes', () => {
  const content = createStageScene();
  content.showPip('garden', []);
  content.resize(...SCREENS.tablet);
  const made = () => {
    for (let n = 0; n < 400 && !content.settled; n++) content.update(DT);
    const { scene: still, far } = content.still;
    return [still, far].flatMap(meshes).map((mesh) => mesh.geometry);
  };
  const watch = (geometries) => {
    const left = new Set(geometries);
    for (const geometry of geometries) geometry.addEventListener('dispose', () => left.delete(geometry));
    return left;
  };
  const garden = watch(made());
  content.showPip('clouds', []);
  const clouds = watch(made());
  assert.equal(garden.size, 0, 'the garden is gone');
  content.leave();
  assert.equal(clouds.size, 0, 'the clouds are gone');
  assert.equal(content.still, null);
  // Coming back makes it anew.
  content.showPip('clouds', []);
  const again = watch(made());
  content.dispose();
  assert.equal(again.size, 0);
});

test('a turned screen keeps the place up while it is made anew', () => {
  const content = open('pond');
  const before = content.still.key;
  content.resize(...SCREENS.phone);
  assert.ok(content.still, 'still there');
  for (let n = 0; n < 400 && !content.settled; n++) content.update(DT);
  assert.ok(content.still.key > before);
  content.dispose();
});

test('battery saver shows ground and land only', () => {
  const content = open('garden', 'tablet', 'saver');
  assert.deepEqual(meshes(content.still.scene).map((mesh) => mesh.name).sort(), ['ground', 'land']);
  content.dispose();
});

test('the things of a place are made one step at a time', () => {
  const view = { left: -6, right: 6, front: 8, quiet: { side: 1, from: 3 }, tilt: TILT };
  const { groundSteps, thingSteps, ground, things } = aroundSteps(placeFor('forest'), 'balanced', view);
  assert.ok(groundSteps.length >= 3 && thingSteps.length > 6);
  for (const step of [...groundSteps, ...thingSteps]) step();
  assert.ok(triangles(ground()) > 100);
  assert.equal(things().children.length, 1);
});

/** A renderer that only writes down what it is asked. */
function fakeRenderer(log, width = 800, height = 600) {
  return {
    size: { width, height },
    getDrawingBufferSize(out) { return out.set(this.size.width, this.size.height); },
    clear: () => log.push('clear'),
    clearDepth: () => {},
    render: (scene) => log.push(scene),
    copyFramebufferToTexture: () => log.push('copy'),
  };
}

test('what stands still is drawn once and laid under Pip from then on', () => {
  const log = [];
  const renderer = fakeRenderer(log);
  const print = createPrint(/** @type {any} */ (renderer));
  const [scene, ground, far] = [new Scene(), new Scene(), new Scene()];
  const still = { scene: ground, far, key: 1, fade: 1, name: { x: 0.5, y: 0.2, width: 0.4, height: 0.1 } };
  const draw = (next) => {
    log.length = 0;
    print.draw(/** @type {any} */ ({ scene, camera: {}, still: next }));
    return { drawn: log.includes(ground), copies: log.filter((what) => what === 'copy').length, last: log.at(-1) };
  };
  assert.deepEqual(draw(still), { drawn: true, copies: 2, last: scene });
  assert.deepEqual(draw(still), { drawn: false, copies: 0, last: scene });
  assert.equal(draw({ ...still, key: 2, fade: 0.5 }).drawn, true);
  assert.equal(draw({ ...still, key: 2, fade: 1 }).drawn, false);
  renderer.size = { width: 600, height: 800 };
  assert.equal(draw({ ...still, key: 2 }).drawn, true, 'another size needs another picture');
  print.free();
  assert.equal(draw({ ...still, key: 2 }).drawn, true, 'and so does a lost context');
  assert.equal(draw(null).last, scene);
  print.dispose();
});
