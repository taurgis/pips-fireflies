/**
 * Whether a level has the shape of `Level` in src/contracts.js, whether its ideas belong to its
 * part, and whether everything fits on the board (rule 7).
 */
import { placeOf } from '../../src/shared/campaign.js';
import { EDGE, ROOM, dist } from '../../src/core/path.js';
import { isDrawn } from '../../src/core/session/grab.js';

/** @typedef {import('../../src/contracts.js').Level} Level */
/** @typedef {{ rule: string, text: string }} Failure */

export const WIDTH = 8;
export const HEIGHT = 10.4;
export const LAMPS_APART = 1.9;
/** A light does not start on top of a lantern or of another light. */
export const LIGHTS_APART = 1;
const COLOURS = ['yellow', 'blue', 'red', 'green'];
const ROLE_NAMES = ['show', 'use', 'twist', 'breather', 'stretch', 'sly', 'mix', 'peak', 'feast'];

const isPoint = (p) => Array.isArray(p) && p.length === 2 && p.every(Number.isFinite);
const points = (list) => Array.isArray(list) && list.every(isPoint);

/** What is wrong with the data itself. Nothing else is looked at until this is empty. */
export function formFaults(/** @type {any} */ level) {
  const faults = [];
  const need = (ok, text) => { if (!ok) faults.push(text); };
  need(Number.isInteger(level.id) && level.id >= 1 && level.id <= 200, 'id is not 1 to 200');
  need(level.place === placeOf(level.id), `place has to be ${placeOf(level.id)}`);
  need(level.w === WIDTH && level.h === HEIGHT, `the board is ${WIDTH} by ${HEIGHT}`);
  need(ROLE_NAMES.includes(level.role), `unknown role ${level.role}`);
  need([1, 2, 3].includes(level.dots), 'dots is 1, 2 or 3');
  const flies = Array.isArray(level.flies) ? level.flies : [];
  need(flies.length >= 2, 'at least two lights');
  flies.forEach((light, i) => {
    need(isPoint(light.at) && COLOURS.includes(light.color), `light ${i} needs a place and a colour`);
    if (light.mirrors !== undefined) need(flies[light.mirrors] && light.mirrors !== i && flies[light.mirrors].mirrors === undefined && !flies[light.mirrors].route, `light ${i} mirrors no drawn light`);
    if (light.route !== undefined) need(points(light.route) && light.route.length > 1 && light.route.length <= 512, `light ${i} has no usable route`);
    if (light.given !== undefined) need(points(light.given), `light ${i}: given holds points`);
  });
  const lamps = Array.isArray(level.lamps) ? level.lamps : [];
  need(lamps.length >= 1, 'at least one lantern');
  lamps.forEach((lamp, k) => need(isPoint(lamp.at) && [2, 3].includes(lamp.needs?.length) && lamp.needs.every((c) => COLOURS.includes(c)), `lantern ${k} needs a place and two or three colours`));
  const turns = lamps.map((lamp) => lamp.n).filter((n) => n !== undefined).sort();
  need(!turns.length || (turns.length === lamps.length && turns.every((n, i) => n === i + 1)), 'numbered lanterns are all numbered, from 1');
  need(Array.isArray(level.rocks) && level.rocks.every((r) => (r.length === 3 || r.length === 5) && r.every(Number.isFinite)), 'rocks are [x, z, r] or [x1, z1, x2, z2, r]');
  for (const key of ['sleepers', 'flowers']) need(!level[key] || level[key].every((q) => isPoint(q.at)), `${key} need a place`);
  need(!level.flowers || level.flowers.every((f) => COLOURS.includes(f.color)), 'a flower has a colour');
  need(level.light === undefined || level.light > 0, 'light is a length');
  for (const key of ['apart', 'ticklish']) need(level[key] === undefined || level[key] === true, `${key} is true or left out`);
  need(Array.isArray(level.plan) && level.plan.length === flies.length && level.plan.every(points), 'plan has one list of points for every light');
  if (!faults.length) {
    flies.forEach((light, i) => {
      if (!isDrawn(level, i)) need(!level.plan[i].length, `light ${i} is not drawn and has a plan`);
      else need(level.plan[i].length || light.given, `light ${i} has no plan`);
    });
    const demo = level.lesson?.demo;
    need(!demo || (demo.lines?.length === flies.length && demo.lines.every(points) && !!flies[demo.redo]), 'demo has one list of points for every light, and a light to mend');
  }
  return faults;
}

/** The distance from a place to the middle of an obstacle. */
function toRock(/** @type {[number, number]} */ p, /** @type {number[]} */ rock) {
  const [x1, z1] = rock;
  const [x2, z2] = rock.length === 5 ? [rock[2], rock[3]] : [x1, z1];
  const vx = x2 - x1;
  const vz = z2 - z1;
  const t = Math.max(0, Math.min(1, ((p[0] - x1) * vx + (p[1] - z1) * vz) / (vx * vx + vz * vz || 1)));
  return Math.hypot(p[0] - x1 - vx * t, p[1] - z1 - vz * t);
}

/** Rule 7. @param {Level} level @returns {string[]} */
export function fitFaults(level) {
  const faults = [];
  const most = [['lights', level.flies.length, 4], ['lanterns', level.lamps.length, 4], ['bushes and hedges', level.rocks.length, 6],
    ['hedgehogs', level.sleepers?.length ?? 0, 1], ['flowers', level.flowers?.length ?? 0, 1]];
  for (const [what, count, max] of /** @type {[string, number, number][]} */ (most)) if (count > max) faults.push(`${count} ${what}, at most ${max}`);
  const things = [
    ...level.flies.map((f, i) => ({ name: `light ${i}`, at: f.at })),
    ...level.lamps.map((l, i) => ({ name: `lantern ${i}`, at: l.at })),
    ...(level.sleepers ?? []).map((s) => ({ name: 'the hedgehog', at: s.at })),
    ...(level.flowers ?? []).map((f) => ({ name: 'the flower', at: f.at })),
  ];
  for (const { name, at } of things) {
    if (Math.abs(at[0]) > level.w / 2 - EDGE + 1e-6 || Math.abs(at[1]) > level.h / 2 - EDGE + 1e-6) faults.push(`${name} is within ${EDGE} of the edge`);
    level.rocks.forEach((rock) => {
      if (toRock(at, rock) < rock[rock.length - 1] + ROOM - 0.01) faults.push(`${name} is in a bush or hedge`);
    });
  }
  level.lamps.forEach((lamp, k) => {
    level.lamps.slice(k + 1).forEach((other, j) => {
      if (dist(lamp.at, other.at) < LAMPS_APART - 1e-6) faults.push(`lanterns ${k} and ${k + j + 1} are less than ${LAMPS_APART} apart`);
    });
    level.flies.forEach((light, i) => {
      if (dist(lamp.at, light.at) < LIGHTS_APART) faults.push(`light ${i} starts on lantern ${k}`);
    });
  });
  level.flies.forEach((light, i) => level.flies.slice(i + 1).forEach((other, j) => {
    if (dist(light.at, other.at) < LIGHTS_APART) faults.push(`lights ${i} and ${i + j + 1} start on each other`);
  }));
  return faults;
}
