/**
 * @file The weather only this game has: snow that drifts down, northern lights
 * that wave over the snow, and clouds that float by. Each is a ready-made
 * thing as pips-engine's `world/life/` has them: `{ object, update(t, calm),
 * dispose() }`, flat in its own x and y. In calm motion it stands still.
 */

import { chance, drawing, moving } from 'pips-engine/world/life/drawing.js';

const round = (cx, cy, rx, ry, n) => Array.from({ length: n }, (_, i) => [cx + Math.cos((i / n) * Math.PI * 2) * rx, cy + Math.sin((i / n) * Math.PI * 2) * ry]);
/** Writes a piece's corners, moved by (x, y). */
const put = (array, piece, x, y, z = 0) => piece.local.forEach(([u, v], i) => array.set([x + u, y + v, z], (piece.start + i) * 3));

/**
 * Snowflakes that drift down inside their boxes and begin again at the top.
 * @param {{ boxes: { x: [number, number], y: [number, number], n: number }[], size?: number, seed?: number }} options
 */
export function snowfall({ boxes, size = 0.09, seed = 1 }) {
  const flakes = boxes.flatMap((box, b) => Array.from({ length: box.n }, (_, i) => ({ box, k: b * 97 + i })));
  const drawn = drawing((marks) => flakes.map(({ k }) => {
    const r = size * (0.6 + 0.7 * chance(seed, k, 1));
    return marks.add(round(0, 0, r, r, 6), '#ffffff');
  }), { opacity: 0.9 });
  return moving(drawn, (t) => {
    flakes.forEach(({ box, k }, i) => {
      const tall = box.y[1] - box.y[0];
      const down = (chance(seed, k, 2) * tall + t * (0.35 + 0.25 * chance(seed, k, 3))) % tall;
      const x = box.x[0] + chance(seed, k, 4) * (box.x[1] - box.x[0]) + Math.sin(t * 0.7 + k) * 0.12;
      put(drawn.array, drawn.parts[i], x, box.y[1] - down);
    });
  });
}

const STEPS = 28;
const STRIP = Array.from({ length: STEPS }, (_, i) => [[i, i + 1, STEPS + 1 + i], [i + 1, STEPS + 2 + i, STEPS + 1 + i]]).flat();

/**
 * Bands of light that lie on the snow and wave slowly, brighter here and there.
 * @param {{ bands: { y: number, wide: number, colour: string }[], from: number, to: number }} options
 */
export function northernLights({ bands, from, to }) {
  const blank = Array.from({ length: (STEPS + 1) * 2 }, (_, i) => [i % (STEPS + 1), i <= STEPS ? 0 : 1]);
  const drawn = drawing((marks) => bands.map((band) => Object.assign(marks.add(blank, band.colour), { faces: STRIP })), { opacity: 0.32 });
  return moving(drawn, (t) => {
    bands.forEach((band, b) => {
      const piece = drawn.parts[b];
      for (let i = 0; i <= STEPS; i += 1) {
        const x = from + ((to - from) * i) / STEPS;
        const sway = Math.sin(x * 0.5 + t * 0.45 + b * 2.1) * 0.35 + Math.sin(x * 1.3 - t * 0.3 + b) * 0.14;
        const wide = band.wide * (0.55 + 0.45 * Math.sin(x * 0.8 - t * 0.6 + b * 1.7)) * Math.sin((Math.PI * (i + 0.5)) / (STEPS + 1));
        drawn.array.set([x, band.y + sway - wide / 2, b * 0.001], (piece.start + i) * 3);
        drawn.array.set([x, band.y + sway + wide / 2, b * 0.001], (piece.start + STEPS + 1 + i) * 3);
      }
    });
  });
}

const PUFF = [[0, 0, 0.9, 0.55], [-0.75, -0.08, 0.55, 0.38], [0.72, -0.06, 0.62, 0.4], [-0.25, 0.3, 0.5, 0.38], [0.35, 0.25, 0.45, 0.34]];

/**
 * Small clouds that float by along their way and begin again.
 * @param {{ ways: { from: [number, number], to: [number, number], size?: number }[], speed?: number, seed?: number }} options
 */
export function driftingClouds({ ways, speed = 0.22, seed = 1 }) {
  const drawn = drawing((marks) => ways.map(({ size = 1 }) => PUFF.map(([x, y, rx, ry]) => marks.add(round(x * size, y * size, rx * size, ry * size, 14), '#ffffff'))), { opacity: 0.85 });
  return moving(drawn, (t) => {
    ways.forEach(({ from, to }, w) => {
      const long = Math.hypot(to[0] - from[0], to[1] - from[1]);
      const k = (w / ways.length + chance(seed, 0) + (t * speed) / long) % 1;
      // It swells in at the start of its way and out at the end of it.
      const grown = Math.min(1, k * 6, (1 - k) * 6);
      const [x, y] = [from[0] + (to[0] - from[0]) * k, from[1] + (to[1] - from[1]) * k];
      for (const piece of drawn.parts[w]) {
        piece.local.forEach(([u, v], i) => drawn.array.set([x + u * grown, y + v * grown, w * 0.002], (piece.start + i) * 3));
      }
    });
  });
}
