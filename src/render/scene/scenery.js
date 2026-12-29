/**
 * @file The place under the figures. What stays from level to level is kept as
 * long as the place and the quality stay the same; the bushes and stones are
 * built for each level, ahead of it where the game knows which one comes.
 */

import { freeScenery } from '../places/index.js';
import { createLife } from './extras/life.js';

/** @typedef {import('../../contracts.js').Level} Level */
/** @typedef {import('../../contracts.js').Place} Place */
/** @typedef {import('../../contracts.js').QualityPreset} QualityPreset */

/** The levels that can come next: the one after, and the two the solved card opens. */
const STOCK = 3;

/** @param {any} scene a Three.js scene */
export function createScenery(scene) {
  /** @type {{ key: string, object: any } | null} */
  let ground = null;
  let rocks = null;
  /** @type {{ level: Level, preset: QualityPreset, object: any }[]} built and not shown, oldest first */
  let stock = [];
  const life = createLife(scene);

  const keyOf = (/** @type {Level} */ level, /** @type {QualityPreset} */ preset) => `${level.place} ${preset}`;

  /** What stays, built once for a place and a quality. */
  function prepare(/** @type {Level} */ level, /** @type {Place} */ place, /** @type {QualityPreset} */ preset) {
    const key = keyOf(level, preset);
    if (ground?.key === key) return;
    if (ground) freeScenery(ground.object);
    ground = { key, object: place.build(preset) };
    scene.add(ground.object);
  }

  /** @returns {any} the bushes and stones that were built ahead for this level, if any */
  function take(/** @type {Level} */ level, /** @type {QualityPreset} */ preset) {
    const at = stock.findIndex((kept) => kept.level === level && kept.preset === preset);
    return at < 0 ? null : stock.splice(at, 1)[0].object;
  }

  function clear() {
    if (!rocks) return;
    freeScenery(rocks);
    rocks = null;
  }

  return {
    /** What lives round the board (extras/life.js). */
    life,
    prepare,
    /** Whether what stays of this level's place is on the screen already. */
    stands: (/** @type {Level} */ level, /** @type {QualityPreset} */ preset) => ground?.key === keyOf(level, preset),
    /** Build the bushes and stones of a level that is to come, without showing them.
     * @param {Level} level @param {Place} place @param {QualityPreset} preset */
    ahead(level, place, preset) {
      const object = take(level, preset) ?? place.rocks(level.rocks, preset);
      stock.push({ level, preset, object });
      while (stock.length > STOCK) freeScenery(stock.shift().object);
    },
    /** @param {Level} level @param {Place} place @param {QualityPreset} preset */
    show(level, place, preset) {
      prepare(level, place, preset);
      life.show(level);
      clear();
      rocks = take(level, preset) ?? place.rocks(level.rocks, preset);
      scene.add(rocks);
    },
    dispose() {
      life.dispose();
      clear();
      for (const kept of stock) freeScenery(kept.object);
      stock = [];
      if (ground) freeScenery(ground.object);
      ground = null;
    },
  };
}
