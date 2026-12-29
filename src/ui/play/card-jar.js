/**
 * @file A light jar on the card after a level: the jar with its firefly, and
 * what the child did to earn it. It takes the place of the heading and of Pip's
 * line, so that the card stays about as low as any other.
 */

import './card-jar.css';
import { jarColour } from '../../shared/jar-colours.js';
import { INK } from '../../shared/colors.js';
import { jarFor, jarTitle } from '../base/jar.js';
import { plain } from 'pips-engine/ui/play/rest.js';

const NS = 'http://www.w3.org/2000/svg';
const part = (name, attributes) => {
  const node = document.createElementNS(NS, name);
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
  return node;
};

/** The same jar as on the shelf, in small. @param {string} feat */
function jarArt(feat) {
  const colour = jarColour(feat);
  const svg = part('svg', { viewBox: '0 0 40 48', class: 'play-jar', 'aria-hidden': 'true', focusable: 'false' });
  const line = { stroke: INK, 'stroke-width': '2', 'stroke-linejoin': 'round' };
  svg.append(
    part('path', { d: 'M11 12h18q7 3 7 11v16q0 7-7 7H11q-7 0-7-7V23q0-8 7-11z', fill: '#dff3ff', ...line }),
    part('circle', { cx: '20', cy: '31', r: '12', fill: colour, opacity: '0.55' }),
    // A firefly: two wings, a dark head and the light.
    part('ellipse', { cx: '15', cy: '26', rx: '4', ry: '2.6', fill: '#fffbf1', ...line, 'stroke-width': '1.2' }),
    part('ellipse', { cx: '25', cy: '26', rx: '4', ry: '2.6', fill: '#fffbf1', ...line, 'stroke-width': '1.2' }),
    part('circle', { cx: '20', cy: '27', r: '3.4', fill: INK }),
    part('circle', { cx: '20', cy: '34', r: '5', fill: colour, ...line, 'stroke-width': '1.6' }),
    part('rect', { x: '8', y: '11', width: '24', height: '5', rx: '2', fill: colour, ...line, 'stroke-width': '1.4' }),
    part('rect', { x: '10', y: '2', width: '20', height: '9', rx: '3', fill: '#c8874a', ...line }),
  );
  return svg;
}

/** @param {string} feat a name from core/feats.js */
export function jarWords(feat) {
  return { title: jarTitle(), line: plain(jarFor(feat)), art: () => jarArt(feat) };
}
