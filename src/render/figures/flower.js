/**
 * @file The colour flowers: seven petals in the colour they paint a light, flat
 * enough for a firefly to fly over. The shape of that colour is a sign in the
 * middle (`render/lines/signs.js`).
 */

import { Color, Matrix4 } from 'three';
import { blob, CLAY, merge, soft } from '../engine/geo.js';
import { tintedMaterial } from '../engine/materials.js';
import { compose, createParts, lightHex } from './shared.js';

/**
 * `pop`: 0 to 1, a small jump as a light is painted. `size`: 1 is its own.
 * @typedef {{ x: number, z: number, color?: string, pop?: number, size?: number }} FlowerItem
 */

const PETALS = 7;

function bloom(detail) {
  const petals = Array.from({ length: PETALS }, (_, i) => {
    const angle = (i / PETALS) * Math.PI * 2;
    return blob({
      c: [Math.cos(angle) * 0.42, 0.09, Math.sin(angle) * 0.42], r: [0.27, 0.075, 0.2], seg: detail.mid, rot: [0, -angle, 0],
    }, CLAY, 1);
  });
  const leaves = [1, -1].map((s) => blob({
    c: [0.56 * s, 0.03, 0.42], r: [0.3, 0.04, 0.16], seg: detail.small, rot: [0, -0.65 * s, 0],
  }, soft('#4fae6a')));
  return merge([...petals, ...leaves, blob({ c: [0, 0.12, 0], r: [0.3, 0.09, 0.3], seg: detail.mid }, soft('#fff0b0'))]);
}

const matrix = new Matrix4();
const colour = new Color();

/** @param {number} max @param {{ preset?: import('../../contracts.js').QualityPreset }} [options] */
export function createFlowers(max, { preset = 'balanced' } = {}) {
  const parts = createParts({
    preset,
    build: (detail) => ({ bloom: { geometry: bloom(detail), material: tintedMaterial, max, ink: true } }),
  });
  /** @type {FlowerItem[]} */
  const items = [];
  let count = 0;

  function write() {
    parts.begin();
    for (let i = 0; i < count; i++) {
      const item = items[i];
      if (!item) continue;
      const size = (item.size ?? 1) * (1 + (item.pop ?? 0) * 0.22);
      compose(matrix, [item.x, 0, item.z], 0, size);
      parts.add('bloom', matrix, colour.set(lightHex(item.color ?? 'red')));
    }
    parts.end();
  }

  return {
    /** Add this to the scene. */
    mesh: parts.group,
    /** @param {number} i @param {FlowerItem} item */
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
    /** A flower does not move by itself. */
    update() {},
    /** @param {import('../../contracts.js').QualityPreset} next */
    setPreset(next) {
      if (parts.setPreset(next)) write();
    },
    prepare: parts.prepare,
    dispose: parts.dispose,
  };
}
