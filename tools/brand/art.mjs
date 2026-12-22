/**
 * @file The drawing of the game: Pip's head, the firefly, the name and the
 * colours. The series rule is Pip's face from the front plus the one thing of
 * this game, on one flat colour. Change it here and run `npm run images`: that
 * redraws the icons, the launch images and the drawings in index.html (loading
 * screen, name on the start screen, error screens).
 *
 * Head and scarf are Pip's Pocket Forts' own (`pip-fox` in its index.html, MIT,
 * same author), so that he is the same fox in every game.
 */

import { INK, LIGHT_COLOURS } from '../../src/shared/colors.js';
import { LANTERN_X, MAIN, NAME_WIDTH, TOP } from './name.mjs';

/** The one flat colour behind the icon: a lighter night than the game's own, apart from Forts' teal. */
export const GROUND = '#353c82';
const GLOW = LIGHT_COLOURS.yellow;
const SUN = '#ffc53d';
const BRASS = '#e3ad3f';
const CREAM = '#fffbf1';
const WING = '#dff3ff';
/** The head of a firefly, as on the board. */
const LAVENDER = '#b9aee2';

const outline = (width) => `stroke="${INK}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"`;

/** Pip from the front, in a field of 120 by 120 with his ears at the top. */
const HEAD = [
  `<path d="M28 42 25 12l24 17m43 13L95 12 71 29" fill="#e87b3c" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`,
  `<path d="m30 25 3 14 10-8zm60 0-3 14-10-8z" fill="${INK}"/>`,
  `<path d="M27 47c0-19 15-29 33-29s33 10 33 29v15c0 20-15 31-33 31S27 82 27 62z" fill="#f29a4a" stroke="${INK}" stroke-width="4"/>`,
  '<path d="M30 60c8-2 15-8 19-17 4 8 9 12 14 12s10-4 14-12c4 9 11 15 17 17 0 18-11 29-29 29S30 78 30 60z" fill="#fff3d6"/>',
  `<circle cx="45" cy="52" r="4.5" fill="${INK}"/><circle cx="75" cy="52" r="4.5" fill="${INK}"/>`,
  '<circle cx="46.5" cy="50.5" r="1.4" fill="#fff"/><circle cx="76.5" cy="50.5" r="1.4" fill="#fff"/>',
  `<path d="m54 68 6-4 6 4-6 5z" fill="${INK}"/>`,
  `<path d="M60 73v4m0 0c-4 5-9 4-11 1m11-1c4 5 9 4 11 1" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`,
  `<path d="M39 91c12 7 30 7 42 0l4 10c-15 9-35 9-50 0z" fill="#19b8d0" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`,
  `<path d="m77 99 12 12-16-2z" fill="#ff6f61" stroke="${INK}" stroke-width="3"/>`,
];

/** The light around the firefly, apart so that it can breathe while the game loads. */
const HALO = [`<circle cx="60" cy="6" r="27" fill="${GLOW}" opacity="0.24"/>`];

/** A firefly above his head, flying towards you, in the same field. Draw it before the head. */
const STALKS = 'M55-11q-2-8-9-9m19 9q2-8 9-9';
const FIREFLY = [
  `<ellipse cx="39" cy="-2" rx="17" ry="9" transform="rotate(28 39 -2)" fill="${WING}" ${outline(4)}/>`,
  `<ellipse cx="81" cy="-2" rx="17" ry="9" transform="rotate(-28 81 -2)" fill="${WING}" ${outline(4)}/>`,
  `<circle cx="60" cy="7" r="16" fill="${GLOW}" ${outline(4)}/>`,
  // Ink around lavender, so that the feelers show on a dark ground too.
  `<path d="${STALKS}" fill="none" ${outline(6)}/>`,
  `<path d="${STALKS}" fill="none" stroke="${LAVENDER}" stroke-width="2" stroke-linecap="round"/>`,
  `<circle cx="46" cy="-20" r="3.8" fill="${GLOW}" ${outline(2.5)}/><circle cx="74" cy="-20" r="3.8" fill="${GLOW}" ${outline(2.5)}/>`,
  `<ellipse cx="60" cy="-3" rx="13" ry="10.5" fill="${LAVENDER}" ${outline(4)}/>`,
  '<circle cx="54.6" cy="-4" r="4" fill="#fff"/><circle cx="65.4" cy="-4" r="4" fill="#fff"/>',
  `<circle cx="55.2" cy="-3.4" r="2.6" fill="${INK}"/><circle cx="64.8" cy="-3.4" r="2.6" fill="${INK}"/>`,
];

