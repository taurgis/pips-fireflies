/**
 * @file What can be made before a level is on the screen, one small step at a
 * time (contracts.js, `Board.prepare` and `Board.ahead`).
 */

import { castSteps } from '../figures/cast.js';
import { anchors } from '../places/anchors.js';

/** @typedef {import('../../contracts.js').Level} Level */
/** @typedef {import('../../contracts.js').Place} Place */

/**
 * @param {{ engine: import('../../contracts.js').Engine, cast: any, scenery: any, host: any, fit: any,
 *           insets: () => import('../../contracts.js').Insets }} board
 * @param {Level} level @param {Place} place
 * @yields {() => unknown}
 */
export function* prepareSteps({ engine, cast, scenery, host, fit, insets }, level, place) {
  const { scene } = engine;
  yield* castSteps(() => cast);
  yield* place.steps?.(engine.preset) ?? [];
  yield () => scenery.prepare(level, place, engine.preset);
  // Its bushes and stones too: of a heavy place they alone take longer than a step may.
  yield () => scenery.ahead(level, place, engine.preset);
  yield* host.steps();
  // Builds the shader programs now, not at the first picture of the level, one part at a time.
  for (const part of [...scene.children]) yield () => engine.renderer?.compile?.(part, engine.camera, scene);
  // Shadows, buffers and much of a program are only made at a draw: each mesh once, unseen.
  yield () => fit.frame(anchors(level.w, level.h).bounds, insets());
  for (const mesh of scene.getObjectsByProperty('isMesh', true)) yield () => engine.warm?.(mesh);
}

/**
 * The scenery of a level that may come next.
 * @param {{ engine: import('../../contracts.js').Engine, scenery: any }} board
 * @param {Place} place @param {Level} [level]
 * @yields {() => unknown}
 */
export function* aheadSteps({ engine, scenery }, place, level) {
  if (!level || !scenery.stands(level, engine.preset)) yield* place.steps?.(engine.preset) ?? [];
  if (level) yield () => scenery.ahead(level, place, engine.preset);
}
