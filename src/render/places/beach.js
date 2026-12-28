/**
 * @file The beach by moonlight: pale dry sand around a deeper clearing, a sea
 * with glowing surf behind the board and down the right side, palms, dark rocks,
 * shells and what was left behind after a day of play. Levels 71 to 100.
 *
 * A light place, where added light cannot be seen: `glow` is low, so the lights
 * are painted. The sand of the clearing is kept deep enough for white and yellow
 * to stand out.
 */

import { BufferAttribute, BufferGeometry, Color, SphereGeometry, Vector3 } from 'three';
import { blob, cyl, paint, ramp, ring, slab, soft, tube } from '../engine/geo.js';
import { homeShore, paintShore, shoreThings } from './beach-shore.js';
import { createPlace } from './kit.js';
import { layer, polygon, stone, tuft } from './shapes.js';

const SHELL = ['#ff9f8f', '#ffe2b0', '#c9a2ff'];
const PALM = ['#1f7a55', '#2c8c56', '#17685a'];
const ROCK = ['#3f3a5a', '#46405e', '#36324f'];
const WOOD = '#694436';

/** A palm: a bent trunk, long ragged leaves and coconuts. */
function palm(d, rnd, variant) {
  const lean = variant === 1 ? -0.85 : 0.8;
  const top = [lean, 1.7 + variant * 0.2, 0];
  const bark = soft('#9c6a48');
  const parts = [tube({
    path: [[0, 0, 0], [lean * 0.2, 0.65, 0], [lean * 0.55, 1.3, 0], top],
    steps: d.tube[0] + 2, sides: d.tube[1], radius: (t) => 0.22 - 0.09 * t,
    color: (t, theta, out) => out.copy(Math.floor(t * 8) % 2 ? bark.light : bark.dark),
  })];
  const greens = [soft(PALM[variant]), soft(PALM[(variant + 1) % 3])];
  const count = d.rich ? 9 : 7;
  for (let i = 0; i < count; i++) {
    // Uneven on purpose: an even ring of leaves would look like the star of a light.
    const long = (i % 3 === 0 ? 0.48 : 0.66) + rnd() * 0.2;
    const bend = 0.5 + rnd() * 0.45;
    parts.push(blob({
      c: [top[0], top[1] + (i % 2) * 0.08, top[2]], r: [long, 0.06, 0.29], seg: [d.big[0], d.mid[1]],
      rot: [0, (i / count) * Math.PI * 2 + (rnd() - 0.5) * 0.75, 0],
      shape: (v, u) => {
        v.z *= 1 - 0.34 * Math.abs(Math.sin(u.x * 11)) - 0.3 * Math.max(0, u.x);
        v.x += long * 0.9;
        v.y += 0.25 * Math.sin((u.x + 1) * 1.6) - bend * ((u.x + 1) / 2) ** 2;
      },
    }, greens[i % 2]));
  }
  for (const [x, z] of [[-0.14, 0.12], [0.16, 0.1], [0, -0.16]]) {
    parts.push(blob({ c: [top[0] + x, top[1] + 0.1, z], r: [0.15, 0.15, 0.15], seg: d.small }, soft('#8a5a3b')));
  }
  return parts;
}

/** Stones on the dry sand, paler than the ones in the way. */
function rocks(d, rnd) {
  const coarse = { ...d, mid: d.small };
  return [[0, 0, 0.42], [0.55, 0.2, 0.25], [-0.3, 0.42, 0.18]]
    .map(([x, z, r]) => stone(coarse, r, soft('#8b819c'), rnd).translate(x, 0, z));
}

/** A fan shell: ribs from the hinge, which is at the front, and a wavy rim. */
function shell(d, rnd, variant) {
  const light = new Color(SHELL[variant]);
  const dark = light.clone().multiplyScalar(0.5);
  const hinge = 0.2;
  const ribs = (x, y, z, nx, ny, nz, out) => out.copy(Math.cos(Math.atan2(x, hinge - z) * 11) > -0.15 ? light : dark);
  return [
    blob({
      c: [0, 0.07, 0], r: [0.3, 0.08, 0.26], seg: [d.big[0] + 6, d.small[1]],
      shape: (v, u) => {
        v.y *= u.y > 0 ? 1 : 0.3;
        // A point at the hinge, wide and scalloped at the far side.
        const far = ramp(1, -0.45, u.z);
        v.x *= 0.14 + 0.96 * far;
        if (u.z < 0) v.z -= 0.035 * Math.abs(Math.sin(Math.atan2(u.x, -u.z) * 6)) * -u.z;
      },
    }, ribs),
    ...[-1, 1].map((side) => blob({ c: [side * 0.07, 0.06, hinge + 0.04], r: [0.08, 0.035, 0.045], seg: d.tiny }, soft(SHELL[variant]))),
  ];
}

