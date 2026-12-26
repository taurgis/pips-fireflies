/** @file Levels 171 to 180: above the clouds (docs/level-plan.md). */

/** @type {import('../contracts.js').Level[]} */
export const LEVELS = [
  // Two little clouds, and Red's line is there already, right across the way Yellow would like to fly.
  {
    id: 171, role: 'show', dots: 1, place: 'clouds', w: 8, h: 10.4, warm: 4, ticklish: true,
    flies: [{ at: [-1.5, 3.6], color: 'yellow' }, { at: [3.2, -0.2], color: 'red', given: [[-2.3, -0.2], [0, -3]] }],
    lamps: [{ at: [0, -3], needs: ['yellow', 'red'] }],
    rocks: [[1.6, 3.9, 0.55], [2.3, 3.6, 0.7], [-3.1, -2.6, 0.55], [-2.4, -2.9, 0.7]],
    plan: [[[1.6, 1.6], [1.8, -1.4], [0, -3]], [[-2.3, -0.2], [0, -3]]],
    lesson: { idea: 'ticklish', demo: { lines: [[[0, -3]], [[-2.3, -0.2], [0, -3]]], redo: 0, show: [[1.6, 1.6], [1.8, -1.4], [0, -3]] } },
  },
  // Two round stones like eyes: Blue goes from one lantern to the other, and Red has to get past.
  {
    id: 172, role: 'use', dots: 2, place: 'clouds', w: 8, h: 10.4, ticklish: true,
    flies: [{ at: [-3, 1.4], color: 'yellow' }, { at: [3, 1.4], color: 'blue' }, { at: [1.5, -4.2], color: 'red' }],
    lamps: [{ at: [0, 2.8], needs: ['blue', 'red'] }, { at: [0, -1.4], needs: ['yellow', 'blue'] }],
    rocks: [[2.25, -1.4, 0.6], [-2.25, -1.4, 0.6]],
    plan: [[[0, -1.4]], [[-0.07, 0.51], [0, -1.4], [0, 2.8]], [[1.97, -0.28], [0, 2.8]]],
    lesson: { idea: 'ticklish' },
  },
  // A gate with two posts: Red flies through it, and Yellow has to pick which lantern comes first.
  {
    id: 173, role: 'sly', dots: 2, place: 'clouds', w: 8, h: 10.4, ticklish: true,
    flies: [{ at: [-3, 1.4], color: 'yellow' }, { at: [3, 1.4], color: 'blue' }, { at: [-3, -4.2], color: 'red' }],
    lamps: [{ at: [0, 0], needs: ['yellow', 'blue'] }, { at: [-1.5, 2.8], needs: ['yellow', 'blue'] }, { at: [1.5, 2.8], needs: ['yellow', 'red'] }],
    rocks: [[1.5, -2.2, 1.5, -0.6, 0.3], [-1.5, -2.2, -1.5, -0.6, 0.3], [2.25, -2.1, 0.6], [-2.25, -2.1, 0.6]],
    plan: [[[0, 0], [0.64, 1.66], [-1.5, 2.8], [1.5, 2.8]], [[0, 0], [-1.5, 2.8]], [[1.5, 2.8]]],
    lesson: { idea: 'ticklish' },
  },
  // Two tall curtains and three lanterns: Yellow and Red start so close that they can tickle at once.
  {
    id: 174, role: 'stretch', dots: 2, place: 'clouds', w: 8, h: 10.4, ticklish: true,
    flies: [{ at: [-3, 1.4], color: 'yellow' }, { at: [3, 1.4], color: 'blue' }, { at: [-1.5, 2.8], color: 'red' }],
    lamps: [{ at: [-1.5, -1.4], needs: ['blue', 'red'] }, { at: [1.5, -1.4], needs: ['blue', 'red'] }, { at: [0, 1.4], needs: ['yellow', 'blue'] }],
    rocks: [[3, -4.3, 3, -2.7, 0.3], [-3, -4.3, -3, -2.7, 0.3]],
    plan: [[[-1.63, 0.15], [0, 1.4]], [[1.06, 1.85], [0, 1.4], [1.5, -1.4], [-1.5, -1.4]], [[1.5, -1.4], [-1.5, -1.4]]],
  },
  // Three lanterns climb like stairs between two ledges, with a flower on the way.
  {
    id: 175, role: 'breather', dots: 1, place: 'clouds', w: 8, h: 10.4,
    flies: [{ at: [-3.25, 1.5], color: 'blue' }, { at: [1.25, 4.5], color: 'green' }],
    lamps: [{ at: [1.8, -3.5], needs: ['green', 'red'] }, { at: [-0.5, 0], needs: ['red', 'green'] }, { at: [-1.8, 3], needs: ['blue', 'green'] }],
    rocks: [[-3.6, -2, -1.2, -2, 0.3], [1.2, 1.6, 3.6, 1.6, 0.3]],
    flowers: [{ at: [-2.4, -0.4], color: 'red' }],
    plan: [[[-3.46, 2.63], [-1.8, 3], [-2.4, -0.4], [-0.5, 0], [1.8, -3.5]], [[-1.8, 3], [1.8, -3.5]]],
  },
  // A face of stones and hedges: Red and Green would meet just before the lantern on its chin.
  {
    id: 176, role: 'twist', dots: 2, place: 'clouds', w: 8, h: 10.4, ticklish: true,
    flies: [{ at: [-3, -1.4], color: 'yellow' }, { at: [3, -1.4], color: 'blue' }, { at: [-1.5, -4.2], color: 'red' }, { at: [1.5, -4.2], color: 'green' }],
    lamps: [{ at: [0, 0], needs: ['yellow', 'blue'] }, { at: [0, 4.2], needs: ['red', 'green'] }],
    rocks: [[-3, -3.5, 0.8], [3, -3.5, 0.8], [-3.8, 1.4, -2.2, 1.4, 0.3], [3.8, 1.4, 2.2, 1.4, 0.3], [2.25, 0, 0.8], [-2.25, 0, 0.8]],
    plan: [[[0, 0]], [[0, 0]], [[0, 4.2]], [[1.81, 2.67], [0, 4.2]]],
  },
  // Stones like the wings of a butterfly, and Yellow and Blue would tickle between them on the way to the flower.
  {
    id: 177, role: 'mix', dots: 2, place: 'clouds', w: 8, h: 10.4, ticklish: true,
    flies: [{ at: [-3, 4.2], color: 'yellow' }, { at: [3, 4.2], color: 'blue' }],
    lamps: [{ at: [-1.5, -2.8], needs: ['blue', 'red'] }, { at: [1.5, -2.8], needs: ['yellow', 'blue'] }],
    rocks: [[1.5, -0.7, 0.8], [-1.5, -0.7, 0.8], [-3, -1.4, 0.6], [3, -1.4, 0.6], [-3, 1.4, 0.6], [3, 1.4, 0.6]],
    flowers: [{ at: [0, -4.2], color: 'red' }],
    plan: [[[1.66, -1.77], [1.5, -2.8], [0, -4.2], [-1.5, -2.8]], [[1.42, 4.59], [0.48, 2.62], [0.41, -1.33], [1.5, -2.8], [-1.5, -2.8]]],
  },
  // A flowerpot with its flower, and three lanterns round the bloom.
  {
    id: 178, role: 'breather', dots: 1, place: 'clouds', w: 8, h: 10.4,
    flies: [{ at: [-2.5, -3.75], color: 'green' }, { at: [-3, -2.5], color: 'red' }],
    lamps: [{ at: [-2.4, 0.2], needs: ['red', 'green'] }, { at: [2.9, -0.05], needs: ['red', 'blue'] }, { at: [-0.5, -3.4], needs: ['blue', 'red'] }],
    rocks: [[-1.3, 1.2, -0.8, 3.4, 0.3], [1.3, 1.2, 0.8, 3.4, 0.3], [-0.8, 3.4, 0.8, 3.4, 0.3]],
    flowers: [{ at: [0, -0.85], color: 'blue' }],
    plan: [[[-2.4, 0.2], [0, -0.85], [2.9, -0.05], [-0.5, -3.4]], [[-2.4, 0.2], [-0.12, 0.86], [2.9, -0.05], [-0.5, -3.4]]],
  },
  // The clock again: the old firefly flies along the top, and Yellow must not fly into it on the way out.
  {
    id: 179, role: 'peak', dots: 3, place: 'clouds', w: 8, h: 10.4, ticklish: true,
    flies: [{ at: [-1.25, -4.25], color: 'yellow' }, { at: [-2.5, -0.75], color: 'green' }, { at: [-2.8, -3.2], color: 'red', route: [[-2.8, -3.2], [-2.68, -3.18], [-2.56, -3.17], [-2.44, -3.15], [-2.32, -3.13], [-2.21, -3.12], [-2.09, -3.1], [-1.97, -3.08], [-1.85, -3.06], [-1.73, -3.05], [-1.61, -3.03], [-1.49, -3.01], [-1.37, -3], [-1.26, -2.98], [-1.14, -2.96], [-1.02, -2.95], [-0.9, -2.93], [-0.78, -2.91], [-0.66, -2.89], [-0.54, -2.88], [-0.42, -2.86], [-0.31, -2.84], [-0.19, -2.83], [-0.07, -2.81]] }],
    lamps: [{ at: [0, -2.8], needs: ['green', 'red'] }, { at: [2.4, 1.4], needs: ['yellow', 'green'] }, { at: [-2.4, 1.4], needs: ['yellow', 'green'] }],
    rocks: [[0, 0, 0.6], [0, -1.2, 0, 0, 0.2]],
    plan: [[[2.4, 1.4], [-2.4, 1.4]], [[0, -2.8], [2.4, 1.4], [-2.4, 1.4]], []],
  },
  // It looks very full, and everybody can keep to its own side.
  {
    id: 180, role: 'feast', dots: 1, place: 'clouds', w: 8, h: 10.4, ticklish: true,
    flies: [{ at: [-3, -2.8], color: 'yellow' }, { at: [3, -2.8], color: 'blue' }, { at: [-3, 1.4], color: 'red' }, { at: [3, 1.4], color: 'green' }],
    lamps: [{ at: [-3, 4.2], needs: ['yellow', 'green'] }, { at: [3, 4.2], needs: ['blue', 'red'] }, { at: [0, 4.2], needs: ['red', 'green'] }],
    rocks: [[-2.25, 2.8, 0.8], [2.25, 2.8, 0.8], [0, 0, 0.6]],
    plan: [[[-3, 4.2]], [[3, 4.2]], [[0, 4.2], [3, 4.2]], [[0, 4.2], [-3, 4.2]]],
  },
];
