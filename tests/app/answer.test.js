/** The ring and the tick of a touch that nothing else answers. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createAnswer } from '../../src/app/answer.js';
import { LEVELS } from '../../src/levels/index.js';

const level = LEVELS[0];
/** A point of the ground far from everything. */
const FAR = 90;

function setUp({ open = true, busy = false, skippable = false, chosen = null, took = false, pip = false } = {}) {
  const said = [];
  const handlers = createAnswer({
    marks: { ring: (x, y) => said.push(['ring', x, y]), tick: () => said.push(['tick']) },
    board: { toGround: (x, y) => [x, y], unitsFor: () => 0.6, poke: () => pip },
    game: { open: open ? { level, session: { paths: level.flies.map(() => null) } } : null, busy, skippable },
    taps: { chosen, handlers: { onDown: () => took, onTap() {} } },
  });
  return { handlers, said };
}

const rung = (options, x = FAR, y = FAR, moving = false) => {
  const { handlers, said } = setUp(options);
  handlers.onDown(x, y, moving);
  return said.map(([what]) => what);
};

test('a finger on empty ground gets a ring and a tick', () => {
  assert.deepEqual(rung(), ['ring', 'tick']);
});

test('so does one while the lights fly, and one behind the card', () => {
  assert.deepEqual(rung({ busy: true }), ['ring', 'tick']);
  assert.deepEqual(rung({ open: false }), ['ring', 'tick']);
});

test('on Pip he is the answer: a tick and no ring', () => {
  assert.deepEqual(rung({ pip: true }), ['tick']);
});

test('a touch with an answer of its own has no ring', () => {
  assert.deepEqual(rung({ took: true }), [], 'it took a light');
  assert.deepEqual(rung({ chosen: 1 }), [], 'the chosen line goes there');
  assert.deepEqual(rung({ skippable: true }), [], 'it skips to what comes next');
  const light = level.flies.find((fly) => !fly.given && !fly.route);
  assert.deepEqual(rung({}, ...light.at), [], 'it chooses a light');
});

test('a finger that is already on its way is not marked again', () => {
  assert.deepEqual(rung({}, FAR, FAR, true), []);
});
