/**
 * @file Pip on the start screen and the light jars, in one canvas of their own.
 * What it shows is in stageScene.js. It draws only when the picture changed.
 */

import { WebGLRenderer } from 'three';
import { describeDevice } from '../engine/Engine.js';
import { isOld, pixelRatioFor } from '../engine/quality.js';
import { GRADE } from '../engine/tone.js';
import { createStageScene } from './stageScene.js';

/** @typedef {import('../../contracts.js').StageView} StageView */

/** @param {HTMLCanvasElement} canvas @returns {StageView} */
export function createStage(canvas) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
  // The same colours as the board.
  renderer.toneMapping = GRADE;
  const content = createStageScene();
  const old = isOld(describeDevice(renderer));
  let lost = false;

  function draw() {
    if (!lost) renderer.render(content.scene, content.camera);
  }

  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    lost = true;
  });
  canvas.addEventListener('webglcontextrestored', () => {
    lost = false;
    draw();
  });

  return {
    showPip: content.showPip,
    showJars: content.showJars,
    dance: content.dance,
    setCalm: content.setCalm,
    get lively() { return content.lively; },
    get settled() { return content.settled; },
    update(dt) {
      if (content.update(dt)) draw();
    },
    resize() {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (!width || !height) return;
      renderer.setPixelRatio(pixelRatioFor('balanced', window.devicePixelRatio, width, height, old));
      renderer.setSize(width, height, false);
      content.resize(width, height);
      content.update(0);
      draw();
    },
    dispose() {
      content.dispose();
      renderer.dispose();
    },
  };
}
