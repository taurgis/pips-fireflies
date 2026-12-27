/**
 * @file The village roofs at night: the lights fly over one big roof of red
 * tiles, with the dark street around it and other roofs, lit arched windows,
 * chimneys and two sleeping cats beyond. Levels 121 to 150.
 */

import { blob, cyl, ring, slab, soft } from '../engine/geo.js';
import { createPlace } from './kit.js';
import { disc, flatMesh, layer, polygon, random } from './shapes.js';
import { Color } from 'three';

const PLASTER = '#f2dfc4';
const STONE = '#dccbb6';
const SLATE = '#4b4a78';
const POT = '#e8895c';
/** The stone of the chimneys that are in the way: pale and cool, on warm red. */
const GREY = ['#c3c0dc', '#a6a2c8'];
const FRAME = '#f6e3c2';
/** Warm window light. Round or arched only: a square is a firefly's shape. */
const LIT = '#ffcf6b';

/** [x1, z1, x2, z2, tiles, scallop line, house front] of the roofs around the big one. */
const DUSK = ['#57528f', '#454078', '#b98f86'];
const PLUM = ['#874568', '#6d3355', '#c9a88f'];
const RUST = ['#a85a4a', '#8a4038', '#9a93b4'];
const ROOFS = [
  [-6.9, -8.4, -2.1, -6.1, ...DUSK], [-1.6, -9.6, 1.8, -7.0, ...RUST], [2.3, -8.3, 7.2, -5.95, ...PLUM],
  [-6.4, 5.62, -0.8, 7.9, ...DUSK], [-0.35, 6.15, 3.5, 8.8, ...PLUM], [3.95, 5.7, 7.8, 8.0, ...DUSK],
  [4.55, -5.2, 8.1, -2.2, ...DUSK], [4.7, -1.2, 7.8, 2.1, ...PLUM], [4.55, 3.1, 8.5, 4.75, ...RUST],
  [-8.1, -5.1, -4.55, -1.6, ...PLUM], [-7.9, -0.6, -4.7, 2.3, ...RUST], [-8.4, 3.3, -4.55, 4.8, ...PLUM],
  [8.7, -7.4, 13.5, -3.4, ...RUST], [8.6, -2.6, 13.5, 1.2, ...DUSK], [9.1, 2.2, 13.5, 6.6, ...PLUM], [8.4, 7.8, 13.5, 12, ...RUST],
  [-13.5, -8.2, -8.6, -5.8, ...RUST], [-13.5, -4.9, -8.7, -0.6, ...DUSK], [-13.5, 0.4, -8.5, 4.4, ...PLUM], [-13.5, 5.6, -7, 9.6, ...RUST],
  [-5.4, -13, -0.2, -10.5, ...PLUM], [0.6, -12.6, 6.4, -10.1, ...DUSK], [-5.8, 9.6, 0.2, 12.4, ...RUST], [1.2, 9.9, 7.4, 12.6, ...DUSK],
];
/** How tall the house front under a roof shows. */
const WALL = 0.62;

/** A rectangle that lies flat. */
const rect = (x1, z1, x2, z2, colour, y, glow) => polygon([[x1, z2], [x2, z2], [x2, z1], [x1, z1]], colour, y, glow);

/** A flat strip of `width` along `points`, listed from left to right. */
function strip(points, width, colour, y) {
  const shade = new Color(colour);
  const at = [];
  const index = [];
  points.forEach(([x, z], i) => {
    const [ax, az] = points[Math.max(0, i - 1)];
    const [bx, bz] = points[Math.min(points.length - 1, i + 1)];
    const long = Math.hypot(bx - ax, bz - az) || 1;
    const nx = ((bz - az) / long) * (width / 2);
    const nz = (-(bx - ax) / long) * (width / 2);
    at.push([x + nx, z + nz], [x - nx, z - nz]);
    if (i) {
      const a = (i - 1) * 2;
      index.push(a, a + 1, a + 3, a, a + 3, a + 2);
    }
  });
  return flatMesh(at, at.map(() => shade), index, y);
}

