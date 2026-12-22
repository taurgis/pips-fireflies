/** Numbered lanterns on the board: the dots of a die, and the dots that call when a lantern was too soon. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { fly } from '../../../../src/core/flight.js';
import { explain } from '../../../../src/core/miss.js';
import { lineThrough } from '../../../../src/core/path.js';
import { DOTS } from '../../../../src/render/figures/turn.js';
import { placeFor } from '../../../../src/render/places/index.js';
import { DRAFTS } from '../../../core/levels.mjs';
import { open, play, until } from '../stage.js';

/** Draft 121: lantern 0 has two dots, lantern 1 has one. */
const LEVEL = DRAFTS.find((level) => level.id === 121);
/** Both lights reach the lantern with two dots first, together, and then the other one. */
const SOON = fly(LEVEL, [
  lineThrough(LEVEL, LEVEL.flies[0].at, [[-3, 0], [-1, 1], [3, 0], [-1.5, -1.4]]),
  lineThrough(LEVEL, LEVEL.flies[1].at, [[3, 0], [-1.5, -1.4]]),
]);

const mesh = (engine, name) => engine.scene.getObjectByName(name);
/** The colours of all dots, and the size of the first die. */
const snapshot = (engine) => [
  [...mesh(engine, 'dots').instanceColor.array.slice(0, mesh(engine, 'dots').count * 3)],
  [...mesh(engine, 'die').instanceMatrix.array.slice(0, 32)],
];
/** Which dots are not the colour of ink. */
const calling = (engine) => {
  const [colors] = snapshot(engine);
  return colors.flatMap((red, i) => (i % 3 === 0 && red > 0.3 ? [i / 3] : []));
};

test('each lantern wears as many dots as its number', () => {
  const { board, engine } = open(LEVEL);
  play(board, 0.1);
  assert.equal(mesh(engine, 'die').count, 2);
  assert.equal(mesh(engine, 'dots').count, 3);
  for (const [n, dots] of Object.entries(DOTS)) assert.equal(dots.length, Number(n));
  board.dispose();
});

test('a lantern without a number wears none', () => {
  const next = { ...LEVEL, lamps: LEVEL.lamps.map(({ at, needs }) => ({ at, needs })) };
  const { board, engine } = open(next);
  play(board, 0.1);
  assert.equal(mesh(engine, 'die').count, 0);
  assert.equal(mesh(engine, 'dots').count, 0);
  board.dispose();
});

test('when a lantern was too soon, the dot of the one that had to go first calls', async () => {
  assert.equal(SOON.why, 'order');
  const miss = explain(LEVEL, SOON);
  assert.equal(miss.before, 1);
  const { board, engine } = open(LEVEL);
  await until(board, board.fly(SOON));
  assert.deepEqual(calling(engine), []);
  const shown = board.miss(miss);
  const seen = new Set();
  await until(board, shown, 1 / 30, () => calling(engine).forEach((dot) => seen.add(dot)));
  // The third dot of the board is the single one of lantern 1.
  assert.deepEqual([...seen], [2]);
  assert.deepEqual(calling(engine), [], 'quiet again when the lights are home');
  board.dispose();
});

test('in calm motion the calling dot stands still', async () => {
  const { board, engine } = open(LEVEL);
  board.setCalm(true);
  await until(board, board.fly(SOON));
  const shown = board.miss(explain(LEVEL, SOON));
  // The picture comes a few frames later, once the lights are back.
  for (let k = 0; k < 6; k++) {
    board.update(1 / 30);
    await null;
  }
  const before = snapshot(engine);
  play(board, 0.4);
  assert.deepEqual(calling(engine), [2]);
  assert.deepEqual(snapshot(engine), before);
  await until(board, shown);
  board.dispose();
});

test('the die faces are gone on a level without numbers', () => {
  const { board, engine } = open(LEVEL);
  play(board, 0.1);
  const next = { ...LEVEL, lamps: LEVEL.lamps.map(({ at, needs }) => ({ at, needs })) };
  board.load(next, fly(next, [null, null]), placeFor(next.place));
  play(board, 0.1);
  assert.equal(mesh(engine, 'die').count, 0);
  board.dispose();
});
