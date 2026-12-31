/**
 * @file Wiring only: build every module and connect the screens.
 */

import './polyfills.js';
import './ui/base/index.css';
import 'pips-engine/feel/passage.css';
import 'pips-engine/feel/touch.css';
import { createAudio } from './audio/index.js';
import { createReader } from 'pips-engine/audio/read-aloud.js';
import { createPassage } from 'pips-engine/feel/passage.js';
import { createTouchMarks } from 'pips-engine/feel/touch.js';
import { createDrawInput } from './input/DrawInput.js';
import { getLocale } from './i18n/index.js';
import { LEVELS } from './levels/index.js';
import { createBackNavigation } from 'pips-engine/platform/back-navigation.js';
import { createInstall } from 'pips-engine/platform/shell.js';
import { registerPwa } from './platform/pwa.js';
import { nextLevel } from './shared/campaign.js';
import { LOOK } from './render/passage.js';
import { createEngine } from './render/engine/Engine.js';
import { placeFor } from './render/places/index.js';
import { createBoard } from './render/scene/BoardScene.js';
import { createStage } from './render/stage/StageView.js';
import { onSystemContrast } from 'pips-engine/ui/base/contrast.js';
import { isCalm, onSystemCalm } from './ui/base/calm.js';
import { isDialogOpen } from './ui/base/dialog.js';
import { watchTurn } from './ui/base/turn.js';
import { guardGhostTaps } from './ui/base/ghost-taps.js';
import { countSlidTaps } from './ui/base/slid-taps.js';
import { guardZoom } from 'pips-engine/ui/base/zoom.js';
import { createAnswer } from './app/answer.js';
import { watchButtons } from './app/button-sound.js';
import { createGame } from './app/game.js';
import { createLoop } from 'pips-engine/app/loop.js';
import { onNewSize } from 'pips-engine/app/on-new-size.js';
import { createMenus } from './app/menus.js';
import { createPlayTime } from 'pips-engine/app/play-time.js';
import { applyToBoard } from 'pips-engine/app/preferences.js';
import { watchContext } from './app/recovery.js';
import { showStartupError } from './app/startup-error.js';
import { createState } from './app/state.js';
import { createTapDraw } from './app/tap-draw.js';
import { createBoardStops } from './app/board-stops.js';
import { attachTestHook } from 'pips-engine/app/test-hook.js';
import { createWarmUp } from './app/warm-up.js';

/** The warm-up waits for the figures of the start screen, but not longer than this. */
const SETTLE_MS = 6000;

