/**
 * @file Triangles with their light painted in: what stands on the bottom of the
 * sea far off. Every shape has a side in the light (left, above) and one in the
 * shade, so that it looks round without a lamp. `haze` says how much water or air
 * lies in front of a corner: 0 near, 1 gone.
 */

import { BufferAttribute, BufferGeometry, Color } from 'three';

const WHITE = new Color(1, 1, 1);
const lit = (colour, k) => {
  const c = new Color(colour);
  return k >= 0 ? c.lerp(WHITE, k) : c.multiplyScalar(1 + k);
};

/** A list of triangles that becomes one geometry. */
export function soup() {
  const position = [];
  const colour = [];
  const haze = [];
  const self = {
    tri(a, b, c, colours, h) {
      [a, b, c].forEach((point, i) => {
        const at = Array.isArray(colours) ? colours[i] : colours;
        position.push(point[0], point[1], point[2]);
        colour.push(at.r, at.g, at.b);
        haze.push(typeof h === 'number' ? h : h[i]);
      });
    },
    quad(a, b, c, d, [ca, cb, cc, cd], h) {
      const [ha, hb, hc, hd] = typeof h === 'number' ? [h, h, h, h] : h;
      self.tri(a, b, c, [ca, cb, cc], [ha, hb, hc]);
      self.tri(a, c, d, [ca, cc, cd], [ha, hc, hd]);
    },
    get count() { return position.length / 9; },
    build() {
      const geometry = new BufferGeometry();
      geometry.setAttribute('position', new BufferAttribute(new Float32Array(position), 3));
      geometry.setAttribute('color', new BufferAttribute(new Float32Array(colour), 3));
      geometry.setAttribute('haze', new BufferAttribute(new Float32Array(haze), 1));
      return geometry;
    },
  };
  return self;
}

/** A boulder or a round coral: half a ball, lit from the upper left. */
export function dome(made, [x, y, z], [rx, ry], colour, h, n = 9) {
  const rings = 3;
  const at = (i, j) => {
    const a = Math.PI * (1 - i / n);
    const r = 1 - (j / rings) ** 1.6;
    const px = Math.cos(a) * r;
    const py = Math.sin(a) * r;
    const wob = 1 + Math.sin(a * 5 + x) * 0.05;
    const light = Math.max(-0.5, Math.min(0.42, (-px * 0.5 + py * 0.62) - 0.16));
    return { p: [x + px * rx * wob, y + py * ry * wob, z + (1 - r) * 0.3], c: lit(colour, light) };
  };
  for (let j = 0; j < rings; j += 1) {
    for (let i = 0; i < n; i += 1) {
      const [a, b, c, d] = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)];
      made.quad(a.p, d.p, c.p, b.p, [a.c, d.c, c.c, b.c], h);
    }
  }
}

/** A point of rock, ice or crystal: a lit and a shaded face. */
export function spike(made, [x, y, z], [wide, high], colour, h, lean = 0) {
  const top = [x + lean, y + high, z];
  const ridge = [x + wide * 0.12, y, z + 0.1];
  const [light, dark, crest] = [lit(colour, 0.2), lit(colour, -0.26), lit(colour, 0.42)];
  made.tri([x - wide, y, z], ridge, top, [light, light, crest], h);
  made.tri(ridge, [x + wide, y, z], top, [dark, lit(colour, -0.4), light], h);
}

/** A weed that reaches up in a wave, with a lit edge. */
export function ribbon(made, [x, y, z], [wide, high], colour, h, seed = 0) {
  const steps = 7;
  const at = (k) => x + Math.sin(k * 5 + seed) * 0.16 * high * 0.4 * k;
  for (let i = 0; i < steps; i += 1) {
    const [a, b] = [i / steps, (i + 1) / steps];
    const [wa, wb] = [a, b].map((k) => wide * (1 - k * 0.75));
    const [ya, yb] = [y + a * high, y + b * high];
    const [dark, light] = [lit(colour, -0.28), lit(colour, 0.2)];
    made.quad([at(a) - wa, ya, z], [at(a), ya, z], [at(b), yb, z], [at(b) - wb, yb, z], [light, light, light, light], h);
    made.quad([at(a), ya, z], [at(a) + wa, ya, z], [at(b) + wb, yb, z], [at(b), yb, z], [dark, dark, dark, dark], h);
  }
}

