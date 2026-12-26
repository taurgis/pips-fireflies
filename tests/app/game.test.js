/**
 * The game screen on the real board and the live levels, without a page:
 * what a finger does, what Pip shows by himself, and that nothing that goes
 * wrong in the picture or the sound ends a level.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame } from '../../src/app/game.js';
import { createSession } from '../../src/core/session.js';
import { LEVELS } from '../../src/levels/index.js';
import { nextLevel } from '../../src/shared/campaign.js';
import { placeFor } from '../../src/render/places/index.js';
import { createBoard } from '../../src/render/scene/BoardScene.js';
import { fakeEngine } from '../render/scene/stage.js';

const NONE = { top: 0, right: 0, bottom: 0, left: 0 };

/** The game with a screen that only notes what it is told. */
function setUp({ solved = [], board: change = (board) => board, sfx = null, errors = null, releaseFingers } = {}) {
  const seen = { starts: [], missed: [], solved: [], sounds: [], syncs: [], flying: [], later: [], help: {}, ahead: [] };
  const report = (error) => {
    if (!errors) throw error;
    errors.push(error);
  };
  const board = change(createBoard(fakeEngine(), { report }));
  let callbacks = null;
  const ui = {
    start: (level, resumed, isNew) => seen.starts.push({ id: level.id, resumed, isNew }),
    sync: (state) => seen.syncs.push(state),
    drawing() {},
    flying: (on) => seen.flying.push(on),
    missed: (miss, attempts) => seen.missed.push({ miss, attempts }),
    solved: (result) => seen.solved.push(result),
    pipSays() {},
    pipSaysAfter: (key) => seen.later.push(key),
    pipAt() {},
    hold() {},
    covers: () => null,
    update() {},
    close() {},
  };
  const done = [...solved];
  const game = createGame({
    root: null, board, placeFor, levels: LEVELS,
    audio: {
      sfx: sfx ?? ((name) => seen.sounds.push(name)),
      pipSay() {}, scene() {},
    },
    reader: { speak() {}, stop() {}, canSpeak: () => false, silenced: () => false },
    onSolved: (id) => {
      const isNew = !done.includes(id);
      if (isNew) done.push(id);
      return { isNew, earned: null };
    },
    solved: () => done,
    restNow: () => null,
    onMoreTime() {},
    leftHanded: () => false,
    known: (idea) => seen.help[idea] ?? 0,
    onKnown: (idea, n) => { seen.help[idea] = n; },
    onHome() {},
    onMap() {},
    releaseFingers,
    createUi: (_root, given) => {
      callbacks = given;
      return ui;
    },
    insets: () => NONE,
    // Only noted: the steps run when a test runs them.
    prepareAhead: (plan) => seen.ahead.push(plan),
  });

  /** Play time until `ready` says so; the board is updated as the loop would. */
  async function until(ready, seconds = 40) {
    for (let t = 0; t < seconds; t += 1 / 20) {
      // Let what is waiting on the last picture go on.
      await new Promise((resolve) => setImmediate(resolve));
      if (ready()) return t;
      board.update(1 / 20);
    }
    throw new Error('it never happened');
  }
  const wait = (seconds) => {
    let t = 0;
    return until(() => (t += 1 / 20) > seconds);
  };

  /** Drag from a light to a lantern. */
  function draw(fly, lamp) {
    const from = board.screenOf({ fly });
    const to = board.screenOf({ lamp });
    const took = game.down(from.x, from.y);
    if (!took) return false;
    for (let k = 1; k <= 20; k++) game.move([{ x: from.x + ((to.x - from.x) * k) / 20, y: from.y + ((to.y - from.y) * k) / 20 }]);
    game.up();
    return true;
  }

  return { game, board, seen, until, wait, draw, ui: () => callbacks, done };
}

test('level 1: one line, the lights leave by themselves and the lantern burns', async () => {
  const { game, seen, until, draw } = setUp();
  game.start(1);
  assert.equal(draw(1, 0), false, 'the given line takes no finger');
  assert.equal(draw(0, 0), true);
  await until(() => seen.solved.length);
  assert.ok(seen.sounds.includes('pick') && seen.sounds.includes('leave') && seen.sounds.includes('solved'));
  assert.equal(game.running, false);
});

test('Pip tries level 3 first: the lights fly, the picture comes, then his question', async () => {
  const { game, seen, until } = setUp({ solved: [1, 2] });
  game.start(3);
  await until(() => seen.missed.length);
  assert.deepEqual(seen.flying, [false, true, false]);
  assert.equal(seen.missed[0].attempts, 0);
  assert.equal(seen.missed[0].miss.why, 'late');
  assert.equal(seen.syncs.at(-1).ready, true, 'his lines stay');
  assert.equal(game.busy, false);
});

test('where Pip has both lines wrong he takes them away again, and the board is as it opened', async () => {
  const { game, seen, until } = setUp({ solved: Array.from({ length: 120 }, (_, i) => i + 1) });
  game.start(121);
  await until(() => seen.missed.length);
  assert.equal(seen.missed[0].miss.why, 'order');
  assert.deepEqual(seen.syncs.at(-1), { drawn: 0, total: 2, ready: false, canUndo: false, canRedo: false });
});

