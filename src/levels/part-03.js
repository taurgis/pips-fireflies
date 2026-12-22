/** @file Levels 21 to 30: the pond, two of one colour (docs/level-plan.md). */

/** @type {import('../contracts.js').Level[]} */
export const LEVELS = [
  // Two stars on one lantern: both yellow lights have to come.
  {
    id: 21, role: 'show', dots: 1, place: 'pond', w: 8, h: 10.4,
    flies: [{ at: [-2.8, 2.6], color: 'yellow' }, { at: [3, -2.2], color: 'yellow' }],
    lamps: [{ at: [-0.2, -0.4], needs: ['yellow', 'yellow'] }],
    rocks: [],
    plan: [[[-0.2, -0.4]], [[-0.2, -0.4]]],
    lesson: { idea: 'twins', demo: { lines: [[[-0.2, -0.4]], [[1.6, 2.8]]], redo: 1 } },
  },
  // Two lanterns in a tower: one star drops in at the lower one on its way up.
  {
    id: 22, role: 'use', dots: 1, place: 'pond', w: 8, h: 10.4,
    flies: [{ at: [-2.5, 3.5], color: 'yellow' }, { at: [2.5, 0.5], color: 'yellow' }, { at: [2.5, 3.8], color: 'blue' }],
    lamps: [{ at: [0, 1], needs: ['blue', 'yellow'] }, { at: [0, -3], needs: ['yellow', 'yellow'] }],
    rocks: [],
    plan: [[[0, -3]], [[1.14, 1.74], [0, 1], [0, -3]], [[0, 1]]],
  },
  // A log between two star lanterns: the far one is only reached round its end.
  {
    id: 23, role: 'twist', dots: 2, place: 'pond', w: 8, h: 10.4, light: 15.5,
    flies: [{ at: [2.25, 3], color: 'yellow' }, { at: [2.75, -3.75], color: 'yellow' }, { at: [-3.25, 4.25], color: 'blue' }],
    lamps: [{ at: [2, 0.9], needs: ['yellow', 'yellow'] }, { at: [-1.55, 0], needs: ['blue', 'yellow'] }, { at: [2, -1.4], needs: ['yellow', 'yellow'] }],
    rocks: [[3.5, 0, 0.8, 0, 0.35]],
    plan: [[[-1.55, 0], [0.4, 0.69], [0.8, 0.8], [2, 0.9], [0.8, 0.8], [0.4, 0.69], [0.11, 0.4], [0, 0], [0.11, -0.4], [0.4, -0.69], [2, -1.4]], [[0.11, -0.4], [0, 0], [0.11, 0.4], [0.4, 0.69], [0.8, 0.8], [2, 0.9], [0.8, 0.8], [0.4, 0.69], [0.11, 0.4], [0, 0], [0.11, -0.4], [0.4, -0.69], [2, -1.4]], [[-1.55, 0]]],
  },
  // Three lanterns on a slant, and one drop flies the whole zigzag.
  {
    id: 24, role: 'breather', dots: 1, place: 'pond', w: 8, h: 10.4,
    flies: [{ at: [2.5, 1.5], color: 'yellow' }, { at: [-2.5, -1.5], color: 'yellow' }, { at: [2.5, -3.5], color: 'blue' }],
    lamps: [{ at: [1.5, 3.8], needs: ['blue', 'yellow'] }, { at: [0, 0], needs: ['yellow', 'yellow'] }, { at: [-1.5, -3.8], needs: ['blue', 'yellow'] }],
    rocks: [],
    plan: [[[0, 0], [1.5, 3.8], [-1.5, -3.8]], [[0, 0]], [[1.5, 3.8], [-1.5, -3.8]]],
  },
  // A round island: everybody has to choose a side of it.
  {
    id: 25, role: 'stretch', dots: 2, place: 'pond', w: 8, h: 10.4,
    flies: [{ at: [-1.75, -3.8], color: 'yellow' }, { at: [1.75, -3.8], color: 'yellow' }, { at: [0, 3.7], color: 'blue' }],
    lamps: [{ at: [0, -4.05], needs: ['blue', 'yellow'] }, { at: [-1.9, 0.45], needs: ['blue', 'yellow'] }, { at: [1.9, 0.45], needs: ['yellow', 'yellow'] }],
    rocks: [[0, 0, 1.3]],
    plan: [[[0.89, -1.54], [1.54, -0.89], [0.27, 0.01], [1.9, 0.45]], [[3.23, -2.34], [1.9, 0.45], [1.54, -0.89], [0, -4.05], [-1.54, -0.89], [-1.9, 0.45]], [[-1.54, 0.89], [-1.78, 0], [-1.54, -0.89], [0, -4.05], [-1.54, -0.89], [-1.9, 0.45]]],
  },
  // A zigzag of lanterns, where the nearest star is not the one to send first.
  {
    id: 26, role: 'sly', dots: 2, place: 'pond', w: 8, h: 10.4,
    flies: [{ at: [1.5, 1.4], color: 'yellow' }, { at: [-2.75, 4], color: 'yellow' }, { at: [3, 4], color: 'blue' }],
    lamps: [{ at: [1, -0.8], needs: ['yellow', 'yellow'] }, { at: [-1.25, -3], needs: ['blue', 'yellow'] }, { at: [-1.25, 2.05], needs: ['yellow', 'yellow'] }],
    rocks: [],
    plan: [[[-1.25, 2.05], [1, -0.8]], [[-1.25, 2.05], [1, -0.8], [-1.25, -3]], [[-1.25, -3]]],
  },
  // A lantern right in the gate: the stars go through it, or end there.
  {
    id: 27, role: 'breather', dots: 1, place: 'pond', w: 8, h: 10.4,
    flies: [{ at: [1.75, 3.8], color: 'yellow' }, { at: [-2.75, 3.8], color: 'yellow' }, { at: [-3.55, 0.9], color: 'blue' }],
    lamps: [{ at: [-1, 0.15], needs: ['yellow', 'yellow'] }, { at: [1, -3], needs: ['blue', 'yellow'] }],
    rocks: [[3.55, -0.8, 1.4, -0.8, 0.3], [-1.4, -0.8, -3.55, -0.8, 0.3]],
    plan: [[[-1, 0.15]], [[-1, 0.15], [1, -3]], [[-1.03, -0.15], [-0.75, -0.43], [-0.55, -2.83], [1, -3]]],
  },
  // A wall down the middle of the pond: meet above it, or go past its foot.
  {
    id: 28, role: 'mix', dots: 2, place: 'pond', w: 8, h: 10.4,
    flies: [{ at: [-3, 0.9], color: 'yellow' }, { at: [2.5, 1.4], color: 'yellow' }, { at: [0, -4.3], color: 'blue' }],
    lamps: [{ at: [-1.8, -2.5], needs: ['blue', 'yellow'] }, { at: [1.8, -3.5], needs: ['blue', 'yellow'] }, { at: [1.25, 2.35], needs: ['yellow', 'yellow'] }],
    rocks: [[0, -2.2, 0, 1.2, 0.35]],
    plan: [[[-1.8, -2.5], [-0.12, -1.2], [-0.69, 1.6], [-0.4, 1.89], [1.25, 2.35]], [[3.43, -0.49], [1.8, -3.5], [1.25, 2.35]], [[-1.46, -3.83], [-1.8, -2.5], [1.8, -3.5]]],
  },
  // A windmill round a stone: four lights and four lanterns.
  {
    id: 29, role: 'peak', dots: 3, place: 'pond', w: 8, h: 10.4,
    flies: [{ at: [-2.5, -4], color: 'yellow' }, { at: [3, -2.8], color: 'yellow' }, { at: [2.75, 3.75], color: 'blue' }, { at: [-3, 2.8], color: 'red' }],
    lamps: [{ at: [-1.55, -1.4], needs: ['blue', 'red'] }, { at: [0.9, -2.2], needs: ['blue', 'red'] }, { at: [2.3, 1.4], needs: ['yellow', 'yellow'] }, { at: [-1.4, 2.2], needs: ['yellow', 'yellow'] }],
    rocks: [[0, 0, 0.8]],
    plan: [[[-1.4, 2.2], [2.3, 1.4]], [[1.09, 0.63], [0.63, 1.09], [-1.4, 2.2], [2.3, 1.4]], [[0.9, -2.2], [-1.55, -1.4]], [[-1.09, -0.63], [-0.63, -1.09], [0.9, -2.2], [-1.55, -1.4]]],
  },
  // A ring of lanterns, the same left and right.
  {
    id: 30, role: 'feast', dots: 1, place: 'pond', w: 8, h: 10.4,
    flies: [{ at: [-3, 3.8], color: 'yellow' }, { at: [3, 3.8], color: 'yellow' }, { at: [-3, -3.8], color: 'blue' }, { at: [3, -3.8], color: 'red' }],
    lamps: [{ at: [0, -2.2], needs: ['blue', 'red'] }, { at: [-1.8, 0.3], needs: ['blue', 'yellow'] }, { at: [1.8, 0.3], needs: ['red', 'yellow'] }, { at: [0, 2.6], needs: ['yellow', 'yellow'] }],
    rocks: [],
    plan: [[[0, 2.6], [-1.8, 0.3]], [[0, 2.6], [1.8, 0.3]], [[0, -2.2], [-1.8, 0.3]], [[0, -2.2], [1.8, 0.3]]],
  },
];
