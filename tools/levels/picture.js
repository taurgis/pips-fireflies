/**
 * Pictures of levels as SVG: the board from above as a child sees it, with the plan drawn in. A dot
 * on a line is one step, so lines that reach a lantern together carry as many dots.
 */
import { at, lengths, lineThrough } from '../../src/core/path.js';
import { NEST, fly } from '../../src/core/flight.js';
import { isDrawn } from '../../src/core/session/grab.js';
import { anchors } from '../../src/render/places/anchors.js';
import { INK, LIGHT_COLOURS, NIGHT } from '../../src/shared/colors.js';
import { partOf } from '../../src/shared/campaign.js';
import { planLines } from './lines.js';
import { circle, line, shape, text } from './shapes.js';

/** @typedef {import('../../src/contracts.js').Level} Level */

/** The ground of each place, only so that the pictures can be told apart. */
const GROUND = {
  garden: '#3f7a55', pond: '#2a7480', forest: '#59427d', beach: '#d8bd87', snow: '#dfe9f2', roofs: '#9a5444', cave: '#2b3868', clouds: '#dfa3a8',
};
/** How a board sits in its frame, in board units. */
const FRAME = { x: -4.4, z: -6.9, w: 8.8, h: 13.9 };

function rocks(/** @type {Level} */ level) {
  return level.rocks.map((r) => (r.length === 3
    ? circle(r[0], r[1], r[2], `fill="#6d7f6a" stroke="${INK}" stroke-width="0.08"`)
    : `${line([[r[0], r[1]], [r[2], r[3]]], `stroke="${INK}" stroke-width="${r[4] * 2 + 0.08}"`)}${line([[r[0], r[1]], [r[2], r[3]]], `stroke="#6d7f6a" stroke-width="${r[4] * 2 - 0.08}"`)}`)).join('');
}

function nests(/** @type {Level} */ level) {
  return (level.sleepers ?? []).map(({ at: [x, z] }) => [
    circle(x, z, NEST, `fill="#000" fill-opacity="0.12" stroke="#fff" stroke-width="0.05" stroke-dasharray="0.2 0.16"`),
    circle(x, z, 0.42, `fill="#8a5a33" stroke="${INK}" stroke-width="0.08" stroke-dasharray="0.1 0.05"`),
    circle(x + 0.1, z + 0.12, 0.24, 'fill="#e8c9a0"'),
    text(x + 0.55, z - 0.4, 0.4, 'z', 'fill="#fff"'),
  ].join('')).join('');
}

function flowers(/** @type {Level} */ level) {
  return (level.flowers ?? []).map(({ at: [x, z], color }) => [0, 1, 2, 3, 4, 5].map((i) => circle(
    x + 0.36 * Math.cos((i * Math.PI) / 3), z + 0.36 * Math.sin((i * Math.PI) / 3), 0.24, `fill="${LIGHT_COLOURS[color]}" stroke="${INK}" stroke-width="0.05"`,
  )).join('') + circle(x, z, 0.34, `fill="#fff" stroke="${INK}" stroke-width="0.05"`) + shape(color, x, z, 0.24)).join('');
}

/** How far above its middle a lantern's sign hangs, so that the ends of the lines stay in view. */
const SIGN = 0.66;

/** How far a lantern reaches, and its middle: under the lines. */
const reaches = (/** @type {Level} */ level) => level.lamps.map(({ at: [x, z] }) => circle(x, z, 1, 'fill="#fff3b0" fill-opacity="0.16" stroke="#fff3b0" stroke-opacity="0.5" stroke-width="0.03"')
  + circle(x, z, 0.3, `fill="#fff8e1" stroke="${INK}" stroke-width="0.09"`)).join('');

/** A lantern shows the shapes it wants, numbered ones their dots, and when each light was there. */
function signs(/** @type {Level} */ level, /** @type {ReturnType<typeof fly> | null} */ flight) {
  return level.lamps.map((lamp, k) => {
    const [x, z] = lamp.at;
    const gap = lamp.needs.length > 2 ? 0.38 : 0.44;
    const out = [
      `<rect x="${x - 0.62}" y="${z - SIGN - 0.3}" width="1.24" height="0.6" rx="0.24" fill="#fff8e1" stroke="${INK}" stroke-width="0.09"/>`,
      ...lamp.needs.map((color, i) => shape(color, x + (i - (lamp.needs.length - 1) / 2) * gap, z - SIGN, lamp.needs.length > 2 ? 0.17 : 0.2)),
    ];
    for (let i = 0; i < (lamp.n ?? 0); i++) out.push(circle(x + (i - ((lamp.n ?? 1) - 1) / 2) * 0.28, z - SIGN - 0.46, 0.11, `fill="#fff" stroke="${INK}" stroke-width="0.05"`));
    const pair = flight?.lamps[k].best?.pair;
    if (pair) out.push(text(x, z + 0.74, 0.34, pair.map((a) => a.s.toFixed(1)).join(' · '), `fill="#fff" stroke="${INK}" stroke-width="0.1" paint-order="stroke"`));
    return out.join('');
  }).join('');
}

