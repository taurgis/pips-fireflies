/**
 * @file Above the clouds at sunrise, the end of the night: the lights fly over
 * one soft cloud, with the sun coming up beyond it, a rainbow below, and far
 * down the places the night has passed. Levels 171 to 200.
 */

import { Color } from 'three';
import { blob, ramp } from '../engine/geo.js';
import { createPlace } from './kit.js';
import { disc, flatMesh, grouped, layer, polygon, random } from './shapes.js';

/** Where the sun comes up, beyond the far edge of the board. */
const SUN = { x: 0, z: -7.6 };
/** Clouds that the sun has reached. */
const WHITE = { dark: new Color('#f0a2a8'), light: new Color('#fff6ea'), gradient: 0.7 };
const PEACH = { dark: new Color('#e8899c'), light: new Color('#ffe0c2'), gradient: 0.7 };
/** Clouds that still hold the night: these are in the way, and show in grey. */
const DUSK = { dark: new Color('#3f2e7c'), light: new Color('#9079d2'), gradient: 0.6 };

/** A ring, or a part of one, flat in the sky, from radius `inner` to `outer`. */
function arc({ x, z, inner, outer, from = 0, to = Math.PI * 2, sides = 24, y }, colour, glow = 0) {
  const shade = new Color(colour);
  const points = [];
  const index = [];
  for (let i = 0; i <= sides; i++) {
    const a = from + (i / sides) * (to - from);
    for (const r of [inner, outer]) points.push([x + Math.cos(a) * r, z - Math.sin(a) * r]);
    if (i < sides) index.push(i * 2, i * 2 + 1, i * 2 + 3, i * 2, i * 2 + 3, i * 2 + 2);
  }
  return flatMesh(points, points.map(() => shade), index, y, glow);
}

/** The sun, half risen out of the clouds, with broad soft rays. */
function sun() {
  const parts = [];
  for (let i = 0; i < 11; i++) {
    const a = -0.3 + (i / 10) * (Math.PI + 0.6);
    const at = (angle, r) => [SUN.x + Math.cos(angle) * r, SUN.z - Math.sin(angle) * r];
    parts.push(polygon([at(a - 0.03, 1.85), at(a - 0.075, 4.4), at(a + 0.075, 4.4), at(a + 0.03, 1.85)], '#fff0a8', layer(0), 0.22));
  }
  parts.push(
    arc({ ...SUN, inner: 0, outer: 1.75, sides: 28, y: layer(1) }, '#ffc65c', 0.45),
    arc({ ...SUN, inner: 0, outer: 1.38, sides: 28, y: layer(1) + 0.001 }, '#ffe27a', 0.55),
    arc({ ...SUN, inner: 0, outer: 0.98, sides: 24, y: layer(2) }, '#fff4bd', 0.65),
  );
  return parts;
}

/** A rainbow below the board: the night is done. */
function rainbow() {
  return grouped(0.3, 8.9, ['#ff7d8a', '#ffac6b', '#ffe27a', '#8fdc9a', '#7ec6f5', '#b79af0'].map((colour, i) => arc({
    x: 0.3, z: 8.9, inner: 3.05 - (i + 1) * 0.2, outer: 3.05 - i * 0.2, from: 0, to: Math.PI, sides: 30, y: layer(1),
  }, colour, 0.12)));
}

/** A round soft edge of cloud: overlapping discs. */
function puffs(d, list, colour, y, glow = 0) {
  return list.map(([x, z, r]) => disc({ x, z, rx: r, rz: r * 0.82, sides: d.rich ? 14 : 8, y, glow }, colour));
}

/** Gaps in the clouds, and far below the lit windows and the water of the night that is over. */
const GAPS = [[-6.6, -1.6, 1.25], [6.5, 3.9, 1.4], [-4.7, 8.3, 1.0], [7.2, -5.0, 0.9], [-9.8, 5.6, 1.5], [10.4, -2, 1.5]];
/** From the rim of a gap to its middle: how far the cloud still shows through. */
const DEPTHS = [[1.3, '#e9b0bd'], [1.14, '#c48fc0'], [0.98, '#9674b8'], [0.8, '#6f5aa8']];

/** A little house seen from very high: a wall, a lit window and a roof. */
function farHouse(x, z, roof) {
  return [
    polygon([[x - 0.14, z + 0.12], [x + 0.14, z + 0.12], [x + 0.14, z - 0.04], [x - 0.14, z - 0.04]], '#8f7ec4', layer(2)),
    polygon([[x - 0.2, z - 0.04], [x + 0.2, z - 0.04], [x, z - 0.24]], roof, layer(2)),
    disc({ x, z: z + 0.04, rx: 0.05, sides: 6, y: layer(2) + 0.001, glow: 0.85 }, '#ffd77a'),
  ];
}

