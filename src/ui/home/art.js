/**
 * @file The drawings of these screens, as SVG nodes: a lantern on the road, what
 * grows in each place, and the signs on the buttons for the map and the jars.
 * A child who cannot read yet finds its way by these.
 */

const SVG = 'http://www.w3.org/2000/svg';
const INK = '#173f45';

/** @param {string} tag @param {Record<string, string|number>} attributes */
function node(tag, attributes) {
  const element = document.createElementNS(SVG, tag);
  for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, String(value));
  return element;
}

/** @param {string} viewBox @param {string} classes @param {Element[]} children */
function picture(viewBox, classes, children) {
  const svg = node('svg', { viewBox, class: classes, 'aria-hidden': 'true', focusable: 'false' });
  svg.append(...children);
  return svg;
}

/** A shape with the ink line of the series. */
const shape = (d, fill, extra = {}) => node('path', { d, fill, stroke: INK, 'stroke-width': 2, 'stroke-linejoin': 'round', ...extra });
/** A stroke without a fill. */
const line = (d, stroke, width = 2) => node('path', { d, fill: 'none', stroke, 'stroke-width': width, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
const circle = (cx, cy, r, fill, extra = {}) => node('circle', { cx, cy, r, fill, ...extra });

/** The road winding away: the button for the night map. */
export const mapSign = () => picture('0 0 48 48', 'home-sign', [
  line('M14 44c0-10 22-8 22-18S14 20 14 11', INK, 9),
  line('M14 44c0-10 22-8 22-18S14 20 14 11', '#ffd23e', 4),
  circle(14, 9, 6, '#ffd23e', { stroke: INK, 'stroke-width': 2.5 }),
]);

/** A jar with a light in it: the button for the jars. */
export const jarSign = () => picture('0 0 48 48', 'home-sign', [
  shape('M13 16h22c3 2 4 4 4 8v15c0 3-3 5-6 5H15c-3 0-6-2-6-5V24c0-4 1-6 4-8z', '#dff3fb', { 'stroke-width': 2.5 }),
  shape('M14 8h20v8H14z', '#c8874a', { 'stroke-width': 2.5 }),
  circle(24, 31, 9, '#ffd23e', { opacity: 0.45 }),
  circle(24, 31, 5, '#ffd23e', { stroke: INK, 'stroke-width': 2 }),
]);

/** A lantern of the road. Its glass is coloured by CSS: dim, or burning. */
export const lantern = () => picture('0 0 32 40', 'home-lantern', [
  line('M12 6a4 4 0 0 1 8 0', INK, 2.5),
  shape('M9 6h14l2 5H7z', '#e3ad3f'),
  shape('M8 11h16c3 3 4 6 4 10s-1 8-4 11H8c-3-3-4-7-4-11s1-7 4-10z', 'none', { class: 'home-glass' }),
  line('M10 16c-1 2-2 3-2 6', '#fffbf1', 2),
  shape('M7 32h18l-2 5H9z', '#e3ad3f'),
]);

/** What grows in each place, 48 by 48. */
const PLACES = {
  garden: () => [
    line('M24 44V26M24 36c-6 0-10-3-11-8 6 0 10 3 11 8zM24 33c5 0 9-3 10-7-5 0-9 2-10 7z', '#57b868', 3),
    ...[[24, 11], [32, 17], [29, 26], [19, 26], [16, 17]].map(([x, y]) => circle(x, y, 7, '#ff8fb0', { stroke: INK, 'stroke-width': 2 })),
    circle(24, 19, 6, '#ffd23e', { stroke: INK, 'stroke-width': 2 }),
  ],
  pond: () => [
    shape('M24 30c11 0 20 3 20 7s-9 7-20 7S4 41 4 37s9-7 20-7l-4 6z', '#57b868'),
    shape('M24 34c-5-4-5-12 0-19 5 7 5 15 0 19z', '#ffffff'),
    shape('M24 34c-8 0-13-5-13-11 8 0 12 4 13 11z', '#ffc3d6'),
    shape('M24 34c8 0 13-5 13-11-8 0-12 4-13 11z', '#ffc3d6'),
  ],
  forest: () => [
    shape('M19 25h10l2 15c0 3-14 3-14 0z', '#fdeed6'),
    shape('M5 26c0-12 8-20 19-20s19 8 19 20z', '#c58bff'),
    circle(17, 17, 3.5, '#ffffff'), circle(30, 14, 3, '#ffffff'), circle(33, 22, 3.5, '#ffffff'),
  ],
  beach: () => [
    line('M24 44c2-12 1-20-2-27', '#c8874a', 5),
    shape('M22 17C16 10 8 11 4 17c7-2 12-1 18 0z', '#57b868'),
    shape('M22 17C24 8 32 4 40 8c-8 1-13 4-18 9z', '#57b868'),
    shape('M22 17c8-3 17 0 20 8-7-5-13-7-20-8z', '#57b868'),
    shape('M8 44c6-5 26-5 32 0z', '#ffe2a8'),
  ],
  snow: () => [
    shape('M24 4l12 14h-6l10 12h-8l9 11H7l9-11H8l10-12h-6z', '#2f7a66'),
    line('M24 8l6 7M24 8l-6 7M16 29h8M27 19h5', '#ffffff', 3),
    shape('M21 41h6v5h-6z', '#8a6448'),
  ],
  roofs: () => [
    shape('M9 24h30v20H9z', '#c96a52'),
    shape('M31 8h6v12h-6z', '#8a6448'),
    shape('M4 26 24 8l20 18z', '#a3404f'),
    shape('M19 30a5 5 0 0 1 10 0v9H19z', '#ffd23e'),
  ],
  cave: () => [
    shape('M19 44l-5-26 8-13 8 13-4 26z', '#8fd8ff'),
    shape('M9 44 4 30l6-7 7 9 3 12z', '#b48cff'),
    shape('M28 44l4-18 8-6 4 10-7 14z', '#7ef0d0'),
    line('M20 16l2-6', '#ffffff', 2),
  ],
  clouds: () => [
    circle(31, 17, 11, '#ffd23e', { stroke: INK, 'stroke-width': 2 }),
    shape('M12 42a8 8 0 0 1-1-16c2-8 14-10 18-2 8-2 14 3 13 9 0 5-4 9-9 9z', '#ffffff'),
  ],
};

/** @param {import('../../contracts.js').PlaceName} place @param {string} [extra] class names */
export const placeSign = (place, extra = '') => picture('0 0 48 48', `home-grows ${extra}`.trim(), PLACES[place]());

/**
 * A piece of one row of the road, from a point of the row to a later one. It
 * stretches with its row, which cuts off what goes past its edges.
 * @param {number[]} across where the whole row is, 0 to 100 from the left, at even
 *   steps upward: one step below the bottom edge to one above the top, so that rows meet
 * @param {{from?: number, to?: number, lit?: boolean}} [piece] the points it runs
 *   between, both included
 */
export function road(across, { from = 0, to = across.length - 1, lit = false } = {}) {
  const step = 100 / (across.length - 3);
  const point = (k) => `${across[k].toFixed(1)} ${(100 - (k - 1) * step).toFixed(1)}`;
  const d = Array.from({ length: to - from + 1 }, (_, i) => `${i ? 'L' : 'M'}${point(from + i)}`).join(' ');
  const stretch = { d, fill: 'none', 'vector-effect': 'non-scaling-stroke', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
  const svg = picture('0 0 100 100', lit ? 'home-path is-lit' : 'home-path', [
    node('path', { ...stretch, class: 'home-path-edge' }),
    node('path', { ...stretch, class: 'home-path-middle' }),
  ]);
  svg.setAttribute('preserveAspectRatio', 'none');
  return svg;
}
