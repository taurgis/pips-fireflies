/** @file Hedgehogs as plain boxes. A stand-in; package F1 makes the figures. */

import { createBoxes } from './boxes.js';

/** @param {number} max */
export const createHedgehogs = (max) => createBoxes(max, [0.8, 0.4, 0.8]);
