/**
 * @file The game screen: it connects the session (what happens), the board (the
 * picture), the play buttons and the sound. What Pip shows by himself is here
 * too: the hand, his own try, and the picture of a miss before its words
 * (docs/onboarding.md). A broken animation or sound never ends a level.
 */

import { length } from '../core/path.js';
import { explain } from '../core/miss.js';
import { isDrawn } from '../core/session/grab.js';
import { isOpen, levelAt, nextLevel, otherLevel, PARTS } from '../shared/campaign.js';
import { readInsets } from '../ui/base/layout.js';
import { createPlayUi } from '../ui/play/index.js';
import { goesByItself } from '../ui/play/coach-lines.js';
import { guard, waited } from 'pips-engine/app/guard.js';
import { createStrokeTold } from './stroke-told.js';
import { createPipShows } from './pip-shows.js';
import { createKept } from './kept-level.js';
import { createPlaceAhead } from './place-ahead.js';
import { createEnding } from './ending.js';

/** How far beside a light a finger may land (docs/architecture.md section 4), in CSS pixels. */
const FINGER = 28;
/** Milliseconds a frame for the study of the level, for help. */
const LOOK_MS = 4;

/** The room the buttons take, and what a card asks for on top of that. */
function widest(insets, covers) {
  const side = (name) => Math.max(insets[name], covers?.[name] ?? 0);
  return { top: side('top'), right: side('right'), bottom: side('bottom'), left: side('left') };
}

/**
 * @param {Object} deps
 * @param {HTMLElement} deps.root
 * @param {import('../contracts.js').Board} deps.board
 * @param {import('../contracts-sound.js').Audio} deps.audio
 * @param {import('../contracts-sound.js').Reader} deps.reader
 * @param {readonly import('../contracts.js').Level[]} deps.levels
 * @param {(name: import('../contracts.js').PlaceName) => import('../contracts.js').Place} deps.placeFor
 * @param {(levelId: number, moments: string[]) => { isNew: boolean, earned: import('../contracts.js').Earned|null }} deps.onSolved
 * @param {() => number[]} deps.solved
 * @param {() => import('../contracts.js').Rest} deps.restNow
 * @param {(granted: () => void) => void} deps.onMoreTime
 * @param {() => boolean} deps.leftHanded
 * @param {() => void} deps.onSoundOn the child asked for sound in Pip's bubble
 * @param {(idea: string) => number} deps.known
 * @param {(idea: string, level: number) => void} deps.onKnown
 * @param {() => void} deps.onHome
 * @param {() => void} deps.onMap
 * @param {() => void} [deps.releaseFingers]
 * @param {(swap: () => void) => void} [deps.pass] makes the next level behind the wave
 * @param {typeof createPlayUi} [deps.createUi] a test passes its own, so that it needs no page
 * @param {typeof readInsets} [deps.insets] likewise
 * @param {Parameters<typeof createPlaceAhead>[0]['run']} [deps.prepareAhead] likewise
 * @param {Parameters<typeof createKept>[0]} [deps.halfway] the half-played level in the save
 */
