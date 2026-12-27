/**
 * @file The pond by moonlight: turquoise water with the moon in it, lily pads,
 * reed with cattails, a frog and the raft that Pip stands on. Levels 21 to 50.
 *
 * The water under the lights is quiet and deeper than the lines are bright. What
 * blocks a line is dry and pale, a rock or a floating log with foam around it.
 */

import { Color } from 'three';
import { blob, cyl, soft } from '../engine/geo.js';
import { anchors } from './anchors.js';
import { createPlace } from './kit.js';
import { disc, flatMesh, grouped, layer, polygon, random, stone } from './shapes.js';

const PAD = '#358a60';
const PAD_RIM = '#1f6a55';
const VEIN = '#63b777';
const RIPPLE = '#69c6c9';
const MOON = '#eafff2';
const WOOD = '#b77d4d';
const ROCK = '#b9c0d6';
const MOSS = '#8fbf6a';
const FOAM = '#c9f1ee';

/** Just under y = 0: above the contact shadow of an obstacle, below the lines. */
const FOAM_HEIGHT = -0.001;

/** [x, z, radius, where its notch points] of each lily pad, all off the board. */
const PADS = [
  // In front, around the frog.
  [2.7, 6.8, 0.95, 2.3], [4.2, 6, 0.55, 4], [1.1, 7.9, 0.62, 0.7], [4.3, 8.3, 0.8, 5.2], [-0.5, 9.2, 0.7, 1.4], [-4.3, 8.5, 0.75, 3.1],
  [-1.3, 7.1, 0.34, 5],
  // Along the sides.
  [-4.85, -1.4, 0.55, 0.4], [4.85, 2.4, 0.6, 3.6], [-4.9, 4.3, 0.42, 2], [4.95, -2.2, 0.45, 5.6],
  [-6.4, 0.6, 0.85, 1], [6.5, 4.8, 0.9, 2.6], [-6.8, 6.6, 1, 4.4], [6.3, -0.8, 0.6, 1.9],
  // Behind.
  [-1.3, -6.2, 0.62, 4.1], [0.3, -6.9, 0.45, 2.5], [-4.1, -5.9, 0.5, 0.9], [5.3, -5.8, 0.55, 3.3],
  // Far out, for a wide screen.
  [-8.6, -3.8, 1.1, 2.2], [8.5, -5.4, 1, 0.3], [-9.2, 3.8, 0.9, 5.4], [8.8, 2, 1.15, 4.8],
];

/** A lily pad: a round leaf with a notch, a dark rim and veins from its middle. */
function lilyPad([x, z, r, turn], sides) {
  const leaf = (size, colour, y) => {
    const points = [[x, z]];
    for (let i = 0; i <= sides; i++) {
      const a = turn + 0.3 + (i / sides) * (Math.PI * 2 - 0.6);
      points.push([x + Math.cos(a) * size, z - Math.sin(a) * size]);
    }
    return polygon(points, colour, y);
  };
  const veins = [1.3, 2.4, 3.5, 4.8].map((at) => {
    const a = turn + at;
    const side = 0.025 * r;
    return polygon([
      [x - Math.sin(a) * side, z - Math.cos(a) * side],
      [x + Math.cos(a) * r * 0.66, z - Math.sin(a) * r * 0.66],
      [x + Math.sin(a) * side, z + Math.cos(a) * side],
    ], VEIN, layer(2));
  });
  return grouped(x, z, [leaf(r * 1.1, PAD_RIM, layer(0)), leaf(r * 0.94, PAD, layer(1)), ...veins]);
}

/** A stroke of moving water: a flat bent line that is thin at both ends. */
function ripple(x, z, long, colour, y = layer(0)) {
  const steps = 6;
  const points = [];
  const index = [];
  for (let i = 0; i <= steps; i++) {
    const k = i / steps;
    const at = x + (k - 0.5) * long;
    const bend = z - Math.sin(k * Math.PI * 2) * long * 0.07;
    const wide = 0.008 + 0.028 * Math.sin(k * Math.PI);
    points.push([at, bend - wide], [at, bend + wide]);
    if (i < steps) index.push(i * 2, i * 2 + 1, i * 2 + 3, i * 2, i * 2 + 3, i * 2 + 2);
  }
  const shade = new Color(colour);
  return flatMesh(points, points.map(() => shade), index, y);
}

