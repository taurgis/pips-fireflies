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
import { createFireflies, tailOf } from './firefly.js';
import { createFlowers } from './flower.js';
import { createHedgehogs } from './hedgehog.js';
import { createLanterns, LANTERN_HEIGHT } from './lantern.js';
import { lightHex, mixOf } from './shared.js';

/** @typedef {import('./firefly.js').FlyItem & { ask?: number }} CastFly  `ask`: 0..1, a ring under it */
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

export const MOST = Object.freeze({ flies: 4, lamps: 4, sleepers: 2, flowers: 2 });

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

  function figure(set, items = []) {
    set.show(items.length);
    items.forEach((item, i) => set.set(i, item));
  }

  function flat() {
    const { flies = [], lamps = [], sleepers = [], flowers: blooms = [], circle, hand } = state;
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
      signs.lamp(lamp);
    }
    for (const sleeper of sleepers) {
      marks.shade(sleeper.x, sleeper.z, 0.85);
      marks.nest({ x: sleeper.x, z: sleeper.z, radius: NEST, awake: sleeper.awake });
    }
    for (const bloom of blooms) {
      marks.shade(bloom.x, bloom.z, 0.6);
      signs.flower({ x: bloom.x, z: bloom.z, color: bloom.color ?? 'red' });
    }
    for (const fly of flies) {
      const color = fly.color ?? 'yellow';
      const tail = tailOf(fly);
      const light = fly.light ?? 1;
      marks.shade(fly.x, fly.z, 0.32);
      if (light > 0) {
        glow.pool({ x: tail.x, z: tail.z, radius: 0.85, color: lightHex(color), alpha: 0.5 * light });
        glow.halo({ ...tail, radius: 0.55, color: lightHex(color), alpha: 0.45 * light });
      }
      if (fly.ask) marks.circle({ x: fly.x, z: fly.z, radius: 0.66 + 0.1 * fly.ask, color, alpha: 0.5 + 0.5 * fly.ask });
      signs.light(tail, color);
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
      figure(fireflies, next.flies);
      figure(lanterns, next.lamps);
      figure(hedgehogs, next.sleepers);
      figure(flowers, next.flowers);
      flat();
    },
    /** @param {number} now seconds @param {{ calm?: boolean }} [motion] */
    update(now, motion) {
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
