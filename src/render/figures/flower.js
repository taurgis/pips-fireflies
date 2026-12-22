/** @file Flowers as plain boxes. A stand-in; package F1 makes the figures. */

import { createBoxes } from './boxes.js';

/** @param {number} max */
export const createFlowers = (max) => createBoxes(max, [0.5, 0.15, 0.5]);