/** A coral with arms, thick below and round at its tips. */
export function branches(made, [x, y, z], size, colour, h) {
  const arm = (x0, y0, a, long, wide) => {
    const [x1, y1] = [x0 + Math.cos(a) * long, y0 + Math.sin(a) * long];
    const [nx, ny] = [-Math.sin(a) * wide, Math.cos(a) * wide];
    const [light, dark] = [lit(colour, 0.24), lit(colour, -0.2)];
    made.quad([x0 + nx, y0 + ny, z], [x0, y0, z], [x1, y1, z], [x1 + nx * 0.8, y1 + ny * 0.8, z], [light, light, light, light], h);
    made.quad([x0, y0, z], [x0 - nx, y0 - ny, z], [x1 - nx * 0.8, y1 - ny * 0.8, z], [x1, y1, z], [dark, dark, dark, dark], h);
    dome(made, [x1, y1 - wide * 0.2, z + 0.01], [wide, wide], colour, h, 5);
    return [x1, y1];
  };
  const s = size;
  const [mx, my] = arm(x, y, Math.PI / 2, 0.45 * s, 0.11 * s);
  arm(mx, my, 2.15, 0.5 * s, 0.09 * s);
  arm(mx, my, 1.0, 0.56 * s, 0.09 * s);
  arm(x, y + 0.2 * s, 2.6, 0.4 * s, 0.08 * s);
  arm(x, y + 0.25 * s, 0.5, 0.38 * s, 0.08 * s);
}

/** An arch of rock, with light on its back and shade inside. */
export function arch(made, [x, y, z], [rx, ry], colour, h) {
  const n = 12;
  const at = (i, k) => {
    const a = Math.PI * (1 - i / n);
    const thick = 0.5 + 0.12 * Math.sin(i * 2.3);
    const r = 1 - thick * k * 0.9;
    return [x + Math.cos(a) * rx * r, y + Math.max(0, Math.sin(a)) * ry * r, z + k * 0.02];
  };
  for (let i = 0; i < n; i += 1) {
    const a = Math.PI * (1 - (i + 0.5) / n);
    const light = -Math.cos(a) * 0.2 + Math.sin(a) * 0.25 - 0.1;
    const [out, mid, inn] = [lit(colour, light + 0.1), lit(colour, light - 0.06), lit(colour, -0.42)];
    made.quad(at(i, 0), at(i, 0.6), at(i + 1, 0.6), at(i + 1, 0), [out, mid, mid, out], h);
    made.quad(at(i, 0.6), at(i, 1), at(i + 1, 1), at(i + 1, 0.6), [mid, inn, inn, mid], h);
  }
}

/** A post, a mast or a pipe: a strip lit on its left. `glow` makes its top a light. */
export function post(made, [x, y, z], [wide, high], colour, h, lean = 0, glow = null) {
  const [light, dark] = [lit(colour, 0.18), lit(colour, -0.3)];
  const top = [x + lean, y + high];
  made.quad([x - wide, y, z], [x, y, z], [top[0], top[1], z], [top[0] - wide * 0.8, top[1], z], [light, light, light, light], h);
  made.quad([x, y, z], [x + wide, y, z], [top[0] + wide * 0.8, top[1], z], [top[0], top[1], z], [dark, dark, dark, dark], h);
  if (glow) dome(made, [top[0], top[1] - wide * 0.4, z + 0.02], [wide * 1.5, wide * 1.6], glow, h * 0.5, 6);
}

/**
 * One rise of the bottom: its skin in patches, lit where it faces the light, pale
 * along its crest and gone in the haze at its foot.
 * @param {{ z: number, deep: number, crest: (x: number) => number, colours: string[], haze: number,
 *   veil?: (x: number) => number, wide?: number, step?: number }} ridge
 */
export function rise(made, ridge, floor, seed) {
  const { z, deep, crest, colours, haze, veil = () => 0, wide = 24, step = 0.55 } = ridge;
  const rows = 4;
  const count = Math.ceil((2 * wide) / step);
  const X = (i, j) => -wide + i * step + (j % 2) * step * 0.4;
  const point = (i, j) => {
    const x = X(i, j);
    const v = j / rows;
    return [x, floor + (crest(x) - floor) * Math.sin((v * Math.PI) / 2), z - deep * (1 - Math.cos((v * Math.PI) / 2))];
  };
  const shade = (i, j) => {
    const x = X(i, j);
    const slope = (crest(x + 0.4) - crest(x - 0.4)) / 0.8;
    const pick = colours[Math.abs(Math.floor(Math.sin(Math.floor(x / 1.7 + j * 0.6 + seed) * 12.9) * 43.7)) % colours.length];
    const light = Math.max(-0.36, Math.min(0.3, slope * 0.42 + (j / rows) * 0.16 - 0.1));
    return lit(pick, j === rows ? light + 0.16 : light);
  };
  // Haze lies in the hollow, so that one rise stands off the next.
  const thick = (i, j) => Math.min(1, haze + veil(X(i, j)) + (1 - j / rows) ** 2 * 0.4);
  for (let j = 0; j < rows; j += 1) {
    for (let i = 0; i < count; i += 1) {
      made.quad(point(i, j), point(i + 1, j), point(i + 1, j + 1), point(i, j + 1),
        [shade(i, j), shade(i + 1, j), shade(i + 1, j + 1), shade(i, j + 1)], [thick(i, j), thick(i + 1, j), thick(i + 1, j + 1), thick(i, j + 1)]);
    }
  }
}
