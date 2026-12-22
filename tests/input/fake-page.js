/** A canvas and a window as far as the input uses them: events, frames and one mark. */

function target() {
  const listeners = new Map();
  return {
    addEventListener(type, listener) {
      if (!listeners.has(type)) listeners.set(type, new Set());
      listeners.get(type).add(listener);
    },
    removeEventListener(type, listener) {
      listeners.get(type)?.delete(listener);
    },
    fire(type, event = {}) {
      const full = { defaultPrevented: false, preventDefault() { full.defaultPrevented = true; }, ...event };
      for (const listener of [...(listeners.get(type) ?? [])]) listener(full);
      return full;
    },
    count: () => [...listeners.values()].reduce((sum, set) => sum + set.size, 0),
  };
}

export function fakePage() {
  const window = target();
  let next = 1;
  const frames = new Map();
  window.requestAnimationFrame = (callback) => {
    frames.set(next, callback);
    return next++;
  };
  window.cancelAnimationFrame = (id) => frames.delete(id);
  const marks = [];
  const body = { appendChild: (node) => marks.push(node) };
  const document = {
    body,
    documentElement: {},
    createElement: () => ({ style: {}, hidden: false, className: '', setAttribute() {}, remove() {} }),
  };
  const canvas = Object.assign(target(), {
    ownerDocument: document,
    captured: null,
    setPointerCapture(id) { canvas.captured = id; },
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 375, height: 667 }),
  });
  globalThis.window = /** @type {any} */ (window);
  return {
    window,
    canvas,
    marks,
    /** The next frame of the screen. */
    frame() {
      const due = [...frames.values()];
      frames.clear();
      for (const callback of due) callback(0);
    },
  };
}
