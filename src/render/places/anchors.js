/**
 * @file Where Pip and the moon stand and what the camera keeps in view, the same
 * in every place. A stand-in; package G1 owns this file. The ground is y = 0.
 */

/** @param {number} w @param {number} h the board */
export function anchors(w, h) {
  return {
    pip: { x: -w / 2 + 0.7, y: 0, z: h / 2 + 0.9, turn: 0.4 },
    moon: { x: w / 2 - 0.7, y: 0, z: -h / 2 - 0.9 },
    bounds: { minX: -w / 2 - 0.2, maxX: w / 2 + 0.2, minZ: -h / 2 - 0.2, maxZ: h / 2 + 1.6, maxY: 1 },
  };
}
