/**
 * @file The live levels, in order and without a gap. Each part of ten goes in
 * when what its levels need is there (docs/plan.md, packages V1 to V3).
 */

import { LEVELS as PART_1 } from './part-01.js';
import { LEVELS as PART_2 } from './part-02.js';
import { LEVELS as PART_3 } from './part-03.js';
import { LEVELS as PART_4 } from './part-04.js';
import { LEVELS as PART_5 } from './part-05.js';

/** @type {readonly import('../contracts.js').Level[]} */
export const LEVELS = Object.freeze([PART_1, PART_2, PART_3, PART_4, PART_5].flat());
