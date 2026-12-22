/** The sleepyhead on the board: its leaf, its z's, the hop out of bed and the miss that nobody came. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { fly } from '../../../../src/core/flight.js';
import { explain } from '../../../../src/core/miss.js';
import { lineThrough } from '../../../../src/core/path.js';
import { placeFor } from '../../../../src/render/places/index.js';
import { EXAMPLES, planLines } from '../../../core/levels.mjs';
import { figures, open, play, until } from '../stage.js';

const LEVEL = EXAMPLES.find((level) => level.idea === 'sleepyhead');
/** Yellow sleeps; blue flies to the lanterns and never near the bed. */
const PAST = fly(LEVEL, [null, lineThrough(LEVEL, LEVEL.flies[1].at, [[1.5, 2.8]])]);
const WIN = fly(LEVEL, planLines(LEVEL));

const goBack = (board) => ({
  show(miss) {
    board.show(miss.s);
    return Promise.resolve();
  },
  clear() {},
});
const mesh = (engine, name) => engine.scene.getObjectByName(name);
/** The first z's place, and the colour of the leaf. */
const snapshot = (engine) => [
  [...mesh(engine, 'zzz').instanceMatrix.array.slice(12, 15)],
  [...mesh(engine, 'leaf').geometry.attributes.instanceTint.array.slice(0, 3)],
];

test('it lies on its leaf with two small z\'s', () => {
  const { board, engine } = open(LEVEL);
  play(board, 0.1);
  assert.equal(mesh(engine, 'leaf').count, 1);
  assert.equal(mesh(engine, 'zzz').count, 2);
  assert.ok(figures(board).flies[0].asleep);
  board.dispose();
});

test('when nobody came it snores and its bed blinks, also at the moment of the miss', async () => {
  assert.equal(PAST.why, 'abed');
  const { board, engine } = open(LEVEL, { miss: goBack });
  play(board, 0.1);
  const [, quiet] = snapshot(engine);
  await until(board, board.fly(PAST));
  await board.miss(explain(LEVEL, PAST));
  play(board, 0.2);
  assert.equal(mesh(engine, 'zzz').count, 3);
  assert.ok(snapshot(engine)[1][0] > quiet[0], 'the leaf is brighter');
  assert.ok(figures(board).flies[0].pulse > 0);
  // Back at the start it sleeps quietly again.
  board.goHome();
  play(board, 1);
  assert.equal(mesh(engine, 'zzz').count, 2);
  assert.deepEqual(snapshot(engine)[1], quiet);
  board.dispose();
});

test('when a light passes it hops out of bed, and the leaf stays empty', async () => {
  assert.ok(WIN.ok);
  const up = WIN.events.find((event) => event.type === 'up');
  const { board, engine } = open(LEVEL);
  let highest = 0;
  const over = board.fly(WIN);
  await until(board, over, 1 / 30, () => {
    const [sleeper] = figures(board).flies;
    if (!sleeper.asleep) highest = Math.max(highest, sleeper.height ?? 0);
  });
  assert.ok(up.s > 0 && highest > 0.3, `${highest}`);
  assert.equal(mesh(engine, 'leaf').count, 1);
  assert.equal(mesh(engine, 'zzz').count, 0);
  board.dispose();
});

test('under the finger that draws its line it is awake', () => {
  const { board, engine } = open(LEVEL);
  const own = fly(LEVEL, [lineThrough(LEVEL, LEVEL.flies[0].at, [[-1.5, 2.8]]), null]);
  board.lines(own, { fly: 0, s: 3 });
  play(board, 0.1);
  assert.equal(mesh(engine, 'zzz').count, 0);
  board.dispose();
});

test('in calm motion the z\'s and the leaf stand still', async () => {
  const { board, engine } = open(LEVEL, { miss: goBack });
  board.setCalm(true);
  await until(board, board.fly(PAST));
  await board.miss(explain(LEVEL, PAST));
  play(board, 0.1);
  const before = snapshot(engine);
  play(board, 0.7);
  assert.deepEqual(snapshot(engine), before);
  board.dispose();
});

test('the bed is freed with its level', () => {
  const { board, engine } = open(LEVEL);
  play(board, 0.1);
  const freed = new Set();
  const meshes = ['leaf', 'zzz'].map((name) => mesh(engine, name));
  for (const { geometry } of meshes) geometry.addEventListener('dispose', () => freed.add(geometry));
  const next = { ...LEVEL, flies: LEVEL.flies.map((light) => ({ ...light, asleep: false })) };
  board.load(next, fly(next, [null, null]), placeFor(next.place));
  assert.equal(freed.size, 2);
  assert.equal(mesh(engine, 'leaf'), undefined);
  board.dispose();
});
