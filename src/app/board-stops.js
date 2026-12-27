/**
 * @file Real, named buttons over the board (the engine's `ui/board-buttons`), for
 * a switch, a screen reader and Tab. A press on a light begins its line with the
 * pen of the keyboard; a press on a lantern or a flower draws straight on to
 * there. A finger itself never meets them.
 */

import { createBoardButtons } from 'pips-engine/ui/board-buttons/board-buttons.js';
import 'pips-engine/ui/board-buttons/board-buttons.css';
import { dist } from '../core/path.js';
import { isDrawn } from '../core/session/grab.js';
import { t } from '../i18n/index.js';
import { boardStops, happened } from '../ui/play/board-names.js';
import { guard } from './guard.js';

/** Seconds between two looks at the board: often enough to follow a resize or a line. */
const EVERY_S = 0.1;
/** A line that ends this near a lantern, in world units, has got there. */
const THERE = 0.6;

/**
 * @param {Object} deps
 * @param {HTMLElement} deps.root
 * @param {HTMLCanvasElement} deps.canvas
 * @param {Pick<import('../contracts.js').Board, 'screenOf'>} deps.board
 * @param {Pick<ReturnType<typeof import('./game.js').createGame>, 'open'|'busy'>} deps.game
 * @param {import('../contracts.js').Pen} deps.pen
 */
export function createBoardStops({ root, canvas, board, game, pen }) {
  /** @type {import('../ui/play/board-names.js').BoardStop[]} */
  let stops = [];
  /** The light that the last press on a light began. */
  let from = 0;
  let sentence = '';
  let since = EVERY_S;

  function read() {
    const open = game.open;
    if (!open) return [];
    const { session, level } = open;
    return boardStops({ level, paths: session.paths, at: (what) => board.screenOf(what) });
  }

  /** The line of the light the pen holds is lifted: did it get to this lantern, or to any? */
  function drawn(/** @type {number} */ lamp) {
    const open = game.open;
    if (!open) return '';
    const { session, level } = open;
    const end = session.paths[from]?.at(-1);
    const lamps = lamp < 0 ? level.lamps : [level.lamps[lamp]];
    return happened(end && lamps.some((one) => dist(end, one.at) < THERE) ? 'drawn' : 'short', level, from);
  }

  /** @param {string} id */
  function press(id) {
    const stop = stops.find((candidate) => candidate.id === id);
    const open = game.open;
    if (!stop || !open) return;
    const { level } = open;
    const at = { x: stop.x, y: stop.y };
    sentence = '';
    // The ring goes while the press is done; it comes back once the board rests, if its thing is still there.
    pen.focus(null);
    if (stop.kind === 'fly') {
      // A second press on the same light lifts the pen.
      if (pen.drawing && from === stop.index) {
        pen.lift();
        sentence = drawn(-1);
      } else if (!isDrawn(level, stop.index) || level.flies[stop.index].given) {
        sentence = happened('own', level, stop.index);
      } else if (pen.down(at)) {
        from = stop.index;
        sentence = happened('started', level, from);
      }
    } else if (!pen.drawing) {
      sentence = happened('first', level);
    } else if (stop.kind === 'lamp') {
      pen.to(at, true);
      sentence = drawn(stop.index);
    } else {
      pen.to(at, false);
      sentence = happened('via', level, from);
    }
  }

  /** What the last press did, in one sentence; nothing once the level is solved. */
  function say() {
    const said = game.open ? sentence : '';
    sentence = '';
    return said;
  }

  const buttons = createBoardButtons({
    root,
    surface: canvas,
    label: () => t('board.board'),
    press,
    ring: (stop) => pen.focus(stop),
    busy: () => game.busy,
    say,
  });

  return {
    /** @param {number} dt */
    update(dt) {
      since += dt;
      if (since < EVERY_S) return;
      since = 0;
      // A button that fails never stops the game.
      guard(() => {
        stops = read();
        buttons.update(stops);
      });
    },
  };
}
