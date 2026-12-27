/**
 * @file Drawing by taps, for a finger that cannot drag and for the buttons over
 * the board: one light is chosen, and each tap takes her line straight on to
 * there (`core/session/tap.js` says what a tap means). A ring stands around the
 * chosen light. Dragging stays as it was: a finger that draws another line puts
 * the choice away, and so do Go and a new level.
 */

import './tap-draw.css';
import { readTap } from '../core/session/tap.js';

/** @typedef {import('../contracts.js').Point} Point */
/** @typedef {import('../contracts.js').Tapped} Tapped */

/** A fingertip, in CSS pixels, as in `game.js`. */
const FINGER = 28;
/** A second tap on the light so soon after choosing her is a double tap, not "done", in seconds. */
const DOUBLE_S = 0.4;
/** The ring is so wide, in world units. */
const RING = 1.5;

/**
 * @param {Object} deps
 * @param {Document} [deps.doc]
 * @param {Pick<import('../contracts.js').Board, 'screenOf'|'toGround'|'unitsFor'>} deps.board
 * @param {Pick<ReturnType<typeof import('./game.js').createGame>, 'open'|'busy'|'down'|'move'|'up'|'cancelStroke'>} deps.game
 * @param {(name: import('../contracts-sound.js').SoundName, detail?: object) => void} [deps.sound]
 */
export function createTapDraw({ doc = document, board, game, sound = () => {} }) {
  /** @type {number|null} the chosen light */
  let chosen = null;
  /** @type {import('../contracts.js').Level|null} the level the choice belongs to */
  let of = null;
  /** Her line when she was chosen, if a piece is to start it anew: it is new until a piece changes it,
   *  and after Step back has brought it back. */
  let anew;
  /** Seconds since she was chosen. */
  let since = 0;
  /** The finger came down while something was on its way: that tap only goes on. */
  let skipping = false;
  /** The chosen line as it was when a finger or the pen came down. */
  let held = null;
  /** @type {HTMLElement|null} */
  let ring = null;

  /** The level as it is, with no choice once it is another one, solved, or the lights are on their way. */
  function now() {
    const open = game.open;
    if (!open || open.level !== of || game.busy) chosen = null;
    return open;
  }

  function draw() {
    if (chosen === null) {
      if (ring) ring.hidden = true;
      return;
    }
    if (!ring) {
      ring = doc.createElement('div');
      ring.className = 'chosen-ring';
      ring.setAttribute('aria-hidden', 'true');
      doc.body.appendChild(ring);
    }
    const at = board.screenOf({ fly: chosen });
    const wide = `${Math.round((RING * FINGER) / board.unitsFor(FINGER))}px`;
    Object.assign(ring.style, { left: `${at.x}px`, top: `${at.y}px`, width: wide, height: wide });
    ring.hidden = false;
  }

  /** The lines as a tap sees them: one that is to be drawn anew is not there yet. */
  const lines = () => game.open.session.paths.map((line, i) => (i === chosen && line === anew ? null : line));

  /** One piece of the chosen line, straight on to there, drawn as a finger draws. */
  function piece(/** @type {Point} */ to) {
    if (!now() || chosen === null) return false;
    const line = lines()[chosen];
    const point = board.screenOf({ at: to });
    if (!game.down(point.x, point.y, false, { fly: chosen, from: line ? line.length - 1 : 0 })) return false;
    game.move([point]);
    game.up();
    draw();
    return true;
  }

  /** @param {number|null} fly @param {boolean} [on] to take her line further from its end */
  function choose(fly, on = false) {
    of = game.open?.level ?? null;
    chosen = fly;
    anew = fly === null || on ? undefined : game.open?.session.paths[fly];
    since = 0;
    draw();
  }

  /** A finger came down and up again in one place. */
  function tap(/** @type {number} */ x, /** @type {number} */ y) {
    const open = now();
    if (!open || game.busy) return;
    const means = readTap(open.level, lines(), chosen, board.toGround(x, y), board.unitsFor(FINGER));
    if (!means) return;
    if (means.kind === 'choose') choose(means.fly, means.on);
    else if (means.kind === 'piece') piece(means.to);
    else if (since >= DOUBLE_S) choose(null);
  }

  return {
    get chosen() {
      now();
      return chosen;
    },
    /** A press on the button over a light: choose her, or be done with her line. @returns {'started'|'done'} */
    press(/** @type {number} */ fly) {
      now();
      if (chosen === fly) {
        choose(null);
        return 'done';
      }
      choose(fly);
      sound('pick', { color: game.open?.level.flies[fly].color });
      return 'started';
    },
    piece,
    tap,
    /** What the finger and the keyboard's pen call (`input/DrawInput.js`). */
    handlers: {
      onDown(/** @type {number} */ x, /** @type {number} */ y, moving = false) {
        if (!moving) skipping = game.busy;
        held = now() && chosen !== null ? game.open.session.paths[chosen] : null;
        return game.down(x, y, moving);
      },
      onMove: (/** @type {import('../contracts.js').ScreenPoint[]} */ points) => game.move(points),
      onUp() {
        game.up();
        // Another line was drawn: the finger has moved on, and a later tap must not add to the old one.
        if (chosen !== null && game.open?.session.paths[chosen] === held) choose(null);
      },
      onCancel: () => game.cancelStroke(),
      onTap(/** @type {number} */ x, /** @type {number} */ y) {
        if (!skipping) tap(x, y);
      },
    },
    /** @param {number} dt */
    update(dt) {
      since += dt;
      now();
      draw();
    },
  };
}