const onBoard = (x, z) => Math.abs(x) < 4.3 && Math.abs(z) < 5.5;

/** Moving water around the board, and only a whisper of it where the lights fly. */
function water(d) {
  const rnd = random(41);
  const parts = [];
  const count = d.rich ? 130 : 50;
  for (let i = 0; i < count; i++) {
    const x = (rnd() - 0.5) * 21;
    const z = (rnd() - 0.5) * 22;
    if (!onBoard(x, z)) parts.push(ripple(x, z, 0.5 + rnd() * 0.7, RIPPLE));
  }
  for (const [x, z] of [[-2.2, -3.6], [2.4, -1.7], [-1.1, 0.4], [2.1, 2.3], [-2.6, 2.9], [0.6, 4.5], [1.3, -4.6]]) {
    parts.push(ripple(x, z, 0.8, '#2a909c'));
  }
  return parts;
}

/** The band of a circle between two heights, as parts of its radius from the middle. */
function slice(x, z, r, from, to, colour, glow) {
  const half = (k) => Math.sqrt(Math.max(0, 1 - k * k)) * r;
  const steps = 5;
  const heights = Array.from({ length: steps + 1 }, (_, i) => from + ((to - from) * i) / steps);
  const points = [
    ...heights.map((k) => [x - half(k), z + k * r]),
    ...heights.reverse().map((k) => [x + half(k), z + k * r]),
  ];
  return polygon(points, colour, layer(2), glow);
}

/** The moon lies in the water behind the board, broken into bands that drift apart. */
function moonInWater() {
  const { moon } = anchors();
  const x = moon.x - 0.2;
  const z = moon.z - 0.45;
  // Each band: from and to (parts of the radius), and how far the water pushed it aside.
  const bands = [[-0.99, -0.36, 0], [-0.24, 0.06, 0.2], [0.18, 0.42, -0.17], [0.56, 0.7, 0.26], [0.85, 0.93, -0.12]];
  const glints = [[-1.45, -0.35, 0.6], [1.35, -0.55, 0.45], [-1.2, 0.55, 0.45], [1.3, 0.55, 0.7], [-0.45, 1.08, 0.95], [0.55, 1.34, 0.5]];
  return grouped(x, z, [
    ...bands.map(([from, to, aside]) => slice(x + aside, z, 0.86, from, to, MOON, 0.45)),
    ...glints.map(([dx, dz, long]) => ripple(x + dx, z + dz, long, '#c6f4e8', layer(2))),
  ]);
}

/** Pip's raft, flat on the water so that he stands on it: round logs and two ties. */
function raft() {
  const { pip } = anchors();
  const x = pip.x;
  const z = pip.z + 0.08;
  const log = (at, long, wide, colour, y) => polygon([
    [at - wide * 0.55, z - long], [at - wide, z - long + wide * 0.6], [at - wide, z + long - wide * 0.6],
    [at - wide * 0.55, z + long], [at + wide * 0.55, z + long], [at + wide, z + long - wide * 0.6],
    [at + wide, z - long + wide * 0.6], [at + wide * 0.55, z - long],
  ], colour, y);
  const parts = [disc({ x, z: z + 0.12, rx: 1.16, rz: 0.98, sides: 18, y: layer(0) }, '#0b4152')];
  for (const [i, lane] of [-0.68, -0.34, 0, 0.34, 0.68].entries()) {
    const long = 0.82 - (i % 2) * 0.07;
    parts.push(log(x + lane, long, 0.17, WOOD, layer(1)), log(x + lane - 0.05, long - 0.12, 0.05, '#d8a46c', layer(2)));
  }
  for (const dz of [-0.45, 0.45]) {
    parts.push(polygon([[x - 0.93, z + dz - 0.08], [x - 0.93, z + dz + 0.08], [x + 0.93, z + dz + 0.08], [x + 0.93, z + dz - 0.08]], '#7d5236', layer(2) + 0.002));
  }
  return [...parts, ripple(x - 0.2, z + 1.2, 1.3, '#9fdede'), ripple(x + 1.4, z + 0.3, 0.6, '#9fdede')];
}

