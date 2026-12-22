/**
 * @file The game screen: it connects the session (what happens), the board (the
 * picture), the play buttons and the sound. A first version that draws, flies and
 * goes on; package D1 finishes it.
 */

import { length } from '../core/path.js';
import { explain } from '../core/miss.js';
import { createSession } from '../core/session.js';
import { nextLevel, otherLevel } from '../shared/campaign.js';
import { readInsets } from '../ui/base/layout.js';
import { createPlayUi } from '../ui/play/index.js';

/** How far beside a light a finger may land, in CSS pixels (docs/architecture.md section 4). */
const FINGER = 28;

/** A broken animation or sound must not end the level; crash reports still see it. */
function report(error) {
  window.setTimeout(() => {
    throw error;
  });
}

function guard(action) {
  try {
    action();
  } catch (error) {
    report(error);
  }
}

/**
 * @param {Object} deps
 * @param {HTMLElement} deps.root
 * @param {import('../contracts.js').Board} deps.board
 * @param {import('../contracts.js').Audio} deps.audio
 * @param {import('../contracts.js').Reader} deps.reader
 * @param {readonly import('../contracts.js').Level[]} deps.levels
 * @param {(name: import('../contracts.js').PlaceName) => import('../contracts.js').Place} deps.placeFor
 * @param {(levelId: number, moments: string[]) => { isNew: boolean, earned: import('../contracts.js').Earned|null }} deps.onSolved
 * @param {() => number[]} deps.solved
 * @param {() => import('../contracts.js').Rest} deps.restNow
 * @param {(granted: () => void) => void} deps.onMoreTime
 * @param {() => boolean} deps.leftHanded
 * @param {() => void} deps.onHome
 * @param {() => void} [deps.releaseFingers]
 * @param {typeof createPlayUi} [deps.createUi] a test passes its own, so that it needs no page
 */
export function createGame({
  root, board, audio, reader, levels, placeFor, onSolved, solved, restNow, onMoreTime, leftHanded, onHome,
  releaseFingers = () => {}, createUi = createPlayUi,
}) {
  /** @type {import('../contracts.js').Level|null} */
  let level = null;
  /** @type {import('../contracts.js').Session|null} */
  let session = null;
  /** @type {import('../contracts.js').Stroke|null} */
  let stroke = null;
  let flying = false;
  let run = 0;

  const ui = createUi(root, {
    onGo: go,
    onUndo: () => edit(() => session.undo(), 'undo'),
    onClear: () => edit(() => session.clear(), 'button'),
    onHelp() {
      const help = session.help();
      board.help(help);
      return help.step;
    },
    onNext: () => start(nextLevel(solved(), levels.length)),
    onOther: () => start(otherLevel(solved(), levels.length) ?? nextLevel(solved(), levels.length)),
    onAgain: () => start(level.id),
    onHome: () => onHome(),
    onMap: () => onHome(),
    onMoreTime,
    known: () => 0,
    onKnown() {},
    onReadAloud: (text) => reader.speak(text),
    canReadAloud: () => reader.canSpeak(),
    readingSilenced: () => reader.silenced(),
    leftHanded,
    locate: (what) => board.screenOf(what),
    onPipSay(text, mood) {
      guard(() => audio.pipSay(text, mood));
      board.pipMood(mood);
    },
  });

  function refresh() {
    board.lines(session.flight());
    ui.sync({
      drawn: session.paths.filter(Boolean).length,
      total: level.flies.length,
      ready: session.ready,
      canUndo: session.canUndo,
    });
  }

  /** Forget the flight that is on its way and the finger that is drawing. */
  function cancel() {
    run += 1;
    flying = false;
    releaseFingers();
    stroke?.cancel();
    stroke = null;
    ui.drawing(null);
    ui.flying(false);
    board.skip();
    board.miss(null);
    board.help(null);
    reader.stop();
  }

  /** @param {() => boolean} change @param {import('../contracts.js').SoundName} sound */
  function edit(change, sound) {
    if (!session) return;
    cancel();
    if (change()) guard(() => audio.sfx(sound));
    refresh();
  }

  function start(levelId) {
    cancel();
    level = levels.find((candidate) => candidate.id === levelId) ?? levels[0];
    session = createSession(level);
    board.setInsets(readInsets());
    board.load(level, session.flight(), placeFor(level.place));
    guard(() => audio.scene(level.place));
    ui.start(level, false, !solved().includes(level.id));
    ui.pipAt(board.screenOf('pip'));
    refresh();
  }

  async function go() {
    if (!session || flying || !session.ready) return;
    cancel();
    const flight = session.launch();
    const mine = run;
    flying = true;
    ui.flying(true);
    try {
      await board.fly(flight, (cue, detail) => guard(() => audio.sfx(cue, detail)));
    } catch (error) {
      report(error);
    }
    if (mine !== run) return;
    flying = false;
    ui.flying(false);
    if (flight.ok) {
      finish();
      return;
    }
    // The picture first, the words after it.
    const miss = explain(level, flight);
    try {
      await board.miss(miss);
    } catch (error) {
      report(error);
    }
    if (mine === run) ui.missed(miss, session.attempts);
  }

  function finish() {
    const before = solved().length;
    const { isNew, earned } = onSolved(level.id, []);
    guard(() => {
      audio.sfx('solved');
      board.party();
    });
    ui.solved({
      isNew,
      earned,
      rest: restNow(),
      last: before >= levels.length - 1 && solved().length >= levels.length,
      other: otherLevel(solved(), levels.length),
    });
  }

  return {
    start,
    /** A finger on the board: true when it took a light or a line. */
    down(x, y) {
      if (!session || flying || session.solved) return false;
      const grab = session.grab(board.toGround(x, y), board.unitsFor(FINGER));
      if (!grab) return false;
      cancel();
      stroke = session.begin(grab);
      guard(() => audio.sfx('pick', { color: level.flies[grab.fly].color }));
      return true;
    },
    /** @param {import('../contracts.js').ScreenPoint[]} points every point since the last frame */
    move(points) {
      if (!stroke) return;
      let drawn = null;
      for (const { x, y } of points) drawn = stroke.to(board.toGround(x, y));
      if (!drawn) return;
      board.lines(session.flight(), { fly: stroke.fly, s: length(drawn.path) });
      ui.drawing({ fly: stroke.fly, color: level.flies[stroke.fly].color, spent: drawn.spent, empty: drawn.empty });
    },
    up() {
      if (!stroke) return;
      stroke.end();
      stroke = null;
      ui.drawing(null);
      board.goHome();
      refresh();
    },
    cancelStroke() {
      if (!stroke) return;
      stroke.cancel();
      stroke = null;
      ui.drawing(null);
      refresh();
    },
    close() {
      cancel();
      session = null;
      level = null;
      ui.close();
    },
    update: (dt) => ui.update(dt),
    /** A level is open and not yet solved: the time that counts as play. */
    get running() { return Boolean(session) && !session.solved; },
    /** The lights are on their way. */
    get busy() { return flying; },
    relayout() {
      if (!level) return;
      board.setInsets(readInsets());
      ui.pipAt(board.screenOf('pip'));
    },
  };
}
