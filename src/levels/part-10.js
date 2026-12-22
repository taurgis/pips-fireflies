/** @file Levels 91 to 100: the beach: mirror, three colours and two of one colour (docs/level-plan.md). */

/** @type {import('../contracts.js').Level[]} */
export const LEVELS = [
  // A bay of stones, with two lanterns one above the other on the strip.
  {
    id: 91, role: 'show', dots: 1, place: 'beach', w: 8, h: 10.4,
    flies: [{ at: [-3, -0.5], color: 'yellow' }, { at: [3, -0.5], color: 'red', mirrors: 0 }, { at: [0, 4.25], color: 'blue' }],
    lamps: [{ at: [0, -1.25], needs: ['blue', 'red'] }, { at: [0, 1], needs: ['yellow', 'blue'] }],
    rocks: [[-2.75, -1.75, 0.55], [2.75, -1.75, 0.55], [-2, -2.9, 0.55], [2, -2.9, 0.55], [-0.95, -3.6, 0.55], [0.95, -3.6, 0.55]],
    plan: [[[0, 1], [0, -1.25]], [], [[0, 1], [0, -1.25]]],
  },
  // A log like a T at the top, and a lantern of three under it.
  {
    id: 92, role: 'use', dots: 2, place: 'beach', w: 8, h: 10.4,
    flies: [{ at: [-3.25, 0.25], color: 'red' }, { at: [3.25, 0.25], color: 'yellow' }, { at: [0, 4.25], color: 'blue' }],
    lamps: [{ at: [0, -0.75], needs: ['yellow', 'blue', 'red'] }, { at: [-1.5, 2], needs: ['yellow', 'blue'] }],
    rocks: [[-1.25, -3, 1.25, -3, 0.3], [0, -3, 0, -2.25, 0.3]],
    plan: [[[-1.23, 1.18], [0, -0.75]], [[2.63, -1.3], [0, -0.75], [-1.5, 2]], [[0, -0.75], [-1.5, 2]]],
  },
  // Two logs at right angles, between three lanterns.
  {
    id: 93, role: 'sly', dots: 2, place: 'beach', w: 8, h: 10.4,
    flies: [{ at: [-3, -3.5], color: 'blue' }, { at: [3.25, 3.75], color: 'yellow' }, { at: [-3, 3.5], color: 'yellow' }],
    lamps: [{ at: [-1.5, -0.5], needs: ['yellow', 'blue'] }, { at: [1.5, -1.75], needs: ['yellow', 'yellow'] }, { at: [1, 1.75], needs: ['yellow', 'yellow'] }],
    rocks: [[-0.25, -3, -0.25, -1.5, 0.3], [0.25, 0.25, 2.75, 0.25, 0.3]],
    plan: [[[-1.5, -0.5]], [[3.5, 0.25], [3.4, -0.12], [3.12, -0.4], [1.5, -1.75], [-0.12, -0.4], [-0.4, -0.12], [-0.5, 0.25], [-0.4, 0.62], [-0.12, 0.9], [1, 1.75]], [[-1.5, -0.5], [-0.25, -0.75], [0.12, -0.85], [1.5, -1.75], [-0.12, -0.4], [-0.4, -0.12], [-0.5, 0.25], [-0.4, 0.62], [-0.12, 0.9], [1, 1.75]]],
  },
  // A lighthouse stands on the strip, with two lights on each side.
  {
    id: 94, role: 'stretch', dots: 2, place: 'beach', w: 8, h: 10.4,
    flies: [{ at: [-3, 3.75], color: 'blue' }, { at: [3, 3.75], color: 'green', mirrors: 0 }, { at: [-1.5, -4.25], color: 'yellow' }, { at: [1.5, -4.25], color: 'red' }],
    lamps: [{ at: [-2.25, -1], needs: ['yellow', 'blue'] }, { at: [2.25, -1], needs: ['red', 'green'] }, { at: [0, 1.5], needs: ['blue', 'green'] }],
    rocks: [[0, -2.75, 0, -0.25, 0.45]],
    plan: [[[-2.25, -1], [-2.25, -1], [0, 1.5], [0, 1.5]], [], [[-0.54, -2.98], [-2.25, -1]], [[2.96, -2.44], [2.25, -1]]],
  },
  // Three stones in a row above a lantern of three.
  {
    id: 95, role: 'breather', dots: 1, place: 'beach', w: 8, h: 10.4,
    flies: [{ at: [-3, -3.25], color: 'blue' }, { at: [3, -3.25], color: 'green' }, { at: [-0.25, 4.25], color: 'yellow' }],
    lamps: [{ at: [0, -1], needs: ['yellow', 'blue', 'green'] }, { at: [-2.25, 1.75], needs: ['blue', 'green'] }],
    rocks: [[-1.5, -3.5, 0.55], [0, -3.75, 0.55], [1.5, -3.5, 0.55]],
    plan: [[[-0.68, -3.27], [0, -1], [-1.23, -0.23], [-2.25, 1.75]], [[1.94, -0.79], [0, -1], [-2.25, 1.75]], [[0, -1]]],
  },
  // Two logs make a V over a triangle of lanterns.
  {
    id: 96, role: 'twist', dots: 2, place: 'beach', w: 8, h: 10.4,
    flies: [{ at: [-3, -4.25], color: 'blue' }, { at: [3, -4.25], color: 'yellow' }, { at: [0, 4.25], color: 'yellow' }],
    lamps: [{ at: [-1.75, -0.75], needs: ['yellow', 'blue'] }, { at: [2, -0.75], needs: ['yellow', 'yellow'] }, { at: [0, 1.5], needs: ['yellow', 'blue'] }],
    rocks: [[-1, -2.5, 0, -1.5, 0.3], [0, -1.5, 1, -2.5, 0.3]],
    plan: [[[-1.49, -3.58], [-1.75, -0.75], [0, 1.5]], [[0, 1.5], [2, -0.75]], [[-1.75, -0.75], [2, -0.75]]],
  },
  // Two logs like wings, and the reflection brings one of the three colours.
  {
    id: 97, role: 'mix', dots: 3, place: 'beach', w: 8, h: 10.4,
    flies: [{ at: [-2.75, 2.25], color: 'yellow' }, { at: [2.75, 2.25], color: 'blue', mirrors: 0 }, { at: [0, 4.7], color: 'red' }],
    lamps: [{ at: [0, -1], needs: ['yellow', 'blue', 'red'] }, { at: [0, -3], needs: ['yellow', 'blue'] }],
    rocks: [[-2.75, -2.25, -1.5, -1.25, 0.3], [2.75, -2.25, 1.5, -1.25, 0.3]],
    plan: [[[-2.08, -0.41], [0, -1], [0, -1], [0, -3], [0, -3]], [], [[0, -1]]],
  },
  // The sleeper lies in the middle, and without it the three never meet.
  {
    id: 98, role: 'breather', dots: 1, place: 'beach', w: 8, h: 10.4,
    flies: [{ at: [0, 0.25], color: 'red', asleep: true }, { at: [-3.25, 3.5], color: 'blue' }, { at: [3.25, 3.75], color: 'yellow' }],
    lamps: [{ at: [-0.25, -2.5], needs: ['yellow', 'blue', 'red'] }, { at: [-2.25, -0.5], needs: ['blue', 'red'] }],
    rocks: [[-1.25, 1.75, 0, 2.25, 0.3], [0, 2.25, 1.25, 1.75, 0.3]],
    plan: [[[-0.25, -2.5], [-2.25, -0.5]], [[-1.9, 1.38], [-1.62, 1.1], [0, 0.25], [-0.25, -2.5], [-2.25, -0.5]], [[-0.25, -2.5]]],
  },
  // A compass: four lights from four sides, and one of them is asleep.
  {
    id: 99, role: 'peak', dots: 3, place: 'beach', w: 8, h: 10.4,
    flies: [{ at: [0, -4.5], color: 'yellow' }, { at: [-3, 0], color: 'red' }, { at: [3, 0], color: 'blue', asleep: true }, { at: [0, 4.5], color: 'green' }],
    lamps: [{ at: [0, 0], needs: ['yellow', 'red', 'green'] }, { at: [-2, -2.25], needs: ['yellow', 'green'] }, { at: [2, 2.25], needs: ['blue', 'red'] }],
    rocks: [[1.75, -1.75, 0.6], [-1.75, 1.75, 0.6]],
    plan: [[[0, 0], [-2, -2.25]], [[-1.47, -1.16], [0, 0], [3, 0], [2, 2.25]], [[2, 2.25]], [[0, 0], [-2, -2.25]]],
  },
  // The last night on the beach: lines from above and below make a star.
  {
    id: 100, role: 'feast', dots: 1, place: 'beach', w: 8, h: 10.4,
    flies: [{ at: [-3, 3.75], color: 'green' }, { at: [3, 3.75], color: 'red', mirrors: 0 }, { at: [0, 4.5], color: 'yellow' }, { at: [0, -4.5], color: 'blue' }],
    lamps: [{ at: [0, -0.5], needs: ['yellow', 'blue'] }, { at: [-2, -2.25], needs: ['blue', 'green'] }, { at: [2, -2.25], needs: ['yellow', 'red'] }, { at: [0, 2], needs: ['yellow', 'green'] }],
    rocks: [],
    plan: [[[0, 2], [-2, -2.25], [-2, -2.25]], [], [[0, 2], [0, -0.5], [2, -2.25]], [[1.3, -2.65], [0, -0.5], [-2, -2.25]]],
  },
];
