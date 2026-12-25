/** Drawing, taking back, wiping and going. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { MAX_POINTS, length, lineThrough } from '../../src/core/path.js';
import { createSession } from '../../src/core/session.js';
import { DRAFTS, chance } from './levels.mjs';

const board = (more) => ({ id: 1, place: 'garden', w: 8, h: 10.4, rocks: [], role: 'use', dots: 1,
  flies: [{ at: [-3, 3], color: 'yellow' }, { at: [3, 3], color: 'blue' }],
  lamps: [{ at: [0, -1.4], needs: ['yellow', 'blue'] }], plan: [[[0, -1.4]], [[0, -1.4]]], ...more });

/** Put a finger down on `from`, drag it along the points and lift it. */
function drag(session, from, ...points) {
  const grab = session.grab(from, 0.5);
  assert.ok(grab, `nothing at ${from}`);
  const stroke = session.begin(grab);
  let last = stroke.to(from);
  let tip = from;
  for (const p of points) {
    for (let k = 1; k <= 10; k++) last = stroke.to([tip[0] + ((p[0] - tip[0]) * k) / 10, tip[1] + ((p[1] - tip[1]) * k) / 10]);
    tip = p;
  }
  return { grab, last, line: stroke.end() };
}

test('a finger may land beside a light, and takes the nearest thing', () => {
  const session = createSession(board());
  assert.deepEqual(session.grab([-2.1, 3.3], 0.5), { fly: 0, from: 0 });
  assert.equal(session.grab([0, 0], 0.5), null);
  assert.deepEqual(session.grab([1, 3], 2.2), { fly: 1, from: 0 }, 'a large fingertip reaches further');
  const { line } = drag(session, [-3, 3], [-3, -3]);
  assert.deepEqual(session.grab([-3, -3], 0.5), { fly: 0, from: line.length - 1 });
  const halfway = session.grab([-3.1, 0], 0.5);
  assert.equal(halfway.fly, 0);
  assert.ok(halfway.from > 5 && halfway.from < line.length - 5);
});

test('draw, continue from the end, and draw again from halfway', () => {
  const session = createSession(board());
  const first = drag(session, [-3, 3], [-3, 0]).line;
  const longer = drag(session, first[first.length - 1], [0, -1.4]).line;
  assert.ok(length(longer) > length(first) + 2);
  assert.deepEqual(longer.slice(0, first.length - 15), first.slice(0, first.length - 15));
  const turned = drag(session, longer[20], [2, 3]).line;
  assert.deepEqual(turned.slice(0, 6), longer.slice(0, 6));
  assert.ok(turned[turned.length - 1][0] > 1);
});

test('a tap changes nothing, and a line too short to mean anything disappears', () => {
  const session = createSession(board());
  const line = drag(session, [-3, 3], [0, 0]).line;
  assert.equal(drag(session, [-3, 3]).line, line);
  assert.equal(drag(session, [-3, 3], [-2.95, 3.1]).line, line, 'a trembling finger is still a tap');
  assert.equal(drag(session, [-3, 3], [-2.6, 3]).line, null);
  assert.equal(session.undo(), true);
  assert.equal(session.paths[0], line);
  const fresh = createSession(board());
  drag(fresh, [3, 3]);
  assert.equal(fresh.canUndo, false);
});

test('the lines under the finger are flown, and cancel puts the old one back', () => {
  const session = createSession(board());
  const stroke = session.begin(session.grab([-3, 3], 0.5));
  stroke.to([-3, 3]);
  const { path } = stroke.to([0, -1.4]);
  assert.equal(session.paths[0], path);
  assert.equal(session.flight().tracks[0].path, path);
  assert.equal(session.canUndo, true);
  stroke.cancel();
  assert.equal(session.paths[0], null);
  assert.equal(stroke.end(), null);
  assert.equal(session.canUndo, false);
});

