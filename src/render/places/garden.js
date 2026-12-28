/**
 * @file The garden after the rain, in warm evening light: wet grass, puddles,
 * a fence, bushes with flowers, tulips and a watering can. Levels 1 to 20.
 */

import { Color } from 'three';
import { blob, cyl, ring, slab, soft } from '../engine/geo.js';
import { createPlace } from './kit.js';
import { blossom, circle, disc, grouped, layer, polygon, random, stalk, stone, tuft } from './shapes.js';

const GRASS = '#185760';
const LEAF = ['#0b3a3d', '#113f3c', '#093445'];
const PETAL = ['#ff8fb0', '#ffffff', '#c9a2ff'];
const HEART = '#ffd23e';
const WOOD = '#e0a566';

/** Leaves stay deep: a paler top would let a bush fade into the grass, above all in grey. */
const leaves = (hex) => ({ dark: new Color(hex).multiplyScalar(0.65), light: new Color(hex) });

/** [x, z, rx, rz] of each puddle, all off the board. */
const PUDDLES = [[-6.3, -0.4, 1.0, 0.65], [6.4, 2.9, 1.15, 0.72], [-2.5, -6.2, 0.95, 0.5], [2.4, 7.3, 1.05, 0.6], [-6.7, 6.1, 0.8, 0.5], [7.4, -7.6, 1.2, 0.7]];

function puddles() {
  return PUDDLES.flatMap(([x, z, rx, rz], i) => {
    const turn = i * 0.7 - 1;
    return grouped(x, z, [
      disc({ x, z, rx: rx * 1.14, rz: rz * 1.2, turn, sides: 16, y: layer(0) }, '#27574c'),
      disc({ x, z, rx, rz, turn, sides: 16, y: layer(1) }, '#3b7c9d'),
      disc({ x: x - rx * 0.3, z: z - rz * 0.4, rx: rx * 0.3, rz: rz * 0.1, turn: -0.3, y: layer(2) }, '#c4e6f0'),
      disc({ x: x + rx * 0.05, z: z - rz * 0.52, rx: rx * 0.07, rz: rz * 0.07, y: layer(2) }, '#c4e6f0'),
      circle({ x: x + rx * 0.3, z: z + rz * 0.2, rx: rx * 0.3, rz: rz * 0.3, width: 0.04, y: layer(2) }, '#c4e6f0'),
    ]);
  });
}

const inPuddle = (x, z) => PUDDLES.some(([px, pz, rx, rz]) => Math.hypot((x - px) / (rx + 0.3), (z - pz) / (rz + 0.3)) < 1);

/** Grass and fallen petals; on the board only a few quiet tufts. */
function litter(d) {
  const rnd = random(29);
  const parts = [];
  const tufts = d.rich ? 260 : 90;
  for (let i = 0; i < tufts; i++) {
    const x = (rnd() - 0.5) * 22;
    const z = (rnd() - 0.5) * 22;
    if ((Math.abs(x) < 4.3 && Math.abs(z) < 5.5) || inPuddle(x, z)) continue;
    parts.push(...tuft({ x, z, size: 0.22 + rnd() * 0.14, turn: (rnd() - 0.5) * 0.4 }, GRASS));
  }
  for (let i = 0; i < 16; i++) {
    const x = (rnd() - 0.5) * 7;
    const z = (rnd() - 0.5) * 9.4;
    parts.push(...tuft({ x, z, size: 0.15, turn: (rnd() - 0.5) * 0.4 }, '#468a58'));
  }
  const petals = d.rich ? 90 : 30;
  for (let i = 0; i < petals; i++) {
    const x = (rnd() - 0.5) * 17;
    const z = (rnd() - 0.5) * 19;
    if ((Math.abs(x) < 4.3 && Math.abs(z) < 5.5) || inPuddle(x, z)) continue;
    const r = 0.05 + rnd() * 0.04;
    parts.push(disc({ x, z, rx: r, rz: r * 0.7, turn: rnd() * 3, sides: 6, y: layer(2) }, PETAL[i % 3]));
  }
  return parts;
}

/** A big bush: a few round heaps of leaves with flowers on them. */
function bush(d, rnd, variant) {
  const green = leaves(LEAF[variant % LEAF.length]);
  const parts = [blob({ c: [0, 0.45, 0], r: [0.8, 0.62, 0.75], seg: d.big }, green)];
  for (const [x, z, r] of [[-0.6, 0.22, 0.52], [0.58, 0.18, 0.56], [0.1, -0.5, 0.5], [-0.15, 0.55, 0.42]]) {
    parts.push(blob({ c: [x, r * 0.62, z], r: [r, r * 0.85, r], seg: d.small }, green));
  }
  for (const [x, y, z] of [[-0.3, 1.07, 0.15], [0.48, 0.9, 0.36], [0.12, 1.02, -0.38]]) {
    parts.push(...blossom(d, [x, y, z], 0.1, PETAL[(variant + (rnd() < 0.3 ? 1 : 0)) % 3], HEART, rnd()));
  }
  return parts;
}

