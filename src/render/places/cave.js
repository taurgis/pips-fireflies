/**
 * @file The crystal cave: a dark blue hall with a floor of smooth slabs, rough
 * rock all around it, glowing crystals in cyan, violet and pink, and still
 * pools that shine. Levels 151 to 170.
 */

import { BufferAttribute, BufferGeometry, Color, Vector3 } from 'three';
import { blob, cyl } from '../engine/geo.js';
import { createPlace } from './kit.js';
import { disc, grouped, layer, polygon, random, stone } from './shapes.js';

/** Cool colours only: yellow, red and green belong to the fireflies. */
const GEMS = ['#5fe6f5', '#b193ff', '#ff8fe0'];
/** The crystals that are in the way: pale as ice, so that they show in grey. */
const ICE = ['#e2f4ff', '#cfd9ff', '#d9f8ff'];
const FOOTING = '#7f90c4';
const ROCK = ['#262f5c', '#2d2a58', '#1f3458'];

/** Rock is darker below and catches a cold light on top. */
const rocky = (hex) => ({ dark: new Color(hex).multiplyScalar(0.7), light: new Color(hex).lerp(new Color('#7e8fd8'), 0.3) });

/** Flat triangles, each with its own shade: what gives a crystal its facets. */
function faceted(triangles, colour, glow) {
  const position = new Float32Array(triangles.length * 9);
  const normal = new Float32Array(triangles.length * 9);
  const color = new Float32Array(triangles.length * 9);
  const base = new Color(colour);
  const shade = new Color();
  const edge = new Vector3();
  const face = new Vector3();
  triangles.forEach(([a, b, c, light], n) => {
    face.subVectors(b, a).cross(edge.subVectors(c, a)).normalize();
    shade.copy(base).multiplyScalar(light);
    [a, b, c].forEach((point, i) => {
      position.set([point.x, point.y, point.z], n * 9 + i * 3);
      normal.set([face.x, face.y, face.z], n * 9 + i * 3);
      color.set([shade.r, shade.g, shade.b], n * 9 + i * 3);
    });
  });
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(position, 3));
  geometry.setAttribute('normal', new BufferAttribute(normal, 3));
  geometry.setAttribute('color', new BufferAttribute(color, 3));
  geometry.setAttribute('tint', new BufferAttribute(new Float32Array(triangles.length * 3).fill(glow), 1));
  return geometry;
}

/**
 * One crystal: a prism with a point on it, standing at (x, z), `high` and `r`
 * wide, leaning `lean` towards the angle `to`.
 */
function crystal(d, { x = 0, z = 0, r, high, lean = 0, to = 0, turn = 0 }, colour, glow) {
  const sides = d.rich ? 6 : 4;
  const tip = new Vector3(0, high, 0);
  const ring = (y, width) => Array.from({ length: sides }, (_, i) => {
    const a = turn + (i / sides) * Math.PI * 2;
    return new Vector3(Math.cos(a) * width, y, -Math.sin(a) * width);
  });
  const foot = ring(0, r * 0.8);
  const neck = ring(high * 0.68, r);
  const triangles = [];
  for (let i = 0; i < sides; i++) {
    const j = (i + 1) % sides;
    const light = [1, 0.72, 0.9][i % 3];
    triangles.push([foot[i], foot[j], neck[j], light], [foot[i], neck[j], neck[i], light], [neck[i], neck[j], tip, Math.min(1.25, light * 1.25)]);
  }
  const axis = new Vector3(-Math.sin(to), 0, -Math.cos(to));
  const at = new Vector3(x, 0, z);
  const done = new Set();
  for (const triangle of triangles) {
    for (const point of triangle.slice(0, 3)) {
      if (done.has(point)) continue;
      done.add(point);
      point.applyAxisAngle(axis, lean).add(at);
    }
  }
  return faceted(triangles, colour, glow);
}

