/**
 * @file The fireflies: a face with big eyes at the front, the light at the back,
 * and two thin wings. The model looks towards +z, down the screen, when `turn`
 * is 0. All fireflies of a board are drawn together. The shape of a light's
 * colour is a sign on its tail (`render/lines/signs.js`, placed with `tailOf`).
 */

import { Color, Matrix4, MeshBasicMaterial } from 'three';
import { INK } from '../../shared/colors.js';
import { blob, CLAY, merge, ring, soft, tube } from '../engine/geo.js';
import { plainMaterial, tintedMaterial } from '../engine/materials.js';
import { lightMaterial } from './glass.js';
import { compose, createParts, lightHex } from './shared.js';

/**
 * `color`: a colour name or its hex value. `turn`: where it looks. `light`: 0 is
 * out (asleep, or its light ran out), 1 shines. `asleep`: eyes shut, wings down.
 * `pulse`: 0..1, it swells to be noticed. `height`: above its usual height.
 * `giggle`: 0..1, it shakes with laughter, eyes squeezed shut. `woolly`: it wears a collar, for one that is ticklish.
 * `size`: 1 is its own, for coming in and leaving.
 * @typedef {{ x: number, z: number, color?: string, turn?: number, light?: number,
 *             giggle?: number, woolly?: boolean, asleep?: boolean, pulse?: number, height?: number, size?: number }} FlyItem
 */

/** Height of the middle of the body over the ground. */
export const FLY_HEIGHT = 0.3;
/** The middle of the light, behind the middle of the firefly. */
const TAIL = Object.freeze({ back: 0.34, up: 0.02 });
/** Pale, so that a firefly stands out from the night around it, and a little in its light's colour. */
const BODY = '#efe6ff';
const HEAD = '#fff4e6';
/** How much of the light's colour the body and the head take. */
const GLOWS = Object.freeze({ body: 0.7, head: 0.3 });
const WOOL = '#fff1f6';
const TUFTS = 9;
const OUT = new Color('#57546f');

/** Where the light of a firefly is, for its sign and its glow. @param {FlyItem} item */
export function tailOf({ x, z, turn = 0, height = 0, size = 1 }) {
  const back = TAIL.back * size;
  return { x: x - Math.sin(turn) * back, y: FLY_HEIGHT + height + TAIL.up, z: z - Math.cos(turn) * back };
}

const both = (part) => [part(1), part(-1)].flat();

function body(detail) {
  const stalk = soft(BODY);
  return merge([
    blob({ c: [0, 0, 0.02], r: [0.2, 0.18, 0.2], seg: detail.big }, soft(BODY), GLOWS.body),
    blob({ c: [0, 0.07, 0.27], r: [0.24, 0.21, 0.2], seg: detail.big }, soft(HEAD), GLOWS.head),
    ...both((s) => {
      const parts = [
        tube({
          path: [[0.08 * s, 0.24, 0.3], [0.15 * s, 0.4, 0.36], [0.25 * s, 0.42, 0.48]],
          steps: detail.tube[0] - 2, sides: detail.tube[1] - 2, radius: () => 0.024,
          color: (t, theta, out) => out.copy(stalk.light),
        }),
        // The tips take the colour of the light.
        blob({ c: [0.26 * s, 0.42, 0.5], r: [0.065, 0.065, 0.065], seg: detail.tiny }, CLAY, 1),
      ];
      if (detail.level > 0) parts.push(blob({ c: [0.165 * s, 0.05, 0.44], r: [0.05, 0.032, 0.022], seg: detail.tiny }, soft('#ff9fb6')));
      return parts;
    }),
  ]);
}

function eyesOpen(detail) {
  return merge(both((s) => {
    const parts = [
      blob({ c: [0.105 * s, 0.205, 0.39], r: [0.095, 0.1, 0.07], seg: detail.small }, '#ffffff'),
      blob({ c: [0.105 * s, 0.245, 0.44], r: [0.052, 0.058, 0.038], seg: detail.small }, INK),
    ];
    if (detail.level > 0) parts.push(blob({ c: [0.125 * s, 0.283, 0.458], r: [0.018, 0.018, 0.012], seg: detail.tiny }, '#ffffff'));
    return parts;
  }));
}

function eyesShut(detail) {
  return merge(both((s) => [
    blob({ c: [0.105 * s, 0.205, 0.39], r: [0.095, 0.085, 0.065], seg: detail.small }, soft(HEAD), GLOWS.head),
    ring({ c: [0.105 * s, 0.262, 0.438], radius: 0.055, tube: 0.018, rot: [-0.75, 0, Math.PI], seg: [3, detail.ring[1] - 2], arc: Math.PI }, INK),
  ]));
}