/** One row of round tile ends from x1 to x2, each `wide` and hanging `deep`. */
function scallops(x1, x2, z, wide, deep, parts, offset) {
  const points = [];
  for (let start = x1 - offset * wide; start < x2; start += wide) {
    for (let i = points.length ? 1 : 0; i <= parts; i++) {
      const x = start + (i / parts) * wide;
      if (x >= x1 && x <= x2) points.push([x, z + Math.sin((i / parts) * Math.PI) * deep]);
    }
  }
  return points;
}

/** Rows of tiles over a roof. */
function tiles(d, [x1, z1, x2, z2], colour, wide, width, y) {
  const parts = [];
  const tall = wide * 0.82;
  const segments = d.rich ? 4 : 3;
  for (let row = 1; row * tall < z2 - z1 - tall * 0.4; row++) {
    const points = scallops(x1, x2, z1 + row * tall - wide * 0.15, wide, wide * 0.3, segments, row % 2 ? 0.5 : 0);
    if (points.length > 1) parts.push(strip(points, width, colour, y));
  }
  return parts;
}

/** A window with a round top, on the ground: `z` is its sill. */
function arched(x, z, half, high, colour, y, glow = 0) {
  const points = [[x - half, z], [x + half, z]];
  for (let i = 0; i <= 6; i++) {
    const a = (i / 6) * Math.PI;
    points.push([x + Math.cos(a) * half, z - high + half - Math.sin(a) * half]);
  }
  return polygon(points, colour, y, glow);
}

/** One neighbouring house: its shadow in the street, its roof and its lit front. */
function house(d, [x1, z1, x2, z2, colour, line, front], rnd, windowed = true) {
  const parts = [
    rect(x1 + 0.2, z1 + 0.25, x2 + 0.28, z2 + WALL + 0.22, '#1a1533', layer(0)),
    rect(x1 + 0.12, z2, x2 - 0.12, z2 + WALL, front, layer(1)),
    rect(x1, z1, x2, z2, colour, layer(1)),
    // The ridge along the top, and the gutter above the front.
    rect(x1, z1, x2, z1 + 0.16, line, layer(2)),
    rect(x1, z2 - 0.1, x2, z2, '#332c58', layer(2)),
    ...(d.rich ? tiles(d, [x1, z1, x2, z2], line, 0.72, 0.065, layer(2)) : []),
  ];
  const windows = windowed ? Math.max(1, Math.floor((x2 - x1 - 0.5) / 1.1)) : 0;
  for (let i = 0; i < windows; i++) {
    const x = x1 + ((i + 0.5) / windows) * (x2 - x1);
    const lit = rnd() < 0.72;
    parts.push(arched(x, z2 + WALL - 0.06, 0.22, 0.52, FRAME, layer(1) + 0.001));
    parts.push(arched(x, z2 + WALL - 0.1, 0.16, 0.43, lit ? LIT : '#3a3766', layer(2), lit ? 0.75 : 0));
  }
  return parts;
}

/** The big roof the lights fly over: quiet rows of tiles, so that lines read. */
const bigRoof = (d) => [
  ...tiles(d, [-3.96, -5.45, 3.96, 5.2], '#5a2434', 0.8, 0.055, layer(0)),
  // The gutter around it.
  ...[[-4.34, -5.5, -4.14, 5.45], [4.14, -5.5, 4.34, 5.45], [-4.34, -5.62, 4.34, -5.42], [-4.34, 5.3, 4.34, 5.5]]
    .map(([x1, z1, x2, z2], i) => rect(x1, z1, x2, z2, '#6c689c', layer(i < 2 ? 1 : 2))),
];

