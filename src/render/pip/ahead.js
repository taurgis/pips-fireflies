/** @file Pip made in small steps, from pips-engine; steady, as in Pip.js. */

import { createPipAhead as ahead } from 'pips-engine/fox/ahead.js';

/** @param {NonNullable<Parameters<typeof ahead>[0]>} [options] */
export const createPipAhead = (options = {}) => ahead({ steady: true, ...options });
