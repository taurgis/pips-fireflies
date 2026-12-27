/**
 * @file What all figures share: the colour of a light, and instances that are
 * written anew from plain values, one mesh per shared shape.
 */

import {
  Euler, Group, InstancedBufferAttribute, InstancedMesh, Quaternion, Vector3,
} from 'three';
import { LIGHT_COLOURS } from '../../shared/colors.js';
import { DETAIL } from '../engine/geo.js';
import { actorInk, tintedMaterial } from '../engine/materials.js';

/** @typedef {import('../../contracts.js').QualityPreset} QualityPreset */
/** @typedef {import('three').Color} Color */
/** @typedef {import('three').Matrix4} Matrix4 */
/** @typedef {import('../../contracts.js').Color} LightColor */

const BY_HEX = Object.fromEntries(Object.entries(LIGHT_COLOURS).map(([name, hex]) => [hex, name]));

/** The name of a light's colour, given as a name or as its hex value. */
export const lightName = (color) => /** @type {LightColor} */ (BY_HEX[color] ?? color);
/** The hex value of a light's colour, given as a name or as a hex value. */
export const lightHex = (color) => LIGHT_COLOURS[color] ?? color;

/** What two lights make together in a lantern. */
const MIXED = {
  'blue+yellow': '#7ef08a', 'red+yellow': '#ff9d3c', 'blue+red': '#c58bff',
  'green+yellow': '#cbf26b', 'blue+green': '#5fe8d0', 'green+red': '#ffd08a',
};

/** The colour of a burning lantern. @param {string[]} needs */
export function mixOf(needs) {
  const names = [...new Set(needs.map(lightName))].sort();
  if (names.length === 1) return lightHex(names[0]);
  return MIXED[names.join('+')] ?? '#fff3b8';
}

const position = new Vector3();
const scaling = new Vector3();
const rotation = new Quaternion();
const euler = new Euler();

/**
 * A matrix from a place, a turn and a size.
 * @param {Matrix4} out
 * @param {[number, number, number]} at
 * @param {number | [number, number, number]} [turn] around the upright axis, or [tilt, turn, roll]
 * @param {number | [number, number, number]} [size]
 */
export function compose(out, [x, y, z], turn = 0, size = 1) {
  if (typeof turn === 'number') rotation.setFromEuler(euler.set(0, turn, 0, 'YXZ'));
  else rotation.setFromEuler(euler.set(turn[0], turn[1], turn[2], 'YXZ'));
  if (typeof size === 'number') scaling.setScalar(size);
  else scaling.set(size[0], size[1], size[2]);
  return out.compose(position.set(x, y, z), rotation, scaling);
}

/**
 * Instanced meshes, each with its ink line, that are filled from the start on
 * every write: `begin()`, `add(name, matrix, colour)`, `end()`. The shapes are
 * built at their first use (or by `prepare`), for one quality, and built again
 * when `setPreset` asks for another.
 *
 * @param {Object} options
 * @param {QualityPreset} options.preset
 * @param {(detail: typeof DETAIL.balanced) => Record<string, { geometry: import('three').BufferGeometry,
 *   material: import('three').Material, max: number, shadow?: boolean, ink?: boolean, edge?: boolean }>} options.build
 *   `material` is shared and never disposed here, unless it is marked `userData.own`. `edge: false`:
 *   no light edge round it on a dark floor
 */
export function createParts({ preset, build }) {
  const group = new Group();
  let quality = preset;
  /** @type {Record<string, any>} */
  let pools = {};
  let made = false;

  function make() {
    if (made) return;
    made = true;
    for (const [name, spec] of Object.entries(build(DETAIL[quality]))) {
      const { geometry, material, max, shadow = false, ink = false, edge = true } = spec;
      const tint = material === tintedMaterial ? new InstancedBufferAttribute(new Float32Array(max * 3), 3) : null;
      if (tint) geometry.setAttribute('instanceTint', tint);
      const mesh = new InstancedMesh(geometry, material, max);
      mesh.name = name;
      mesh.castShadow = shadow;
      mesh.frustumCulled = false;
      // A material with a colour per instance needs the colours before its first draw.
      const coloured = Boolean(material.userData.instanced);
      if (coloured) mesh.instanceColor = new InstancedBufferAttribute(new Float32Array(max * 3), 3);
      mesh.count = 0;
      mesh.visible = false;
      group.add(mesh);
      let hull = null;
      if (ink) {
        hull = new InstancedMesh(geometry, actorInk, max);
        hull.instanceMatrix = mesh.instanceMatrix;
        hull.name = `${name} ink`;
        hull.userData.ink = true;
        if (!edge) hull.userData.edge = false;
        hull.frustumCulled = false;
        hull.count = 0;
        hull.visible = false;
        group.add(hull);
      }
      pools[name] = { mesh, hull, tint, coloured };
    }
  }

  function free() {
    for (const { mesh, hull } of Object.values(pools)) {
      mesh.geometry.dispose();
      if (mesh.material.userData.own) mesh.material.dispose();
      mesh.dispose();
      hull?.dispose();
    }
    pools = {};
    made = false;
    group.clear();
  }

  return {
    group,
    /** Build the shapes now, before their first use. */
    prepare: make,
    begin() {
      for (const { mesh } of Object.values(pools)) mesh.count = 0;
    },
    /** @param {string} name @param {Matrix4} matrix @param {Color} [colour] */
    add(name, matrix, colour) {
      make();
      const { mesh, tint, coloured } = pools[name];
      const i = mesh.count++;
      mesh.setMatrixAt(i, matrix);
      if (colour && tint) colour.toArray(tint.array, i * 3);
      if (colour && coloured) mesh.setColorAt(i, colour);
    },
    end() {
      for (const { mesh, hull, tint, coloured } of Object.values(pools)) {
        mesh.visible = mesh.count > 0;
        mesh.instanceMatrix.needsUpdate = true;
        if (tint) tint.needsUpdate = true;
        if (coloured) mesh.instanceColor.needsUpdate = true;
        if (hull) {
          hull.count = mesh.count;
          hull.visible = mesh.visible;
        }
      }
    },
    get preset() { return quality; },
    /** @param {QualityPreset} next @returns {boolean} whether they have to be written again */
    setPreset(next) {
      if (next === quality) return false;
      free();
      quality = next;
      return true;
    },
    dispose: free,
  };
}
