/** The game screen on the real board and the live levels, with a screen that only notes what it is told. */
import { createGame } from '../../src/app/game.js';
import { LEVELS } from '../../src/levels/index.js';
import { placeFor } from '../../src/render/places/index.js';
import { createBoard } from '../../src/render/scene/BoardScene.js';
import { fakeEngine } from '../render/scene/stage.js';

const NONE = { top: 0, right: 0, bottom: 0, left: 0 };

/** The game with a screen that only notes what it is told. */
export function setUp({ solved = [], board: change = (board) => board, sfx = null, errors = null, releaseFingers } = {}) {
  const seen = { starts: [], missed: [], solved: [], sounds: [], syncs: [], flying: [], later: [], help: {}, ahead: [], parties: [] };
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
    partying: (on) => seen.parties.push(on),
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
      game.update(1 / 20);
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
