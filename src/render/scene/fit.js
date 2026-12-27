/**
 * @file The camera and the glass: it stands so that the board and Pip fill the
 * space the buttons leave free, and it turns a finger into a point on the ground
 * and back.
 */

import { Matrix4, Raycaster, Vector2, Vector3 } from 'three';

/** @typedef {import('../../contracts.js').Engine} Engine */
/** @typedef {import('../../contracts.js').Insets} Insets */
/** @typedef {{ minX: number, maxX: number, minZ: number, maxZ: number, maxY: number }} Bounds */

/** Where the camera looks from. The signs are drawn for this angle (`render/lines/quads.js`). */
const DIR = new Vector3(0, 0.85, 0.53).normalize();
/** The way up on the screen, at right angles to `DIR`. */
const UP = new Vector3(0, DIR.z, -DIR.y);
const CLOSEST = 5;
const FARTHEST = 190;

/** @param {Engine} engine */
export function createFit(engine) {
  const { camera, canvas } = engine;
  const target = new Vector3();
  const raycaster = new Raycaster();
  const pointer = new Vector2();
  const point = new Vector3();
  /** The camera as the last fit left it: a lean or a glide over it moves no button. */
  const rests = new Matrix4();
  let distance = 20;
  /** @type {{ left: number, top: number, width: number, height: number }} */
  let box = { left: 0, top: 0, width: 1, height: 1 };

  const focal = () => engine.height / (2 * Math.tan((camera.fov * Math.PI) / 360));

  /** The corners as they would be seen from `far` away, in pixels from the middle, y up. */
  function outline(/** @type {Bounds} */ bounds, /** @type {number} */ far) {
    const f = focal();
    const out = { left: Infinity, right: -Infinity, bottom: Infinity, top: -Infinity };
    for (const x of [bounds.minX, bounds.maxX]) {
      for (const y of [0, bounds.maxY]) {
        for (const z of [bounds.minZ, bounds.maxZ]) {
          point.set(x, y, z).sub(target);
          const depth = Math.max(0.1, far - point.dot(DIR));
          const px = (f * point.x) / depth;
          const py = (f * point.dot(UP)) / depth;
          out.left = Math.min(out.left, px);
          out.right = Math.max(out.right, px);
          out.bottom = Math.min(out.bottom, py);
          out.top = Math.max(out.top, py);
        }
      }
    }
    return out;
  }

  return {
    /** @param {Bounds} bounds what has to be seen @param {Insets} insets what the buttons take */
    frame(bounds, insets) {
      const width = Math.max(1, engine.width - insets.left - insets.right);
      const height = Math.max(1, engine.height - insets.top - insets.bottom);
      target.set((bounds.minX + bounds.maxX) / 2, 0, (bounds.minZ + bounds.maxZ) / 2);
      let near = CLOSEST;
      let far = FARTHEST;
      for (let i = 0; i < 24; i++) {
        const middle = (near + far) / 2;
        const seen = outline(bounds, middle);
        if (seen.right - seen.left > width || seen.top - seen.bottom > height) near = middle;
        else far = middle;
      }
      distance = far;
      const seen = outline(bounds, distance);
      camera.position.copy(target).addScaledVector(DIR, distance);
      camera.lookAt(target);
      // Shift the picture so that what was fitted lies in the middle of the free space.
      const offX = engine.width / 2 + (seen.left + seen.right) / 2 - (insets.left + width / 2);
      const offY = engine.height / 2 - (seen.bottom + seen.top) / 2 - (insets.top + height / 2);
      camera.setViewOffset(engine.width, engine.height, offX, offY, engine.width, engine.height);
      camera.updateMatrixWorld();
      rests.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
      // Read here and not under the finger: it makes the browser lay the page out.
      box = canvas.getBoundingClientRect();
    },
    /** The point of the ground under a point of the screen. @returns {[number, number]} */
    toGround(/** @type {number} */ x, /** @type {number} */ y) {
      pointer.set(((x - box.left) / box.width) * 2 - 1, 1 - ((y - box.top) / box.height) * 2);
      raycaster.setFromCamera(pointer, camera);
      const { origin, direction } = raycaster.ray;
      const k = -origin.y / direction.y;
      return [origin.x + direction.x * k, origin.z + direction.z * k];
    },
    /** A length in CSS pixels, in world units at the middle of the board. */
    unitsFor: (/** @type {number} */ pixels) => (pixels * distance) / focal(),
    /** Where a point of the world is on the screen, once the camera rests. */
    screenOf(/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ z) {
      point.set(x, y, z).applyMatrix4(rests);
      return { x: box.left + ((point.x + 1) / 2) * box.width, y: box.top + ((1 - point.y) / 2) * box.height };
    },
  };
}
