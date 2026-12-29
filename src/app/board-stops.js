/**
 * @file Real, named buttons over the board (the engine's `ui/board-buttons`), for
 * a switch, a screen reader and Tab. A press on a light chooses her; then a press
 * on a lantern, a flower or a point takes her line straight on to there, as a tap
 * does (tap-draw.js). A finger itself never meets the buttons.
 */

import { createBoardButtons } from 'pips-engine/ui/board-buttons/board-buttons.js';
import 'pips-engine/ui/board-buttons/board-buttons.css';
import { dist } from '../core/path.js';
import { isDrawn } from '../core/session/grab.js';
import { t } from '../i18n/index.js';
import { boardStops, happened } from '../ui/play/board-names.js';
import { guard } from 'pips-engine/app/guard.js';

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
 * @param {Pick<ReturnType<typeof import('./tap-draw.js').createTapDraw>, 'chosen'|'press'|'piece'>} deps.taps
 * @param {(point: { x: number, y: number } | null) => void} deps.ring
 */
export function createBoardStops({ root, canvas, board, game, taps, ring }) {
  /** @type {import('../ui/play/board-names.js').BoardStop[]} */
  let stops = [];
  let sentence = '';
  let since = EVERY_S;

  function read() {
    const open = game.open;
    if (!open) return [];
    const { session, level } = open;
    return boardStops({ level, paths: session.paths, at: (what) => board.screenOf(what), grid: taps.chosen !== null });
  }

  /** A piece of her line has gone to a lantern: did it get there? */
  function drawn(/** @type {number} */ fly, /** @type {number} */ lamp) {
    const open = game.open;
    if (!open) return '';
    const { session, level } = open;
    const end = session.paths[fly]?.at(-1);
    return happened(end && dist(end, level.lamps[lamp].at) < THERE ? 'drawn' : 'short', level, fly);
  }

  /** @param {string} id */
  function press(id) {
    const stop = stops.find((candidate) => candidate.id === id);
    const open = game.open;
    if (!stop || !open) return;
    const { level } = open;
    const chosen = taps.chosen;
    sentence = '';
    // The ring goes while the press is done; it comes back once the board rests, if its thing is still there.
    ring(null);
    if (stop.kind === 'fly') {
      if (!isDrawn(level, stop.index) || level.flies[stop.index].given) sentence = happened('own', level, stop.index);
      else sentence = happened(taps.press(stop.index), level, stop.index);
    } else if (chosen === null) {
      sentence = happened('first', level);
    } else if (taps.piece(stop.to)) {
      sentence = stop.kind === 'lamp' ? drawn(chosen, stop.index) : happened('via', level, chosen);
    }
    // The points to draw by come and go with the choice: at once, not at the next look.
    since = EVERY_S;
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
    ring,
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