/** A crab who is only watching. */
function crab(d) {
  const red = soft('#f0774f');
  const parts = [blob({ c: [0, 0.2, 0], r: [0.3, 0.17, 0.22], seg: d.big }, red)];
  for (const s of [-1, 1]) {
    for (const z of [-0.1, 0.05, 0.18]) parts.push(cyl({ c: [s * 0.33, 0.1, z], r: 0.035, len: 0.26, sides: 4, rot: [0, 0, s * 0.95] }, red));
    parts.push(cyl({ c: [s * 0.29, 0.2, 0.19], r: 0.04, len: 0.24, sides: 5, rot: [0.9, 0, -s * 0.7] }, red));
    parts.push(blob({ c: [s * 0.4, 0.3, 0.31], r: [0.13, 0.11, 0.1], seg: d.small }, red));
    parts.push(cyl({ c: [s * 0.1, 0.36, 0.14], r: 0.03, len: 0.14, sides: 4 }, red));
    parts.push(blob({ c: [s * 0.1, 0.45, 0.15], r: [0.07, 0.075, 0.06], seg: d.small }, '#ffffff'));
    parts.push(blob({ c: [s * 0.1, 0.47, 0.205], r: [0.035, 0.04, 0.025], seg: d.tiny }, '#173f45'));
  }
  return parts;
}

/** A sandcastle with round towers and a pennant. */
function castle(d) {
  const sandy = soft('#f0cd97');
  const parts = [cyl({ c: [0, 0.14, 0], r: 0.75, top: 0.66, len: 0.28, sides: d.sides }, sandy)];
  for (const [x, z, h] of [[-0.4, 0.2, 0.62], [0.42, 0.18, 0.55], [0, -0.3, 0.95]]) {
    parts.push(cyl({ c: [x, 0.28 + h / 2, z], r: 0.23, top: 0.19, len: h, sides: d.sides }, sandy));
    parts.push(cyl({ c: [x, 0.28 + h + 0.13, z], r: 0.25, top: 0.001, len: 0.26, sides: d.sides }, soft('#d9a46f')));
  }
  parts.push(blob({ c: [0, 0.27, 0.62], r: [0.14, 0.2, 0.1], seg: d.small }, '#8f6a52'));
  parts.push(cyl({ c: [0, 1.6, -0.3], r: 0.02, len: 0.4, sides: 4 }, WOOD));
  parts.push(cyl({ c: [0.17, 1.72, -0.3], r: 0.11, top: 0.001, len: 0.34, axis: 'x', sides: 3, rot: [0, 0, Math.PI] }, '#4fd6c4'));
  return parts;
}

/** A cone of `count` flat segments, its colours taking turns. */
function canopy(radius, height, y, count, colours, split = 1) {
  const position = [];
  const normal = [];
  const color = [];
  const tops = new Vector3(0, y + height, 0);
  // `split`: how many faces each stripe has, for a rounder rim.
  for (let i = 0; i < count * split; i++) {
    const [a, b] = [i, i + 1].map((n) => {
      const angle = (n / (count * split)) * Math.PI * 2;
      return new Vector3(Math.cos(angle) * radius, y, -Math.sin(angle) * radius);
    });
    const shade = new Color(colours[Math.floor(i / split) % colours.length]);
    // Above and below, so that the underside is not see-through.
    for (const corners of [[tops, a, b], [new Vector3(0, y + height * 0.55, 0), b, a]]) {
      const face = corners[1].clone().sub(corners[0]).cross(corners[2].clone().sub(corners[0])).normalize();
      for (const corner of corners) {
        position.push(corner.x, corner.y, corner.z);
        normal.push(face.x, face.y, face.z);
        color.push(shade.r, shade.g, shade.b);
      }
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(position), 3));
  geometry.setAttribute('normal', new BufferAttribute(new Float32Array(normal), 3));
  geometry.setAttribute('color', new BufferAttribute(new Float32Array(color), 3));
  geometry.setAttribute('tint', new BufferAttribute(new Float32Array(position.length / 3), 1));
  return geometry;
}

