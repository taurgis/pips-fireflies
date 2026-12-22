/** @file Levels 61 to 70: the mushroom wood: sleepyhead, hedgehog and two of one colour (docs/level-plan.md). */

/** @type {import('../contracts.js').Level[]} */
export const LEVELS = [
  // The bed is upstairs and the lantern down below: up to wake, then down together.
  {
    id: 61, role: 'show', dots: 1, place: 'forest', w: 8, h: 10.4,
    flies: [{ at: [-2.5, 1.5], color: 'blue' }, { at: [1.75, -3.5], color: 'yellow', asleep: true }],
    lamps: [{ at: [0.75, 2.25], needs: ['yellow', 'blue'] }],
    rocks: [],
    plan: [[[1.75, -3.5], [0.75, 2.25]], [[0.75, 2.25]]],
  },
  // A hedgehog and a mushroom side by side: Yellow slips under them.
  {
    id: 62, role: 'use', dots: 1, place: 'forest', w: 8, h: 10.4,
    flies: [{ at: [-1.5, 4.25], color: 'blue' }, { at: [2.75, 2.5], color: 'yellow' }],
    lamps: [{ at: [-2.5, -2.75], needs: ['yellow', 'blue'] }, { at: [1, -2.25], needs: ['yellow', 'blue'] }],
    rocks: [[1.75, 0, 0.6]],
    sleepers: [{ at: [0, 0.25] }],
    plan: [[[-2.5, -2.75], [-0.45, -3.89], [1, -2.25]], [[-0.62, 1.33], [-1.08, 0.87], [-2.5, -2.75], [1, -2.25]]],
  },
  // Two walls make a lane, with a lantern for two stars in it.
  {
    id: 63, role: 'twist', dots: 2, place: 'forest', w: 8, h: 10.4,
    flies: [{ at: [-3, -0.5], color: 'yellow' }, { at: [3, -0.5], color: 'yellow' }, { at: [0, 4.25], color: 'blue' }],
    lamps: [{ at: [0, 0], needs: ['yellow', 'yellow'] }, { at: [0, -3.5], needs: ['yellow', 'yellow'] }, { at: [-2.5, 2.5], needs: ['yellow', 'blue'] }],
    rocks: [[-1.35, -1.75, -1.35, 1.25, 0.3], [1.35, -1.75, 1.35, 1.25, 0.3]],
    plan: [[[-2.5, 2.5], [-0.98, 1.9], [-0.7, 1.62], [0, 0], [0, -3.5]], [[2, 1.62], [1.72, 1.9], [1.35, 2], [0.98, 1.9], [0.7, 1.62], [0, 0], [0, -3.5]], [[-2.5, 2.5]]],
  },
  // The sleeper sits behind a corner of hedge.
  {
    id: 64, role: 'breather', dots: 1, place: 'forest', w: 8, h: 10.4,
    flies: [{ at: [2.75, -3.25], color: 'green', asleep: true }, { at: [-2.5, 4.25], color: 'red' }, { at: [2.25, 4.25], color: 'blue' }],
    lamps: [{ at: [-2.5, -2.75], needs: ['blue', 'red'] }, { at: [2.25, 1.25], needs: ['blue', 'green'] }],
    rocks: [[0.75, -4.75, 0.75, -2, 0.3], [0.75, -2, 2, -2, 0.3]],
    plan: [[[2.75, -2], [2.25, 1.25]], [[-3.68, 1.77], [-2.5, -2.75]], [[-2.5, -2.75], [0.38, -1.35], [0.75, -1.25], [2, -1.25], [2.37, -1.35], [2.65, -1.63], [2.75, -2], [2.75, -3.25], [2.75, -2], [2.25, 1.25]]],
  },
  // A slanting hedge over a hedgehog, with three lanterns round him.
  {
    id: 65, role: 'stretch', dots: 2, place: 'forest', w: 8, h: 10.4,
    flies: [{ at: [-2.75, 3.5], color: 'red' }, { at: [3, 4], color: 'yellow' }, { at: [2.75, -3.75], color: 'blue' }],
    lamps: [{ at: [-2.25, -3], needs: ['blue', 'red'] }, { at: [-2.5, 1], needs: ['blue', 'red'] }, { at: [1.25, 0.75], needs: ['yellow', 'red'] }],
    rocks: [[0.25, -3, 2, -1.75, 0.3]],
    sleepers: [{ at: [-0.75, -0.75] }],
    plan: [[[1.25, 0.75], [-2.5, 1], [-2.25, -3]], [[1.25, 0.75]], [[2.75, -1.75], [2.65, -1.38], [2.37, -1.1], [-2.5, 1], [-2.25, -3]]],
  },
  // An arc of lanterns over two mushrooms, where the nearest one first is wrong.
  {
    id: 66, role: 'sly', dots: 2, place: 'forest', w: 8, h: 10.4,
    flies: [{ at: [-3, 3.75], color: 'yellow' }, { at: [0, 4.25], color: 'yellow' }, { at: [3, 3.75], color: 'blue' }],
    lamps: [{ at: [-2.5, -0.75], needs: ['yellow', 'yellow'] }, { at: [0, -3], needs: ['yellow', 'blue'] }, { at: [2.5, -0.75], needs: ['yellow', 'blue'] }],
    rocks: [[-1.25, 1.25, 0.6], [1.25, 1.25, 0.6]],
    plan: [[[-3.63, 1.5], [-2.5, -0.75], [0, -3]], [[-2.17, 1.78], [-2.31, 1.25], [-2.5, -0.75], [2.5, -0.75]], [[2.17, 0.72], [0, -3], [2.5, -0.75]]],
  },
  // Lanterns in a slanting row, up to the bed at the far end.
  {
    id: 67, role: 'breather', dots: 1, place: 'forest', w: 8, h: 10.4,
    flies: [{ at: [-3, 4], color: 'yellow' }, { at: [-1.25, 4.5], color: 'blue' }, { at: [2.75, -4], color: 'red', asleep: true }],
    lamps: [{ at: [-1.5, 1.25], needs: ['yellow', 'blue'] }, { at: [0, -0.5], needs: ['yellow', 'blue'] }, { at: [2, -2.5], needs: ['yellow', 'red'] }],
    rocks: [],
    plan: [[[-1.5, 1.25], [0, -0.5], [2.75, -4], [2, -2.5]], [[-1.5, 1.25], [0, -0.5]], [[2, -2.5]]],
  },
  // The hedgehog sleeps in the middle of everything, and the sleeper waits below him.
  {
    id: 68, role: 'mix', dots: 3, place: 'forest', w: 8, h: 10.4, light: 18.5,
    flies: [{ at: [0.25, 4], color: 'green', asleep: true }, { at: [-2.75, 0], color: 'blue' }, { at: [3.25, -3.5], color: 'red' }],
    lamps: [{ at: [0.25, -3], needs: ['blue', 'green'] }, { at: [2, 1.5], needs: ['blue', 'red'] }],
    rocks: [[-1.75, -1.75, -0.75, -2.75, 0.3]],
    sleepers: [{ at: [-0.25, 0.25] }],
    plan: [[[0.99, 0.25], [0.25, -3]], [[2, 1.5], [0.25, 4], [1.45, -0.27], [0.25, -3]], [[2, 1.5]]],
  },
  // A funnel of two hedges: the two stars at the top have their own lantern there.
  {
    id: 69, role: 'peak', dots: 3, place: 'forest', w: 8, h: 10.4,
    flies: [{ at: [-3, -3.5], color: 'yellow' }, { at: [3, -3.5], color: 'yellow' }, { at: [0, 4.25], color: 'blue' }],
    lamps: [{ at: [-2, 1.5], needs: ['yellow', 'blue'] }, { at: [2, 1.5], needs: ['yellow', 'blue'] }, { at: [0, -2.75], needs: ['yellow', 'yellow'] }, { at: [0, 0], needs: ['yellow', 'blue'] }],
    rocks: [[-3.55, -1.75, -1.25, 0.25, 0.3], [3.55, -1.75, 1.25, 0.25, 0.3]],
    plan: [[[0, -2.75], [0, 0], [-0.6, 0.62], [-0.88, 0.9], [-2, 1.5], [2, 1.5]], [[0, -2.75]], [[1.42, 1.75], [0, 0], [-0.6, 0.62], [-0.88, 0.9], [-2, 1.5], [2, 1.5]]],
  },
  // A mushroom garden with two beds: full of lines, and easy.
  {
    id: 70, role: 'feast', dots: 1, place: 'forest', w: 8, h: 10.4,
    flies: [{ at: [-1.75, 4], color: 'yellow', asleep: true }, { at: [1.75, 4], color: 'green', asleep: true }, { at: [-2.75, -3.75], color: 'red' }, { at: [2.75, -3.75], color: 'blue' }],
    lamps: [{ at: [-2.25, -0.75], needs: ['blue', 'green'] }, { at: [2.25, -0.75], needs: ['red', 'green'] }, { at: [0, -3], needs: ['yellow', 'blue'] }, { at: [0, 1.25], needs: ['red', 'green'] }],
    rocks: [[-1.25, -0.75, 0.5], [1.25, -0.75, 0.5], [-3, 1.75, 0.5], [3, 1.75, 0.5]],
    plan: [[[-0.42, -0.27], [-0.3, -0.75], [0, -3]], [[0.73, 1.37], [2.25, -0.75], [2.08, -0.27], [1.73, 0.08], [0, 1.25], [-1.73, 0.08], [-2.08, -0.27], [-2.25, -0.75]], [[-1.75, 4], [2.08, -0.27], [2.25, -0.75], [2.08, -0.27], [1.73, 0.08], [0, 1.25]], [[1.75, 4], [0.42, -0.27], [0.3, -0.75], [0, -3], [-1.73, -1.58], [-2.08, -1.23], [-2.25, -0.75]]],
  },
];
