/**
 * @file After a miss: one thing, where it went wrong first (docs/onboarding.md section 4). Facts
 * only; the board shows them and the coach puts words to them.
 */

import { dist, length, position } from './path.js';
import { REACH } from './flight.js';

/** @typedef {import('../contracts.js').Level} Level */
/** @typedef {import('../contracts.js').Flight} Flight */
/** @typedef {import('../contracts.js').Miss} Miss */
/** @typedef {import('../contracts.js').Arrival} Arrival */
/** @typedef {import('../contracts.js').Color} Color */

/** A light whose line the child draws. */
const drawable = (/** @type {Level} */ level, /** @type {number} */ i) => !level.flies[i].route && level.flies[i].mirrors === undefined;

/** How close a line comes to a place. */
function nearest(/** @type {Flight} */ flight, /** @type {number} */ fly, /** @type {[number, number]} */ place) {
  let best = Infinity;
  for (const p of flight.tracks[fly].path) best = Math.min(best, dist(p, place));
  return best;
}

/**
 * The lanterns that did not light. Of the numbered ones only the first in turn counts, because
 * the others cannot light before it.
 */
function dark(/** @type {Level} */ level, /** @type {Flight} */ flight) {
  const all = level.lamps.map((_, k) => k).filter((k) => !flight.lamps[k].lit);
  const first = Math.min(...all.map((k) => level.lamps[k].n ?? Infinity));
  return all.filter((k) => !level.lamps[k].n || level.lamps[k].n === first);
}

/**
 * The largest group of different lights that does reach a lantern, and the colours still missing.
 * Among groups of the same size the closest together.
 */
function partial(/** @type {Arrival[][]} */ visits) {
  /** @type {{ got: (Arrival|null)[], size: number, gap: number }} */
  let best = { got: visits.map(() => null), size: 0, gap: 0 };
  /** @type {(Arrival|null)[]} */
  const got = [];
  const go = (/** @type {number} */ side) => {
    if (side === visits.length) {
      const there = got.flatMap((a) => (a ? [a] : []));
      const gap = there.length ? Math.max(0, Math.max(...there.map((a) => a.s)) - Math.min(...there.map((a) => a.until))) : 0;
      if (there.length > best.size || (there.length === best.size && gap < best.gap)) best = { got: got.slice(), size: there.length, gap };
      return;
    }
    for (const arrival of [...visits[side], null]) {
      if (arrival && got.some((other) => other && other.fly === arrival.fly)) continue;
      got.push(arrival);
      go(side + 1);
      got.pop();
    }
  };
  go(0);
  return best;
}

/** Who of a group was gone first and who came last, with the colour each was counted for. */
function ends(/** @type {(Arrival|null)[]} */ pair, /** @type {Color[]} */ needs) {
  const list = pair.flatMap((a, side) => (a ? [{ ...a, color: needs[side] }] : []));
  const first = [...list].sort((a, b) => a.until - b.until)[0];
  const last = list.filter((a) => a !== first).sort((a, b) => b.s - a.s)[0] ?? first;
  return { first, last };
}

/** Which light could bring the missing colour: one of that colour, else one that a flower can paint. */
function candidate(/** @type {Level} */ level, /** @type {Flight} */ flight, /** @type {Color} */ color, /** @type {number[]} */ busy, /** @type {number} */ lamp) {
  const painted = (level.flowers ?? []).some((flower) => flower.color === color);
  const rank = (/** @type {number} */ i) => {
    if (busy.includes(i)) return 8;
    const own = level.flies[i].color === color;
    if (own && drawable(level, i)) return 0;
    if (own) return 1;
    return painted && drawable(level, i) ? 2 : 4;
  };
  const at = level.lamps[lamp].at;
  return level.flies.map((_, i) => i).sort((a, b) => rank(a) - rank(b) || nearest(flight, a, at) - nearest(flight, b, at))[0];
}

/** @returns {Miss} A colour that never came. */
function alone(/** @type {Level} */ level, /** @type {Flight} */ flight, /** @type {number} */ k) {
  const group = partial(flight.lamps[k].visits);
  const { needs, at } = level.lamps[k];
  const color = needs[group.got.indexOf(null)];
  const busy = group.got.flatMap((a) => (a ? [a.fly] : []));
  const fly = candidate(level, flight, color, busy, k);
  const { first } = ends(group.got, needs);
  /** @type {NonNullable<Miss['other']>} */
  const other = { fly, color, at: null };
  const path = flight.tracks[fly].path;
  // as far as there was light, and not at the lantern yet
  if (level.light && drawable(level, fly) && length(path) > level.light - 0.5 && nearest(flight, fly, at) >= REACH) {
    other.spent = true;
    other.rest = [path[path.length - 1], at];
  }
  return { why: 'alone', lamp: k, ...(first && { first }), s: first ? first.s : flight.end, other };
}

