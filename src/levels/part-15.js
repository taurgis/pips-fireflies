/** @file Levels 141 to 150: the village roofs. The colour flower (docs/level-plan.md). */

/** @type {import('../contracts.js').Level[]} */
export const LEVELS = [
  // Pip shows the flower: a light that flies through it comes out red.
  {
    id: 141, role: 'show', dots: 1, place: 'roofs', w: 8, h: 10.4,
    flies: [{ at: [-3.05, 4.3], color: 'yellow' }, { at: [2.65, 3.95], color: 'blue' }],
    lamps: [{ at: [-0.4, -2.85], needs: ['yellow', 'red'] }],
    rocks: [[-3.5, -0.4, -1.8, -0.4, 0.3]],
    flowers: [{ at: [2.5, -0.35], color: 'red' }],
    plan: [[[-1.15, -0.03], [-0.4, -2.85]], [[2.5, -0.35], [-0.4, -2.85]]],
    lesson: { idea: 'flower', demo: { lines: [[[-1.15, -0.03], [-0.4, -2.85]], [[-0.4, -2.85]]], redo: 1 } },
  },
  // A flower pot: the heart dips into its flower between two lanterns.
  {
    id: 142, role: 'use', dots: 1, place: 'roofs', w: 8, h: 10.4,
    flies: [{ at: [-3.3, -0.25], color: 'red' }, { at: [3.1, 4.4], color: 'green' }],
    lamps: [{ at: [-2.4, -2.75], needs: ['green', 'yellow'] }, { at: [1.75, -1.15], needs: ['green', 'red'] }],
    rocks: [[-0.95, 3.3, 0.95, 3.25, 0.3], [-0.95, 3.3, -1.4, 1.7, 0.3], [0.95, 3.25, 1.5, 1.75, 0.3]],
    flowers: [{ at: [-0.2, 0.5], color: 'yellow' }],
    plan: [[[1.75, -1.15], [-0.2, 0.5], [-2.4, -2.75]], [[1.75, -1.15], [-2.4, -2.75]]],
  },
  // A bouquet: one friend dips through the blue flower between two lanterns.
  {
    id: 143, role: 'twist', dots: 2, place: 'roofs', w: 8, h: 10.4,
    flies: [{ at: [-2.6, 4.7], color: 'red' }, { at: [3.05, 4.4], color: 'yellow' }, { at: [0.6, 4.45], color: 'green' }],
    lamps: [{ at: [-2.3, -1.45], needs: ['red', 'blue'] }, { at: [-0.2, -3.05], needs: ['green', 'red'] }, { at: [2.6, -1.65], needs: ['yellow', 'green'] }],
    rocks: [[-0.95, 3.1, -0.1, 2.05, 0.3], [0.9, 3, 0.3, 1.95, 0.3]],
    flowers: [{ at: [-0.2, 0.3], color: 'blue' }],
    plan: [[[-1.4, 3.56], [-2.87, 1.64], [-0.2, -3.05], [-2.3, -1.45]], [[2.6, -1.65], [-0.2, 0.3], [-2.3, -1.45]], [[1.55, 3.37], [1.65, 3], [2.6, -1.65], [-0.2, -3.05]]],
  },
  // Up between two chimneys: the heart flies through the yellow flower and arrives as a star.
  {
    id: 144, role: 'breather', dots: 1, place: 'roofs', w: 8, h: 10.4,
    flies: [{ at: [-2.65, -0.55], color: 'green' }, { at: [2.4, 0.1], color: 'red' }, { at: [-0.55, 3.6], color: 'blue' }],
    lamps: [{ at: [-0.15, -3.05], needs: ['blue', 'yellow'] }, { at: [0.1, 1.75], needs: ['red', 'green'] }],
    rocks: [[-1.7, -1.75, 0.7], [1.85, -1.75, 0.7]],
    flowers: [{ at: [0.15, -0.4], color: 'yellow' }],
    plan: [[[0.1, 1.75]], [[0.1, 1.75], [0.15, -0.4], [-0.15, -3.05]], [[-1.84, 0.58], [-0.15, -3.05]]],
  },
  // A flower in the far corner of two garden beds: up to fetch its colour, and all the way back.
  {
    id: 145, role: 'stretch', dots: 2, place: 'roofs', w: 8, h: 10.4, light: 16.5,
    flies: [{ at: [-2.65, 3.65], color: 'yellow' }, { at: [2.75, -4.55], color: 'green' }, { at: [2.8, 3.7], color: 'blue' }],
    lamps: [{ at: [-1.9, -3.05], needs: ['green', 'blue'] }, { at: [0.85, -0.55], needs: ['yellow', 'green'] }, { at: [-1.1, 1.85], needs: ['red', 'blue'] }],
    rocks: [[-3.5, -0.4, -1.5, -0.45, 0.3], [3.55, 1.1, 1.25, 1.1, 0.3]],
    flowers: [{ at: [2.4, -2.4], color: 'red' }],
    plan: [[[0.85, -0.55], [2.4, -2.4], [-1.1, 1.85]], [[0.99, -3.55], [0.85, -0.55], [-1.9, -3.05]], [[0.6, 1.47], [-1.9, -3.05], [-0.85, -0.82], [-0.75, -0.45], [-1.1, 1.85]]],
  },
  // Three stones over a flower: one friend dips through it, the other goes over the top.
  {
    id: 146, role: 'sly', dots: 3, place: 'roofs', w: 8, h: 10.4,
    flies: [{ at: [-2.55, 4.45], color: 'yellow' }, { at: [3.55, 3.25], color: 'blue' }],
    lamps: [{ at: [-2.8, -2.4], needs: ['blue', 'yellow'] }, { at: [2.5, -2.05], needs: ['red', 'blue'] }, { at: [-0.2, 2.75], needs: ['yellow', 'blue'] }],
    rocks: [[-0.9, -1.7, 0.55], [0.9, -1.7, 0.55], [-0.15, -0.8, 0.45]],
    flowers: [{ at: [0.25, 0.55], color: 'red' }],
    plan: [[[-0.2, 2.75], [-2.8, -2.4], [-1.77, -1.2], [-0.6, -0.02], [0.25, 0.55], [2.5, -2.05]], [[-0.2, 2.75], [-2.8, -2.4], [-1.4, -1.91], [-0.9, -2.71], [0.9, -2.71], [1.4, -2.57], [2.5, -2.05]]],
  },
  // A sun between four stones: both friends visit every lantern, and one goes through the flower.
  {
    id: 147, role: 'breather', dots: 1, place: 'roofs', w: 8, h: 10.4,
    flies: [{ at: [-2.6, -4.45], color: 'green' }, { at: [2.85, -4], color: 'yellow' }],
    lamps: [{ at: [-2.4, 0.2], needs: ['yellow', 'green'] }, { at: [0.15, 3.15], needs: ['yellow', 'green'] }, { at: [2.25, 0.6], needs: ['red', 'green'] }],
    rocks: [[-1.5, -1.6, 0.45], [1.7, -1.6, 0.45], [-1.55, 2.3, 0.45], [1.6, 2.25, 0.45]],
    flowers: [{ at: [0.05, -0.2], color: 'red' }],
    plan: [[[-2.4, -1.6], [-2.28, -1.15], [0.15, 3.15], [-0.77, 1.85], [-2.4, 0.2], [-0.36, 1.51], [2.25, 0.6]], [[2.6, -1.6], [2.48, -1.15], [0.82, 1.8], [0.15, 3.15], [-0.77, 1.85], [-2.4, 0.2], [0.05, -0.2], [2.25, 0.6]]],
  },
  // Two red hearts fly almost the same way, and only one goes through the blue flower.
  {
    id: 148, role: 'mix', dots: 3, place: 'roofs', w: 8, h: 10.4,
    flies: [{ at: [-3.55, 3.75], color: 'red' }, { at: [1.9, 2.75], color: 'red' }],
    lamps: [{ at: [-2.25, -0.9], needs: ['red', 'red'] }, { at: [2.35, -1], needs: ['blue', 'red'] }, { at: [0.35, 1.55], needs: ['red', 'blue'] }],
    rocks: [[-0.05, -2.6, 0.7]],
    flowers: [{ at: [0.2, -0.8], color: 'blue' }],
    plan: [[[-2.25, -0.9], [0.2, -0.8], [0.35, 1.55], [2.35, -1]], [[-2.25, -0.9], [0.35, 1.55], [2.35, -1]]],
  },
  // A butterfly with the yellow flower for a head: the drop flies through it and reaches a lower wing as a star.
  {
    id: 149, role: 'peak', dots: 3, place: 'roofs', w: 8, h: 10.4,
    flies: [{ at: [-0.15, 3.6], color: 'green' }, { at: [-3.55, 0.3], color: 'red' }, { at: [3.1, -0.35], color: 'blue' }],
    lamps: [{ at: [-2.25, -2.3], needs: ['red', 'green'] }, { at: [2.15, -1.95], needs: ['blue', 'red'] }, { at: [-1.8, 2.2], needs: ['yellow', 'green'] }, { at: [1.9, 2.25], needs: ['blue', 'green'] }],
    rocks: [[0.1, -1.2, 0.1, 1.65, 0.3]],
    flowers: [{ at: [0.25, -3.4], color: 'yellow' }],
    plan: [[[1.9, 2.25], [0.75, -1.57], [0.47, -1.85], [0.1, -1.95], [-2.25, -2.3], [-1.8, 2.2]], [[-0.27, -1.85], [0.1, -1.95], [2.15, -1.95], [-2.25, -2.3]], [[1.9, 2.25], [2.15, -1.95], [0.25, -3.4], [-0.55, -1.57], [-1.8, 2.2]]],
  },
  // A tulip with two leaves: one friend flies through its flower on the way across.
  {
    id: 150, role: 'feast', dots: 1, place: 'roofs', w: 8, h: 10.4,
    flies: [{ at: [-2.4, -4.45], color: 'blue' }, { at: [2.4, -4.45], color: 'yellow' }],
    lamps: [{ at: [-2.15, -0.2], needs: ['yellow', 'blue'] }, { at: [0, -2.55], needs: ['blue', 'yellow'] }, { at: [2.15, -0.2], needs: ['red', 'blue'] }],
    rocks: [[0, 1.3, 0, 3.7, 0.3], [0, 3.2, -1.45, 2.1, 0.3], [0, 3.2, 1.45, 2.1, 0.3]],
    flowers: [{ at: [0, 0.2], color: 'red' }],
    plan: [[[0, -2.55], [-2.15, -0.2], [0.28, -1.53], [2.15, -0.2]], [[0, -2.55], [-2.15, -0.2], [0, 0.2], [2.15, -0.2]]],
  },
];
