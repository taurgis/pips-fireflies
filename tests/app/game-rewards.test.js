/**
 * Light jars in the game itself (docs/design.md section 7): a finger draws, the
 * real save is written, and a jar comes only for a clever moment, once. The
 * board is a stand-in whose screen points are board points.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame } from '../../src/app/game.js';
import { createState } from '../../src/app/state.js';
import { FEATS } from '../../src/core/feats.js';
import { loadStore } from '../../src/platform/store.js';
import { DRAFTS } from '../core/levels.mjs';
import { installBrowser } from 'pips-engine/testing/fake-browser.js';

const flies = (x) => [{ at: [-x, 4], color: 'yellow' }, { at: [x, 4], color: 'blue' }];
const both = (at) => ({ at, needs: ['yellow', 'blue'] });
const board = (more) => ({ place: 'garden', w: 8, h: 10.4, rocks: [], role: 'use', dots: 2,
  flies: flies(2), lamps: [both([0, 0]), both([0, -3])], plan: [[[0, 0], [0, -3]], [[0, 0], [0, -3]]], ...more });
/** Two lanterns side by side: either can be first, and Pip takes the left one. */
const sides = board({ flies: flies(0.3), lamps: [both([-2, 0]), both([2, 0])], plan: [[[-2, 0], [2, 0]], [[-2, 0], [2, 0]]] });
const four = DRAFTS.find((l) => l.flies.length === 4 && l.dots > 1 && !l.flies.some((f) => f.route || f.mirrors !== undefined));
const LEVELS = [board(), board({ dots: 1 }), board({ dots: 3 }), sides, board({ light: 20 }), four]
  .map((level, i) => ({ ...level, lesson: undefined, id: i + 1 }));
const [THINK, EASY, HARD, SIDES, LIT, CROWD] = [1, 2, 3, 4, 5, 6];

const RIGHT = [[[0, 0], [0, -3]], [[0, 0], [0, -3]]];
const WRONG = [[[0, 0], [0, -3]], [[3, -1]]];

/** The game on a stand-in board and screen, with the real save. */
function setUp({ solved = [], feats = [] } = {}) {
  installBrowser();
  const state = createState(
    { audio: { setVolumes() {}, setMuted() {} }, board: { setCalm() {}, setExtraClear() {}, setQuality() {} } },
    { onApplied() {}, onCrash() {} },
  );
  state.change({ solved, feats });
  let level = null;
  const standIn = new Proxy({
    toGround: (x, y) => [x, y],
    unitsFor: () => 0.5,
    screenOf: (what) => {
      const at = typeof what === 'object' && 'fly' in what ? level.flies[what.fly].at : [0, 0];
      return { x: at[0], y: at[1] };
    },
  }, { get: (own, name) => own[name] ?? (() => {}) });
  const cards = [];
  let callbacks = null;
  const ui = new Proxy({ solved: (result) => cards.push(result), covers: () => null }, { get: (own, name) => own[name] ?? (() => {}) });
  const game = createGame({
    root: null, board: standIn, placeFor: () => null, levels: LEVELS,
    audio: { sfx() {}, pipSay() {}, scene() {} },
    reader: { speak() {}, stop() {}, canSpeak: () => false, silenced: () => false },
    onSolved: (id, moments) => state.solved(id, moments),
    solved: () => state.save.solved,
    restNow: () => null,
    onMoreTime() {}, leftHanded: () => false, known: () => 0, onKnown() {}, onHome() {}, onMap() {},
    createUi: (_root, given) => {
      callbacks = given;
      return ui;
    },
    insets: () => ({ top: 0, right: 0, bottom: 0, left: 0 }),
  });

  function start(id) {
    level = LEVELS[id - 1];
    game.start(id);
  }

  /** Draw each light through its stops, as a finger would. A light without stops keeps its line. */
  function draw(stops) {
    stops.forEach((through, i) => {
      if (!through) return;
      let at = level.flies[i].at;
      assert.ok(game.down(...at), `the finger takes light ${i}`);
      for (const next of through) {
        for (let k = 1; k <= 30; k++) game.move([{ x: at[0] + ((next[0] - at[0]) * k) / 30, y: at[1] + ((next[1] - at[1]) * k) / 30 }]);
        at = next;
      }
      game.up();
    });
  }

  /** Draw, tap Go, and see it through. @returns the card, or null after a miss */
  async function play(stops) {
    const count = cards.length;
    draw(stops);
    await callbacks.onGo();
    game.update(1); // the card comes after the party
    return cards.length > count ? cards.at(-1) : null;
  }

  return { game, state, start, play, help: () => callbacks.onHelp() };
}