/** A group of crystals on a few stones: what lights the cave. */
function cluster(d, rnd, variant) {
  const gem = GEMS[variant];
  const parts = [
    crystal(d, { r: 0.26, high: 1.35, lean: 0.12, to: rnd() * 6, turn: rnd() }, gem, 0.5),
    crystal(d, { x: -0.36, z: 0.14, r: 0.18, high: 0.85, lean: 0.45, to: 3.3 }, gem, 0.45),
    crystal(d, { x: 0.36, z: 0.1, r: 0.19, high: 0.95, lean: 0.4, to: 0.1 }, GEMS[(variant + 1) % 3], 0.45),
    crystal(d, { x: 0.06, z: 0.36, r: 0.12, high: 0.55, lean: 0.55, to: 4.6 }, gem, 0.55),
  ];
  for (const [x, z, r] of [[-0.3, 0.3, 0.26], [0.34, 0.34, 0.2], [0, -0.3, 0.3]]) parts.push(stone(d, r, rocky(ROCK[1]), rnd).translate(x, 0, z));
  return parts;
}

/** A small glint: two or three little crystals from a crack. */
function shard(d, rnd, variant) {
  const gem = GEMS[variant];
  return [
    crystal(d, { r: 0.11, high: 0.5, lean: 0.2, to: rnd() * 6 }, gem, 0.65),
    crystal(d, { x: 0.18, z: 0.08, r: 0.08, high: 0.32, lean: 0.55, to: 0.3 }, gem, 0.65),
    ...(d.rich ? [crystal(d, { x: -0.16, z: 0.1, r: 0.07, high: 0.27, lean: 0.6, to: 3 }, gem, 0.65)] : []),
  ];
}

/** A heap of rough rock: the wall of the cave. */
function boulder(d, rnd, variant) {
  const colour = rocky(ROCK[variant]);
  const lumpy = (v, u) => v.multiplyScalar(1 + 0.16 * Math.sin(u.x * 5 + variant) * Math.sin(u.z * 6 + u.y * 4));
  return [
    blob({ c: [0, 0.45, 0], r: [1.15, 0.85, 1], seg: d.mid, shape: lumpy, rot: [0, rnd() * 6, 0] }, colour),
    blob({ c: [-0.75, 0.25, 0.4], r: [0.66, 0.55, 0.62], seg: d.small, shape: lumpy }, colour),
    blob({ c: [0.7, 0.2, 0.35], r: [0.55, 0.45, 0.55], seg: d.small, shape: lumpy }, colour),
  ];
}

/** Stalagmites: pointed rock that grew from the floor. */
function spikes(d, rnd, variant) {
  const colour = rocky(ROCK[variant]);
  const sides = Math.min(7, d.sides);
  return [[0, 0, 0.3, 1.15], [0.38, 0.16, 0.2, 0.7], [-0.32, 0.22, 0.17, 0.5]].map(([x, z, r, high]) => cyl({
    c: [x, (high * (0.85 + rnd() * 0.3)) / 2, z], r, top: r * 0.16, len: high * (0.85 + rnd() * 0.3), sides,
  }, colour));
}

/** [x, z, rx, rz] of the still pools, all off the board. */
const POOLS = [[-2.2, -6.75, 1.5, 0.7], [1.9, 7.15, 1.6, 0.85], [-6.5, 1.1, 1.0, 1.4], [6.6, -3.9, 1.1, 0.8], [-9.8, -7.4, 1.6, 1.1], [10.2, 3.4, 1.4, 1.1]];

function pools() {
  return POOLS.flatMap(([x, z, rx, rz], i) => {
    const turn = i * 1.3 - 0.4;
    // Two ellipses that overlap: water does not lie in a perfect oval.
    const lobe = { x: x + rx * (i % 2 ? -0.5 : 0.5), z: z + rz * 0.3, rx: rx * 0.6, rz: rz * 0.65 };
    return grouped(x, z, [
      disc({ x, z, rx: rx * 1.12, rz: rz * 1.16, turn, sides: 16, y: layer(0) }, '#0a0f2c'),
      disc({ ...lobe, rx: lobe.rx * 1.18, rz: lobe.rz * 1.2, turn, sides: 12, y: layer(0) + 0.0005 }, '#0a0f2c'),
      disc({ x, z, rx, rz, turn, sides: 16, y: layer(1), glow: 0.14 }, '#175a80'),
      disc({ ...lobe, turn, sides: 12, y: layer(1) + 0.0005, glow: 0.14 }, '#175a80'),
      disc({ x: x - rx * 0.1, z: z - rz * 0.1, rx: rx * 0.55, rz: rz * 0.5, turn, sides: 12, y: layer(1) + 0.001, glow: 0.22 }, '#1f7f9e'),
      disc({ x: x - rx * 0.36, z: z - rz * 0.36, rx: rx * 0.2, rz: rz * 0.06, turn: -0.3, y: layer(2), glow: 0.6 }, '#bdf2ff'),
      disc({ x: x + rx * 0.24, z: z + rz * 0.2, rx: 0.05, y: layer(2), glow: 0.8 }, '#bdf2ff'),
    ]);
  });
}