function gaps(d, rnd) {
  return GAPS.flatMap(([x, z, r], n) => {
    const shape = [[0, 0, 1], [0.7, 0.2, 0.66], [-0.66, -0.14, 0.6], [0.24, -0.3, 0.56], [-0.3, 0.3, 0.52]];
    const depths = d.rich ? DEPTHS : [DEPTHS[1], DEPTHS[3]];
    const parts = depths.flatMap(([k, colour], i) => puffs(
      d, shape.map(([px, pz, pr]) => [x + px * r, z + pz * r + i * 0.04, pr * r * k]), colour, layer(0) + i * 0.0006,
    ));
    for (const [dx, dz] of [[-0.45, -0.1], [-0.05, 0.22], [0.42, -0.18]]) {
      parts.push(...farHouse(x + dx * r, z + dz * r, n % 2 ? '#c06a8a' : '#b8788e'));
    }
    parts.push(disc({ x: x + r * 0.5, z: z + r * 0.3, rx: r * 0.24, rz: r * 0.13, turn: 0.4, y: layer(2) }, '#64b4d8'));
    for (let i = 0; i < 8; i++) {
      parts.push(disc({ x: x + (rnd() - 0.5) * r * 1.5, z: z + (rnd() - 0.5) * r * 0.9, rx: 0.028, sides: 6, y: layer(2) + 0.0015, glow: 0.8 }, '#ffe9a8'));
    }
    return grouped(x, z, parts);
  });
}

/** Birds that are up early: each two arched wings. */
function birds() {
  return [[-2.85, -6.25, 0.55], [-3.8, -6.85, 0.4], [6.0, -0.5, 0.45], [-6.3, 4.1, 0.5], [2.9, 7.3, 0.45]].flatMap(([x, z, s]) => [-1, 1].map((side) => arc({
    x: x + side * s * 0.42, z, inner: s * 0.34, outer: s * 0.5, from: 0.45, to: Math.PI - 0.45, sides: 6, y: layer(2),
  }, '#7a4a86')));
}

/** The cloud the lights fly over: a scalloped white rim around it, soft wisps in it. */
function carpet(d, rnd) {
  const rim = [];
  for (let x = -3.9; x <= 3.95; x += 0.43) rim.push([x, -5.42, 0.38], [x, 5.42, 0.38]);
  for (let z = -4.8; z <= 4.85; z += 0.43) rim.push([-4.24, z, 0.38], [4.24, z, 0.38]);
  const wisps = [[-2.2, -2.6, 1.1], [1.9, 1.2, 1.3], [-1.1, 3.4, 0.9], [2.4, -3.8, 0.8], [-2.8, 0.6, 0.7]];
  return [
    ...puffs(d, rim.map(([x, z, r]) => [x, z, r * (0.8 + rnd() * 0.45)]), '#fff1e2', layer(0), 0.12),
    ...wisps.flatMap(([x, z, r]) => puffs(d, [[x, z, r * 0.62], [x + r * 0.55, z + r * 0.1, r * 0.45], [x - r * 0.5, z + r * 0.14, r * 0.4]], '#e9a6b2', layer(1))),
  ];
}

function sky(d) {
  const rnd = random(83);
  const parts = [...sun(), ...rainbow(), ...gaps(d, rnd), ...birds(), ...carpet(d, rnd)];
  const sparkles = d.rich ? 90 : 30;
  for (let i = 0; i < sparkles; i++) {
    const x = (rnd() - 0.5) * 20;
    const z = (rnd() - 0.5) * 22;
    if (Math.abs(x) < 4.7 && Math.abs(z) < 5.9) continue;
    parts.push(disc({ x, z, rx: 0.035 + rnd() * 0.035, sides: 6, y: layer(2) + 0.002, glow: 0.7 }, '#fff6c8'));
  }
  return parts;
}

/** Clouds further from the sun: behind his own on the start screen, which is the pale one. */
const ROSY = { dark: new Color('#9a5f8c'), light: new Color('#dcaab4'), gradient: 0.7 };
const MAUVE = { dark: new Color('#835489'), light: new Color('#bd8fb2'), gradient: 0.7 };

/** The round cloud that carries Pip on the start screen, seen as a whole. */
const SEAT = { z: 0.35, x: 2.45, deep: 1.55 };
/** Around its rim, `n` spots from angle to angle; 0 is to the right, a quarter turn is towards us. */
const around = (from, to, n) => Array.from({ length: n }, (_, i) => {
  const a = from + ((to - from) * i) / (n - 1);
  return [Math.cos(a) * SEAT.x, SEAT.z + Math.sin(a) * SEAT.deep];
});

