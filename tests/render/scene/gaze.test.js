/** Pip beside the board: what he looks at, his moods one after another, and that he can be made in steps. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Scene, Vector3 } from 'three';
import { createSession } from '../../../src/core/session.js';
import { createPipAhead } from '../../../src/render/pip/ahead.js';
import { pipGeometry } from '../../../src/render/pip/pipModel.js';
import { PIP_DETAIL } from '../../../src/render/engine/geo.js';
import { placeFor } from '../../../src/render/places/index.js';
import { createBoard } from '../../../src/render/scene/BoardScene.js';
import { createHost } from '../../../src/render/scene/host.js';
import { createTimeline } from '../../../src/render/scene/timeline.js';
import { EXAMPLES } from '../../core/levels.mjs';
import { fakeEngine, play } from './stage.js';

const fox = (scene) => scene.getObjectByName('pip');
const bone = (scene, name) => fox(scene).skeleton.bones.find((entry) => entry.name === name);

function host() {
  const scene = new Scene();
  const timeline = createTimeline((error) => {
    throw error;
  });
  const pip = createHost(scene, 'balanced', timeline);
  pip.stand(8, 10.4);
  /** Frames as the board plays them. */
  const run = async (seconds, drawn = null, hand = null) => {
    for (let t = 0; t < seconds; t += 1 / 60) {
      timeline.update(1 / 60);
      pip.follow(drawn, hand, 1 / 60);
      pip.update(1 / 60);
      await null;
    }
  };
  return { scene, pip, run };
}

test('he looks up to a light drawn far up the board, and to the side it is on', async () => {
  const { scene, run } = host();
  await run(1, { x: 3.5, z: -5 });
  const head = bone(scene, 'head').rotation;
  const high = { x: head.x, y: head.y };
  await run(1, { x: -3.5, z: 4.8 });
  assert.ok(high.x < head.x - 0.2, `up: ${high.x} against ${head.x}`);
  assert.ok(high.y > head.y + 0.4, `aside: ${high.y} against ${head.y}`);
});

test('the finger wins from a hand, and a hand from a hint', async () => {
  const { scene, pip, run } = host();
  const right = { x: 4, z: 0 };
  const left = { x: -7, z: 0 };
  pip.hint(left);
  await run(1, null, right);
  assert.ok(bone(scene, 'head').rotation.y > 0.1);
  await run(1, left, right);
  assert.ok(bone(scene, 'head').rotation.y < -0.3);
});

test('a hint keeps his eyes for a while, and then he looks at the child again', async () => {
  const { scene, pip, run } = host();
  pip.hint({ x: 4, z: -5 });
  await run(3);
  assert.ok(bone(scene, 'head').rotation.x < -0.4, 'up at the lantern');
  await run(6);
  assert.ok(bone(scene, 'head').rotation.x > -0.4, 'down again');
});

test('a mood is not ended by the clock of the mood before it', async () => {
  const { scene, pip, run } = host();
  pip.mood('oops');
  await run(0.5);
  pip.mood('point');
  await run(1);
  scene.updateMatrixWorld(true);
  const paw = bone(scene, 'pawL').getWorldPosition(new Vector3());
  assert.ok(paw.y > 0.6, `still pointing: ${paw.y}`);
});

test('steps that were not run are run when he is wanted, and give the same shape', () => {
  const whole = pipGeometry(PIP_DETAIL.balanced);
  for (const ran of [0, 3, 99]) {
    const ahead = createPipAhead();
    ahead.steps.slice(0, ran).forEach((step) => step());
    const pip = ahead.make();
    const { geometry } = pip.group.children[0];
    assert.equal(geometry.attributes.position.count, whole.attributes.position.count);
    assert.equal(geometry.userData.line, whole.userData.line);
    pip.dispose();
  }
  whole.dispose();
});

test('what the board prepares makes him in steps, and the level takes him as he is', () => {
  const [level] = EXAMPLES;
  const engine = fakeEngine();
  const board = createBoard(engine, { report: (error) => { throw error; } });
  assert.equal(fox(engine.scene), undefined, 'not made in one go with the board');
  const steps = [...board.prepare(level, placeFor(level.place))];
  for (const step of steps) step();
  const made = fox(engine.scene);
  assert.ok(made);
  board.load(level, createSession(level).flight(), placeFor(level.place));
  play(board, 0.1);
  assert.equal(fox(engine.scene), made);
  board.dispose();
  assert.equal(fox(engine.scene), undefined);
});
