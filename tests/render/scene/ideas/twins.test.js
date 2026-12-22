/** Two of one colour on the board: one shape full, the second one calls (docs/onboarding.md section 6). */
import test from 'node:test';
import assert from 'node:assert/strict';
import { fly } from '../../../../src/core/flight.js';
import { explain } from '../../../../src/core/miss.js';
import { lineThrough } from '../../../../src/core/path.js';
import { LEVELS } from '../../../../src/levels/part-03.js';
import { twins } from '../../../../src/render/scene/ideas/twins.js';
import { figures, open, play, until } from '../stage.js';

const LEVEL = LEVELS[0];
const lines = (level, stops) => stops.map((points, i) => lineThrough(level, level.flies[i].at, points));
/** A miss show that only goes back to the moment, as the real one does before it draws. */
const goBack = (board) => ({
  show(miss) {
    board.show(miss.s);
    return Promise.resolve();
  },
  clear() {},
});

test('at the miss of level 21 one star is full and the second one calls', async () => {
  const flight = fly(LEVEL, lines(LEVEL, LEVEL.lesson.demo.lines));
  const miss = explain(LEVEL, flight);
  assert.equal(miss.why, 'alone');
  const { board } = open(LEVEL, { miss: goBack });
  await until(board, board.fly(flight));
  await board.miss(miss);
  play(board, 0.1);
  const [lamp] = figures(board).lamps;
  assert.equal(lamp.had[0], 1);
  assert.equal(lamp.had[1], 0);
  assert.equal(lamp.blink[0], 0);
  assert.ok(lamp.blink[1] > 0, `${lamp.blink[1]}`);
  board.dispose();
});

test('nothing calls while no light is there, and a burning lantern is left alone', async () => {
  const { board } = open(LEVEL);
  play(board, 0.1);
  assert.equal(figures(board).lamps[0].blink, undefined);
  await until(board, board.fly(fly(LEVEL, lines(LEVEL, LEVEL.plan))));
  play(board, 0.1);
  assert.equal(figures(board).lamps[0].lit, 1);
  assert.equal(figures(board).lamps[0].blink, undefined);
  board.dispose();
});

test('only the other half of the same colour calls, and it stands still in calm motion', () => {
  const level = {
    lamps: [{ needs: ['yellow', 'yellow', 'blue'] }, { needs: ['yellow', 'blue'] }],
  };
  const cast = () => ({ lamps: level.lamps.map(({ needs }) => ({ needs, had: needs.map((_, k) => (k ? 0 : 1)), lit: 0 })) });
  const calls = (time, calm) => {
    const state = cast();
    twins.dress(state, { level, time, calm });
    return state.lamps.map((lamp) => lamp.blink);
  };
  const [three, mixed] = calls(0, true);
  assert.deepEqual(three.map((value) => value > 0), [false, true, false]);
  assert.equal(mixed, undefined);
  assert.deepEqual(calls(0.4, true), calls(0, true));
  assert.ok(twins.uses(level));
  assert.ok(!twins.uses({ lamps: [level.lamps[1]] }));
});
