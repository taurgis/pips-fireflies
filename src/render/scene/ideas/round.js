/**
 * @file The old firefly on the board: it wears glasses and a moustache. Its
 * round is in the Flight like any line, so the line is there from the start, and
 * the miss that names it is the common one, with the white circle around the
 * light that came too late (docs/onboarding.md section 6).
 */

import { createOldFaces } from '../../figures/round.js';

const old = (/** @type {import('../../../contracts.js').Level} */ level) => level.flies
  .flatMap((fly, i) => (fly.route ? [i] : []));

/** @type {import('./index.js').BoardIdea} */
export const round = {
  name: 'round',
  uses: (level) => level.flies.some((fly) => fly.route),
  props(level, preset) {
    const faces = createOldFaces(old(level), { preset });
    return { object: faces.mesh, dispose: faces.dispose };
  },
};
