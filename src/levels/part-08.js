/** @file Levels 71 to 80: the beach, and the mirror (docs/level-plan.md). */

/** @type {import('../contracts.js').Level[]} */
export const LEVELS = [
  // Pip draws Yellow to the lantern and forgets the other one, which ends up beside it.
  {
    id: 71, role: 'show', dots: 1, place: 'beach', w: 8, h: 10.4,
    flies: [{ at: [-3, 0.75], color: 'yellow' }, { at: [3, 0.75], color: 'blue', mirrors: 0 }],
    lamps: [{ at: [0.75, -3], needs: ['yellow', 'blue'] }],
    rocks: [],
    plan: [[[0.4, -3], [-0.4, -3]], []],
    lesson: { idea: 'mirror', demo: { lines: [[[0.75, -3]], []], redo: 0 } },
  },
  // Two lanterns beside the strip: think where the other one flies.
  {
    id: 72, role: 'use', dots: 2, place: 'beach', w: 8, h: 10.4,
    flies: [{ at: [-2.75, 1], color: 'yellow' }, { at: [2.75, 1], color: 'red', mirrors: 0 }, { at: [0.25, 4], color: 'blue' }],
    lamps: [{ at: [0.5, -0.75], needs: ['yellow', 'red'] }, { at: [-1.5, -3.25], needs: ['yellow', 'blue'] }],
    rocks: [],
    plan: [[[-0.5, -0.75], [0.5, -0.75], [-1.5, -3.25]], [], [[-1.5, -3.25]]],
  },
  // The two claws of a crab, over three lanterns that differ left and right.
  {
    id: 73, role: 'sly', dots: 3, place: 'beach', w: 8, h: 10.4,
    flies: [{ at: [-2.75, 2.75], color: 'blue' }, { at: [2.75, 2.75], color: 'red', mirrors: 0 }, { at: [0, -4.25], color: 'yellow' }],
    lamps: [{ at: [0, 1.5], needs: ['blue', 'red'] }, { at: [-1.75, -0.25], needs: ['yellow', 'red'] }, { at: [1.5, -2], needs: ['yellow', 'blue'] }],
    rocks: [[-3.55, -1.75, -2.25, -3, 0.3], [3.55, -1.75, 2.25, -3, 0.3]],
    plan: [[[0, 1.5], [0, 1.5], [1.75, -0.25], [1.5, -2]], [], [[0.16, -2.37], [-1.75, -0.25], [1.5, -2]]],
  },
  // A mast on the strip and three lanterns round it, like a boat.
  {
    id: 74, role: 'stretch', dots: 3, place: 'beach', w: 8, h: 10.4,
    flies: [{ at: [-2.75, 3], color: 'green' }, { at: [2.75, 3], color: 'blue', mirrors: 0 }, { at: [0, -4.25], color: 'yellow' }],
    lamps: [{ at: [-2.25, 0], needs: ['yellow', 'blue'] }, { at: [2.25, -1.75], needs: ['yellow', 'blue'] }, { at: [-1.25, -3], needs: ['yellow', 'green'] }],
    rocks: [[0, -1.25, 0, 0.75, 0.3]],
    plan: [[[-2.25, -1.75], [-1.25, -3], [0.37, -1.9], [0.65, -1.62], [2.25, 0]], [], [[2.13, -3.68], [2.25, -1.75], [-1.25, -3], [-2.25, 0]]],
  },
  // A face of two stones and a log: the lines go round it on both sides.
  {
    id: 75, role: 'breather', dots: 1, place: 'beach', w: 8, h: 10.4,
    flies: [{ at: [-2.75, 3], color: 'yellow' }, { at: [2.75, 3], color: 'red', mirrors: 0 }, { at: [0, 4.5], color: 'blue' }],
    lamps: [{ at: [0, 0.75], needs: ['yellow', 'blue'] }, { at: [0, -3], needs: ['yellow', 'red'] }],
    rocks: [[-1.75, -1.5, 0.75], [1.75, -1.5, 0.75], [-1, -0.75, 1, -0.75, 0.3]],
    plan: [[[0, 0.75], [-2.36, -0.45], [-2.8, -0.89], [-2.96, -1.5], [-2.8, -2.11], [-2.36, -2.55], [-1.75, -2.71], [0, -3], [0, -3]], [], [[0, 0.75]]],
  },
  // An arrow of logs on the strip: one line draws both ways round it.
  {
    id: 76, role: 'twist', dots: 3, place: 'beach', w: 8, h: 10.4,
    flies: [{ at: [-2.75, 3], color: 'yellow' }, { at: [2.75, 3], color: 'blue', mirrors: 0 }],
    lamps: [{ at: [0, -3.75], needs: ['yellow', 'blue'] }, { at: [0, 1.75], needs: ['yellow', 'blue'] }],
    rocks: [[-1.75, -1, 0, -2, 0.3], [0, -2, 1.75, -1, 0.3], [0, -2, 0, 0, 0.3]],
    plan: [[[0, 1.75], [0, 1.75], [-2.4, -0.63], [-2.5, -1], [-2.4, -1.37], [0, -3.75], [0, -3.75]], []],
  },
  // A bed on the right, and a reflection that swings to the left while you fetch the sleeper.
  {
    id: 77, role: 'mix', dots: 2, place: 'beach', w: 8, h: 10.4,
    flies: [{ at: [-1.5, 4], color: 'red' }, { at: [1.5, 4], color: 'blue', mirrors: 0 }, { at: [2.75, 0], color: 'yellow', asleep: true }],
    lamps: [{ at: [-2, -2], needs: ['yellow', 'red'] }, { at: [0.5, -3.5], needs: ['yellow', 'blue'] }],
    rocks: [],
    plan: [[[2.75, 0], [-0.5, -3.5], [-2, -2]], [], [[0.5, -3.5], [-2, -2]]],
  },
  // Two rock pools, one on each side.
  {
    id: 78, role: 'breather', dots: 1, place: 'beach', w: 8, h: 10.4,
    flies: [{ at: [-3.25, 4.25], color: 'yellow' }, { at: [3.25, 4.25], color: 'red', mirrors: 0 }, { at: [0, -4.7], color: 'blue' }],
    lamps: [{ at: [0, 2], needs: ['yellow', 'red'] }, { at: [-2.25, -1.25], needs: ['blue', 'red'] }, { at: [2.25, -1.25], needs: ['blue', 'red'] }],
    rocks: [[-2, 0.75, 0.7], [2, 0.75, 0.7]],
    plan: [[[-3.16, 0.75], [-3.01, 0.17], [-2.25, -1.25], [2.25, -1.25], [0.99, 0.17], [0, 2], [0, 2]], [], [[-0.49, -2.78], [2.25, -1.25], [-2.25, -1.25]]],
  },
  // A post on the strip with a lantern on every side of it.
  {
    id: 79, role: 'peak', dots: 3, place: 'beach', w: 8, h: 10.4,
    flies: [{ at: [-3, 3.75], color: 'yellow' }, { at: [3, 3.75], color: 'red', mirrors: 0 }, { at: [-3.25, -0.5], color: 'blue' }],
    lamps: [{ at: [0, -3.5], needs: ['yellow', 'red'] }, { at: [-2.25, -2], needs: ['blue', 'red'] }, { at: [2.25, -2], needs: ['yellow', 'blue'] }, { at: [0, 0.75], needs: ['blue', 'red'] }],
    rocks: [[0, -1.75, 0, -0.75, 0.3]],
    plan: [[[0, 0.75], [2.25, -2], [0, -3.5], [0, -3.5], [2.25, -2]], [], [[-1.49, 1.5], [0, 0.75], [-2.25, -2], [0, -2.5], [2.25, -2]]],
  },
  // A star of the sea: many lines, all straight on.
  {
    id: 80, role: 'feast', dots: 1, place: 'beach', w: 8, h: 10.4,
    flies: [{ at: [-2.25, 4], color: 'red' }, { at: [2.25, 4], color: 'blue', mirrors: 0 }, { at: [-3, -1.25], color: 'green' }, { at: [3, -1.25], color: 'yellow' }],
    lamps: [{ at: [0, -3.5], needs: ['yellow', 'green'] }, { at: [-1.75, 0.75], needs: ['red', 'green'] }, { at: [1.75, 0.75], needs: ['yellow', 'blue'] }, { at: [0, -0.75], needs: ['blue', 'red'] }],
    rocks: [],
    plan: [[[0, -0.75], [0, -0.75], [-1.75, 0.75], [-1.75, 0.75]], [], [[0, -3.5], [-1.75, 0.75]], [[0, -3.5], [1.75, 0.75]]],
  },
];
