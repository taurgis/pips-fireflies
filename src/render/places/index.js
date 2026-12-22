/**
 * @file The scenery of each place. A place is a recipe for the kit (kit.js
 * says what it holds). To add one, write `<name>.js` as garden.js does, add it
 * to `PLACES` and take it out of `PLAIN`. The tests then hold it to the budgets.
 */

import { soft } from '../engine/geo.js';
import cave from './cave.js';
import clouds from './clouds.js';
import garden from './garden.js';
import forest from './forest.js';
import { createPlace } from './kit.js';
import pond from './pond.js';
import roofs from './roofs.js';
import { stone } from './shapes.js';

export { freeScenery } from './kit.js';

/** @typedef {import('../../contracts.js').Place} Place */
/** @typedef {import('../../contracts.js').PlaceName} PlaceName */

/** The finished places. */
const PLACES = { garden, pond, forest, roofs, cave, clouds };

/** Still to come: bare ground in the colour of the place, with stones. */
const PLAIN = {
  beach: 0xd9b98a, snow: 0xa3c4ea,
};

function plain(name, colour) {
  const rock = soft('#8f86a3');
  return createPlace({
    background: colour,
    glow: name === 'snow' || name === 'beach' ? 0.5 : 1,
    ground: { around: [colour, colour], board: [colour, colour] },
    edge: { gap: 0.62, make: (d, rnd) => [stone(d, 0.08, '#e8e4f0', rnd)] },
    round: (d, radius, rnd) => [stone(d, radius, rock, rnd)],
    hedge: (d, length, half, rnd) => {
      const count = Math.max(1, Math.ceil(length / half));
      return Array.from({ length: count + 1 }, (_, i) => stone(d, half, rock, rnd).translate((i / count - 0.5) * length, 0, 0));
    },
  });
}

/** @param {PlaceName} name @returns {Place} */
export function placeFor(name) {
  return PLACES[name] ?? (PLACES[name] = plain(name, PLAIN[name] ?? 0x1b2a4c));
}
