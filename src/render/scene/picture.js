/**
 * @file The picture of one moment: the figures of `moment.js`, changed by the
 * ideas, the movements, the help and whatever miss and lesson put on top, and the
 * lines of the Flight. A part that throws is left out and the rest goes on.
 */

import { arriving, goodNight } from './effects.js';
import { LIGHTS } from './drawing.js';
import { castAt } from './moment.js';

/** @typedef {import('../../contracts.js').Level} Level */
/** @typedef {import('../../contracts.js').Flight} Flight */
/** @typedef {import('../figures/cast.js').CastState} CastState */
/** @typedef {import('./moment.js').Moment} Moment */
/** @typedef {import('./drawing.js').Trace} Trace */
/** @typedef {import('./ideas/index.js').BoardIdea} BoardIdea */
/** @typedef {(cast: CastState, moment: Moment) => void} Dress */

/** Where `trace` keeps the pale line of a lesson. */
export const PALE = -1;

const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

/**
 * @param {Object} parts
 * @param {ReturnType<typeof import('../figures/cast.js').createCast>} parts.cast
 * @param {ReturnType<typeof import('./drawing.js').createDrawing>} parts.drawing
 * @param {ReturnType<typeof import('./help.js').createHelpShow>} parts.help
 * @param {BoardIdea[]} parts.ideas
 * @param {(error: unknown) => void} parts.report
 */
export function createPicture({ cast, drawing, help, ideas, report }) {
  /** @type {Map<string, Dress>} */
  const dresses = new Map();
  /** @type {Map<number, Trace>} by light, and at `PALE` the pale line that a lesson shows */
  const traces = new Map();
  /** Parts that threw on this level. */
  const broken = new Set();
  /** @type {{ idea: BoardIdea, prop: ReturnType<NonNullable<BoardIdea['props']>> }[]} */
  let props = [];
  /** @type {number[]} where each light looks on the screen */
  let headings = [];
  /** @type {CastState|null} */
  let shown = null;
  /** @type {readonly number[]} lights whose line is pale: one of them is to be drawn again */
  let faded = [];

  /** Run a part that may fail without taking the picture with it. */
  function guard(name, action) {
    if (broken.has(name)) return undefined;
    try {
      return action();
    } catch (error) {
      broken.add(name);
      report(error);
      return undefined;
    }
  }

  /** The ideas this level has. */
  const inUse = (/** @type {Level|null} */ level) => (level
    ? ideas.filter((idea) => guard(idea.name, () => idea.uses(level))) : []);

  function clearProps(scene) {
    for (const { prop } of props) {
      scene.remove(prop.object);
      prop.dispose();
    }
    props = [];
  }

  return {
    guard,
    inUse,
    dresses,
    traces,
    /** Nothing of the level before stays. @param {any} scene */
    forget(scene) {
      clearProps(scene);
      dresses.clear();
      traces.clear();
      broken.clear();
      headings = [];
      shown = null;
      faded = [];
    },
    fade(/** @type {readonly number[]} */ flies) {
      faded = flies;
    },
    /** What the ideas of this level put on the board. @param {any} scene */
    build(scene, /** @type {Level} */ level, /** @type {import('../../contracts.js').QualityPreset} */ preset) {
      clearProps(scene);
      for (const idea of inUse(level)) {
        const prop = idea.props && guard(idea.name, () => idea.props(level, preset));
        if (!prop) continue;
        props.push({ idea, prop });
        scene.add(prop.object);
      }
    },
    /**
     * @param {Moment} moment @param {{ arrived: number, night: number, dt: number }} movement
     * `dt` 0 turns every light at once.
     */
    paint(moment, { arrived, night, dt }) {
      const { level, flight, time, calm } = moment;
      const next = castAt(moment);
      for (const idea of inUse(level)) if (idea.dress) guard(idea.name, () => idea.dress(next, moment));
      if (arrived < 1) arriving(next, arrived);
      if (night > 0) goodNight(next, level, night);
      next.flies.forEach((fly, i) => {
        const from = headings[i] ?? 0;
        headings[i] = calm || !dt ? fly.turn : from + wrap(fly.turn - from) * Math.min(1, dt * 12);
        fly.turn = headings[i];
      });
      guard('help', () => help.dress(next, moment));
      for (const [name, change] of dresses) guard(`dress ${name}`, () => change(next, moment));
      for (const { idea, prop } of props) guard(idea.name, () => prop.update?.(moment));
      for (let i = 0; i < LIGHTS; i++) {
        const track = flight.tracks[i];
        const own = track ? { path: track.path, hues: track.hues, pale: faded.includes(i), fixed: Boolean(level.flies[i]?.route) || level.flies[i]?.mirrors !== undefined } : null;
        drawing.set(i, traces.get(i) ?? (own && help.trace(level, i, own)));
      }
      drawing.guide(guard('help', () => help.guide(level)) ?? traces.get(PALE) ?? null);
      cast.update(time, { calm });
      cast.set(next);
      shown = next;
    },
    /** A dress that was given again may try again. */
    mend: (/** @type {string} */ name) => broken.delete(`dress ${name}`),
    pictured: () => ({ cast: shown, traces: drawing.shown(), guide: drawing.guided() }),
    /** @param {any} scene */
    dispose(scene) {
      clearProps(scene);
    },
  };
}