/** The raft on the start screen: large enough to carry Pip as he sits there. */
function homeRaft() {
  const { pip } = anchors();
  return raft().map((shape) => shape.translate(-pip.x, 0, -(pip.z + 0.08)).scale(2.15, 1, 1.45).translate(0.2, 0, 0.3));
}

/** Around Pip: the moon beside him in the water, and his raft. */
function homeWater(d) {
  const { moon } = anchors();
  return {
    level: [...water(d), ...PADS.flatMap((pad) => lilyPad(pad, d.rich ? 18 : 10))],
    own: [...moonInWater().map((shape) => shape.translate(-3.7 - moon.x, 0, -3.1 - moon.z)), ...homeRaft()],
  };
}

/** A small pad, some with a flower: what floats at the front of the start screen. */
const floating = (d, rnd, variant) => [
  ...lilyPad([0, 0, 0.55, rnd() * 6], 10), ...(variant ? lily(d, rnd, variant - 1).map((g) => g.scale(0.85, 0.85, 0.85)) : []),
];

/** Reed: a clump of long leaves with brown cattails above them. */
function reed(d, rnd, variant) {
  const parts = [];
  const blades = d.rich ? 7 : 4;
  for (let i = 0; i < blades; i++) {
    const a = (i / blades) * Math.PI * 2 + rnd();
    const lean = 0.16 + rnd() * 0.24;
    const long = 0.8 + rnd() * 0.6;
    const x = Math.cos(a) * 0.28;
    const z = Math.sin(a) * 0.24;
    parts.push(cyl({
      c: [x + Math.cos(a) * lean * long * 0.5, long * 0.46, z + Math.sin(a) * lean * long * 0.5], r: 0.085, top: 0.004, len: long, sides: 4,
      rot: [Math.sin(a) * lean, 0, -Math.cos(a) * lean],
    }, soft(i % 2 ? '#56a86a' : '#7cbf62')));
  }
  const tails = variant ? [[-0.14, 1.5, 0.02], [0.18, 1.18, 0.12]] : [[0, 1.66, 0], [0.24, 1.32, -0.1], [-0.22, 1.1, 0.14]];
  for (const [x, height, z] of tails) {
    parts.push(cyl({ c: [x, height / 2, z], r: 0.028, len: height, sides: 4 }, soft('#8fb56a')));
    parts.push(blob({ c: [x, height, z], r: [0.105, 0.27, 0.105], seg: d.small }, soft('#a9653a')));
    parts.push(cyl({ c: [x, height + 0.32, z], r: 0.022, top: 0.004, len: 0.16, sides: 3 }, soft('#e8d59a')));
  }
  return parts;
}

/** A water lily in flower: two rings of petals around a yellow heart. */
function lily(d, rnd, variant) {
  const petal = soft(['#ff9fcb', '#fff1f7', '#d9b4ff'][variant]);
  const parts = [blob({ c: [0, 0.19, 0], r: [0.11, 0.09, 0.11], seg: d.small }, soft('#ffd766'), 0.35)];
  for (const [count, far, height, lift] of [[8, 0.24, 0.09, 0.35], [5, 0.13, 0.17, 0.85]]) {
    const turn = rnd() * 2;
    for (let i = 0; i < count; i++) {
      const a = turn + (i / count) * Math.PI * 2;
      parts.push(blob({ c: [Math.cos(a) * far, height, -Math.sin(a) * far], r: [0.17, 0.045, 0.085], seg: d.tiny, rot: [0, a, lift] }, petal, 0.15));
    }
  }
  return parts;
}

