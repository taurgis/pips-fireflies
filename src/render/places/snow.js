/**
 * @file The snow: white drifts under the northern lights, a clearing of deeper
 * blue where the lights fly, firs, snowmen, an igloo and a cabin. Levels 101 to
 * 120.
 *
 * A light place, where added light cannot be seen: `glow` is low, so the lights
 * are painted. The snow of the clearing lies in the blue of the night, so that
 * white and yellow stand out, and whatever is in the way is dark.
 */

import { Color } from 'three';
import { blob, cyl, ramp, ring, slab, soft, tube } from '../engine/geo.js';
import { createPlace } from './kit.js';
import { disc, grouped, layer, polygon, random, stone } from './shapes.js';

const FIR = ['#124846', '#185041', '#0e3844'];
const SNOW = { dark: new Color('#c3d5f2'), light: new Color('#ffffff') };
const STONE = ['#313d5c', '#384261', '#2a3450'];
const WOOD = '#a96f4c';
const PRINT = '#8ea9d2';

/**
 * The northern lights, mirrored in the snow: [z, sway, waves per unit, phase,
 * width, colour].
 */
const AURORA = [
  [-7.5, 0.45, 0.55, 0.6, 1.5, '#1ad996'],
  [-9.3, 0.6, 0.4, 2.8, 1.7, '#8a5ce8'],
  [-6.0, 0.25, 0.7, 4.1, 1.0, '#2aaee6'],
  [8.0, 0.6, 0.45, 1.5, 1.7, '#c968d8'],
  [10.0, 0.5, 0.55, 5.2, 1.6, '#1ad996'],
].map(([z, sway, turn, phase, width, colour]) => ({ z, sway, turn, phase, width, colour: new Color(colour) }));

/** Paints the bands of light, and says how much the snow glows there. */
function aurora(x, z, colour, inside) {
  let glow = 0;
  for (const band of AURORA) {
    const middle = band.z + band.sway * Math.sin(x * band.turn + band.phase);
    const near = ramp(band.width, 0, Math.abs(z - middle));
    if (!near) continue;
    // Curtains: brighter and paler in turn along the band.
    // Slow waves only: the ground's grid is too coarse for narrow ones.
    const curtain = 0.78 + 0.22 * Math.sin(x * 1.3 + 1.5 * Math.sin(x * 0.55 + band.phase));
    const much = near * curtain * (1 - inside * 0.9);
    colour.lerp(band.colour, much);
    glow += much * 0.07;
  }
  return Math.min(0.12, glow);
}

/** [x, z, rx, rz] of the frozen puddles, off the board. */
const ICE = [[-6.6, 1.6, 1.3, 0.85], [6.6, -3.2, 1.1, 0.7], [1.7, 7.4, 1.25, 0.65]];

function ice() {
  return ICE.flatMap(([x, z, rx, rz], i) => {
    const turn = i * 0.9 - 0.7;
    const crack = (dx, dz, long, lean) => polygon([
      [x + dx, z + dz + 0.025], [x + dx + long, z + dz + lean], [x + dx, z + dz - 0.025],
    ], '#f2fbff', layer(2));
    return grouped(x, z, [
      disc({ x, z, rx: rx * 1.14, rz: rz * 1.18, turn, sides: 18, y: layer(0) }, '#8fb0dc'),
      disc({ x, z, rx, rz, turn, sides: 18, y: layer(1) }, '#56a8cc'),
      disc({ x: x + rx * 0.55, z: z + rz * 0.35, rx: rx * 0.62, rz: rz * 0.6, turn, sides: 14, y: layer(1) }, '#56a8cc'),
      disc({ x: x - rx * 0.28, z: z - rz * 0.35, rx: rx * 0.34, rz: rz * 0.12, turn: -0.3, y: layer(2) }, '#d8f5fa'),
      crack(-rx * 0.1, rz * 0.1, rx * 0.6, 0.18),
      crack(-rx * 0.1, rz * 0.1, -rx * 0.45, 0.26),
      crack(rx * 0.2, rz * 0.18, rx * 0.2, -0.3),
    ]);
  });
}

