/**
 * @file Every thing on the board that a button can name (app/board-stops.js): the lights, the
 * lanterns, the flowers and the hedgehog's nest, and while a light is chosen also points to draw
 * by. A name says where it is and what a child can see of it, never what would solve the level.
 */

import { registerMessages, t } from '../../i18n/index.js';
import messages from './board-messages.js';

registerMessages('board', messages);

/** @typedef {import('../../contracts.js').Level} Level */
/** @typedef {import('../../contracts.js').Point} Point */
/** @typedef {import('../../contracts.js').Path} Path */
/** @typedef {'fly'|'lamp'|'flower'|'nest'|'spot'} StopKind */
/** `to`: the thing's place in the world. */
/** @typedef {{ id: string, x: number, y: number, name: string, kind: StopKind, index: number, to: Point }} BoardStop */

/** The points to draw by lie so far apart, in world units: coarse enough to get through, and every
 *  level can be drawn with them, the lanterns and the flowers (docs/progress/AX4.md). */
const GRID = 1.5;
/** A point this near a thing is left out: the thing's own button is there. */
const TAKEN = 0.7;
const axis = (/** @type {number} */ size) => {
  const n = Math.floor((size - 0.9) / GRID);
  return Array.from({ length: n + 1 }, (_, i) => (i - n / 2) * GRID);
};

/** The points to draw by, row by row. @param {Level} level @param {Point[]} taken */
function points(level, taken) {
  return axis(level.h).flatMap((z, row) => axis(level.w).flatMap((x, col) => (
    taken.some((at) => Math.hypot(at[0] - x, at[1] - z) < TAKEN) ? []
      : [{ id: `spot-${col}-${row}`, col: col + 1, row: row + 1, at: /** @type {Point} */ ([x, z]) }])));
}

/** The board in thirds, so that a name can say where: "upper left" and so on. */
const PLACES = [['topLeft', 'top', 'topRight'], ['left', 'middle', 'right'], ['bottomLeft', 'bottom', 'bottomRight']];
const third = (/** @type {number} */ v, /** @type {number} */ size) => (v < -size / 6 ? 0 : v > size / 6 ? 2 : 1);

const light = (/** @type {string} */ color) => t(`board.light.${color}`);
const list = (/** @type {string[]} */ words) => words.join(t('board.list'));

/** @param {Level} level @param {(Path|null)[]} paths @param {number} i */
function fly(level, paths, i) {
  const { color, route, mirrors, given, asleep } = level.flies[i];
  const words = [light(color)];
  if (asleep) words.push(t('board.asleep'));
  if (route) words.push(t('board.round'));
  else if (mirrors !== undefined) words.push(t('board.mirrors', { light: light(level.flies[mirrors].color) }));
  else if (given) words.push(t('board.given'));
  else words.push(t(paths[i] ? 'board.line' : 'board.noLine'));
  return list(words);
}

/** @param {Level['lamps'][number]} lamp */
function lantern({ needs, n }) {
  const words = [t('board.lamp', { lights: list(needs.map(light)) })];
  if (n !== undefined) words.push(t('board.turn', { n }));
  return list(words);
}

/**
 * @param {Object} now
 * @param {Level} now.level
 * @param {(Path|null)[]} now.paths the lines on the board
 * @param {(what: { fly: number } | { lamp: number } | { at: Point }) => { x: number, y: number }} now.at
 *   where a thing is on the screen
 * @param {boolean} [now.grid] a light is chosen: add the points to draw by
 * @returns {BoardStop[]} the things by thirds from top to bottom and from left to right, then the points row by row
 */
export function boardStops({ level, paths, at, grid = false }) {
  /** @type {{ kind: StopKind, index: number, spot: Point, what: string, on: Parameters<typeof at>[0] }[]} */
  const things = [
    ...level.flies.map((one, index) => ({ kind: /** @type {StopKind} */ ('fly'), index, spot: one.at, what: fly(level, paths, index), on: { fly: index } })),
    ...level.lamps.map((one, index) => ({ kind: /** @type {StopKind} */ ('lamp'), index, spot: one.at, what: lantern(one), on: { lamp: index } })),
    ...(level.flowers ?? []).map((one, index) => ({
      kind: /** @type {StopKind} */ ('flower'), index, spot: one.at, what: t('board.flower', { light: light(one.color) }), on: { at: one.at },
    })),
    ...(level.sleepers ?? []).map((one, index) => ({
      kind: /** @type {StopKind} */ ('nest'), index, spot: one.at, what: t('board.nest'), on: { at: one.at },
    })),
  ];
  const row = (/** @type {Point} */ spot) => third(spot[1], level.h);
  const col = (/** @type {Point} */ spot) => third(spot[0], level.w);
  things.sort((a, b) => row(a.spot) - row(b.spot) || col(a.spot) - col(b.spot) || a.spot[0] - b.spot[0] || a.spot[1] - b.spot[1]);
  const names = things.map((thing) => t('board.stop', { where: t(`board.where.${PLACES[row(thing.spot)][col(thing.spot)]}`), what: thing.what }));
  /** @type {Map<string, number>} */
  const seen = new Map();
  const named = things.map(({ kind, index, spot, on }, i) => {
    // No two names alike: the second of a kind in one place gets a number.
    const nth = (seen.get(names[i]) ?? 0) + 1;
    seen.set(names[i], nth);
    const name = nth > 1 ? `${names[i]} (${nth})` : names[i];
    return { id: `${kind}-${index}`, ...at(on), name, kind, index, to: spot };
  });
  if (!grid) return named;
  return [...named, ...points(level, things.map((thing) => thing.spot)).map(({ id, col: across, row: down, at: to }, index) => (
    { id, ...at({ at: to }), name: t('board.spot', { col: across, row: down }), kind: /** @type {StopKind} */ ('spot'), index, to }))];
}

/**
 * What a press of a button did, in words.
 * @param {'started'|'done'|'drawn'|'short'|'via'|'first'|'own'} what
 * @param {Level} level @param {number} [i] the light it is about
 */
export function happened(what, level, i) {
  return t(`board.${what}`, i === undefined ? {} : { light: light(level.flies[i].color) });
}
