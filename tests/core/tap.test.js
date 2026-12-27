/** Drawing by taps: what a tap means, and that every level can be drawn that way. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createSession } from '../../src/core/session.js';
import { isDrawn } from '../../src/core/session/grab.js';
import { readTap } from '../../src/core/session/tap.js';
import { dist } from '../../src/core/path.js';
import { LEVELS } from '../../src/levels/index.js';

/** A fingertip on a phone, in world units. */
const ROOM = 0.62;

const level = /** @type {any} */ ({
  w: 8, h: 10.4,
  flies: [{ at: [-3, 4], color: 'yellow' }, { at: [3, 4], color: 'blue' }, { at: [2, -2], color: 'red', asleep: true }],
  lamps: [{ at: [0, -4], needs: ['yellow', 'blue'] }],
});
const read = (paths, chosen, p) => readTap(level, paths, chosen, p, ROOM);

test('with no light chosen only a light answers', () => {
  assert.deepEqual(read([null, null, null], null, [-2.6, 4.2]), { kind: 'choose', fly: 0 });
  assert.equal(read([null, null, null], null, [0, 0]), null);
  assert.equal(read([null, null, null], null, [0, -4]), null, 'a lantern neither');
});

test('with no light chosen the end of a line takes it further', () => {
  const line = [[-3, 4], [0, 0]];
  assert.deepEqual(read([line, null, null], null, [0.2, 0.1]), { kind: 'choose', fly: 0, on: true });
  assert.deepEqual(read([line, null, null], null, [-3, 4]), { kind: 'choose', fly: 0 });
});

test('a chosen line goes to the tap, to the middle of a lantern, or is done', () => {
  const line = [[-3, 4], [0, 0]];
  assert.deepEqual(read([null, null, null], 0, [1, 1]), { kind: 'piece', fly: 0, to: [1, 1] });
  assert.deepEqual(read([line, null, null], 0, [0.4, -3.6]), { kind: 'piece', fly: 0, to: [0, -4] });
  assert.deepEqual(read([line, null, null], 0, [0.2, 0.1]), { kind: 'done' }, 'on the end of the line');
  assert.deepEqual(read([line, null, null], 0, [-3, 4]), { kind: 'done' }, 'on the light again');
  assert.deepEqual(read([line, null, null], 0, [3, 4]), { kind: 'choose', fly: 1 });
});

test('a tap on a sleeping light wakes her while the line is on its way, and chooses her after that', () => {
  assert.deepEqual(read([null, null, null], 0, [2, -2]), { kind: 'piece', fly: 0, to: [2, -2] });
  assert.deepEqual(read([[[-3, 4], [0, -4]], null, null], 0, [2, -2]), { kind: 'choose', fly: 2 }, 'at its lantern');
  const past = [[-3, 4], [2, -2], [0, 0]];
  assert.deepEqual(read([past, null, null], 0, [2, -2]), { kind: 'choose', fly: 2 }, 'the line has been there');
});

/** Tap along the plan of a level; a point that would mean something else is left out or moved off a light. */
function byTaps(of) {
  const session = createSession(of);
  let chosen = null;
  const mean = (p) => readTap(of, session.paths, chosen, p, ROOM);
  for (let i = 0; i < of.flies.length; i++) {
    if (!isDrawn(of, i) || of.flies[i].given) continue;
    if (chosen !== null) {
      assert.equal(mean(session.paths[chosen]?.at(-1) ?? of.flies[chosen].at).kind, 'done', `level ${of.id}`);
      chosen = null;
    }
    assert.deepEqual(mean(of.flies[i].at), { kind: 'choose', fly: i }, `level ${of.id}`);
    chosen = i;
    for (let p of of.plan[i]) {
      let means = mean(p);
      if (means.kind === 'choose') {
        const light = of.flies[means.fly].at;
        const d = dist(light, p);
        const [x, z] = d > 0.05 ? [(p[0] - light[0]) / d, (p[1] - light[1]) / d] : [0, 1];
        p = [light[0] + x * 0.75, light[1] + z * 0.75];
        means = mean(p);
      }
      if (means.kind !== 'piece') continue;
      const line = session.paths[i];
      const stroke = session.begin({ fly: i, from: line ? line.length - 1 : 0 });
      stroke.to(means.to);
      stroke.end();
    }
  }
  return session.ready && session.launch().ok;
}

test('every level can be drawn with straight pieces, tap by tap', () => {
  const not = LEVELS.filter((each) => !byTaps(each)).map((each) => each.id);
  assert.deepEqual(not, []);
});
