/**
 * @file The drawings only the play screen uses: the shape of each light, so that
 * colour is never the only signal, Pip's help sign, Wipe and the night map.
 */

import { LIGHT_COLOURS } from '../../shared/colors.js';

const PATHS = {
  // The four lights: star, drop, heart, square.
  yellow: 'M12 2.5l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.3l-5.8 3.1 1.1-6.5-4.7-4.6 6.5-.9z',
  blue: 'M12 2.5c3.6 4.8 7 8.6 7 12.2a7 7 0 0 1-14 0c0-3.6 3.4-7.4 7-12.2z',
  red: 'M12 20.5C6 16 3 12.8 3 9a4.6 4.6 0 0 1 9-1.6A4.6 4.6 0 0 1 21 9c0 3.8-3 7-9 11.5z',
  green: 'M6 4.5h12a1.5 1.5 0 0 1 1.5 1.5v12a1.5 1.5 0 0 1-1.5 1.5H6A1.5 1.5 0 0 1 4.5 18V6A1.5 1.5 0 0 1 6 4.5z',
  // Buttons.
  ask: 'M8.5 8.5a3.5 3.5 0 1 1 5 3.2c-1 .5-1.5 1.1-1.5 2.3M12 18.5v.01',
  wipe: 'M8 19.5 3.5 15a1.5 1.5 0 0 1 0-2.1L12.4 4a1.5 1.5 0 0 1 2.1 0l5.5 5.5a1.5 1.5 0 0 1 0 2.1L12 19.5zM8 19.5h12M8.5 8l7.5 7.5',
  map: 'M3.5 6.5 9 4l6 2.5 5.5-2.5v13.5L15 20l-6-2.5-5.5 2.5zM9 4v13.5M15 6.5V20',
};

/** @param {keyof typeof PATHS} name @param {string} [extra] class names */
export function drawing(name, extra = '') {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  const light = name in LIGHT_COLOURS;
  svg.setAttribute('class', `${light ? 'play-shape' : 'play-icon'} play-icon--${name} ${extra}`.trim());
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', PATHS[name]);
  if (light) path.setAttribute('fill', LIGHT_COLOURS[/** @type {keyof typeof LIGHT_COLOURS} */ (name)]);
  svg.append(path);
  return svg;
}
