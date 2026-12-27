/**
 * @file Drawing with the keyboard, through the same four calls as the finger. A
 * ring shows where the pen is. Arrows move it, Enter or the space bar puts it
 * down and lifts it, a number chooses a light, Escape takes the line back.
 * Buttons keep their own keys, so Go is reached with Tab; an arrow takes the
 * focus back from one. The buttons over the board (app/board-stops.js) draw with
 * this same pen, from one thing straight to the next.
 */

import './keyboard.css';

/** @typedef {import('../contracts.js').DrawHandlers} DrawHandlers */
/** @typedef {import('../contracts.js').ScreenPoint} ScreenPoint */

/** How far one press of an arrow moves the pen, in CSS pixels; with Shift, a finer step. */
export const PEN_STEP = 22;
const FINE_STEP = 10;
/** A straight piece is given to the line in points at most this far apart, in CSS pixels. */
const PIECE = 8;
const ARROWS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

const clamp = (value, max) => Math.min(max, Math.max(0, value));

/** A plain button of the play screen or one over the board, not one of a card or a dialog: the arrows may leave it. */
function playButton(target) {
  const button = target?.closest?.('.play button, .board-button');
  return button && !button.getAttribute('role') && !button.closest('[role="dialog"]') ? button : null;
}

/**
 * @param {HTMLCanvasElement} canvas
 * @param {DrawHandlers} handlers
 * @param {() => boolean} free whether the board takes drawing now
 */
export function createKeyboard(canvas, { onDown, onMove, onUp, onCancel, stops }, free) {
  /** @type {ScreenPoint|null} */
  let pen = null;
  let drawing = false;
  /** @type {HTMLElement|null} */
  let mark = null;
  /** @type {HTMLElement|null} the ring on the button over the board that has the focus */
  let ring = null;

  /** A ring at a point of the screen. @param {HTMLElement|null} node @param {ScreenPoint} point */
  function put(node, point, down = false) {
    const ringed = node ?? canvas.ownerDocument.createElement('div');
    if (!node) {
      ringed.setAttribute('aria-hidden', 'true');
      canvas.ownerDocument.body.appendChild(ringed);
    }
    ringed.className = down ? 'draw-mark draw-mark--down' : 'draw-mark';
    ringed.style.left = `${point.x}px`;
    ringed.style.top = `${point.y}px`;
    ringed.hidden = false;
    return ringed;
  }

  function show() {
    mark = put(mark, pen, drawing);
  }

  /** The first light, or the middle of the board when the lights are not known. */
  function start() {
    const box = canvas.getBoundingClientRect();
    return { ...(stops?.()[0] ?? { x: box.left + box.width / 2, y: box.top + box.height / 2 }) };
  }

  function lift(/** @type {boolean} */ keep) {
    if (!drawing) return;
    drawing = false;
    if (keep) onUp();
    else onCancel();
  }

  /** Put the pen away. A line that is being drawn goes back, or stays with `keep`. */
  function stop(keep = false) {
    lift(keep);
    pen = null;
    if (mark) mark.hidden = true;
  }

  function key(/** @type {KeyboardEvent} */ event) {
    if (!free() || event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
    // A button, a field or a dialog that has the focus keeps its keys. Only an arrow also counts on a
    // button of the play screen, where Tab leaves the focus: it takes the focus back to the board.
    const target = /** @type {any} */ (event.target);
    const doc = canvas.ownerDocument;
    const arrow = ARROWS[event.key];
    let shown = false;
    if (target && target !== doc.body && target !== doc.documentElement && target !== canvas) {
      const left = playButton(target);
      const over = Boolean(left?.classList.contains('board-button'));
      if (!left || !(arrow || (over && event.key === 'Escape'))) return;
      // From a button over the board the arrows go on from its thing.
      if (arrow && over && !drawing) {
        const box = left.getBoundingClientRect();
        pen = { x: box.left + box.width / 2, y: box.top + box.height / 2 };
        shown = true;
      }
      // So that Enter goes to the pen and not to the button.
      left.blur();
    }
    if (arrow) {
      if (shown) {
        // The first press only shows the pen.
      } else if (pen) {
        const step = event.shiftKey ? FINE_STEP : PEN_STEP;
        const box = canvas.getBoundingClientRect();
        pen = {
          x: box.left + clamp(pen.x + arrow[0] * step - box.left, box.width),
          y: box.top + clamp(pen.y + arrow[1] * step - box.top, box.height),
        };
        if (drawing) onMove([pen]);
      } else {
        pen = start();
      }
    } else if (event.key === 'Enter' || event.key === ' ') {
      if (!pen) pen = start();
      else if (drawing) lift(true);
      else drawing = onDown(pen.x, pen.y);
    } else if (/^[1-9]$/.test(event.key) && stops?.()[Number(event.key) - 1]) {
      lift(true);
      pen = { ...stops()[Number(event.key) - 1] };
    } else if (event.key === 'Escape' && pen) {
      if (drawing) lift(false);
      else stop();
    } else {
      return;
    }
    event.preventDefault();
    if (pen) show();
  }

  window.addEventListener('keydown', key);

  /** @type {import('../contracts.js').Pen} */
  const buttons = {
    get drawing() {
      return drawing;
    },
    down(point) {
      if (!free()) return false;
      lift(true);
      pen = { ...point };
      drawing = onDown(pen.x, pen.y);
      if (drawing) show();
      else stop();
      return drawing;
    },
    to(point, done) {
      if (!drawing) return;
      const from = pen;
      const pieces = Math.max(1, Math.ceil(Math.hypot(point.x - from.x, point.y - from.y) / PIECE));
      onMove(Array.from({ length: pieces }, (_, i) => ({
        x: from.x + ((point.x - from.x) * (i + 1)) / pieces,
        y: from.y + ((point.y - from.y) * (i + 1)) / pieces,
      })));
      pen = { ...point };
      if (done) stop(true);
      else show();
    },
    lift() {
      stop(true);
    },
    focus(point) {
      if (point) ring = put(ring, point);
      else if (ring) ring.hidden = true;
    },
  };

  return {
    stop,
    pen: buttons,
    dispose() {
      stop();
      mark?.remove();
      ring?.remove();
      window.removeEventListener('keydown', key);
    },
  };
}