export function createGame({
  root, board, audio, reader, levels, placeFor, onSolved, solved, restNow, onMoreTime, leftHanded, onSoundOn,
  known, onKnown, onHome, onMap, releaseFingers = () => {}, pass = (swap) => swap(), createUi = createPlayUi, insets = readInsets, prepareAhead,
  halfway = { get: () => null, set() {} },
}) {
  /** @type {import('../contracts.js').Level|null} */
  let level = null;
  /** @type {import('../contracts.js').Session|null} */
  let session = null;
  /** @type {import('./kept-level.js').Play['visit']|null} what counts for a light jar */
  let visit = null;
  const kept = createKept(halfway); // a level left half way goes on where it was
  let worked = false; // the child has done something on this level
  let done = false;
  let stroke = /** @type {import('../contracts.js').Stroke|null} */ (null);
  let before = null; // the line under the finger as it was
  let tapped = false; // that line is a piece of a line drawn by taps
  let flying = false;
  /** @type {import('../contracts.js').Flight|null} the flight of the child's lines that is on its way */
  let going = null;
  /** @type {number|null} the light whose line help shows pale */
  let pale = null;
  /** Counts up at every change, so that what was on its way knows that it is over. */
  let run = 0;

  const sound = (name, detail) => guard(() => audio.sfx(name, detail));
  const told = createStrokeTold(sound);
  const pip = createPipShows({ board, ui: () => ui, sound });
  const ahead = createPlaceAhead({ board, levels, placeFor, run: prepareAhead });
  const ending = createEnding({ board, ui: () => ui, sound, live: levels.length, onSolved, solved, restNow });

  const ui = createUi(root, {
    onGo: go,
    onUndo: () => edit(() => session.undo(), 'undo'),
    onRedo: () => edit(() => session.redo(), 'redo'),
    onClear: () => edit(() => session.clear(), 'button'),
    onHelp() {
      const help = session.help();
      visit.helped(help.step);
      worked = true;
      // A line of help takes the marks of the miss away.
      if (help.step > 1) guard(() => board.miss(null));
      pale = help.step === 2 ? help.fly : null;
      guard(() => board.help(help));
      refresh();
      return help;
    },
    skip: () => pip.skip(),
    helped: () => session?.helped ?? 0,
    paths: () => session?.paths ?? [],
    onNudge: (fly) => guard(() => board.teach({ idea: level.lesson?.idea ?? 'order', hand: fly })),
    onNext: () => pass(() => start(nextLevel(solved(), levels.length))),
    onOther: () => pass(() => start(otherLevel(solved(), levels.length) ?? nextLevel(solved(), levels.length))),
    onAgain: () => start(level.id),
    onHome: () => onHome(),
    onMap: () => onMap(),
    onMoreTime,
    known,
    onKnown,
    onReadAloud: (text) => reader.speak(text),
    canReadAloud: () => reader.canSpeak(),
    readingSilenced: () => reader.silenced(),
    onSoundOn, leftHanded,
    locate: (what) => board.screenOf(what),
    onPipSay(text, mood) {
      guard(() => audio.pipSay(text, mood));
      guard(() => board.pipMood(mood));
    },
  });

  function refresh() {
    guard(() => board.lines(session.flight(), null, session.again));
    note();
    ui.sync({
      drawn: session.paths.filter(Boolean).length,
      total: level.flies.length,
      ready: session.ready,
      canUndo: session.canUndo,
      canRedo: session.canRedo,
    });
  }

  /**
   * Forget what is on its way: the flight, the picture and the finger.
   * @param {{ drawing?: boolean }} [options] a finger or the pen has just taken a line: it keeps its
   *   hold, and the pale line stays under it
   */
  function cancel({ drawing = false } = {}) {
    run += 1;
    flying = false;
    going = null;
    pip.reset();
    ending.cancel();
    // Letting go would put the pen of the keyboard away, which is what draws this line.
    if (!drawing) releaseFingers();
    stroke?.cancel();
    stroke = null;
    ui.drawing(null);
    ui.flying(false);
    guard(() => board.skip());
    guard(() => board.teach(null));
    guard(() => board.miss(null));
    if (!drawing || pale === null) {
      pale = null;
      guard(() => board.help(null));
    }
    reader.stop();
  }

  /** @param {() => boolean} change @param {import('../contracts-sound.js').SoundName} name */
  function edit(change, name) {
    if (!session || done) return;
    // Over Pip's try a button only skips it.
    if (pip.demoing) {
      pip.skip();
      return;
    }
    cancel();
    if (change()) {
      worked = true;
      sound(name);
    }
    refresh();
  }

  /** Keep the level that is being left. */
  function keep() {
    if (session && level) kept.leave(level, { session, visit }, worked && !done);
  }

  /** The level as it is now goes into the save. */
  function note() {
    if (!done) guard(() => kept.note(level, { session, visit }, worked));
  }

  const comingUp = () => [level.id + 1, nextLevel(solved(), levels.length), otherLevel(solved(), levels.length)];

  /** What the night map can open. */
  const onTheMap = () => PARTS.map((_, part) => levelAt(part + 1, 1)).filter((id) => isOpen(id, solved()));

  function fit() {
    guard(() => board.setInsets(widest(insets(), ui.covers())));
    ui.pipAt(board.screenOf('pip'));
  }

  function start(levelId) {
    cancel();
    keep();
    level = levels.find((candidate) => candidate.id === levelId) ?? levels[0];
    const isNew = !solved().includes(level.id);
    const { play, resumed } = kept.open(level, !isNew);
    ({ session, visit } = play);
    worked = resumed;
    done = false;
    board.setInsets(insets());
    board.load(level, session.flight(), placeFor(level.place));
    guard(() => audio.scene(level.place));
    ui.start(level, resumed, isNew);
    ui.pipAt(board.screenOf('pip'));
    refresh();
    enter(isNew && !resumed ? level.lesson : undefined);
  }

  /** The figures arrive; then Pip shows what is new. */
  async function enter(lesson) {
    const mine = run;
    ui.hold(true);
    await waited(() => board.arrive());
    ui.hold(false);
    if (mine !== run) return;
    guard(() => ahead.ready(level, comingUp()));
    if (!lesson) return;
    if (lesson.demo) await pip.try(level, session, { alive: () => mine === run, fly: launch, redraw: refresh });
    else if (lesson.hand !== undefined) await waited(() => board.teach(lesson));
  }

  /** The lights leave, with what they say on the way. */
  async function launch(flight) {
    const mine = run;
    flying = true;
    ui.flying(true);
    await waited(() => board.fly(flight, sound));
    if (mine !== run) return;
    flying = false;
    ui.flying(false);
  }

  /** A finger while the lights fly: the rest goes by quicker. What is new in a level is seen at its own pace once. */
  function hurry() {
    if (!pip.demoing && !(level.lesson && !solved().includes(level.id) && session.attempts <= 1)) guard(() => board.hurry());
  }

  async function go() {
    if (!session || flying || done || pip.skip()) return;
    if (!session.ready) {
      const open = session.again.length ? session.again : level.flies.flatMap((_, i) => (isDrawn(level, i) && !session.paths[i] ? [i] : []));
      guard(() => board.ask?.(open));
      return;
    }
    cancel();
    worked = true;
    sound('button');
    const flight = session.launch();
    const mine = run;
    if (!flight.ok) visit.launched(flight); // a miss counts now, a win when the lights have arrived
    note();
    going = flight;
    await launch(flight);
    if (mine !== run) return;
    going = null;
    if (flight.ok) {
      visit.launched(flight);
      finish();
    } else {
      await pip.miss(explain(level, flight), session.attempts, () => mine === run);
      if (mine === run && !stroke && session.again.length) refresh(); // the lines that bumped turn pale
    }
  }

  function finish() {
    done = true;
    guard(() => kept.done(level.id));
    ending.finish(level.id, visit.moments(), () => {
      fit();
      guard(() => ahead.ready(level, comingUp()));
    });
  }

  return {
    start,
    mapAhead: (here) => ahead.places(here, onTheMap()),
    /** A finger on the board: true when it took a light or a line. `moving`: it came too early, and
     * draws. A flight that goes wrong makes way for that; one that wins does not. `piece`: a piece of
     * a line drawn by taps (tap-draw.js), which says itself which line it goes on. */
    down(x, y, moving = false, piece = null) {
      // A finger during the party brings the card.
      if (done) ending.skip();
      if (!session || done) return false;
      if (pip.demoing) {
        pip.skip();
        return false;
      }
      const grabbed = () => piece ?? session.grab(board.toGround(x, y), board.unitsFor(FINGER));
      tapped = Boolean(piece);
      if (flying) {
        if (!moving) hurry();
        if (!moving || !going || going.ok || !grabbed()) return false;
        const missed = explain(level, going);
        cancel({ drawing: true });
        ui.missed(missed, session.attempts);
      }
      pip.skip(); // the finger may draw at once: the words of the miss come now
      const grab = grabbed();
      if (!grab) return false;
      cancel({ drawing: true });
      before = session.paths[grab.fly];
      stroke = session.begin(grab);
      told.begin(grab.fly);
      sound('pick', { color: level.flies[grab.fly].color });
      return true;
    },
    /** @param {import('../contracts.js').ScreenPoint[]} points every point since the last frame */
    move(points) {
      if (!stroke) return;
      let drawn = null;
      for (const { x, y } of points) drawn = stroke.to(board.toGround(x, y));
      if (!drawn) return;
      told.to(stroke.fly, drawn);
      guard(() => board.lines(session.flight(), { fly: stroke.fly, s: length(drawn.path) }, session.again));
      ui.drawing({ fly: stroke.fly, color: level.flies[stroke.fly].color, spent: drawn.spent, empty: drawn.empty });
    },
    up() {
      if (!stroke) return;
      const { fly } = stroke;
      const against = told.end();
      const complete = level.flies.every((_, i) => !isDrawn(level, i) || (i !== fly && session.paths[i]));
      const wasReady = before ? session.ready : complete;
      stroke.end();
      stroke = null;
      ui.drawing(null);
      const line = session.paths[fly];
      const changed = line !== before;
      worked ||= changed;
      // Drawn over: the pale line has done its work. By taps it is followed piece by piece and stays.
      if (pale === fly && line && changed && !tapped) {
        pale = null;
        guard(() => board.help(null));
      }
      guard(() => board.goHome());
      refresh();
      if (!changed) return;
      if (against !== null) ui.blocked(fly, against);
      if (goesByItself(level, session.paths)) go();
      else if (!wasReady && session.ready) sound('ready');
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
      keep();
      // The night map may lie behind this: a child can pick another place there.
      if (level) guard(() => ahead.map(level.place, onTheMap()));
      session = null;
      level = null;
      ui.close();
    },
    forget() { // progress was reset or restored: no level goes on where it was
      kept.clear();
      worked = false;
    },
    /** Where the lights that a finger can draw are on the screen, for the number keys. */
    stops() {
      if (!session || done) return [];
      return level.flies.flatMap((fly, i) => (isDrawn(level, i) && !fly.given ? [board.screenOf({ fly: i })] : []));
    },
    timeUp() { // today's time is used up while a level is open: it is finished all the same
      if (session && !done) ui.pipSaysAfter('play.lastOne', 'tired');
    },
    update(dt) {
      ui.update(dt);
      ending.update(dt);
      if (session && !done && !flying) session.look(LOOK_MS); // so that help never waits
    },
    /** A level is open and not yet solved: the time that counts as play. */
    get running() { return Boolean(session) && !done; },
    get open() { return session && !done ? { session, level } : null; }, // for the buttons over the board
    /** The lights are on their way, Pip shows something, or the card is coming. */
    get busy() { return flying || pip.busy || ending.waiting; },
    /** A tap now is answered by what it skips. */
    get skippable() { return pip.busy || ending.waiting; },
    get levelId() { return level?.id ?? null; },
    relayout() {
      if (level) fit();
    },
  };
}
