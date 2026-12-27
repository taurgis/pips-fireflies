/**
 * @file The bed of a sleepyhead: a leaf on the ground, with little z's over it
 * while somebody sleeps in it. The leaf turns pale and bright when it calls. The
 * firefly itself, its shut eyes and its light that is out, is `firefly.js`.
 */

import { Color, ExtrudeGeometry, Matrix4, Shape, Vector2 } from 'three';
import { CLAY, merge, paint, slab, soft, tube } from '../engine/geo.js';
import { tintedMaterial } from '../engine/materials.js';
import { lightMaterial } from './glass.js';
import { compose, createParts } from './shared.js';

/**
 * `blink`: 0 to 1, the leaf calls. `asleep`: somebody lies in it. `snore`: 0 or
 * 1, it snores aloud: more and larger z's. `time`: seconds, for the z's; keep it
 * the same and they stand still.
 * @typedef {{ x: number, z: number, blink?: number, asleep?: boolean, snore?: number, time?: number }} BedItem
 */

/** The leaf lies diagonally, so that it shows on both sides of the firefly. */
const TURN = 0.85;
const LEAF = new Color('#74c063');
const CALL = new Color('#fff3a8');
const RIB = '#3f8a4c';
/** How far a z leans back to face the camera, which looks down at 58 degrees. */
const TILT = -1.01;
/** A z: width, height and stroke. */
const Z = Object.freeze({ w: 0.26, h: 0.28, stroke: 0.075, deep: 0.04 });

/** Half the length and half the width of the leaf, and how thick it is. */
const LONG = 1.02;
const WIDE = 0.68;
const THICK = 0.03;
/** Half the width at `t`, 0 at the tip, 1 where the stem is: pointed at both ends. */
const half = (t) => WIDE * Math.sin(Math.PI * t) ** 0.85 * (1.12 - 0.24 * t);

/** The outline, cut out of a board and laid flat on the ground, its tip at -z. */
function blade(steps) {
  const edge = (side) => Array.from({ length: steps - 1 }, (_, k) => {
    const t = (k + 1) / steps;
    return new Vector2(side * half(t), LONG - 2 * LONG * t);
  });
  const outline = [new Vector2(0, LONG), ...edge(1), new Vector2(0, -LONG), ...edge(-1).reverse()];
  const geometry = new ExtrudeGeometry(new Shape(outline), { depth: THICK, bevelEnabled: false });
  geometry.deleteAttribute('uv');
  geometry.rotateX(-Math.PI / 2);
  return paint(geometry, CLAY, 1);
}

/** The blade with its veins and a curled stem. All of it stays under 0.07. */
function leaf(detail) {
  const rib = soft(RIB);
  const line = (path, radius) => tube({
    path, steps: detail.tube[0], sides: detail.tube[1] - 1, radius: () => radius,
    color: (t, theta, out) => out.copy(rib.light),
  });
  const y = THICK + 0.008;
  const veins = [-0.42, -0.02, 0.38].flatMap((z) => [1, -1].map((side) => line(
    [[0, y, z + 0.1], [side * 0.2, y, z - 0.05], [side * half((LONG - z) / (2 * LONG)) * 0.72, y, z - 0.24]], 0.016,
  )));
  return merge([
    blade(detail.level ? 14 : 8),
    line([[0, y, -0.86], [0.02, y + 0.004, 0], [0, y, 0.95]], 0.028),
    line([[0, 0.02, 0.96], [0.04, 0.03, 1.14], [0.2, 0.03, 1.22]], 0.04),
    ...veins,
  ]);
}

/** A letter z standing on its foot, facing +z. */
function letter() {
  const { w, h, stroke, deep } = Z;
  const run = w - stroke;
  const rise = h - stroke;
  return merge([
    slab({ c: [0, h - stroke / 2, 0], size: [w, stroke, deep] }, '#ffffff'),
    slab({ c: [0, stroke / 2, 0], size: [w, stroke, deep] }, '#ffffff'),
    slab({ c: [0, h / 2, 0], size: [Math.hypot(run, rise), stroke, deep], rot: [0, 0, Math.atan2(rise, run)] }, '#ffffff'),
  ]);
}

const matrix = new Matrix4();
const colour = new Color();
const WHITE = new Color('#ffffff');

/** @param {number} max @param {{ preset?: import('../../contracts.js').QualityPreset }} [options] */
export function createBeds(max, { preset = 'balanced' } = {}) {
  const parts = createParts({
    preset,
    build: (detail) => ({
      leaf: { geometry: leaf(detail), material: tintedMaterial, max, ink: true },
      zzz: { geometry: letter(), material: lightMaterial(), max: max * 3, ink: true, edge: false },
    }),
  });

  /** The z's go up from the head, one after the other, and grow on the way. */
  function snooze({ x, z, snore = 0, time = 0 }) {
    const count = snore > 0 ? 3 : 2;
    for (let k = 0; k < count; k++) {
      const up = ((k + 0.5) / count + time * (snore > 0 ? 0.45 : 0.18)) % 1;
      // Small as it appears and as it goes.
      const size = (0.65 + 0.55 * up) * (1 + snore * 0.25) * Math.min(1, up * 4 + 0.4, (1 - up) * 5);
      compose(matrix, [x + 0.35 + 0.8 * up, 0.55 + 0.8 * up, z - 0.1 - 0.75 * up], [TILT, 0, 0], size);
      parts.add('zzz', matrix, WHITE);
    }
  }

  return {
    /** Add this to the scene. */
    mesh: parts.group,
    /** All beds of the board, anew. @param {BedItem[]} items */
    set(items) {
      parts.begin();
      for (const item of items.slice(0, max)) {
        const call = Math.min(1, item.blink ?? 0);
        compose(matrix, [item.x, 0, item.z], TURN, 1 + call * 0.14);
        parts.add('leaf', matrix, colour.copy(LEAF).lerp(CALL, call));
        if (item.asleep) snooze(item);
      }
      parts.end();
    },
    prepare: parts.prepare,
    dispose: parts.dispose,
  };
}
