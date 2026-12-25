/**
 * @file The board's size, where Pip and the moon stand, and what the camera
 * keeps in view. The same in every place, so that no place frames differently.
 * The ground is y = 0; x runs to the right, z towards the camera. Below the board there is room for
 * Pip and for his pounce towards the child (fox/poses.js), on a tablet on its side too.
 */

/** Every level and device has this board (docs/design.md section 3). */
export const BOARD = Object.freeze({ w: 8, h: 10.4 });

/** Room that standing things leave around Pip and the moon. */
export const PIP_ROOM = 0.9;
export const MOON_ROOM = 0.8;

/** @param {number} w @param {number} h the board */
export function anchors(w = BOARD.w, h = BOARD.h) {
  return {
    pip: { x: -w / 2 + 0.7, y: 0, z: h / 2 + 1.25, turn: 0.1 },
    moon: { x: w / 2 - 0.7, y: 0, z: -h / 2 - 0.9 },
    bounds: { minX: -w / 2 - 0.2, maxX: w / 2 + 0.2, minZ: -h / 2 - 0.2, maxZ: h / 2 + 1.85, maxY: 1 },
  };
}
