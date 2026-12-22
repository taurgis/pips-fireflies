/** @file Levels 121 to 130: the village roofs. Lanterns that light in turn (docs/level-plan.md). */

/** @type {import('../contracts.js').Level[]} */
export const LEVELS = [
  // Up the stairs: the lantern with one dot first. Pip has both lines the wrong way round, so he takes them away.
  {
    id: 121, role: 'show', dots: 1, place: 'roofs', w: 8, h: 10.4,
    flies: [{ at: [-2.05, 2.15], color: 'green' }, { at: [0.25, 4.15], color: 'blue' }],
    lamps: [{ at: [1.8, 0.8], needs: ['blue', 'green'], n: 1 }, { at: [-1.05, -2.2], needs: ['green', 'blue'], n: 2 }],
    rocks: [[-3.55, 0.3, -1.6, 0.1, 0.3], [1.85, -1.35, 3.45, -1.35, 0.3]],
    plan: [[[1.8, 0.8], [-1.05, -2.2]], [[1.8, 0.8], [-1.05, -2.2]]],
    lesson: { idea: 'turn', demo: { lines: [[[-1.05, -2.2], [1.8, 0.8]], [[-1.05, -2.2], [1.8, 0.8]]], redo: 0, wipe: true } },
  },
  // Under the roof: the heart lights the lower lantern first and then climbs to the upper one.
  {
    id: 122, role: 'use', dots: 1, place: 'roofs', w: 8, h: 10.4,
    flies: [{ at: [-2.6, 3.5], color: 'yellow' }, { at: [3, 3.7], color: 'green' }, { at: [-0.35, 4.3], color: 'red' }],
    lamps: [{ at: [-0.15, -1.2], needs: ['red', 'yellow'], n: 2 }, { at: [0.1, 1.4], needs: ['red', 'green'], n: 1 }],
    rocks: [[-3.25, -0.6, -0.9, -3.65, 0.3], [3.2, -0.65, 0.9, -3.7, 0.3]],
    plan: [[[-0.15, -1.2]], [[0.1, 1.4]], [[0.1, 1.4], [-0.15, -1.2]]],
  },
  // Three lanterns under the gutter: each friend helps at two, and the dots say when.
  {
    id: 123, role: 'twist', dots: 3, place: 'roofs', w: 8, h: 10.4,
    flies: [{ at: [-1.5, 2.8], color: 'yellow' }, { at: [1.5, 2.8], color: 'blue' }, { at: [0, -2.8], color: 'red' }],
    lamps: [{ at: [-1.5, 0], needs: ['yellow', 'blue'], n: 1 }, { at: [1.5, 0], needs: ['blue', 'red'], n: 3 }, { at: [0, 1.4], needs: ['yellow', 'red'], n: 2 }],
    rocks: [[2.2, -3.5, 3.8, -3.5, 0.3], [-2.2, -3.5, -3.8, -3.5, 0.3]],
    plan: [[[-0.42, 1.53], [-1.5, 0], [0, 1.4]], [[-1.5, 0], [1.5, 0]], [[0, 1.4], [1.5, 0]]],
  },
  // A washing line: one, two, three from left to right.
  {
    id: 124, role: 'breather', dots: 1, place: 'roofs', w: 8, h: 10.4,
    flies: [{ at: [-3.15, 2.65], color: 'green' }, { at: [3.15, -4.75], color: 'blue' }, { at: [-0.55, 3.55], color: 'red' }],
    lamps: [{ at: [-2.55, -0.8], needs: ['red', 'green'], n: 1 }, { at: [0.1, -0.45], needs: ['blue', 'green'], n: 2 }, { at: [2.2, -0.9], needs: ['red', 'green'], n: 3 }],
    rocks: [[-3.5, -2.8, 0.55, -2.85, 0.3]],
    plan: [[[-2.19, 1.08], [-2.55, -0.8], [0.1, -0.45], [2.2, -0.9]], [[0.1, -0.45]], [[-2.55, -0.8], [2.2, -0.9]]],
  },
  // A ladder between two posts: down it, one rung after the other.
  {
    id: 125, role: 'stretch', dots: 3, place: 'roofs', w: 8, h: 10.4,
    flies: [{ at: [-3.55, -0.6], color: 'yellow' }, { at: [3.55, 0.3], color: 'green' }, { at: [-0.3, 3.7], color: 'red' }],
    lamps: [{ at: [0.15, 1.85], needs: ['green', 'yellow'], n: 3 }, { at: [-0.1, -0.55], needs: ['red', 'yellow'], n: 2 }, { at: [-0.25, -2.8], needs: ['red', 'green'], n: 1 }],
    rocks: [[-1.6, -3.1, -1.65, 2.1, 0.3], [1.7, -1.95, 1.5, 3.25, 0.3]],
    plan: [[[-2.25, -3.47], [-1.97, -3.75], [-1.6, -3.85], [-1.23, -3.75], [-0.95, -3.47], [-0.1, -0.55], [0.15, 1.85]], [[2.35, -2.32], [2.07, -2.6], [1.7, -2.7], [-0.25, -2.8], [0.15, 1.85]], [[-0.25, -2.8], [-0.1, -0.55]]],
  },
  // An attic window: start under the sill, then the right pane, then the left.
  {
    id: 126, role: 'sly', dots: 3, place: 'roofs', w: 8, h: 10.4,
    flies: [{ at: [-2.85, 2.9], color: 'red' }, { at: [2.2, 3.85], color: 'yellow' }, { at: [0.1, -4.75], color: 'green' }],
    lamps: [{ at: [-2.05, -0.05], needs: ['red', 'green'], n: 3 }, { at: [1.6, -0.25], needs: ['green', 'red'], n: 2 }, { at: [-0.15, 2.7], needs: ['yellow', 'red'], n: 1 }],
    rocks: [[0.05, -2.1, -0.05, 0.8, 0.3], [-1.7, -1.8, 1.55, -1.95, 0.3]],
    plan: [[[-0.15, 2.7], [1.6, -0.25], [0.6, 1.17], [0.32, 1.45], [-0.05, 1.55], [-0.42, 1.45], [-2.05, -0.05]], [[-0.15, 2.7]], [[2.2, -2.32], [2.3, -1.95], [2.2, -1.58], [1.6, -0.25], [0.6, 1.17], [0.32, 1.45], [-0.05, 1.55], [-0.42, 1.45], [-2.05, -0.05]]],
  },
  // A weathercock: both friends go right first, then swing round the post to the left.
  {
    id: 127, role: 'breather', dots: 1, place: 'roofs', w: 8, h: 10.4,
    flies: [{ at: [0.2, 3.9], color: 'green' }, { at: [0.2, -4.35], color: 'blue' }],
    lamps: [{ at: [-2.5, 0.15], needs: ['blue', 'green'], n: 2 }, { at: [2.45, -0.05], needs: ['green', 'blue'], n: 1 }],
    rocks: [[0, -1.4, 0.05, 1.35, 0.3], [-2.45, -2.6, 0.6], [2.45, 2.6, 0.6]],
    plan: [[[2.45, -0.05], [0.42, 2], [0.05, 2.1], [-0.32, 2], [-2.5, 0.15]], [[2.45, -0.05], [0.42, 2], [0.05, 2.1], [-0.32, 2], [-2.5, 0.15]]],
  },
  // Somebody asleep on the ridge: the drop lights the first lantern, wakes it, and goes on to the second.
  {
    id: 128, role: 'mix', dots: 2, place: 'roofs', w: 8, h: 10.4,
    flies: [{ at: [-3.45, 4.2], color: 'yellow' }, { at: [2.9, 4.05], color: 'blue' }, { at: [-0.15, -3.45], color: 'red', asleep: true }],
    lamps: [{ at: [-1.4, -1.4], needs: ['blue', 'yellow'], n: 1 }, { at: [2.25, 0.35], needs: ['red', 'blue'], n: 2 }],
    rocks: [[-3.2, -2.55, -1.9, -3.9, 0.3], [3.35, -2.5, 1.85, -3.95, 0.3]],
    plan: [[[-1.4, -1.4]], [[-1.4, -1.4], [-0.15, -3.45], [2.25, 0.35]], [[2.25, 0.35]]],
  },
  // A crown of three lanterns close together: each friend helps at two, each in another order.
  {
    id: 129, role: 'peak', dots: 3, place: 'roofs', w: 8, h: 10.4,
    flies: [{ at: [-3, 1.4], color: 'yellow' }, { at: [3, 1.4], color: 'blue' }, { at: [-3, -4.2], color: 'red' }],
    lamps: [{ at: [0, -4.2], needs: ['blue', 'red'], n: 2 }, { at: [-1.5, -2.8], needs: ['yellow', 'blue'], n: 3 }, { at: [1.5, -2.8], needs: ['yellow', 'red'], n: 1 }],
    rocks: [[0, 3.5, 0.8]],
    plan: [[[1.5, -2.8], [-1.5, -2.8]], [[0, -4.2], [-1.5, -2.8]], [[0.56, -4.58], [1.5, -2.8], [0, -4.2]]],
  },
  // An arch over three stones: left, then right, and then everybody to the top.
  {
    id: 130, role: 'feast', dots: 1, place: 'roofs', w: 8, h: 10.4,
    flies: [{ at: [-2.65, 3.55], color: 'yellow' }, { at: [3.4, 4.3], color: 'red' }, { at: [-3.55, -4.3], color: 'blue' }, { at: [3.4, -4.5], color: 'green' }],
    lamps: [{ at: [-2.2, -0.7], needs: ['yellow', 'blue'], n: 1 }, { at: [0.15, -2.9], needs: ['red', 'yellow'], n: 3 }, { at: [2.1, -0.4], needs: ['green', 'red'], n: 2 }],
    rocks: [[-1.25, 2, 0.6], [0.05, 1.15, 0.6], [1.25, 2.05, 0.6]],
    plan: [[[-2.2, -0.7], [0.15, -2.9]], [[2.1, -0.4], [0.15, -2.9]], [[-2.2, -0.7]], [[2.1, -0.4]]],
  },
];
