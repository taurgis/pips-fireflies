/**
 * @file Everything that stands or glows on a board, from one plain description:
 * the figures with their signs, shades, circles and light, each in its place
 * around the figure it belongs to. No rules and no time of its own; the lines
 * are apart (`render/lines`, `createLines`).
 *
 * `set(state)` draws a state, `update(seconds)` draws it again with wings and
 * breathing moved on.
 */

import { Group } from 'three';
import { NEST } from '../../core/flight.js';
import { createGlow, createMarks, createSigns } from '../lines/index.js';
import { atlasSteps } from '../lines/atlas.js';
import { createFireflies, tailOf } from './firefly.js';
import { createFlowers } from './flower.js';
import { createHedgehogs } from './hedgehog.js';
import { createLanterns, LANTERN_HEIGHT } from './lantern.js';
import { lightHex, mixOf } from './shared.js';

/** @typedef {import('./firefly.js').FlyItem & { ask?: number }} CastFly  `ask`: 0..1, a ring under it; up to 3 for one that calls loudly */
/**
 * @typedef {{
 *   flies?: CastFly[],
 *   lamps?: (import('./lantern.js').LampItem & { needs: string[] })[],
 *   sleepers?: import('./hedgehog.js').SleeperItem[],
 *   flowers?: import('./flower.js').FlowerItem[],
 *   circle?: { x: number, z: number } | null,
 *   hand?: { x: number, z: number, press?: number } | null
 * }} CastState
 */

const MOST = Object.freeze({ flies: 4, lamps: 4, sleepers: 2, flowers: 2 });

/** A firefly on the board is larger than its model: a child has to see who is who. */
const FLY_SIZE = 1.22;

/** The light of a firefly: a pool on the ground and a halo round its tail. */
const POOL = Object.freeze({ radius: 1.35, alpha: 0.5 });
const HALO = Object.freeze({ radius: 0.68, alpha: 0.42 });

/** A light this far from a lantern begins to rise, and this close it is on top of it. */
const RISE = Object.freeze({ from: 1.05, to: 0.3, height: 1.26, apart: 0.4 });

const smooth = (edge0, edge1, x) => {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
};

/**
 * A lantern is taller than a firefly flies, and would hide it. So a light rises
 * over a lantern it comes to, and lights that are there together move apart.
 * @param {CastFly[]} flies @param {{ x: number, z: number }[]} lamps @returns {CastFly[]}
 */
function perch(flies, lamps) {
  const near = flies.map((fly) => {
    let best = { lamp: -1, up: 0 };
    lamps.forEach((lamp, i) => {
      const up = smooth(RISE.from, RISE.to, Math.hypot(fly.x - lamp.x, fly.z - lamp.z));
      if (up > best.up) best = { lamp: i, up };
    });
    return best;
  });
  return flies.map((fly, i) => {
    const { lamp, up } = near[i];
    if (lamp < 0) return fly;
    // Where it stands among the lights at the same lantern, -0.5 to 0.5 per neighbour.
    let place = 0;
    near.forEach((other, j) => {
      if (j !== i && other.lamp === lamp) place += (i > j ? 0.5 : -0.5) * other.up;
    });
    return { ...fly, x: fly.x + place * RISE.apart * 2 * up, height: (fly.height ?? 0) + RISE.height * up };
  });
}

/**
 * What a cast needs before its first picture, one small step at a time, for
 * `Board.prepare`: the pictures of the signs, then each kind of figure of
 * `cast`, which is made by the first step that asks for it.
 * @yields {() => void}
 * @param {() => ReturnType<typeof createCast>} cast
 */
export function* castSteps(cast) {
  yield* atlasSteps();
  for (const kind of ['fireflies', 'lanterns']) yield () => cast()[kind].prepare();
  yield* cast().hedgehogs.steps();
  yield () => cast().flowers.prepare();
}

