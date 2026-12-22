/** @file Levels 81 to 90: the beach: lanterns of three colours (docs/level-plan.md). */

/** @type {import('../contracts.js').Level[]} */
export const LEVELS = [
  // Pip sends the third one round by the edge, and the other two cannot wait that long.
  {
    id: 81, role: 'show', dots: 1, place: 'beach', w: 8, h: 10.4,
    flies: [{ at: [0, 4.25], color: 'red' }, { at: [-3, -2], color: 'blue' }, { at: [3, -2], color: 'yellow' }],
    lamps: [{ at: [0, 0], needs: ['yellow', 'blue', 'red'] }],
    rocks: [],
    plan: [[[0, 0]], [[0, 0]], [[0, 0]]],
    lesson: { idea: 'three', demo: { lines: [[[0, 0]], [[0, 0]], [[3, 2.5], [0, 0]]], redo: 2 } },
  },
  // One lantern above the other, and the lower one wants three.
  {
    id: 82, role: 'use', dots: 1, place: 'beach', w: 8, h: 10.4,
    flies: [{ at: [-3, 1.25], color: 'green' }, { at: [3, 1.25], color: 'red' }, { at: [0, 4.25], color: 'blue' }],
    lamps: [{ at: [0, -0.75], needs: ['blue', 'red', 'green'] }, { at: [0, -3.25], needs: ['blue', 'red'] }],
    rocks: [[-2, -2, 0.6], [2, -2, 0.6]],
    plan: [[[-2.47, -0.47], [0, -0.75]], [[0.62, 0.89], [0, -0.75], [0, -3.25]], [[0, -0.75], [0, -3.25]]],
  },
  // A hedgehog below a crooked pair of lanterns.
  {
    id: 83, role: 'twist', dots: 2, place: 'beach', w: 8, h: 10.4,
    flies: [{ at: [-2.5, 3.75], color: 'yellow' }, { at: [2.5, 3.5], color: 'blue' }, { at: [2.75, -1.75], color: 'red' }],
    lamps: [{ at: [-0.25, -2.25], needs: ['yellow', 'blue', 'red'] }, { at: [-2.25, -0.5], needs: ['yellow', 'red'] }],
    rocks: [],
    sleepers: [{ at: [0, 0.5] }],
    plan: [[[-2.25, -0.5], [-0.25, -2.25]], [[-0.25, -2.25]], [[-2.25, -0.5], [-0.25, -2.25]]],
  },
  // A lantern of three, then Yellow and Red fly on together to two more.
  {
    id: 84, role: 'breather', dots: 1, place: 'beach', w: 8, h: 10.4,
    flies: [{ at: [-2.5, 4], color: 'red' }, { at: [2.5, 4], color: 'blue' }, { at: [0, 4.5], color: 'yellow' }],
    lamps: [{ at: [0, 0.25], needs: ['yellow', 'blue', 'red'] }, { at: [-1.75, -2.75], needs: ['yellow', 'red'] }, { at: [1.75, -2.75], needs: ['yellow', 'red'] }],
    rocks: [],
    plan: [[[0, 0.25], [-1.75, -2.75], [1.75, -2.75]], [[0, 0.25]], [[0, 0.25], [-1.75, -2.75], [1.75, -2.75]]],
  },
  // Between two rocks: two stars meet above and come down to the drop.
  {
    id: 85, role: 'stretch', dots: 2, place: 'beach', w: 8, h: 10.4,
    flies: [{ at: [-3, -3.75], color: 'yellow' }, { at: [2.75, -3.75], color: 'yellow' }, { at: [-2.75, 4], color: 'blue' }],
    lamps: [{ at: [0.25, -0.25], needs: ['yellow', 'yellow', 'blue'] }, { at: [2, 2.25], needs: ['yellow', 'blue'] }, { at: [0.25, -2.75], needs: ['yellow', 'yellow'] }],
    rocks: [[-1.75, -1, 0.7], [1.75, -1, 0.7]],
    plan: [[[0.25, -2.75], [0.25, -0.25]], [[0.25, -2.75], [0.25, -0.25], [2, 2.25]], [[0.25, -0.25], [2, 2.25]]],
  },
  // The hedgehog sleeps in a tight pocket between two lanterns and a log.
  {
    id: 86, role: 'sly', dots: 3, place: 'beach', w: 8, h: 10.4,
    flies: [{ at: [-2.75, -1], color: 'red' }, { at: [-1.75, 4], color: 'blue' }, { at: [3, 2.25], color: 'yellow' }],
    lamps: [{ at: [0.5, -1.75], needs: ['yellow', 'blue', 'red'] }, { at: [-1.5, 1.5], needs: ['blue', 'red'] }],
    rocks: [[1.75, -0.5, 1.75, 1.75, 0.3]],
    sleepers: [{ at: [0.25, 0.5] }],
    plan: [[[-1.5, 1.5], [-1.88, -0.44], [0.5, -1.75]], [[-1.5, 1.5], [-0.83, -0.12], [0.5, -1.75]], [[2.5, -0.5], [2.4, -0.87], [2.12, -1.15], [1.8, -2.76], [0.5, -1.75]]],
  },
  // A big cross over a log: all meet in the middle, and two fly on.
  {
    id: 87, role: 'breather', dots: 1, place: 'beach', w: 8, h: 10.4,
    flies: [{ at: [-3, 3.75], color: 'red' }, { at: [3.25, 3.75], color: 'blue' }, { at: [3.25, -4], color: 'green' }],
    lamps: [{ at: [0, 0.5], needs: ['blue', 'red', 'green'] }, { at: [-2.25, -2.75], needs: ['blue', 'green'] }],
    rocks: [[-1.5, 2.25, 1.5, 2.25, 0.3]],
    plan: [[[-2.15, 1.88], [-1.87, 1.6], [0, 0.5]], [[2.15, 1.88], [1.87, 1.6], [0, 0.5], [-2.25, -2.75]], [[0, 0.5], [-2.25, -2.75]]],
  },
  // Two logs make a funnel, and the two stars go on to their own lantern.
  {
    id: 88, role: 'mix', dots: 2, place: 'beach', w: 8, h: 10.4, light: 10,
    flies: [{ at: [-3, -2.25], color: 'yellow' }, { at: [3, -2], color: 'blue' }, { at: [0, 4.25], color: 'yellow' }],
    lamps: [{ at: [-0.25, 0], needs: ['yellow', 'yellow', 'blue'] }, { at: [0.25, -3.5], needs: ['yellow', 'yellow'] }],
    rocks: [[-2.75, 0.75, -1.25, 2.25, 0.3], [2.75, 0.75, 1.25, 2.25, 0.3]],
    plan: [[[-0.25, 0], [-1.41, -1.59], [0.25, -3.5]], [[-0.25, 0]], [[-0.25, 0], [0.25, -3.5]]],
  },
  // A volcano of two logs with the hedgehog asleep inside.
  {
    id: 89, role: 'peak', dots: 3, place: 'beach', w: 8, h: 10.4,
    flies: [{ at: [-3.25, 3.5], color: 'red' }, { at: [2.75, 3.75], color: 'blue' }, { at: [0, -4.25], color: 'yellow' }],
    lamps: [{ at: [0, -2.25], needs: ['yellow', 'blue', 'red'] }, { at: [-2.5, 0], needs: ['yellow', 'red'] }, { at: [2.75, 0.5], needs: ['yellow', 'blue'] }],
    rocks: [[-1, -2, -2.25, 1.75, 0.3], [1, -2, 2.25, 1.75, 0.3]],
    sleepers: [{ at: [0, 0.5] }],
    plan: [[[-3, 1.75], [-2.9, 1.38], [-3.74, 0.23], [-2.5, 0], [-1.65, -2.37], [-1.37, -2.65], [-1, -2.75], [-0.63, -2.65], [0, -2.25]], [[3, 1.75], [2.9, 1.38], [3.32, -0.63], [1.65, -2.37], [1.37, -2.65], [1, -2.75], [0.63, -2.65], [0, -2.25], [0.63, -2.65], [1, -2.75], [1.37, -2.65], [1.65, -2.37], [2.75, 0.5]], [[-1.65, -2.37], [-2.5, 0], [-1.65, -2.37], [-1.37, -2.65], [-1, -2.75], [-0.63, -2.65], [0, -2.25], [0.63, -2.65], [1, -2.75], [1.37, -2.65], [1.65, -2.37], [2.75, 0.5]]],
  },
  // A sand star: four lights pass the big lantern in the middle.
  {
    id: 90, role: 'feast', dots: 2, place: 'beach', w: 8, h: 10.4,
    flies: [{ at: [-1.5, 4.5], color: 'yellow' }, { at: [1.5, 4.5], color: 'green' }, { at: [-3.25, -0.25], color: 'red' }, { at: [3.25, -0.25], color: 'blue' }],
    lamps: [{ at: [0, 0.75], needs: ['blue', 'red', 'green'] }, { at: [-2.25, -2.75], needs: ['red', 'green'] }, { at: [2.25, -2.75], needs: ['yellow', 'blue'] }],
    rocks: [[0, -1.75, 0, -0.75, 0.3]],
    plan: [[[2.25, -2.75]], [[0, 0.75], [-2.25, -2.75]], [[0, 0.75], [-2.04, -1.07], [-2.25, -2.75]], [[0, 0.75], [2.63, -0.59], [2.25, -2.75]]],
  },
];
