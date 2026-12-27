/** The board between the flights: the finger, the glide home, help, the seams and the camera. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { fly } from '../../../src/core/flight.js';
import { length, lineThrough, position } from '../../../src/core/path.js';
import { placeFor } from '../../../src/render/places/index.js';
import { EXAMPLES } from '../../core/levels.mjs';
import { fakeEngine, figures, open, play, until } from './stage.js';

/** Yellow far from the lantern, blue near it, and a red light with a second lantern to itself. */
const LEVEL = {
  id: 1, place: 'garden', w: 8, h: 10.4,
  flies: [{ at: [-3, 4], color: 'yellow' }, { at: [2, 0], color: 'blue' }],
  lamps: [{ at: [0, -2], needs: ['yellow', 'blue'] }],
  rocks: [[2.5, 3, 0.6]], plan: [[[0, -2]], [[0, -2]]], role: 'show', dots: 1,
};
const line = (i, ...via) => lineThrough(LEVEL, LEVEL.flies[i].at, via);
const flightOf = (a, b) => fly(LEVEL, [a, b]);
const tip = (path) => path[path.length - 1];
const near = (shown, [x, z], room = 0.05) => Math.hypot(shown.x - x, shown.z - z) < room;

test('while a finger draws, the others stand on their lines as many steps along', () => {
  const blue = line(1, [3, 3], [-2, 2], [-2, -3]);
  const { board } = open(LEVEL);
  const yellow = line(0, [-3, 1]);
  const flight = flightOf(yellow, blue);
  board.lines(flight, { fly: 0, s: length(yellow) });
  play(board, 0.1);
  const [drawn, other] = figures(board).flies;
  assert.ok(near(drawn, tip(yellow)), 'the drawn light is at the tip');
  assert.ok(near(other, position(blue, flight.tracks[1].len, length(yellow))), 'the other flew as long');
  assert.ok(length(blue) > length(yellow));
  board.dispose();
});

test('the preview glows and lights as the flight will', () => {
  const blue = line(1, [0, -2]);
  const yellow = line(0, [-3, 0], [0, -2]);
  const flight = flightOf(yellow, blue);
  const { board } = open(LEVEL);
  // Blue is there, yellow still on its way: blue's half is full and a ring runs out.
  board.lines(flight, { fly: 0, s: flight.lamps[0].visits[1][0].s + 0.2 });
  play(board, 0.1);
  let lamp = figures(board).lamps[0];
  assert.deepEqual(lamp.had, [0, 1]);
  assert.equal(lamp.ring.color, 'blue');
  assert.ok(lamp.ring.left > 0.8);
  board.lines(flight, { fly: 0, s: length(yellow) });
  play(board, 0.1);
  lamp = figures(board).lamps[0];
  assert.equal(lamp.lit, flight.lamps[0].lit ? 1 : 0);
  board.dispose();
});

test('a lifted finger sends all lights home, and a new line may start on the way', () => {
  const yellow = line(0, [-3, 0]);
  const flight = flightOf(yellow, null);
  const { board } = open(LEVEL);
  board.lines(flight, { fly: 0, s: length(yellow) });
  play(board, 0.1);
  board.goHome();
  board.lines(flight);
  play(board, 0.2);
  const halfway = figures(board).flies[0];
  assert.ok(!near(halfway, tip(yellow), 0.3) && !near(halfway, LEVEL.flies[0].at, 0.3), 'on its way');
  const blue = line(1, [2, -1]);
  board.lines(flightOf(yellow, blue), { fly: 1, s: length(blue) });
  play(board, 0.5);
  assert.ok(near(figures(board).flies[1], tip(blue)), 'the glide gave way to the finger');
  board.goHome();
  board.lines(flightOf(yellow, blue));
  play(board, 0.6);
  assert.ok(near(figures(board).flies[0], LEVEL.flies[0].at));
  assert.ok(near(figures(board).flies[1], LEVEL.flies[1].at));
  board.dispose();
});

test('a light without a line asks for one, and lines are drawn for those that have one', () => {
  const { board } = open(LEVEL);
  board.lines(flightOf(line(0, [-3, 0]), null));
  play(board, 0.1);
  assert.equal(figures(board).flies[0].ask, 0);
  assert.ok(figures(board).flies[1].ask > 0);
  assert.deepEqual(board.pictured().traces.map(Boolean), [true, false, false, false]);
  board.dispose();
});

test('in calm motion nothing bobs, nothing glides and nothing asks for frames', () => {
  const { board, engine } = open(LEVEL);
  board.setCalm(true);
  play(board, 1.5);
  assert.equal(board.lively, false);
  const bodies = engine.scene.getObjectByName('body');
  const before = [...bodies.instanceMatrix.array];
  play(board, 0.4);
  assert.deepEqual([...bodies.instanceMatrix.array], before);
  const yellow = line(0, [-3, 0]);
  board.lines(flightOf(yellow, null), { fly: 0, s: length(yellow) });
  board.goHome();
  play(board, 0.05);
  assert.ok(near(figures(board).flies[0], LEVEL.flies[0].at), 'home at once');
  board.dispose();
});

