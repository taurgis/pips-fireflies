/**
 * @file Shapes that any place can use: flat ones that lie on the ground, and a
 * few small standing ones. Everything else comes from `engine/geo.js`.
 *
 * Every shape has the attributes of geo.js (position, normal, color, tint), so
 * the kit can merge them. `glow` is how much a shape gives light of its own, 0
 * to 1: it is how a crystal or a window shines in a dark place.
 */

import { BufferAttribute, BufferGeometry, Color } from 'three';
import { blob, cyl } from '../engine/geo.js';

/** Height of the ground. It lies just under y = 0, so that lines and pools of light lie on it. */
export const GROUND = -0.02;
/** Height of flat layer `n`, 0 to 2: a higher one lies on top. Layer 3 is for contact shadows. */
export const layer = (n) => GROUND + 0.004 * (n + 1);

/** Numbers that are the same on every visit, from 0 up to 1. */
export function random(seed) {
  let a = Math.floor(seed * 1000) | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** An indexed flat mesh that faces up, from `points` [x, z] with a colour each. */
export function flatMesh(points, colours, index, y, glow = 0) {
  const position = new Float32Array(points.length * 3);
  const normal = new Float32Array(points.length * 3);
  const color = new Float32Array(points.length * 3);
  points.forEach(([x, z], i) => {
    position.set([x, y, z], i * 3);
    normal[i * 3 + 1] = 1;
    color.set([colours[i].r, colours[i].g, colours[i].b], i * 3);
  });
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(position, 3));
  geometry.setAttribute('normal', new BufferAttribute(normal, 3));
  geometry.setAttribute('color', new BufferAttribute(color, 3));
  geometry.setAttribute('tint', new BufferAttribute(new Float32Array(points.length).fill(glow), 1));
  geometry.setIndex(index);
  return geometry;
}

/**
 * A soft shadow under an obstacle, painted with the colour of the ground there:
 * rings around the line from a to b, dark inside and the ground's own at the rim.
 */
export function contactShadow(colourAt, ax, az, bx, bz, radius) {
  const rings = [[0.05, 0.55], [0.9, 0.6], [1.2, 0.82], [1.5, 1]];
  const along = Math.atan2(bz - az, bx - ax);
  const half = 8;
  const outline = [];
  for (const [x, z, from] of [[bx, bz, -Math.PI / 2], [ax, az, Math.PI / 2]]) {
    for (let i = 0; i <= half; i++) {
      const a = along + from + (i / half) * Math.PI;
      outline.push([x, z, Math.cos(a), Math.sin(a)]);
    }
  }
  const points = [];
  const colours = [];
  for (const [k, shade] of rings) {
    for (const [x, z, cos, sin] of outline) {
      const at = [x + cos * radius * k, z + sin * radius * k];
      const colour = new Color();
      colourAt(at[0], at[1], colour);
      points.push(at);
      colours.push(colour.multiplyScalar(shade));
    }
  }
  const around = outline.length;
  const index = [];
  // The inner ring, closed over the middle, then ring by ring outwards.
  for (let i = 1; i < around - 1; i++) index.push(0, i + 1, i);
  for (let r = 0; r < rings.length - 1; r++) {
    for (let i = 0; i < around; i++) {
      const a = r * around + i;
      const b = r * around + ((i + 1) % around);
      index.push(a, b, b + around, a, b + around, a + around);
    }
  }
  return flatMesh(points, colours, index, layer(3));
}

/** A flat shape with a straight edge through `points` [x, z], counter-clockwise seen from above. */
export function polygon(points, colour, y, glow = 0) {
  const shade = new Color(colour);
  const index = [];
  for (let i = 1; i < points.length - 1; i++) index.push(0, i, i + 1);
  return flatMesh(points, points.map(() => shade), index, y, glow);
}

/** A flat ellipse with radii `rx` and `rz`, turned by `turn`. */
export function disc({ x, z, rx, rz = rx, turn = 0, sides = 10, y = layer(0), glow = 0 }, colour) {
  const cos = Math.cos(turn);
  const sin = Math.sin(turn);
  const points = Array.from({ length: sides }, (_, i) => {
    const a = (i / sides) * Math.PI * 2;
    const u = Math.cos(a) * rx;
    const v = -Math.sin(a) * rz;
    return [x + u * cos + v * sin, z - u * sin + v * cos];
  });
  return polygon(points, colour, y, glow);
}

/** A flat ring of `width`, such as a ripple on water. */
export function circle({ x, z, rx, rz = rx, width, sides = 16, y = layer(1), glow = 0 }, colour) {
  const shade = new Color(colour);
  const points = [];
  const index = [];
  for (let i = 0; i < sides; i++) {
    const a = (i / sides) * Math.PI * 2;
    for (const k of [-width / 2, width / 2]) points.push([x + Math.cos(a) * (rx + k), z - Math.sin(a) * (rz + k)]);
    const next = ((i + 1) % sides) * 2;
    index.push(i * 2, i * 2 + 1, next + 1, i * 2, next + 1, next);
  }
  return flatMesh(points, points.map(() => shade), index, y, glow);
}

/** A tuft of three blades, lying flat and pointing away: grass, moss, frost. */
export function tuft({ x, z, size, y = layer(1), turn = 0 }, colour) {
  return [-0.55, 0, 0.55].map((lean, i) => {
    const a = lean + turn;
    const long = size * (i === 1 ? 1 : 0.75);
    const half = size * 0.13;
    const bx = x + (i - 1) * size * 0.22;
    return polygon([[bx - half, z], [bx + half, z], [bx + Math.sin(a) * long, z - Math.cos(a) * long]], colour, y);
  });
}

/** Shapes that make one thing on the ground, at [x, z]: around Pip they move together (around.js). */
export function grouped(x, z, shapes) {
  for (const shape of shapes) shape.userData.at = [x, z];
  return shapes;
}

/** A rounded stone of radius `r`, around its own place on the ground. */
export function stone(d, r, colour, rnd) {
  const squash = 0.55 + rnd() * 0.2;
  return blob({ c: [0, r * squash * 0.6, 0], r: [r, r * squash, r * (0.75 + rnd() * 0.25)], seg: d.mid, rot: [0, rnd() * 3, 0] }, colour);
}

/**
 * A small flower seen from above: five round petals and a heart, at (x, y, z).
 * Round on purpose: star, drop, heart and square belong to the fireflies.
 */
export function blossom(d, [x, y, z], r, petal, heart, turn = 0) {
  const around = d.rich ? 20 : 10;
  const points = [[x, z]];
  for (let i = 0; i < around; i++) {
    const a = (i / around) * Math.PI * 2;
    const far = r * (1.3 + 0.28 * Math.cos(a * 5));
    points.push([x + Math.cos(a + turn) * far, z - Math.sin(a + turn) * far]);
  }
  const shade = new Color(petal);
  const index = [];
  for (let i = 1; i <= around; i++) index.push(0, i, (i % around) + 1);
  return [
    flatMesh(points, points.map(() => shade), index, y),
    blob({ c: [x, y + r * 0.15, z], r: [r * 0.55, r * 0.45, r * 0.55], seg: d.tiny }, heart),
  ];
}

/** A thin stalk from the ground up to `height`. */
export const stalk = (d, height, colour, x = 0, z = 0) => cyl({
  c: [x, height / 2, z], r: 0.035, len: height, sides: Math.min(4, d.sides),
}, colour);
