/**
 * @file What a miss shows, before any words (docs/onboarding.md section 4). The
 * flight goes back to the moment it went wrong and holds there: the early light
 * waits at its lantern while a ring in its colour shrinks, a white circle stands
 * around the late light on its own line, and the piece it still had to fly blinks.
 * Then everybody goes home; the circle and the white piece stay until the next
 * touch. Facts come from `core/miss.js`; no rule is decided here.
 *
 * An idea may add to the picture: a board idea with `miss(miss, moment)` gives a
 * change of the figures `(cast, moment, k)`, `k` running 0 to 1 while the picture
 * holds, or null.
 */

import { dist, position } from '../../core/path.js';
import { changeable } from '../../core/session/grab.js';
import { IDEAS } from './ideas/index.js';

/** @typedef {import('../../contracts.js').Miss} Miss */
/** @typedef {import('../../contracts.js').Path} Path */
/** @typedef {import('./BoardScene.js').BoardContext} BoardContext */
/** @typedef {import('./moment.js').Moment} Moment */
/** @typedef {import('../figures/cast.js').CastState} CastState */
/** @typedef {(cast: CastState, moment: Moment, k: number) => void} MissDress */
/** @typedef {import('./ideas/index.js').BoardIdea & {
 *   miss?: (miss: Miss, moment: Moment) => MissDress|null }} MissIdea */

/** Seconds: back to the moment, holding the picture, home again. */
export const MISS = Object.freeze({ back: 0.5, hold: 2.8, home: 0.45 });
/** Blinks of the white piece and of an empty pane in a second. */
const BLINK = 2;
/** The ring is gone when this much of the hold is over. */
const RING_GONE = 0.8;
/** Points of the white piece are no further apart than this. */
const SPACING = 0.12;

const blink = (/** @type {number} */ time, /** @type {boolean} */ calm) => (calm ? 0.8 : 0.5 + 0.5 * Math.sin(time * BLINK * Math.PI * 2));

/** The same path with points close together, so that the ribbon can be drawn. */
function dense(/** @type {Path} */ path) {
  /** @type {Path} */
  const out = [path[0]];
  for (let i = 1; i < path.length; i++) {
    const [ax, az] = path[i - 1];
    const [bx, bz] = path[i];
    const parts = Math.max(1, Math.ceil(dist(path[i - 1], path[i]) / SPACING));
    for (let k = 1; k <= parts; k++) out.push([ax + ((bx - ax) * k) / parts, az + ((bz - az) * k) / parts]);
  }
  return out;
}

/** The step at which the picture holds: the moment, or where a light ran out if that is later. */
function holdAt(/** @type {Miss} */ miss, /** @type {import('../../contracts.js').Flight} */ flight) {
  const s = miss.s ?? flight.end;
  if (!miss.other?.spent) return s;
  const track = flight.tracks[miss.other.fly];
  return Math.max(s, track.from + track.end);
}

/** A light whose line the child draws. */
const canDraw = (/** @type {import('../../contracts.js').Fly} */ fly) => !fly.given && !fly.route && fly.mirrors === undefined;

/** Where light `i` is at step `s`. */
function placeAt(/** @type {import('../../contracts.js').Flight} */ flight, /** @type {number} */ i, /** @type {number} */ s) {
  const track = flight.tracks[i];
  return position(track.path, track.len, Math.max(0, s - track.from));
}

/**
 * What the figures show while the picture holds (`k` 0 to 1) and, with `k` null, afterwards.
 * @param {Miss} miss @returns {(cast: CastState, moment: Moment, k: number|null) => void}
 */