/** The way along a line from one step to a later one. */
function stretch(/** @type {Flight['tracks'][number]} */ track, /** @type {number} */ from, /** @type {number} */ to) {
  const start = from - track.from;
  const end = to - track.from;
  return [position(track.path, track.len, start), ...track.path.filter((_, i) => track.len[i] > start && track.len[i] < end), position(track.path, track.len, end)];
}

/** A light that came when another of its group had gone, and where it was when that one stopped shining. */
function apart(/** @type {Level} */ level, /** @type {Flight} */ flight, /** @type {number} */ k) {
  const best = /** @type {NonNullable<Flight['lamps'][number]['best']>} */ (flight.lamps[k].best);
  const { first, last } = ends(best.pair, level.lamps[k].needs);
  const rest = stretch(flight.tracks[last.fly], first.until, last.s);
  return { lamp: k, first, s: first.until, other: { fly: last.fly, color: last.color, at: rest[0], rest }, gap: best.gap };
}

/** @returns {Miss} All lights came together, but before the lantern's turn: it went wrong when the last one was there. */
function order(/** @type {Level} */ level, /** @type {Flight} */ flight, /** @type {number} */ k) {
  const n = level.lamps[k].n ?? 1;
  const before = level.lamps.findIndex((lamp) => lamp.n === n - 1);
  const { lamp, first, other, gap } = apart(level, flight, k);
  const { s } = /** @type {NonNullable<Flight['lamps'][number]['best']>} */ (flight.lamps[k].best);
  return { why: 'order', before, lamp, first, s, other: { fly: other.fly, color: other.color, at: null }, gap };
}

/** @returns {Miss} What went wrong at one dark lantern. */
function lantern(/** @type {Level} */ level, /** @type {Flight} */ flight, /** @type {number} */ k) {
  if (!flight.lamps[k].best) return alone(level, flight, k);
  // together enough for this flight's window: then only its turn was wrong
  const inTurn = (level.lamps[k].n ?? 0) > 1 && flight.why === 'order';
  return inTurn ? order(level, flight, k) : { why: 'late', ...apart(level, flight, k) };
}

/** @returns {Miss} Of the dark lanterns, the one where it went wrong first. */
function earliest(/** @type {Level} */ level, /** @type {Flight} */ flight) {
  const misses = dark(level, flight).map((k) => lantern(level, flight, k));
  // a lantern nobody came to has no moment of its own: it goes after those where somebody waits
  const moment = (/** @type {Miss} */ miss) => (miss.first ? /** @type {number} */ (miss.s) : Infinity);
  return misses.sort((a, b) => moment(a) - moment(b))[0];
}

/** @returns {Miss} The sleeper whose bed some line comes closest to: that one is easiest to fetch. */
function abed(/** @type {Level} */ level, /** @type {Flight} */ flight) {
  const awake = level.flies.map((_, i) => i).filter((i) => flight.tracks[i].from < Infinity && flight.tracks[i].path.length > 1);
  const reach = (/** @type {number} */ i) => Math.min(Infinity, ...awake.map((j) => nearest(flight, j, level.flies[i].at)));
  const fly = level.flies
    .map((_, i) => i)
    .filter((i) => level.flies[i].asleep && flight.tracks[i].from === Infinity)
    .sort((a, b) => reach(a) - reach(b))[0];
  return { why: 'abed', s: flight.end, other: { fly, color: level.flies[fly].color, at: null } };
}

/**
 * @param {Level} level @param {Flight} flight
 * @returns {Miss | null} null when the flight solves the level
 */
export function explain(level, flight) {
  if (flight.ok) return null;
  if (flight.why === 'bump') {
    const [{ s, flies, at }] = flight.bumps;
    return { why: 'bump', s, flies, at };
  }
  if (flight.why === 'wake') {
    let nest = 0;
    flight.nests.forEach((w, k) => {
      const soonest = flight.nests[nest];
      if (w && (!soonest || w.s < soonest.s)) nest = k;
    });
    return { why: 'wake', s: flight.nests[nest]?.s, nest, flies: flight.nests[nest]?.flies };
  }
  return flight.why === 'abed' ? abed(level, flight) : earliest(level, flight);
}
