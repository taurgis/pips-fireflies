/** The flight on the board shows what the Flight says, to the end, whatever breaks on the way. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { colourAt, fly } from '../../../src/core/flight.js';
import { lineThrough, position } from '../../../src/core/path.js';
import { placeFor } from '../../../src/render/places/index.js';
import { STEPS_PER_SECOND } from '../../../src/render/scene/playback.js';
import { DRAFTS, EXAMPLES, planLines } from '../../core/levels.mjs';
import { figures, open, play, until } from './stage.js';

/** A level with one yellow and one blue light and one lantern, both equally far from it. */
const SIMPLE = {
  id: 1, place: 'garden', w: 8, h: 10.4,
  flies: [{ at: [-3, 2.8], color: 'yellow' }, { at: [3, 2.8], color: 'blue' }],
  lamps: [{ at: [0, -1.4], needs: ['yellow', 'blue'] }],
  rocks: [], plan: [[[0, -1.4]], [[0, -1.4]]], role: 'show', dots: 1,
};
const HEDGEHOG = { ...SIMPLE, sleepers: [{ at: [0, 0.6] }] };

const empty = (level) => fly(level, level.flies.map(() => null));

/** Lanterns and colours on the board against the Flight, once it is over. */
function compare(board, level, flight, name) {
  const cast = figures(board);
  flight.tracks.forEach((track, i) => {
    const shown = cast.flies[i];
    if (track.from === Infinity) assert.ok(shown.asleep, `${name}: light ${i} sleeps`);
    else assert.equal(shown.color, colourAt(track.hues, track.end), `${name}: colour of light ${i}`);
  });
  level.lamps.forEach((_, k) => assert.equal(cast.lamps[k].lit, flight.lamps[k].lit ? 1 : 0, `${name}: lantern ${k}`));
}

test('the plan of every example and draft, flown on the board, ends like its Flight', async () => {
  const levels = [...EXAMPLES.map((level, i) => [level, `example ${i}`]), ...DRAFTS.map((level) => [level, `draft ${level.id}`])];
  const { board } = open(SIMPLE);
  for (const [level, name] of levels) {
    const flight = fly(level, planLines(level));
    assert.ok(flight.ok, name);
    board.load(level, empty(level), placeFor(level.place));
    const lit = [];
    const over = board.fly(flight, (cue, detail) => {
      if (cue === 'lit') lit.push(detail);
    });
    await until(board, over, 0.1);
    compare(board, level, flight, name);
    assert.deepEqual(lit.map((detail) => detail.nth), level.lamps.map((_, k) => k + 1), `${name}: every lantern sounds once`);
    assert.ok(lit.every((detail) => detail.of === level.lamps.length), name);
  }
  board.dispose();
});

test('a lantern lights on the board at the step the Flight says, not before', async () => {
  const flight = fly(SIMPLE, planLines(SIMPLE));
  const { board } = open(SIMPLE);
  const at = flight.lamps[0].best.s / STEPS_PER_SECOND;
  board.fly(flight);
  play(board, at - 0.2);
  assert.equal(figures(board).lamps[0].lit, 0);
  play(board, 0.3);
  assert.equal(figures(board).lamps[0].lit, 1);
  board.dispose();
});

test('a light that is too early dozes off at a dark lantern, and stays awake at a burning one', async () => {
  const late = [lineThrough(SIMPLE, SIMPLE.flies[0].at, [SIMPLE.lamps[0].at]), lineThrough(SIMPLE, SIMPLE.flies[1].at, [[3, -3], [-3, -3], SIMPLE.lamps[0].at])];
  const missed = fly(SIMPLE, late);
  assert.equal(missed.ok, false);
  const { board } = open(SIMPLE);
  board.fly(missed);
  play(board, (missed.lamps[0].visits[0][0].s + 1) / STEPS_PER_SECOND);
  assert.ok(figures(board).flies[0].light > 0.9 && !figures(board).flies[0].asleep, 'it waits for as long as the lantern stays warm');
  play(board, (missed.end - missed.lamps[0].visits[0][0].s - 1.5) / STEPS_PER_SECOND);
  assert.equal(figures(board).flies[0].light, 0);
  assert.equal(figures(board).flies[0].asleep, true);
  assert.ok(figures(board).flies[1].light > 0.9, 'the other one comes too late, and shines');
  board.dispose();
});