function homeSky(d) {
  const rnd = random(83);
  const rim = around(0, Math.PI * 2, 19).map(([x, z]) => [x * 0.93, SEAT.z + (z - SEAT.z) * 0.9, 0.46 + rnd() * 0.14]);
  return {
    level: [...rainbow(), ...gaps(d, rnd), ...birds()],
    own: [
      // A deep edge of shade all round it, more towards us, so that it stands off the sky.
      disc({ x: 0.1, z: SEAT.z + 0.34, rx: SEAT.x * 1.38, rz: SEAT.deep * 1.46, sides: 34, y: layer(0) }, '#ae749c'),
      disc({ x: 0.08, z: SEAT.z + 0.28, rx: SEAT.x * 1.24, rz: SEAT.deep * 1.3, sides: 34, y: layer(0) + 0.0008 }, '#85558e'),
      disc({ x: 0, z: SEAT.z, rx: SEAT.x * 0.9, rz: SEAT.deep * 0.86, sides: 30, y: layer(1) }, '#fff6ea', 0.35),
      ...puffs(d, rim, '#fff6ea', layer(1) + 0.001, 0.35),
    ],
  };
}

/** Full heads of cloud all round him: high behind, lower at his sides, low along the front. */
function homeSeat(d) {
  const head = ([x, z], r, y) => blob({ c: [x, y, z], r: [r, r * 0.74, r * 0.8], seg: d.mid }, WHITE, 0.3);
  const ring = (from, to, n, r, y) => around(from, to, n)
    .map(([x, z], i) => head([x * 0.95, SEAT.z + (z - SEAT.z) * 0.92], r - (i % 2) * 0.1, y));
  return [
    // Far enough from him that none of them reaches into his tail.
    ...[[-2.75, -0.7, 0.75], [-1.75, -1.6, 0.66], [-0.65, -1.85, 0.78], [0.65, -1.8, 0.7], [1.75, -1.6, 0.68], [2.75, -0.7, 0.72]]
      .map(([x, z, r]) => head([x, z], r, 0.2)),
    ...ring(-0.3, 0.3, 2, 0.45, -0.1),
    ...ring(Math.PI - 0.3, Math.PI + 0.3, 2, 0.45, -0.1),
    ...ring(0.65, Math.PI - 0.65, 6, 0.55, -0.14),
  ];
}

/**
 * Light of the sunrise over everything, strongest near the sun. Around the board
 * it goes from gold to the lilac of the night; the board only warms a little.
 */
function dawn(x, z, out, inside) {
  const near = ramp(9, 1.5, Math.hypot((x - SUN.x) * 0.7, z - SUN.z)) * (1 - inside);
  const night = ramp(0, 11, z) * (1 - inside);
  out.lerp(GOLD, near * 0.85).lerp(LILAC, night * 0.6);
  out.lerp(MORNING, ramp(4, -5.2, z) * inside * 0.55);
  return near * 0.12;
}
const GOLD = new Color('#ffc46e');
const LILAC = new Color('#a983c8');
const MORNING = new Color('#f4ab86');

/** A heap of cloud beside the board. */
function heap(d, rnd, variant, colours = [WHITE, PEACH]) {
  const colour = colours[variant === 1 ? 1 : 0];
  const parts = [blob({ c: [0, 0.34, 0], r: [0.85, 0.6, 0.72], seg: d.big }, colour)];
  for (const [x, z, r] of [[-0.8, 0.14, 0.52], [0.78, 0.08, 0.58], [-0.3, -0.42, 0.55], [0.34, 0.42, 0.45], [1.3, 0.24, 0.32]]) {
    parts.push(blob({ c: [x, r * 0.5, z], r: [r, r * (0.78 + rnd() * 0.12), r], seg: d.mid }, colour));
  }
  return parts;
}

/** A little cloud on its own. */
function wisp(d, rnd, variant, colours = [WHITE, PEACH]) {
  const colour = colours[variant === 1 ? 1 : 0];
  return [[0, 0, 0.3], [0.32, 0.05, 0.21], [-0.3, 0.08, 0.19]].map(([x, z, r]) => blob({ c: [x, r * 0.5, z], r: [r, r * (0.66 + rnd() * 0.1), r * 0.85], seg: d.small }, colour));
}

/** The same, far enough from the sun to stay behind Pip's own cloud. */
const farHeap = (d, rnd, variant) => heap(d, rnd, variant, [ROSY, MAUVE]);

const farWisp = (d, rnd, variant) => wisp(d, rnd, variant, [ROSY, MAUVE]);

