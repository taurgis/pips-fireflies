/**
 * @file One finger draws on the canvas. Made for a small, unsteady hand: a finger
 * that lands on nothing (a resting palm) takes no turn, a second finger changes
 * nothing, the points of one frame arrive together, and a touch that the system
 * takes away puts the old line back. A finger that comes down while the board is
 * busy is not lost: it asks again as soon as it draws. The keyboard does the same (`keyboard.js`).
 */

import { isZoomed } from 'pips-engine/platform/zoom.js';
import { createKeyboard } from './keyboard.js';

/** @typedef {import('../contracts.js').DrawHandlers} DrawHandlers */
/** @typedef {import('../contracts.js').DrawInput} DrawInput */
/** @typedef {import('../contracts.js').ScreenPoint} ScreenPoint */

/** So far, in CSS pixels, a finger that took nothing has to go before it counts as drawing. */
const DRAWS = 10;
/** A finger that stays within `DRAWS` and is gone within so many milliseconds has tapped. A hand
 *  that rests longer has not, though a slow hand has the time. */
const TAP_MS = 1500;

/** @param {HTMLCanvasElement} canvas @param {DrawHandlers} handlers @returns {DrawInput} */
export function createDrawInput(canvas, handlers) {
  const { onDown, onMove, onUp, onCancel, onTap } = handlers;
  let enabled = true;
  /** @type {number|null} */
  let finger = null;
  /** @type {{ id: number, x: number, y: number }|null} the last finger that took nothing, and where it came down */
  let early = null;
  /** @type {{ id: number, x: number, y: number, at: number }|null} the finger that may still turn out to be a tap */
  let touch = null;
  /** @type {ScreenPoint[]} points that wait for the next frame */
  const waiting = [];
  let frame = 0;
  const keyboard = createKeyboard(canvas, handlers, () => enabled && finger === null);

  /** At most once a frame: the first points at once, so that the line answers in this frame. */
  function push(/** @type {ScreenPoint[]} */ points) {
    if (frame) {
      waiting.push(...points);
      return;
    }
    frame = window.requestAnimationFrame(flush);
    onMove(points);
  }

  function flush() {
    frame = 0;
    if (waiting.length) push(waiting.splice(0));
  }

  /** The finger is gone; hand on what is still waiting, or forget it. */
  function letGo(/** @type {boolean} */ keep) {
    window.cancelAnimationFrame(frame);
    frame = 0;
    const rest = waiting.splice(0);
    finger = null;
    if (keep && rest.length) onMove(rest);
    if (keep) onUp();
    else onCancel();
  }

  const down = (event) => {
    if (!enabled || finger !== null || (event.pointerType === 'mouse' && event.button !== 0)) return;
    keyboard.stop();
    touch = { id: event.pointerId, x: event.clientX, y: event.clientY, at: event.timeStamp };
    // Not on a light or a line: it may be a palm, and the next finger still counts.
    if (!onDown(event.clientX, event.clientY)) {
      early = { id: event.pointerId, x: event.clientX, y: event.clientY };
      return;
    }
    take(event);
    event.preventDefault();
  };
  /** From now on this finger draws. */
  function take(event) {
    early = null;
    finger = event.pointerId;
    try {
      canvas.setPointerCapture?.(event.pointerId);
    } catch {
      // The pointer is gone already; the line still follows while it is over the canvas.
    }
  }
  /** Whether this finger has gone too far to be a tap. */
  const strayed = (event) => Math.hypot(event.clientX - touch.x, event.clientY - touch.y) > DRAWS;
  const move = (event) => {
    if (touch?.id === event.pointerId && strayed(event)) touch = null;
    if (enabled && finger === null && early?.id === event.pointerId
      && Math.hypot(event.clientX - early.x, event.clientY - early.y) > DRAWS && onDown(early.x, early.y, true)) take(event);
    if (event.pointerId !== finger) return;
    const all = event.getCoalescedEvents?.();
    push((all?.length ? all : [event]).map((one) => ({ x: one.clientX, y: one.clientY })));
  };
  const up = (event) => {
    const tap = enabled && onTap && touch?.id === event.pointerId && !strayed(event) && event.timeStamp - touch.at < TAP_MS
      ? touch : null;
    if (touch?.id === event.pointerId) touch = null;
    if (event.pointerId === early?.id) early = null;
    // What a tap had taken is given back first: it draws nothing by itself.
    if (event.pointerId === finger) letGo(!tap);
    if (tap) onTap(tap.x, tap.y);
  };
  const lost = (event) => {
    if (event.pointerId === touch?.id) touch = null;
    if (event.pointerId === early?.id) early = null;
    if (event.pointerId === finger) letGo(false);
  };
  // A long press must not open a menu over the line.
  const menu = (event) => event.preventDefault();
  // A finger is gone with the window. The pen of the keyboard stays: Tab leaves the page at its end.
  const away = () => lose();
  // A quick swipe must not fling: `touch-action: none` does not stop a browser from
  // using the next tap, on a button too, to end the fling.
  // On a zoomed page the finger may be on its way to pinch it back (ui/base/zoom.js).
  const still = (event) => {
    // A gesture that the browser is busy with cannot be cancelled any more.
    if (event.cancelable !== false && !isZoomed(window)) event.preventDefault();
  };

  function lose() {
    early = null;
    touch = null;
    if (finger !== null) letGo(false);
  }

  function release() {
    lose();
    keyboard.stop();
  }

  /** @type {[string, EventListener][]} */
  const listeners = [
    ['pointerdown', down], ['pointermove', move], ['pointerup', up], ['pointercancel', lost],
    ['lostpointercapture', lost], ['contextmenu', menu],
  ];
  for (const [type, listener] of listeners) canvas.addEventListener(type, listener);
  canvas.addEventListener('touchmove', still, { passive: false });
  window.addEventListener('blur', away);

  return {
    ring: keyboard.ring,
    setEnabled(next) {
      enabled = next;
      if (!next) release();
    },
    release,
    dispose() {
      release();
      for (const [type, listener] of listeners) canvas.removeEventListener(type, listener);
      canvas.removeEventListener('touchmove', still);
      window.removeEventListener('blur', away);
      keyboard.dispose();
    },
  };
}
