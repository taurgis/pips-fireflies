/** @file Levels 41 to 50: the pond, both, and neither (docs/level-plan.md). */

/** @type {import('../contracts.js').Level[]} */
export const LEVELS = [
  // Two stars fly side by side past two star lanterns.
  {
    id: 41, role: 'show', dots: 1, place: 'pond', w: 8, h: 10.4,
    flies: [{ at: [-2, 4], color: 'yellow' }, { at: [2, 4], color: 'yellow' }],
    lamps: [{ at: [0, 1.4], needs: ['yellow', 'yellow'] }, { at: [0, -2.8], needs: ['yellow', 'yellow'] }],
    rocks: [[-2.4, -0.8, 0.7], [2.4, -0.8, 0.7]],
    plan: [[[0, 1.4], [0, -2.8]], [[0, 1.4], [0, -2.8]]],
  },
  // They start together and have to part, one on each side of him.
  {
    id: 42, role: 'use', dots: 2, place: 'pond', w: 8, h: 10.4,
    flies: [{ at: [3, 4.5], color: 'yellow' }, { at: [1.5, 4.75], color: 'blue' }],
    lamps: [{ at: [-2.75, -3.7], needs: ['blue', 'yellow'] }],
    rocks: [[1.6, -1.2, 0.8]],
    sleepers: [{ at: [-0.6, 0] }],
    plan: [[[0.48, -0.62], [0.02, -1.08], [-2.75, -3.7]], [[-2.44, 0.21], [-2.75, -3.7]]],
  },
  // A log in the middle and little light: the long way to the low lantern.
  {
    id: 43, role: 'twist', dots: 2, place: 'pond', w: 8, h: 10.4, light: 14.5,
    flies: [{ at: [3, 3.8], color: 'yellow' }, { at: [-1.75, 4.75], color: 'blue' }, { at: [-0.25, -4.2], color: 'red' }],
    lamps: [{ at: [2, -0.95], needs: ['red', 'yellow'] }, { at: [-1.5, -1.2], needs: ['blue', 'red'] }, { at: [0.25, 2.2], needs: ['blue', 'red'] }],
    rocks: [[1.2, 0, -1.2, 0, 0.35]],
    plan: [[[2, -0.95]], [[-3.08, 1.57], [-2, 0], [-1.89, -0.4], [-1.5, -1.2], [-1.89, -0.4], [-2, 0], [-1.89, 0.4], [-1.6, 0.69], [0.25, 2.2]], [[0.98, -3.54], [2, -0.95], [-1.5, -1.2], [-1.89, -0.4], [-2, 0], [-1.89, 0.4], [-1.6, 0.69], [0.25, 2.2]]],
  },
  // Two star lanterns, up and down, and a drop that flies straight across.
  {
    id: 44, role: 'breather', dots: 1, place: 'pond', w: 8, h: 10.4,
    flies: [{ at: [-3, 3.8], color: 'yellow' }, { at: [-2.75, -3.55], color: 'yellow' }, { at: [3, 0.5], color: 'blue' }],
    lamps: [{ at: [-0.95, 0], needs: ['blue', 'yellow'] }, { at: [1.5, -2.8], needs: ['yellow', 'yellow'] }, { at: [1.5, 2.55], needs: ['yellow', 'yellow'] }],
    rocks: [[-0.6, -1.9, 0.6], [-0.6, 1.9, 0.6]],
    plan: [[[-0.95, 0], [1.5, 2.55], [1.5, -2.8]], [[-1.52, -1.37], [1.5, 2.55], [1.5, -2.8]], [[-0.95, 0]]],
  },
  // A diamond of lanterns with the sleeper in its middle.
  {
    id: 45, role: 'stretch', dots: 2, place: 'pond', w: 8, h: 10.4,
    flies: [{ at: [3, 1], color: 'yellow' }, { at: [-3, -1], color: 'blue' }, { at: [3, -4], color: 'red' }],
    lamps: [{ at: [0, -2.8], needs: ['red', 'yellow'] }, { at: [0, 2.8], needs: ['blue', 'yellow'] }, { at: [-2.4, 1], needs: ['red', 'yellow'] }],
    rocks: [],
    sleepers: [{ at: [0, 0] }],
    plan: [[[1.28, 0.55], [0, 2.8], [-2.4, 1], [0, -2.8]], [[0, 2.8]], [[-2.4, 1], [0, -2.8]]],
  },
  // Three lanterns in a row across the pond.
  {
    id: 46, role: 'sly', dots: 2, place: 'pond', w: 8, h: 10.4,
    flies: [{ at: [-1.5, 2], color: 'yellow' }, { at: [3, 4], color: 'blue' }, { at: [-3, -4], color: 'red' }],
    lamps: [{ at: [-2.4, -0.8], needs: ['red', 'yellow'] }, { at: [0, -0.8], needs: ['blue', 'yellow'] }, { at: [2.4, -0.8], needs: ['blue', 'yellow'] }],
    rocks: [],
    plan: [[[-2.4, -0.8], [0, -0.8], [2.4, -0.8]], [[0, -0.8], [2.4, -0.8]], [[-2.4, -0.8]]],
  },
  // A cat face: two lanterns for eyes and one for a mouth.
  {
    id: 47, role: 'breather', dots: 1, place: 'pond', w: 8, h: 10.4,
    flies: [{ at: [3, 1.4], color: 'yellow' }, { at: [-3, 1.4], color: 'yellow' }, { at: [0, -4.3], color: 'blue' }],
    lamps: [{ at: [1.05, -1.75], needs: ['blue', 'yellow'] }, { at: [-1.05, -1.75], needs: ['blue', 'yellow'] }, { at: [0, 2.6], needs: ['yellow', 'yellow'] }],
    rocks: [],
    plan: [[[1.05, -1.75], [0, 2.6]], [[-1.05, -1.75], [0, 2.6]], [[1.05, -1.75], [-1.05, -1.75]]],
  },
  // A wall hangs from the top, and he sleeps under its tip.
  {
    id: 48, role: 'mix', dots: 2, place: 'pond', w: 8, h: 10.4,
    flies: [{ at: [1.8, 3.2], color: 'yellow' }, { at: [-2.8, 2.7], color: 'blue' }, { at: [-2.8, -3.8], color: 'red' }],
    lamps: [{ at: [0.75, -3.15], needs: ['red', 'yellow'] }, { at: [-2.3, -1.15], needs: ['blue', 'red'] }],
    rocks: [[0, -4.75, 0, -2.2, 0.3]],
    sleepers: [{ at: [0, -0.5] }],
    plan: [[[1.24, -0.5], [0.75, -3.15]], [[-2.3, -1.15]], [[-1.35, -2.27], [-2.3, -1.15], [0, -1.45], [0.37, -1.55], [0.65, -1.83], [0.75, -2.2], [0.75, -3.15]]],
  },
  // A kite of four lanterns, where each of three lights has to choose its turn.
  {
    id: 49, role: 'peak', dots: 3, place: 'pond', w: 8, h: 10.4,
    flies: [{ at: [-2.75, 3.55], color: 'yellow' }, { at: [2.75, 3.55], color: 'blue' }, { at: [0, -3.9], color: 'red' }],
    lamps: [{ at: [0, -2], needs: ['blue', 'red'] }, { at: [-2.2, 0.9], needs: ['red', 'yellow'] }, { at: [2.2, 0.9], needs: ['blue', 'red'] }, { at: [0, 2.6], needs: ['blue', 'yellow'] }],
    rocks: [],
    plan: [[[0, 2.6], [-2.2, 0.9]], [[1.72, 2.24], [0, 2.6], [0, -2], [2.2, 0.9]], [[-2.2, 0.9], [0, -2], [2.2, 0.9]]],
  },
  // A big cross: stars from below, drops from above.
  {
    id: 50, role: 'feast', dots: 1, place: 'pond', w: 8, h: 10.4,
    flies: [{ at: [-3, 3.8], color: 'yellow' }, { at: [3, 3.8], color: 'yellow' }, { at: [-3, -3.8], color: 'blue' }, { at: [3, -3.8], color: 'blue' }],
    lamps: [{ at: [0, -0.2], needs: ['blue', 'yellow'] }, { at: [-2.4, 0], needs: ['yellow', 'yellow'] }, { at: [2.4, 0], needs: ['blue', 'blue'] }],
    rocks: [],
    plan: [[[0, -0.2], [-2.4, 0]], [[-2.4, 0]], [[2.4, 0]], [[0, -0.2], [2.4, 0]]],
  },
];
