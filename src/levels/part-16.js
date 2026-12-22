/** @file Levels 151 to 160: the crystal cave, two ideas at a time (docs/level-plan.md). */

/** @type {import('../contracts.js').Level[]} */
export const LEVELS = [
  // A doorway, and beside it a flower: one light goes through the door and takes the colour there.
  {
    id: 151, role: 'show', dots: 1, place: 'cave', w: 8, h: 10.4,
    flies: [{ at: [-1.25, 4.25], color: 'red' }, { at: [2.5, 3.3], color: 'blue' }],
    lamps: [{ at: [0, -3.4], needs: ['red', 'yellow'] }],
    rocks: [[-3.6, 0.8, -1.3, 0.8, 0.35], [1.3, 0.8, 3.6, 0.8, 0.35]],
    flowers: [{ at: [1.6, -1.4], color: 'yellow' }],
    plan: [[[0, -3.4]], [[0.61, 1.2], [1.6, -1.4], [0, -3.4]]],
  },
  // Two lanterns between two pillars, and the one with one dot burns first.
  {
    id: 152, role: 'use', dots: 1, place: 'cave', w: 8, h: 10.4,
    flies: [{ at: [2.25, -4.5], color: 'green' }, { at: [-2.25, -2.75], color: 'red' }],
    lamps: [{ at: [0, 1.2], needs: ['green', 'red'], n: 2 }, { at: [0, -2.6], needs: ['green', 'red'], n: 1 }],
    rocks: [[-2.4, -1.6, -2.4, 0.8, 0.35], [2.4, -1.6, 2.4, 0.8, 0.35]],
    plan: [[[0, -2.6], [0, 1.2]], [[0, -2.6], [0, 1.2]]],
  },
  // Three lanterns above a signpost of hedges, and one of them wants three lights.
  {
    id: 153, role: 'sly', dots: 3, place: 'cave', w: 8, h: 10.4,
    flies: [{ at: [1.75, 3.75], color: 'red' }, { at: [-2.75, -4.75], color: 'yellow' }, { at: [-3.3, -0.7], color: 'red' }, { at: [3.5, 2.75], color: 'blue' }],
    lamps: [{ at: [0, -3.6], needs: ['blue', 'red', 'red'] }, { at: [-2.4, -2.4], needs: ['yellow', 'red'] }, { at: [2.4, -2.9], needs: ['blue', 'red'] }],
    rocks: [[0, -1.4, 0, 1.4, 0.3], [-2.4, 0.6, 2.4, 0.6, 0.25]],
    plan: [[[3, 0.95], [0, -3.6]], [[-2.4, -2.4]], [[-2.4, -2.4], [2.4, -2.9], [0, -3.6]], [[2.4, -2.9], [0, -3.6]]],
  },
  // A sleeper lies between two lanterns, and a flower waits under an arch of stones.
  {
    id: 154, role: 'stretch', dots: 3, place: 'cave', w: 8, h: 10.4,
    flies: [{ at: [-0.5, 3.25], color: 'blue' }, { at: [-0.25, -2.75], color: 'green', asleep: true }],
    lamps: [{ at: [-1.75, -3.15], needs: ['red', 'green'] }, { at: [2, -2.9], needs: ['green', 'red'] }],
    rocks: [[-3.3, 0.4, 0.6], [-1.9, -1.2, 0.6], [1.9, -1.2, 0.6], [3.3, 0.4, 0.6]],
    flowers: [{ at: [2.6, 1.6], color: 'red' }],
    plan: [[[2.6, 1.6], [0.98, -0.67], [-1.75, -3.15], [2, -2.9]], [[-1.75, -3.15], [2, -2.9]]],
  },
  // A staircase of three lanterns, lit from the bottom step up.
  {
    id: 155, role: 'breather', dots: 1, place: 'cave', w: 8, h: 10.4,
    flies: [{ at: [-3, 1.15], color: 'blue' }, { at: [-0.4, 4.7], color: 'red' }, { at: [3.25, 2.2], color: 'yellow' }],
    lamps: [{ at: [-2, 2.85], needs: ['red', 'blue'], n: 1 }, { at: [-0.25, 0.25], needs: ['yellow', 'blue'], n: 2 }, { at: [1.75, -2.6], needs: ['yellow', 'blue'], n: 3 }],
    rocks: [[-3.6, -2.2, -1.4, -2.2, 0.35], [1.4, 4, 3.6, 4, 0.35]],
    plan: [[[-2, 2.85], [1.75, -2.6]], [[-2, 2.85]], [[-0.25, 0.25], [1.75, -2.6]]],
  },
  // A butterfly: four lights in the corners around a body of three lanterns.
  {
    id: 156, role: 'twist', dots: 3, place: 'cave', w: 8, h: 10.4,
    flies: [{ at: [-3.5, 3], color: 'yellow' }, { at: [3, -4.35], color: 'green' }, { at: [-2.5, -3.5], color: 'yellow' }, { at: [3.5, -2.5], color: 'red' }],
    lamps: [{ at: [0, -2.6], needs: ['yellow', 'green'] }, { at: [-0.25, 0], needs: ['red', 'yellow', 'yellow'] }, { at: [-0.5, 2.6], needs: ['yellow', 'red'] }],
    rocks: [[-2.6, 0, 0.8], [2.6, 0, 0.8]],
    plan: [[[-0.25, 0], [-0.5, 2.6]], [[0, -2.6]], [[0, -2.6], [-0.25, 0]], [[-0.25, 0], [-0.5, 2.6]]],
  },
  // Two long stalactites, a flower between them and a sleeper up in the corner.
  {
    id: 157, role: 'mix', dots: 2, place: 'cave', w: 8, h: 10.4,
    flies: [{ at: [-2.75, 4.5], color: 'green' }, { at: [3.25, -4.5], color: 'yellow', asleep: true }, { at: [3.5, 2.25], color: 'blue' }],
    lamps: [{ at: [-2.6, -2.6], needs: ['green', 'red'] }, { at: [2.35, -2.35], needs: ['yellow', 'red'] }],
    rocks: [[-1.3, -4.75, -1.3, -1.8, 0.3], [1.3, -4.75, 1.3, -0.8, 0.3]],
    flowers: [{ at: [0, 0.85], color: 'red' }],
    plan: [[[-2.6, -2.6]], [[2.35, -2.35]], [[0, 0.85], [-2.6, -2.6], [1.3, -0.05], [3.25, -4.5], [2.35, -2.35]]],
  },
  // Two lanterns like two windows, one on each side of a wall, lit one after the other.
  {
    id: 158, role: 'breather', dots: 2, place: 'cave', w: 8, h: 10.4,
    flies: [{ at: [-3, -3.3], color: 'green' }, { at: [0.25, 2.75], color: 'red' }, { at: [0, 4.2], color: 'blue' }],
    lamps: [{ at: [-2.5, 0.85], needs: ['blue', 'red'], n: 1 }, { at: [2.5, 0.85], needs: ['green', 'red'], n: 2 }],
    rocks: [[0, -2.6, 0, 1.6, 0.35], [-3.6, -1.6, -1.8, -1.6, 0.3], [1.8, -1.6, 3.6, -1.6, 0.3]],
    plan: [[[0, -3.4], [2.5, 0.85]], [[-0.49, 1.74], [-2.5, 0.85], [-0.4, 2.29], [2.5, 0.85]], [[-2.5, 0.85]]],
  },
  // Three lanterns in a triangle round a crystal, and little light to spend.
  {
    id: 159, role: 'peak', dots: 3, place: 'cave', w: 8, h: 10.4, light: 14.5,
    flies: [{ at: [-3.1, 3.2], color: 'green' }, { at: [-2.75, -3.5], color: 'green' }, { at: [2.5, -3.5], color: 'yellow' }, { at: [2.85, 3.35], color: 'blue' }],
    lamps: [{ at: [0.25, -4.1], needs: ['green', 'yellow', 'green'] }, { at: [-2.5, 1.2], needs: ['green', 'blue'] }, { at: [2.5, 1.2], needs: ['green', 'yellow'] }],
    rocks: [[0, -0.4, 0.9]],
    plan: [[[2.5, 1.2], [0.25, -4.1]], [[-1.54, -1.66], [-2.5, 1.2], [0.25, -4.1]], [[3.67, -0.52], [2.5, 1.2], [0.25, -4.1]], [[-2.5, 1.2]]],
  },
  // A bouquet: three lanterns open above a stem with its flower.
  {
    id: 160, role: 'feast', dots: 1, place: 'cave', w: 8, h: 10.4,
    flies: [{ at: [-2.75, 1.5], color: 'green' }, { at: [-3, 0], color: 'blue', asleep: true }],
    lamps: [{ at: [-2.2, -2], needs: ['blue', 'yellow'] }, { at: [0, -3.4], needs: ['blue', 'yellow'] }, { at: [2.2, -2], needs: ['yellow', 'blue'] }],
    rocks: [[-0.9, 2.4, -0.2, 4.4, 0.25], [0.9, 2.4, 0.2, 4.4, 0.25]],
    flowers: [{ at: [0, 1.2], color: 'yellow' }],
    plan: [[[0, 1.2], [-3, 0], [-2.2, -2], [0, -3.4], [2.2, -2]], [[0, -3.4], [2.2, -2]]],
  },
];
