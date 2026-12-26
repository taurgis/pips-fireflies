/** The hand of a lesson and Pip's own try (docs/onboarding.md section 3). */
import test from 'node:test';
import assert from 'node:assert/strict';
import { explain } from '../../../src/core/miss.js';
import { length, lineThrough } from '../../../src/core/path.js';
import { LEVELS } from '../../../src/levels/part-01.js';
import { TEACH } from '../../../src/render/scene/teach.js';
import { figures, open, play, until } from './stage.js';

const one = LEVELS[0];
const three = LEVELS[2];
const far = (a, [x, z]) => Math.hypot(a.x - x, a.z - z);
const pulses = (board, i, seconds = 0.6) => {
  let most = 0;
  play(board, seconds, 0.05, () => { most = Math.max(most, figures(board).flies[i].ask ?? 0); });
  return most > 0;
};
/** The longest way the hand gets from a light. */
function reach(board, i, at, seconds = 4) {
  let most = 0;
  play(board, seconds, 0.05, () => {
    const { hand } = figures(board);
    if (hand) most = Math.max(most, far(hand, at));
  });
  return most;
}

test("level 1: a hand drags from Yellow along its way, over and over, and hides while the child draws", async () => {
  const { board, session } = open(one);
  await board.teach(one.lesson);
  play(board, 0.05);
  assert.ok(far(figures(board).hand, one.flies[0].at) < 0.3, 'it starts at the light');
  const way = far({ x: one.lamps[0].at[0], z: one.lamps[0].at[1] }, one.flies[0].at);
  assert.ok(reach(board, 0, one.flies[0].at) > way - 0.3);
  const path = lineThrough(one, one.flies[0].at, [[-2.6, 1]]);
  board.lines(session.flight(), { fly: 0, s: length(path) });
  play(board, 0.1);
  assert.equal(figures(board).hand, null);
  board.teach(null);
  board.dispose();
});

test('a later nudge makes a short stroke only, never an answer', async () => {
  const { board } = open(three);
  await board.teach({ idea: 'together', hand: 0 });
  const way = reach(board, 0, three.flies[0].at);
  assert.ok(way > 0.8 && way < 1.8, `${way}`);
  await board.teach(null);
  play(board, 0.1);
  assert.equal(figures(board).hand, null);
  board.dispose();
});

test("Pip draws his two lines one after the other, then they fly and Yellow is asked for", async () => {
  const { board, session } = open(three);
  const shown = board.teach(three.lesson);
  play(board, TEACH.line / 2);
  let traces = board.pictured().traces;
  assert.ok(traces[0].path.length > 1 && !traces[1], 'one line at a time');
  const cast = figures(board);
  assert.ok(cast.hand, 'the hand draws it');
  assert.ok(far(cast.hand, traces[0].path[traces[0].path.length - 1]) < 0.01, 'at the tip');
  const took = await until(board, shown, 0.05);
  assert.ok(took > TEACH.line && took < 2.5 * TEACH.line + 2 * TEACH.between);
  play(board, 0.1);
  traces = board.pictured().traces;
  assert.ok(traces[0] && traces[1]);
  assert.equal(figures(board).hand, null);
  assert.equal(pulses(board, 0), false, 'not before the try has flown');

  const flight = session.demo();
  await until(board, board.fly(flight));
  const miss = explain(three, flight);
  assert.equal(miss.why, 'late');
  assert.equal(miss.first.color, 'yellow', 'Yellow waits alone');
  await until(board, board.miss(miss));
  assert.equal(pulses(board, 0), true, 'the light to mend asks');
  assert.equal(pulses(board, 1), false);
  assert.deepEqual(board.pictured().traces.map((t) => t?.path.length > 1), [true, true, false, false], 'his lines stay');
  const [x, z] = three.lamps[0].at;
  assert.ok(reach(board, 0, [x, z], 6) > 1, 'a hand goes round the lantern');
  assert.ok(board.pictured().guide?.path.some((p) => Math.hypot(p[0] - x, p[1] - z) > 1), 'along a pale line');
  // as the game does at the next touch
  await board.teach(null);
  await board.miss(null);
  play(board, 0.1);
  assert.equal(pulses(board, 0), false);
  assert.equal(figures(board).hand, null);
  assert.equal(board.pictured().guide, null);
  board.dispose();
});

test('a tap skips to the question: both lines are there and Yellow asks', async () => {
  const { board } = open(three);
  const shown = board.teach(three.lesson);
  play(board, 0.3);
  board.skip();
  await until(board, shown, 0.05);
  play(board, 0.1);
  const traces = board.pictured().traces;
  assert.ok(traces[0] && traces[1]);
  assert.equal(pulses(board, 0), true);
  assert.ok(figures(board).hand, 'and the hand shows how');
  board.dispose();
});

test('a new level takes the lesson away', async () => {
  const { board, session } = open(three);
  await until(board, board.teach(three.lesson), 0.05);
  board.load(one, session.flight(), (await import('../../../src/render/places/index.js')).placeFor('garden'));
  play(board, 0.2);
  assert.deepEqual(board.pictured().traces, [null, null, null, null]);
  board.dispose();
});
