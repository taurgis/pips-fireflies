/** What is warmed is really drawn, and afterwards everything is as it was. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { BoxGeometry, Group, InstancedMesh, Mesh, MeshBasicMaterial, Scene } from 'three';
import { warmDraw } from '../../../src/render/engine/warm.js';

const look = new MeshBasicMaterial();
const renderer = (render = () => {}) => ({ shadowMap: {}, setScissorTest() {}, setScissor() {}, render });

test('one part is drawn alone, hidden and empty ones too, and then all is as it was', () => {
  const scene = new Scene();
  const other = new Mesh(new BoxGeometry(), look);
  const hidden = new Group();
  hidden.visible = false;
  const nobody = new InstancedMesh(new BoxGeometry(), look, 4);
  nobody.count = 0;
  nobody.visible = false;
  hidden.add(nobody);
  scene.add(other, hidden);

  let seen;
  warmDraw(renderer(() => { seen = [other.visible, hidden.visible, nobody.visible, nobody.count]; }), scene, null, nobody);

  assert.deepEqual(seen, [false, true, true, 1]);
  assert.deepEqual([other.visible, hidden.visible, nobody.visible, nobody.count, nobody.frustumCulled],
    [true, false, false, 0, true]);
});

test('a mesh that holds the warmed part, such as a bush round its ink line, is shown again after', () => {
  const scene = new Scene();
  const bush = new Mesh(new BoxGeometry(), look);
  const ink = new Mesh(new BoxGeometry(), look);
  bush.add(ink);
  scene.add(bush);

  warmDraw(renderer(), scene, null, ink);

  assert.deepEqual([bush.visible, ink.visible], [true, true]);
});