/** The lantern that stands for the first I, around x = 0. */
const LANTERN = [
  `<circle cy="160" r="66" fill="${GLOW}" opacity="0.28"/>`,
  `<circle cy="84" r="12" fill="none" stroke="${INK}" stroke-width="18"/><circle cy="84" r="12" fill="none" stroke="${BRASS}" stroke-width="7"/>`,
  `<path d="M-23 112c-15 14-16 66 0 84h46c16-18 15-70 0-84z" fill="${GLOW}" ${outline(8)}/>`,
  '<path d="M-18 132q-6 20 0 40" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/>',
  `<path d="M-19 96h38l12 18h-62z" fill="${BRASS}" ${outline(8)}/>`,
  `<path d="M-27 194h54l7 30h-68z" fill="${BRASS}" ${outline(8)}/>`,
];

/** Cream letters with ink behind them, for a night sky. */
const letters = (d) =>
  `<path fill="${CREAM}" stroke="${INK}" stroke-width="14" stroke-linejoin="round" paint-order="stroke" d="${d}"/>`;

/** The name with the yellow line of the series under it. */
const NAME = [
  letters(TOP),
  `<rect x="0" y="238" width="${NAME_WIDTH}" height="22" rx="11" fill="${SUN}"/>`,
  letters(MAIN),
  `<g transform="translate(${LANTERN_X} 0)">`,
  ...LANTERN.map((line) => `  ${line}`),
  '</g>',
];

/** What each drawing fills; the screens use the same numbers. */
export const BOXES = {
  pip: '18 -28 84 142',
  name: `-10 -14 ${NAME_WIDTH + 20} 284`,
};

/**
 * The square icon, 512 wide.
 * @param {{ rounded?: boolean, scale?: number }} [look] `scale` is the size of one
 *   unit of the drawing; a maskable icon needs a smaller one to stay inside the
 *   circle that every launcher keeps.
 */
export function iconSvg({ rounded = false, scale = 3.35 } = {}) {
  return [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">',
    `  <rect width="512" height="512"${rounded ? ' rx="112"' : ''} fill="${GROUND}"/>`,
    `  <g transform="translate(256 256) scale(${scale}) translate(-60 -44)">`,
    ...[...HALO, ...FIREFLY, ...HEAD].map((line) => `    ${line}`),
    '  </g>',
    '</svg>',
    '',
  ].join('\n');
}

/** The drawings as index.html holds them, once, for every screen to use. */
export function drawings() {
  const group = (id, lines) => [`      <g id="${id}">`, ...lines.map((line) => `        ${line}`), '      </g>'];
  return [
    '  <svg width="0" height="0" style="position:absolute" aria-hidden="true">',
    '    <defs>',
    ...group('pip-head', HEAD),
    ...group('firefly-glow', HALO),
    ...group('firefly', FIREFLY),
    ...group('pip-name', NAME),
    '    </defs>',
    '  </svg>',
  ].join('\n');
}

/** Screens of iPhones and iPads: width and height in points, upright, and pixels per point. */
const DEVICES = [
  [320, 568, 2], [375, 667, 2], [414, 736, 3], [375, 812, 3], [414, 896, 2], [414, 896, 3],
  [390, 844, 3], [428, 926, 3], [393, 852, 3], [430, 932, 3], [402, 874, 3], [420, 912, 3], [440, 956, 3],
  // iPhone Duo, closed and open.
  [466, 678, 3], [669, 951, 3],
  [744, 1133, 2], [768, 1024, 2], [810, 1080, 2], [834, 1112, 2], [820, 1180, 2], [834, 1194, 2],
  [834, 1210, 2], [1024, 1366, 2], [1032, 1376, 2],
];

/** Each device upright and on its side, because a child often holds an iPad sideways. */
export const LAUNCH = DEVICES.flatMap(([width, height, ratio]) => ['portrait', 'landscape'].map((orientation) => {
  const [w, h] = orientation === 'portrait' ? [width, height] : [height, width];
  return { width, height, ratio, orientation, view: { width: w, height: h }, file: `splash/splash-${w * ratio}x${h * ratio}.png` };
}));

/** iOS shows a launch image only if one of these fits the device exactly. */
const launchLinks = () => LAUNCH.map(({ width, height, ratio, orientation, file }) =>
  `  <link rel="apple-touch-startup-image" href="./${file}" media="(device-width: ${width}px) and (device-height: ${height}px) and (-webkit-device-pixel-ratio: ${ratio}) and (orientation: ${orientation})">`,
).join('\n');

/** Put `text` between the lines `<!-- name -->` and `<!-- /name -->`. */
function between(html, name, text) {
  const pattern = new RegExp(`(<!-- ${name} -->\\n)[\\s\\S]*?(\\n[ \\t]*<!-- /${name} -->)`);
  if (!pattern.test(html)) throw new Error(`index.html: the ${name} marks are missing`);
  return html.replace(pattern, (_, open, close) => `${open}${text}${close}`);
}

export const withDrawings = (html) => between(between(html, 'launch-images', launchLinks()), 'drawings', drawings());
