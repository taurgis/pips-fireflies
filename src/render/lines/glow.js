/**
 * @file Painted light: soft discs, all in one mesh. On a dark place the light is
 * added to what lies under it; on snow and sand added light cannot be seen, so
 * there it is painted over the ground (`setGround`).
 */

import { AdditiveBlending, NormalBlending } from 'three';
import { createQuads } from './quads.js';

/** Under this `glow` of a place, light is painted. */
const PAINTED = 0.7;

export function createGlow() {
  const quads = createQuads({ capacity: 24, name: 'glow', order: 1, material: { blending: AdditiveBlending } });
  let strength = 1;

  return {
    group: quads.mesh,
    begin: quads.begin,
    end: quads.end,
    /** @param {number} glow of the place, 0 to 1 */
    setGround(glow) {
      const painted = glow < PAINTED;
      strength = painted ? 0.85 : glow;
      quads.material.blending = painted ? NormalBlending : AdditiveBlending;
    },
    /** Light lying on the ground. */
    pool({ x, z, radius, color, alpha = 1 }) {
      quads.add('soft', { x, y: 0.022, z, w: radius * 2, color, alpha: alpha * strength });
    },
    /** Light around something, turned to the camera. `y` at least half the radius. */
    halo({ x, y, z, radius, color, alpha = 1 }) {
      quads.add('soft', { x, y, z, w: radius * 2, color, alpha: alpha * strength, face: true });
    },
    dispose: quads.dispose,
  };
}
