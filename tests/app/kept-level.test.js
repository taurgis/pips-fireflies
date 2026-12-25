/** A level that is left half way, or whose page is dropped, goes on where it was. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createKept } from '../../src/app/kept-level.js';
import { createSession } from '../../src/core/session.js';
import { keepLevel, markOf, MOST_POINTS, openKept } from '../../src/core/session/saved.js';
import { halfPlayed } from '../../src/platform/halfway.js';
import { LEVELS } from '../../src/levels/index.js';

/** A save that goes through the text of storage, as it really does. */
function storage() {
  let text = 'null';
  return {
    get: () => halfPlayed(JSON.parse(text), 999),
    set: (next) => { text = JSON.stringify(next); },
    text: () => text,
  };
}

/** Draw from light `fly` through these points, as a finger does. */
function draw(session, fly, points) {
  const grab = session.grab(session.level.flies[fly].at, 1);
  assert.equal(grab?.fly, fly);
  const stroke = session.begin(grab);
  for (const point of points) stroke.to(point);
  stroke.end();
}

const near = (a, b) => {
  assert.equal(a.length, b.length);
  a.forEach((path, i) => {
    if (!path || !b[i]) return assert.equal(path, b[i]);
    assert.equal(path.length, b[i].length);
    path.forEach(([x, z], k) => assert.ok(Math.abs(x - b[i][k][0]) <= 0.0006 && Math.abs(z - b[i][k][1]) <= 0.0006));
  });
};

const LEVEL = LEVELS[6];
const level = (id) => LEVELS.find((candidate) => candidate.id === id);

test('after a reload the lines, the steps back and what the visit saw are there', () => {
  const store = storage();
  const before = createKept(store);
  const { play, resumed } = before.open(LEVEL, false);
  assert.equal(resumed, false);
  for (const [fly, points] of LEVEL.plan.entries()) if (points.length) draw(play.session, fly, points);
  play.visit.helped(1);
  play.session.help();
  before.note(LEVEL, play, true);

  const after = createKept(store).open(LEVEL, false);
  assert.equal(after.resumed, true);
  near(after.play.session.paths, play.session.paths);
  assert.equal(after.play.session.helped, 1);
  assert.equal(after.play.session.canUndo, true);
  assert.equal(after.play.visit.state().step, 1);
  while (play.session.undo()) {
    assert.equal(after.play.session.undo(), true);
    near(after.play.session.paths, play.session.paths);
  }
  assert.equal(after.play.session.undo(), false);
});

test('after a reload the steps forward are there too, also when everything was taken back', () => {
  const store = storage();
  const before = createKept(store);
  const { play } = before.open(LEVEL, false);
  for (const [fly, points] of LEVEL.plan.entries()) if (points.length) draw(play.session, fly, points);
  const whole = [...play.session.paths];
  let steps = 0;
  while (play.session.undo()) steps += 1;
  before.note(LEVEL, play, true);

  const after = createKept(store).open(LEVEL, false).play;
  assert.equal(after.session.canUndo, false);
  assert.equal(after.session.canRedo, true);
  for (let n = 0; n < steps; n += 1) assert.equal(after.session.redo(), true);
  assert.equal(after.session.canRedo, false);
  near(after.session.paths, whole);
  assert.ok(halfPlayed(store.get(), 999).ahead.length > 0, 'the save keeps them');
});

test('a given line stays given: wiping a level as it opens changes nothing', () => {
  const given = LEVELS.find((candidate) => candidate.flies.some((fly) => fly.given));
  const session = createSession(given);
  const kept = keepLevel(given, session.snapshot(), { launches: 0, misses: 0, step: 0, oneChange: false, before: null });
  const again = createSession(given, openKept(given, kept).snapshot);
  assert.deepEqual(again.paths, session.paths);
  assert.equal(again.clear(), false);
});

test('the lines of the last miss are remembered, for "one line changed"', () => {
  const store = storage();
  const kept = createKept(store);
  const { play } = kept.open(LEVEL, false);
  for (const [fly, points] of LEVEL.plan.entries()) if (points.length) draw(play.session, fly, points.slice(0, 1));
  const miss = play.session.launch();
  assert.equal(miss.ok, false);
  play.visit.launched(miss);
  kept.note(LEVEL, play, true);
  const later = createKept(store).open(LEVEL, false).play;
  assert.equal(later.visit.state().misses, 1);
  assert.equal(later.visit.state().before.length, play.visit.state().before.length);
  near(later.visit.state().before, play.visit.state().before);
  assert.equal(later.session.attempts, 1);
});

test('what is kept of another or a changed board is not used', () => {
  const session = createSession(LEVEL);
  draw(session, 0, LEVEL.plan[0]);
  const seen = { launches: 0, misses: 0, step: 0, oneChange: false, before: null };
  const kept = keepLevel(LEVEL, session.snapshot(), seen);
  assert.ok(openKept(LEVEL, kept));
  assert.equal(openKept(level(8), kept), null, 'another level');
  assert.equal(openKept({ ...LEVEL, rocks: [[0, 0, 1]] }, kept), null, 'the level has changed');
  assert.equal(openKept(LEVEL, { ...kept, now: [0] }), null, 'a row too short');
  const moved = kept.lines.map((line) => [line[0] + 2000, ...line.slice(1)]);
  assert.equal(openKept(LEVEL, { ...kept, lines: moved }), null, 'a line that starts at no light');
  const far = kept.lines.map((line) => [...line, 900000, 0]);
  assert.equal(openKept(LEVEL, { ...kept, lines: far }), null, 'off the board');
  assert.notEqual(markOf(LEVEL), markOf(level(8)));
});

test('the save stays small: the board is kept whole, old steps back fall off', () => {
  const session = createSession(LEVEL);
  const round = Array.from({ length: 30 }, (_, i) => [(i % 2 ? 3 : -3), (i % 4) - 2]);
  for (let n = 0; n < 20; n += 1) {
    session.clear();
    draw(session, 0, round.slice(n % 3));
  }
  const kept = keepLevel(LEVEL, session.snapshot(), { launches: 0, misses: 0, step: 0, oneChange: false, before: null });
  const points = kept.lines.reduce((sum, line) => sum + line.length / 2, 0);
  assert.ok(points <= MOST_POINTS, `${points} points`);
  assert.ok(kept.steps.length >= 1 && kept.steps.length < 40);
  assert.ok(JSON.stringify(kept).length < 60_000, `${JSON.stringify(kept).length} characters`);
  near(createSession(LEVEL, openKept(LEVEL, kept).snapshot).paths, session.paths);
});

test('a solved level keeps nothing, and a level not worked on leaves the other one kept', () => {
  const store = storage();
  const kept = createKept(store);
  const seven = kept.open(LEVEL, false).play;
  draw(seven.session, 0, LEVEL.plan[0]);
  kept.note(LEVEL, seven, true);
  const eight = kept.open(level(8), false).play;
  kept.note(level(8), eight, false);
  assert.equal(store.get().level, LEVEL.id);
  kept.done(level(8).id);
  assert.equal(store.get().level, LEVEL.id);
  kept.done(LEVEL.id);
  assert.equal(store.get(), null);
});
