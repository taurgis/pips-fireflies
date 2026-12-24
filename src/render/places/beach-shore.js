/**
 * @file The ground of the beach: the sea with its glowing surf and the moon on
 * it, wet sand along the water, and what the water and passers-by left in the
 * sand. beach.js puts it together with what stands around the board.
 */

import { Color } from 'three';
import { ramp } from '../engine/geo.js';
import { disc, flatMesh, layer, random } from './shapes.js';

const WET = new Color('#7a6a70');
const SEA = new Color('#173c70');
const FOAM = '#f4fffb';
const SURF = '#57eeda';

/* The shore: land on one side, sea on the other. It runs behind the board from
 * left to right and then down past its right side. */

const SHORE = [[-25, -6.5], [-9, -6.3], [-3, -6.45], [2, -6.25], [4.8, -6.4], [6.3, -5.7], [7.1, -4.2], [7.2, -2], [6.9, 0.4], [7.5, 3.2], [8.5, 6.2], [9, 10], [9.8, 21]];

/** Points about 0.45 apart along the shore, with a little swell, and the way to the sea at each. */
function shoreline() {
  const along = [];
  for (let i = 0; i < SHORE.length - 1; i++) {
    const [a, b, c, d] = [i - 1, i, i + 1, i + 2].map((n) => SHORE[Math.max(0, Math.min(SHORE.length - 1, n))]);
    const count = Math.max(1, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / 0.45));
    for (let k = 0; k < count; k++) {
      const t = k / count;
      const spline = (axis) => 0.5 * (2 * b[axis] + (c[axis] - a[axis]) * t
        + (2 * a[axis] - 5 * b[axis] + 4 * c[axis] - d[axis]) * t * t
        + (3 * b[axis] - a[axis] - 3 * c[axis] + d[axis]) * t * t * t);
      along.push([spline(0), spline(1)]);
    }
  }
  along.push(SHORE.at(-1));
  let walked = 0;
  return along.map(([x, z], i) => {
    const [px, pz] = along[Math.max(0, i - 1)];
    const [nx, nz] = along[Math.min(along.length - 1, i + 1)];
    const long = Math.hypot(nx - px, nz - pz);
    const out = [(nz - pz) / long, -(nx - px) / long];
    walked += Math.hypot(x - px, z - pz);
    const swell = 0.15 * Math.sin(walked * 1.35) + 0.08 * Math.sin(walked * 3.1 + 1);
    return { x: x + out[0] * swell, z: z + out[1] * swell, out, walked };
  });
}

const shore = shoreline();

/** How far into the sea a point lies; below zero on the sand. */
function seaward(x, z) {
  let best = Infinity;
  let sign = -1;
  for (let i = 0; i < shore.length - 1; i++) {
    const a = shore[i];
    const b = shore[i + 1];
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz)));
    const far = (x - a.x - dx * t) ** 2 + (z - a.z - dz * t) ** 2;
    if (far < best) {
      best = far;
      sign = (x - a.x) * a.out[0] + (z - a.z) * a.out[1] > 0 ? 1 : -1;
    }
  }
  return sign * Math.sqrt(best);
}

/**
 * A strip along the shore, from `from` to `to` into the sea, its colour running
 * from one to the other. `points` are those of the shore, or every other one.
 */
function band(along, from, to, colourFrom, colourTo, y, glow, wobble = 0) {
  const points = [];
  const colours = [];
  const index = [];
  const near = new Color(colourFrom);
  const far = new Color(colourTo);
  along.forEach(({ x, z, out, walked }, i) => {
    const more = wobble * Math.sin(walked * 2.2 + from * 5);
    for (const [k, colour] of [[to + more, far], [from, near]]) {
      points.push([x + out[0] * k, z + out[1] * k]);
      colours.push(colour);
    }
    if (i) index.push(i * 2 - 2, i * 2 - 1, i * 2 + 1, i * 2 - 2, i * 2 + 1, i * 2);
  });
  return flatMesh(points, colours, index, y, glow);
}

/** Water, surf, foam, and the glitter of the moon on the sea. */
function water(d) {
  const along = d.rich ? shore : shore.filter((_, i) => i % 2 === 0 || i === shore.length - 1);
  const parts = [
    band(along, 0.45, 1.1, SURF, '#2485ab', layer(0), 0.3),
    band(along, 1.1, 2.7, '#2485ab', SEA, layer(0), 0.06),
    band(along, 0, 0.5, '#9bfff0', SURF, layer(1), 0.55, 0.12),
    band(along, -0.07, 0.11, FOAM, FOAM, layer(2), 0.45, 0.07),
  ];
  if (d.rich) parts.push(band(along, 0.72, 0.8, '#8ff3ea', '#8ff3ea', layer(1), 0.35, 0.06));
  const rnd = random(41);
  for (let i = 0; i < (d.rich ? 70 : 30); i++) {
    const { x, z, out } = shore[Math.floor(rnd() * shore.length)];
    const k = 0.1 + rnd() * 0.5;
    const r = 0.03 + rnd() * 0.035;
    parts.push(disc({ x: x + out[0] * k, z: z + out[1] * k, rx: r, sides: 6, y: layer(2), glow: 0.9 }, '#d8fff8'));
  }
  // The path of the moon on the water.
  for (let i = 0; i < (d.rich ? 26 : 12); i++) {
    const z = -7.3 - rnd() * 3.2;
    const x = 3.3 + (rnd() - 0.5) * (0.7 + (-7.3 - z) * 0.5);
    parts.push(disc({ x, z, rx: 0.12 + rnd() * 0.24, rz: 0.035, sides: 8, y: layer(2), glow: 0.6 }, '#e6f6ff'));
  }
  // And on the water beside the board, which a wide screen sees.
  for (let i = 0; i < (d.rich ? 22 : 8); i++) {
    const [x, z] = [10.2 + rnd() * 2.4, -3 + rnd() * 6];
    parts.push(disc({ x, z, rx: 0.1 + rnd() * 0.2, rz: 0.03, sides: 8, y: layer(2), glow: 0.5 }, '#b9d8f0'));
  }
  return parts;
}