/** A frog on its pad, looking up at the lights. */
function frog(d) {
  const skin = soft('#86cc4f');
  const parts = [
    blob({ c: [0, 0.27, 0.05], r: [0.42, 0.29, 0.4], seg: d.big }, skin),
    blob({ c: [0, 0.22, 0.27], r: [0.29, 0.19, 0.22], seg: d.mid }, soft('#e9f3a8')),
  ];
  for (const side of [-1, 1]) {
    parts.push(
      blob({ c: [side * 0.2, 0.55, -0.02], r: [0.155, 0.155, 0.155], seg: d.mid }, skin),
      blob({ c: [side * 0.2, 0.59, 0.09], r: [0.09, 0.09, 0.07], seg: d.small }, '#ffffff'),
      blob({ c: [side * 0.2, 0.61, 0.155], r: [0.048, 0.055, 0.03], seg: d.tiny }, '#173f45'),
      blob({ c: [side * 0.36, 0.12, 0.22], r: [0.17, 0.11, 0.24], seg: d.small, rot: [0, side * 0.5, 0] }, skin),
      blob({ c: [side * 0.26, 0.33, 0.39], r: [0.065, 0.04, 0.03], seg: d.tiny }, '#ff9a9a'),
    );
  }
  return parts;
}

/** Small stones that look out of the water, far from the board. */
function skerry(d, rnd) {
  const coarse = { ...d, mid: d.small };
  return [[0, 0, 0.34], [0.42, 0.18, 0.18]].map(([x, z, r]) => stone(coarse, r, soft('#8f9dbb'), rnd).translate(x, 0, z));
}

/**
 * A ring of foam around a line of length `long` along x, `half` from it: what
 * floats there stands out from the water, also in grey.
 */
function foam(long, half) {
  const around = 10;
  const points = [];
  for (const [x, from] of [[long / 2, -Math.PI / 2], [-long / 2, Math.PI / 2]]) {
    for (let i = 0; i <= around; i++) {
      const a = from + (i / around) * Math.PI;
      for (const far of [half * 1.02, half * 1.02 + 0.075]) points.push([x + Math.cos(a) * far, -Math.sin(a) * far]);
    }
  }
  const count = points.length / 2;
  const index = [];
  for (let i = 0; i < count; i++) {
    const next = (i + 1) % count;
    index.push(i * 2, i * 2 + 1, next * 2 + 1, i * 2, next * 2 + 1, next * 2);
  }
  const shade = new Color(FOAM);
  return flatMesh(points, points.map(() => shade), index, FOAM_HEIGHT);
}

/** An obstacle: a rock with moss on top, as wide as the line has to go round. */
function round(d, radius, rnd) {
  const lumps = (seed) => (v, u) => {
    const k = 1 + 0.05 * Math.sin(u.x * 5 + seed) + 0.05 * Math.cos(u.z * 4 + seed * 2);
    v.x *= k;
    v.z *= k;
  };
  const turn = rnd() * 6;
  const parts = [
    foam(0, radius),
    blob({ c: [0, radius * 0.22, 0], r: [radius * 0.93, radius * 0.55, radius * 0.93], seg: d.big, shape: lumps(turn) }, soft(ROCK)),
    blob({ c: [Math.cos(turn) * radius * 0.16, radius * 0.66, Math.sin(turn) * radius * 0.16], r: [radius * 0.52, radius * 0.17, radius * 0.48], seg: d.mid, shape: lumps(turn + 2) }, soft(MOSS)),
  ];
  for (const [a, far, r] of [[turn + 1.9, 0.68, 0.3], [turn + 4.4, 0.72, 0.25]]) {
    parts.push(stone(d, radius * r, soft('#cdd2e2'), rnd).translate(Math.cos(a) * radius * far, radius * 0.22, Math.sin(a) * radius * far));
  }
  return parts;
}

