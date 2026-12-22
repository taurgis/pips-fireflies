/**
 * @file Materials for what gives light itself: no shading and no film curve, so a
 * light has exactly the colour that the screens and the lines give it.
 */

import { MeshBasicMaterial } from 'three';

/** Takes the colour of each instance. Disposed with the set that uses it. */
export function lightMaterial() {
  const material = new MeshBasicMaterial({ vertexColors: true, toneMapped: false });
  material.userData = { own: true, instanced: true };
  return material;
}
