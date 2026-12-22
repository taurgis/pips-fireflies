/** The old firefly on the board: its glasses and moustache ride on it, and its miss is the common picture. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Matrix4, Vector3 } from 'three';
import { fly } from '../../../../src/core/flight.js';
import { explain } from '../../../../src/core/miss.js';
import { lineThrough } from '../../../../src/core/path.js';
import { placeFor } from '../../../../src/render/places/index.js';
import { EXAMPLES, planLines } from '../../../core/levels.mjs';
import { figures, open, play, until } from '../stage.js';

const LEVEL = EXAMPLES.find((level) => level.idea === 'old firefly');
/** Blue goes straight to a lantern and is there long before the old one. */
const EARLY = fly(LEVEL, [null, lineThrough(LEVEL, LEVEL.flies[1].at, [LEVEL.lamps[0].at])]);
const WIN = fly(LEVEL, planLines(LEVEL));

const face = (engine) => engine.scene.getObjectByName('face');
const body = (engine) => engine.scene.getObjectByName('cast').getObjectByName('body');
const matrixOf = (mesh, i) => {
  const matrix = new Matrix4();
  mesh.getMatrixAt(i, matrix);
  return matrix.elements;
};
/** What the renderer does before it draws. */
const draw = (engine) => engine.scene.updateMatrixWorld();

test('the glasses sit exactly on the old firefly, and only on it', () => {
  const { board, engine } = open(LEVEL);
  play(board, 0.1);
  draw(engine);
  assert.equal(face(engine).count, 1);
  assert.deepEqual(matrixOf(face(engine), 0), matrixOf(body(engine), 0));
  board.dispose();
});

test('they stay on as it flies, turns and rises over a lantern', async () => {
  assert.ok(WIN.ok);
  const { board, engine } = open(LEVEL);
  let highest = 0;
  const start = new Vector3().setFromMatrixPosition(new Matrix4().fromArray(matrixOf(body(engine), 0)));
  let farthest = 0;
  await until(board, board.fly(WIN), 1 / 30, () => {
    draw(engine);
    assert.deepEqual(matrixOf(face(engine), 0), matrixOf(body(engine), 0));
    const at = new Vector3().setFromMatrixPosition(new Matrix4().fromArray(matrixOf(face(engine), 0)));
    highest = Math.max(highest, at.y);
    farthest = Math.max(farthest, Math.hypot(at.x - start.x, at.z - start.z));
  });
  assert.ok(highest > 1.2 && farthest > 2, `${highest} ${farthest}`);
  board.dispose();
});

test('its line is on the board from the start', () => {
  const { board } = open(LEVEL);
  play(board, 0.1);
  const [own, other] = board.pictured().traces;
  assert.equal(own.path, LEVEL.flies[0].route);
  assert.ok(!other);
  board.dispose();
});

test('when the other light is too early, the white circle is around the old one', async () => {
  const miss = explain(LEVEL, EARLY);
  assert.equal(miss.why, 'late');
  assert.equal(miss.other.fly, 0);
  const { board } = open(LEVEL);
  await until(board, board.fly(EARLY));
  await until(board, board.miss(miss));
  const { circle } = figures(board);
  assert.deepEqual([circle.x, circle.z], miss.other.at);
  board.dispose();
});

test('the glasses are freed with their level', () => {
  const { board, engine } = open(LEVEL);
  play(board, 0.1);
  const { geometry } = face(engine);
  let freed = false;
  geometry.addEventListener('dispose', () => { freed = true; });
  const next = { ...LEVEL, flies: LEVEL.flies.map((light) => ({ at: light.at, color: light.color })) };
  board.load(next, fly(next, [null, null]), placeFor(next.place));
  assert.ok(freed);
  assert.equal(face(engine), undefined);
  board.dispose();
});
