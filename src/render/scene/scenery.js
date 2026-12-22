/**
 * @file The place under the figures. What stays from level to level is kept as
 * long as the place and the quality stay the same; the bushes and stones are
 * built for each level.
 */

import { freeScenery } from '../places/index.js';

/** @typedef {import('../../contracts.js').Level} Level */
/** @typedef {import('../../contracts.js').Place} Place */
/** @typedef {import('../../contracts.js').QualityPreset} QualityPreset */

/** @param {any} scene a Three.js scene */
export function createScenery(scene) {
  /** @type {{ key: string, object: any } | null} */
  let ground = null;
  let rocks = null;

  const keyOf = (/** @type {Level} */ level, /** @type {QualityPreset} */ preset) => `${level.place} ${preset}`;

  /** What stays, built once for a place and a quality. */
  function prepare(/** @type {Level} */ level, /** @type {Place} */ place, /** @type {QualityPreset} */ preset) {
    const key = keyOf(level, preset);
    if (ground?.key === key) return;
    if (ground) freeScenery(ground.object);
    ground = { key, object: place.build(preset) };
    scene.add(ground.object);
  }

  function clear() {
    if (!rocks) return;
    freeScenery(rocks);
    rocks = null;
  }

  return {
    prepare,
    /** @param {Level} level @param {Place} place @param {QualityPreset} preset */
    show(level, place, preset) {
      prepare(level, place, preset);
      clear();
      rocks = place.rocks(level.rocks, preset);
      scene.add(rocks);
    },
    dispose() {
      clear();
      if (ground) freeScenery(ground.object);
      ground = null;
    },
  };
}
