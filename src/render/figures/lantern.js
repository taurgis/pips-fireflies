/**
 * @file The lanterns: a stump with a glass ball of two halves, one for each
 * light it wants. Seen from the camera, `needs[0]` is the left half. A half is
 * dusky while wanted and bright once that light has been there; a burning
 * lantern has one mixed colour. A ring in the colour of the first light shrinks
 * around it while its glow runs out.
 *
 * The glass is cut in as many wedges as `needs` has entries, so a third pane is
 * a matter of data and of one more shape below. Each pane wears the shape of its
 * light (`glass.js`), hollow while wanted and full once that light has been
 * there, as on the little board under the lantern (`render/lines/signs.js`,
 * which also draws the tick).
 */

import { BufferAttribute, CircleGeometry, Color, Matrix4, RingGeometry, SphereGeometry, Vector3 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { cyl, merge, ring, soft } from '../engine/geo.js';
import { plainMaterial } from '../engine/materials.js';
import { CELLS, SHAPE_OF } from '../lines/atlas.js';
import { glassMaterial, lightMaterial } from './glass.js';
import { compose, createParts, lightHex, lightName, mixOf } from './shared.js';
import { addDie, dieParts } from './turn.js';

/**
 * `needs`: the colours it wants, left to right. `had[k]`: 0 to 1, how much of
 * light k is in it now. `lit`: 0 to 1, burning. `ring`: what is left of the
 * glow of the first light. `blink[k]`: 0 to 1, a missing half calls. `pop`:
 * 0 to 1, a small jump. `size`: 1 is its own, for coming in. `color` without
 * `needs` paints the whole glass. `dots`: 1 to 4, its turn to light, as a die
 * face on the front (`turn.js`). `call`: 0 to 1, those dots call.
 * @typedef {{ x: number, z: number, needs?: string[], had?: number[], lit?: number,
 *             ring?: { color: string, left: number } | null, blink?: number[], pop?: number, size?: number,
 *             color?: string, dots?: number, call?: number }} LampItem
 */

/** The middle of the glass over the ground. */
export const LANTERN_HEIGHT = 0.74;
const GLASS = 0.46;
/** Space between two panes, as an angle. */
const GAP = 0.16;
/**
 * Three panes around an upright axis would hide one behind the other two. So their axis points at
 * the camera, which looks down at 58 degrees: three equal parts, upper left, below, upper right.
 */
const LEAN = Object.freeze({ axis: Math.atan2(0.53, 0.848), first: -Math.PI / 6 });
const DUSK = new Color('#3d5a9a');
/** How much of its own light a pane shows while it waits for it. */
const WAITING = 0.42;
/**
 * Where the shape of a light stands on a pane, in radii of the glass: two halves, three panes.
 * The halves' shapes stand a little high and well out, beside the die face of a numbered one.
 */
const MARK = Object.freeze({ halves: { from: 0.57, size: 0.45, lift: 0.08 }, thirds: { from: 0.58, size: 0.36, lift: 0 } });
const WHITE = new Color('#ffffff');
/** The ring around a lantern: its radius when the glow has just begun, and when it ends. */
const RING = Object.freeze({ full: 1.15, empty: 0.6, width: 0.13, y: 0.07 });

const brass = () => soft('#e3ad3f');

function stand(detail) {
  return merge([
    cyl({ c: [0, 0.13, 0], r: 0.42, top: 0.35, len: 0.26, sides: detail.sides }, soft('#8a6448')),
    cyl({ c: [0, 0.265, 0], r: 0.3, len: 0.02, sides: detail.sides }, '#d9ad7c'),
    cyl({ c: [0, 0.31, 0], r: 0.22, top: 0.3, len: 0.1, sides: detail.sides }, brass()),
    cyl({ c: [0, 1.19, 0], r: 0.21, top: 0.09, len: 0.12, sides: detail.sides }, brass()),
    ring({ c: [0, 1.34, 0], radius: 0.085, tube: 0.026, seg: detail.level ? detail.ring : [3, 7] }, brass()),
  ]);
}

/** Glass is brighter on top, without any light on it. Its shine is in `glass.js`. */
function shine(geometry) {
  const at = geometry.attributes.position;
  const colors = new Float32Array(at.count * 3);
  for (let i = 0; i < at.count; i++) {
    const y = at.getY(i) / GLASS;
    const value = 0.72 + 0.28 * Math.min(1, Math.max(0, (y + 0.7) / 1.4));
    colors.set([value, value, value], i * 3);
  }
  geometry.setAttribute('color', new BufferAttribute(colors, 3));
  geometry.setAttribute('tint', new BufferAttribute(new Float32Array(at.count), 1));
  return geometry;
}

/** One closed wedge of the glass ball, around the direction -x. */
function pane(detail, count) {
  const arc = (Math.PI * 2) / count - GAP;
  // Rounder than the other figures: a glass ball with corners does not look like glass.
  const across = Math.max(3, Math.round((detail.big[0] * (detail.level ? 1.5 : 1)) / count));
  const down = detail.big[1] + detail.level * 2;
  const round = new SphereGeometry(GLASS, across, down, -arc / 2, arc);
  const list = [round, ...sides(arc, down)];
  return merge([shine(mergeGeometries(list.map((g) => {
    const flat = g.toNonIndexed();
    flat.deleteAttribute('uv');
    g.dispose();
    return flat;
  })))]);
}

/** The two flat sides of a wedge, from the axis to the round side, facing out. */
function sides(arc, down) {
  return [-arc / 2, arc / 2].map((phi, side) => {
    const half = new CircleGeometry(GLASS, down, -Math.PI / 2, Math.PI);
    // The disc lies in x-y towards +x; the sphere's `phi` is at (-cos phi, sin phi) in x-z.
    half.rotateY(phi + Math.PI);
    if (side === 1) {
      const index = half.index.array;
      for (let i = 0; i < index.length; i += 3) [index[i + 1], index[i + 2]] = [index[i + 2], index[i + 1]];
      const normal = half.attributes.normal;
      for (let i = 0; i < normal.count; i++) normal.setXYZ(i, -normal.getX(i), -normal.getY(i), -normal.getZ(i));
    }
    return half;
  });
}

const flatRing = (detail) => {
  const geometry = new RingGeometry(1 - RING.width, 1, detail.sides * 3).rotateX(-Math.PI / 2);
  geometry.deleteAttribute('uv');
  const count = geometry.attributes.position.count;
  geometry.setAttribute('color', new BufferAttribute(new Float32Array(count * 3).fill(1), 3));
  return geometry;
};

const matrix = new Matrix4();
const spin = new Matrix4();
const scaling = new Vector3();
const colour = new Color();
const other = new Color();

/** @param {number} max @param {{ preset?: import('../../contracts.js').QualityPreset }} [options] */
export function createLanterns(max, { preset = 'balanced' } = {}) {
  const parts = createParts({
    preset,
    build: (detail) => ({
      stand: { geometry: stand(detail), material: plainMaterial, max, shadow: true, ink: true },
      halves: {
        geometry: pane(detail, 2), material: glassMaterial({ radius: GLASS, ...MARK.halves }),
        max: max * 2, ink: true, extra: { aMark: 4 },
      },
      thirds: {
        geometry: pane(detail, 3), material: glassMaterial({ radius: GLASS, ...MARK.thirds }),
        max: max * 3, ink: true, extra: { aMark: 4 },
      },
      rings: { geometry: flatRing(detail), material: lightMaterial(), max },
      ...dieParts(detail, max),
    }),
  });
  /** @type {LampItem[]} */
  const items = [];
  let count = 0;

  function glass(item, k) {
    const { had, lit = 0, blink } = item;
    const needs = item.needs;
    if (!needs) return colour.set(item.color ?? '#4d5a86');
    const own = lightHex(needs[k]);
    colour.copy(DUSK).lerp(other.set(own), WAITING);
    colour.lerp(other.set(own), Math.min(1, had?.[k] ?? 0));
    colour.lerp(WHITE, Math.min(1, blink?.[k] ?? 0));
    if (lit > 0) colour.lerp(other.set(mixOf(needs)).lerp(WHITE, 0.3), Math.min(1, lit));
    return colour;
  }

  /** The shape a pane wears: hollow and in the light's colour while wanted, white and full after. */
  function mark(item, k) {
    const { needs, had, lit = 0 } = item;
    if (!needs) return [0, 0, 0, -1];
    const shape = SHAPE_OF[lightName(needs[k])] ?? 'star';
    const full = lit > 0.5 || (had?.[k] ?? 0) > 0.05;
    other.set(full ? '#ffffff' : lightHex(needs[k]));
    if (!full) other.lerp(WHITE, 0.35);
    return [other.r, other.g, other.b, CELLS[full ? shape : `${shape}-hollow`]];
  }

  function addLamp(item) {
    const { x, z, pop = 0 } = item;
    const size = (item.size ?? 1) * (1 + pop * 0.2);
    compose(matrix, [x, 0, z], 0, size);
    parts.add('stand', matrix);
    const panes = item.needs?.length === 3 ? 3 : 2;
    for (let k = 0; k < panes; k++) {
      const turn = (k * Math.PI * 2) / panes;
      if (panes === 3) {
        matrix.makeRotationX(LEAN.axis).multiply(spin.makeRotationY(LEAN.first + turn));
        matrix.scale(scaling.setScalar(size)).setPosition(x, LANTERN_HEIGHT * size, z);
      } else compose(matrix, [x, LANTERN_HEIGHT * size, z], turn, size);
      parts.add(panes === 3 ? 'thirds' : 'halves', matrix, glass(item, k), { aMark: mark(item, k) });
    }
    if (item.dots) addDie(parts, { x, z, size, dots: item.dots, call: item.call });
    const glow = item.ring;
    if (!glow || glow.left <= 0) return;
    const radius = RING.empty + (RING.full - RING.empty) * Math.min(1, glow.left);
    compose(matrix, [x, RING.y, z], 0, [radius, 1, radius]);
    parts.add('rings', matrix, colour.set(lightHex(glow.color)));
  }

  function write() {
    parts.begin();
    for (let i = 0; i < count; i++) if (items[i]) addLamp(items[i]);
    parts.end();
  }

  return {
    /** Add this to the scene. */
    mesh: parts.group,
    /** @param {number} i @param {LampItem} item */
    set(i, item) {
      items[i] = item;
      if (i >= count) count = i + 1;
      write();
    },
    /** @param {number} next how many of them are shown */
    show(next) {
      count = Math.min(max, next);
      items.length = count;
      write();
    },
    /** A lantern does not move by itself. */
    update() {},
    /** @param {import('../../contracts.js').QualityPreset} next */
    setPreset(next) {
      if (parts.setPreset(next)) write();
    },
    prepare: parts.prepare,
    dispose: parts.dispose,
  };
}
