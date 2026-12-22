/**
 * @file The lines of all lights in two meshes: the strips, each with a dark edge
 * around the light's colour, and one white dot for every step of flying. A pale
 * line is dashed and has no dots. One strip more is for the white piece that a
 * late light still had to fly.
 *
 * The buffers are made once for the longest lines and only filled. Each line
 * lies a little higher than the one before it, so that where two cross, one is
 * wholly on top and nothing flickers.
 */

import {
  BufferAttribute, BufferGeometry, CircleGeometry, Color, DynamicDrawUsage, Group, InstancedMesh, Mesh,
  MeshBasicMaterial,
} from 'three';
import { MAX_POINTS, STEP } from '../../core/path.js';
import { INK } from '../../shared/colors.js';
import { lightHex } from '../figures/shared.js';

/** @typedef {import('../../contracts.js').Path} Path */
/** @typedef {{ s: number, color: string }} Hue  from `s` units along the line on */

const EDGE_WIDTH = 0.36;
const CORE_WIDTH = 0.23;
const DOT = 0.062;
const BASE = 0.03;
const LAYER = 0.005;
/** Segments of a rounded end. */
const ROUND = 6;
const DASH = Object.freeze({ on: 0.3, off: 0.22 });
const DOTS_EACH = Math.ceil((MAX_POINTS * STEP) / 1) + 2;

const ink = new Color(INK);
const white = new Color('#ffffff');