function lights(/** @type {Level} */ level) {
  return level.flies.map((light) => {
    const [x, z] = light.at;
    const out = [];
    // a ticklish light wears a woolly collar
    if (level.ticklish) out.push(circle(x, z, 0.52, 'fill="none" stroke="#fff" stroke-width="0.14" stroke-dasharray="0.02 0.2" stroke-linecap="round"'));
    if (light.asleep) out.push(`<ellipse cx="${x}" cy="${z + 0.22}" rx="0.62" ry="0.34" fill="#4f9a4a" stroke="${INK}" stroke-width="0.07"/>`);
    out.push(circle(x, z, 0.46, `fill="${LIGHT_COLOURS[light.color]}" fill-opacity="${light.asleep ? 0.12 : 0.35}"`));
    out.push(shape(light.color, x, z, 0.3, light.mirrors !== undefined ? 'stroke-dasharray="0.3 0.2"' : ''));
    if (light.asleep) out.push(text(x + 0.45, z - 0.3, 0.42, 'z z', 'fill="#fff"'));
    if (light.route) {
      out.push(...[-0.2, 0.2].map((dx) => circle(x + dx, z - 0.34, 0.15, 'fill="#fff" stroke="#222" stroke-width="0.06"')));
    }
    return out.join('');
  }).join('');
}

/** A line with a dark edge and a white dot at every step. */
function drawnLine(/** @type {[number, number][]} */ path, color, { opacity = 1, dash = '' } = {}) {
  if (path.length < 2) return '';
  const len = lengths(path);
  const dots = [];
  for (let s = 1; s < len.at(-1); s++) {
    const { p } = at(path, len, s);
    dots.push(circle(p[0], p[1], s % 5 ? 0.055 : 0.1, 'fill="#fff"'));
  }
  const [x, z] = path.at(-1) ?? [0, 0];
  return `<g opacity="${opacity}">${line(path, `stroke="${INK}" stroke-width="0.2" ${dash}`)}${line(path, `stroke="${color}" stroke-width="0.11" ${dash}`)}${dots.join('')}${circle(x, z, 0.14, `fill="${color}" stroke="${INK}" stroke-width="0.06"`)}</g>`;
}

/** The lines: the plan, or what a given line and the old firefly show anyway. */
function lines(/** @type {Level} */ level, /** @type {boolean} */ bare) {
  if (!bare) {
    const flight = fly(level, planLines(level));
    return {
      flight,
      svg: flight.tracks.map((track, i) => drawnLine(track.path, LIGHT_COLOURS[level.flies[i].color],
        isDrawn(level, i) ? {} : { dash: 'stroke-dasharray="0.25 0.2"', opacity: 0.8 })).join(''),
    };
  }
  return {
    flight: null,
    svg: level.flies.map((light) => {
      const path = light.route ?? (light.given && lineThrough(level, light.at, light.given));
      return path ? drawnLine(path, LIGHT_COLOURS[light.color], light.route ? { dash: 'stroke-dasharray="0.25 0.2"', opacity: 0.8 } : {}) : '';
    }).join(''),
  };
}

/** One board with its caption, in the frame `FRAME`. */
function frame(/** @type {Level} */ level, /** @type {{ bare?: boolean, caption?: string[] }} */ { bare = false, caption = [] }) {
  const { pip } = anchors(level.w, level.h);
  const { flight, svg } = lines(level, bare);
  const rule = level.apart ? ' · fences' : level.ticklish ? ' · ticklish' : '';
  const head = caption.length ? caption : [`${level.id} · part ${partOf(level.id)} · ${level.place} · ${level.role} ${'●'.repeat(level.dots)}${rule}`];
  return [
    `<rect x="${FRAME.x}" y="${FRAME.z}" width="${FRAME.w}" height="${FRAME.h}" fill="${NIGHT}"/>`,
    `<rect x="${-level.w / 2}" y="${-level.h / 2}" width="${level.w}" height="${level.h}" rx="0.4" fill="${GROUND[level.place]}"/>`,
    level.flies.some((light) => light.mirrors !== undefined) ? line([[0, -level.h / 2], [0, level.h / 2]], 'stroke="#dff4ff" stroke-width="0.16" stroke-dasharray="0.5 0.3"') : '',
    nests(level), rocks(level), reaches(level), flowers(level), svg, signs(level, flight), lights(level),
    circle(pip.x, pip.z, 0.55, `fill="#f7b267" stroke="${INK}" stroke-width="0.08"`), text(pip.x, pip.z + 0.14, 0.42, 'Pip', `fill="${INK}"`),
    ...head.map((words, i) => text(i ? 0.8 : 0, i ? 5.75 + (i - 1) * 0.5 : -5.75 - (head.length > 1 ? 0.35 : 0), i ? 0.36 : 0.48, words, 'fill="#fff"')),
    level.light ? text(3, -5.3, 0.36, `light ${level.light}`, 'fill="#ffe27a"') : '',
  ].join('');
}

/**
 * One level, or several side by side.
 * @param {{ level: Level, caption?: string[] }[]} items
 * @param {{ bare?: boolean, scale?: number }} [options] `bare`: without the plan, as the level opens.
 *   `scale`: pixels for one board unit
 */
export function svgOf(items, { bare = false, scale } = {}) {
  const columns = Math.min(5, items.length);
  const rows = Math.ceil(items.length / columns);
  const size = scale ?? (items.length > 1 ? 34 : 64);
  const width = columns * FRAME.w;
  const height = rows * FRAME.h;
  const boards = items.map(({ level, caption }, i) => `<svg x="${(i % columns) * FRAME.w}" y="${Math.floor(i / columns) * FRAME.h}" width="${FRAME.w}" height="${FRAME.h}" viewBox="${FRAME.x} ${FRAME.z} ${FRAME.w} ${FRAME.h}">${frame(level, { bare, caption })}</svg>`);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(width * size)}" height="${Math.round(height * size)}" viewBox="0 0 ${width} ${height}">${boards.join('')}</svg>\n`;
}
