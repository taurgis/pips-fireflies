/**
 * @file The scenery of each place. A place is a recipe for the kit (kit.js
 * says what it holds). To add one, write `<name>.js` as garden.js does and add
 * it to `PLACES`. The tests then hold it to the budgets.
 */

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