test('figures arrive within half a second and never hold up the finger', async () => {
  const { board } = open(LEVEL);
  const arrival = board.arrive();
  assert.equal(figures(board).flies[0].size, 0);
  assert.equal(figures(board).lamps[0].size, 0);
  const seconds = await until(board, arrival, 1 / 60);
  assert.ok(seconds <= 0.5, `${seconds} s`);
  assert.equal(figures(board).flies[0].size ?? 1, 1);
  board.arrive();
  const yellow = line(0, [-3, 0]);
  board.lines(flightOf(yellow, null), { fly: 0, s: length(yellow) });
  play(board, 0.05);
  assert.equal(figures(board).flies[0].size ?? 1, 1);
  board.dispose();
});

test('help with a forgotten bed: the sleeper calls, and no lantern', () => {
  const { board } = open(LEVEL);
  board.help({ step: 1, lamp: 0, bed: 1 });
  play(board, 0.2);
  assert.ok(figures(board).flies[1].ask >= 1);
  assert.ok(!(figures(board).lamps[0].pop > 0));
  board.dispose();
});

test('help: a lantern calls, then a pale line with a hand, then all lines', () => {
  const { board } = open(LEVEL);
  board.help({ step: 1, lamp: 0 });
  play(board, 0.2);
  assert.ok(figures(board).lamps[0].pop > 0);
  const pale = line(0, [-3, 0], [0, -2]);
  board.help({ step: 2, fly: 0, path: pale });
  play(board, 1.2);
  assert.ok(board.pictured().guide.pale);
  assert.equal(board.pictured().traces[0], null, 'the old line makes way at once');
  assert.ok(figures(board).hand);
  assert.ok(board.lively, 'the hand moves');
  // The session took the old line away: the pale one stays.
  board.lines(flightOf(null, null));
  play(board, 0.1);
  assert.ok(board.pictured().guide.pale);
  // The child draws over it: the pale line stays under the child's own.
  board.lines(flightOf(line(0, [-3, 1]), null), { fly: 0, s: 3 });
  play(board, 0.1);
  assert.ok(!board.pictured().traces[0].pale);
  assert.ok(board.pictured().guide.pale);
  assert.equal(figures(board).hand, null);
  board.help(null);
  play(board, 0.1);
  assert.equal(board.pictured().guide, null);
  board.help({ step: 3, paths: [pale, line(1, [0, -2])] });
  play(board, 0.1);
  assert.deepEqual(board.pictured().traces.slice(0, 2).map((trace) => trace.path.length > 1 && !trace.pale), [true, true]);
  board.dispose();
});

test('the miss seam goes back to a moment, holds it and can be skipped', async () => {
  let context;
  const miss = (board) => {
    context = board;
    return {
      async show(found) {
        const alive = board.token();
        await board.glide(found.s, 0.4);
        board.dress('ring', (cast) => {
          cast.circle = { x: 1, z: 1 };
        });
        await board.wait(3);
        if (alive()) await board.glide(0, 0.4);
      },
      clear: () => board.dress('ring', null),
    };
  };
  const yellow = line(0, [0, -2]);
  const blue = line(1, [0, -2]);
  const flight = flightOf(yellow, blue);
  const { board } = open(LEVEL, { miss });
  await until(board, board.fly(flight));
  const shown = board.miss({ why: 'late', s: 2 });
  await until(board, context.wait(0.5));
  assert.equal(context.step, 2);
  assert.ok(near(figures(board).flies[0], position(yellow, flight.tracks[0].len, 2)), 'back to the moment');
  assert.deepEqual(figures(board).circle, { x: 1, z: 1 });
  board.skip();
  await until(board, shown);
  assert.ok((await until(board, Promise.resolve())) < 0.1);
  board.miss(null);
  play(board, 0.1);
  assert.equal(figures(board).circle, null);
  board.dispose();
});

test('the lesson seam may draw a line of its own for a light', () => {
  const pips = line(0, [-3, 0]);
  const teach = (board) => ({
    show() {
      board.trace(0, { path: pips, hues: [{ s: 0, color: 'yellow' }] });
      return Promise.resolve();
    },
    clear: () => board.trace(0, null),
  });
  const { board } = open(LEVEL, { teach });
  board.teach({ idea: 'together' });
  play(board, 0.1);
  assert.equal(board.pictured().traces[0].path, pips);
  board.teach(null);
  play(board, 0.1);
  assert.equal(board.pictured().traces[0], null);
  board.dispose();
});

