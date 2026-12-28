/**
 * @file What being right looks like (GF1 of pips-engine's docs/game-feel.md):
 * stars burst from every lantern that lights, and at the end from all of them,
 * the last one lit first, while the camera leans in. When the card asks for room
 * the camera goes over to it in place of jumping. None of it in calm motion, and
 * no stars in "Extra clear". The parts come from the engine (pips-engine/feel/).
 */

import { createBurst } from 'pips-engine/feel/burst.js';
import { createCameraMoves } from 'pips-engine/feel/camera.js';

/** @typedef {import('../../contracts.js').Level} Level */

/** Lantern light: gold and cream. */
const COLOURS = ['#ffe27a', '#fff6cf', '#ffc531'];
/** How much nearer the camera comes for the party. */
const LEAN = 1.07;
/** How high above the ground a lantern's stars start. */
const HIGH = 0.9;

/** @param {any} scene @param {import('../../contracts.js').Engine} engine */
export function createPartyShow(scene, engine) {
  const burst = createBurst({ parent: scene, camera: engine.camera, shape: 'star', colours: COLOURS, pull: 2.2, most: 128 });
  const camera = createCameraMoves(engine.camera, () => engine);
  /** The lanterns that lit on this flight, in their order. @type {number[]} */
  let order = [];
  let clear = false;

  /** @returns {[number, number, number]} */
  const at = (/** @type {Level} */ level, /** @type {number} */ k) => [level.lamps[k].at[0], HIGH, level.lamps[k].at[1]];

  return {
    /** A new flight: no lantern has lit yet. */
    leave() {
      order = [];
    },
    /** A lantern lights up. @param {Level} level @param {number} k @param {boolean} calm */
    lit(level, k, calm) {
      order.push(k);
      if (!calm && !clear) burst.burst([at(level, k)], { count: 8, size: 0.2, speed: 2.1, long: 0.65 });
    },
    /** The level is solved. @param {Level} level @param {boolean} calm */
    party(level, calm) {
      if (calm) return;
      // From where the last light landed, then back along the others.
      const lamps = new Set([...order].reverse());
      level.lamps.forEach((_, k) => lamps.add(k));
      if (!clear) burst.burst([...lamps].map((k) => at(level, k)), { count: 16, size: 0.42, speed: 4.4, late: 0.13, long: 1.2 });
      camera.lean(LEAN);
    },
    /** `fit` puts the camera somewhere else: going there out of a lean, else at once. @param {() => void} fit */
    move(fit) {
      if (engine.camera.zoom !== 1) {
        camera.glide(fit);
        return;
      }
      camera.stop();
      fit();
    },
    /** Another picture: nothing flies, and the camera is where the fit put it. */
    clear() {
      burst.clear();
      camera.stop();
      order = [];
    },
    /** @param {boolean} on "Extra clear": lanterns and a win without stars. */
    setExtraClear(on) {
      clear = on;
      if (on) burst.clear();
    },
    get active() { return burst.active || camera.moving; },
    /** @param {number} dt seconds */
    update(dt) {
      camera.update(dt);
      burst.update(dt);
    },
    dispose() {
      camera.stop();
      burst.dispose();
    },
  };
}