/** An obstacle: a floating log with pale ends and a little moss. */
function hedge(d, length, half, rnd) {
  const wood = soft(WOOD);
  const radius = half * 0.92;
  const parts = [
    foam(length, half),
    cyl({ c: [0, half * 0.55, 0], r: radius, len: length, axis: 'x', sides: d.sides + 2 }, wood),
  ];
  for (const side of [-1, 1]) {
    const x = (side * length) / 2;
    parts.push(
      blob({ c: [x, half * 0.55, 0], r: [half * 0.75, radius, radius], seg: d.mid }, wood),
      blob({ c: [x + side * half * 0.62, half * 0.6, 0], r: [half * 0.26, radius * 0.62, radius * 0.62], seg: d.mid }, soft('#f2cf98')),
      blob({ c: [x + side * half * 0.82, half * 0.6, 0], r: [half * 0.1, radius * 0.24, radius * 0.24], seg: d.tiny }, soft('#c08a55')),
    );
  }
  const patches = Math.max(1, Math.round(length / 0.8));
  for (let i = 0; i < patches; i++) {
    const x = ((i + 0.3 + rnd() * 0.4) / patches - 0.5) * length;
    parts.push(blob({ c: [x, half * 1.42, (rnd() - 0.5) * half * 0.5], r: [half * 0.6, half * 0.22, half * 0.52], seg: d.small }, soft(MOSS)));
  }
  return parts;
}

/** Marks along the edge of the board: a row of small leaves of duckweed. */
function edgeMark(d, rnd) {
  const r = 0.07 + rnd() * 0.025;
  return [disc({ x: 0, z: 0, rx: r, rz: r * 0.85, turn: rnd() * 3, sides: 7, y: layer(2) }, '#a6e3a1')];
}

export default createPlace({
  background: 0x0b4558,
  glow: 0.9,
  look: { floor: 'dark', mist: { color: '#062a38', strength: 0.35, grey: 0.15 } },
  // Deep water around, turquoise where the lights fly.
  ground: { around: ['#0e566b', '#116176'], board: ['#187385', '#1b7b8b'], scale: 3.2 },
  // Moonlight from behind the board, on the water around it.
  pools: [[3.1, -6.6, 3.6, '#9fe8e0', 0.5], [-7, -2, 5, '#093a52', 0.4], [5.5, 9, 6, '#093a52', 0.35]],
  edge: { gap: 0.62, make: edgeMark },
  flat: (d) => [...water(d), ...PADS.flatMap((pad) => lilyPad(pad, d.rich ? 18 : 10)), ...moonInWater(), ...raft()],
  home: { dim: 0.85, flat: homeWater, litter: { make: floating, variants: 4 } },
  props: [
    {
      make: reed, variants: 2, shade: 0.5, at: [
        [-4.5, -6.5, 1.1], [-2.9, -7.3, 1.2], [-5.6, -7.4, 1.3], [-0.9, -8.3, 1.25], [1.5, -8.1, 1.1], [5.2, -7.4, 1.2],
        [-5.3, -3.6], [-5.2, 1.9, 0.9], [5.3, -4.3], [5.4, 0.3, 1.1],
        [-7.6, -5.8, 1.3], [7.4, -3.2, 1.15], [-7.8, 3.2, 1.2], [7.3, 7.4, 1.25], [-9.3, -0.8, 1.2], [9.2, -8.2, 1.3],
      ],
    },
    { make: reed, variants: 2, shade: 0.5, extra: true, at: [[3.9, -8.8], [-3.9, -9.3, 1.1], [6.4, -6.4, 0.9], [-6.5, 8.8, 1.1], [5.6, 7.1, 0.9]] },
    // On the pads: the numbers are those of PADS.
    { make: lily, variants: 3, at: [[4.2, 6], [-4.3, 8.5, 1.2], [1.1, 7.9, 1.1], [-1.3, -6.2], [6.5, 4.8, 1.3], [-6.4, 0.6, 1.2], [8.5, -5.4, 1.2], [-4.85, -1.4, 0.8]] },
    { make: frog, at: [[2.75, 6.75, 1.05, -0.45]] },
    { make: skerry, shade: 0.45, spin: true, extra: true, at: [[-6.9, -4], [6.9, 6.6, 1.2], [-5.2, 6.9, 0.9], [2.1, -7.6, 0.8], [8.2, -0.2, 1.1]] },
  ],
  round,
  hedge,
});
