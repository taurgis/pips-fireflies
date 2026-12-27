/**
 * @file The sleeping hedgehog in its nest. The animal is the hedgehog of every
 * Pip game (pips-engine `creatures/`), with its nightcap and a face that can be
 * read small and from above: shut lids asleep, large white eyes awake. The nest
 * is this game's own. When two lights are with it at once it sits up. The circle
 * it sleeps in is a mark on the ground (`render/lines/marks.js`).
 */

import { animalSteps, createAnimals } from 'pips-engine/creatures/animals.js';
import { hedgehog } from 'pips-engine/creatures/animals/hedgehog.js';
import { bedtimeFace } from 'pips-engine/creatures/extras/bedtime-face.js';
import { nightcap } from 'pips-engine/creatures/extras/nightcap.js';
import { Group, Matrix4 } from 'three';
import { blob, merge, ring, soft } from '../engine/geo.js';
import { plainMaterial } from '../engine/materials.js';
import { compose, createParts } from './shared.js';

/** `awake`: 0 asleep, 1 up with wide eyes. @typedef {{ x: number, z: number, awake?: number, size?: number }} SleeperItem */

/** Its size in the nest, and its ink line as wide as that of a figure of size 1. */
const SIZE = 1.6;
const LINE = 1;

function nest(detail) {
  return merge([
    ring({ c: [0, 0.09, 0], radius: 0.68, tube: 0.16, rot: [Math.PI / 2, 0, 0], seg: [detail.ring[0], detail.ring[1] * 2] }, soft('#b08146')),
    blob({ c: [0, 0.02, 0], r: [0.68, 0.06, 0.68], seg: detail.mid }, '#d8ab68'),
  ]);
}

const matrix = new Matrix4();

/** @param {number} max @param {{ preset?: import('../../contracts.js').QualityPreset }} [options] */
export function createHedgehogs(max, { preset = 'balanced' } = {}) {
  const nests = createParts({
    preset,
    build: (detail) => ({ nest: { geometry: nest(detail), material: plainMaterial, max } }),
  });
  const group = new Group();
  group.add(nests.group);
  let quality = preset;
  /** One for each, made when first needed: a level has one at most.
   * @type {ReturnType<typeof createAnimals>[]} */
  let herd = [];
  /** @type {SleeperItem[]} */
  const items = [];
  let count = 0;
  let last = null;

  function animal(i) {
    if (!herd[i]) {
      herd[i] = createAnimals([{ kind: hedgehog, extras: [bedtimeFace(), nightcap()], size: SIZE, line: LINE }], { preset: quality });
      group.add(herd[i].object);
      // Round its spikes the light edge of a dark floor fills the gaps; the nest sets it off already.
      for (const mesh of herd[i].object.children) if (mesh.userData.ink) mesh.userData.edge = false;
    }
    return herd[i];
  }

  function free() {
    for (const one of herd) {
      group.remove(one.object);
      one.dispose();
    }
    herd = [];
  }

  function write() {
    nests.begin();
    for (let i = 0; i < count; i++) {
      if (!items[i]) continue;
      const { x, z, awake = 0, size = 1 } = items[i];
      compose(matrix, [x, 0, z], 0, size);
      nests.add('nest', matrix);
      const one = animal(i);
      one.object.position.set(x, 0, z);
      one.object.scale.setScalar(size);
      one.set(0, { x: 0, y: 0.04, z: -0.04, turn: 0, how: awake > 0.5 ? 'wake' : 'sleep', k: 1 });
    }
    herd.forEach((one, i) => { one.object.visible = i < count && Boolean(items[i]); });
    nests.end();
  }

  return {
    /** Add this to the scene. */
    mesh: group,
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
    /** Breathing, and sitting up. @param {number} now seconds @param {{ calm?: boolean }} [motion] */
    update(now, motion) {
      const dt = last === null ? 0 : Math.max(0, now - last);
      last = now;
      for (const one of herd) one.update(dt, Boolean(motion?.calm));
    },
    /** @param {import('../../contracts.js').QualityPreset} next */
    setPreset(next) {
      const nestsChanged = nests.setPreset(next);
      if (next === quality) return;
      quality = next;
      free();
      if (nestsChanged) write();
    },
    /** The shapes of the first one, a small step at a time, and its nest. */
    steps() {
      return [
        ...animalSteps(quality, [{ kind: hedgehog, extras: [bedtimeFace(), nightcap()] }]),
        () => {
          nests.prepare();
          animal(0).object.visible = count > 0;
        },
      ];
    },
    dispose() {
      nests.dispose();
      free();
    },
  };
}
