/** @file The soft-toy look (toon light, matt material, thin teal ink line), from pips-engine. */

import { actorInk, installFreshShade, sceneInk } from 'pips-engine/look/materials.js';

export * from 'pips-engine/look/materials.js';

/** The shade and lines of a `fresh` engine, for a screen that may draw before one is made. */
export function installFreshLook() {
  installFreshShade();
  for (const line of [actorInk, sceneInk]) line.uniforms.uOwn.value = 1;
}
