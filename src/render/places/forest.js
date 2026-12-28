/**
 * @file The mushroom wood: a purple floor with moss and ferns, giant mushrooms
 * with glowing caps around the board, drifting spores and a snail. Levels 51 to 70.
 *
 * What blocks a line is a low toadstool in one pale orchid colour with cream
 * spots, so that it is never taken for decoration or for one of the four lights.
 */

import { blob, cyl, ring, soft } from '../engine/geo.js';
import { createPlace } from './kit.js';
import { disc, grouped, layer, polygon, random, tuft } from './shapes.js';

const STEM = '#f3e3d6';
const SPOT = '#fff6e8';
/** Caps of the giants: magenta, turquoise, apricot, violet. */
const CAPS = ['#ee6fbc', '#35c9c0', '#ffac62', '#9b86f5'];
const BLOCK = '#dc9fe0';
const BLOCK_UNDER = '#7b4f9e';

/** A cap: a dome with a flat underside. */
const dome = (v, u) => {
  if (u.y < 0) v.y *= 0.2;
};

/** A cap is seen from above: more corners around and fewer rings make it round for the same price. */
const capSeg = (d, seg) => {
  if (d.large) return seg === d.big ? [seg[0], 6] : seg;
  return d.rich ? [seg[0] + 3, seg[1] - 2 > 4 ? seg[1] - 2 : 4] : seg;
};

/** Spots on a cap of radius `r` and height `tall` whose rim is at height `at`. */
function spots(d, [x, at, z], r, tall, list, colour, glow) {
  return list.map(([a, out, size]) => {
    const lift = Math.sqrt(Math.max(0, 1 - out * out));
    return blob({
      c: [x + Math.cos(a) * out * r, at + lift * tall * 0.96, z + Math.sin(a) * out * r],
      r: [r * size, r * size * 0.45, r * size], seg: d.tiny,
    }, colour, glow);
  });
}

/** A giant mushroom: a thick stem and a wide cap that gives light. */
function giant(d, rnd, variant) {
  const colour = CAPS[variant % CAPS.length];
  const lean = (rnd() - 0.5) * 0.24;
  const turn = rnd() * 6;
  const parts = [
    cyl({ c: [0, 0.55, 0], r: 0.3, top: 0.19, len: 1.1, sides: d.sides, rot: [0, 0, -lean * 0.6] }, soft(STEM), 0.12),
    ring({ c: [lean * 0.4, 0.8, 0], radius: 0.23, tube: 0.05, rot: [Math.PI / 2, 0, 0], seg: d.ring }, soft(STEM)),
    blob({ c: [lean, 1.12, 0], r: [1.04, 0.14, 1.04], seg: d.mid }, soft('#c9b2e8'), 0.2),
    blob({ c: [lean, 1.2, 0], r: [1.12, 0.72, 1.12], seg: capSeg(d, d.big), shape: dome }, soft(colour), 0.34),
  ];
  const on = [[turn, 0, 0.17], [turn + 0.6, 0.62, 0.15], [turn + 2.5, 0.7, 0.12], [turn + 4.2, 0.58, 0.16], [turn + 5.3, 0.78, 0.09]];
  return [...parts, ...spots(d, [lean, 1.2, 0], 1.12, 0.72, d.rich ? on : on.slice(0, 3), SPOT, 0.55)];
}

/** Three small glowing mushrooms together. */
function cluster(d, rnd, variant) {
  const colour = soft(CAPS[(variant + 1) % CAPS.length]);
  return [[-0.22, 0.05, 0.25, 0.34], [0.2, -0.12, 0.19, 0.24], [0.14, 0.27, 0.14, 0.15]].flatMap(([x, z, r, h]) => [
    cyl({ c: [x, h / 2, z], r: r * 0.34, top: r * 0.26, len: h, sides: Math.min(6, d.sides) }, soft(STEM), 0.15),
    blob({ c: [x, h, z], r: [r, r * 0.78, r], seg: capSeg(d, d.mid), shape: dome }, colour, 0.5),
    ...spots(d, [x, h, z], r, r * 0.78, [[rnd() * 6, 0.45, 0.2]], SPOT, 0.6),
  ]);
}