/** The floor of the cave: big smooth slabs where the lights fly, cracked rock around. */
function slabs(rnd) {
  const parts = [];
  const wide = 1.75;
  const points = new Map();
  // A lattice pushed out of line: neighbours share their corners, so the cracks stay even.
  const corner = (i, j) => {
    const key = `${i} ${j}`;
    if (!points.has(key)) points.set(key, [(i + (j % 2) * 0.5) * wide + (rnd() - 0.5) * 0.55, j * wide + (rnd() - 0.5) * 0.55]);
    return points.get(key);
  };
  for (let j = -5; j < 5; j++) {
    for (let i = -6; i < 6; i++) {
      const lower = corner(i + (j % 2 ? 1 : 0), j + 1);
      const after = corner(i + (j % 2 ? 2 : 1), j + 1);
      for (const tri of [[corner(i, j), lower, corner(i + 1, j)], [corner(i + 1, j), lower, after]]) {
        const cx = (tri[0][0] + tri[1][0] + tri[2][0]) / 3;
        const cz = (tri[0][1] + tri[1][1] + tri[2][1]) / 3;
        const inside = Math.abs(cx) < 3.3 && Math.abs(cz) < 4.5;
        const shrunk = tri.map(([x, z]) => [cx + (x - cx) * 0.93, cz + (z - cz) * 0.93]);
        const onBoard = shrunk.every(([x, z]) => Math.abs(x) < 3.9 && Math.abs(z) < 5.1);
        if (onBoard) {
          if (rnd() < 0.55) parts.push(polygon(shrunk, inside && rnd() < 0.5 ? '#33548a' : '#2e4a80', layer(0)));
        } else if ((Math.abs(cx) > 4.6 || Math.abs(cz) > 5.8) && rnd() < 0.28) {
          parts.push(polygon(shrunk, '#171f49', layer(0)));
        }
      }
    }
  }
  return parts;
}

/** Sparks of crystal dust in the floor. */
function dust(d, rnd) {
  const parts = [];
  const count = d.rich ? 110 : 40;
  for (let i = 0; i < count; i++) {
    const x = (rnd() - 0.5) * 20;
    const z = (rnd() - 0.5) * 22;
    if (Math.abs(x) < 4.2 && Math.abs(z) < 5.4) continue;
    const r = 0.035 + rnd() * 0.04;
    parts.push(disc({ x, z, rx: r, sides: 6, y: layer(2), glow: 0.8 }, GEMS[i % 3]));
  }
  return parts;
}

const floor = (d) => {
  const rnd = random(61);
  return [...slabs(rnd), ...pools(), ...dust(d, rnd)];
};

/** An obstacle: a crown of ice crystals on a ring of pale rock. */
function round(d, radius, rnd) {
  const parts = [blob({ c: [0, radius * 0.1, 0], r: [radius * 0.84, radius * 0.34, radius * 0.84], seg: d.big }, FOOTING)];
  const turn = rnd() * 6;
  const count = 6;
  for (let i = 0; i < count; i++) {
    const a = turn + (i / count) * Math.PI * 2;
    const r = radius * 0.24;
    const far = radius - r;
    parts.push(stone(d, r, FOOTING, rnd).translate(Math.cos(a) * far, 0, -Math.sin(a) * far));
    parts.push(crystal(d, {
      x: Math.cos(a) * radius * 0.5, z: -Math.sin(a) * radius * 0.5, r: radius * 0.2,
      high: radius * (0.75 + rnd() * 0.35), lean: 0.34, to: a, turn: rnd(),
    }, ICE[i % 3], 0.22));
  }
  parts.push(crystal(d, { r: radius * 0.3, high: radius * 1.45, turn: rnd() }, ICE[0], 0.3));
  return parts;
}

