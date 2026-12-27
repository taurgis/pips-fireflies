/** Stars at the lanterns, a hurried flight, and the camera that leans and comes back. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Matrix4, Vector3 } from 'three';
import { LEVELS } from '../../../src/levels/index.js';
import { createPlayback } from '../../../src/render/scene/playback.js';
import { open, play } from './stage.js';

/** The stars that can be seen. */
function stars(engine) {
  const mesh = engine.scene.getObjectByName('burst');
  if (!mesh.visible) return [];
  const matrix = new Matrix4();
  return Array.from({ length: mesh.count }, (_, i) => {
    mesh.getMatrixAt(i, matrix);
    return new Vector3().setFromMatrixPosition(matrix);
  });
}

const two = LEVELS.find((level) => level.lamps.length === 2);

test('a won level bursts stars at its lanterns and leans the camera in', () => {
  const { board, engine } = open(two);
  const before = board.screenOf({ lamp: 0 });
  board.party();
  play(board, 0.6);
  const seen = stars(engine);
  assert.ok(seen.length > 16, `${seen.length} stars`);
  assert.ok(seen.every(({ x, y, z }) => [x, y, z].every(Number.isFinite)));
  assert.ok(engine.camera.zoom > 1.05, `zoom ${engine.camera.zoom}`);
  assert.deepEqual(board.screenOf({ lamp: 0 }), before, 'the buttons stand by the camera at rest');
  board.setInsets({ top: 0, right: 0, bottom: 200, left: 0 });
  assert.ok(engine.camera.zoom > 1.05, 'it goes over to the card, it does not jump');
  play(board, 0.6);
  assert.equal(engine.camera.zoom, 1);
  board.dispose();
});

test('calm motion has no stars and no lean', () => {
  const { board, engine } = open(two);
  board.setCalm(true);
  board.party();
  play(board, 0.6);
  assert.deepEqual(stars(engine), []);
  assert.equal(engine.camera.zoom, 1);
  board.dispose();
});

test('a flight that wins stands shorter at its end than one that misses', () => {
  const until = (ok) => {
    const playback = createPlayback({ end: 1.7, events: [], ok }, Infinity);
    let t = 0;
    while (!playback.advance(1 / 60).done) t += 1 / 60;
    return t;
  };
  assert.ok(Math.abs(until(false) - until(true) - 0.35) < 0.05);
});

test('a hurried flight is over in much less time', async () => {
  const seconds = async (hurried, calm = false) => {
    const { board, session } = open(LEVELS[0]);
    board.setCalm(calm);
    let over = false;
    const flying = board.fly(session.demo?.() ?? session.launch()).then(() => {
      over = true;
    });
    if (hurried) board.hurry();
    let t = 0;
    while (!over && t < 30) {
      play(board, 1 / 20, 1 / 20);
      await new Promise((resolve) => setImmediate(resolve));
      t += 1 / 20;
    }
    await flying;
    board.dispose();
    return t;
  };
  const usual = await seconds(false);
  const quick = await seconds(true);
  const calm = await seconds(true, true);
  assert.ok(quick < usual / 2, `${quick.toFixed(2)} of ${usual.toFixed(2)} s`);
  assert.ok(calm <= quick, 'calm motion does not climb to it');
});
