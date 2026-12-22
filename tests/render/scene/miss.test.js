/** What a miss shows, for every kind of miss: the picture first, the right lantern, then home. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { fly } from '../../../src/core/flight.js';
import { explain } from '../../../src/core/miss.js';
import { lineThrough } from '../../../src/core/path.js';
import { LEVELS as OPENING } from '../../../src/levels/part-01.js';
import { LEVELS as GLOW } from '../../../src/levels/part-02.js';
import { LEVELS as HEDGEHOG } from '../../../src/levels/part-04.js';
import { createMissShow, MISS } from '../../../src/render/scene/miss.js';
import { figures, open, play, until } from './stage.js';

/** A level of its own, on the garden board. */
const board8 = (extra) => ({ id: 90, place: 'garden', w: 8, h: 10.4, rocks: [], role: 'show', dots: 1, plan: [[], []], ...extra });
const near = (a, [x, z], room = 0.1) => Math.hypot(a.x - x, a.z - z) < room;

/** A flight that fails, shown on the board until its picture holds. */
async function missed(level, stops) {
  const lines = level.flies.map((f, i) => (stops[i] ? lineThrough(level, f.at, stops[i]) : null));
  const flight = fly(level, lines);
  const miss = explain(level, flight);
  assert.ok(miss, 'it has to miss');
  const rests = [];
  const spy = (context) => createMissShow(Object.assign(Object.create(context), {
    rest(path) {
      rests.push(path);
      context.rest(path);
    },
  }));
  const { board } = open(level, { miss: spy });
  board.lines(flight);
  await until(board, board.fly(flight));
  let over = false;
  const shown = board.miss(miss).then(() => { over = true; });
  // back to the moment, and then half way through the hold
  for (let t = 0; t < MISS.back + MISS.hold / 3; t += 0.05) {
    board.update(0.05);
    await null;
  }
  assert.equal(over, false, 'the words come only after the picture');
  return { board, miss, flight, rests, shown, isOver: () => over };
}

/** The picture holds for about three seconds, and only then is it over. */
async function ends({ board, shown, isOver }) {
  const took = await until(board, shown, 0.05);
  assert.ok(isOver());
  assert.ok(took + MISS.back + MISS.hold / 3 > MISS.hold, 'held long enough');
  play(board, 0.1);
}

test('a late light: the circle stands on its line, where it was when the first one came', async () => {
  const level = OPENING[3];
  const straight = level.lamps[0].at;
  const at = await missed(level, [[straight], [straight]]);
  const { board, miss } = at;
  assert.equal(miss.why, 'late');
  let cast = figures(board);
  assert.ok(near(cast.circle && { x: cast.circle.x, z: cast.circle.z }, miss.other.at, 0.01));
  assert.ok(Math.abs(miss.other.at[0] - cast.flies[miss.other.fly].x) < 0.3 && Math.abs(miss.other.at[1] - cast.flies[miss.other.fly].z) < 0.3);
  assert.ok(cast.lamps[0].ring && cast.lamps[0].ring.color === miss.first.color);
  assert.equal(cast.lamps[0].ring.left < 1, true);
  assert.ok(at.rests.some(Boolean), 'the piece it still had to fly');

  await ends(at);
  cast = figures(board);
  assert.ok(near(cast.flies[0], level.flies[0].at) && near(cast.flies[1], level.flies[1].at), 'everybody is home');
  assert.ok(cast.circle, 'the circle stays');
  assert.ok(at.rests[at.rests.length - 1], 'and so does the white piece');
  assert.equal(cast.lamps[0].ring, null);

  board.miss(null);
  play(board, 0.1);
  assert.equal(figures(board).circle, null);
  assert.equal(at.rests[at.rests.length - 1], null);
  board.dispose();
});

test('a tap skips the held picture, and the lights go home', async () => {
  const lamp = OPENING[3].lamps[0].at;
  const at = await missed(OPENING[3], [[lamp], [lamp]]);
  at.board.skip();
  const took = await until(at.board, at.shown, 0.05);
  assert.ok(took < MISS.home + 0.3);
  at.board.dispose();
});