function village(d) {
  const rnd = random(41);
  const parts = ROOFS.flatMap((roof) => house(d, roof, rnd));
  // Cobbles in the streets, seen between the houses.
  const cobbles = d.rich ? 130 : 45;
  for (let i = 0; i < cobbles; i++) {
    const x = (rnd() - 0.5) * 24;
    const z = (rnd() - 0.5) * 24;
    const roofed = ROOFS.some(([x1, z1, x2, z2]) => x > x1 - 0.2 && x < x2 + 0.3 && z > z1 - 0.2 && z < z2 + WALL + 0.2);
    if (roofed || (Math.abs(x) < 4.5 && Math.abs(z) < 5.7)) continue;
    parts.push(disc({ x, z, rx: 0.14, rz: 0.1, turn: rnd() * 3, sides: 6, y: layer(0) }, '#534a80'));
  }
  return [...bigRoof(d), ...parts];
}

/** The roofs around Pip on the start screen; the big one under him is `homeRoof`. */
const AROUND = [
  [-7.8, -4.5, -3.7, -2.7, ...DUSK], [-3.2, -4.55, 0.3, -3.1, ...RUST], [0.9, -4.5, 4.7, -2.8, ...PLUM], [5.2, -4.3, 9.4, -2.3, ...DUSK],
  [-8, -1.7, -3.7, 1.3, ...PLUM], [3.7, -1.6, 7.5, 1.4, ...RUST], [8, -0.9, 11.4, 2.4, ...DUSK],
  [-7.6, 3.2, -3.1, 5.4, ...DUSK], [3.1, 3.3, 7.7, 5.5, ...PLUM], [8.3, 3.7, 11.4, 6.4, ...RUST],
  [-4.6, 7.2, -0.3, 9.4, ...PLUM], [0.2, 7.5, 4.8, 9.7, ...DUSK], [-9.4, 8, -5.2, 11, ...RUST], [5.4, 7.6, 10, 10.4, ...DUSK],
  [-3.2, 10.8, 2.6, 13.2, ...RUST], [3.3, 11.4, 8, 13.8, ...PLUM], [-6, 14.6, -0.4, 17, ...DUSK], [0.4, 15, 6, 17.4, ...RUST],
];
/** In front of his feet, a roof with no window. */
const BELOW = [-2.6, 3.9, 2.5, 5.9, ...RUST];

/** The wide roof whose ridge Pip sits on: the far side in shade, rows of tiles towards us. */
function homeRoof(d) {
  const [x1, x2, far, ridge, near] = [-3.1, 3.1, -1.5, -0.2, 2.1];
  const ends = Array.from({ length: 17 }, (_, i) => x1 + 0.19 + i * 0.367);
  return [
    rect(x1 + 0.2, far + 0.25, x2 + 0.28, near + WALL + 0.22, '#1a1533', layer(0)),
    // The front of the house, with windows only far to the sides.
    rect(x1 + 0.12, near, x2 - 0.12, near + WALL, '#9a93b4', layer(1)),
    ...[-2.55, 2.55].flatMap((x) => [arched(x, near + WALL - 0.06, 0.22, 0.52, FRAME, layer(1) + 0.001), arched(x, near + WALL - 0.1, 0.16, 0.43, LIT, layer(2), 0.75)]),
    rect(x1, far, x2, ridge, '#5c2632', layer(1)),
    rect(x1, ridge, x2, near, '#86404a', layer(1)),
    ...tiles(d, [x1, far - 0.2, x2, ridge], '#4a1c2a', 0.62, 0.05, layer(2)),
    ...tiles(d, [x1, ridge + 0.15, x2, near], '#62293a', 0.62, 0.055, layer(2)),
    rect(x1, ridge - 0.08, x2, ridge + 0.08, '#a4606a', layer(2) + 0.001),
    ...ends.map((x) => disc({ x, z: ridge, rx: 0.17, rz: 0.12, sides: 9, y: layer(2) + 0.002 }, '#b87078')),
    rect(x1, near - 0.1, x2, near + 0.02, '#6c689c', layer(2) + 0.002),
  ];
}

