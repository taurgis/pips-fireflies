/**
 * @file The place under the figures. What stays from level to level is kept as
 * long as the place and the quality stay the same; the bushes and stones are
 * built for each level.
 */

/** @typedef {import('../../contracts.js').Level} Level */
/** @typedef {import('../../contracts.js').Place} Place */
/** @typedef {import('../../contracts.js').QualityPreset} QualityPreset */

/** Geometry is each build's own. A material is only freed when it says that it is (`userData.own`). */
function free(/** @type {any} */ object) {
  object.traverse((part) => {
    part.geometry?.dispose();
    if (part.material?.userData?.own) part.material.dispose();
    if (part.isInstancedMesh) part.dispose();
  });
}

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
    if (ground) {
      scene.remove(ground.object);
      free(ground.object);
    }
    ground = { key, object: place.build(preset) };
    scene.add(ground.object);
  }

  function clear() {
    if (!rocks) return;
    scene.remove(rocks);
    free(rocks);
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
      if (!ground) return;
      scene.remove(ground.object);
      free(ground.object);
      ground = null;
    },
  };
}
