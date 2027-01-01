/**
 * @file The richer light of the start screen, over that of pips-engine: moonlight in the shade, a rim of the sky,
 * a foot in the colour of the grass at night, and a thinner line. Only this screen has it: the jar page and the
 * levels stay as they are.
 */

import { createRichLight } from 'pips-engine/look/rich-light.js';
import { actorInk, sceneInk } from '../engine/materials.js';

const LIGHT = {
  shade: { cool: '#8f9cff', warm: '#ffe9c8', gain: 1.7 },
  rim: { sky: '#a9dcff', k: 0.7, from: 0.52, to: 0.72, wash: 0.42 },
  ground: { bounce: '#1f6f86', dark: 0.35, mix: 0.12 },
};
const LINE = { dark: 0.075, width: 0.95 };

/** @param {import('three').WebGLRenderer} renderer the start screen's own: the board's draws nothing of this */
export function createStartLook(renderer) {
  const light = createRichLight(LIGHT, { renderer });
  let shown = '';
  let floor = '';

  /**
   * One picture of the start screen or the jars.
   * @param {ReturnType<typeof import('./stageScene.js').createStageScene>} content
   * @param {boolean} frugal without the rim
   * @param {() => void} paint
   */
  return function draw(content, frugal, paint) {
    const { foot } = content;
    const next = `${Boolean(foot)} ${frugal}`;
    if (next !== shown) {
      shown = next;
      light.show(foot ? { rim: !frugal } : false);
    }
    if (!foot) {
      paint();
      return;
    }
    const at = `${foot.y} ${foot.unit}`;
    if (at !== floor) {
      floor = at;
      light.change({ ground: { floor: foot.y - foot.unit * 0.03, high: foot.unit * 0.4 } });
    }
    light.wear(content.scene);
    if (content.still) light.wear(content.still.scene);
    // The lines are the board's too: thinner for this picture only.
    const before = [actorInk, sceneInk].map((line) => {
      const { uDark, uThickness } = line.uniforms;
      const was = [uDark.value, uThickness.value];
      uDark.value = LINE.dark;
      uThickness.value *= LINE.width;
      return () => { [uDark.value, uThickness.value] = was; };
    });
    try {
      paint();
    } finally {
      for (const back of before) back();
    }
  };
}