function parasol(d, rnd, variant) {
  const stripe = [['#ff7a6b', '#fff4e4'], ['#38b7c9', '#fff4e4']][variant];
  return [
    cyl({ c: [0, 0.65, 0], r: 0.05, len: 1.3, sides: 5 }, soft('#c9925e')),
    canopy(1.05, 0.42, 1.1, d.rich ? 12 : 8, stripe, d.large ? 2 : 1),
    blob({ c: [0, 1.54, 0], r: [0.09, 0.09, 0.09], seg: d.tiny }, stripe[0]),
  ];
}

/** A rowing boat, pulled half onto the sand. */
function boat(d) {
  const red = soft('#d96a57');
  const hull = (size, height, colour) => blob({
    c: [0, height, 0], r: size, seg: [d.big[0] + 4, d.big[1]],
    shape: (v, u) => {
      v.z *= 1 - 0.55 * u.x * u.x;
      if (u.y > 0) v.y *= 0.12;
    },
  }, colour);
  return [
    hull([1.15, 0.42, 0.62], 0.36, red),
    hull([0.96, 0.1, 0.44], 0.42, soft('#7b4a3a')),
    slab({ c: [-0.2, 0.47, 0], size: [0.2, 0.06, 0.82] }, soft('#d9a46f')),
    slab({ c: [0.42, 0.47, 0], size: [0.18, 0.06, 0.68] }, soft('#d9a46f')),
    cyl({ c: [0.1, 0.5, 0.45], r: 0.035, len: 1.5, axis: 'x', sides: 5, rot: [0, 0.22, 0] }, soft('#f0cd97')),
  ];
}

/** A beach ball of six coloured parts. */
function beachBall(d) {
  const colours = ['#ff6f61', '#fff4e4', '#2fb4c8', '#fff4e4', '#ffb14a', '#fff4e4'];
  return colours.map((colour, i) => {
    const part = new SphereGeometry(0.36, 3, d.big[1], (i / 6) * Math.PI * 2, Math.PI / 3);
    part.deleteAttribute('uv');
    return paint(part.rotateX(0.55).rotateZ(0.3).translate(0, 0.35, 0), colour);
  });
}

function bucket(d) {
  const tin = soft('#38b7c9');
  return [
    cyl({ c: [0, 0.24, 0], r: 0.22, top: 0.3, len: 0.48, sides: d.sides }, tin),
    blob({ c: [0, 0.47, 0], r: [0.27, 0.12, 0.27], seg: d.mid }, soft('#f0cd97')),
    ring({ c: [0, 0.48, 0], radius: 0.3, tube: 0.035, seg: d.ring, arc: Math.PI, rot: [-1.1, 0, 0] }, tin),
    cyl({ c: [0.62, 0.05, 0.1], r: 0.045, len: 0.6, axis: 'x', sides: 5, rot: [0, 0.5, 0] }, soft('#ff7a6b')),
    blob({ c: [0.94, 0.05, -0.07], r: [0.2, 0.05, 0.14], seg: d.small, rot: [0, 0.5, 0] }, soft('#ff7a6b')),
  ];
}

/** A buoy out on the water, with a little lamp. */
function buoy(d) {
  return [
    blob({ c: [0, 0.16, 0], r: [0.36, 0.3, 0.36], seg: d.big }, soft('#ff6f61')),
    ring({ c: [0, 0.2, 0], radius: 0.36, tube: 0.055, rot: [Math.PI / 2, 0, 0], seg: d.ring }, soft('#fff4e4')),
    cyl({ c: [0, 0.58, 0], r: 0.035, len: 0.3, sides: 5 }, '#173f45'),
    blob({ c: [0, 0.77, 0], r: [0.11, 0.11, 0.11], seg: d.small }, '#ffe9a8', 0.8),
  ];
}

