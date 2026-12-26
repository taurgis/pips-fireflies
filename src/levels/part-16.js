/** @file Levels 151 to 160: the crystal cave, lines that may not cross and two ideas at a time (docs/level-plan.md). */

/** @type {import('../contracts.js').Level[]} */
export const LEVELS = [
  // Blue's line already lies across the cave: Yellow flies round its end.
  {
    id: 151, role: 'show', dots: 1, place: 'cave', w: 8, h: 10.4, warm: 4, apart: true,
    flies: [{ at: [0.3, 3.6], color: 'yellow' }, { at: [-3.2, 0.6], color: 'blue', given: [[1.5, 0.6], [0, -2.8]] }],
    lamps: [{ at: [0, -2.8], needs: ['yellow', 'blue'] }],
    rocks: [],
    plan: [[[2.7, 1.3], [2.75, -0.1], [0, -2.8]], [[1.5, 0.6], [0, -2.8]]],
    lesson: { idea: 'apart', demo: { lines: [[[0.3, 1.1]], [[1.5, 0.6], [0, -2.8]]], redo: 0, show: [[2.7, 1.3], [2.75, -0.1], [0, -2.8]] } },
  },
  // Two stones in the middle: two lines cross at the top lantern, where the fences are open, and part round them.
  {
    id: 152, role: 'use', dots: 1, place: 'cave', w: 8, h: 10.4, apart: true,
    flies: [{ at: [-1.5, -4.2], color: 'yellow' }, { at: [1.5, -4.2], color: 'blue' }, { at: [-3, -2.8], color: 'red' }],
    lamps: [{ at: [0, 1.4], needs: ['yellow', 'blue'] }, { at: [0, -2.8], needs: ['blue', 'red'] }],
    rocks: [[0.75, 0, 0.6], [-0.75, 0, 0.6]],
    plan: [[[1.74, -0.26], [1.49, 0.7], [0, 1.4]], [[-1.74, -0.25], [-1.48, 0.71], [-0.11, 1.37]], [[-0.12, -2.8]]],
    lesson: { idea: 'apart' },
  },
  // Three lanterns round a great stone: take the nearest first, and somebody is fenced in.
  {
    id: 153, role: 'sly', dots: 2, place: 'cave', w: 8, h: 10.4, apart: true,
    flies: [{ at: [-3, 2.8], color: 'yellow' }, { at: [1.5, -2.8], color: 'blue' }, { at: [3, -4.2], color: 'red' }],
    lamps: [{ at: [-1.5, 0], needs: ['yellow', 'blue'] }, { at: [0, -1.4], needs: ['yellow', 'red'] }, { at: [3, 0], needs: ['blue', 'red'] }],
    rocks: [[2.25, 2.1, 0.6], [0.75, 0.7, 0.8], [-2.25, -2.1, 0.6]],
    plan: [[[-1.5, 0], [0, -1.4]], [[-1.5, 0], [0.75, -0.56], [1.88, -0.72], [3, 0]], [[2.28, -1.52], [0, -1.4], [1.67, -2.06], [3, 0]]],
    lesson: { idea: 'apart' },
  },
  // A light in every corner and a small stone in the middle: each line has to leave a way for the next.
  {
    id: 154, role: 'stretch', dots: 2, place: 'cave', w: 8, h: 10.4, apart: true,
    flies: [{ at: [-3, 2.8], color: 'yellow' }, { at: [-1.5, 4.2], color: 'blue' }, { at: [3, -1.4], color: 'red' }, { at: [3, -4.2], color: 'green' }],
    lamps: [{ at: [-1.5, 0], needs: ['red', 'green'] }, { at: [1.5, 0], needs: ['yellow', 'blue'] }, { at: [-1.5, -4.2], needs: ['red', 'green'] }],
    rocks: [[0, -1.4, 0.6]],
    plan: [[[1.5, 0]], [[1.5, 0]], [[-1.5, -4.2], [-1.5, 0]], [[-1.5, -4.2], [-2.71, -1.96], [-1.5, 0]]],
  },
  // A staircase of three lanterns, lit from the bottom step up.
  {
    id: 155, role: 'breather', dots: 1, place: 'cave', w: 8, h: 10.4,
    flies: [{ at: [-3, 1.15], color: 'blue' }, { at: [-0.4, 4.7], color: 'red' }, { at: [3.25, 2.2], color: 'yellow' }],
    lamps: [{ at: [-2, 2.85], needs: ['red', 'blue'], n: 1 }, { at: [-0.25, 0.25], needs: ['yellow', 'blue'], n: 2 }, { at: [1.75, -2.6], needs: ['yellow', 'blue'], n: 3 }],
    rocks: [[-3.6, -2.2, -1.4, -2.2, 0.35], [1.4, 4, 3.6, 4, 0.35]],
    plan: [[[-2, 2.85], [1.75, -2.6]], [[-2, 2.85]], [[-0.25, 0.25], [1.75, -2.6]]],
  },
  // Two great stones make a gate: one light goes through it, the other the long way round.
  {
    id: 156, role: 'twist', dots: 2, place: 'cave', w: 8, h: 10.4, apart: true,
    flies: [{ at: [-1.5, -2.8], color: 'yellow' }, { at: [1.5, -2.8], color: 'blue' }],
    lamps: [{ at: [-1.5, 4.2], needs: ['yellow', 'blue'] }, { at: [1.5, 4.2], needs: ['yellow', 'blue'] }],
    rocks: [[1.5, 2.1, 0.8], [-1.5, 2.1, 0.8]],
    plan: [[[0.41, 2.73], [1.5, 4.2], [-1.5, 4.2]], [[2.76, 2.1], [2.59, 2.73], [1.5, 4.2], [-0.3, 5.13], [-1.5, 4.2]]],
  },
  // A lantern for three in the corner: yellow, blue and red each need a way in of their own.
  {
    id: 157, role: 'mix', dots: 2, place: 'cave', w: 8, h: 10.4, apart: true,
    flies: [{ at: [-1.5, 2.8], color: 'yellow' }, { at: [1.5, 2.8], color: 'blue' }, { at: [-3, 4.2], color: 'red' }],
    lamps: [{ at: [-3, -2.8], needs: ['yellow', 'blue', 'red'] }, { at: [3, -2.8], needs: ['blue', 'red'] }],
    rocks: [[0, 3.5, 0.6], [2.25, 0.7, 0.6], [-2.25, 0.7, 0.6]],
    plan: [[[-1.19, 0.7], [-1.33, 0.17], [-2.81, -1.14], [-3, -2.8]], [[-3, -2.8], [3, -2.8]], [[-3.31, 0.7], [-4.47, -0.95], [-3, -2.8], [0.11, -1.48], [3, -2.8]]],
  },
  // Two lanterns like two windows, one on each side of a wall, lit one after the other.
  {
    id: 158, role: 'breather', dots: 2, place: 'cave', w: 8, h: 10.4,
    flies: [{ at: [-3, -3.3], color: 'green' }, { at: [0.25, 2.75], color: 'red' }, { at: [0, 4.2], color: 'blue' }],
    lamps: [{ at: [-2.5, 0.85], needs: ['blue', 'red'], n: 1 }, { at: [2.5, 0.85], needs: ['green', 'red'], n: 2 }],
    rocks: [[0, -2.6, 0, 1.6, 0.35], [-3.6, -1.6, -1.8, -1.6, 0.3], [1.8, -1.6, 3.6, -1.6, 0.3]],
    plan: [[[0, -3.4], [2.5, 0.85]], [[-0.49, 1.74], [-2.5, 0.85], [-0.4, 2.29], [2.5, 0.85]], [[-2.5, 0.85]]],
  },
  // A tall stone and four lanterns round it: who is drawn first decides what is left for the others.
  {
    id: 159, role: 'peak', dots: 3, place: 'cave', w: 8, h: 10.4, apart: true,
    flies: [{ at: [-3, 4.2], color: 'yellow' }, { at: [3, 4.2], color: 'blue' }, { at: [0, -2.8], color: 'red' }],
    lamps: [{ at: [-1.5, 1.4], needs: ['yellow', 'blue'] }, { at: [1.5, 1.4], needs: ['blue', 'red'] }, { at: [-3, 0], needs: ['yellow', 'red'] }, { at: [3, 0], needs: ['blue', 'red'] }],
    rocks: [[0, 1.05, 0.9], [1.5, 3.5, 0.8], [-1.5, 3.5, 0.8]],
    plan: [[[-3, 0], [-1.5, 1.4]], [[2.59, 2.87], [2.13, 2.41], [1.5, 2.24], [0, 2.46], [-0.53, 2.32], [-1.5, 1.4], [-0.53, 2.32], [0, 2.46], [0.53, 2.32], [1.5, 1.4], [3, 0]], [[-3, 0], [0, -0.56], [0.63, -0.39], [1.09, 0.07], [1.5, 1.4], [3, 0]]],
  },
  // A heap of stones at the foot looks like a maze, but every line has a way of its own.
  {
    id: 160, role: 'feast', dots: 1, place: 'cave', w: 8, h: 10.4, apart: true,
    flies: [{ at: [-3, -2.8], color: 'yellow' }, { at: [3, -2.8], color: 'blue' }, { at: [-3, 4.2], color: 'red' }, { at: [3, 4.2], color: 'green' }],
    lamps: [{ at: [-3, 1.4], needs: ['blue', 'red'] }, { at: [3, 1.4], needs: ['yellow', 'green'] }, { at: [0, -2.8], needs: ['yellow', 'blue'] }, { at: [0, 1.4], needs: ['red', 'green'] }],
    rocks: [[-1.5, 3.5, 0.8], [-0.75, 2.8, 0.6], [0, 3.5, 0.8], [0.75, 2.8, 0.6], [1.5, 3.5, 0.8]],
    plan: [[[0, -2.8], [3, 1.4]], [[0, -2.8], [-3, 1.4]], [[-2.59, 2.87], [-2.13, 2.41], [-1.28, 1.88], [0, 1.4], [-1.35, 0.77], [-3, 1.4]], [[2.59, 2.87], [2.13, 2.41], [1.28, 1.88], [0.26, 2.09], [0, 1.4], [3, 1.4]]],
  },
];
