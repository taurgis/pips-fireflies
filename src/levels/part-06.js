/** @file Levels 51 to 60: the mushroom wood, and the sleepyhead (docs/level-plan.md). */

/** @type {import('../contracts.js').Level[]} */
export const LEVELS = [
  // Pip flies straight to the lantern and nobody passes the little bed: go past it.
  {
    id: 51, role: 'show', dots: 1, place: 'forest', w: 8, h: 10.4,
    flies: [{ at: [-1.5, 3.75], color: 'yellow' }, { at: [2.25, 0.25], color: 'blue', asleep: true }],
    lamps: [{ at: [-0.75, -2.5], needs: ['yellow', 'blue'] }],
    rocks: [],
    plan: [[[2.25, 0.25], [-0.75, -2.5]], [[-0.75, -2.5]]],
    lesson: { idea: 'sleepyhead', demo: { lines: [[[-0.75, -2.5]], [[-0.75, -2.5]]], redo: 0 } },
  },
  // A letter Y: the sleeper lies where the way parts to the two lanterns.
  {
    id: 52, role: 'use', dots: 1, place: 'forest', w: 8, h: 10.4,
    flies: [{ at: [0, 4.25], color: 'blue' }, { at: [0, 0.75], color: 'yellow', asleep: true }],
    lamps: [{ at: [-2, -2.25], needs: ['yellow', 'blue'] }, { at: [2, -2.25], needs: ['yellow', 'blue'] }],
    rocks: [],
    plan: [[[0, 0.75], [-2, -2.25], [2, -2.25]], [[-2, -2.25], [2, -2.25]]],
  },
  // A cup of mushrooms holds the bed, and it is only open at the top.
  {
    id: 53, role: 'sly', dots: 3, place: 'forest', w: 8, h: 10.4,
    flies: [{ at: [-2.75, 3.75], color: 'yellow' }, { at: [0, 0.75], color: 'red', asleep: true }, { at: [2.75, 3.75], color: 'blue' }],
    lamps: [{ at: [-2.5, -1.5], needs: ['yellow', 'blue'] }, { at: [0, -3.25], needs: ['blue', 'red'] }, { at: [2.5, -1.5], needs: ['yellow', 'red'] }],
    rocks: [[-1.25, 0.5, 0.5], [1.25, 0.5, 0.5], [-0.9, 1.9, 0.55], [0.9, 1.9, 0.55], [0, 2.35, 0.55]],
    plan: [[[-2.2, 0.5], [-2.08, 0.02], [-1.73, -0.33], [-1.25, -0.45], [-0.77, -0.33], [-0.42, 0.02], [0, 0.75], [-0.42, 0.02], [-0.77, -0.33], [-2.5, -1.5], [2.5, -1.5]], [[1.29, -1.99], [0, -3.25], [2.5, -1.5]], [[2.2, 0.5], [2.08, 0.02], [1.73, -0.33], [-2.5, -1.5], [0, -3.25]]],
  },
  // A bar of hedge in the middle and the sleeper in the bottom corner: the ways go round it.
  {
    id: 54, role: 'stretch', dots: 3, place: 'forest', w: 8, h: 10.4,
    flies: [{ at: [-2.5, 3.75], color: 'blue' }, { at: [2.5, 3.75], color: 'green', asleep: true }, { at: [0, -4.25], color: 'yellow' }],
    lamps: [{ at: [-2.25, -2], needs: ['yellow', 'green'] }, { at: [2.25, -2], needs: ['yellow', 'green'] }, { at: [0, 2.25], needs: ['blue', 'green'] }],
    rocks: [[-1.5, 0, 1.5, 0, 0.35]],
    plan: [[[2.5, 3.75], [0, 2.25]], [[0, 2.25], [1.9, 0.69], [2.19, 0.4], [2.3, 0], [3.24, -1.36], [2.25, -2], [-2.25, -2]], [[2.19, -0.4], [2.3, 0], [2.5, 3.75], [2.25, -2], [-2.25, -2]]],
  },
  // Dominoes: one light wakes a sleeper, who wakes the next.
  {
    id: 55, role: 'breather', dots: 2, place: 'forest', w: 8, h: 10.4,
    flies: [{ at: [-3, 4], color: 'blue' }, { at: [-0.5, 1.5], color: 'red', asleep: true }, { at: [1, -0.5], color: 'yellow', asleep: true }],
    lamps: [{ at: [2.5, -3], needs: ['yellow', 'blue'] }, { at: [-1.75, -3.25], needs: ['blue', 'red'] }],
    rocks: [],
    plan: [[[-0.5, 1.5], [0.16, -1.41], [-1.75, -3.25], [2.5, -3]], [[1, -0.5], [-1.75, -3.25]], [[-0.5, 1.5], [2.5, -3]]],
  },
  // A bed on each side, and only just enough light to fetch both friends.
  {
    id: 56, role: 'twist', dots: 2, place: 'forest', w: 8, h: 10.4, light: 13.5,
    flies: [{ at: [0, 4.25], color: 'yellow' }, { at: [-3.25, -0.25], color: 'red', asleep: true }, { at: [3.25, -0.25], color: 'green', asleep: true }],
    lamps: [{ at: [0, 0.5], needs: ['yellow', 'red'] }, { at: [0, -3], needs: ['red', 'green'] }],
    rocks: [],
    plan: [[[-3.25, -0.25], [0, 0.5]], [[0, 0.5], [3.25, -0.25], [0, -3]], [[0, -3]]],
  },
  // Two sleepers, a hedge between them: wake the one, leave the other alone.
  {
    id: 57, role: 'mix', dots: 2, place: 'forest', w: 8, h: 10.4,
    flies: [{ at: [-2.25, 3.75], color: 'blue' }, { at: [2.25, -0.5], color: 'yellow' }, { at: [2.25, 3.75], color: 'red', asleep: true }],
    lamps: [{ at: [-0.25, -3], needs: ['yellow', 'blue'] }, { at: [0.25, 2.25], needs: ['yellow', 'red'] }],
    rocks: [[0, -1.5, 0, 0.5, 0.3]],
    sleepers: [{ at: [-1.75, -0.5] }],
    plan: [[[2.25, 3.75], [0.65, -1.87], [-0.25, -3]], [[2.25, 3.75], [0.25, 2.25], [-0.65, 0.87], [-0.75, 0.5], [-0.75, -1.5], [-0.65, -1.87], [-0.25, -3]], [[0.25, 2.25]]],
  },
  // The bed stands under a little roof of hedges.
  {
    id: 58, role: 'breather', dots: 1, place: 'forest', w: 8, h: 10.4,
    flies: [{ at: [0, 0.75], color: 'red', asleep: true }, { at: [-2.75, 3.75], color: 'yellow' }, { at: [2.75, 3.75], color: 'blue' }],
    lamps: [{ at: [-2.5, -2.75], needs: ['yellow', 'red'] }, { at: [2.5, -2.75], needs: ['yellow', 'red'] }, { at: [0, 3], needs: ['yellow', 'blue'] }],
    rocks: [[-1.75, 0, 0, -1.75, 0.3], [0, -1.75, 1.75, 0, 0.3]],
    plan: [[[-1.75, 0.75], [-2.12, 0.65], [-2.4, 0.37], [-2.5, 0], [-2.5, -2.75], [2.5, -2.75]], [[0, 3], [-2.4, 0.37], [-2.5, 0], [-3.64, -1.21], [-2.5, -2.75], [2.5, -2.75]], [[0, 3], [0, 0.75]]],
  },
  // A sleeper in the middle of an upside-down triangle, with friends coming from three sides.
  {
    id: 59, role: 'peak', dots: 3, place: 'forest', w: 8, h: 10.4, light: 12.5,
    flies: [{ at: [0, 0], color: 'red', asleep: true }, { at: [-3, 4], color: 'blue' }, { at: [3, 4], color: 'green' }, { at: [0, -4], color: 'yellow' }],
    lamps: [{ at: [-2, -1.5], needs: ['blue', 'red'] }, { at: [2, -1.5], needs: ['yellow', 'green'] }, { at: [0, 2.75], needs: ['red', 'green'] }],
    rocks: [],
    plan: [[[-2, -1.5], [0, 2.75]], [[-2, -1.5]], [[2, -1.5], [0, 2.75]], [[0, 0], [2, -1.5]]],
  },
  // Two beds and two friends weave a big star, and it is easy.
  {
    id: 60, role: 'feast', dots: 1, place: 'forest', w: 8, h: 10.4,
    flies: [{ at: [-1.25, 4.25], color: 'yellow' }, { at: [1.25, 4.25], color: 'blue' }, { at: [-3, 1], color: 'red', asleep: true }, { at: [3, 1], color: 'green', asleep: true }],
    lamps: [{ at: [-2.25, -2.25], needs: ['yellow', 'green'] }, { at: [2.25, -2.25], needs: ['blue', 'red'] }, { at: [0, -0.25], needs: ['yellow', 'blue'] }, { at: [0, -4], needs: ['yellow', 'blue'] }],
    rocks: [],
    plan: [[[-3, 1], [0, -0.25], [-2.25, -2.25], [0, -4]], [[3, 1], [0, -0.25], [2.25, -2.25], [0, -4]], [[2.25, -2.25]], [[-2.25, -2.25]]],
  },
];