test('a tap skips to the question, also while he draws', async () => {
  const { game, seen, until, wait } = setUp({ solved: [1, 2] });
  game.start(3);
  await wait(1);
  assert.equal(game.busy, true);
  assert.equal(game.down(0, 0), false);
  assert.ok(await until(() => seen.missed.length) < 1);
  assert.ok(!seen.flying.includes(true), 'nothing flies');
});

test('a solved level has no demonstration', async () => {
  const { game, seen, wait } = setUp({ solved: [1, 2, 3] });
  game.start(3);
  await wait(3);
  assert.equal(seen.missed.length, 0);
  assert.equal(game.busy, false);
});

test('after a miss the words follow the picture, and every line is still there', async () => {
  const { game, seen, until, draw, ui } = setUp({ solved: [1, 2, 3] });
  game.start(3);
  draw(0, 0);
  draw(1, 0);
  assert.ok(seen.sounds.includes('ready'), 'every line is there');
  const sync = seen.syncs.length;
  ui().onGo();
  await until(() => seen.sounds.includes('late'));
  assert.equal(seen.missed.length, 0, 'the picture first');
  await until(() => seen.missed.length);
  assert.equal(seen.missed[0].attempts, 1);
  assert.equal(seen.syncs.length, sync, 'nothing about the lines changed');
});

test('a finger during the held picture tells the words once, and draws at once', async () => {
  const { game, seen, until, wait, draw, ui } = setUp({ solved: [1, 2, 3] });
  game.start(3);
  draw(0, 0);
  draw(1, 0);
  ui().onGo();
  await until(() => seen.sounds.includes('late'));
  await wait(1);
  assert.equal(draw(0, 0), true);
  await wait(5);
  assert.equal(seen.missed.length, 1);
});

test('a finger that draws while the lights are on a losing way is not lost: they make way, and Pip has his say', async () => {
  const { game, board, seen, wait, draw, ui } = setUp({ solved: [1, 2, 3] });
  game.start(3);
  draw(0, 0);
  draw(1, 0);
  ui().onGo();
  await wait(0.5);
  const { x, y } = board.screenOf({ fly: 0 });
  assert.equal(game.down(x, y), false, 'a tap does not stop them');
  assert.equal(seen.flying.at(-1), true);
  assert.equal(game.down(300, 640, true), false, 'nor a finger that moves elsewhere');
  assert.equal(seen.flying.at(-1), true);
  assert.equal(game.down(x, y, true), true);
  assert.equal(seen.flying.at(-1), false);
  assert.equal(seen.missed.length, 1);
  game.move([{ x: x + 60, y }]);
  game.up();
  await wait(4);
  assert.equal(seen.missed.length, 1, 'said once');
  assert.equal(seen.syncs.at(-1).ready, true);
});

test('lights on a winning way fly on, whatever a finger does', async () => {
  const { game, board, seen, until, wait, draw, ui } = setUp({ solved: [1] });
  game.start(2);
  draw(0, 0);
  draw(1, 0);
  ui().onGo();
  await wait(0.5);
  const { x, y } = board.screenOf({ fly: 0 });
  assert.equal(game.down(x, y, true), false);
  await until(() => seen.solved.length);
});

test('taking a line lets go of no finger: that would put the pen of the keyboard away', () => {
  let released = 0;
  const { game, draw } = setUp({ solved: [1], releaseFingers: () => { released += 1; } });
  game.start(2);
  const before = released;
  assert.equal(draw(0, 0), true);
  assert.equal(released, before);
});

test('Go while a light has no line: that light calls, and nothing flies', async () => {
  const asked = [];
  const { game, seen, draw, ui } = setUp({
    solved: [1], board: (board) => Object.assign(board, { ask: (flies) => asked.push(flies) }),
  });
  game.start(2);
  draw(0, 0);
  ui().onGo();
  assert.deepEqual(asked, [[1]]);
  assert.ok(!seen.flying.includes(true));
  assert.ok(!seen.sounds.includes('button'));
});

test('a level left through Home goes on where it was, one only looked at starts afresh', async () => {
  const { game, seen, wait, draw } = setUp({ solved: [1] });
  game.start(2);
  await wait(1);
  game.close();
  game.start(2);
  assert.equal(seen.starts.at(-1).resumed, false);
  draw(0, 0);
  game.close();
  game.start(2);
  assert.equal(seen.starts.at(-1).resumed, true);
  assert.equal(seen.syncs.at(-1).drawn, 1);
  game.forget();
  game.close();
  game.start(2);
  assert.equal(seen.starts.at(-1).resumed, false);
});

test('Step back while the lights are on a winning way does not lock the level', async () => {
  const { game, seen, wait, draw, ui } = setUp({ solved: [1] });
  game.start(2);
  draw(0, 0);
  draw(1, 0);
  ui().onGo();
  await wait(0.5);
  ui().onUndo();
  assert.equal(seen.solved.length, 0);
  assert.equal(draw(1, 0), true);
});

