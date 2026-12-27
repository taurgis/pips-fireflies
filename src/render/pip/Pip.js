/**
 * @file Pip is the fox of pips-engine (`pips-engine/fox/`); Fireflies has him wear
 * nothing extra. He moves in small equal steps (`steady`), so that a leap and a
 * wag are the same on a slow device and a fast one.
 */

import { createPip as create } from 'pips-engine/fox/Pip.js';

export { pipSteps } from 'pips-engine/fox/Pip.js';

/** @param {NonNullable<Parameters<typeof create>[0]>} [options] */
export const createPip = (options = {}) => create({ steady: true, ...options });
