/** Drawing by taps in the game: the choice, the pieces, and when the choice is put away. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createSession } from '../../src/core/session.js';
import { LEVELS } from '../../src/levels/index.js';

const { createTapDraw } = await import('../../src/app/tap-draw.js');

/** A board whose screen is the world, ten pixels to a unit. */
const board = /** @type {any} */ ({
  screenOf: (what) => {
    const [x, z] = what.at ?? LEVELS[0].flies[what.fly].at;
    return { x: x * 10, y: z * 10 };
  },
  toGround: (x, y) => [x / 10, y / 10],
  unitsFor: () => 0.62,
});

function open() {
  const level = LEVELS[0];
  const session = createSession(level);
  const marks = [];
  const doc = /** @type {any} */ ({
    body: { appendChild: (node) => marks.push(node) },
    createElement: () => ({ style: {}, hidden: false, setAttribute() {} }),
  });
  const game = {
    busy: false,
    open: /** @type {any} */ ({ session, level }),
    stroke: null,
    down(x, y, moving, piece) {
      const grab = piece ?? session.grab(board.toGround(x, y), 0.62);
      game.stroke = grab && session.begin(grab);
      return Boolean(grab);
    },
    move(points) {
      for (const { x, y } of points) game.stroke?.to(board.toGround(x, y));
    },
    up() {
      game.stroke?.end();
      game.stroke = null;
    },
    cancelStroke() {
      game.stroke?.cancel();
      game.stroke = null;
    },
  };
  const taps = createTapDraw({ doc, board, game });
  /** A tap as the finger input hands it on. */
  const tap = (at) => {
    const [x, y] = [at[0] * 10, at[1] * 10];
    if (taps.handlers.onDown(x, y)) taps.handlers.onCancel();
    taps.handlers.onTap(x, y);
    taps.update(1);
  };
  return { level, session, game, taps, tap, marks };
}

test('a tap on a light chooses her, taps draw her line, and Step back takes off one piece', () => {
  const { level, session, taps, tap, marks } = open();
  tap([0, 0]);
  assert.equal(taps.chosen, null, 'a palm on an empty board does nothing');
  tap(level.flies[0].at);
  assert.equal(taps.chosen, 0);
  assert.equal(marks[0].hidden, false);
  tap([-2, 2]);
  const one = session.paths[0];
  tap([0, 1]);
  assert.ok(session.paths[0].length > one.length);
  assert.ok(Math.hypot(session.paths[0].at(-1)[0], session.paths[0].at(-1)[1] - 1) < 0.2);
  session.undo();
  assert.deepEqual(session.paths[0], one);
  assert.equal(taps.chosen, 0);
  tap(level.flies[0].at);
  assert.equal(taps.chosen, null, 'on the light again: done');
  assert.equal(marks[0].hidden, true);
});

test('a second tap on the light right away is a double tap, not done', () => {
  const { level, taps } = open();
  taps.tap(level.flies[0].at[0] * 10, level.flies[0].at[1] * 10);
  taps.tap(level.flies[0].at[0] * 10, level.flies[0].at[1] * 10);
  assert.equal(taps.chosen, 0);
});

test('a tap that only skips what Pip shows draws nothing', () => {
  const { level, session, game, taps, tap } = open();
  tap(level.flies[0].at);
  game.busy = true;
  taps.handlers.onDown(0, 0);
  game.busy = false;
  taps.handlers.onTap(0, 0);
  assert.equal(session.paths[0], null);
});

test('flying lights and a solved level put the choice away', () => {
  const { level, game, taps, tap } = open();
  tap(level.flies[0].at);
  game.busy = true;
  taps.update(0.1);
  game.busy = false;
  assert.equal(taps.chosen, null);
  assert.equal(taps.press(0), 'started');
  game.open = null;
  assert.equal(taps.chosen, null);
});

test('dragging the chosen line keeps the choice, drawing another one puts it away', () => {
  const { level, session, taps, tap } = open();
  tap(level.flies[0].at);
  tap([-2, 2]);
  const end = session.paths[0].at(-1);
  taps.handlers.onDown(end[0] * 10, end[1] * 10);
  taps.handlers.onMove([{ x: 0, y: 0 }]);
  taps.handlers.onUp();
  assert.equal(taps.chosen, 0);
  taps.handlers.onDown(1000, 1000);
  assert.equal(taps.chosen, 0, 'a palm');
  const grab = session.grab;
  session.grab = () => ({ fly: 1, from: 0 });
  taps.handlers.onDown(0, 0);
  taps.handlers.onUp();
  session.grab = grab;
  assert.equal(taps.chosen, null);
});

test('a light chosen again draws her line anew, the end of the line takes it further', () => {
  const { level, session, taps, tap } = open();
  tap(level.flies[0].at);
  tap([-2, 2]);
  tap(level.flies[0].at);
  const first = session.paths[0];
  tap(level.flies[0].at);
  assert.equal(session.paths[0], first, 'choosing changes nothing yet');
  tap([1, 3]);
  assert.ok(Math.abs(session.paths[0].at(-1)[0] - 1) < 0.2, 'from the light');
  assert.ok(session.paths[0].every((p) => p[1] > 2.5), 'the old line is gone');
  session.undo();
  assert.equal(session.paths[0], first);
  tap([1, 3]);
  assert.ok(session.paths[0].every((p) => p[1] > 2.5), 'after Step back the next piece is anew as before');
  session.undo();
  tap(level.flies[0].at);
  assert.equal(taps.chosen, null);
  tap(first.at(-1));
  assert.equal(taps.chosen, 0);
  tap([1, 1]);
  first.slice(0, 5).forEach(([x, z], i) => assert.ok(Math.hypot(session.paths[0][i][0] - x, session.paths[0][i][1] - z) < 0.05, 'the line goes on from its end'));
  assert.ok(session.paths[0].length > first.length);
});