const onIce = (x, z) => ICE.some(([px, pz, rx, rz]) => Math.hypot((x - px) / (rx + 0.2), (z - pz) / (rz + 0.2)) < 1);

/** Little paws in the snow: somebody walked here before. */
function paws(from, to, count) {
  const along = Math.atan2(to[1] - from[1], to[0] - from[0]);
  return Array.from({ length: count }, (_, i) => {
    const side = i % 2 ? 0.17 : -0.17;
    const x = from[0] + ((to[0] - from[0]) * i) / count - Math.sin(along) * side;
    const z = from[1] + ((to[1] - from[1]) * i) / count + Math.cos(along) * side;
    const toes = [-0.6, 0, 0.6].map((a) => disc({
      x: x + Math.cos(along + a) * 0.15, z: z + Math.sin(along + a) * 0.15, rx: 0.035, sides: 6, y: layer(1),
    }, PRINT));
    return [disc({ x, z, rx: 0.085, sides: 8, y: layer(1) }, PRINT), ...toes];
  }).flat();
}

/** Sparkles in the snow, paw prints and frozen puddles. Little of it on the board. */
function ground(d) {
  const rnd = random(61);
  const parts = [...ice(), ...paws([6.8, 9.6], [4.6, 5.4], 9), ...paws([-6.8, -0.8], [-4.7, -4.4], 8)];
  for (let i = 0; i < (d.rich ? 200 : 60); i++) {
    const x = (rnd() - 0.5) * 19;
    const z = (rnd() - 0.5) * 21;
    const r = 0.022 + rnd() * 0.03;
    const onBoard = Math.abs(x) < 4.3 && Math.abs(z) < 5.5;
    if ((onBoard && i % 6) || onIce(x, z)) continue;
    parts.push(disc({ x, z, rx: r, sides: 6, y: layer(2), glow: 0.5 }, onBoard ? '#c9dbf5' : '#ffffff'));
  }
  return parts;
}

/** A fir in three tiers, snow on each. */
function fir(d, rnd, variant) {
  const green = soft(FIR[variant]);
  const sides = d.rich ? d.sides + 2 : d.sides;
  const parts = [cyl({ c: [0, 0.14, 0], r: 0.14, len: 0.28, sides: 5 }, soft('#7a5340'))];
  for (const [y, r, h] of [[0.2, 0.95, 0.85], [0.68, 0.74, 0.76], [1.14, 0.52, 0.68]]) {
    const turn = rnd() * 3;
    parts.push(cyl({ c: [0, y + h / 2, 0], r, top: 0.001, len: h, sides, rot: [0, turn, 0] }, green));
    // Snow lies on the branches, and on the tip.
    parts.push(cyl({ c: [0, y + h * 0.27, 0], r: r * 0.8, top: r * 0.73, len: h * 0.07, sides, rot: [0, turn, 0] }, soft('#8fb3c4')));
    parts.push(cyl({ c: [0, y + h * 0.8, 0], r: r * 0.45, top: 0.001, len: h * 0.44, sides, rot: [0, turn, 0] }, SNOW));
  }
  return parts;
}

