/**
 * @file The land behind Pip on the start screen, painted for depth: three rises
 * one behind another with what stands on them, light and haze painted in, so that
 * it is one drawing without a lamp. In Pip's units, its foot near y = 0, made a
 * rise a step. Also the clouds that drift above it. paint.js is the same file as
 * in Pip's Starfish.
 */

import { Color, MeshBasicMaterial } from 'three';
import { arch, branches, dome, post, ribbon, rise, soup, spike } from './paint.js';
import { LANDS } from './recipes.js';

/** Things that would stand out behind the name. */
const TALL = new Set(['tower', 'sail']);
/** How much air lies before each rise, from near to far. */
const HAZE = [0.05, 0.3, 0.56];
/** How far behind one another the rises lie. */
const APART = 0.8;

const shadeOf = (colour, k) => new Color(colour).multiplyScalar(k);

/**
 * A heap of leaves with an uneven edge. The light side turns to a paler green and
 * not to white, so that a crown does not look grey.
 */
function crown(made, [x, y, z], [rx, ry], colour, h) {
  const base = new Color(colour);
  const light = base.clone().lerp(new Color('#74b060'), 0.3);
  const dark = shadeOf(colour, 0.72);
  const n = 13;
  const at = (i) => {
    const a = (i / n) * Math.PI * 2;
    const wob = 1 + Math.sin(a * 5 + x * 7) * 0.09 + Math.sin(a * 3 + y * 11) * 0.07;
    return [x + Math.cos(a) * rx * wob, y + Math.sin(a) * ry * wob * (Math.sin(a) < 0 ? 0.6 : 1), z];
  };
  const toLight = (i) => {
    const a = (i / n) * Math.PI * 2;
    const k = -Math.cos(a) * 0.5 + Math.sin(a) * 0.8;
    return k > 0 ? base.clone().lerp(light, Math.min(1, k)) : base.clone().lerp(dark, Math.min(1, -k));
  };
  const middle = [x - rx * 0.2, y + ry * 0.25, z + 0.06];
  for (let i = 0; i < n; i += 1) made.tri(at(i), at(i + 1), middle, [toLight(i), toLight(i + 1), base.clone().lerp(light, 0.45)], h);
}