/** A snail with its house, on the way across the floor. */
function snail(d) {
  const skin = soft('#c9d98a');
  const parts = [
    blob({ c: [0, 0.1, 0.02], r: [0.55, 0.12, 0.2], seg: d.big }, skin),
    blob({ c: [-0.45, 0.24, 0.02], r: [0.19, 0.22, 0.18], seg: d.mid }, skin),
    blob({ c: [0.14, 0.42, 0], r: [0.34, 0.34, 0.21], seg: d.big }, soft('#e9a06a')),
    ring({ c: [0.14, 0.42, 0.2], radius: 0.19, tube: 0.036, seg: d.ring }, soft('#a65f48')),
    ring({ c: [0.17, 0.4, 0.21], radius: 0.075, tube: 0.033, seg: d.ring }, soft('#a65f48')),
  ];
  for (const side of [-0.09, 0.09]) {
    parts.push(
      cyl({ c: [-0.55, 0.48, side], r: 0.022, len: 0.24, sides: 4, rot: [side, 0, 0.3] }, skin),
      blob({ c: [-0.59, 0.61, side * 1.25], r: [0.055, 0.055, 0.055], seg: d.small }, '#ffffff'),
      blob({ c: [-0.6, 0.62, side * 1.25 + 0.045], r: [0.028, 0.03, 0.02], seg: d.tiny }, '#173f45'),
    );
  }
  return parts;
}

/** [x, z, size, the way it points] of each fern, all off the board. */
const FERNS = [
  [-4.7, -5.6, 1.3, -0.7], [3.9, -6.3, 1, 0.8], [-4.8, 2.6, 0.85, -1.5], [4.8, -0.6, 0.9, 1.5], [4.6, 7.3, 1.2, 2.3],
  [-4.4, 7.7, 1.2, -2.4], [-0.6, 8.6, 1, 3], [-7, -1.6, 1.4, -1.2], [7, 2.2, 1.4, 1.3], [-6.6, 8, 1.2, -2], [7.2, -5.6, 1.3, 0.9],
];

/** A fern leaf flat on the floor: a bent stalk with round leaflets, smaller towards the tip. */
function fern([x, z, size, turn]) {
  const ahead = [Math.sin(turn), -Math.cos(turn)];
  const side = [-ahead[1], ahead[0]];
  const at = (along, out) => {
    const bend = along * along * 0.25;
    return [x + (ahead[0] * along + side[0] * (out + bend)) * size, z + (ahead[1] * along + side[1] * (out + bend)) * size];
  };
  const leaf = (along, out, long, towards, colour) => {
    const [px, pz] = at(along, out);
    return disc({ x: px, z: pz, rx: long * size, rz: long * size * 0.42, turn: Math.atan2(-towards[1], towards[0]), sides: 8, y: layer(1) }, colour);
  };
  const parts = [polygon([at(0, -0.035), at(1.15, 0), at(0, 0.035)], '#3a9a94', layer(2))];
  for (let i = 0; i < 5; i++) {
    const along = 0.16 + i * 0.2;
    const long = 0.19 - i * 0.022;
    for (const hand of [-1, 1]) {
      const towards = [side[0] * hand + ahead[0] * 0.7, side[1] * hand + ahead[1] * 0.7];
      parts.push(leaf(along + long * 0.5, hand * long * 0.85, long, towards, i % 2 ? '#237d83' : '#2b8c8b'));
    }
  }
  return grouped(x, z, [...parts, leaf(1.2, 0, 0.11, ahead, '#2b8c8b')]);
}

const onBoard = (x, z) => Math.abs(x) < 4.3 && Math.abs(z) < 5.5;

/** Moss, and spores that give light. On the board only quiet moss. */
function litter(d) {
  const rnd = random(61);
  const parts = [];
  const tufts = d.rich ? 190 : 70;
  for (let i = 0; i < tufts; i++) {
    const x = (rnd() - 0.5) * 21;
    const z = (rnd() - 0.5) * 22;
    if (!onBoard(x, z)) parts.push(...tuft({ x, z, size: 0.2 + rnd() * 0.15, turn: (rnd() - 0.5) * 0.5 }, '#70529f'));
  }
  for (let i = 0; i < 14; i++) {
    const x = (rnd() - 0.5) * 7;
    const z = (rnd() - 0.5) * 9.4;
    parts.push(...tuft({ x, z, size: 0.15, turn: (rnd() - 0.5) * 0.5 }, '#63468f'));
  }
  const spores = d.rich ? 90 : 36;
  for (let i = 0; i < spores; i++) {
    const x = (rnd() - 0.5) * 18;
    const z = (rnd() - 0.5) * 19;
    if (onBoard(x, z)) continue;
    const r = 0.035 + rnd() * 0.045;
    parts.push(disc({ x, z, rx: r, sides: 6, y: layer(2), glow: 0.9 }, i % 2 ? '#74f0d8' : '#ff9ade'));
  }
  return parts;
}

/**
 * The cap of one toadstool that blocks, around (x, z), darker along its rim.
 * `seg` is how round it is, `on` where its spots are: an obstacle casts a
 * shadow, so every triangle here counts twice.
 */
function toadstool(d, x, z, r, tall, seg, on) {
  const at = tall * 0.45;
  const paint = { dark: BLOCK, light: BLOCK, masks: [{ color: BLOCK_UNDER, w: (px, py) => (py < at + tall * 0.06 ? 1 : 0) }] };
  return [
    blob({ c: [x, at, z], r: [r, tall * 0.8, r], seg: capSeg(d, seg), shape: dome }, paint, 0.14),
    ...spots(d, [x, at, z], r, tall * 0.8, on, SPOT, 0.3),
  ];
}

