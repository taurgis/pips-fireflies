/**
 * @file The ideas the board knows, one line each (docs/architecture.md, "An idea
 * on the board"). The rules of all of them are in `core/flight.js`; a file here
 * only shows what the Flight says.
 */

import { apart } from './apart.js';
import { flower } from './flower.js';
import { hedgehog } from './hedgehog.js';
import { mirror } from './mirror.js';
import { round } from './round.js';
import { sleepyhead } from './sleepyhead.js';
import { three } from './three.js';
import { ticklish } from './ticklish.js';
import { turn } from './turn.js';
import { twins } from './twins.js';

/**
 * `uses`: whether this level has it; only then is anything else asked. `dress`: adds or changes
 * figures for one moment. `stopsAt`: the step at which this flight is over early. `pops`: the
 * figure that jumps at an event, by name. `props`: things of its own on the board, built at a level
 * load and drawn with `update`.
 * @typedef {{
 *   name: string,
 *   uses: (level: import('../../../contracts.js').Level) => boolean,
 *   dress?: (cast: import('../../figures/cast.js').CastState, moment: import('../moment.js').Moment) => void,
 *   stopsAt?: (flight: import('../../../contracts.js').Flight) => number,
 *   pops?: (event: import('../../../contracts.js').Flight['events'][number],
 *           moment: import('../moment.js').Moment) => string|null,
 *   props?: (level: import('../../../contracts.js').Level, preset: import('../../../contracts.js').QualityPreset) =>
 *     { object: any, update?: (moment: import('../moment.js').Moment) => void, dispose: () => void }
 * }} BoardIdea
 */

/** @type {BoardIdea[]} */
export const IDEAS = [
  hedgehog,
  flower,
  twins,
  sleepyhead,
  mirror,
  three,
  round,
  turn,
  apart,
  ticklish,
];
