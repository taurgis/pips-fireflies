/** The party, the card after it, and a finger while the lights fly. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { setUp } from './game-setup.js';

/** A game whose board notes what is asked of it. */
function watched(options = {}) {
  const asked = [];
  const at = setUp({
    ...options,
    board: (board) => {
      const { hurry, party } = board;
      board.hurry = () => {
        asked.push('hurry');
        hurry();
      };
      board.party = () => {
        asked.push('party');
        party();
      };
      return board;
    },
  });
  return { ...at, asked };
}

test('the card comes a moment after the party, and a finger brings it at once', async () => {
  const { game, seen, asked, until, draw } = watched();
  game.start(1);
  draw(0, 0);
  await until(() => asked.includes('party'));
  assert.deepEqual(seen.parties, [true], 'the buttons are away');
  assert.equal(seen.solved.length, 0);
  assert.equal(game.busy, true);
  assert.equal(game.skippable, true);
  assert.equal(game.down(0, 0), false);
  assert.equal(seen.solved.length, 1);
  assert.equal(game.busy, false);
});

test('left alone, the card comes after a second of party', async () => {
  const { game, seen, asked, until, draw } = watched();
  game.start(1);
  draw(0, 0);
  await until(() => asked.includes('party'));
  const after = await until(() => seen.solved.length);
  assert.ok(after > 0.8 && after < 1.2, `${after.toFixed(2)} s`);
});

test('a level that is left during the party shows no card', async () => {
  const { game, seen, asked, until, wait, draw } = watched();
  game.start(1);
  draw(0, 0);
  await until(() => asked.includes('party'));
  game.close();
  await wait(2);
  assert.equal(seen.solved.length, 0);
});

test('a finger while the lights fly hurries them', async () => {
  const { game, seen, asked, until, draw } = watched({ solved: [1] });
  game.start(1);
  draw(0, 0);
  await until(() => seen.flying.at(-1) === true);
  game.down(0, 0);
  assert.deepEqual(asked, ['hurry']);
});

test('what is new in a level is seen at its own pace the first time', async () => {
  const { game, seen, asked, until, draw } = watched();
  game.start(1);
  draw(0, 0);
  await until(() => seen.flying.at(-1) === true);
  game.down(0, 0);
  assert.deepEqual(asked, []);
});