/** The short stem that shows under the front of a cap. */
const foot = (x, z, r, height) => cyl({ c: [x, height / 2, z], r: r * 0.62, top: r * 0.52, len: height, sides: 6 }, soft(STEM));

/** An obstacle: one toadstool as wide as the line has to go round. */
function round(d, radius, rnd) {
  const turn = rnd() * 6;
  const tall = radius * 0.82;
  const a = rnd() * 6;
  const small = radius * 0.3;
  const far = radius - small;
  return [
    foot(0, 0, radius, tall * 0.45),
    ...toadstool(d, 0, 0, radius, tall, d.big, [[turn, 0.1, 0.2], [turn + 2.2, 0.66, 0.16], [turn + 4.4, 0.66, 0.13]]),
    ...toadstool(d, Math.cos(a) * far, Math.sin(a) * far, small, small * 1.9, d.small, []),
  ];
}

/** An obstacle: toadstools shoulder to shoulder, so that no line gets through. */
function hedge(d, length, half, rnd) {
  const count = Math.max(1, Math.ceil(length / (half * 1.4)));
  const parts = [cyl({ c: [0, half * 0.2, 0], r: half * 0.85, len: length, axis: 'x', sides: 6 }, soft(BLOCK_UNDER))];
  for (let i = 0; i <= count; i++) {
    const x = (i / count - 0.5) * length;
    const low = i % 2 === 1;
    const on = low ? [] : [[rnd() * 6, 0.35, 0.22]];
    parts.push(...toadstool(d, x, 0, half * (low ? 0.92 : 1.04), half * (low ? 1 : 1.35), d.mid, on));
  }
  return parts;
}

/** Marks along the edge of the board: a tiny light in the moss. */
function edgeMark(d, rnd) {
  const r = 0.06 + rnd() * 0.02;
  return [disc({ x: 0, z: 0, rx: r, sides: 7, y: layer(2), glow: 0.5 }, '#8fdccf')];
}

/** [x, z, scale] of the giants: a ring around the board, more for a wide screen. */
const GIANTS = [
  [-3.9, -7.1, 1.05], [-0.9, -8.4, 1.3], [1.7, -7.7, 0.8], [5.28, -6.72, 1.15], [-6.1, -4.3, 1.3], [5.9, -2.2, 1.05],
  [-5.75, 1.2, 0.95], [5.85, 3.9, 1.2], [-6.3, 5.5, 1.1], [5.6, 8.4, 1.05],
  [-8.8, -0.8, 1.5], [8.9, 0.8, 1.45], [-8.4, -7.8, 1.5], [8.6, -6.2, 1.35], [-8.8, 6.8, 1.3], [8.8, 6.6, 1.3],
];

/** Painted light of the caps on the floor around them. */
const pools = GIANTS.slice(0, 10).map(([x, z, scale], i) => [x * 0.93, z * 0.93, 2.6 * scale, CAPS[i % CAPS.length], 0.24]);

export default createPlace({
  background: 0x1d1140,
  glow: 1,
  look: { floor: 'dark', mist: { color: '#120a2b', strength: 0.35, grey: 0.15 } },
  ground: { around: ['#2b1a52', '#362260'], board: ['#4b3479', '#553c84'] },
  pools,
  edge: { gap: 0.62, make: edgeMark },
  flat: (d) => [...FERNS.flatMap(fern), ...litter(d)],
  home: { dim: 0.72, litter: { make: cluster, variants: 4, shade: 0.45 } },
  props: [
    // One variant per colour: the number of a giant is its place in GIANTS.
    { make: giant, variants: 4, large: true, shade: 0.9, at: GIANTS },
    {
      make: cluster, variants: 4, shade: 0.55, spin: true, at: [
        [-4.75, -3.9], [4.75, -4.2], [-4.75, -0.9, 0.9], [4.75, 1.9], [-4.8, 4.5, 0.85], [4.7, 6, 1.05],
        [-1.2, 7.4, 1.1], [1.3, 8.7, 1.2], [-4.4, 8.9, 1.15], [2.2, -6.6, 0.8], [-2.4, -6.3, 0.9],
      ],
    },
    { make: cluster, variants: 4, shade: 0.55, spin: true, extra: true, at: [[-6.9, -7], [6.8, -4.4, 1.2], [-7.1, 3.4, 1.2], [7, 7.4], [3.4, -9.4, 1.1], [-7.4, -2.8]] },
    { make: snail, shade: 0.55, at: [[2.8, 6.65, 1.15, -0.25]] },
  ],
  round,
  hedge,
  largeRocks: true,
});
