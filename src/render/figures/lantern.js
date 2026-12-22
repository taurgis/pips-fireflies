/** @file Lanterns as plain boxes. A stand-in; package F1 makes the figures. */

import { createBoxes } from './boxes.js';

/** @param {number} max */
export const createLanterns = (max) => createBoxes(max, [0.9, 0.5, 0.9]);
