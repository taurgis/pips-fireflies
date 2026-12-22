/** @file What the idea files share. */

/** The colour of the light that Pip asks the child to mend. */
export const redoColor = (/** @type {import('../../../contracts.js').Level} */ level) => level.flies[level.lesson?.demo?.redo ?? 0].color;
