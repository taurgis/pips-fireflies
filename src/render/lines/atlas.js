/**
 * @file The one picture behind every sign, mark and glow: the four shapes (solid
 * and hollow), a tick, a disc, three rings, a soft light and a pointing hand. It is
 * worked out here from distances, so nothing is loaded and no page is needed.
 *
 * Shapes are white with a rim of ink. A quad's colour is multiplied over it: the
 * white takes the colour, the ink stays dark.
 */

import { DataTexture, LinearFilter, LinearMipmapLinearFilter, SRGBColorSpace } from 'three';

/** Cells along one side of the picture, and pixels along one side of a cell. */
export const GRID = 4;
const CELL = 96;
/** The ink of the game, as red, green and blue. */
const INK = [23, 63, 69];

/** Where each drawing is, counted from the bottom left. */
export const CELLS = Object.freeze({
  star: 0, drop: 1, heart: 2, square: 3,
  'star-hollow': 4, 'drop-hollow': 5, 'heart-hollow': 6, 'square-hollow': 7,
  tick: 8, disc: 9, ring: 10, soft: 11, hand: 12, 'ring-thin': 13, 'ring-quiet': 14,
});

/** The shape that belongs to each colour of light. */
export const SHAPE_OF = Object.freeze({ yellow: 'star', blue: 'drop', red: 'heart', green: 'square' });

/* Distances in a square from -1 to 1, y up: negative inside. */

const clamp01 = (v) => Math.min(1, Math.max(0, v));

function star(x, y) {
  const [ax, ay] = [0.809016994, -0.587785252];
  let px = Math.abs(x);
  let py = y + 0.04;
  for (const side of [1, -1]) {
    const d = 2 * Math.max(side * ax * px + ay * py, 0);
    px -= d * side * ax;
    py -= d * ay;
  }
  px = Math.abs(px);
  const r = 0.84;
  py -= r;
  const [bx, by] = [0.5 * -ay, 0.5 * ax - 1];
  const h = Math.min(r, Math.max(0, (px * bx + py * by) / (bx * bx + by * by)));
  return Math.hypot(px - bx * h, py - by * h) * Math.sign(py * bx - px * by);
}

/** A round belly and a point on top. */
function drop(x, y) {
  const [r1, r2, h] = [0.56, 0.02, 1.02];
  const px = Math.abs(x);
  const py = y + 0.26;
  const b = (r1 - r2) / h;
  const a = Math.sqrt(1 - b * b);
  const k = -b * px + a * py;
  if (k < 0) return Math.hypot(px, py) - r1;
  if (k > a * h) return Math.hypot(px, py - h) - r2;
  return a * px + b * py - r1;
}

function heart(x, y) {
  const scale = 1.3;
  const px = Math.abs(x) / scale;
  const py = y / scale + 0.54;
  if (py + px > 1) return (Math.hypot(px - 0.25, py - 0.75) - Math.SQRT2 / 4) * scale;
  const m = Math.max(px + py, 0) / 2;
  return Math.sqrt(Math.min(px * px + (py - 1) ** 2, (px - m) ** 2 + (py - m) ** 2)) * Math.sign(px - py) * scale;
}

function rounded(x, y, halfW, halfH, r) {
  const qx = Math.abs(x) - halfW + r;
  const qy = Math.abs(y) - halfH + r;
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
}

const square = (x, y) => rounded(x, y, 0.62, 0.62, 0.14);

function capsule(x, y, ax, ay, bx, by, r) {
  const [dx, dy] = [bx - ax, by - ay];
  const h = clamp01(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy));
  return Math.hypot(x - ax - dx * h, y - ay - dy * h) - r;
}

const tick = (x, y) => Math.min(
  capsule(x, y, -0.46, -0.02, -0.14, -0.34, 0.15),
  capsule(x, y, -0.14, -0.34, 0.48, 0.32, 0.15),
);

/** The first finger points up; its tip is at (-0.14, 0.86). */
const hand = (x, y) => Math.min(
  capsule(x, y, -0.14, 0.7, -0.14, -0.2, 0.16),
  capsule(x, y, 0.14, 0, 0.14, -0.3, 0.14),
  capsule(x, y, 0.4, -0.07, 0.4, -0.34, 0.13),
  capsule(x, y, -0.55, -0.22, -0.2, -0.55, 0.14),
  rounded(x - 0.11, y + 0.46, 0.42, 0.32, 0.24),
);

const SHAPES = { star, drop, heart, square };

/** The width of the blur at an edge: one and a half pixels. */
const SOFT = 3 / CELL;
/** Whiteness and coverage of the pixel that was just worked out: one place, so nothing is made for each. */
const pixel = { white: 0, cover: 0 };

function put(white, cover) {
  pixel.white = white;
  pixel.cover = cover;
}

/** White with a rim of ink around it. */
const solid = (d, rim) => put(clamp01(0.5 - d / SOFT), clamp01(0.5 - (d - rim) / SOFT));
/** Only the outline: a white band inside the edge, ink on both sides of it. */
const hollow = (d, rim, band) => {
  const off = Math.abs(d + band / 2) - band / 2;
  put(clamp01(0.5 - off / SOFT), clamp01(0.5 - (off - rim * 0.8) / SOFT));
};

/** For every cell: what the pixel at (x, y) is. */
const DRAW = [
  ...Object.values(SHAPES).map((shape) => (x, y) => solid(shape(x, y), 0.14)),
  ...Object.values(SHAPES).map((shape) => (x, y) => hollow(shape(x, y), 0.14, 0.2)),
  (x, y) => solid(tick(x, y), 0.13),
  (x, y) => solid(Math.hypot(x, y) - 0.8, 0.1),
  (x, y) => solid(Math.abs(Math.hypot(x, y) - 0.8) - 0.065, 0.055),
  (x, y) => put(1, clamp01(1 - Math.hypot(x, y)) ** 1.7),
  (x, y) => solid(hand(x, y), 0.12),
  (x, y) => solid(Math.abs(Math.hypot(x, y) - 0.8) - 0.024, 0.03),
  (x, y) => solid(Math.abs(Math.hypot(x, y) - 0.8) - 0.04, 0.035),
];

const SIZE = GRID * CELL;
const data = { pixels: /** @type {Uint8Array|null} */ (null), done: 0 };

function drawCell(cell) {
  data.pixels ??= new Uint8Array(SIZE * SIZE * 4);
  const draw = DRAW[cell];
  const left = (cell % GRID) * CELL;
  const bottom = Math.floor(cell / GRID) * CELL;
  for (let j = 0; j < CELL; j++) {
    for (let i = 0; i < CELL; i++) {
      draw(((i + 0.5) / CELL) * 2 - 1, ((j + 0.5) / CELL) * 2 - 1);
      const at = ((bottom + j) * SIZE + left + i) * 4;
      for (let c = 0; c < 3; c++) data.pixels[at + c] = INK[c] + (255 - INK[c]) * pixel.white + 0.5;
      data.pixels[at + 3] = pixel.cover * 255 + 0.5;
    }
  }
}

/**
 * Draw what is left of the picture, one drawing per step, ahead of its first use.
 * @yields {() => void}
 */
export function* atlasSteps() {
  while (data.done < DRAW.length) yield () => drawCell(data.done++);
}

/** A texture of its own for whoever asks, to dispose with its material. The drawing is made once. */
export function atlasTexture() {
  for (const step of atlasSteps()) step();
  const texture = new DataTexture(data.pixels, SIZE, SIZE);
  texture.colorSpace = SRGBColorSpace;
  texture.magFilter = LinearFilter;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}
