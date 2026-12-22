/**
 * @file One finger draws on the canvas; others are ignored. A first version;
 * package B1 adds the keyboard and the care a small hand needs.
 */

/** @typedef {import('../contracts.js').DrawHandlers} DrawHandlers */
/** @typedef {import('../contracts.js').DrawInput} DrawInput */

/** @param {HTMLCanvasElement} canvas @param {DrawHandlers} handlers @returns {DrawInput} */
export function createDrawInput(canvas, { onDown, onMove, onUp, onCancel }) {
  let enabled = true;
  /** @type {number|null} */
  let finger = null;

  const down = (event) => {
    if (!enabled || finger !== null || !event.isPrimary) return;
    if (!onDown(event.clientX, event.clientY)) return;
    finger = event.pointerId;
    canvas.setPointerCapture?.(event.pointerId);
    event.preventDefault();
  };
  const move = (event) => {
    if (event.pointerId === finger) onMove([{ x: event.clientX, y: event.clientY }]);
  };
  const end = (handler) => (event) => {
    if (event.pointerId !== finger) return;
    finger = null;
    handler();
  };
  /** @type {[string, EventListener][]} */
  const listeners = [['pointerdown', down], ['pointermove', move], ['pointerup', end(onUp)], ['pointercancel', end(onCancel)]];
  for (const [type, listener] of listeners) canvas.addEventListener(type, listener);

  return {
    setEnabled(next) {
      enabled = next;
      if (!next) this.release();
    },
    release() {
      if (finger === null) return;
      finger = null;
      onCancel();
    },
    dispose() {
      for (const [type, listener] of listeners) canvas.removeEventListener(type, listener);
    },
  };
}