function homeRoofs(d) {
  const rnd = random(47);
  return { own: [...AROUND.flatMap((roof) => house(d, roof, rnd)), ...house(d, BELOW, rnd, false), ...homeRoof(d)] };
}

/** A round pot on a chimney, with its dark mouth. */
function pot(d, x, y, z, r) {
  return [
    cyl({ c: [x, y + r * 0.9, z], r: r * 0.95, top: r * 0.75, len: r * 1.8, sides: d.sides }, soft(POT)),
    cyl({ c: [x, y + r * 1.85, z], r, len: r * 0.35, sides: d.sides }, soft(POT)),
    cyl({ c: [x, y + r * 2.04, z], r: r * 0.6, len: 0.02, sides: d.sides }, '#3a2440'),
  ];
}

/** A brick chimney beside a roof, with two pots. */
function chimney(d, rnd, variant) {
  const brick = soft(['#c9685a', '#d99a78', '#a9748c'][variant]);
  const tall = 0.75 + rnd() * 0.25;
  return [
    slab({ c: [0, tall / 2, 0], size: [0.78, tall, 0.5] }, brick),
    slab({ c: [0, tall + 0.07, 0], size: [0.94, 0.14, 0.66] }, soft(STONE)),
    ...pot(d, -0.2, tall + 0.14, 0, 0.13),
    ...pot(d, 0.2, tall + 0.14, 0, 0.13),
  ];
}

/** A little house that looks out of a roof, with a lit window. */
function dormer(d, rnd, variant) {
  const wall = soft([PLASTER, '#cfc2e8', '#f4c9a8'][variant]);
  const roof = soft(variant === 1 ? '#a8505a' : SLATE);
  const face = (half, high, colour, z, glow) => arched(0, 0, half, high, colour, 0, glow)
    .rotateX(Math.PI / 2).translate(0, 0.12, z);
  return [
    slab({ c: [0, 0.35, 0], size: [0.86, 0.7, 0.6] }, wall),
    cyl({ c: [0, 0.89, 0], r: 0.6, len: 0.6, axis: 'z', sides: 3, rot: [0, 0, Math.PI] }, wall),
    slab({ c: [-0.27, 1.02, 0.02], size: [0.72, 0.11, 0.8], rot: [0, 0, 0.62] }, roof),
    slab({ c: [0.27, 1.02, 0.02], size: [0.72, 0.11, 0.8], rot: [0, 0, -0.62] }, roof),
    face(0.27, 0.66, FRAME, 0.305, 0),
    face(0.2, 0.55, LIT, 0.315, rnd() < 0.85 ? 0.8 : 0.35),
    slab({ c: [0, 0.42, 0.33], size: [0.04, 0.5, 0.02] }, FRAME),
    slab({ c: [0, 0.4, 0.33], size: [0.38, 0.04, 0.02] }, FRAME),
  ];
}

/** A cat that sleeps curled up. */
function cat(d, rnd, variant) {
  const fur = soft(['#b9b3cf', '#f0c090'][variant]);
  const parts = [
    blob({ c: [0, 0.2, 0], r: [0.42, 0.24, 0.32], seg: d.big }, fur),
    blob({ c: [-0.3, 0.27, 0.22], r: [0.23, 0.2, 0.19], seg: d.mid }, fur),
    ring({ c: [0.06, 0.08, 0.04], radius: 0.4, tube: 0.075, rot: [Math.PI / 2, 0, 0.5], seg: d.ring, arc: 2.3 }, fur),
  ];
  for (const side of [-1, 1]) {
    parts.push(cyl({ c: [-0.3 + side * 0.14, 0.49, 0.2], r: 0.1, top: 0.001, len: 0.18, sides: 4, rot: [0, 0, -side * 0.3] }, fur));
    parts.push(slab({ c: [-0.3 + side * 0.09, 0.31, 0.412], size: [0.09, 0.028, 0.02] }, '#2c2446'));
  }
  return parts;
}