test('light runs out: the line stops growing and the bar is full', () => {
  const session = createSession(board({ light: 5 }));
  const stroke = session.begin(session.grab([-3, 3], 0.5));
  stroke.to([-3, 3]);
  const half = stroke.to([-3, 0.5]);
  assert.equal(half.empty, false);
  assert.ok(Math.abs(half.spent - length(half.path) / 5) < 1e-9);
  const full = stroke.to([-3, -4]);
  assert.equal(full.empty, true);
  assert.equal(full.spent, 1);
  assert.ok(length(full.path) <= 5 && length(full.path) > 4.5, `${length(full.path)}`);
  assert.equal(stroke.to([0, 3]).path, full.path);
  stroke.end();
  assert.equal(drag(session, session.paths[0].at(-1), [2, -4]).last.empty, true);
  assert.ok(length(session.paths[0]) <= 5);
  assert.equal(createSession(board()).begin({ fly: 0, from: 0 }).to([0, 0]).spent, null);
});

test('a line never gets more points than the picture has room for', () => {
  const session = createSession(board());
  const stroke = session.begin({ fly: 0, from: 0 });
  stroke.to([-3, 3]);
  let last;
  for (let n = 0; n < 40; n++) last = stroke.to(n % 2 ? [3, -4] : [-3, -4]);
  assert.equal(last.path.length, MAX_POINTS);
  assert.equal(last.empty, false);
});

test('given lines are there from the start, and wipe brings them back', () => {
  const level = board({ flies: [{ at: [-3, 3], color: 'yellow', given: [[0, -1.4]] }, { at: [3, 3], color: 'blue' }] });
  const session = createSession(level);
  const given = lineThrough(level, [-3, 3], [[0, -1.4]]);
  assert.deepEqual(session.paths, [given, null]);
  assert.equal(session.canUndo, false);
  assert.equal(session.clear(), false);
  // Nobody draws it again: a finger on that light or on its line takes nothing.
  assert.equal(session.grab([-3, 3], 0.5), null);
  assert.equal(session.grab([0, -1.4], 0.5), null);
  drag(session, [3, 3], [0, -1.4]);
  assert.equal(session.clear(), true);
  assert.deepEqual(session.paths, [given, null]);
  assert.equal(session.undo(), true);
  assert.ok(session.paths[1]);
});

test('the old firefly and the reflection are not drawn, and ready does not wait for them', () => {
  for (const id of [71, 101]) {
    const level = DRAFTS[id - 1];
    const session = createSession(level);
    const own = level.flies.findIndex((f) => f.route || f.mirrors !== undefined);
    const other = level.flies.findIndex((f) => !f.route && f.mirrors === undefined);
    const stroke = session.begin({ fly: other, from: 0 });
    stroke.to(level.flies[other].at);
    stroke.to(level.lamps[0].at);
    stroke.end();
    assert.equal(session.paths[own], null);
    assert.equal(session.ready, true, `level ${id}`);
    assert.notEqual(session.grab(level.flies[own].at, 0.5)?.fly, own);
  }
});

test('go counts the attempt, and solved stays', () => {
  const session = createSession(board());
  assert.equal(session.ready, false);
  drag(session, [-3, 3], [0, -1.4]);
  drag(session, [3, 3], [0, -1.4]);
  assert.equal(session.ready, true);
  assert.equal(session.solved, false);
  assert.equal(session.launch().ok, true);
  assert.equal(session.attempts, 1);
  assert.equal(session.solved, true);
  session.undo();
  assert.equal(session.solved, true);
});

test('help: a lantern, then a pale line that the child draws, then all lines', () => {
  const session = createSession(board());
  const mine = drag(session, [-3, 3], [-3, -3]).line;
  assert.equal(session.help().step, 1);
  assert.equal(session.paths[0], mine);
  const two = session.help();
  assert.equal(two.step, 2);
  assert.equal(two.fly, 0);
  assert.equal(session.paths[0], null, 'the old line makes way, the pale one is not a line');
  assert.equal(session.ready, false);
  assert.equal(session.undo(), true);
  assert.equal(session.paths[0], mine);
  assert.equal(session.help().step, 3);
  assert.equal(session.launch().ok, true);
  assert.equal(session.help().step, 3);
  assert.equal(session.helped, 3);
  assert.equal(session.undo(), true);
  assert.equal(session.paths[0], mine);
});