/** A snowman with a scarf and a hat. */
function snowman(d, rnd, variant) {
  const scarf = soft(['#ef6f6c', '#35a9c4'][variant]);
  const parts = [
    blob({ c: [0, 0.4, 0], r: [0.48, 0.42, 0.48], seg: d.big }, SNOW),
    blob({ c: [0, 0.94, 0.02], r: [0.34, 0.31, 0.34], seg: d.big }, SNOW),
    ring({ c: [0, 0.73, 0.02], radius: 0.27, tube: 0.07, rot: [Math.PI / 2, 0, 0], seg: d.ring }, scarf),
    slab({ c: [0.14, 0.56, 0.39], size: [0.13, 0.34, 0.07], rot: [-0.45, 0, 0.18] }, scarf),
    cyl({ c: [0, 0.96, 0.47], r: 0.07, top: 0.001, len: 0.32, axis: 'z', sides: 6 }, soft('#ff9a3c')),
    cyl({ c: [0, 1.22, -0.02], r: 0.3, len: 0.05, sides: d.sides }, '#31406b'),
    cyl({ c: [0, 1.37, -0.02], r: 0.2, top: 0.18, len: 0.28, sides: d.sides }, '#31406b'),
  ];
  for (const s of [-1, 1]) {
    parts.push(blob({ c: [s * 0.12, 1.08, 0.3], r: [0.045, 0.055, 0.035], seg: d.tiny }, '#173f45'));
    parts.push(cyl({ c: [s * 0.62, 0.66, 0], r: 0.028, len: 0.5, sides: 4, rot: [0, 0, -s * 1.0] }, '#6b4a39'));
  }
  return parts;
}

/** An igloo, its round door warm from within. */
function igloo(d) {
  const lines = new Color('#7c9ad0');
  const white = new Color('#f4f8ff');
  const blocks = (x, y, z, nx, ny, nz, out) => {
    const row = Math.floor(y / 0.29);
    const along = Math.atan2(z, x) * 3.2 + (row % 2) * 0.5;
    const seam = Math.abs(y / 0.29 - row) < 0.16 || Math.abs(along - Math.round(along)) < 0.1;
    out.copy(seam ? lines : white);
  };
  const dome = (size, c, seg) => blob({
    c, r: size, seg,
    shape: (v) => {
      v.y = Math.max(0, v.y);
    },
  }, blocks);
  return [
    dome([1.15, 1.05, 1.15], [0, 0, 0], [d.big[0] * 2, d.big[1] * 2]),
    dome([0.52, 0.62, 0.62], [0, 0, 0.98], d.big),
    blob({ c: [0, 0.27, 1.56], r: [0.3, 0.32, 0.07], seg: d.mid }, '#37477a'),
    blob({ c: [0, 0.21, 1.6], r: [0.19, 0.21, 0.05], seg: d.mid }, '#ffc46b', 0.75),
  ];
}

/** A log cabin under a thick roof of snow, with a lit round window. */
function cabin(d) {
  const logs = soft(WOOD);
  const parts = [slab({ c: [0, 0.55, 0], size: [2, 1.1, 1.4] }, logs)];
  for (const y of [0.26, 0.6, 0.94]) parts.push(cyl({ c: [0, y, 0.71], r: 0.07, len: 2.14, axis: 'x', sides: 5 }, soft('#c48a5e')));
  for (const s of [-1, 1]) {
    // Dark eaves under the snow give the roof its edge.
    parts.push(slab({ c: [0, 1.3, s * 0.45], size: [2.36, 0.1, 1.1], rot: [s * 0.62, 0, 0] }, soft('#8a4b45')));
    parts.push(slab({ c: [0, 1.4, s * 0.41], size: [2.22, 0.12, 0.96], rot: [s * 0.62, 0, 0] }, SNOW));
  }
  parts.push(
    slab({ c: [0.55, 1.72, -0.1], size: [0.28, 0.6, 0.28] }, soft('#8d6a68')),
    blob({ c: [0.55, 2.04, -0.1], r: [0.22, 0.1, 0.22], seg: d.small }, SNOW),
    cyl({ c: [-0.45, 0.58, 0.77], r: 0.27, len: 0.08, axis: 'z', sides: d.sides + 4 }, '#6b4332'),
    cyl({ c: [-0.45, 0.58, 0.82], r: 0.2, len: 0.04, axis: 'z', sides: d.sides + 4 }, '#ffd27a', 0.85),
    blob({ c: [0.45, 0.36, 0.72], r: [0.25, 0.42, 0.07], seg: d.mid }, '#7b4f3a'),
  );
  return parts;
}

