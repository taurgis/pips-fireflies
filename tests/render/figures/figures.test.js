/** The figures and what belongs to them: freed, within reach and never hidden. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Matrix4, Vector3 } from 'three';
import { actorInk, plainMaterial, tintedMaterial } from '../../../src/render/engine/materials.js';
import { castSteps, createCast } from '../../../src/render/figures/cast.js';
import { createFireflies } from '../../../src/render/figures/firefly.js';
import { createLanterns, LANTERN_HEIGHT } from '../../../src/render/figures/lantern.js';
import { mixOf } from '../../../src/render/figures/shared.js';
import { fullCast, fullState } from './board.js';

const SHARED = new Set([actorInk, plainMaterial, tintedMaterial]);

/** Every geometry, material, texture and instanced mesh below `root`. */
function owned(root) {
  const found = new Set();
  root.traverse((child) => {
    if (!child.isMesh) return;
    found.add(child.geometry);
    if (child.isInstancedMesh) found.add(child);
    if (SHARED.has(child.material)) return;
    found.add(child.material);
    if (child.material.map) found.add(child.material.map);
  });
  return found;
}

/** Where the instances of the mesh `name` stand. */
function places(set, name) {
  const mesh = set.mesh.getObjectByName(name);
  const matrix = new Matrix4();
  return Array.from({ length: mesh.count }, (_, i) => {
    mesh.getMatrixAt(i, matrix);
    return new Vector3().setFromMatrixPosition(matrix);
  });
}

test('disposing frees every mesh, texture and instanced mesh, and leaves the shared materials', () => {
  const cast = fullCast('high');
  const freed = new Set();
  const all = owned(cast.group);
  for (const thing of [...all, ...SHARED]) thing.addEventListener('dispose', () => freed.add(thing));
  cast.dispose();
  for (const thing of all) assert.ok(freed.has(thing), thing.name || thing.type);
  for (const material of SHARED) assert.ok(!freed.has(material));
});

test('a new state and time passing make no new geometry', () => {
  const cast = fullCast('balanced');
  const before = owned(cast.group);
  cast.set(fullState());
  cast.update(3.2);
  cast.set({ flies: [{ x: 0, z: 0, color: 'blue' }], lamps: [] });
  cast.set(fullState());
  assert.deepEqual([...owned(cast.group)], [...before]);
  cast.dispose();
});

test('another quality builds the shapes again and frees the old ones', () => {
  const cast = fullCast('high');
  const body = () => cast.fireflies.mesh.getObjectByName('body').geometry;
  const old = body();
  let freed = false;
  old.addEventListener('dispose', () => { freed = true; });
  cast.setPreset('saver');
  assert.ok(freed);
  assert.ok(body().attributes.position.count < old.attributes.position.count);
  assert.equal(cast.fireflies.mesh.getObjectByName('body').count, 4);
  cast.dispose();
});

test('calm motion holds wings and bobbing still', () => {
  const fireflies = createFireflies(4);
  fireflies.set(0, { x: 0, z: 0, color: 'yellow' });
  const wings = () => [...fireflies.mesh.getObjectByName('wings').instanceMatrix.array.slice(0, 32)];
  fireflies.update(1, { calm: true });
  const still = wings();
  fireflies.update(1.05, { calm: true });
  assert.deepEqual(wings(), still);
  fireflies.update(1.05);
  assert.notDeepEqual(wings(), still);
  fireflies.dispose();
});

test('a light rises over a lantern, and two that meet there stand apart', () => {
  const cast = createCast();
  const lamps = [{ x: 0, z: 0, needs: ['yellow', 'blue'] }];
  cast.set({ flies: [{ x: 0, z: 0, color: 'yellow' }, { x: 0, z: 0, color: 'blue' }, { x: 3, z: 3, color: 'red' }], lamps });
  const [first, second, far] = places(cast.fireflies, 'body');
  // Above the glass and the ring on top of it.
  assert.ok(first.y > LANTERN_HEIGHT + 0.5 && second.y > LANTERN_HEIGHT + 0.5);
  assert.ok(second.x - first.x > 0.5);
  assert.ok(far.y < 0.5 && far.x === 3);
  cast.dispose();
});

test('a lantern has a half for each light, and one colour when it burns', () => {
  const lanterns = createLanterns(4);
  const halves = () => lanterns.mesh.getObjectByName('halves');
  const colour = (i) => [...halves().instanceColor.array.slice(i * 3, i * 3 + 3)];
  lanterns.set(0, { x: 0, z: 0, needs: ['yellow', 'blue'] });
  assert.equal(halves().count, 2);
  const wanted = [colour(0), colour(1)];
  assert.notDeepEqual(wanted[0], wanted[1]);
  lanterns.set(0, { x: 0, z: 0, needs: ['yellow', 'blue'], had: [1, 0] });
  const bright = (c) => c[0] + c[1] + c[2];
  assert.ok(bright(colour(0)) > bright(wanted[0]));
  assert.deepEqual(colour(1), wanted[1]);
  lanterns.set(0, { x: 0, z: 0, needs: ['yellow', 'blue'], lit: 1 });
  assert.deepEqual(colour(0), colour(1));
  lanterns.set(0, { x: 0, z: 0, needs: ['yellow', 'blue', 'red'] });
  assert.equal(halves().count, 0);
  assert.equal(lanterns.mesh.getObjectByName('thirds').count, 3);
  lanterns.dispose();
});

test('two lights of one colour mix to that colour, whichever way round', () => {
  assert.equal(mixOf(['blue', 'yellow']), mixOf(['yellow', 'blue']));
  assert.equal(mixOf(['red', 'red']), mixOf(['red']));
});

test('what the first level needs can be made ahead, one step at a time', () => {
  let cast = null;
  const steps = [];
  for (const step of castSteps(() => (cast ??= createCast()))) {
    step();
    steps.push(step);
  }
  // The drawings of the signs, unless made before, then the four kinds of figure.
  assert.ok(steps.length >= 4);
  const meshes = owned(cast.group).size;
  cast.set(fullState());
  assert.equal(owned(cast.group).size, meshes);
  cast.dispose();
});
