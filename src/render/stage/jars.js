/**
 * @file The light jars: glass with a lid, and a ribbon in the colour of the
 * firefly inside. All jars of a screen are drawn together. The firefly itself is
 * one of `render/figures`. A jar is one unit wide and stands on y = 0.
 */

import {
  Color, DoubleSide, Group, InstancedBufferAttribute, InstancedMesh, LatheGeometry, Matrix4, MeshBasicMaterial, Quaternion, Vector2, Vector3,
} from 'three';
import { INK } from '../../shared/colors.js';
import { cyl, merge, ring, soft } from '../engine/geo.js';
import { actorInk, plainMaterial } from '../engine/materials.js';

/** A firefly of its own for every clever moment (core/feats.js). */
export const JAR_COLOURS = Object.freeze({
  flash: '#fff27a', own: '#ff8fd0', short: '#7ef08a', crowd: '#ff9d3c',
  together: '#c58bff', change: '#5fe8d0', first: '#4aa8ff', again: '#ff5d6c',
});
/** @param {string} key */
export const jarColour = (key) => JAR_COLOURS[key] ?? '#ffd23e';

/** The outline of the glass, from the bottom up: [distance from the middle, height]. */
const PROFILE = [[0.001, 0.09], [0.38, 0.09], [0.47, 0.18], [0.48, 0.86], [0.42, 0.99], [0.34, 1.04], [0.34, 1.12]];

function solids() {
  const wood = soft('#c8874a');
  return merge([
    cyl({ c: [0, 0.05, 0], r: 0.46, top: 0.42, len: 0.1, sides: 20 }, soft('#8a6448')),
    ring({ c: [0, 1.12, 0], radius: 0.35, tube: 0.035, rot: [Math.PI / 2, 0, 0], seg: [5, 20] }, soft('#cfeaf5')),
    cyl({ c: [0, 1.21, 0], r: 0.38, top: 0.36, len: 0.14, sides: 20 }, wood),
    cyl({ c: [0, 1.31, 0], r: 0.13, top: 0.11, len: 0.07, sides: 12 }, wood),
  ]);
}

const glass = () => new LatheGeometry(PROFILE.map(([x, y]) => new Vector2(x, y)), 24);

/** The dark edge at both sides of the glass: an inverted hull would show through it. */
const edges = () => merge([-1, 1].map((side) => cyl({ c: [side * 0.48, 0.52, 0], r: 0.018, len: 0.7, sides: 5 }, INK)));
const shine = () => merge([cyl({ c: [-0.29, 0.6, 0.37], r: 0.035, top: 0.02, len: 0.42, sides: 6 }, '#ffffff')]);
const ribbon = () => merge([ring({ c: [0, 1.0, 0], radius: 0.42, tube: 0.04, rot: [Math.PI / 2, 0, 0], seg: [5, 24] }, '#ffffff')]);

const matrix = new Matrix4();
const still = new Quaternion();
const at = new Vector3();
const size = new Vector3();
const colour = new Color();

/** @param {number} max how many jars at most */
export function createJars(max) {
  const group = new Group();
  group.name = 'jars';
  const flat = (options) => new MeshBasicMaterial({ toneMapped: false, ...options });
  const parts = [
    ['lids', solids(), plainMaterial],
    ['lids ink', null, actorInk],
    ['edges', edges(), flat({ vertexColors: true })],
    ['ribbons', ribbon(), flat({ vertexColors: true })],
    ['glass', glass(), flat({ color: '#bfe6ff', transparent: true, opacity: 0.17, depthWrite: false, side: DoubleSide })],
    ['shine', shine(), flat({ vertexColors: true, transparent: true, opacity: 0.65, depthWrite: false })],
  ];
  const meshes = parts.map(([name, geometry, material]) => {
    const mesh = new InstancedMesh(geometry ?? parts[0][1], material, max);
    mesh.name = name;
    mesh.frustumCulled = false;
    mesh.count = 0;
    mesh.visible = false;
    // The glass and its shine lie over the firefly and its glow.
    if (material.transparent) mesh.renderOrder = 3;
    group.add(mesh);
    return mesh;
  });
  const ribbons = meshes[3];
  // Before its first draw, or the material is compiled without it.
  ribbons.instanceColor = new InstancedBufferAttribute(new Float32Array(max * 3).fill(1), 3);

  function changed() {
    for (const mesh of meshes) {
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
  }

  return {
    group,
    /**
     * @param {number} i @param {{ x: number, y: number, z?: number, scale: number, color?: string }} jar
     * `scale`: how large one unit of the jar is here
     */
    set(i, { x, y, z = 0, scale, color }) {
      matrix.compose(at.set(x, y, z), still, size.setScalar(scale));
      for (const mesh of meshes) mesh.setMatrixAt(i, matrix);
      if (color) ribbons.setColorAt(i, colour.set(color));
      changed();
    },
    /** @param {number} count how many of them are shown */
    show(count) {
      for (const mesh of meshes) {
        mesh.count = Math.min(max, count);
        mesh.visible = mesh.count > 0;
      }
    },
    dispose() {
      for (const mesh of meshes) {
        mesh.dispose();
        if (mesh.material !== plainMaterial && mesh.material !== actorInk) mesh.material.dispose();
        mesh.geometry.dispose();
      }
      group.removeFromParent();
    },
  };
}
