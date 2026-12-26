/**
 * @file Levels 1 to 10: the garden, where a child learns that the lights have to
 * arrive together (docs/onboarding.md section 2). One new thing per level. Pip
 * tries first in level 3 (a longer way, on which a child may draw anything) and in
 * level 7 (the order is a better one); levels 4 and 9 show whether that landed.
 * Pip's lines are message keys of `ui/play/coach-messages.js`.
 */

/** Yellow draws a fish on its way to the lantern of level 3, as an example. @type {[number, number][]} */
const FISH = [[-2.25, 0.05], [-1.6, 0.75], [-1.55, 1.4], [-2.25, 2.3], [-2.95, 1.4], [-2.9, 0.75], [-2.25, 0.05], [-1.6, -0.75], [-1, -2.9]];

/** @type {import('../contracts.js').Level[]} */
export const LEVELS = [
  // One line: Blue's lies there already. A hand drags from Yellow, and the lights leave by themselves.
  {
    id: 1, role: 'show', dots: 1, place: 'garden', w: 8, h: 10.4, warm: 4,
    flies: [{ at: [-2.6, 2.7], color: 'yellow' }, { at: [2.6, 2.7], color: 'blue', given: [[0, -1.2]] }],
    lamps: [{ at: [0, -1.2], needs: ['yellow', 'blue'] }],
    rocks: [],
    plan: [[[0, -1.2]], [[0, -1.2]]],
    lesson: { idea: 'draw', say: 'coach.level1.say', win: 'coach.level1.win', hand: 0, auto: true },
  },
  // Two lines and Go. Both ways are about as long, so it works the first time.
  {
    id: 2, role: 'show', dots: 1, place: 'garden', w: 8, h: 10.4, warm: 3,
    flies: [{ at: [-2.8, -3.4], color: 'red' }, { at: [3, -2.9], color: 'blue' }],
    lamps: [{ at: [0.1, 1.9], needs: ['red', 'blue'] }],
    rocks: [],
    plan: [[[0.1, 1.9]], [[0.1, 1.9]]],
    lesson: { idea: 'start', say: 'coach.level2.say', win: 'coach.level2.win' },
  },
  // Pip goes first and Yellow is far too early. The child gives it a longer way: draw a figure on it.
  {
    id: 3, role: 'show', dots: 1, place: 'garden', w: 8, h: 10.4, warm: 4,
    flies: [{ at: [-2.9, -0.7], color: 'yellow' }, { at: [3.2, 4.3], color: 'blue' }],
    lamps: [{ at: [-1, -2.9], needs: ['yellow', 'blue'] }],
    rocks: [],
    plan: [FISH, [[-1, -2.9]]],
    lesson: {
      idea: 'together', ask: 'coach.level3.ask', win: 'coach.level3.win',
      demo: { lines: [[[-1, -2.9]], [[-1, -2.9]]], redo: 0, show: FISH },
    },
  },
  // The same again with other colours, turned round and without a clue.
  {
    id: 4, role: 'use', dots: 1, place: 'garden', w: 8, h: 10.4, warm: 4,
    flies: [{ at: [-3.2, -4.3], color: 'red' }, { at: [2.9, 0.7], color: 'blue' }],
    lamps: [{ at: [1, 2.9], needs: ['red', 'blue'] }],
    rocks: [],
    plan: [[[1, 2.9]], [[2.25, -0.05], [1.6, -0.75], [1.55, -1.4], [2.25, -2.3], [2.95, -1.4], [2.9, -0.75], [2.25, -0.05], [1.6, 0.75], [1, 2.9]]],
    lesson: { idea: 'together', say: 'coach.level4.say', win: 'coach.level4.win' },
  },
  // One line past two lanterns. The others lie there already, and a hand shows the whole way.
  {
    id: 5, role: 'show', dots: 1, place: 'garden', w: 8, h: 10.4, warm: 3,
    flies: [{ at: [-3, 3.4], color: 'yellow' }, { at: [1.2, 3.4], color: 'red', given: [[-1, 0.8]] }, { at: [3.1, 4.4], color: 'blue', given: [[1.9, -2.6]] }],
    lamps: [{ at: [-1, 0.8], needs: ['yellow', 'red'] }, { at: [1.9, -2.6], needs: ['yellow', 'blue'] }],
    rocks: [],
    plan: [[[-1, 0.8], [1.9, -2.6]], [[-1, 0.8]], [[1.9, -2.6]]],
    lesson: { idea: 'on', say: 'coach.level5.say', win: 'coach.level5.win', hand: 0, auto: true },
  },
  // The same, with a line for every light. The obvious way works.
  {
    id: 6, role: 'breather', dots: 1, place: 'garden', w: 8, h: 10.4,
    flies: [{ at: [-2.8, 3.6], color: 'yellow' }, { at: [1.7, 4.1], color: 'red' }, { at: [-3.1, -4.4], color: 'blue' }],
    lamps: [{ at: [-0.3, 1.5], needs: ['yellow', 'red'] }, { at: [2.6, -0.6], needs: ['yellow', 'blue'] }],
    rocks: [],
    plan: [[[-0.3, 1.5], [2.6, -0.6]], [[-0.3, 1.5]], [[2.6, -0.6]]],
    lesson: { idea: 'on', say: 'coach.level6.say', win: 'coach.level6.win' },
  },
  // The better way to wait: light another lantern first. Pip takes the nearest one, and it goes wrong.
  {
    id: 7, role: 'twist', dots: 1, place: 'garden', w: 8, h: 10.4,
    flies: [{ at: [-1.2, 0.2], color: 'yellow' }, { at: [1.9, -4.2], color: 'blue' }, { at: [0.8, 2.9], color: 'red' }],
    lamps: [{ at: [-2.3, 3.1], needs: ['yellow', 'blue'] }, { at: [2.5, 0.1], needs: ['yellow', 'red'] }],
    rocks: [[-0.6, -2.5, 0.7]],
    plan: [[[2.5, 0.1], [-2.3, 3.1]], [[-2.3, 3.1]], [[2.5, 0.1]]],
    lesson: {
      idea: 'order', ask: 'coach.level7.ask', win: 'coach.level7.win',
      demo: { lines: [[[-2.3, 3.1], [2.5, 0.1]], [[-2.3, 3.1]], [[2.5, 0.1]]], redo: 0, show: [[2.5, 0.1]] },
    },
  },
  // Two lights side by side past three lanterns, one after the other.
  {
    id: 8, role: 'breather', dots: 1, place: 'garden', w: 8, h: 10.4, warm: 3,
    flies: [{ at: [-2.1, 3.8], color: 'yellow' }, { at: [0.2, 4], color: 'blue' }],
    lamps: [
      { at: [-1.1, 0.3], needs: ['yellow', 'blue'] },
      { at: [1.3, -0.7], needs: ['yellow', 'blue'] },
      { at: [-0.4, -3.3], needs: ['yellow', 'blue'] },
    ],
    rocks: [[2.4, 3.2, 0.7], [-2.8, -1.8, 0.7]],
    plan: [[[-1.1, 0.3], [1.3, -0.7], [-0.4, -3.3]], [[-1.1, 0.3], [1.3, -0.7], [-0.4, -3.3]]],
    lesson: { idea: 'on', say: 'coach.level8.say', win: 'coach.level8.win' },
  },
  // The order again, less obvious.
  {
    id: 9, role: 'use', dots: 2, place: 'garden', w: 8, h: 10.4,
    flies: [{ at: [2, 0.6], color: 'yellow' }, { at: [-2.6, 4.2], color: 'blue' }, { at: [-0.1, 1.4], color: 'red' }],
    lamps: [{ at: [2.7, -2], needs: ['yellow', 'blue'] }, { at: [-1.3, -1.3], needs: ['yellow', 'red'] }],
    rocks: [[1.2, 4.1, 0.7]],
    plan: [[[-1.3, -1.3], [2.7, -2]], [[2.7, -2]], [[-1.3, -1.3]]],
    lesson: { idea: 'order', say: 'coach.level9.say', win: 'coach.level9.win' },
  },
  // A feast of four lights. Four colours, so that each of them is needed.
  {
    id: 10, role: 'feast', dots: 1, place: 'garden', w: 8, h: 10.4,
    flies: [{ at: [-3, -4], color: 'yellow' }, { at: [0.3, -4.4], color: 'blue' }, { at: [-0.4, 4.3], color: 'red' }, { at: [3, 3.8], color: 'green' }],
    lamps: [{ at: [-1.6, -0.9], needs: ['yellow', 'blue'] }, { at: [1.6, 0.7], needs: ['red', 'green'] }],
    rocks: [],
    plan: [[[-1.6, -0.9]], [[-1.6, -0.9]], [[1.6, 0.7]], [[1.6, 0.7]]],
    lesson: { idea: 'party', say: 'coach.level10.say', win: 'coach.level10.win' },
  },
];