test('while a line is drawn, the lanterns call the light they still want', async () => {
  const level = { ...SIMPLE, lamps: [SIMPLE.lamps[0], { at: [-2, -3], needs: ['blue', 'yellow'] }] };
  const [here, there] = level.lamps.map((lamp) => lamp.at);
  const { board } = open(level);
  const blink = () => figures(board).lamps.map((lamp) => (lamp.blink ?? []).map((b) => b > 0));
  const line = lineThrough(level, level.flies[0].at, [here]);
  const flight = fly(level, [line, null]);
  board.lines(flight, { fly: 0, s: flight.tracks[0].end });
  play(board, 0.4);
  assert.deepEqual(blink()[1], [false, true], 'the other lantern wants Yellow too');
  assert.ok(!blink()[0].includes(true), 'here it has been');
  // All lines there: the half that nobody comes to.
  board.lines(fly(level, [line, lineThrough(level, level.flies[1].at, [here, there])]), null);
  play(board, 0.4);
  assert.deepEqual(blink()[1], [false, true]);
  board.dispose();
});

test('a flight takes as long as its longest line, and the lights are where their lines say', async () => {
  const flight = fly(SIMPLE, planLines(SIMPLE));
  const { board } = open(SIMPLE);
  const over = board.fly(flight);
  play(board, 1);
  const [x, z] = position(flight.tracks[0].path, flight.tracks[0].len, STEPS_PER_SECOND);
  const shown = figures(board).flies[0];
  assert.ok(Math.hypot(shown.x - x, shown.z - z) < 0.05, `${shown.x} ${shown.z} for ${x} ${z}`);
  assert.ok(board.lively);
  const seconds = 1 + await until(board, over);
  assert.ok(Math.abs(seconds - flight.end / STEPS_PER_SECOND) < 1, `${seconds} s for ${flight.end} steps`);
  board.dispose();
});

test('a sound that throws does not stop the flight', async () => {
  const errors = [];
  const flight = fly(SIMPLE, planLines(SIMPLE));
  const { board } = open(SIMPLE, { errors });
  await until(board, board.fly(flight, () => {
    throw new Error('no sound');
  }));
  compare(board, SIMPLE, flight, 'without sound');
  assert.ok(errors.length >= 2);
  board.dispose();
});

test('a broken animation still ends the level in the right state', async () => {
  const flight = fly(SIMPLE, planLines(SIMPLE));
  for (const hook of ['dress', 'pops', 'stopsAt', 'props', 'uses']) {
    const errors = [];
    const broken = {
      name: 'broken',
      uses: () => true,
      [hook]: () => {
        throw new Error(hook);
      },
    };
    const { board } = open(SIMPLE, { errors, ideas: [broken] });
    await until(board, board.fly(flight));
    compare(board, SIMPLE, flight, hook);
    assert.equal(errors.length, 1, `${hook} is reported once`);
    board.dispose();
  }
});

test('a picture that cannot be drawn at all still ends the flight', async () => {
  const flight = fly(SIMPLE, planLines(SIMPLE));
  const errors = [];
  const { board, engine } = open(SIMPLE, { errors });
  const over = board.fly(flight);
  board.update(0.1);
  const cast = engine.scene.children.find((child) => child.name === 'cast');
  Object.defineProperty(cast.children[0].children[0], 'count', { set() { throw new Error('no picture'); }, get: () => 0 });
  await until(board, over);
  assert.ok(errors.length > 0);
});

test('the hedgehog ends the flight where it wakes, and sits up', async () => {
  const flight = fly(HEDGEHOG, planLines(HEDGEHOG));
  assert.equal(flight.why, 'wake');
  const { board } = open(HEDGEHOG);
  assert.equal(figures(board).sleepers[0].awake, 0);
  const cues = [];
  await until(board, board.fly(flight, (cue) => cues.push(cue)));
  assert.equal(figures(board).sleepers[0].awake, 1);
  assert.equal(cues.at(-1), 'wake');
  assert.ok(figures(board).flies[0].z > -1, 'the lights stand still at the hedgehog');
  board.dispose();
});

test('a skip during the flight brings the lights home', async () => {
  const flight = fly(SIMPLE, planLines(SIMPLE));
  const { board } = open(SIMPLE);
  const over = board.fly(flight);
  play(board, 1);
  board.skip();
  await over;
  play(board, 0.1);
  assert.deepEqual([figures(board).flies[0].x, figures(board).flies[0].z], SIMPLE.flies[0].at);
  board.dispose();
});

test('a new level ends the flight of the one before', async () => {
  const { board } = open(SIMPLE);
  const over = board.fly(fly(SIMPLE, planLines(SIMPLE)));
  board.load(HEDGEHOG, empty(HEDGEHOG), placeFor('garden'));
  await over;
  play(board, 0.1);
  assert.equal(figures(board).sleepers.length, 1);
  board.dispose();
});