/** Stiff dune grass. */
function duneGrass(d, rnd) {
  return Array.from({ length: d.rich ? 7 : 4 }, () => tuft({
    x: (rnd() - 0.5) * 1.1, z: (rnd() - 0.5) * 0.7, size: 0.3 + rnd() * 0.2, turn: (rnd() - 0.5) * 0.9,
  }, '#5f8f6b')).flat();
}

/** An obstacle: a heap of wet rocks, dark against the sand, with a few barnacles. */
function round(d, radius, rnd) {
  const dark = soft(ROCK[Math.floor(rnd() * ROCK.length)]);
  const lump = (x, z, r, high) => blob({
    c: [x, high * 0.5, z], r: [r, high, r], seg: d.mid, rot: [0, rnd() * 3, 0],
  }, dark);
  const parts = [lump(0, 0, radius * 0.72, radius * 0.6)];
  const turn = rnd() * 6;
  for (let i = 0; i < 5; i++) {
    const a = turn + (i / 5) * Math.PI * 2;
    const r = radius * (0.4 + rnd() * 0.08);
    parts.push(lump(Math.cos(a) * (radius - r), Math.sin(a) * (radius - r), r, r * (0.6 + rnd() * 0.3)));
  }
  for (const [x, z] of [[-0.25, 0.22], [0.3, -0.05], [-0.05, -0.34]]) {
    parts.push(blob({ c: [x * radius, radius * 0.88, z * radius], r: [radius * 0.06, radius * 0.045, radius * 0.06], seg: d.tiny }, '#c4bad4'));
  }
  parts.push(...[0.4, 1.5].flatMap((a) => tuft({
    x: Math.cos(turn + a) * radius * 0.7, z: Math.sin(turn + a) * radius * 0.7, size: radius * 0.34, y: radius * 0.55, turn: a,
  }, '#2f7a6a')));
  return parts;
}

/** An obstacle: a log of driftwood, dark from the water, with shells on it. */
function hedge(d, length, half, rnd) {
  const bark = soft('#553529');
  const parts = [cyl({ c: [0, half * 0.75, 0], r: half * 0.88, len: length, axis: 'x', sides: d.sides }, bark)];
  for (const s of [-1, 1]) {
    parts.push(blob({ c: [s * length * 0.5, half * 0.75, 0], r: [half, half * 0.9, half], seg: d.mid }, bark));
    parts.push(blob({ c: [s * (length * 0.5 + half * 0.82), half * 0.95, 0], r: [half * 0.2, half * 0.5, half * 0.5], seg: d.small }, soft('#9a6c4e')));
  }
  parts.push(cyl({ c: [(rnd() - 0.5) * length * 0.5, half * 1.6, 0], r: half * 0.3, top: half * 0.16, len: half * 0.8, sides: 6, rot: [-0.5, 0, 0.6] }, bark));
  const count = Math.max(2, Math.round(length / half / 1.4));
  for (let i = 0; i < count; i++) {
    parts.push(blob({
      c: [((i + 0.5) / count - 0.5) * length, half * 1.6, (rnd() - 0.5) * half * 0.6], r: [half * 0.26, half * 0.14, half * 0.2], seg: d.tiny,
    }, i % 2 ? '#cdbac8' : '#2b3358'));
  }
  return parts;
}

/** Marks along the edge of the board: small pale shells. */
function edgeMark(d, rnd) {
  const r = 0.07 + rnd() * 0.02;
  return [polygon([0.9, 1.9, 2.9, 3.6, 5.8, 0.2].map((a) => [Math.cos(a) * r, -Math.sin(a) * r]), '#fbeeda', layer(2))];
}