/** @param {number} maxLights */
export function createLines(maxLights) {
  const slots = maxLights + 1;
  // Two strips a line, two vertices a point, and two rounded ends for every dash.
  const vertices = slots * (MAX_POINTS * 4 + 4 * (ROUND + 2) + 600);
  const position = new BufferAttribute(new Float32Array(vertices * 3), 3);
  const color = new BufferAttribute(new Float32Array(vertices * 3), 3);
  const index = new BufferAttribute(new Uint16Array(vertices * 3), 1);
  for (const attribute of [position, color, index]) attribute.setUsage(DynamicDrawUsage);
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', position);
  geometry.setAttribute('color', color);
  geometry.setIndex(index);
  geometry.setDrawRange(0, 0);
  const strips = new Mesh(geometry, new MeshBasicMaterial({ vertexColors: true, toneMapped: false }));
  strips.name = 'lines';

  const dots = new InstancedMesh(
    new CircleGeometry(DOT, 10).rotateX(-Math.PI / 2), new MeshBasicMaterial({ toneMapped: false }),
    maxLights * DOTS_EACH,
  );
  dots.name = 'line dots';
  dots.count = 0;
  for (const mesh of [strips, dots]) mesh.frustumCulled = false;
  const group = new Group();
  group.add(strips, dots);

  /** @type {({ path: Path, hues: Hue[], pale: boolean } | null)[]} */
  const held = Array(maxLights).fill(null);
  /** @type {Path|null} */
  let rest = null;
  let nv = 0;
  let ni = 0;

  function vertex(x, y, z, tint) {
    position.array[nv * 3] = x;
    position.array[nv * 3 + 1] = y;
    position.array[nv * 3 + 2] = z;
    color.array[nv * 3] = tint.r;
    color.array[nv * 3 + 1] = tint.g;
    color.array[nv * 3 + 2] = tint.b;
    return nv++;
  }

  function triangle(a, b, c) {
    index.array[ni++] = a;
    index.array[ni++] = b;
    index.array[ni++] = c;
  }

  /** Half a disc at an end, `(dx, dz)` pointing out of the line. */
  function cap(x, y, z, dx, dz, half, tint) {
    const middle = vertex(x, y, z, tint);
    const start = Math.atan2(dz, dx) - Math.PI / 2;
    let before = -1;
    for (let i = 0; i <= ROUND; i++) {
      const angle = start + (i / ROUND) * Math.PI;
      const next = vertex(x + Math.cos(angle) * half, y, z + Math.sin(angle) * half, tint);
      if (before >= 0) triangle(middle, next, before);
      before = next;
    }
  }

  /** The stretch of `path` from point `from` to point `to`, `half` wide on each side. */
  function strip(path, from, to, y, half, tintAt) {
    if (to <= from) return;
    let dx = 0;
    let dz = 1;
    let first = null;
    for (let i = from; i <= to; i++) {
      const a = path[Math.max(from, i - 1)];
      const b = path[Math.min(to, i + 1)];
      const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (length > 1e-6) {
        dx = (b[0] - a[0]) / length;
        dz = (b[1] - a[1]) / length;
      }
      const tint = tintAt(i);
      const left = vertex(path[i][0] + dz * half, y, path[i][1] - dx * half, tint);
      vertex(path[i][0] - dz * half, y, path[i][1] + dx * half, tint);
      if (i > from) {
        triangle(left - 2, left - 1, left);
        triangle(left - 1, left + 1, left);
      } else {
        first = [dx, dz];
      }
    }
    cap(path[from][0], y, path[from][1], -first[0], -first[1], half, tintAt(from));
    cap(path[to][0], y, path[to][1], dx, dz, half, tintAt(to));
  }

  /** Where each point is along the line. */
  const along = new Float32Array(MAX_POINTS);
  function measure(path, last) {
    along[0] = 0;
    for (let i = 1; i <= last; i++) {
      along[i] = along[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]);
    }
  }

  const tints = new Map();
  function tintOf(name, pale) {
    const key = pale ? `pale ${name}` : name;
    let tint = tints.get(key);
    if (!tint) {
      tint = new Color(lightHex(name));
      if (pale) tint.lerp(white, 0.2);
      tints.set(key, tint);
    }
    return tint;
  }
  const paleInk = ink.clone().lerp(white, 0.12);

  function line(slot, { path, hues, pale }) {
    const last = Math.min(path.length, MAX_POINTS) - 1;
    measure(path, last);
    const y = BASE + slot * LAYER;
    const hueAt = (i) => {
      let name = hues[0].color;
      for (const hue of hues) if (hue.s <= along[i] + 1e-6) name = hue.color;
      return tintOf(name, pale);
    };
    if (!pale) {
      strip(path, 0, last, y, EDGE_WIDTH / 2, () => ink);
      strip(path, 0, last, y + 0.001, CORE_WIDTH / 2, hueAt);
      return;
    }
    const period = DASH.on + DASH.off;
    for (let from = 0; from < last;) {
      let to = from;
      const begin = along[from];
      while (to < last && along[to + 1] - begin <= DASH.on + 0.01) to++;
      if (to === from) to++;
      strip(path, from, to, y, CORE_WIDTH / 2, () => paleInk);
      strip(path, from, to, y + 0.001, CORE_WIDTH / 3.2, hueAt);
      let next = to + 1;
      while (next < last && along[next] - begin < period) next++;
      from = next;
    }
  }

  function steps(slot, { path }) {
    const last = Math.min(path.length, MAX_POINTS) - 1;
    measure(path, last);
    const y = BASE + slot * LAYER + 0.0025;
    const matrices = dots.instanceMatrix.array;
    let s = 1;
    for (let i = 1; i <= last && s < DOTS_EACH; i++) {
      while (s <= along[i] && s < DOTS_EACH) {
        const k = (s - along[i - 1]) / (along[i] - along[i - 1] || 1);
        const n = dots.count++ * 16;
        matrices.fill(0, n, n + 16);
        matrices[n] = matrices[n + 5] = matrices[n + 10] = matrices[n + 15] = 1;
        matrices[n + 12] = path[i - 1][0] + (path[i][0] - path[i - 1][0]) * k;
        matrices[n + 13] = y;
        matrices[n + 14] = path[i - 1][1] + (path[i][1] - path[i - 1][1]) * k;
        s++;
      }
    }
  }

  function write() {
    nv = 0;
    ni = 0;
    dots.count = 0;
    held.forEach((item, slot) => {
      if (!item) return;
      line(slot, item);
      if (!item.pale) steps(slot, item);
    });
    if (rest) {
      const last = Math.min(rest.length, MAX_POINTS) - 1;
      const y = BASE + maxLights * LAYER;
      strip(rest, 0, last, y, CORE_WIDTH * 0.55, () => ink);
      strip(rest, 0, last, y + 0.001, CORE_WIDTH * 0.34, () => white);
    }
    for (const [attribute, used] of [[position, nv * 3], [color, nv * 3], [index, ni]]) {
      attribute.clearUpdateRanges();
      attribute.addUpdateRange(0, used);
      attribute.needsUpdate = true;
    }
    geometry.setDrawRange(0, ni);
    strips.visible = ni > 0;
    dots.visible = dots.count > 0;
    dots.instanceMatrix.needsUpdate = true;
  }
  write();

  return {
    group,
    /**
     * The line of light `i`; null takes it away. The points are read now, so set
     * it again when the path has grown.
     * @param {number} i @param {Path|null} path
     * @param {string|Hue[]} hues one colour, or the colours along the way (`tracks[i].hues` of a flight)
     * @param {{ pale?: boolean }} [options]
     */
    set(i, path, hues, { pale = false } = {}) {
      held[i] = path && path.length > 1
        ? { path, hues: typeof hues === 'string' ? [{ s: 0, color: hues }] : hues, pale }
        : null;
      write();
    },
    /** The piece a late light still had to fly, in white; null takes it away. @param {Path|null} path */
    rest(path) {
      rest = path && path.length > 1 ? path : null;
      write();
    },
    dispose() {
      geometry.dispose();
      strips.material.dispose();
      dots.geometry.dispose();
      dots.material.dispose();
      dots.dispose();
    },
  };
}