function streetLamp(d) {
  const iron = soft('#39366a');
  return [
    cyl({ c: [0, 0.5, 0], r: 0.07, top: 0.045, len: 1, sides: Math.min(6, d.sides) }, iron),
    blob({ c: [0, 1.17, 0], r: [0.22, 0.23, 0.22], seg: d.mid }, '#ffdd8a', 0.9),
    blob({ c: [0, 1.42, 0], r: [0.07, 0.06, 0.07], seg: d.tiny }, iron),
  ];
}

/** The village tower with its round clock, far at the top. */
function tower(d) {
  const front = (r, colour, y, z, glow) => disc({ x: 0, z: 0, rx: r, sides: 14, y: 0, glow }, colour)
    .rotateX(Math.PI / 2).translate(0, y, z);
  return [
    cyl({ c: [0, 0.75, 0], r: 0.62, top: 0.55, len: 1.5, sides: d.sides }, soft(PLASTER)),
    cyl({ c: [0, 1.95, 0], r: 0.74, top: 0.001, len: 0.95, sides: d.sides }, soft('#a8505a')),
    blob({ c: [0, 2.48, 0], r: [0.09, 0.09, 0.09], seg: d.tiny }, LIT, 0.6),
    front(0.36, '#8a5a68', 1.05, 0.6, 0),
    front(0.29, '#fff3c8', 1.05, 0.615, 0.6),
    slab({ c: [0, 1.14, 0.63], size: [0.05, 0.2, 0.02] }, '#2c2446'),
    slab({ c: [0.07, 1.05, 0.63], size: [0.15, 0.05, 0.02] }, '#2c2446'),
  ];
}

/** An obstacle: a wide round chimney of pale stones, as wide as the line has to go round. */
function round(d, radius, rnd) {
  const high = 0.5 + radius * 0.2;
  const sides = d.sides + 2;
  const course = (i) => cyl({ c: [0, (high * (i + 0.5)) / 3, 0], r: radius * 0.86 + (i % 2) * radius * 0.04, len: high / 3, sides }, soft(GREY[i % 2]));
  const parts = [
    course(0), course(1), course(2),
    // A rim around a sooty top, so that it is a chimney and not a drum.
    cyl({ c: [0, high + 0.06, 0], r: radius, len: 0.12, sides }, soft(GREY[0])),
    cyl({ c: [0, high + 0.13, 0], r: radius * 0.66, len: 0.04, sides }, '#3f3560'),
  ];
  const turn = rnd() * 6;
  for (let i = 0; i < 2; i++) {
    const a = turn + i * Math.PI;
    parts.push(...pot(d, Math.cos(a) * radius * 0.32, high + 0.14, Math.sin(a) * radius * 0.32, radius * 0.24));
  }
  return parts;
}

/** An obstacle: a long chimney wall with a row of pots. */
function hedge(d, length, half) {
  const high = 0.55;
  const parts = [
    slab({ c: [0, high / 4, 0], size: [length, high / 2, half * 1.8] }, soft(GREY[0])),
    slab({ c: [0, (high * 3) / 4, 0], size: [length, high / 2, half * 1.84] }, soft(GREY[1])),
    slab({ c: [0, high + 0.06, 0], size: [length, 0.12, half * 2] }, soft(GREY[0])),
  ];
  for (const x of [-length / 2, length / 2]) {
    parts.push(cyl({ c: [x, high / 2, 0], r: half * 0.92, len: high, sides: d.sides }, soft(GREY[0])));
    parts.push(cyl({ c: [x, high + 0.06, 0], r: half, len: 0.12, sides: d.sides }, soft(GREY[0])));
  }
  const count = Math.max(2, Math.round(length / 0.55) + 1);
  for (let i = 0; i < count; i++) parts.push(...pot(d, (i / (count - 1) - 0.5) * length, high + 0.12, 0, half * 0.5));
  return parts;
}

/** Ridge tiles along the edge of the board. */
function edgeMark(d, rnd) {
  return [disc({ x: 0, z: 0, rx: 0.085 + rnd() * 0.012, sides: 7, y: layer(2) }, '#d99478')];
}