/** Everything that can stand on a rise. */
const THINGS = {
  tree(made, [x, y, z], s, colour, h) {
    post(made, [x, y, z], [s * 0.06, s * 0.5], '#3c322c', h);
    crown(made, [x - s * 0.2, y + s * 0.5, z + 0.02], [s * 0.34, s * 0.34], colour, h);
    crown(made, [x + s * 0.22, y + s * 0.55, z + 0.03], [s * 0.32, s * 0.32], colour, h);
    crown(made, [x, y + s * 0.76, z + 0.04], [s * 0.38, s * 0.36], colour, h);
  },
  willow(made, [x, y, z], s, colour, h) {
    post(made, [x, y, z], [s * 0.05, s * 0.5], '#383028', h);
    crown(made, [x, y + s * 0.66, z + 0.03], [s * 0.56, s * 0.36], colour, h);
    for (const k of [-0.46, -0.3, -0.12, 0.1, 0.28, 0.47]) ribbon(made, [x + k * s, y + s * 0.66, z + 0.05], [s * 0.05, -s * (0.34 + Math.abs(k) * 0.2)], colour, h, k * 9);
  },
  reed(made, [x, y, z], s, colour, h) {
    for (const [dx, k] of [[-0.12, 0.7], [0, 1], [0.13, 0.8]]) ribbon(made, [x + dx * s, y, z], [s * 0.035, s * k * 0.7], colour, h, x + dx * 20);
    post(made, [x + s * 0.05, y, z + 0.02], [s * 0.015, s * 0.62], colour, h);
    dome(made, [x + s * 0.05, y + s * 0.6, z + 0.03], [s * 0.05, s * 0.18], '#6c3e2a', h, 5);
  },
  twigs(made, [x, y, z], s, colour, h) {
    branches(made, [x, y, z], s, colour, h);
  },
  shroom(made, [x, y, z], s, colour, h) {
    post(made, [x, y - 0.1, z], [s * 0.1, s * 0.62], '#8c7a9c', h, s * 0.05);
    dome(made, [x + s * 0.05, y + s * 0.42, z + 0.03], [s * 0.45, s * 0.42], colour, h, 10);
    for (const [dx, dy, r] of [[-0.18, 0.18, 0.06], [0.04, 0.26, 0.07], [0.2, 0.12, 0.05]]) dome(made, [x + (0.05 + dx) * s, y + (0.42 + dy) * s, z + 0.05], [r * s, r * s], '#b8a8c4', h, 5);
  },
  fir(made, [x, y, z], s, colour, h) {
    for (const [k, w, t] of [[0, 0.34, 0.5], [0.25, 0.27, 0.45], [0.5, 0.19, 0.42]]) {
      spike(made, [x, y + k * s, z + k * 0.05], [w * s, t * s], colour, h);
      dome(made, [x, y + (k + t * 0.62) * s, z + k * 0.05 + 0.01], [w * s * 0.36, s * 0.07], '#8ea2c2', h, 5);
    }
  },
  house(made, [x, y, z], s, colour, h) {
    post(made, [x, y, z], [s * 0.42, s * 0.5], colour, h);
    spike(made, [x, y + s * 0.46, z + 0.02], [s * 0.56, s * 0.42], '#57303c', h);
    dome(made, [x - s * 0.02, y + s * 0.12, z + 0.04], [s * 0.1, s * 0.22], '#ffd98a', h * 0.2, 6);
  },
  gable(made, [x, y, z], s, colour, h) {
    post(made, [x, y - 0.2, z], [s * 0.42, s * 0.62], '#604860', h);
    spike(made, [x, y + s * 0.38, z + 0.02], [s * 0.52, s * 0.5], colour, h);
    post(made, [x + s * 0.24, y + s * 0.5, z + 0.03], [s * 0.05, s * 0.3], '#744e40', h);
    for (const dx of [-0.18, 0.12]) dome(made, [x + dx * s, y + s * 0.12, z + 0.04], [s * 0.07, s * 0.17], '#eeb860', h * 0.2, 6);
  },
  tower(made, [x, y, z], s, colour, h) {
    post(made, [x, y - 0.2, z], [s * 0.13, s * 0.75], colour, h);
    spike(made, [x, y + s * 0.52, z + 0.02], [s * 0.19, s * 0.34], '#4c3460', h);
    dome(made, [x, y + s * 0.34, z + 0.04], [s * 0.05, s * 0.1], '#ffe09a', h * 0.2, 6);
  },
  sail(made, [x, y, z], s, colour, h) {
    dome(made, [x, y + s * 0.02, z], [s * 0.34, -s * 0.12], '#7c4a3a', h, 7);
    spike(made, [x + s * 0.05, y + s * 0.04, z + 0.01], [s * 0.26, s * 0.72], colour, h, -s * 0.05);
  },
  beam(made, [x, y, z], s, colour, h) {
    post(made, [x, y, z], [s * 0.12, s * 0.8], colour, h);
    post(made, [x, y + s * 0.3, z + 0.01], [s * 0.115, s * 0.16], '#a84e44', h);
    dome(made, [x, y + s * 0.8, z + 0.02], [s * 0.13, s * 0.18], '#ffe9a0', 0, 7);
  },
  gem(made, [x, y, z], s, colour, h) {
    spike(made, [x, y - 0.1, z], [s * 0.2, s * 0.95], colour, h, s * 0.08);
    spike(made, [x + s * 0.26, y - 0.1, z + 0.02], [s * 0.14, s * 0.55], colour, h, s * 0.12);
    spike(made, [x - s * 0.24, y - 0.1, z + 0.02], [s * 0.13, s * 0.45], colour, h, -s * 0.1);
  },
  puff(made, [x, y, z], s, colour, h) {
    for (const [dx, r] of [[-0.4, 0.34], [0.38, 0.36], [0, 0.5]]) dome(made, [x + dx * s, y - s * 0.12, z + r * 0.1], [s * r, s * r * 1.05], colour, h, 9);
  },
  arch: (made, at, s, colour, h) => arch(made, at, [s, s * 0.8], colour, h),
};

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
