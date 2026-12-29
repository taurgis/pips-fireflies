/**
 * @file What lives and moves round the board: animals, leaves, buds, reeds,
 * light on water (pips-engine's `world/life/`) and this game's weather
 * (`weather.js`). At most two animals in a level, and they take turns from
 * level to level. All of it stays off the board, rests in calm motion and hides
 * in "Extra clear".
 */

import { Color, Group } from 'three';
import { birds } from 'pips-engine/world/life/birds.js';
import { buds } from 'pips-engine/world/life/buds.js';
import { butterflies } from 'pips-engine/world/life/butterflies.js';
import { dragonflies } from 'pips-engine/world/life/dragonflies.js';
import { fish } from 'pips-engine/world/life/fish.js';
import { glints } from 'pips-engine/world/life/glints.js';
import { leaves } from 'pips-engine/world/life/leaves.js';
import { owl } from 'pips-engine/world/life/owls.js';
import { reeds } from 'pips-engine/world/life/reeds.js';
import { snail } from 'pips-engine/world/life/snails.js';
import { driftingClouds, northernLights, snowfall } from './weather.js';

/** @typedef {import('../../../contracts.js').Level} Level */

/** The camera looks down this steeply (scene/fit.js). */
const DOWN = Math.atan2(0.85, 0.53);
const [C, S] = [Math.cos(DOWN), Math.sin(DOWN)];
/** Drawings that face the camera hang this far above the ground, clear of the scenery. */
const HANG = 4;
/** How near a finger must come to a bud, in CSS pixels. */
const REACH = 40;
const tint = new Color();

/** A spot on the ground, `lift` above it, as a drawing that faces the camera has it. */
const at = (x, z, lift = 0) => /** @type {[number, number]} */ ([x, (lift - HANG) * C - z * S]);
/** The same for a drawing that lies flat on the ground. */
const flat = (x, z) => /** @type {[number, number]} */ ([x, -z]);

/** Buds that know where they stand, for a finger. */
const budsAt = (spots) => Object.assign(buds({ spots, size: 2 }), { spots });

function garden(n) {
  // A flight goes straight from spot to spot: all the spots of one animal are on one side of the board.
  const animals = [
    () => [
      butterflies({ spots: [at(-5.6, -3.4, 0.6), at(-6.6, -0.6, 0.5), at(-5.1, 2.4, 0.4), at(-5.9, 0.9, 0.5)], kinds: [0], size: 1.3, seed: n }),
      butterflies({ spots: [at(5.6, -2.6, 0.6), at(6.6, -0.4, 0.5), at(5.3, -4.8, 0.6), at(6.2, 1.2, 0.5)], kinds: [2], size: 1.3, seed: n + 1 }),
    ],
    () => birds({
      perches: [{ at: at(-5.3, -1.9, 0.05), kind: 'robin', facing: 1 }, { at: at(5.4, -3.4, 0.05), kind: 'dunnock', facing: -1 }],
      size: 1.8,
    }),
    () => snail({ at: at(-5.6, 3.4, 0.05), size: 1.7, seed: n }),
  ];
  const [a, b] = [[0, 2], [0, 1], [1, 2]][n % 3];
  return { facing: [animals[a](), animals[b](), budsAt([at(-5.0, 1.1, 0.3), at(5.2, -1.3, 0.3)])].flat() };
}

function pond(n) {
  const bank = reeds({ clumps: [[...at(-6.3, -1.2), 0.9], [...at(6.6, -3.2), 0.8]] });
  bank.object.material.color.set('#b4d4c4');
  // The dragonfly darts straight from spot to spot: it keeps to one side of the board.
  const side = n % 2 ? -1 : 1;
  return {
    facing: [
      bank,
      dragonflies({
        spots: [[5.5, -2.8, 0.7], [5.9, 1.6, 0.6], [5.6, -0.6, 0.8], [6.6, -1.8, 0.6]].map(([x, z, lift]) => at(side * x, z, lift)),
        kinds: [n % 2], size: 1.1, seed: n,
      }),
    ],
    flat: [
      glints({
        spots: [flat(-6.6, -3.6), flat(-5.4, 0.3), flat(5.2, -1.2), flat(6.4, 1.0), flat(-2.6, -6.3), flat(1.9, -7.0), flat(-7.2, 3.0), flat(-5.2, 4.6), flat(2.2, 7.9)],
        long: 0.8, seed: n,
      }),
      n % 2
        ? fish({ from: flat(-9.5, 3.4), to: flat(-4.6, -5.6), count: 6, size: 1.4, colour: '#7fc0cc', opacity: 0.75, seed: n })
        : fish({ from: flat(9.5, -6.8), to: flat(-7, -6.2), count: 6, size: 1.4, colour: '#7fc0cc', opacity: 0.75, seed: n }),
    ],
  };
}

