/**
 * @file Pip on the start screen and the light jars, in one canvas of their own.
 * What it shows is in stageScene.js. It draws only when the picture changed. On
 * the start screen the canvas is the whole screen, and what stands still behind
 * Pip is drawn once and laid under him from then on (print.js).
 */

import { WebGLRenderer } from 'three';
import { describeDevice, rest } from '../engine/Engine.js';
import { isOld, pixelRatioFor } from '../engine/quality.js';
import { GRADE } from '../engine/tone.js';
import { createStartLook } from './look.js';
import { createPrint } from './print.js';
import { createStageScene } from './stageScene.js';

/** @typedef {import('../../contracts.js').StageView} StageView */

/** @param {HTMLCanvasElement} canvas @returns {StageView} */
export function createStage(canvas) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
  // The same colours as the board.
  renderer.toneMapping = GRADE;
  renderer.autoClear = false;
  const old = isOld(describeDevice(renderer));
  const content = createStageScene(old);
  const print = createPrint(renderer);
  const look = createStartLook(renderer);
  let lost = false;
  /** How sharp and how full the picture is: the chosen quality, or the middle one for 'auto'. */
  let preset = /** @type {import('../../contracts.js').QualityPreset} */ ('balanced');
  /** Pip's part of a canvas that is the whole screen, and the name's, or null. */
  let room = null;
  let title = null;

  function draw() {
    if (!lost) look(content, old || preset === 'saver', () => print.draw(content));
  }

  /** @param {import('../../contracts.js').CanvasBox|null} [nextRoom] @param {import('../../contracts.js').CanvasBox|null} [nextName] */
  function resize(nextRoom, nextName) {
    if (nextRoom !== undefined) [room, title] = [nextRoom, nextName ?? null];
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
    renderer.setPixelRatio(pixelRatioFor(preset, window.devicePixelRatio, width, height, old));
    renderer.setSize(width, height, false);
    content.resize(width, height, room, title);
    content.update(0);
    draw();
  }

  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    lost = true;
  });
  canvas.addEventListener('webglcontextrestored', () => {
    lost = false;
    // three.js comes back clearing to solid black, and the sky of the page lies behind this canvas.
    renderer.setClearColor(0x000000, 0);
    print.free();
    draw();
  });

  return {
    showPip: content.showPip,
    showJars: content.showJars,
    act: content.dance,
    setCalm: content.setCalm,
    get lively() { return content.lively; },
    get settled() { return content.settled; },
    update(dt) {
      if (content.update(dt)) draw();
    },
    resize,
    setQuality(choice) {
      const next = choice === 'auto' ? 'balanced' : choice;
      if (next === preset) return;
      preset = next;
      content.setQuality(preset);
    },
    leave() {
      content.leave();
      print.free();
    },
    rest() {
      print.free();
      // Off the page until the child comes back, and resize() asks for the buffers again.
      if (!lost) rest(renderer);
    },
    dispose() {
      content.dispose();
      print.dispose();
      renderer.dispose();
    },
  };
}