test('Pip tries first: his lines are put down, and it is not an attempt', () => {
  const level = board({ flies: [{ at: [-2.9, -0.6], color: 'yellow' }, { at: [2.4, 3.5], color: 'blue' }],
    lamps: [{ at: [-0.6, -2.7], needs: ['yellow', 'blue'] }],
    lesson: { idea: 'together', demo: { lines: [[[-0.6, -2.7]], [[-0.6, -2.7]]], redo: 0 } } });
  const session = createSession(level);
  assert.equal(session.demo().why, 'late');
  assert.equal(session.ready, true);
  assert.equal(session.attempts, 0);
  assert.equal(session.undo(), true);
  assert.deepEqual(session.paths, [null, null]);
  assert.equal(createSession(board()).demo(), null);
});

test('a finger that lands beside a light and only trembles changes nothing', () => {
  const session = createSession(board());
  const stroke = session.begin(session.grab([-2.2, 3], 0.5));
  stroke.to([-2.15, 3.05]);
  assert.equal(stroke.end(), null);
  const dragged = session.begin(session.grab([-2.2, 3], 0.5));
  dragged.to([-1, 1]);
  assert.ok(dragged.end());
});

test('Step back and Step forward return to the exact same lines, in 1,000 random games', () => {
  const R = chance(41);
  const same = (session, lines, game) => session.paths.forEach((path, i) => assert.equal(path, lines[i], `game ${game}, light ${i}`));
  for (let game = 0; game < 1000; game++) {
    const level = DRAFTS[game % DRAFTS.length];
    const session = createSession(level);
    const history = [];
    const ahead = [];
    /** A new change keeps what was taken back within reach of Step back. */
    const changedFrom = (before) => {
      if (ahead.length) history.push(before, ...ahead.splice(0).reverse());
      history.push(before);
    };
    let now = [...session.paths];
    for (let move = 0; move < 16; move++) {
      const dice = R();
      if (dice < 0.2) {
        const before = history.pop();
        assert.equal(session.undo(), !!before);
        if (before) {
          ahead.push(now);
          now = before;
        }
      } else if (dice < 0.32) {
        const next = ahead.pop();
        assert.equal(session.redo(), !!next);
        if (next) {
          history.push(now);
          now = next;
        }
      } else if (dice < 0.4) {
        const changed = session.clear();
        if (changed) changedFrom(now);
        now = [...session.paths];
      } else {
        const fly = level.flies.findIndex((f) => !f.route && f.mirrors === undefined);
        const near = session.paths[Math.floor(R() * level.flies.length)];
        const spot = near && R() < 0.5 ? near[Math.floor(R() * near.length)] : level.flies[Math.floor(R() * level.flies.length)].at;
        const grab = session.grab(spot, 0.5) ?? { fly, from: 0 };
        const stroke = session.begin(grab);
        stroke.to(spot);
        if (R() > 0.15) stroke.to([spot[0] + (R() - 0.5) * 4, spot[1] + (R() - 0.5) * 4]);
        if (R() < 0.15) stroke.cancel();
        else stroke.end();
        if (session.paths.some((path, i) => path !== now[i])) changedFrom(now);
        now = [...session.paths];
      }
      same(session, now, game);
      assert.equal(session.canUndo, history.length > 0);
      assert.equal(session.canRedo, ahead.length > 0);
    }
  }
});

test('a line under the finger is left alone by Step forward, and an unfinished one does not end the way forward', () => {
  const level = DRAFTS.find((candidate) => candidate.flies.every((fly) => !fly.route && fly.mirrors === undefined && !fly.given));
  const session = createSession(level);
  const [x, z] = level.flies[0].at;
  const drawTo = (to) => {
    const stroke = session.begin({ fly: 0, from: 0 });
    stroke.to([x, z]);
    stroke.to(to);
    return stroke;
  };
  drawTo([x + 1.5, z + 1.5]).end();
  const [first] = session.paths;
  session.undo();
  const stroke = drawTo([x - 1.5, z - 1.5]);
  assert.equal(session.canRedo, false);
  assert.equal(session.redo(), false);
  stroke.cancel();
  assert.equal(session.redo(), true);
  assert.equal(session.paths[0], first);
});

test('what is taken back for good cannot be put forward', () => {
  const level = DRAFTS[0];
  const session = createSession(level);
  const [x, z] = level.flies[0].at;
  const stroke = session.begin({ fly: 0, from: 0 });
  stroke.to([x, z]);
  stroke.to([x + 1.5, z + 1.5]);
  stroke.end();
  assert.equal(session.undo({ forGood: true }), true);
  assert.equal(session.canRedo, false);
});
