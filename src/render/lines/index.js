/** @file Every light's line as a plain one. A stand-in; package F1 makes the lines and signs. */

import { BufferGeometry, Group, Line, LineBasicMaterial, Vector3 } from 'three';

/** @typedef {import('../../contracts.js').Path} Path */

/** @param {number} maxLights */
export function createLines(maxLights) {
  const group = new Group();
  const lines = Array.from({ length: maxLights }, () => {
    const line = new Line(new BufferGeometry(), new LineBasicMaterial());
    line.frustumCulled = false;
    line.visible = false;
    group.add(line);
    return line;
  });
  return {
    group,
    /** @param {number} i @param {Path|null} path @param {string} color */
    set(i, path, color) {
      const line = lines[i];
      line.visible = Boolean(path && path.length > 1);
      if (!line.visible) return;
      line.geometry.dispose();
      line.geometry = new BufferGeometry().setFromPoints(path.map(([x, z]) => new Vector3(x, 0.05, z)));
      line.material.color.set(color);
    },
    dispose() {
      for (const line of lines) {
        line.geometry.dispose();
        line.material.dispose();
      }
    },
  };
}

/** The shapes at lanterns and lights. Empty until package F1. */
export function createSigns() {
  const group = new Group();
  return { group, dispose() {} };
}