test('a party makes Pip and the lanterns jump, and a good night settles the lights', async () => {
  const { board } = open(LEVEL);
  board.party();
  play(board, 0.4);
  assert.ok(figures(board).lamps[0].pop > 0.3);
  play(board, 4);
  assert.equal(figures(board).lamps[0].pop, 0);
  await until(board, board.goodNight());
  const [a, b] = figures(board).flies;
  assert.ok(near(a, LEVEL.lamps[0].at, 0.5) && near(b, LEVEL.lamps[0].at, 0.5));
  board.dispose();
});

test('every idea of the examples loads, draws and can be shown', () => {
  const { board } = open(EXAMPLES[0]);
  for (const level of EXAMPLES) {
    board.load(level, fly(level, level.flies.map(() => null)), placeFor(level.place));
    play(board, 0.1);
    assert.equal(figures(board).sleepers.length, level.sleepers?.length ?? 0);
    assert.equal(figures(board).flowers.length, level.flowers?.length ?? 0);
  }
  board.dispose();
});

/** The buttons as ui/base/variables.css keeps room for them: at the top and the bottom, or aside. */
const UPRIGHT = { top: 76, right: 0, bottom: 96, left: 0 };
const SIDEWAYS = { top: 26, right: 124, bottom: 4, left: 124 };

for (const [width, height, insets, least] of [[375, 667, UPRIGHT, 330], [320, 568, UPRIGHT, 280], [667, 375, SIDEWAYS, 200], [1024, 768, { top: 92, right: 0, bottom: 112, left: 0 }, 380]]) {
  test(`at ${width}x${height} the board is at least ${least} px wide and clear of the buttons`, () => {
    const { board } = open(LEVEL, { engine: fakeEngine({ width, height }) });
    board.setInsets(insets);
    const corners = [[-4, -5.2], [4, -5.2], [-4, 5.2], [4, 5.2]].map(([x, z]) => ({ x, z }));
    const level = { ...LEVEL, lamps: corners.map(({ x, z }) => ({ at: [x, z], needs: ['yellow', 'blue'] })) };
    board.load(level, fly(level, level.flies.map(() => null)), placeFor('garden'));
    const points = corners.map((_, lamp) => board.screenOf({ lamp }));
    for (const { x, y } of points) {
      assert.ok(x >= insets.left - 1 && x <= width - insets.right + 1, `x ${x}`);
      assert.ok(y >= insets.top - 1 && y <= height - insets.bottom + 1, `y ${y}`);
    }
    const wide = points[3].x - points[2].x;
    assert.ok(wide >= least, `${wide} px`);
    // A finger on a thing is that thing on the ground.
    const [x, z] = board.toGround(points[1].x, points[1].y);
    assert.ok(Math.hypot(x - 4, z + 5.2) < 0.01, `${x} ${z}`);
    const fingertip = board.unitsFor(28);
    assert.ok(fingertip > 0.3 && fingertip < 1.6, `${fingertip}`);
    const pip = board.screenOf('pip');
    assert.ok(pip.y > 0 && pip.y < height);
    assert.ok(board.poke(pip.x, pip.y), 'a finger on Pip');
    assert.ok(!board.poke(points[1].x, points[1].y), 'a finger on a lantern');
    board.dispose();
  });
}

test('preparing a level takes a few short steps and leaves the board as it was', () => {
  const { board, engine } = open(LEVEL);
  const before = engine.scene.children.length;
  const steps = [...board.prepare(LEVEL, placeFor('garden'))];
  assert.ok(steps.length >= 2);
  for (const step of steps) step();
  assert.equal(engine.scene.children.length, before);
  board.dispose();
  assert.equal(engine.scene.children.length, 0);
});

test('what was prepared has its bushes and stones made: the tap builds none', () => {
  const garden = placeFor('garden');
  let made = 0;
  const counted = {
    ...garden,
    rocks: (rocks, preset) => {
      made += 1;
      return garden.rocks(rocks, preset);
    },
  };
  const { board } = open(LEVEL);
  const next = { ...LEVEL, id: 2 };
  for (const step of board.prepare(next, counted)) step();
  assert.equal(made, 1);
  board.load(next, flightOf(null, null), counted);
  assert.equal(made, 1);
  board.dispose();
});

test('the ground of a place is built once and kept for its next levels', () => {
  const garden = placeFor('garden');
  let built = 0;
  const counted = {
    ...garden,
    build: (preset) => {
      built += 1;
      return garden.build(preset);
    },
  };
  const { board } = open(LEVEL);
  // Another quality than `open` used, so the first of these two does build.
  board.setQuality('saver');
  board.load(LEVEL, flightOf(null, null), counted);
  board.load({ ...LEVEL, id: 2, rocks: [] }, flightOf(null, null), counted);
  assert.equal(built, 1);
  board.dispose();
});