/** A length of picket fence, 1.2 wide. */
function fence() {
  const parts = [0.28, 0.58].map((y) => slab({ c: [0, y, -0.05], size: [1.22, 0.09, 0.07] }, soft('#c4864c')));
  for (const x of [-0.4, 0, 0.4]) {
    parts.push(slab({ c: [x, 0.38, 0], size: [0.2, 0.76, 0.09] }, soft(WOOD)));
    parts.push(cyl({ c: [x, 0.82, 0], r: 0.14, top: 0.001, len: 0.13, sides: 4, rot: [0, Math.PI / 4, 0] }, soft(WOOD)));
  }
  return parts;
}

function tulips(d, rnd, variant) {
  const petal = soft(['#ff7a7a', '#ff9fd0', '#b48cff'][variant]);
  return [[-0.24, 0.05, 0.56], [0.2, -0.16, 0.66], [0.08, 0.26, 0.45]].flatMap(([x, z, h]) => [
    stalk(d, h, '#3f9a55', x, z),
    blob({ c: [x, h + 0.08, z], r: [0.14, 0.16, 0.14], seg: d.small }, petal),
    polygon([[x, z + 0.05], [x + 0.26, z + 0.02 - rnd() * 0.1], [x, z - 0.05]], '#4cae62', h * 0.3),
  ]);
}

/** Low daisies, the only flowers that may stand in front of the board. */
function daisies(d, rnd) {
  return [[0, 0, 0.14], [0.36, 0.18, 0.11], [-0.28, 0.24, 0.1]].flatMap(([x, z, r]) => [
    stalk(d, 0.12, '#3f9a55', x, z),
    ...blossom(d, [x, 0.14, z], r, '#fff4f8', HEART, rnd()),
  ]);
}

function mushroom(d) {
  const parts = [
    cyl({ c: [0, 0.18, 0], r: 0.14, top: 0.11, len: 0.36, sides: d.sides }, soft('#fdeed6')),
    blob({ c: [0, 0.4, 0], r: [0.36, 0.25, 0.36], seg: d.mid, shape: (v, u) => { if (u.y < 0) v.y *= 0.35; } }, soft('#e8574a')),
  ];
  for (const [x, y, z] of [[-0.14, 0.62, 0.08], [0.16, 0.59, -0.06], [0.04, 0.56, 0.24]]) {
    parts.push(blob({ c: [x, y, z], r: [0.07, 0.04, 0.07], seg: d.tiny }, '#ffffff'));
  }
  return parts;
}

function pebbles(d, rnd) {
  const coarse = { ...d, mid: d.small };
  return [[0, 0, 0.3], [0.4, 0.16, 0.18], [-0.2, 0.34, 0.13]].map(([x, z, r]) => stone(coarse, r, soft('#a9b6b4'), rnd).translate(x, 0, z));
}

function wateringCan(d) {
  const tin = soft('#4fb6c9');
  return [
    cyl({ c: [0, 0.34, 0], r: 0.38, top: 0.32, len: 0.66, sides: d.sides }, tin),
    ring({ c: [0, 0.68, 0], radius: 0.3, tube: 0.05, rot: [Math.PI / 2, 0, 0], seg: d.ring }, tin),
    ring({ c: [0, 0.68, 0], radius: 0.28, tube: 0.05, seg: d.ring, arc: Math.PI }, tin),
    cyl({ c: [-0.52, 0.45, 0], r: 0.09, top: 0.06, len: 0.62, sides: d.sides, rot: [0, 0, 0.85] }, tin),
    cyl({ c: [-0.79, 0.68, 0], r: 0.07, top: 0.15, len: 0.14, sides: d.sides, rot: [0, 0, 0.85] }, soft('#ffd23e')),
  ];
}

/** An obstacle: a clipped bush as wide as the line has to go round. */
function round(d, radius, rnd) {
  const green = leaves(LEAF[Math.floor(rnd() * LEAF.length)]);
  const parts = [blob({ c: [0, radius * 0.3, 0], r: [radius * 0.78, radius * 0.52, radius * 0.78], seg: d.big }, green)];
  const turn = rnd() * 6;
  for (let i = 0; i < 6; i++) {
    const a = turn + (i / 6) * Math.PI * 2;
    const r = radius * (0.38 + rnd() * 0.05);
    const far = radius - r;
    parts.push(blob({ c: [Math.cos(a) * far, r * 0.7, Math.sin(a) * far], r: [r, r * 0.88, r], seg: d.small }, green));
  }
  const petal = PETAL[Math.floor(rnd() * PETAL.length)];
  for (const [x, z] of [[-0.28, 0.2], [0.34, 0.08], [-0.02, -0.34]]) {
    parts.push(...blossom(d, [x * radius, radius * 0.82, z * radius], radius * 0.12, petal, HEART, rnd()));
  }
  return parts;
}