/** Laughing: the eyes two bows, open below. */
function eyesLaugh(detail) {
  return merge(both((s) => [
    blob({ c: [0.105 * s, 0.205, 0.39], r: [0.095, 0.085, 0.065], seg: detail.small }, soft(HEAD), GLOWS.head),
    ring({ c: [0.105 * s, 0.215, 0.452], radius: 0.06, tube: 0.021, rot: [-0.75, 0, 0], seg: [3, detail.ring[1] - 2], arc: Math.PI }, INK),
  ]));
}

/** A woolly collar between body and head: soft tufts all around. */
function collar(detail) {
  const wool = soft(WOOL);
  return merge(Array.from({ length: TUFTS }, (_, n) => {
    const a = (n / TUFTS) * Math.PI * 2;
    return blob({ c: [Math.cos(a) * 0.225, 0.045 + Math.sin(a) * 0.2, 0.12 + 0.02 * (n % 2)], r: [0.085, 0.085, 0.085], seg: detail.small }, wool);
  }));
}

/** The light: a little darker below, with a pale spot on top. */
function tail(detail) {
  return merge([
    blob({ c: [0, 0, 0], r: [0.27, 0.24, 0.32], seg: detail.big }, {
      dark: '#c9c9c9', light: '#ffffff',
    }),
  ]);
}

/** One wing, root at the origin, reaching to the side. */
function wing(detail) {
  return merge([blob({ c: [0.27, 0, 0], r: [0.27, 0.018, 0.15], seg: detail.mid }, '#e4f6ff')]);
}

const matrix = new Matrix4();
const local = new Matrix4();
const colour = new Color();

/** @param {number} max @param {{ preset?: import('../../contracts.js').QualityPreset }} [options] */
export function createFireflies(max, { preset = 'balanced' } = {}) {
  const parts = createParts({
    preset,
    build(detail) {
      const thin = new MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.6, depthWrite: false });
      thin.userData.own = true;
      return {
        body: { geometry: body(detail), material: tintedMaterial, max, shadow: true, ink: true },
        'eyes-open': { geometry: eyesOpen(detail), material: plainMaterial, max },
        // Their lids are the colour of the head.
        'eyes-shut': { geometry: eyesShut(detail), material: tintedMaterial, max },
        'eyes-laugh': { geometry: eyesLaugh(detail), material: tintedMaterial, max },
        collar: { geometry: collar(detail), material: tintedMaterial, max, ink: true },
        tail: { geometry: tail(detail), material: lightMaterial(), max, ink: true },
        wings: { geometry: wing(detail), material: thin, max: max * 2 },
      };
    },
  });
  /** @type {FlyItem[]} */
  const items = [];
  let count = 0;
  let time = 0;
  let calm = false;

  function addFly(item, i) {
    const { x, z, turn = 0, light = 1, asleep = false, pulse = 0, height = 0, giggle = 0, woolly = false } = item;
    const still = calm || asleep;
    const bob = still ? 0 : Math.sin(time * 2.4 + i * 1.7) * 0.05;
    const size = (item.size ?? 1) * (1 + pulse * 0.2);
    const y = FLY_HEIGHT + height + bob - (asleep ? 0.08 : 0);
    // It rolls and hops with laughter, each to its own beat; in calm motion only the eyes laugh.
    const shake = giggle && !calm ? giggle * Math.sin(time * 13 + i * 2) : 0;
    const hop = giggle && !calm ? giggle * Math.abs(Math.sin(time * 6.5 + i)) * 0.14 : 0;
    compose(matrix, [x, y + hop, z], giggle ? [-0.18 * giggle, turn, shake * 0.24] : turn, size);
    const hex = lightHex(item.color ?? 'yellow');
    parts.add('body', matrix, colour.set(hex));
    parts.add(asleep ? 'eyes-shut' : giggle > 0 ? 'eyes-laugh' : 'eyes-open', matrix, colour);
    if (woolly) parts.add('collar', matrix);
    compose(local, [0, TAIL.up, -TAIL.back]);
    parts.add('tail', local.premultiply(matrix), colour.set(hex).lerp(OUT, 1 - light));
    let flap = 0.34;
    if (asleep) flap = -0.05;
    else if (!calm) flap = 0.34 + Math.sin(time * 34 + i * 2) * 0.42;
    for (const side of [1, -1]) {
      compose(local, [0.07 * side, 0.17, -0.02], [0, side > 0 ? 0.5 : Math.PI - 0.5, flap]);
      parts.add('wings', local.premultiply(matrix));
    }
  }

  function write() {
    parts.begin();
    for (let i = 0; i < count; i++) if (items[i]) addFly(items[i], i);
    parts.end();
  }

  return {
    /** Add this to the scene. */
    mesh: parts.group,
    /** @param {number} i @param {FlyItem} item */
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
    /** Wings and bobbing. @param {number} now seconds @param {{ calm?: boolean }} [motion] */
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

