/** @file Fireflies as plain boxes. A stand-in; package F1 makes the figures. */

import { createBoxes } from './boxes.js';

/** @param {number} max */
export const createFireflies = (max) => createBoxes(max, [0.45, 0.45, 0.45]);
