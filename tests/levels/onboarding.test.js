/**
 * What levels 1 to 10 are meant to teach, one test per lesson of docs/onboarding.md section 7.
 * The picture of a miss is in tests/render/scene/miss.test.js, the coach and his words are in
 * tests/ui/play/coach*.test.js.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { fly } from '../../src/core/flight.js';
import { explain } from '../../src/core/miss.js';
import { lineThrough } from '../../src/core/path.js';
import { createSession } from '../../src/core/session.js';
import { LEVELS } from '../../src/levels/part-01.js';
import { goesByItself } from '../../src/ui/play/coach-lines.js';
import { demoFaults, strictFaults } from '../../tools/levels/flights.js';
import { planLines } from '../../tools/levels/lines.js';
import { loadParts } from '../../tools/levels/load.js';
import { rng } from '../../tools/levels/random.js';

const level = (id) => LEVELS[id - 1];
const through = (l, i, points) => lineThrough(l, l.flies[i].at, points);
const given = (l, i) => (l.flies[i].given ? through(l, i, l.flies[i].given) : null);

/** Every light straight to the only lantern, `off` away from it in the direction `angle`. */
function straight(l, off = () => [0, 0]) {
  const [x, z] = l.lamps[0].at;
  return l.flies.map((f, i) => {
    const [dx, dz] = off(i);
    return given(l, i) ?? through(l, i, [[x + dx, z + dz]]);
  });
}

/** Every light flies to the nearest lantern that wants it, then to the next nearest. */
function nearestFirst(l) {
  return l.flies.map((f, i) => {
    if (given(l, i)) return given(l, i);
    const left = l.lamps.filter((lamp) => lamp.needs.includes(f.color)).map((lamp) => lamp.at);
    const way = [];
    let from = f.at;
    while (left.length) {
      const far = ([x, z]) => Math.hypot(x - from[0], z - from[1]);
      left.sort((a, b) => far(a) - far(b));
      from = left.shift();
      way.push(from);
    }
    return through(l, i, way);
  });
}

/** The plan, drawn by a finger that misses each point by up to `off`. */
function beside(l, R, off) {
  return l.flies.map((f, i) => given(l, i) ?? through(l, i, l.plan[i].map(([x, z]) => {
    const angle = R() * 2 * Math.PI;
    const far = off * Math.sqrt(R());
    return [x + far * Math.cos(angle), z + far * Math.sin(angle)];
  })));
}

test('every level of part 1 holds strictly, with its longer detour in 3 and 4', () => {
  for (const l of LEVELS) assert.deepEqual(strictFaults(l).faults, [], `level ${l.id}`);
});

test('levels 1 and 2: straight lines win, also when they end 0.6 beside the lantern', () => {
  const ways = Array.from({ length: 8 }, (_, k) => [0.6 * Math.cos((k * Math.PI) / 4), 0.6 * Math.sin((k * Math.PI) / 4)]);
  for (const l of [level(1), level(2)]) {
    assert.ok(fly(l, straight(l)).ok, `level ${l.id}`);
    for (const first of ways) {
      for (const second of ways) assert.ok(fly(l, straight(l, (i) => (i ? second : first))).ok, `level ${l.id} ${first} ${second}`);
    }
  }
});

test('level 1 needs no Go: it flies once the one line is there, however shaky', () => {
  const l = level(1);
  assert.equal(goesByItself(l, [null, given(l, 1)]), false);
  assert.equal(goesByItself(l, straight(l, () => [0.6, 0])), true);
});

test('levels 3 and 4: straight lines fail, and one calm detour of the early light wins', () => {
  for (const [id, color] of [[3, 'yellow'], [4, 'blue']]) {
    const l = level(id);
    const flight = fly(l, straight(l));
    assert.equal(flight.ok, false, `level ${id}`);
    const miss = explain(l, flight);
    assert.equal(miss.why, 'late');
    assert.equal(miss.first.color, color, `the early light of level ${id}`);

    const early = l.flies.findIndex((f) => f.color === color);
    const from = l.flies[early].at;
    const to = l.lamps[0].at;
    const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
    const across = [-(to[1] - from[1]) / length, (to[0] - from[0]) / length];
    for (const side of [1, -1]) {
      let won = 0;
      let drawn = 0;
      for (let t = 0.3; t <= 0.701; t += 0.05) {
        for (let far = 1.5; far <= 3.501; far += 0.1) {
          const lines = straight(l);
          lines[early] = through(l, early, [[
            from[0] + (to[0] - from[0]) * t + across[0] * far * side,
            from[1] + (to[1] - from[1]) * t + across[1] * far * side,
          ], to]);
          drawn += 1;
          if (fly(l, lines).ok) won += 1;
        }
      }
      assert.ok(won / drawn >= 0.8, `level ${id}, side ${side}: ${won} of ${drawn}`);
    }
  }
});