/** An obstacle: a plump little night cloud, as wide as the line has to go round. */
function round(d, radius, rnd) {
  const parts = [blob({ c: [0, radius * 0.45, -radius * 0.08], r: [radius * 0.68, radius * 0.72, radius * 0.66], seg: d.big }, DUSK)];
  const turn = rnd() * 6;
  for (let i = 0; i < 5; i++) {
    const a = turn + (i / 5) * Math.PI * 2;
    const r = radius * (i % 2 ? 0.4 : 0.48);
    const far = radius - r;
    parts.push(blob({ c: [Math.cos(a) * far, r * 0.56, Math.sin(a) * far], r: [r, r * 0.8, r], seg: d.mid }, DUSK));
  }
  return parts;
}

/** An obstacle: a long bank of night cloud, with heads of different heights. */
function hedge(d, length, half, rnd) {
  const parts = [blob({ c: [0, half * 0.3, 0], r: [length / 2 + half * 0.7, half * 0.66, half * 0.9], seg: d.big }, DUSK)];
  const count = Math.max(1, Math.round(length / (half * 1.6)));
  for (let i = 0; i <= count; i++) {
    const x = (i / count - 0.5) * length;
    const tall = half * (i % 2 ? 0.8 : 1.3 + rnd() * 0.2);
    const wide = i === 0 || i === count ? half : half * (i % 2 ? 0.84 : 1);
    parts.push(blob({ c: [x, half * 0.6, 0], r: [wide, tall, wide], seg: d.mid }, DUSK));
  }
  return parts;
}

/** Sparks of morning light along the edge of the board. */
function edgeMark(d, rnd) {
  return [disc({ x: 0, z: 0, rx: 0.065 + rnd() * 0.02, sides: 6, y: layer(2) + 0.002, glow: 0.4 }, '#ffd36a')];
}

export default createPlace({
  background: 0xc98fbe,
  glow: 0.5,
  look: { floor: 'light', mist: { color: '#eccbe4', strength: 0.35, grey: 0.15 } },
  // Sky between the clouds around, rose where the lights fly.
  ground: { around: ['#cf8cb6', '#dd9cb8'], board: ['#de95ae', '#e39cb1'] },
  paint: dawn,
  edge: { gap: 0.62, make: edgeMark },
  flat: sky,
  // Few and darker, with open sky round his cloud and behind the name.
  home: {
    dim: 0.66,
    flat: homeSky,
    seat: homeSeat,
    props: [
      { make: farHeap, variants: 2, large: true, shade: 0.8, at: [[-5.4, -2.9, 1], [-5.2, 1.7, 0.9], [6.8, -3.3, 0.8], [-3.6, -4.2, 0.7], [4.4, -4.3, 0.6], [-4.8, 5.8, 0.95], [5.4, 6.8, 0.9], [-1.6, 8.8, 0.9]] },
      { make: farHeap, variants: 2, large: true, shade: 0.8, extra: true, at: [[-9.2, -1.2, 1.3], [9.6, 0.8, 1.1], [-8.6, 7.8, 1.3], [8.8, 11.4, 1.2], [-4.2, 12.4, 1.1], [2.6, 12, 0.9], [-7.6, 16.2, 1.2], [1.8, 17, 1]] },
      { make: farWisp, variants: 2, shade: 0.4, at: [[2.6, 4.6, 0.8], [-2.9, 5.2, 0.7], [1.1, 9.8], [-3.4, 10, 0.9], [3.8, 9.2, 0.8]] },
    ],
  },
  props: [
    {
      make: heap, variants: 2, large: true, shade: 1.1, at: [
        [-2.55, -8.0, 0.9], [2.6, -8.05, 0.9], [-5.3, -6.3, 1.15], [5.6, -6.7, 1], [-6.2, -3.8, 1], [6.3, -2.2, 1.1],
        [-6.0, 1.4, 1.05], [6.4, 0.9, 0.9], [-5.98, 6.92, 1.2], [6.6, 7.0, 1.15], [0.2, 9.9, 1.3],
      ],
    },
    // Further out: only a wide screen sees these.
    { make: heap, variants: 2, large: true, shade: 1.1, extra: true, at: [[-8.8, -7.6, 1.5], [8.8, -7.9, 1.6], [-9.6, -0.4, 1.4], [9.6, 1.6, 1.3], [8.8, 8.9, 1.5], [-6.6, 9.7, 1.4], [4.4, 10.3, 1.2]] },
    { make: wisp, variants: 2, shade: 0.5, extra: true, at: [[-4.9, -0.4], [4.85, -3.9], [-4.95, -5.4, 0.8], [4.9, 2.2], [-4.85, 3.2, 0.9], [4.7, 6.1], [-2.3, 9.0, 1.5], [2.9, 9.0, 1.5], [-7.6, -5.6, 1.3], [7.8, 5.8, 1.2]] },
  ],
  round,
  hedge,
  largeRocks: true,
});
