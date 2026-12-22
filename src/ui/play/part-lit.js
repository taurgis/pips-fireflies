/**
 * @file The picture at the end of a part: its lantern on the night road lights
 * up, as it then stands lit on the night map (docs/design.md section 7). No
 * number and no other lanterns, so that nothing shows what is still to come.
 */

import './part-lit.css';
import { INK } from '../../shared/colors.js';

const NS = 'http://www.w3.org/2000/svg';
const part = (name, attributes) => {
  const node = document.createElementNS(NS, name);
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
  return node;
};

const ROAD = 'M4 48C34 30 52 30 80 40S128 58 156 36';

export function createLitPart() {
  const svg = part('svg', { viewBox: '0 0 160 64', class: 'play-lit', 'aria-hidden': 'true', focusable: 'false' });
  const line = { stroke: INK, 'stroke-width': '2.4', 'stroke-linejoin': 'round' };
  svg.append(
    part('path', { d: ROAD, fill: 'none', stroke: '#24485a', 'stroke-width': '10', 'stroke-linecap': 'round' }),
    part('path', { d: ROAD, class: 'play-lit-road', fill: 'none', stroke: '#ffd23e', 'stroke-width': '4', 'stroke-linecap': 'round' }),
    part('circle', { cx: '80', cy: '27', r: '27', class: 'play-lit-glow', fill: '#ffd23e' }),
    // The lantern of the night map: a ring, a roof, the glass and its foot.
    part('path', { d: 'M75 11a5 5 0 0 1 10 0', fill: 'none', ...line }),
    part('rect', { x: '69', y: '17', width: '22', height: '24', rx: '6', class: 'play-lit-glass', fill: '#fff4bf', ...line }),
    part('path', { d: 'M65 19q15-14 30 0z', fill: '#c8874a', ...line }),
    part('rect', { x: '71', y: '40', width: '18', height: '6', rx: '2', fill: '#c8874a', ...line }),
  );
  return svg;
}
