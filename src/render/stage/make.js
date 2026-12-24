/**
 * @file The steps that make what stands on the stage, for stageScene.js: the
 * mound Pip sits on where there is no place around him, and the fireflies, jars
 * and glow of one screen. A step draws nothing by itself; a mesh that is new is
 * drawn once, far off the screen, so that its shader is made in a step of its own.
 */

import { CircleGeometry, Mesh, MeshBasicMaterial } from 'three';
import { createFireflies } from '../figures/firefly.js';
import { atlasSteps } from '../lines/atlas.js';
import { createGlow } from '../lines/index.js';
import { createJars } from './jars.js';

/** Far to the left of every screen: drawn and not seen. */
export const AWAY = -1e5;
export const MOUNDS = Object.freeze({
  garden: '#2f7a55', pond: '#2b7d85', forest: '#6b4a8c', beach: '#d8b67c',
  snow: '#dfeaf7', roofs: '#a35240', cave: '#3a4a82', clouds: '#f1b3c2',
});

export function createMound() {
  const disc = new CircleGeometry(1, 48).rotateX(-Math.PI / 2);
  const mound = new Mesh(disc, new MeshBasicMaterial({ toneMapped: false }));
  // A darker edge under it, a little lower: closer and the two would flicker.
  const edge = new Mesh(disc, new MeshBasicMaterial({ toneMapped: false }));
  edge.scale.set(1.08, 1, 1.12);
  edge.position.y = -0.6;
  mound.add(edge);
  return mound;
}

/** @param {Mesh} mound */
export function disposeMound(mound) {
  mound.geometry.dispose();
  /** @type {any} */ (mound.material).dispose();
  /** @type {any} */ (mound.children[0]).material.dispose();
  mound.removeFromParent();
}

/**
 * The steps that make the fireflies, jars and glow of one screen, in the order they run.
 *
 * @param {any} parts where they are kept
 * @param {number} count
 * @param {(node: import('three').Object3D) => void} add puts one on the stage
 * @param {(...steps: (() => void)[]) => void} next puts steps first in the queue
 * @returns {(() => void)[]}
 */
export function figureSteps(parts, count, add, next) {
  // The meshes of a set are drawn for the first time one by one: each step then makes
  // one shader and no more. They are hidden at once, before the set is ever drawn.
  const compileOneByOne = (group) => {
    const meshes = [...group.children];
    for (const mesh of meshes) mesh.visible = false;
    next(...meshes.map((mesh) => () => { mesh.visible = /** @type {any} */ (mesh).count !== 0; }));
  };

  // The soft picture of the light, one drawing a step, and then the light itself.
  const cells = atlasSteps();
  const glowStep = () => {
    const { value, done } = cells.next();
    if (!done) {
      /** @type {() => void} */ (value)();
      next(glowStep);
      return;
    }
    parts.glow = createGlow();
    parts.glow.begin();
    parts.glow.halo({ x: AWAY, y: 0, z: 0, radius: 1, color: '#ffffff' });
    parts.glow.end();
    add(parts.glow.group);
  };

  return [
    () => {
      parts.flies = createFireflies(count, { preset: 'high' });
      parts.flies.prepare();
      for (let i = 0; i < count; i++) parts.flies.set(i, { x: AWAY, z: 0, size: 1 });
      add(parts.flies.mesh);
      compileOneByOne(parts.flies.mesh);
    },
    () => {
      parts.jars = createJars(count);
      for (let i = 0; i < count; i++) parts.jars.set(i, { x: AWAY, y: 0, scale: 1 });
      parts.jars.show(count);
      add(parts.jars.group);
      compileOneByOne(parts.jars.group);
    },
    glowStep,
  ];
}
