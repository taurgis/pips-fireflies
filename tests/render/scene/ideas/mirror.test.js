/** The mirror on the board: the strip, the line that draws itself and the miss with both ends. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { fly } from '../../../../src/core/flight.js';
import { explain } from '../../../../src/core/miss.js';
import { lineThrough, length } from '../../../../src/core/path.js';
import { LEVELS } from '../../../../src/levels/part-08.js';
import { placeFor } from '../../../../src/render/places/index.js';
import { figures, open, play, until } from '../stage.js';

const LEVEL = LEVELS[0];
/** Pip's try: Yellow flies straight to the lantern, and the other one ends up beside it. */
const TRY = fly(LEVEL, [lineThrough(LEVEL, LEVEL.flies[0].at, LEVEL.lesson.demo.lines[0]), null]);
const strip = (engine) => engine.scene.getObjectByName('mirror');
const reflected = (path) => path.map(([x, z]) => [-x, z]);

test('a shining strip lies down the middle, only where there is a mirror', () => {
  const { board, engine } = open(LEVEL);
  play(board, 0.1);
  const mesh = strip(engine);
  mesh.geometry.computeBoundingBox();
  const { min, max } = mesh.geometry.boundingBox;
  assert.ok(min.x < 0 && max.x > 0 && max.x < 0.5 && max.y < 0.03, 'narrow, and under the lines');
  assert.ok(max.z - min.z >= LEVEL.h - 1e-6, 'from end to end');
  let freed = 0;
  mesh.geometry.addEventListener('dispose', () => { freed += 1; });
  const plain = { ...LEVEL, flies: LEVEL.flies.map(({ at, color }) => ({ at, color })) };
  board.load(plain, fly(plain, [null, null]), placeFor(plain.place));
  assert.equal(freed, 1);
  assert.equal(strip(engine), undefined);
  board.dispose();
});

test('the mirrored line draws itself in the same frame as the finger draws', () => {
  const { board, session } = open(LEVEL);
  const stroke = session.begin({ fly: 0, from: 0 });
  for (const point of [[-1.5, -0.5], [0.4, -3]]) {
    const { path } = stroke.to(point);
    board.lines(session.flight(), { fly: 0, s: length(path) });
    play(board, 1 / 60);
    const [mine, theirs] = board.pictured().traces;
    assert.deepEqual(theirs.path, reflected(mine.path));
    const [a, b] = figures(board).flies;
    assert.ok(Math.abs(a.x + b.x) < 1e-9 && Math.abs(a.z - b.z) < 1e-9, 'both at the tips');
  }
  board.dispose();
});

test('Pip\'s try draws both lines at once, and takes both away', async () => {
  const { board } = open(LEVEL);
  let pairs = 0;
  await until(board, board.teach(LEVEL.lesson), 1 / 30, () => {
    const [mine, theirs] = board.pictured().traces;
    assert.equal(Boolean(mine), Boolean(theirs));
    if (!mine) return;
    assert.deepEqual(theirs.path, reflected(mine.path));
    pairs += 1;
  });
  assert.ok(pairs > 5);
  await board.teach(null);
  play(board, 0.1);
  assert.deepEqual(board.pictured().traces.slice(0, 2), [null, null]);
  board.dispose();
});

test('a miss shows both ends side by side and lets the strip call', async () => {
  const miss = explain(LEVEL, TRY);
  assert.deepEqual([miss.why, miss.other.fly], ['alone', 1]);
  const { board, engine } = open(LEVEL);
  play(board, 0.1);
  const quiet = strip(engine).material.opacity;
  await until(board, board.fly(TRY));
  let seen = null;
  let loudest = 0;
  await until(board, board.miss(miss), 1 / 30, () => {
    loudest = Math.max(loudest, strip(engine).material.opacity);
    const [yellow, blue] = figures(board).flies;
    if (blue.ask > 0.5 && yellow.ask > 0.5) seen = { yellow: [yellow.x, yellow.z], blue: [blue.x, blue.z] };
  });
  assert.ok(loudest > quiet + 0.1, `${loudest}`);
  assert.ok(seen, 'both pulse');
  const [x, z] = TRY.tracks[1].path.at(-1);
  assert.deepEqual(seen.blue, [x, z]);
  assert.ok(seen.yellow[0] > 0 && x < 0, 'one on each side of the strip');
  // Home again, the strip is as it was.
  play(board, 0.5);
  assert.equal(strip(engine).material.opacity, quiet);
  board.dispose();
});

test('a miss that is not about the mirrored light leaves the strip alone', async () => {
  const level = LEVELS[1];
  const flight = fly(level, level.flies.map((light) => (light.mirrors === undefined
    ? lineThrough(level, light.at, [level.lamps[0].at]) : null)));
  const miss = explain(level, flight);
  assert.ok(level.flies[miss.other.fly].mirrors === undefined, `${miss.why} ${miss.other.fly}`);
  const { board, engine } = open(level);
  await until(board, board.fly(flight));
  const quiet = strip(engine).material.opacity;
  await until(board, board.miss(miss), 1 / 30, () => assert.equal(strip(engine).material.opacity, quiet));
  board.dispose();
});