/** An obstacle: a low hedge with round ends, lumpy as if it was clipped by hand. */
function hedge(d, length, half, rnd) {
  const green = leaves(LEAF[Math.floor(rnd() * LEAF.length)]);
  const count = Math.max(1, Math.ceil(length / (half * 1.1)));
  const petal = PETAL[Math.floor(rnd() * PETAL.length)];
  const parts = [];
  for (let i = 0; i <= count; i++) {
    const x = (i / count - 0.5) * length;
    const tall = half * (0.95 + rnd() * 0.3);
    const wide = i === 0 || i === count ? half : half * (0.92 + rnd() * 0.12);
    parts.push(blob({ c: [x, half * 0.75, 0], r: [wide, tall, wide], seg: d.mid }, green));
    if (i < count) {
      const side = (i % 2 ? 1 : -1) * half * 0.3;
      parts.push(blob({ c: [x + length / count / 2, half * 1.35, side], r: [half * 0.55, half * 0.5, half * 0.55], seg: d.small }, green));
    }
    if (i % 2 === 1) parts.push(...blossom(d, [x, half * 0.75 + tall, 0], half * 0.3, petal, HEART, rnd()));
  }
  return parts;
}

/** Marks along the edge of the board: a clover here, a pale pebble there. */
function edgeMark(d, rnd) {
  const r = 0.075 + rnd() * 0.02;
  return [disc({ x: 0, z: 0, rx: r, rz: r * 0.85, turn: rnd() * 3, sides: 7, y: layer(2) }, '#b9dc8e')];
}

export default createPlace({
  background: 0x173c4c,
  glow: 0.85,
  look: { floor: 'dark', mist: { color: '#0b2133', strength: 0.4, grey: 0.15 } },
  // Night after the rain: dark and blue around, a little lighter where the lights fly, so that they shine.
  ground: { around: ['#17424f', '#1c4c55'], board: ['#2f7066', '#36796b'] },
  // A last glimmer across the upper right, the blue of the night opposite.
  pools: [[4.5, -5.5, 7, '#7fb08a', 0.16], [-5, 7, 6, '#1a3566', 0.4]],
  edge: { gap: 0.62, make: edgeMark },
  flat: (d) => [...puddles(), ...litter(d)],
  home: { dim: 0.82, litter: { make: daisies, shade: 0.3 } },
  props: [
    { make: fence, shade: 0.45, at: [-6.05, -4.84, -3.63, -2.42, -1.21, 0, 1.21, 2.42, 3.63, 4.84, 6.05].map((x) => [x, -7.5]) },
    {
      make: bush, variants: 3, large: true, shade: 1.15, at: [
        [-5.5, -6.3, 1.15], [5.6, -5.6, 1], [-5.6, -2.5, 0.95], [5.7, 0.5, 1], [-5.7, 3.3, 1.05], [5.8, 5.2, 1.05],
        [-8.4, -4.6, 1.4], [8.6, -1.6, 1.3], [-8.6, 2.4, 1.35], [8, 7.6, 1.25], [-7.9, 7.3, 1.2],
        [-5.2, -9.5, 1.45], [1.2, -9.8, 1.5], [7, -8.8, 1.4],
      ],
    },
    { make: tulips, variants: 3, shade: 0.45, at: [[-4.8, -4.3], [4.8, -2.4], [-4.85, 1.2], [4.9, 2.6], [-6.9, -3.6, 1.2], [6.9, 4.4, 1.2], [-1.6, -8.4], [3.4, -8.5], [-9.4, -7, 1.3], [9.3, 6.2, 1.3]] },
    { make: daisies, shade: 0.35, spin: true, extra: true, at: [[-4.7, 6.2], [4.6, 4.2], [-1.2, 6.9, 0.9], [0.9, 7.5], [3.8, 6.5, 0.8], [-4.7, -1], [4.7, -4.4], [-6.8, 1.8, 1.2], [7, -0.9, 1.2], [-3.6, 8.4], [5.1, 8.9]] },
    { make: mushroom, shade: 0.42, at: [[4.95, 6.6, 0.95], [-4.85, -0.2, 0.75], [-4.3, -6.5], [6.8, -6.9, 1.1], [-6.6, 4.8, 0.9]] },
    { make: pebbles, shade: 0.4, spin: true, extra: true, at: [[4.7, -0.9], [-4.9, 4.7], [1.5, -6.4, 0.8], [-6.9, -7], [7, 1.4, 1.1], [1.7, 8.3, 0.9]] },
    { make: wateringCan, shade: 0.6, at: [[5.4, -3.8, 1, -0.3]] },
  ],
  round,
  hedge,
  largeRocks: true,
  // Its ground is one dark green, so a slightly coarser grid does not show; it pays for round bushes.
  cell: { balanced: 0.47 },
});