function forest(n) {
  return {
    facing: [
      owl({ at: at(n % 2 ? 5.4 : -5.4, 0.4, 0.2), size: 1.9, seed: n }),
      leaves({ from: at(-7.6, -4.6, 2.4), to: at(-5.8, -4.6, 2.4), drop: 2, count: 5, size: 1.4, seed: n }),
      leaves({ from: at(5.8, -0.8, 2.4), to: at(7.6, -0.8, 2.4), drop: 2, count: 4, size: 1.4, seed: n + 1 }),
    ],
  };
}

const roofs = (n) => ({ facing: [owl({ at: at(n % 2 ? 5.6 : -5.6, 0.2, 0.9), size: 1.8, seed: n })] });

/** Small clouds that pass over the cloud floor, on either side of the board and above it. */
function clouds(n) {
  const way = (x0, z0, x1, z1, size) => ({ from: at(x0, z0, 1.2), to: at(x1, z1, 1.2), size });
  return {
    facing: [driftingClouds({
      ways: [
        way(-6, -7, -6.4, 7, 1.15), way(6.4, -6, 6, 7, 1), way(-7.8, -6, -7.4, 8, 0.8),
        way(8, -7, 7.6, 7, 1.2), way(-9, -6.4, 9, -6.6, 0.7),
      ],
      speed: 0.4, seed: n,
    })],
  };
}

function snow(n) {
  const column = (x0, x1, count) => ({ x: /** @type {[number, number]} */ ([x0, x1]), y: /** @type {[number, number]} */ ([at(0, 7)[1], at(0, -8)[1]]), n: count });
  return {
    facing: [snowfall({ boxes: [column(-9, -4.6, 34), column(4.6, 9, 34), { x: [-4.6, 4.6], y: [at(0, -5.7)[1], at(0, -8.5)[1]], n: 14 }], seed: n })],
    flat: [northernLights({
      bands: [
        { y: -(-6.7), wide: 0.9, colour: '#1ad996' }, { y: -(-8.2), wide: 1.3, colour: '#8a5ce8' },
        { y: -(8.4), wide: 1.3, colour: '#c968d8' }, { y: -(-7.4), wide: 0.7, colour: '#2aaee6' },
      ],
      from: -10, to: 10,
    })],
  };
}

/** Per place: what there is, and the light it stands in. */
const PLACES = {
  garden: { make: garden, tint: '#c9d4ee' },
  pond: { make: pond, tint: '#cfe0f0' },
  forest: { make: forest, tint: '#cbbdee' },
  roofs: { make: roofs, tint: '#d8c4e4' },
  clouds: { make: clouds, tint: '#ffffff' },
  snow: { make: snow, tint: '#ffffff' },
};

/** @param {{ add(object: any): void }} scene */
export function createLife(scene) {
  const root = new Group();
  root.name = 'life';
  scene.add(root);
  /** @type {any[]} */
  let things = [];
  let time = 0;
  let calm = false;
  let shown = '';

  function clear() {
    for (const thing of things) {
      thing.object.removeFromParent();
      thing.dispose();
    }
    things = [];
    root.clear();
  }

  function paint() {
    for (const thing of things) thing.update(time, calm);
  }

  return {
    /** What lives round the board of this level: nothing in a place that has nothing. */
    show(/** @type {Level} */ level) {
      const key = `${level.place} ${level.id}`;
      if (key === shown) return;
      shown = key;
      clear();
      const place = PLACES[level.place];
      if (!place) return;
      const made = place.make(level.id ?? 0);
      for (const [list, turn, y] of /** @type {const} */ ([[made.facing ?? [], -DOWN, HANG], [made.flat ?? [], -Math.PI / 2, 0.04]])) {
        const holder = new Group();
        holder.position.y = y;
        holder.rotation.x = turn;
        for (const thing of list) {
          thing.object.material.color.multiply(tint.set(place.tint));
          holder.add(thing.object);
        }
        root.add(holder);
        things.push(...list);
      }
      paint();
    },
    /** A finger on a bud opens it.
     * @param {(x: number, y: number, z: number) => { x: number, y: number }} screenOf */
    poke(x, y, screenOf) {
      if (!root.visible) return false;
      for (const thing of things) {
        if (!thing.tap) continue;
        root.updateMatrixWorld(true);
        for (const [i, [sx, sy]] of thing.spots.entries()) {
          const spot = thing.object.parent.localToWorld(thing.object.position.clone().set(sx, sy, 0));
          const seen = screenOf(spot.x, spot.y, spot.z);
          if (Math.hypot(seen.x - x, seen.y - y) < REACH) {
            thing.tap(i, time);
            return true;
          }
        }
      }
      return false;
    },
    setCalm(/** @type {boolean} */ next) {
      calm = next;
      paint();
    },
    setExtraClear(/** @type {boolean} */ on) { root.visible = !on; },
    update(/** @type {number} */ dt) {
      if (!things.length || !root.visible) return;
      time += dt;
      paint();
    },
    dispose() {
      clear();
      root.removeFromParent();
    },
  };
}