/** A wooden sled with a rope. */
function sled(d) {
  const red = soft('#e9635f');
  const parts = [];
  for (const z of [-0.26, 0.26]) {
    parts.push(tube({
      path: [[-0.62, 0.07, z], [0.35, 0.07, z], [0.62, 0.14, z], [0.72, 0.34, z], [0.55, 0.42, z]],
      steps: d.tube[0] + 3, sides: d.tube[1] - 1, radius: () => 0.04,
      color: (t, theta, out) => out.copy(red.light),
    }));
    for (const x of [-0.42, 0.24]) parts.push(cyl({ c: [x, 0.17, z], r: 0.03, len: 0.2, sides: 4 }, red));
  }
  for (const z of [-0.2, 0, 0.2]) parts.push(slab({ c: [-0.1, 0.3, z], size: [1.0, 0.06, 0.16] }, soft('#d9a46f')));
  parts.push(cyl({ c: [0.85, 0.05, 0.1], r: 0.018, len: 0.55, axis: 'x', sides: 4, rot: [0, -0.4, 0] }, '#7b4f3a'));
  return parts;
}

/** A bare bush with red berries, its feet in the snow. */
function berries(d, rnd) {
  const twig = '#7b4f46';
  const parts = [blob({ c: [0, 0, 0], r: [0.34, 0.07, 0.28], seg: d.small }, SNOW)];
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + rnd() * 0.6;
    const long = 0.4 + rnd() * 0.3;
    const lean = 0.5 + rnd() * 0.4;
    const tip = [Math.sin(lean) * Math.cos(a) * long, Math.cos(lean) * long + 0.06, -Math.sin(lean) * Math.sin(a) * long];
    parts.push(cyl({ c: [tip[0] / 2, tip[1] / 2, tip[2] / 2], r: 0.026, len: long, sides: 4, rot: [0, a, -lean] }, twig));
    parts.push(blob({ c: tip, r: [0.085, 0.085, 0.085], seg: d.tiny }, '#e8485f'));
  }
  return parts;
}

/** Stones with a cap of snow. */
function pebbles(d, rnd) {
  const coarse = { ...d, mid: d.small };
  return [[0, 0, 0.32], [0.42, 0.14, 0.2]].flatMap(([x, z, r]) => [
    stone(coarse, r, soft('#8b97b8'), rnd).translate(x, 0, z),
    blob({ c: [x, r * 0.78, z - r * 0.1], r: [r * 0.7, r * 0.25, r * 0.6], seg: d.small }, SNOW),
  ]);
}

/** What peeps out of the snow at the front of the start screen: stones, or a bush with berries. */
const peeping = (d, rnd, variant) => (variant ? berries(d, rnd) : pebbles(d, rnd));

/** An obstacle: a thicket of young firs, dark in the white. */
function round(d, radius, rnd) {
  const green = soft(FIR[Math.floor(rnd() * FIR.length)]);
  const young = (x, z, r, high) => {
    const turn = rnd() * 3;
    return [
      cyl({ c: [x, high / 2 + 0.03, z], r, top: 0.001, len: high, sides: d.sides + 2, rot: [0, turn, 0] }, green),
      cyl({ c: [x, high * 0.89 + 0.04, z], r: r * 0.24, top: 0.001, len: high * 0.23, sides: d.sides, rot: [0, turn, 0] }, SNOW),
    ];
  };
  const parts = young(0, 0, radius * 0.72, radius * 1.3);
  const turn = rnd() * 6;
  for (let i = 0; i < 5; i++) {
    const a = turn + (i / 5) * Math.PI * 2;
    const r = radius * (0.46 + rnd() * 0.06);
    parts.push(...young(Math.cos(a) * (radius - r), Math.sin(a) * (radius - r), r, radius * (0.7 + rnd() * 0.25)));
  }
  return parts;
}