export default createPlace({
  background: 0x1c4574,
  glow: 0.55,
  look: { floor: 'dark', mist: { color: '#122b4e', strength: 0.35, grey: 0.15 } },
  // Moonlit sand, firmer and deeper where the lights fly, so that white stays white.
  ground: { around: ['#ab948c', '#b69f94'], board: ['#8f7a7c', '#978283'] },
  paint: paintShore,
  // Moonlight from the upper right, the blue of the night opposite.
  pools: [[4, -5, 5.5, '#e4ecff', 0.14], [-7, 8, 8, '#44497f', 0.5], [6.5, 9, 6, '#44497f', 0.3]],
  edge: { gap: 0.62, make: edgeMark },
  flat: shoreThings,
  // Two palms frame him; the castle and what he played with lie beside him.
  home: {
    dim: 0.7,
    flat: (d) => ({ level: shoreThings(d), own: homeShore(d) }),
    litter: { make: shell, variants: 3, shade: 0.28 },
    props: [
      { make: palm, variants: 3, shade: 0.55, at: [[-3.4, -2.3, 1.05], [3.5, -2.9, 0.95, 2.6], [-6.4, 0.4, 1.1, 0.4], [6.6, -0.6, 1.05, 0.8]] },
      { make: boat, shade: 1, at: [[-5.6, -3.4, 0.9, 0.25]] },
      { make: parasol, variants: 2, large: true, shade: 0.6, at: [[5.2, -2.2, 0.85]] },
      { make: castle, shade: 0.85, at: [[3.1, 1.5, 0.8, -0.2]] },
      { make: bucket, shade: 0.35, at: [[-2.9, 1.6, 0.8, 0.2]] },
      { make: beachBall, shade: 0.4, at: [[-3.3, 3.4, 0.9], [5.3, 1.2, 1]] },
      { make: crab, shade: 0.35, at: [[-3.0, -0.6, 0.75, 0.3], [4.4, -3.9, 0.9, -0.6]] },
      { make: rocks, shade: 0.55, spin: true, at: [[2.9, 5.6, 0.9], [-5.0, -1.4, 1], [5.7, 3.2, 0.8]] },
      { make: duneGrass, variants: 2, extra: true, at: [[-4.4, -2.9], [-4.6, 2.4], [4.6, -0.8, 1.2], [4.6, 4.4, 1.1], [-4.4, 6.5]] },
      { make: buoy, large: true, extra: true, at: [[-2.2, -4.2, 0.8], [7.6, -4.1, 1]] },
    ],
  },
  props: [
    { make: palm, variants: 3, shade: 0.55, at: [[-7, -4.3, 1.1], [-7.6, 1.6, 1.05, 0.4], [-6.2, 7.4, 1.1, -0.3], [-9.6, -5.4, 1.3], [-10, 6, 1.25, 0.8], [6.1, 6.9, 0.95, 2.6], [-5.2, 10.3, 1.2]] },
    { make: rocks, shade: 0.55, spin: true, at: [[-4.9, -5.9, 0.8], [-6.6, -1.5, 1.1], [5.7, -1.1, 0.9], [2.9, 9.8, 1.1], [-8.6, 9.2, 1.3], [6.2, 2.3, 0.8]] },
    { make: shell, variants: 3, shade: 0.28, at: [[-0.9, -5.75, 0.9, 0.3], [1.4, -5.7, 0.7, -0.4], [-1.3, 6.3, 1.25, -0.25], [1.2, 7.1, 1, 0.5], [3.9, 6.1, 1.2, 0.2], [-4.6, 2.9, 1, 0.9], [4.6, -3.4, 1, -0.7], [-5.5, 5.2, 1.3, -0.5], [5.5, 4.6, 1.2, 0.4]] },
    { make: castle, shade: 0.85, at: [[2.6, 6.75, 0.9, -0.2]] },
    { make: bucket, shade: 0.35, at: [[0.4, 6.35, 0.8, 0.2]] },
    { make: beachBall, shade: 0.4, extra: true, at: [[5.3, 1, 1], [-3.2, 8, 0.9]] },
    { make: crab, shade: 0.35, at: [[-2.3, -5.75, 0.75, 0.3], [4.95, -5, 0.9, -0.6]] },
    { make: parasol, variants: 2, large: true, shade: 0.6, at: [[-5.9, -0.4, 1], [6, -3.1, 0.85]] },
    { make: boat, shade: 1, at: [[-6.6, -6.5, 1.05, 0.25]] },
    { make: buoy, large: true, extra: true, at: [[-2.4, -7.6, 0.8], [9.4, -0.6, 1.1]] },
    { make: duneGrass, variants: 2, extra: true, at: [[-5.4, -2.6], [-5.2, 4], [-7, 5.6, 1.3], [-8.4, -2.8, 1.4], [-6.8, 10, 1.4], [5.6, 8.6, 1.1], [-4.9, -4], [-4.9, 8.9]] },
  ],
  round,
  hedge,
});
