/**
 * @file The drawings of the game on a screen: Pip's head with a firefly, and
 * the name. index.html holds them once (`npm run images` writes them there, from
 * tools/brand/art.mjs); this only points at them.
 */

import './brand.css';

const SVG = 'http://www.w3.org/2000/svg';

/** The part of each drawing that is filled, as in tools/brand/art.mjs. */
export const BOXES = { pip: '22 -30 126 146', name: '-10 -14 1075 284' };

/** @param {string} box @param {string[]} ids @param {string} className */
function drawing(box, ids, className) {
  const svg = document.createElementNS(SVG, 'svg');
  svg.setAttribute('viewBox', box);
  svg.setAttribute('class', className);
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  svg.append(...ids.map((id) => {
    const use = document.createElementNS(SVG, 'use');
    use.setAttribute('href', `#${id}`);
    return use;
  }));
  return svg;
}

/** Pip with a firefly, as on the app icon. */
export const pipEmblem = () => drawing(BOXES.pip, ['firefly-glow', 'pip-head', 'firefly'], 'brand-emblem');

/** The drawn name, for a heading. The words stay in the heading's text. */
export const wordmark = () => drawing(BOXES.name, ['pip-name'], 'wordmark');