function pictureOf(miss) {
  return (cast, { level, flight, time, calm }, k) => {
    const { why, first, other } = miss;
    // The circle stays: it says where the late one was.
    if (why === 'late' && other?.at) cast.circle = { x: other.at[0], z: other.at[1] };
    if (why === 'abed' && other) {
      const [x, z] = level.flies[other.fly].at;
      cast.circle = { x, z };
    }
    // Home again: the light that was too early asks for another line, not the one with the circle.
    if (k === null) {
      // One of the two that giggled is to be drawn again; for a reflection that is its friend.
      if (why === 'bump') for (const i of changeable(level, miss.flies)) cast.flies[i].ask = 1 + blink(time, calm);
      if (why === 'late' && first && canDraw(level.flies[first.fly])) cast.flies[first.fly].ask = Math.max(cast.flies[first.fly].ask ?? 0, blink(time, calm));
      return;
    }

    const lamp = miss.lamp === undefined ? null : cast.lamps[miss.lamp];
    const firstSide = lamp && first ? lamp.needs.indexOf(first.color) : -1;
    if (lamp && firstSide >= 0) {
      // Its glow runs out: the ring shrinks and the pane empties.
      const left = calm ? 0.6 : Math.max(0, 1 - k / RING_GONE);
      lamp.had = lamp.needs.map((_, j) => (j === firstSide ? Math.min(1, left * 3) : lamp.had?.[j] ?? 0));
      lamp.ring = left > 0 ? { color: first.color, left } : null;
      // It stands there and waits, also when the picture holds later, and dozes off with its glow.
      const fly = cast.flies[first.fly];
      [fly.x, fly.z] = placeAt(flight, first.fly, first.until);
      fly.light = left;
      fly.asleep = left <= 0;
    }
    if (lamp && why === 'alone' && other) {
      const side = lamp.needs.findIndex((color, j) => color === other.color && j !== firstSide && !(lamp.had?.[j] > 0));
      lamp.blink = lamp.needs.map((_, j) => (j === side ? blink(time, calm) : 0));
      const bloom = (level.flowers ?? []).findIndex((flower) => flower.color === other.color);
      // First the empty shape, then the flower that gives it.
      if (bloom >= 0 && k > 0.5 && cast.flowers[bloom]) cast.flowers[bloom].pop = blink(time, calm);
    }
    if (why === 'order' && miss.before !== undefined) {
      const before = cast.lamps[miss.before];
      before.blink = before.needs.map(() => blink(time, calm) * 0.8);
      before.pop = blink(time, calm);
    }
    if (other?.spent) {
      const fly = cast.flies[other.fly];
      const track = flight.tracks[other.fly];
      [fly.x, fly.z] = position(track.path, track.len, track.end);
      fly.light = 0;
    }
    if (why === 'wake') for (const i of miss.flies ?? []) cast.flies[i].ask = blink(time, calm);
    if (why === 'abed' && other) cast.flies[other.fly].ask = blink(time, calm);
  };
}

/**
 * @param {BoardContext} board @param {MissIdea[]} [ideas] a test passes its own
 */
export function createMissShow(board, ideas = IDEAS) {
  /** Counts up at every clear, so that an older show stops. */
  let shown = 0;

  function clear() {
    shown += 1;
    board.dress('miss', null);
    board.rest(null);
  }

  return {
    /** Resolves when the lights are home; only then come the words. @param {Miss} miss */
    async show(miss) {
      clear();
      const mine = shown;
      const flight = board.flight();
      // A tap while it goes back skips the hold as well.
      const alive = board.token();
      await board.glide(holdAt(miss, flight), MISS.back);
      if (mine !== shown) return;

      const picture = pictureOf(miss);
      const level = board.level();
      /** @type {MissDress[]} */
      const extra = ideas.flatMap((idea) => (idea.uses(level) && idea.miss
        ? idea.miss(miss, { level, flight, s: board.step, drawing: null, time: 0, calm: board.calm, pop: () => 0 }) ?? [] : []));
      const rest = miss.other?.rest && miss.other.rest.length > 1 ? dense(miss.other.rest) : null;
      let held = 0;
      /** The white piece is on the board. */
      let white = false;
      const whiteIs = (/** @type {boolean} */ on) => {
        if (!rest || on === white) return;
        white = on;
        board.rest(on ? rest : null);
      };
      let holding = true;
      board.dress('miss', (cast, moment) => {
        const k = holding ? held : null;
        picture(cast, moment, k);
        if (holding) for (const change of extra) change(cast, moment, held);
      });
      whiteIs(true);
      if (alive()) {
        await board.tween(MISS.hold, (k) => {
          if (mine !== shown) return;
          held = k;
          whiteIs(board.calm || k >= 1 || Math.floor(k * MISS.hold * BLINK * 2) % 2 === 0);
        });
      }
      if (mine !== shown) return;
      holding = false;
      whiteIs(true);
      await board.glide(0, MISS.home);
    },
    /** Take away what stayed on the board. */
    clear,
  };
}
