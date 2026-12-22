/** @file Levels 31 to 40: the pond, the hedgehog (docs/level-plan.md). */

/** @type {import('../contracts.js').Level[]} */
export const LEVELS = [
  // The first hedgehog: one light at a time.
  {
    id: 31, role: 'show', dots: 1, place: 'pond', w: 8, h: 10.4,
    flies: [{ at: [-1.5, 4.1], color: 'yellow' }, { at: [1.6, 4.3], color: 'red' }],
    lamps: [{ at: [0.2, -3.7], needs: ['yellow', 'red'] }],
    rocks: [],
    sleepers: [{ at: [0.1, -0.2] }],
    plan: [[[-2.5, 0], [0.2, -3.7]], [[0.2, -3.7]]],
    lesson: { idea: 'hedgehog', demo: { lines: [[[0.2, -3.7]], [[0.2, -3.7]]], redo: 0 } },
  },
  // Two lanterns past a stone: the two roads must not meet on top of him.
  {
    id: 32, role: 'use', dots: 1, place: 'pond', w: 8, h: 10.4,
    flies: [{ at: [2.75, 2.75], color: 'yellow' }, { at: [-0.75, 3.25], color: 'blue' }],
    lamps: [{ at: [2.2, -2], needs: ['blue', 'yellow'] }, { at: [-1.7, -3.75], needs: ['blue', 'yellow'] }],
    rocks: [[0, -1.5, 0.7]],
    sleepers: [{ at: [0, 0.8] }],
    plan: [[[1.7, 1.13], [2.2, -2], [-1.7, -3.75]], [[2.2, -2], [-1.7, -3.75]]],
  },
  // Two stones hide him: who slips between them, and who goes all the way round?
  {
    id: 33, role: 'sly', dots: 2, place: 'pond', w: 8, h: 10.4,
    flies: [{ at: [-3, 2.5], color: 'yellow' }, { at: [3, 4], color: 'blue' }, { at: [2, -4], color: 'red' }],
    lamps: [{ at: [-1.5, -2.8], needs: ['blue', 'yellow'] }, { at: [1.5, 1.5], needs: ['red', 'yellow'] }],
    rocks: [[-1.8, 0, 0.8], [1.8, -0.8, 0.8]],
    sleepers: [{ at: [0, -0.6] }],
    plan: [[[-0.86, 3.38], [1.5, 1.5], [-1.5, -2.8]], [[3.06, -0.8], [2.89, -1.43], [2.43, -1.89], [1.8, -2.06], [-1.5, -2.8]], [[0.71, -1.43], [0.54, -0.8], [0.71, -0.17], [1.5, 1.5]]],
  },
  // Three lanterns around the sleeper.
  {
    id: 34, role: 'stretch', dots: 2, place: 'pond', w: 8, h: 10.4,
    flies: [{ at: [3, -3.5], color: 'yellow' }, { at: [-3, 4.75], color: 'blue' }, { at: [3.5, 4], color: 'red' }],
    lamps: [{ at: [0.5, -2.85], needs: ['blue', 'yellow'] }, { at: [3.05, 0.45], needs: ['red', 'yellow'] }, { at: [-3.05, 1.2], needs: ['blue', 'yellow'] }],
    rocks: [],
    sleepers: [{ at: [0, 0] }],
    plan: [[[3.05, 0.45], [0.5, -2.85], [-3.05, 1.2]], [[0.5, -2.85], [-3.05, 1.2]], [[3.05, 0.45]]],
  },
  // A keyhole of two stones in front of him.
  {
    id: 35, role: 'breather', dots: 1, place: 'pond', w: 8, h: 10.4,
    flies: [{ at: [2.25, 4.75], color: 'yellow' }, { at: [-2.25, 4.75], color: 'blue' }],
    lamps: [{ at: [1, -3], needs: ['blue', 'yellow'] }, { at: [-1, -3], needs: ['blue', 'yellow'] }],
    rocks: [[1.5, 0.8, 0.8], [-1.5, 0.8, 0.8]],
    sleepers: [{ at: [0, -0.8] }],
    plan: [[[2.76, 0.8], [2.59, 0.17], [1, -3], [-1, -3]], [[-0.41, 1.43], [1, -3], [-1, -3]]],
  },
  // The light is short, so a long way round him costs something.
  {
    id: 36, role: 'twist', dots: 2, place: 'pond', w: 8, h: 10.4, light: 9.5,
    flies: [{ at: [3, 2.5], color: 'yellow' }, { at: [0.5, 4.2], color: 'blue' }, { at: [-3, -0.75], color: 'red' }],
    lamps: [{ at: [0, -3], needs: ['blue', 'yellow'] }, { at: [1.25, -1], needs: ['red', 'yellow'] }],
    rocks: [],
    sleepers: [{ at: [-0.5, 0] }],
    plan: [[[1.25, -1], [0, -3]], [[0, -3]], [[-0.5, -1.24], [1.25, -1]]],
  },
  // Two doorways, and he sleeps in one of them.
  {
    id: 37, role: 'mix', dots: 2, place: 'pond', w: 8, h: 10.4,
    flies: [{ at: [3.25, 4.55], color: 'yellow' }, { at: [-2, 3.55], color: 'blue' }, { at: [-3.55, 2.65], color: 'red' }],
    lamps: [{ at: [1.8, -1.8], needs: ['blue', 'red'] }, { at: [-0.55, -3.55], needs: ['blue', 'yellow'] }],
    rocks: [[0.8, 0, -0.8, 0, 0.3], [3.55, 0, 3.1, 0, 0.3]],
    sleepers: [{ at: [1.9, 0] }],
    plan: [[[1.45, -0.37], [-0.55, -3.55]], [[-1.55, 0], [-1.45, -0.37], [-1.17, -0.65], [1.8, -1.8], [-0.55, -3.55]], [[-1.45, -0.37], [-1.17, -0.65], [1.8, -1.8]]],
  },
  // He dozes in the middle of a star-shaped crossing.
  {
    id: 38, role: 'breather', dots: 1, place: 'pond', w: 8, h: 10.4,
    flies: [{ at: [3.55, 2.25], color: 'yellow' }, { at: [-3, 2.75], color: 'blue' }, { at: [-2.25, -3.25], color: 'red' }],
    lamps: [{ at: [3, -2.4], needs: ['blue', 'yellow'] }, { at: [-0.75, 0.2], needs: ['red', 'yellow'] }],
    rocks: [[0.6, -3.4, 0.7]],
    sleepers: [{ at: [0, -1.2] }],
    plan: [[[-0.75, 0.2], [3, -2.4]], [[0.62, -0.12], [2.32, -0.27], [3, -2.4]], [[-0.75, 0.2]]],
  },
  // A shield: two lines bend round him, one on each side.
  {
    id: 39, role: 'peak', dots: 3, place: 'pond', w: 8, h: 10.4, light: 10,
    flies: [{ at: [0, -4.3], color: 'yellow' }, { at: [-2.5, -0.3], color: 'blue' }, { at: [2.5, -0.3], color: 'red' }],
    lamps: [{ at: [-1, -2.4], needs: ['blue', 'yellow'] }, { at: [1, -2.4], needs: ['red', 'yellow'] }, { at: [0, 2.5], needs: ['blue', 'red'] }],
    rocks: [[-1.7, 1.8, 0.6], [1.7, 1.8, 0.6]],
    sleepers: [{ at: [0, 0] }],
    plan: [[[0.52, -2.38], [-1, -2.4], [1, -2.4]], [[-1, -2.4], [-1.96, 0.27], [0, 2.5]], [[1, -2.4], [1.24, 0], [1.08, 0.62], [0, 2.5]]],
  },
  // A crown round him, with the first green square: it looks busy and is easy.
  {
    id: 40, role: 'feast', dots: 1, place: 'pond', w: 8, h: 10.4,
    flies: [{ at: [3.25, 3.5], color: 'yellow' }, { at: [-3.25, 3.5], color: 'blue' }, { at: [3, -4.05], color: 'red' }, { at: [-3, -4.05], color: 'green' }],
    lamps: [{ at: [2.5, -0.5], needs: ['red', 'yellow'] }, { at: [-2.5, -0.5], needs: ['blue', 'green'] }, { at: [0, 3], needs: ['green', 'red'] }],
    rocks: [],
    sleepers: [{ at: [0, 0.6] }],
    plan: [[[2.5, -0.5]], [[-2.5, -0.5]], [[2.5, -0.5], [0, 3]], [[-2.5, -0.5], [0, 3]]],
  },
];