/** @param {{ preset?: import('../../contracts.js').QualityPreset }} [options] */
export function createCast({ preset = 'balanced' } = {}) {
  const fireflies = createFireflies(MOST.flies, { preset });
  const lanterns = createLanterns(MOST.lamps, { preset });
  const hedgehogs = createHedgehogs(MOST.sleepers, { preset });
  const flowers = createFlowers(MOST.flowers, { preset });
  const marks = createMarks();
  const glow = createGlow();
  const signs = createSigns();
  const figures = [fireflies, lanterns, hedgehogs, flowers];

  const group = new Group();
  group.name = 'cast';
  group.add(...figures.map((set) => set.mesh), marks.group, glow.group, signs.group);

  /** @type {CastState} */
  let state = {};
  /** @type {CastFly[]} */
  let flying = [];
  let now = 0;
  let still = false;

  function figure(set, items = []) {
    set.show(items.length);
    items.forEach((item, i) => set.set(i, item));
  }

  function flat() {
    const { lamps = [], sleepers = [], flowers: blooms = [], circle, hand } = state;
    marks.begin();
    glow.begin();
    signs.begin();
    for (const lamp of lamps) {
      const lit = lamp.lit ?? 0;
      marks.shade(lamp.x, lamp.z, 0.5);
      if (lit > 0) {
        const color = mixOf(lamp.needs);
        glow.pool({ x: lamp.x, z: lamp.z, radius: 1.9, color, alpha: 0.75 * lit });
        glow.halo({ x: lamp.x, y: LANTERN_HEIGHT, z: lamp.z, radius: 1.05, color, alpha: 0.65 * lit });
      }
      // A board over a light that passes lets it show through.
      const under = flying.some((fly) => Math.abs(fly.x - lamp.x) < 0.8 && Math.abs(fly.z - lamp.z - 0.85) < 0.5);
      signs.lamp({ ...lamp, alpha: under ? 0.45 : 1 });
    }
    for (const sleeper of sleepers) {
      marks.shade(sleeper.x, sleeper.z, 0.85);
      marks.nest({ x: sleeper.x, z: sleeper.z, radius: NEST, awake: sleeper.awake });
    }
    for (const bloom of blooms) {
      marks.shade(bloom.x, bloom.z, 0.6);
      signs.flower({ x: bloom.x, z: bloom.z, color: bloom.color ?? 'red' });
    }
    for (const fly of flying) {
      const color = fly.color ?? 'yellow';
      const tail = tailOf(fly);
      const light = fly.light ?? 1;
      marks.shade(fly.x, fly.z, 0.32);
      if (light > 0) {
        glow.pool({ x: tail.x, z: tail.z, radius: POOL.radius, color: lightHex(color), alpha: POOL.alpha * light });
        glow.halo({ ...tail, radius: HALO.radius, color: lightHex(color), alpha: HALO.alpha * light });
      }
      // Quieter than the firefly in it. Only one that calls loudly (above 1) gets the heavy ring.
      if (fly.ask) {
        const loud = fly.ask > 1;
        const alpha = loud ? 1 : 0.45 + 0.45 * fly.ask;
        marks.circle({ x: fly.x, z: fly.z, radius: 0.74 + 0.1 * fly.ask, color, alpha, quiet: !loud });
      }
      signs.light(tail, color);
      if (fly.giggle) signs.giggle(fly, now, still);
    }
    if (circle) marks.circle({ x: circle.x, z: circle.z });
    if (hand) signs.hand(hand);
    marks.end();
    glow.end();
    signs.end();
  }

  return {
    group,
    fireflies,
    lanterns,
    hedgehogs,
    flowers,
    /** @param {CastState} next */
    set(next) {
      state = next;
      flying = perch(next.flies ?? [], next.lamps ?? [])
        .map((fly) => fly && { ...fly, size: (fly.size ?? 1) * FLY_SIZE });
      figure(fireflies, flying);
      figure(lanterns, next.lamps);
      figure(hedgehogs, next.sleepers);
      figure(flowers, next.flowers);
      flat();
    },
    /** @param {number} seconds @param {{ calm?: boolean }} [motion] */
    update(seconds, motion) {
      now = seconds;
      still = Boolean(motion?.calm);
      for (const set of figures) set.update(now, motion);
    },
    /** How strongly light shows on the ground of the place (`Place.glow`). @param {number} value */
    setGround(value) {
      glow.setGround(value);
      flat();
    },
    /** @param {import('../../contracts.js').QualityPreset} next */
    setPreset(next) {
      for (const set of figures) set.setPreset(next);
    },
    dispose() {
      for (const part of [...figures, marks, glow, signs]) part.dispose();
    },
  };
}