/** All jars but this one: it is then the only one that can still come. */
const allBut = (feat) => FEATS.filter((name) => name !== feat);

const WAYS = {
  flash: { level: HARD, tries: [RIGHT] },
  own: { level: SIDES, tries: [[[[2, 0], [-2, 0]], [[2, 0], [-2, 0]]]] },
  short: { level: LIT, tries: [RIGHT] },
  crowd: { level: CROWD, tries: [LEVELS[CROWD - 1].plan] },
  together: { level: THINK, tries: [RIGHT] },
  change: { level: THINK, tries: [WRONG, [null, RIGHT[1]]] },
  first: { level: THINK, tries: [RIGHT] },
  again: { level: EASY, tries: [WRONG, [null, null], [null, null], [null, RIGHT[1]]] },
};

for (const feat of FEATS) {
  test(`the jar "${feat}" is earned by playing, and only once`, async () => {
    const at = setUp({ feats: allBut(feat) });
    const { level, tries } = WAYS[feat];
    at.start(level);
    let card = null;
    for (const stops of tries) card = await at.play(stops);
    assert.deepEqual(card?.earned, { feat });
    assert.equal(loadStore().feats.at(-1), feat);
    at.start(level);
    for (const stops of tries) card = await at.play(stops);
    assert.ok(card, 'solved again');
    assert.equal(card.earned, null);
    assert.equal(loadStore().feats.length, FEATS.length);
  });
}

test('an ordinary level gives nothing but the solved level, the first time and the next', async () => {
  const at = setUp();
  for (let time = 0; time < 2; time++) {
    at.start(EASY);
    const card = await at.play(RIGHT);
    assert.equal(card.earned, null);
  }
  assert.deepEqual(loadStore().feats, []);
  assert.equal(loadStore().newest, null);
});

test('at most one jar after a level, the rarest first', async () => {
  const at = setUp();
  at.start(HARD);
  assert.deepEqual((await at.play(RIGHT)).earned, { feat: 'flash' });
  assert.deepEqual(loadStore().feats, ['flash']);
});

test('a level that was solved before is never right "the first time"', async () => {
  const at = setUp({ solved: [HARD], feats: ['together'] });
  at.start(HARD);
  assert.equal((await at.play(RIGHT)).earned, null);
});

test('leaving a level half way does not wipe what happened on it', async () => {
  const at = setUp({ feats: ['together', 'change'] });
  at.start(THINK);
  assert.equal(await at.play(WRONG), null);
  at.game.close();
  at.start(THINK);
  assert.equal((await at.play([null, RIGHT[1]])).earned, null, 'not the first flight');
});

test('after Pip has helped, it is not "without help"', async () => {
  const at = setUp({ feats: ['together'] });
  at.start(THINK);
  at.help();
  assert.equal((await at.play(RIGHT)).earned, null);
});

test('two tabs keep both their jars', async () => {
  const at = setUp();
  const other = createState(
    { audio: { setVolumes() {}, setMuted() {} }, board: { setCalm() {}, setExtraClear() {}, setQuality() {} } },
    { onApplied() {}, onCrash() {} },
  );
  other.solved(20, ['crowd']);
  at.start(HARD);
  await at.play(RIGHT);
  assert.deepEqual(loadStore().feats, ['crowd', 'flash']);
  assert.deepEqual(loadStore().solved, [HARD, 20]);
});