test('levels 3 and 4: whatever figure a child draws on the way or at the lantern, it wins', () => {
  const ring = (/** @type {(a: number) => number[]} */ at) => Array.from({ length: 33 }, (_, k) => at((k / 32) * 2 * Math.PI));
  const figures = {
    circle: ring((a) => [Math.cos(a), Math.sin(a)]),
    eight: ring((a) => [Math.sin(a), Math.sin(2 * a) / 2]),
    heart: ring((a) => [Math.sin(a) ** 3, (Math.cos(2 * a) * 5 + Math.cos(3 * a) * 2 + Math.cos(4 * a) - Math.cos(a) * 13) / 16]),
    square: [[-0.8, -0.8], [0.8, -0.8], [0.8, 0.8], [-0.8, 0.8], [-0.8, -0.8]],
    star: [0, 2, 4, 1, 3, 0].map((k) => [Math.sin((k * 2 * Math.PI) / 5), -Math.cos((k * 2 * Math.PI) / 5)]),
  };
  for (const id of [3, 4]) {
    const l = level(id);
    const early = l.flies.findIndex((f) => f.color === (id === 3 ? 'yellow' : 'blue'));
    const from = l.flies[early].at;
    const to = l.lamps[0].at;
    const halfway = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2];
    for (const [name, points] of Object.entries(figures)) {
      for (const size of [0.6, 0.8, 1]) {
        for (const [where, at, way] of [['on the way', halfway, [to]], ['at the lantern', to, []]]) {
          const lines = straight(l);
          lines[early] = through(l, early, [...points.map(([x, z]) => /** @type {[number, number]} */ ([at[0] + x * size, at[1] + z * size])), ...way]);
          assert.ok(fly(l, lines).ok, `level ${id}: a ${name} of ${size} ${where}`);
        }
      }
    }
    // Too small a turn at the lantern: Pip says so, and names the light that has to draw on.
    const lines = straight(l);
    lines[early] = through(l, early, [to, [to[0] + 0.6, to[1]]]);
    const short = fly(l, lines);
    assert.equal(short.ok, false, `level ${id}`);
    assert.equal(explain(l, short).first.fly, early);
  }
});

test('level 5 flies by itself, and only once the line has come past both lanterns', () => {
  const l = level(5);
  const lines = nearestFirst(l);
  assert.equal(goesByItself(l, lines), true);
  assert.equal(goesByItself(l, [through(l, 0, [l.lamps[0].at]), lines[1], lines[2]]), false, 'the second one waits');
  assert.equal(goesByItself(l, [through(l, 0, [[3, 2.6], l.lamps[1].at]), lines[1], lines[2]]), false, 'the first one waits');
});

test('levels 5, 6, 8 and 10: each light to its nearest lantern first wins', () => {
  for (const id of [5, 6, 8, 10]) assert.ok(fly(level(id), nearestFirst(level(id))).ok, `level ${id}`);
});

test('levels 7 and 9: the nearest first fails, and the plan forgives a finger that is 0.6 off', () => {
  for (const id of [7, 9]) {
    const l = level(id);
    assert.equal(fly(l, nearestFirst(l)).ok, false, `level ${id}`);
    const R = rng(id);
    let won = 0;
    for (let n = 0; n < 200; n++) if (fly(l, beside(l, R, 0.6)).ok) won += 1;
    assert.ok(won >= 190, `level ${id}: ${won} of 200`);
  }
});

// The first level of each later piece that section 6 has played: its number may move, its miss may not.
test('glow, hedgehog and flower: Pip misses in the way section 6 says, and the plan wins', async () => {
  const { levels } = await loadParts();
  for (const idea of ['glow', 'hedgehog', 'flower']) {
    const first = levels.find((l) => l.lesson?.idea === idea && l.lesson.demo);
    if (!first) continue; // not built yet
    assert.deepEqual(demoFaults(first), [], idea);
    assert.ok(fly(first, planLines(first)).ok, idea);
  }
});

test('the pale line of help is not a line: the child still has to draw it', () => {
  const l = level(6);
  const session = createSession(l);
  l.plan.forEach((points, i) => {
    const stroke = session.begin(session.grab(l.flies[i].at, 1));
    for (const p of points) stroke.to(p);
    stroke.end();
  });
  assert.equal(session.ready, true);
  assert.equal(session.help().step, 1);
  const help = session.help();
  assert.equal(help.step, 2);
  assert.equal(session.paths[help.fly], null);
  assert.equal(session.ready, false);
});