/** An obstacle: a ridge of rock with a row of ice crystals. */
function hedge(d, length, half, rnd) {
  const count = Math.max(1, Math.ceil(length / half));
  const parts = [];
  for (let i = 0; i <= count; i++) {
    const x = (i / count - 0.5) * length;
    parts.push(blob({ c: [x, half * 0.3, 0], r: [half, half * 0.75, half], seg: d.mid }, FOOTING));
    parts.push(crystal(d, {
      x, r: half * 0.52, high: half * (i % 2 ? 2.1 : 2.8), lean: 0.2, to: (i % 2 ? 1 : -1) * 1.4, turn: rnd(),
    }, ICE[i % 3], 0.24));
  }
  return parts;
}

/** Marks along the edge of the board: a splinter of light in the floor. */
function edgeMark(d, rnd) {
  const turn = rnd() * 3;
  return [disc({ x: 0, z: 0, rx: 0.11, rz: 0.055, turn, sides: 4, y: layer(2), glow: 0.55 }, '#8fd8ff')];
}

export default createPlace({
  background: 0x10163a,
  glow: 1,
  look: { floor: 'dark', mist: { color: '#090d24', strength: 0.35, grey: 0.15 } },
  // Black-blue rock around, a floor of deep blue where the lights fly.
  ground: { around: ['#121a40', '#182250'], board: ['#263f72', '#2b477c'] },
  // What the crystals and the water throw on the floor.
  pools: [
    [-5.2, -6, 3.4, '#27a8c8', 0.5], [5.4, -6.4, 3, '#8d5fd8', 0.5], [-5.3, 5.8, 3, '#c45ab4', 0.45], [5.4, 6, 3.2, '#2aa0c4', 0.45],
    [-5.2, -1.4, 2.4, '#7a5ccc', 0.45], [5.3, 1.3, 2.6, '#b8569f', 0.4], [-2.2, -6.8, 2.2, '#2bb6cc', 0.45], [1.9, 7.2, 2.4, '#2bb6cc', 0.4],
  ],
  edge: { gap: 0.62, make: edgeMark },
  flat: floor,
  home: { dim: 0.85, litter: { make: shard, variants: 3, shade: 0.25 } },
  props: [
    {
      make: boulder, variants: 3, shade: 1.4, at: [
        [-6.4, -6.4, 1.15], [6.2, -6.9, 1.25], [-7.0, -3.4, 1], [7.2, -1.2, 1.1], [-7.4, 4.0, 1.15], [6.9, 5.4, 1],
        [-5.6, 8.6, 1.2], [5.6, 9.0, 1.1], [-3.4, -9.4, 1.4], [2.6, -9.6, 1.5], [-9.8, -1, 1.5], [10, -5.4, 1.6], [-10.2, 7.8, 1.5], [10, 0.8, 1.3], [9.6, 8.4, 1.5], [-10.4, -5.4, 1.4],
      ],
    },
    {
      make: cluster, variants: 3, shade: 0.75, at: [
        [-4.95, -6.2], [4.9, -6.95, 1.2], [-5.25, -1.7, 0.9], [5.2, 1.0], [-5.25, 3.9, 0.95], [5.25, -3.1, 0.8],
        [4.4, 6.6], [-4.7, 7.35, 1.15], [-2.2, 7.45, 0.9], [0.7, -7.5, 0.9], [-8.3, 1.9, 1.3], [8.5, 3.0, 1.2], [8.1, -7.7, 1.4], [-7.6, -8.2, 1.3],
      ],
    },
    { make: shard, variants: 3, shade: 0.25, spin: true, extra: true, at: [[-4.55, 0.7], [4.55, -1.1], [-4.6, -4.2], [4.6, 4.2], [-0.7, 6.3], [-1.6, 8.2], [2.0, -6.05], [0.2, -6.3, 0.8], [3.4, 6.1, 0.8], [-6.8, 6.4, 1.2], [6.6, -4.9, 1.1]] },
    { make: spikes, variants: 3, shade: 0.55, spin: true, at: [[-4.95, 1.9, 0.9], [5.0, -4.5], [1.0, -6.6], [-0.35, 8.0, 0.9], [4.95, 3.0, 0.8], [-4.9, -3.0, 0.8], [6.4, 7.6, 1.2], [-6.6, -0.4, 1.1], [-2.6, 9.6, 1.2]] },
  ],
  round,
  hedge,
});