test('the pale line of help stays while it is drawn over, and goes when that is done', async () => {
  const { game, board, wait, draw, ui } = setUp({ solved: [1] });
  game.start(2);
  await wait(1);
  ui().onHelp();
  const help = ui().onHelp();
  assert.equal(help.step, 2);
  await wait(0.2);
  assert.ok(board.pictured().guide?.pale);
  const from = board.screenOf({ fly: help.fly });
  assert.equal(game.down(from.x, from.y), true);
  await wait(0.2);
  assert.ok(board.pictured().guide?.pale, 'still there under the finger');
  game.cancelStroke();
  assert.equal(draw(help.fly, 0), true);
  await wait(0.2);
  assert.equal(board.pictured().guide, null);
});

test('a board and a sound that throw never end a level', async () => {
  const errors = [];
  const real = globalThis.setTimeout;
  // What is reported comes back later as an error of the page.
  globalThis.setTimeout = (run, ms) => (ms ? real(run, ms) : real(() => {
    try {
      run();
    } catch (error) {
      errors.push(error);
    }
  }));
  try {
    const broken = () => {
      throw new Error('broken');
    };
    const { game, seen, until, draw, ui } = setUp({
      solved: [1], errors, sfx: broken,
      board: (board) => Object.assign(board, {
        fly: () => Promise.reject(new Error('broken')), miss: broken, party: broken, goHome: broken, teach: broken,
      }),
    });
    game.start(2);
    draw(0, 0);
    draw(1, 0);
    ui().onGo();
    await until(() => seen.solved.length);
    assert.ok(errors.length);
  } finally {
    globalThis.setTimeout = real;
  }
});

test('the next place is made ahead at the last level before it, and not sooner', async () => {
  const upTo = (n) => Array.from({ length: n }, (_, i) => i + 1);
  /** Run everything that was asked to be made ahead, and note what it was. */
  const ahead = async (levelId) => {
    const { game, board, seen, wait } = setUp({ solved: upTo(levelId - 1) });
    const made = { places: [], levels: [] };
    board.ahead = (place, level) => [() => {
      if (level) made.levels.push(level.id);
      else made.places.push(place);
    }];
    game.start(levelId);
    await wait(1);
    for (const plan of seen.ahead) for (const step of plan()) step();
    return { made, game, seen };
  };

  const early = await ahead(12);
  assert.deepEqual(early.made.places, [], 'everything ahead is in the garden');
  assert.deepEqual(early.made.levels, [13], 'the bushes and stones of the next level');

  const last = await ahead(20);
  assert.deepEqual(last.made.places, [placeFor('pond')], 'level 21 is at the pond');
  assert.deepEqual(last.made.levels, [21]);
});

test('for the night map every reached place is made ahead, and no bushes or stones', async () => {
  const { game, board, seen, wait } = setUp({ solved: Array.from({ length: 30 }, (_, i) => i + 1) });
  const made = [];
  board.ahead = (place, level) => [() => made.push(level ?? place)];
  for (const step of game.mapAhead('forest')) step();
  assert.deepEqual(made, [placeFor('garden'), placeFor('pond')], 'the forest is prepared with its level');

  game.start(21);
  await wait(1);
  seen.ahead.length = 0;
  made.length = 0;
  game.close();
  for (const plan of seen.ahead) for (const step of plan()) step();
  assert.deepEqual(made, [placeFor('garden')], 'leaving a level: the other places, the pond is on the screen');
});

test('the board makes a place ahead in the steps of its recipe, without showing it', () => {
  const board = createBoard(fakeEngine(), {});
  const pond = placeFor('pond');
  const steps = [...board.ahead(pond)];
  assert.ok(steps.length > 3);
  for (const step of steps) step();
  assert.equal([...board.ahead(pond)].length, 0, 'it is all made');
  pond.build('balanced');
});

test('the bushes and stones of a level that is to come are built once', () => {
  const board = createBoard(fakeEngine(), {});
  const level = LEVELS.find(({ id }) => id === 21);
  const pond = placeFor(level.place);
  let built = 0;
  const counted = { ...pond, rocks: (...args) => { built += 1; return pond.rocks(...args); } };
  for (const step of board.ahead(counted, level)) step();
  assert.equal(built, 1);
  board.load(level, createSession(level).flight(), counted);
  assert.equal(built, 1, 'the level hangs in what was made');
  board.load(level, createSession(level).flight(), counted);
  assert.equal(built, 2, 'shown once, and then built anew');
  board.dispose();
});

test('a save from a version before goes on at the first level that is new to it', () => {
  const upTo = (n) => Array.from({ length: n }, (_, i) => i + 1);
  assert.equal(nextLevel(upTo(10), LEVELS.length), 11);
  assert.equal(nextLevel(upTo(8), LEVELS.length), 9);
  assert.equal(nextLevel(upTo(50), LEVELS.length), 51);
  assert.equal(nextLevel(upTo(100), LEVELS.length), 101);
  assert.equal(LEVELS.length, 200);
});
