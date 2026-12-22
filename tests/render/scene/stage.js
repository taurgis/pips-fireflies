/** A board without a screen: the engine as far as the board uses it, and a way to play time. */
import { PerspectiveCamera, Scene } from 'three';
import { createSession } from '../../../src/core/session.js';
import { placeFor } from '../../../src/render/places/index.js';
import { createBoard } from '../../../src/render/scene/BoardScene.js';

export function fakeEngine({ width = 375, height = 667, preset = 'balanced' } = {}) {
  const camera = new PerspectiveCamera(22, width / height, 1, 200);
  const engine = {
    canvas: { getBoundingClientRect: () => ({ left: 0, top: 0, width: engine.width, height: engine.height }) },
    renderer: null,
    scene: new Scene(),
    camera,
    preset,
    width,
    height,
    resize() {},
    setQuality(next) { engine.preset = next; },
    nextLevel() {},
    setBackground() {},
    render() {},
    dispose() {},
  };
  return engine;
}

/** A board with a level on it. Anything that throws inside it fails the test, unless it collects them. */
export function open(level, { engine = fakeEngine(), errors = null, ...options } = {}) {
  const report = (error) => {
    if (!errors) throw error;
    errors.push(error);
  };
  const board = createBoard(engine, { report, ...options });
  const session = createSession(level);
  board.load(level, session.flight(), placeFor(level.place));
  return { board, engine, session };
}

/** Frames of a sixtieth of a second, or longer ones to save time. */
export function play(board, seconds, dt = 1 / 60, each = null) {
  for (let t = 0; t < seconds; t += dt) {
    board.update(dt);
    each?.();
  }
}

/** Play until the promise is over, and say how long it took. Gives up after a minute. */
export async function until(board, promise, dt = 1 / 30, each = null) {
  const state = { over: false };
  promise.then(() => { state.over = true; });
  let seconds = 0;
  while (!state.over && seconds < 60) {
    board.update(dt);
    seconds += dt;
    each?.();
    await null;
  }
  assert(state.over, 'it never ended');
  return seconds;
}

function assert(ok, message) {
  if (!ok) throw new Error(message);
}

export const figures = (board) => board.pictured().cast;