/** An obstacle: a low wall of dark stones, with snow on some. */
function hedge(d, length, half, rnd) {
  const count = Math.max(1, Math.ceil(length / half));
  const parts = [];
  for (let i = 0; i <= count; i++) {
    const x = (i / count - 0.5) * length;
    const colour = soft(STONE[Math.floor(rnd() * STONE.length)]);
    const high = half * (0.85 + rnd() * 0.25);
    parts.push(blob({ c: [x, high * 0.6, 0], r: [half, high, half], seg: d.mid, rot: [0, (rnd() - 0.5) * 0.5, 0] }, colour));
    if (i % 2 === 0) {
      parts.push(blob({ c: [x, high * 1.56, -half * 0.12], r: [half * 0.34, half * 0.16, half * 0.3], seg: d.small }, SNOW));
    }
  }
  return parts;
}

/** Marks along the edge of the board: small heaps of snow. */
function edgeMark(d, rnd) {
  const r = 0.07 + rnd() * 0.025;
  return [disc({ x: 0, z: 0, rx: r, rz: r * 0.85, turn: rnd() * 3, sides: 7, y: layer(2), glow: 0.4 }, '#ffffff')];
}

export default createPlace({
  background: 0x9fb4de,
  glow: 0.45,
  look: { floor: 'dark', mist: { color: '#c6d4f2', strength: 0.35, grey: 0.15 } },
  // White all around, and the blue of the night lying where the lights fly.
  ground: { around: ['#8ea6d4', '#abbfe4'], board: ['#6884b6', '#6e8abb'] },
  paint: aurora,
  pools: [[4, -4.5, 5, '#c5e4ff', 0.18], [-6.5, 7, 6, '#7d86c8', 0.3]],
  edge: { gap: 0.62, make: edgeMark },
  flat: ground,
  home: { dim: 0.6, litter: { make: peeping, variants: 2, shade: 0.35 } },
  props: [
    {
      make: fir, variants: 3, shade: 1.05, at: [
        [-5.6, -6.1, 1.15], [5.7, -5.3, 1.05], [-5.6, -1.9, 0.9], [5.6, 2.2, 0.95], [-5.6, 4.7, 1],
        [-8.6, -3.8, 1.35], [8.4, -0.9, 1.3], [8.2, 6.8, 1.25], [-8.2, 6.6, 1.3],
      ],
    },
    { make: fir, variants: 3, shade: 1.1, extra: true, at: [[-10.2, 0.8, 1.4], [10.3, -6, 1.45], [7.2, -7.8, 1.25], [-4.9, 10.2, 1.1], [10.2, 3.2, 1.2]] },
    { make: fir, variants: 3, shade: 1.05, at: [[-3.7, -6.5, 0.5], [-0.3, -6.75, 0.42]] },
    { make: snowman, variants: 2, large: true, shade: 0.6, at: [[2.9, 6.6, 0.95, -0.35], [-5.3, 1.4, 0.95, 0.4]] },
    { make: igloo, shade: 1.3, at: [[-7, -6.4, 1, 0.35]] },
    { make: cabin, shade: 1.3, at: [[6.6, 4.7, 0.95, -0.35]] },
    { make: sled, shade: 0.55, at: [[0, 6.45, 0.9, 0.35]] },
    { make: berries, shade: 0.4, spin: true, at: [[-1.7, -5.8, 0.6], [1.2, -5.85, 0.5], [-5.15, -4.3], [5.1, -0.4], [-1.6, 7.3, 1.1], [4.4, 8.7, 1.3], [-6.3, 9, 1.4]] },
    { make: pebbles, shade: 0.4, spin: true, extra: true, at: [[4.75, 3.9], [-4.8, -0.2], [3.9, 6.1, 0.8], [-6.5, -3.4, 1.1], [6.7, 0.9, 1.1], [-2.2, 8.5, 1.1]] },
  ],
  round,
  hedge,
});