function boot() {
  // Before anything else listens for taps.
  guardGhostTaps();
  const canvas = /** @type {HTMLCanvasElement} */ (document.getElementById('scene'));
  const root = document.getElementById('ui-root');
  // First: the browser offers to install early, and only once.
  const install = createInstall();
  let pwa = null;
  let playing = false;
  let leaveLevel = () => {};
  let state = null;

  // The 3D side waits until the start screen is on the screen: the warm-up makes
  // it then, or the tap on Play if that comes first.
  let engine = null;
  /** @type {{ board: ReturnType<typeof createBoard>, game: ReturnType<typeof createGame>, input: ReturnType<typeof createDrawInput>,
   *   taps: ReturnType<typeof createTapDraw>, stops: ReturnType<typeof createBoardStops> } | null} */
  let stage = null;
  const audio = createAudio();
  const reader = createReader({
    getLocale,
    isEnabled: () => state.save.readAloud,
    isMuted: () => state.save.muted,
  });
  const parts = { audio, board: null };
  const back = createBackNavigation();
  const playTime = createPlayTime(() => state);
  const passage = createPassage({ look: LOOK, calm: isCalm });
  const marks = createTouchMarks({ sound: () => audio.sfx('tick'), calm: isCalm });

  const openEngine = () => (engine ??= createEngine(canvas, {}));

  /** The board, and what cannot be without it. */
  function openStage() {
    if (stage) return stage;
    const board = createBoard(openEngine());
    const game = createGame({
      root, board, audio, reader, levels: LEVELS, placeFor,
      onSolved: (levelId, moments) => state.solved(levelId, moments),
      solved: () => state.save.solved,
      restNow: () => playTime.done(),
      onMoreTime: menus.moreTime,
      leftHanded: () => state.save.leftHanded,
      onSoundOn: () => state.change({ muted: false, soundChosen: true }),
      known: (idea) => state.save.help[idea] ?? 0,
      onKnown: (idea, level) => state.change({ help: { ...state.save.help, [idea]: level } }),
      halfway: { get: () => state.save.halfway, set: (next) => state.keepHalfway(next) },
      onHome: () => leaveGame(),
      onMap: () => leaveGame('map'),
      releaseFingers: () => input.release(),
      pass: passage.go,
    });
    const taps = createTapDraw({ board, game, sound: (name, detail) => audio.sfx(name, detail) });
    const input = createDrawInput(canvas, { ...createAnswer({ marks, board, game, taps }), stops: game.stops });
    // A level on the screen switches it on.
    input.setEnabled(false);
    applyToBoard(state.save, board);
    parts.board = board;
    stage = { board, game, input, taps, stops: createBoardStops({ root, canvas, board, game, taps, ring: input.ring }) };
    return stage;
  }

  /** A browser that cannot draw after all says so, as at a start that fails. */
  function orExplain(open) {
    try {
      return open();
    } catch (error) {
      showStartupError(error);
      return null;
    }
  }

  // What Play will open, in small steps behind the start screen.
  const warmUp = createWarmUp(function* steps() {
    yield () => orExplain(openEngine);
    if (!engine) return;
    yield () => orExplain(openStage);
    if (!stage) return;
    const id = nextLevel(state.save.solved, LEVELS.length);
    const level = LEVELS.find((candidate) => candidate.id === id) ?? LEVELS[0];
    yield* stage.board.prepare(level, placeFor(level.place));
    // The night map can open a level of any place the child has reached.
    yield* stage.game.mapAhead(level.place);
  });
  let warming = false;
  function warm() {
    if (warming) return;
    warming = true;
    warmUp.start();
  }

  const loop = createLoop({
    motion: () => stage?.board ?? {},
    beat: () => engine?.beat ?? 0,
    board(dt, lively) {
      if (!playing) return;
      stage.board.update(dt);
      engine.render(lively);
    },
    always(dt) {
      stage?.game.update(dt);
      stage?.taps.update(dt);
      stage?.stops.update(dt);
      if (playing && stage.game.running && playTime.add(dt)) stage.game.timeUp();
    },
    onHidden: () => audio.suspend(),
    onVisible: () => audio.resume(),
  });

  const menus = createMenus({
    root, back, reader, install, levels: LEVELS, createStage,
    onSettled: () => warm(),
    onForget: () => stage?.game.forget(),
    state: () => state,
    playing: () => playing,
    pass: passage.go,
    onPlay(levelId) {
      warmUp.stop();
      const ready = orExplain(openStage);
      if (!ready) return;
      playing = true;
      loop.cover('home', false);
      ready.input.setEnabled(true);
      leaveLevel = back.push('level', () => leaveGame());
      ready.game.start(levelId);
    },
    onUpdate: () => pwa?.applyUpdate(),
    sfx: (name, detail) => audio.sfx(name, detail),
  });
  // Kept while the sound wakes: the tap that asks for it is often the one that wakes it.
  watchButtons(document, () => audio.sfx('button', { keep: true }));

  /** @param {'start'|'map'} [name] */
  function showHome(name) {
    playing = false;
    passage.drop();
    stage?.input.setEnabled(false);
    loop.cover('home', true);
    audio.scene('menu');
    menus.showHome(name);
  }

  /** From a level to the start screen or the night map, by a button or the device's back. */
  function leaveGame(to) {
    leaveLevel();
    playTime.store();
    stage.game.close();
    showHome(to);
  }

  state = createState(parts, { onApplied: menus.applied, onCrash: menus.crashed });
  watchContext(canvas, {
    onLost: () => loop.cover('lost', true),
    // Three.js uploads models and materials again by itself.
    onRestored: () => {
      loop.cover('lost', false);
      stage?.board.stir();
    },
  });
  onNewSize(canvas, () => {
    engine?.resize();
    stage?.game.relayout();
  });
  guardZoom();
  countSlidTaps();
  window.addEventListener('pointerdown', () => audio.unlock(), { once: true });
  window.addEventListener('keydown', () => audio.unlock(), { once: true });
  onSystemCalm(() => state.apply());
  onSystemContrast(() => state.apply());

  state.apply();
  showHome();
  loop.start();
  // On a phone on its side the game waits, after the language of the save is set.
  watchTurn({ hold: loop.hold, reader });
  // It fades away, except with calm motion (index.html, ui/base/base.css).
  document.getElementById('loading')?.classList.add('is-done');
  // Should the start screen never say that it is done, the level is prepared all the same.
  window.setTimeout(warm, SETTLE_MS);
  attachTestHook({
    screenOf: (what) => stage.board.screenOf(what),
    ground: (x, y) => stage.board.toGround(x, y),
    busy: () => Boolean(stage?.game.busy) || passage.busy,
    level: () => stage?.game.levelId ?? null,
    drawn: () => ({ ...openEngine().renderer.info.render, quality: openEngine().preset }),
  });

  // A reload would lose the level, or what a grown-up is typing in a dialog.
  registerPwa({ canApply: () => !playing && !isDialogOpen(), onUpdateReady: menus.updateReady })
    .then((registered) => {
      pwa = registered;
    })
    .catch((error) => console.warn('No offline support this time', error));
}

// The engine's unsupported.js, which the build puts in front of the game, sets the flag on a browser that cannot run the game.
if (!window.__PIP_UNSUPPORTED__) {
  try {
    boot();
  } catch (error) {
    showStartupError(error);
  }
}
