/**
 * @file The scenery of each place. A place is a recipe for the kit (kit.js
 * says what it holds). To add one, write `<name>.js` as garden.js does and add
 * it to `PLACES`. The tests then hold it to the budgets.
 */

import { anchors } from './anchors.js';
import beach from './beach.js';
import cave from './cave.js';
import clouds from './clouds.js';
import forest from './forest.js';
import garden from './garden.js';
import pond from './pond.js';
import roofs from './roofs.js';
import snow from './snow.js';

export { aroundSteps } from './around.js';
export { freeScenery } from './kit.js';

/** @typedef {import('../../contracts.js').Place} Place */
/** @typedef {import('../../contracts.js').PlaceName} PlaceName */

const PLACES = { garden, pond, forest, beach, snow, roofs, cave, clouds };

/** @param {PlaceName} name @returns {Place} */
export function placeFor(name) {
  return PLACES[name];
}

/** What the engine is told as a level of this size opens: the place's look, with the mist kept
 * off the board and Pip. @param {Place} place @param {{ w: number, h: number }} level */
export function lookOf(place, level) {
  if (!place.look) return null;
  const { minX, maxX, minZ, maxZ } = anchors(level.w, level.h).bounds;
  const around = [[minX, 0, minZ], [maxX, 0, minZ], [minX, 0, maxZ], [maxX, 0, maxZ]];
  return { ...place.look, mist: { ...place.look.mist, around } };
}
