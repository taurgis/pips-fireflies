/**
 * @file Levels 11 to 20: the garden again, now with limited light. A line can only be as long as
 * there is light, so the order in which a light visits the lanterns starts to count. The boards are
 * placed by hand and by a search over one idea each; `npm run levels check` proves them.
 */

/** @type {import('../contracts.js').Level[]} */
export const LEVELS = [
  // Pip shows the light bar: Yellow wanders, runs out and stays dark. Draw it a shorter way.
  {
    id: 11, role: 'show', dots: 1, place: 'garden', w: 8, h: 10.4, light: 8.5,
    flies: [{ at: [-2.4, 3.3], color: 'yellow' }, { at: [3, 3.6], color: 'blue' }],
    lamps: [{ at: [1.2, -3.2], needs: ['yellow', 'blue'] }],
    rocks: [],
    plan: [[[1.2, -3.2]], [[1.2, -3.2]]],
    lesson: { idea: 'glow', demo: { lines: [[[-3.3, -1.2], [-1.2, 1.5], [-2.6, 2.1]], [[1.2, -3.2]]], redo: 0 } },
  },
  // A gate of two bushes: the lantern before it first, or the light ends before both burn.
  {
    id: 12, role: 'use', dots: 1, place: 'garden', w: 8, h: 10.4, light: 8.5,
    flies: [{ at: [-3, 0.4], color: 'yellow' }, { at: [3, 0.4], color: 'blue' }],
    lamps: [{ at: [0, 1], needs: ['yellow', 'blue'] }, { at: [0, -3], needs: ['yellow', 'blue'] }],
    rocks: [[-1.7, -1.2, 0.7], [1.7, -1.2, 0.7]],
    plan: [[[0, 1], [0, -3]], [[0, 1], [0, -3]]],
  },
  // The lantern behind the hedge looks close, but the way there goes round: take the open one first.
  {
    id: 13, role: 'sly', dots: 1, place: 'garden', w: 8, h: 10.4, light: 9.5,
    flies: [{ at: [-3, 1.4], color: 'yellow' }, { at: [3, 4.2], color: 'blue' }],
    lamps: [{ at: [-1.2, -1.4], needs: ['yellow', 'blue'] }, { at: [1.4, 0], needs: ['yellow', 'blue'] }],
    rocks: [[-3.9, 0.3, -0.4, 0.3, 0.3]],
    plan: [[[-0.4, 1.05], [-0.03, 0.95], [1.4, 0], [-1.2, -1.4]], [[1.4, 0], [-1.2, -1.4]]],
  },
  // Three friends from three sides and three lanterns: everybody helps two, so the order counts.
  {
    id: 14, role: 'stretch', dots: 2, place: 'garden', w: 8, h: 10.4, light: 11,
    flies: [{ at: [0, 4.2], color: 'yellow' }, { at: [3, -1.4], color: 'blue' }, { at: [0, -4.2], color: 'red' }],
    lamps: [{ at: [-3, 0], needs: ['yellow', 'blue'] }, { at: [0, 0], needs: ['yellow', 'red'] }, { at: [-3, -2.8], needs: ['blue', 'red'] }],
    rocks: [],
    plan: [[[0, 0], [-3, 0]], [[-3, 0], [-3, -2.8]], [[0, 0], [-3, -2.8]]],
  },
  // A roundabout: both lights go round the big bush together, past all three lanterns.
  {
    id: 15, role: 'breather', dots: 1, place: 'garden', w: 8, h: 10.4,
    flies: [{ at: [-3.2, 3], color: 'yellow' }, { at: [-0.4, 3.6], color: 'blue' }],
    lamps: [{ at: [-2.4, 0], needs: ['yellow', 'blue'] }, { at: [0, -3], needs: ['yellow', 'blue'] }, { at: [2.4, 0], needs: ['yellow', 'blue'] }],
    rocks: [[0, 0, 0.9]],
    plan: [[[-2.4, 0], [0, -3], [2.4, 0]], [[-2.4, 0], [0, -3], [2.4, 0]]],
  },
  // Yellow stands between two lanterns: not the nearest one first, but the one where Red is waiting.
  {
    id: 16, role: 'twist', dots: 2, place: 'garden', w: 8, h: 10.4, light: 8.5,
    flies: [{ at: [0, -1.4], color: 'yellow' }, { at: [2.2, 4.2], color: 'blue' }, { at: [-2.2, -4.2], color: 'red' }],
    lamps: [{ at: [1.4, -1.4], needs: ['yellow', 'blue'] }, { at: [-3, -1.4], needs: ['yellow', 'red'] }],
    rocks: [[2.2, 2.8, 0.7]],
    plan: [[[-3, -1.4], [1.4, -1.4]], [[1.62, 3.81], [1.19, 3.38], [1.04, 2.8], [1.4, -1.4]], [[-3, -1.4]]],
  },
  // One gap in the long hedge: Yellow and Blue meet at it first, and then everybody goes through.
  {
    id: 17, role: 'mix', dots: 2, place: 'garden', w: 8, h: 10.4, light: 12,
    flies: [{ at: [-2.2, 4.2], color: 'yellow' }, { at: [-3, -1.4], color: 'blue' }, { at: [3, 2.8], color: 'red' }],
    lamps: [{ at: [0, 1.4], needs: ['yellow', 'blue'] }, { at: [0, -2.8], needs: ['yellow', 'red'] }, { at: [-1.4, -4.2], needs: ['blue', 'red'] }],
    rocks: [[-3.9, 0.6, -0.9, 0.6, 0.3], [0.9, 0.6, 3.9, 0.6, 0.3]],
    plan: [[[0, 1.4], [0, -2.8]], [[-0.53, -0.05], [-0.25, 0.23], [-0.15, 0.6], [0, 1.4], [-0.15, 0.6], [-1.4, -4.2]], [[0.53, 1.25], [0.25, 0.97], [0.15, 0.6], [0, -2.8], [-1.4, -4.2]]],
  },
  // A face: two lantern eyes, a bush for a nose and a hedge for a mouth. Red does both eyes.
  {
    id: 18, role: 'breather', dots: 1, place: 'garden', w: 8, h: 10.4,
    flies: [{ at: [-3, 2.4], color: 'yellow' }, { at: [3, 3.4], color: 'blue' }, { at: [0, -4.2], color: 'red' }],
    lamps: [{ at: [-1.4, -1.4], needs: ['yellow', 'red'] }, { at: [1.4, -1.4], needs: ['blue', 'red'] }],
    rocks: [[0, 0.2, 0.6], [-1.4, 2.2, 1.4, 2.2, 0.3]],
    plan: [[[-1.4, -1.4]], [[1.4, -1.4]], [[0.19, -2.89], [-1.4, -1.4], [1.4, -1.4]]],
  },
  // Round the big bush only one order of all three works: the most to think about in this part.
  {
    id: 19, role: 'peak', dots: 2, place: 'garden', w: 8, h: 10.4, light: 11,
    flies: [{ at: [0, 2.8], color: 'yellow' }, { at: [0, -4.2], color: 'blue' }, { at: [3, 1.4], color: 'red' }],
    lamps: [{ at: [-2.2, -4.2], needs: ['yellow', 'blue'] }, { at: [1.4, 1.4], needs: ['yellow', 'red'] }, { at: [2.2, -1.4], needs: ['blue', 'red'] }],
    rocks: [[0, -1.4, 1.1]],
    plan: [[[1.4, 1.4], [-0.79, -0.04], [-1.36, -0.61], [-1.57, -1.4], [-2.2, -4.2]], [[2.2, -1.4], [0.79, -2.76], [-2.2, -4.2]], [[1.4, 1.4], [2.2, -1.4]]],
  },
  // A party tent: two pairs each light their own lantern, then two of them meet at the top. Green joins.
  {
    id: 20, role: 'feast', dots: 1, place: 'garden', w: 8, h: 10.4,
    flies: [{ at: [-1.4, 3.4], color: 'yellow' }, { at: [1.4, 3.4], color: 'red' }, { at: [-3.2, 2.4], color: 'blue' }, { at: [3.2, 2.4], color: 'green' }],
    lamps: [{ at: [-2.2, 0.4], needs: ['yellow', 'blue'] }, { at: [2.2, 0.4], needs: ['red', 'green'] }, { at: [0, -2.8], needs: ['yellow', 'red'] }],
    rocks: [[0, 0.8, 0.8], [0, 2.2, 0, 3.4, 0.3]],
    plan: [[[-2.2, 0.4], [0, -2.8]], [[2.2, 0.4], [0, -2.8]], [[-2.2, 0.4]], [[2.2, 0.4]]],
  },
];
