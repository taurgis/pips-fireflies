/** @file Which lanterns light: who visits, which group comes closest together, whose turn it is, and when a glow runs out. */

import { colourAt, passes } from './passes.js';

/** @typedef {import('../../contracts.js').Level} Level */
/** @typedef {import('../../contracts.js').Arrival} Arrival */
/** @typedef {import('../../contracts.js').LampResult} LampResult */
/** @typedef {import('../../contracts.js').FlightEvent} FlightEvent */
/** @typedef {import('../../contracts.js').Flight['tracks'][number]} Track */

/**
 * One visit for every colour the lantern wants, each by a different light, as close together as
 * can be. A group that is there before the lantern's turn counts only when there is no other.
 * @param {Arrival[][]} visits @param {number} turnAfter a group has to end after this step
 */
function closest(visits, turnAfter) {
  /** @type {{ gap: number, pair: Arrival[], s: number, early: boolean, score: number } | null} */
  let best = null;
  /** @type {Arrival[]} */
  const got = [];
  const go = (/** @type {number} */ side) => {
    if (side === visits.length) {
      let min = Infinity;
      let max = -Infinity;
      for (const a of got) {
        min = Math.min(min, a.s);
        max = Math.max(max, a.s);
      }
      const early = max <= turnAfter;
      const score = max - min + (early ? 100 : 0);
      if (!best || score < best.score) best = { gap: max - min, pair: got.slice(), s: max, early, score };
      return;
    }
    for (const arrival of visits[side]) {
      if (got.some((other) => other.fly === arrival.fly)) continue;
      got.push(arrival);
      go(side + 1);
      got.pop();
    }
  };
  go(0);
  return /** @type {{ gap: number, pair: Arrival[], s: number, early: boolean } | null} */ (best);
}

/**
 * One glow for every time a light is there in a colour the lantern wants, with the half it fills.
 * A colour that is wanted twice asks for two lights: the first one that comes fills the first of
 * those halves, another one the next, so that one light never sounds like both.
 * @param {Arrival[][]} visits @param {Level['lamps'][number]['needs']} needs
 */
function glows(visits, needs) {
  return visits.flatMap((list, side) => {
    const halves = needs.flatMap((color, i) => (color === needs[side] ? [i] : []));
    const lights = [...new Set([...list].sort((a, b) => a.s - b.s).map((arrival) => arrival.fly))];
    return list
      .filter(({ fly }) => halves[Math.min(lights.indexOf(fly), halves.length - 1)] === side)
      .map(({ s }) => ({ s, side }));
  });
}

/** A glow that nobody answered: one event when it ends, unless the lantern burns by then. */
function fading(/** @type {{ s: number, side: number }[]} */ shone, /** @type {number} */ warm, /** @type {number} */ litAt, /** @type {number} */ lamp) {
  const all = [...shone].sort((a, b) => a.s - b.s);
  /** @type {FlightEvent[]} */
  const out = [];
  all.forEach(({ s, side }, i) => {
    const end = s + warm;
    if (end < litAt && !(all[i + 1]?.s <= end)) out.push({ s: end, type: 'out', lamp, side });
  });
  return out;
}

/**
 * @param {Level} level @param {Track[]} tracks @param {number} reach @param {number} warm
 * @returns {{ lamps: LampResult[], events: FlightEvent[] }} `events` holds `glow`, `lit` and `out`
 */
export function judgeLamps(level, tracks, reach, warm) {
  /** @type {LampResult[]} */
  const lamps = [];
  /** @type {FlightEvent[]} */
  const events = [];
  // numbered lanterns are judged in their turn
  const order = level.lamps.map((_, k) => k).sort((a, b) => (level.lamps[a].n ?? 0) - (level.lamps[b].n ?? 0));
  let previous = -1; // when the numbered lantern before this one lit
  let chain = true; // and whether it did
  for (const k of order) {
    const lamp = level.lamps[k];
    const found = tracks.map((track) => (track.path.length > 1 && track.from < Infinity
      ? passes(track.path, track.len, lamp.at, reach)
      : []));
    const visits = lamp.needs.map((color) => {
      /** @type {Arrival[]} */
      const list = [];
      found.forEach((moments, fly) => {
        const track = tracks[fly];
        for (const s of moments) if (colourAt(track.hues, s) === color) list.push({ fly, s: s + track.from });
      });
      return list;
    });
    const shone = glows(visits, lamp.needs);
    for (const { s, side } of shone) events.push({ s, type: 'glow', lamp: k, side });
    const inTurn = (lamp.n ?? 0) > 1;
    const best = closest(visits, inTurn ? previous : -Infinity);
    const lit = !!best && best.gap <= warm && !best.early && (!inTurn || chain);
    if (lamp.n) {
      chain = lit;
      if (lit && best) previous = best.s;
    }
    if (lit && best) events.push({ s: best.s + 0.01, type: 'lit', lamp: k });
    events.push(...fading(shone, warm, lit && best ? best.s : Infinity, k));
    lamps[k] = { visits, best: best && { gap: best.gap, pair: best.pair, s: best.s }, lit };
  }
  return { lamps, events };
}
