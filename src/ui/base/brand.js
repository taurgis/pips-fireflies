/**
 * @file The drawings of the game on a screen: Pip's head under a firefly.
 * index.html holds them once; this only points at them. The drawn name comes
 * with the brand package (docs/plan.md, BR).
 */

import './brand.css';

const SVG = 'http://www.w3.org/2000/svg';

/** Pip with a firefly, as on the loading screen. */
export function pipEmblem() {
  const svg = document.createElementNS(SVG, 'svg');
  svg.setAttribute('viewBox', '20 -20 80 134');
  svg.setAttribute('class', 'brand-emblem');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  svg.append(...['firefly', 'pip-head'].map((id) => {
    const use = document.createElementNS(SVG, 'use');
    use.setAttribute('href', `#${id}`);
    return use;
  }));
  return svg;
}
