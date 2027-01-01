/**
 * @file Painted light: soft discs, all in one mesh. On a dark place the light is
 * mostly added to what lies under it, and covers a part of it, so that yellow
 * stays yellow on green grass; on snow and sand added light cannot be seen, so
 * there it is painted over the ground (`setGround`).
 */

import { createQuads } from './quads.js';

/** Under this `glow` of a place, light is painted. */
const PAINTED = 0.7;
/** How much of the ground the light covers where it is added: 0 only adds, 1 paints over. */
const COVER = 0.45;

export function createGlow() {
  // Premultiplied: the colour is added in full, and `cover` says how much of the ground goes.
  const quads = createQuads({ capacity: 24, name: 'glow', order: 1, material: { premultipliedAlpha: true } });
  const cover = { value: COVER };
  quads.material.onBeforeCompile = (shader) => {
    shader.uniforms.uCover = cover;
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uCover;')
      .replace('#include <premultiplied_alpha_fragment>', '#include <premultiplied_alpha_fragment>\ngl_FragColor.a *= uCover;');
  };
  quads.material.customProgramCacheKey = () => 'glow';
  let strength = 1;

  return {
    group: quads.mesh,
    /** How much of the ground the light covers: 1 is painted, less is partly added. */
    get cover() { return cover.value; },
    begin: quads.begin,
    end: quads.end,
    /** @param {number} glow of the place, 0 to 1 */
    setGround(glow) {
      const painted = glow < PAINTED;
      strength = painted ? 0.85 : glow;
      cover.value = painted ? 1 : COVER;
    },
    /** Light lying on the ground, which is at `y` 0 on a board. */
    pool({ x, y = 0.022, z, radius, color, alpha = 1 }) {
      quads.add('soft', { x, y, z, w: radius * 2, color, alpha: alpha * strength });
    },
    /** Light around something, turned to the camera. `y` at least half the radius. */
    halo({ x, y, z, radius, color, alpha = 1 }) {
      quads.add('soft', { x, y, z, w: radius * 2, color, alpha: alpha * strength, face: true });
    },
    dispose: quads.dispose,
  };
}
