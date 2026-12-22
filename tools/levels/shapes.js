/** The signs of the pictures: each colour has its own shape (star, drop, heart, square). */
import { INK, LIGHT_COLOURS } from '../../src/shared/colors.js';

const n = (/** @type {number} */ v) => Math.round(v * 1000) / 1000;

const PATHS = {
  yellow: () => {
    const points = Array.from({ length: 10 }, (_, i) => {
      const r = i % 2 ? 0.46 : 1;
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      return `${n(r * Math.cos(a))},${n(r * Math.sin(a) + 0.05)}`;
    });
    return `M${points.join('L')}Z`;
  },
  blue: () => 'M0,-1.05C0.45,-0.45 0.75,-0.05 0.75,0.3A0.75,0.75 0 0 1 -0.75,0.3C-0.75,-0.05 -0.45,-0.45 0,-1.05Z',
  red: () => 'M0,0.85C-0.6,0.4 -0.98,0 -0.98,-0.36C-0.98,-0.7 -0.72,-0.9 -0.45,-0.9C-0.23,-0.9 -0.07,-0.76 0,-0.58C0.07,-0.76 0.23,-0.9 0.45,-0.9C0.72,-0.9 0.98,-0.7 0.98,-0.36C0.98,0 0.6,0.4 0,0.85Z',
  green: () => 'M-0.78,-0.78H0.78V0.78H-0.78Z',
};

/** The shape of a colour around [x, z], `r` board units from its middle. */
export const shape = (/** @type {keyof typeof PATHS} */ color, x, z, r, extra = '') => `<path d="${PATHS[color]()}" transform="translate(${n(x)} ${n(z)}) scale(${n(r)})" fill="${LIGHT_COLOURS[color]}" stroke="${INK}" stroke-width="${n(0.05 / r)}" stroke-linejoin="round" ${extra}/>`;

export const circle = (x, z, r, attrs) => `<circle cx="${n(x)}" cy="${n(z)}" r="${n(r)}" ${attrs}/>`;
export const text = (x, z, size, words, attrs = '') => `<text x="${n(x)}" y="${n(z)}" font-size="${size}" font-family="sans-serif" text-anchor="middle" ${attrs}>${String(words).replaceAll('&', '&amp;').replaceAll('<', '&lt;')}</text>`;
export const line = (points, attrs) => `<path d="M${points.map(([x, z]) => `${n(x)},${n(z)}`).join('L')}" fill="none" stroke-linecap="round" stroke-linejoin="round" ${attrs}/>`;
