/**
 * @file The live levels, in order and without a gap. A stand-in of one level
 * until the first ten are in (docs/plan.md, packages ON and D1).
 */

/** @type {readonly import('../contracts.js').Level[]} */
export const LEVELS = Object.freeze([
  {
    id: 1,
    place: 'garden',
    w: 8,
    h: 10.4,
    flies: [{ at: [-3, 2.8], color: 'yellow' }, { at: [3, 2.8], color: 'blue' }],
    lamps: [{ at: [0, -1.4], needs: ['yellow', 'blue'] }],
    rocks: [],
    plan: [[[0, -1.4]], [[0, -1.4]]],
    role: 'show',
    dots: 1,
  },
]);
