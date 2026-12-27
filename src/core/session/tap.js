/**
 * @file What a tap on the board means, for drawing without dragging
 * (docs/design.md section 5). A tap on a light chooses her, to draw her line
 * anew; a tap on the end of a line chooses it too, to take it further, as a drag
 * does from there. Then a tap anywhere makes the line go straight on to there; a tap on a lantern or a flower goes
 * to its middle. A tap on the end of the line, or on the light again, is done,
 * and a tap on another light chooses that one. A sleeping light is the one
 * exception: while the line is still on its way and has not been past her bed,
 * a tap on her takes it there, to wake her. A line that ends in a lantern, with
 * no lantern left that wants it, is not on its way any more. With no light chosen only a light answers, so a resting
 * palm on an empty board draws nothing.
 */

import { dist, lengths } from '../path.js';
import { REACH } from '../flight.js';
import { passes } from '../flight/passes.js';
import { isDrawn } from './grab.js';

/** So near, in world units, a tap has to be to a light while another one is chosen. */
const OTHER = 0.62;
/** And so near the end of a line: to be done with it, or to take it further. */
const END = 0.45;

/** @typedef {import('../../contracts.js').Level} Level */
/** @typedef {import('../../contracts.js').Path} Path */
/** @typedef {import('../../contracts.js').Point} Point */
/** @typedef {import('../../contracts.js').Tapped} Tapped */

/**
 * @param {Level} level @param {(Path|null)[]} paths @param {number|null} chosen the light chosen before
 * @param {Point} p where the tap was
 * @param {number} room a fingertip in world units (28 CSS pixels)
 * @returns {Tapped|null} null: the tap means nothing
 */
export function readTap(level, paths, chosen, p, room) {
  /** @type {Tapped|null} */
  let best = null;
  let score = Infinity;
  const offer = (/** @type {Point} */ at, /** @type {number} */ within, /** @type {number} */ worth, /** @type {Tapped} */ means) => {
    const d = dist(p, at);
    if (d < within && d - worth < score) [best, score] = [means, d - worth];
  };
  const line = chosen === null ? null : paths[chosen];
  const end = line?.at(-1);
  const past = (/** @type {Point} */ at) => Boolean(line) && passes(line, lengths(line), at, REACH).length > 0;
  /** The chosen line ends in a lantern and has been to every one that wants its light. */
  const arrived = () => Boolean(end) && level.lamps.some((lamp) => dist(end, lamp.at) < REACH)
    && level.lamps.every((lamp) => !lamp.needs.includes(level.flies[/** @type {number} */ (chosen)].color) || past(lamp.at));
  /** Whether a tap on this sleeping light takes the chosen line there. */
  const wakes = (/** @type {Point} */ bed) => !past(bed) && !arrived();
  level.flies.forEach((light, fly) => {
    if (!isDrawn(level, fly) || light.given) return;
    if (chosen === null) offer(light.at, Math.max(1.15, room), 0.5, { kind: 'choose', fly });
    else if (fly === chosen) offer(light.at, Math.max(OTHER, room), 0.5, { kind: 'done' });
    else if (light.asleep && wakes(light.at)) offer(light.at, Math.max(OTHER, room), 0.5, { kind: 'piece', fly: chosen, to: light.at });
    else offer(light.at, Math.max(OTHER, room), 0.5, { kind: 'choose', fly });
  });
  if (chosen === null) {
    paths.forEach((path, fly) => {
      if (path && isDrawn(level, fly) && !level.flies[fly].given) offer(path[path.length - 1], Math.max(END, room * 0.6), 0.2, { kind: 'choose', fly, on: true });
    });
    return best;
  }
  if (end) offer(end, Math.max(END, room * 0.6), 0.2, { kind: 'done' });
  for (const thing of [...level.lamps, ...(level.flowers ?? [])]) {
    offer(thing.at, Math.max(0.8, room * 0.6), 0.2, { kind: 'piece', fly: chosen, to: thing.at });
  }
  return best ?? { kind: 'piece', fly: chosen, to: p };
}
