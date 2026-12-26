/**
 * @file The one canvas for Pip and the jars. It is made once and moves between
 * the screens, and it is drawn only while one of them is up with nothing over it:
 * every frame while something is made, comes in, jumps or dances, 30 times a
 * second otherwise, and only when the picture changed.
 */

import { createPace } from '../../shared/pace.js';
import { isCalm } from '../base/calm.js';
import { isDialogOpen } from '../base/dialog.js';
import { el } from '../base/dom.js';

/**
 * @param {(canvas: HTMLCanvasElement) => import('../../contracts.js').StageView} createView
 * @param {() => void} [onSettled] called once, when the figures have all come in
 */
export function createStageHost(createView, onSettled) {
  let canvas = null;
  /** @type {import('../../contracts.js').StageView|null} */
  let view = null;
  let failed = false;
  let frame = 0;
  let size = '';
  /** @type {HTMLElement|null} Pip's part of a canvas that is larger than it */
  let room = null;
  /** @type {Element|null} the name, which the picture behind keeps dark */
  let name = null;
  let told = false;
  const pace = createPace();

  /** Nothing more to wait for: whoever held heavy work back may go on. */
  function settle() {
    if (told) return;
    told = true;
    onSettled?.();
  }

  /** Where the name shows on the canvas. */
  function nameBox() {
    if (!name) return null;
    const from = canvas.getBoundingClientRect();
    const { left, top, width, height } = name.getBoundingClientRect();
    return { x: left - from.left, y: top - from.top, width, height };
  }

  function fit() {
    // The canvas and the room count from the same corner, that of the screen.
    const own = room && { x: room.offsetLeft, y: room.offsetTop, width: room.offsetWidth, height: room.offsetHeight };
    const title = nameBox();
    const next = `${canvas.clientWidth}x${canvas.clientHeight} ${[own, title].map((box) => box && Object.values(box).map(Math.round))}`;
    if (next === size) return;
    size = next;
    view.resize(own, title);
  }

  function tick(now) {
    frame = window.requestAnimationFrame(tick);
    // A dialog covers it: nothing to draw.
    if (isDialogOpen()) {
      pace.reset(now);
      return;
    }
    fit();
    const dt = pace.frame(now, { lively: view.lively });
    if (dt !== null) view.update(dt);
    if (view.settled) settle();
  }

  function create() {
    if (view || failed) return;
    canvas = /** @type {HTMLCanvasElement} */ (el('canvas', { class: 'home-canvas', 'aria-hidden': 'true' }));
    try {
      view = createView(canvas);
    } catch (error) {
      // Without a second canvas the screens still work, only without the pictures.
      failed = true;
      console.warn('No pictures on these screens on this device', error);
    }
  }

  function stop() {
    window.cancelAnimationFrame(frame);
    frame = 0;
    canvas?.remove();
  }

  return {
    /**
     * Put the canvas in `parent` and draw it from now on.
     * @param {HTMLElement} parent already on the page
     * @param {(view: import('../../contracts.js').StageView) => void} setup says what to show
     * @param {Object} [screen] the start screen, where `parent` is all of it
     * @param {HTMLElement} [screen.room] where Pip stays
     * @param {Element} [screen.name] where the name stands
     * @param {'auto'|import('../../contracts.js').QualityPreset} [screen.quality] the chosen picture quality
     * @returns {HTMLCanvasElement | null}
     */
    mount(parent, setup, screen = {}) {
      stop();
      room = screen.room ?? null;
      name = screen.name ?? null;
      create();
      if (!view) {
        settle();
        return null;
      }
      parent.append(canvas);
      view.setCalm(isCalm());
      view.setQuality?.(screen.quality ?? 'auto');
      setup(view);
      size = '';
      fit();
      pace.reset(window.performance.now());
      frame = window.requestAnimationFrame(tick);
      return canvas;
    },
    /** The start screen is left: what its place made is freed. */
    leave: () => view?.leave?.(),
    /** A level is up: the canvas, off the page, gives its buffers back. */
    rest: () => view?.rest?.(),
    /** A screen without pictures is up: nothing will come in here. */
    none: settle,
    /** @param {string} [key] a jar; without it, Pip */
    dance: (key) => view?.dance(key),
    stop,
  };
}