test('nobody came with a colour: the empty pane of that lantern blinks', async () => {
  const level = board8({
    flies: [{ at: [-3, 3], color: 'yellow' }, { at: [3, 3], color: 'blue' }],
    lamps: [{ at: [-2, -3], needs: ['yellow', 'blue'] }, { at: [2.5, 0], needs: ['yellow', 'blue'] }],
  });
  const at = await missed(level, [[[2.5, 0]], null]);
  assert.equal(at.miss.why, 'alone');
  assert.equal(at.miss.lamp, 1);
  const cast = figures(at.board);
  assert.equal(cast.lamps[1].blink[0], 0, 'yellow has been');
  assert.equal(cast.lamps[0].blink, undefined, 'only the lantern where it went wrong');
  assert.ok(cast.lamps[1].ring);
  let brightest = 0;
  play(at.board, 0.6, 0.05, () => { brightest = Math.max(brightest, figures(at.board).lamps[1].blink[1]); });
  assert.ok(brightest > 0.8, 'the empty pane of blue');
  await ends(at);
  assert.equal(figures(at.board).lamps[1].blink, undefined);
  at.board.dispose();
});

test('a light that ran out stands dark at the end of its line', async () => {
  const level = GLOW[0];
  const lines = level.lesson.demo.lines;
  const at = await missed(level, lines);
  assert.equal(at.miss.other.spent, true);
  const { fly: i } = at.miss.other;
  const cast = figures(at.board);
  assert.equal(cast.flies[i].light, 0);
  const path = lineThrough(level, level.flies[i].at, lines[i]);
  assert.ok(near(cast.flies[i], path[path.length - 1]));
  assert.ok(at.rests.some((rest) => rest && rest.length > 10), 'the rest of the way, drawn as a line');
  await ends(at);
  assert.equal(figures(at.board).flies[i].light, 1);
  at.board.dispose();
});

test('the hedgehog wakes: it sits up and both lights stand still with it', async () => {
  const level = HEDGEHOG[0];
  const at = await missed(level, level.lesson.demo.lines);
  assert.equal(at.miss.why, 'wake');
  const cast = figures(at.board);
  assert.equal(cast.sleepers[0].awake, 1);
  assert.ok(at.miss.flies.every((i) => Math.hypot(cast.flies[i].x - level.sleepers[0].at[0], cast.flies[i].z - level.sleepers[0].at[1]) < 1.3));
  await ends(at);
  assert.equal(figures(at.board).sleepers[0].awake, 0);
  at.board.dispose();
});

test('a sleeper that nobody fetched: a circle around its bed', async () => {
  const level = board8({
    flies: [{ at: [-3, 3], color: 'yellow' }, { at: [3, 3], color: 'blue', asleep: true }],
    lamps: [{ at: [0, -3], needs: ['yellow', 'blue'] }],
  });
  const at = await missed(level, [[[0, -3]], [[0, -3]]]);
  assert.equal(at.miss.why, 'abed');
  assert.ok(near(figures(at.board).circle && { ...figures(at.board).circle }, level.flies[1].at));
  await ends(at);
  assert.ok(figures(at.board).circle);
  at.board.dispose();
});

test('out of turn: the lantern that had to go first calls', async () => {
  const level = board8({
    flies: [{ at: [-3, 3], color: 'yellow' }, { at: [3, 3], color: 'blue' }],
    lamps: [{ at: [0, 0], needs: ['yellow', 'blue'], n: 2 }, { at: [0, -3], needs: ['yellow', 'blue'], n: 1 }],
  });
  const at = await missed(level, [[[0, 0], [0, -3]], [[0, 0], [0, -3]]]);
  assert.equal(at.miss.why, 'order');
  assert.equal(at.miss.before, 1);
  play(at.board, 0.15);
  assert.equal(figures(at.board).lamps[1].blink.length, 2);
  await ends(at);
  at.board.dispose();
});

test('an idea may add to the picture of a miss', async () => {
  const level = OPENING[3];
  const lamp = level.lamps[0].at;
  const lines = level.flies.map((f) => lineThrough(level, f.at, [lamp]));
  const flight = fly(level, lines);
  const seen = [];
  const idea = { name: 'x', uses: () => true, miss: () => (cast, moment, k) => seen.push(k) };
  const { board } = open(level, { miss: (context) => createMissShow(context, [idea]) });
  board.lines(flight);
  await until(board, board.fly(flight));
  await until(board, board.miss(explain(level, flight)), 0.05);
  assert.ok(seen.length > 10);
  assert.ok(Math.max(...seen) <= 1);
  board.dispose();
});

test('a tap while the picture goes back to its moment also skips the hold', async () => {
  const level = OPENING[2];
  const { board, session } = open(level);
  const flight = session.demo();
  board.lines(flight);
  const shown = board.miss(explain(level, flight));
  play(board, 0.1);
  board.skip();
  assert.ok(await until(board, shown) < 1);
  board.dispose();
});