export default createPlace({
  background: 0x2b2450,
  glow: 0.85,
  look: { floor: 'dark', mist: { color: '#19152f', strength: 0.35, grey: 0.15 } },
  // Dark streets around, the warm red of the roof the lights fly over.
  ground: { around: ['#2b2450', '#332b5c'], board: ['#73303c', '#7d363f'] },
  // Light from the street lamps, and the last red of evening over the big roof.
  pools: [[-4.5, -5.7, 2.2, '#c07a55', 0.4], [4.55, 2.6, 2.2, '#c07a55', 0.45], [-4.5, 2.8, 2, '#c07a55', 0.4], [3.8, 5.6, 2, '#c07a55', 0.4], [0, -1, 6, '#b45648', 0.12]],
  edge: { gap: 0.62, make: edgeMark },
  flat: village,
  home: {
    dim: 0.8,
    flat: homeRoofs,
    // Around Pip: a chimney beside him, the tower and the lit windows further off.
    props: [
      { make: tower, shade: 0.9, at: [[-3.9, -4, 0.95]] },
      { make: dormer, variants: 3, shade: 0.65, at: [[-5.9, -3.3], [3.3, -3.7, 0.75], [6.6, -3.3, 0.9], [-6, -0.2], [5.8, -0.1], [-5.2, 4.3, 0.9], [5.4, 4.4, 0.9], [9.6, 0.6, 1.1], [-2.4, 8.3, 0.9], [2.6, 8.6, 0.85]] },
      { make: chimney, variants: 3, shade: 0.6, at: [[-2.85, -0.45, 0.95], [1.7, -3.7, 0.7], [-1.6, -3.9, 0.6], [4.4, -0.7, 0.75], [-4.4, 1, 0.7], [7, 1, 0.8], [-6.7, 4.4, 0.9], [6.8, 4.6, 0.9], [-0.2, 11.6, 0.8]] },
      { make: cat, variants: 2, shade: 0.45, at: [[3.8, 3.9, 0.95, -0.2], [-4.6, -0.9, 0.85, 0.3]] },
      { make: streetLamp, shade: 0.3, at: [[-3.4, 2.9, 0.85], [3.45, 2.8, 0.85], [8.1, 6.7], [-8.2, 6.2]] },
    ],
  },
  props: [
    { make: tower, shade: 0.9, at: [[0.1, -7.5]] },
    { make: dormer, variants: 3, shade: 0.65, at: [[-5.1, -6.9], [-2.9, -7.0, 0.9], [5.6, -6.9], [-6.1, -2.9], [6.2, 0.2], [-6.2, 3.9, 0.85], [-4.8, 7.4], [1.6, 7.6], [5.9, 6.8], [6.5, -4, 1.1], [10.9, -5, 1.3], [-10.9, -3, 1.3], [11.2, 3.8, 1.3], [-10.8, 7, 1.3]] },
    { make: chimney, variants: 3, shade: 0.6, at: [[-1.9, -6.35, 0.8], [2.0, -6.45, 0.75], [4.95, -5.9, 0.7], [6.7, -2.9], [-5.6, -4.2], [-5.9, 1.0], [-1.3, 7.3, 0.9], [4.6, 7.4, 0.85], [6.8, 4.0, 0.8], [-10, -7, 1.2], [10.4, -0.9, 1.2], [-11.3, 1.9, 1.2], [3.6, -11, 1.3]] },
    { make: cat, variants: 2, shade: 0.45, at: [[0.9, 6.3, 1.05, 0.15], [-4.9, -0.9, 0.9, -0.3]] },
    { make: streetLamp, shade: 0.3, extra: true, at: [[-4.5, -5.6], [4.55, 2.6], [-4.55, 2.85], [4.55, 5.6], [8.35, -3], [-8.4, -5.4], [8.4, 6.9]] },
  ],
  round,
  hedge,
});