/**
 * The shore behind Pip on the start screen, where the sea of a level would lie
 * in a heap: a sea that is lighter in the shallows, one line of surf, and the
 * moon on the water behind him. In the units of the place.
 * @param {{ rich: boolean }} d
 */
export function homeShore(d) {
  const step = d.rich ? 0.35 : 0.7;
  const along = Array.from({ length: Math.ceil(32 / step) + 1 }, (_, i) => {
    const x = i * step - 16;
    return { x, z: -3.25 + 0.11 * Math.sin(x * 1.35) + 0.05 * Math.sin(x * 3.1 + 1), out: [0, -1], walked: x };
  });
  const rnd = random(47);
  const glints = Array.from({ length: d.rich ? 12 : 6 }, (_, i) => {
    const near = i / (d.rich ? 11 : 5);
    const [x, z] = [1.95 + (rnd() - 0.5) * (0.4 + near * 0.9), -4.3 + near * 0.8];
    return disc({ x, z, rx: 0.12 + near * 0.2 + rnd() * 0.12, rz: 0.035, sides: 8, y: layer(2) + 0.001, glow: 0.75 }, '#e6f6ff');
  });
  return [
    band(along, 0.08, 1.0, '#2f86ad', SEA, layer(0) + 0.001, 0.12),
    band(along, 0.02, 0.3, '#7ce9da', '#2f86ad', layer(1), 0.4, 0.06),
    band(along, -0.08, 0.08, FOAM, FOAM, layer(2), 0.55, 0.05),
    ...glints,
  ];
}

/** A thin wavy stripe, left in the sand by the water. */
function ripple(x, z, long, phase, colour) {
  const points = [];
  const index = [];
  const count = 10;
  for (let i = 0; i <= count; i++) {
    const t = i / count;
    const at = x + (t - 0.5) * long;
    const mid = z + Math.sin(t * 7 + phase) * 0.07;
    const wide = 0.045 * Math.sin(Math.PI * (0.08 + t * 0.84));
    points.push([at, mid - wide], [at, mid + wide]);
    if (i) index.push(i * 2 - 2, i * 2 - 1, i * 2 + 1, i * 2 - 2, i * 2 + 1, i * 2);
  }
  const shade = new Color(colour);
  return flatMesh(points, points.map(() => shade), index, layer(0));
}

/** Small paws in the sand: somebody walked here before. */
function paws(from, to, count) {
  const along = Math.atan2(to[1] - from[1], to[0] - from[0]);
  return Array.from({ length: count }, (_, i) => {
    const side = i % 2 ? 0.17 : -0.17;
    const x = from[0] + ((to[0] - from[0]) * i) / count - Math.sin(along) * side;
    const z = from[1] + ((to[1] - from[1]) * i) / count + Math.cos(along) * side;
    const toes = [-0.6, 0, 0.6].map((a) => disc({
      x: x + Math.cos(along + a) * 0.15, z: z + Math.sin(along + a) * 0.15, rx: 0.035, sides: 6, y: layer(1),
    }, '#7d6668'));
    return [disc({ x, z, rx: 0.085, sides: 8, y: layer(1) }, '#7d6668'), ...toes];
  }).flat();
}

/** Ripples, shell grit and paw prints; little of it on the board. */
function sand(d) {
  const rnd = random(53);
  const parts = [];
  for (let i = 0; i < (d.rich ? 130 : 30); i++) {
    const x = (rnd() - 0.5) * 20;
    const z = (rnd() - 0.5) * 22;
    const long = 0.7 + rnd() * 1.1;
    const onBoard = Math.abs(x) < 4.6 && Math.abs(z) < 5.6;
    if ((onBoard && i % 4) || seaward(x, z) > -0.9) continue;
    parts.push(ripple(x, z, onBoard ? long * 0.7 : long, rnd() * 6, onBoard ? '#86727a' : '#a08a89'));
  }
  for (let i = 0; i < (d.rich ? 170 : 60); i++) {
    const x = (rnd() - 0.5) * 18;
    const z = (rnd() - 0.5) * 21;
    const r = 0.025 + rnd() * 0.035;
    const onBoard = Math.abs(x) < 4.3 && Math.abs(z) < 5.5;
    if ((onBoard && i % 5) || seaward(x, z) > -0.3) continue;
    parts.push(disc({ x, z, rx: r, rz: r * 0.75, turn: rnd() * 3, sides: 6, y: layer(2) }, i % 3 ? '#e4d8d0' : '#6f5878'));
  }
  return [...parts, ...paws([6.6, 9.8], [4.7, 5.6], 9), ...paws([-0.4, 9.2], [-2.5, 6.9], 6)];
}

/** The colour of the sand near the water and of the water itself, and its glow. */
export function paintShore(x, z, colour, inside) {
  const into = seaward(x, z);
  // Wet sand along the water, and the sea beyond it.
  colour.lerp(WET, ramp(-1.1, -0.25, into) * (1 - inside));
  colour.lerp(SEA, ramp(-0.1, 0.5, into));
  return 0.06 * ramp(0, 1, into);
}

/** Everything flat: the water and the sand. */
export const shoreThings = (d) => [...water(d), ...sand(d)];
