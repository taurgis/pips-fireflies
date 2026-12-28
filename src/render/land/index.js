/**
 * @file The land behind Pip on the start screen, painted for depth: three rises
 * one behind another with what stands on them, light and haze painted in, so that
 * it is one drawing without a lamp. In Pip's units, its foot near y = 0, made a
 * rise a step. Also the clouds that drift above it. The shapes and the things
 * come from pips-engine (`world/`).
 */

import { Color, MeshBasicMaterial } from 'three';
import { dome, rise, soup } from 'pips-engine/world/paint.js';
import { beam, coral, fir, gable, gem, house, puff, reed, sail, shroom, tower, tree, willow } from 'pips-engine/world/things.js';
import { LANDS } from './recipes.js';

/** Things that would stand out behind the name. */
const TALL = new Set(['tower', 'sail']);
/** How much air lies before each rise, from near to far. */
const HAZE = [0.05, 0.3, 0.56];
/** How far behind one another the rises lie. */
const APART = 0.8;

/** Everything that can stand on a rise, by its name in recipes.js (pips-engine `world/things.js`). */
const THINGS = { tree, willow, reed, twigs: coral, shroom, fir, house, gable, tower, sail, beam, gem, puff };

/** The haze of each corner is mixed into its colour, and the night over all of it. */
function mixIn(geometry, sky, dim) {
  const [colours, haze] = [geometry.attributes.color, geometry.attributes.haze];
  const [mix, far] = [new Color(), new Color(sky)];
  for (let i = 0; i < haze.count; i += 1) {
    // Windows and lamps have next to no haze of their own, and keep their light.
    mix.fromBufferAttribute(colours, i).multiplyScalar(dim).lerp(far, haze.getX(i));
    colours.setXYZ(i, mix.r, mix.g, mix.b);
  }
  geometry.deleteAttribute('haze');
  return geometry;
}

/**
 * The path of the moon on the water of one rise: broken glints from `low` to
 * `high`, fewer and narrower the further off.
 */
function moonPath(made, { x, colour }, [low, high], z) {
  /** Between -1 and 1, the same on every visit. */
  const odd = (k) => Math.sin(k * 127.1) * Math.sin(k * 31.7 + 2);
  for (let y = low + 0.04; y < high - 0.02; y += 0.062) {
    const wide = 0.3 - 0.22 * y;
    for (const side of [-1, 1]) {
      const at = x + side * wide * 0.45 + odd(y + side) * wide * 0.8;
      const long = wide * (0.22 + 0.5 * Math.abs(odd(y * 3 + side)));
      dome(made, [at, y + odd(y * 7 + side) * 0.022, z], [long, 0.011], colour, 0.05, 6);
    }
  }
}

/**
 * The land of a place, `half` units to each side, in steps.
 * @param {string} name @param {number} half
 * @param {{ side: number, from: number }} [quiet] where the name stands beside Pip:
 *   what is tall and pale goes to his other side there
 */
export function landSteps(name, half, quiet = { side: 0, from: 0 }) {
  const made = soup();
  const { sky, dim, moon, rises } = LANDS[name] ?? LANDS.garden;
  const steps = rises.map((entry, n) => () => {
    // Low enough to leave the night above it.
    const crest = (x) => entry.crest(x) * (n === 2 ? 0.72 : 0.92);
    const z = -n * APART;
    for (const thing of entry.things) {
      const { kind, size, colour } = thing;
      const loud = TALL.has(kind) && thing.x * quiet.side > quiet.from;
      const x = loud ? -thing.x : thing.x;
      if (Math.abs(x) < half + 1.5) THINGS[kind](made, [x, crest(x) - 0.06, z - 0.3], size, colour, HAZE[n]);
    }
    rise(made, { ...entry, crest, z, deep: 0.4, haze: HAZE[n], wide: half + 1, step: 0.42 }, -0.3, n * 3.1);
    // Between him and the name, on whichever side that stands.
    if (moon && n < 2) {
      const x = moon.x * (quiet.side || 1);
      moonPath(made, { ...moon, x }, [n ? rises[0].crest(x) * 0.92 : 0, crest(x)], z + 0.05);
    }
  });
  return { steps, build: () => mixIn(made.build(), sky, dim) };
}

/** As light as a cloud may be: it passes behind the name (relative luminance). */
const CLOUD_LIGHT = 0.15;

/** A night cloud of three soft heaps. */
export function cloudGeometry(colour) {
  const made = soup();
  for (const [x, y, r] of [[-0.3, 0, 0.2], [0.32, 0, 0.23], [0, 0.04, 0.31], [0.55, -0.01, 0.13]]) dome(made, [x, y, r * 0.1], [r * 1.25, r * 0.8], colour, 0, 9);
  const geometry = made.build();
  geometry.deleteAttribute('haze');
  // The moon on their tops may not make them lighter than that.
  const { color } = geometry.attributes;
  for (let i = 0; i < color.count; i += 1) {
    const [r, g, b] = [color.getX(i), color.getY(i), color.getZ(i)];
    const k = Math.min(1, CLOUD_LIGHT / (0.2126 * r + 0.7152 * g + 0.0722 * b));
    color.setXYZ(i, r * k, g * k, b * k);
  }
  return geometry;
}

export const landMaterial = () => new MeshBasicMaterial({ vertexColors: true, toneMapped: false });
