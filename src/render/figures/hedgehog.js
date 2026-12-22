/**
 * @file The sleeping hedgehog: in its nest, with a nightcap. When two lights are
 * with it at once it sits up with wide eyes. The circle it sleeps in is a mark
 * on the ground (`render/lines/marks.js`).
 */

import { ConeGeometry, Matrix4, Vector3 } from 'three';
import { INK } from '../../shared/colors.js';
import { blob, merge, paint, ring, soft, tube } from '../engine/geo.js';
import { plainMaterial } from '../engine/materials.js';
import { compose, createParts } from './shared.js';

/** `awake`: 0 asleep, 1 up with wide eyes. @typedef {{ x: number, z: number, awake?: number, size?: number }} SleeperItem */

const FUR = '#8a6650';
const FACE = '#f4d4ad';
const CAP = '#ff7fa0';

/** Spikes per row, from the top of the back down. */
const ROWS = { 0: [4, 6, 8], 1: [6, 8, 10], 2: [7, 9, 11, 13] };

function spikes(detail) {
  const rows = ROWS[detail.level];
  const list = [];
  const up = new Vector3(0, 1, 0);
  rows.forEach((count, row) => {
    const rise = 1.35 - row * (1.0 / (rows.length - 1));
    for (let i = 0; i < count; i++) {
      // Around the back and the sides; the face in front stays free.
      const around = Math.PI * (0.9 + (1.2 * i) / (count - 1));
      const way = new Vector3(Math.cos(around) * Math.cos(rise), Math.sin(rise), Math.sin(around) * Math.cos(rise));
      const point = new ConeGeometry(detail.level ? 0.082 : 0.11, 0.28, detail.level ? 5 : 4, 1, true);
      point.deleteAttribute('uv');
      point.translate(0, 0.14, 0);
      const turn = new Matrix4().makeRotationAxis(
        new Vector3().crossVectors(up, way).normalize(), up.angleTo(way),
      );
      point.applyMatrix4(turn);
      point.translate(way.x * 0.46, 0.3 + way.y * 0.34, way.z * 0.48 - 0.06);
      list.push(paint(point, { dark: '#6f5040', light: '#e8cfae' }));
    }
  });
  return list;
}

function body(detail) {
  const small = detail.small;
  return merge([
    blob({ c: [0, 0.36, -0.06], r: [0.5, 0.39, 0.48], seg: detail.big }, soft(FUR)),
    blob({ c: [0, 0.31, 0.34], r: [0.34, 0.27, 0.27], seg: detail.big }, soft(FACE)),
    blob({ c: [0, 0.37, 0.61], r: [0.085, 0.072, 0.07], seg: small }, INK),
    ...[1, -1].flatMap((s) => [
      blob({ c: [0.22 * s, 0.27, 0.53], r: [0.06, 0.04, 0.04], seg: detail.tiny }, '#ff9f9f'),
      blob({ c: [0.31 * s, 0.52, 0.26], r: [0.09, 0.09, 0.05], seg: detail.tiny }, soft(FUR)),
    ]),
    blob({ c: [0.08, 0.72, 0.17], r: [0.27, 0.13, 0.22], seg: detail.mid }, soft(CAP)),
    blob({ c: [0.27, 0.82, 0.08], r: [0.17, 0.15, 0.14], seg: small }, soft(CAP)),
    blob({ c: [0.46, 0.82, 0.04], r: [0.09, 0.09, 0.09], seg: detail.tiny }, '#fffdf6'),
    ...spikes(detail),
  ]);
}

function nest(detail) {
  return merge([
    ring({ c: [0, 0.09, 0], radius: 0.68, tube: 0.16, rot: [Math.PI / 2, 0, 0], seg: [detail.ring[0], detail.ring[1] * 2] }, soft('#b08146')),
    blob({ c: [0, 0.02, 0], r: [0.68, 0.06, 0.68], seg: detail.mid }, '#d8ab68'),
  ]);
}

function eyesShut(detail) {
  return merge([1, -1].map((s) => tube({
    path: [[0.07 * s, 0.47, 0.575], [0.14 * s, 0.425, 0.6], [0.22 * s, 0.47, 0.54]],
    steps: detail.tube[0] - 2, sides: detail.tube[1] - 2, radius: () => 0.022,
    color: (t, theta, out) => out.set(INK),
  })));
}

function eyesWide(detail) {
  return merge([1, -1].flatMap((s) => [
    blob({ c: [0.14 * s, 0.48, 0.52], r: [0.115, 0.115, 0.08], seg: detail.small }, '#ffffff'),
    blob({ c: [0.14 * s, 0.49, 0.592], r: [0.055, 0.058, 0.03], seg: detail.small }, INK),
  ]));
}

const matrix = new Matrix4();

/** @param {number} max @param {{ preset?: import('../../contracts.js').QualityPreset }} [options] */
export function createHedgehogs(max, { preset = 'balanced' } = {}) {
  const parts = createParts({
    preset,
    build: (detail) => ({
      nest: { geometry: nest(detail), material: plainMaterial, max },
      body: { geometry: body(detail), material: plainMaterial, max, shadow: true, ink: true },
      'eyes-shut': { geometry: eyesShut(detail), material: plainMaterial, max },
      'eyes-wide': { geometry: eyesWide(detail), material: plainMaterial, max },
    }),
  });
  /** @type {SleeperItem[]} */
  const items = [];
  let count = 0;
  let time = 0;
  let calm = false;

  function addOne(item, i) {
    const { x, z, awake = 0, size = 1 } = item;
    compose(matrix, [x, 0, z], 0, size);
    parts.add('nest', matrix);
    // Asleep it breathes; awake it sits up and grows a little.
    const breath = calm || awake > 0 ? 0 : Math.sin(time * 1.8 + i * 2) * 0.025;
    const wide = size * (1 + awake * 0.08);
    compose(matrix, [x, awake * 0.14 * size, z], [-awake * 0.2, 0, 0], [wide, size * (1 + breath + awake * 0.14), wide]);
    parts.add('body', matrix);
    parts.add(awake > 0.5 ? 'eyes-wide' : 'eyes-shut', matrix);
  }

  function write() {
    parts.begin();
    for (let i = 0; i < count; i++) if (items[i]) addOne(items[i], i);
    parts.end();
  }

  return {
    /** Add this to the scene. */
    mesh: parts.group,
    /** @param {number} i @param {SleeperItem} item */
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
    /** Breathing. @param {number} now seconds @param {{ calm?: boolean }} [motion] */
    update(now, motion) {
      time = now;
      calm = Boolean(motion?.calm);
      write();
    },
    /** @param {import('../../contracts.js').QualityPreset} next */
    setPreset(next) {
      if (parts.setPreset(next)) write();
    },
    prepare: parts.prepare,
    dispose: parts.dispose,
  };
}
