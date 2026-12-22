/** Three colours on the board: the three panes, and a miss with two parts full. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { fly } from '../../../../src/core/flight.js';
import { explain } from '../../../../src/core/miss.js';
import { lineThrough } from '../../../../src/core/path.js';
import { LEVELS } from '../../../../src/levels/part-09.js';
import { figures, open, play, until } from '../stage.js';

const LEVEL = LEVELS[0];
const lines = (points) => points.map((stops, i) => (stops ? lineThrough(LEVEL, LEVEL.flies[i].at, stops) : null));
/** Pip's try: the third one goes round by the edge. */
const LATE = fly(LEVEL, lines(LEVEL.lesson.demo.lines));
const NONE = fly(LEVEL, lines([LEVEL.lesson.demo.lines[0], LEVEL.lesson.demo.lines[1], null]));

/** The lantern and the lights in the picture that is held, taken halfway. */
async function held(flight) {
  const { board } = open(LEVEL);
  const miss = explain(LEVEL, flight);
  await until(board, board.fly(flight));
  const frames = [];
  await until(board, board.miss(miss), 1 / 30, () => frames.push(structuredClone(figures(board))));
  board.dispose();
  return { miss, cast: frames[Math.floor(frames.length * 0.3)] };
}

const full = (cast) => cast.lamps[0].had.filter((had) => had > 0.5).length;
const atLantern = (cast, i) => Math.hypot(cast.flies[i].x, cast.flies[i].z) < 1.6;

test('the lantern has a pane for each of its three colours', () => {
  const { board, engine } = open(LEVEL);
  play(board, 0.1);
  assert.equal(engine.scene.getObjectByName('thirds').count, 3);
  board.dispose();
});

test('when the third is late, two panes are full and it waits on its line', async () => {
  const { miss, cast } = await held(LATE);
  assert.deepEqual([miss.why, miss.other.fly], ['late', 2]);
  assert.equal(full(cast), 2);
  assert.ok(atLantern(cast, 0) && atLantern(cast, 1) && !atLantern(cast, 2));
  assert.deepEqual(cast.circle, { x: miss.other.at[0], z: miss.other.at[1] });
});

test('when the third never comes, two panes are full and the third one calls', async () => {
  const { miss, cast } = await held(NONE);
  assert.equal(miss.why, 'alone');
  assert.equal(full(cast), 2);
  const side = LEVEL.lamps[0].needs.indexOf(miss.other.color);
  assert.ok(!(cast.lamps[0].had[side] > 0.5) && cast.lamps[0].blink[side] >= 0);
});
