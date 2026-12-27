/**
 * @file A flight as it plays: the step it has reached and the events it passes.
 * Pure: time comes in with `advance`.
 */

/** @typedef {import('../../contracts.js').Flight} Flight */
/** @typedef {Flight['events'][number]} FlightEvent */

/** Flying speed, the same for every light and every level (docs/research/onboarding.md). */
export const STEPS_PER_SECOND = 1.7;
/** Seconds the last picture stands before the flight is over; shorter where the party follows. */
const LINGER = 0.6;
const LINGER_WIN = 0.25;

/**
 * @param {Flight} flight
 * @param {number} stopAt the step at which an idea ends the flight early, or Infinity
 */
export function createPlayback(flight, stopAt) {
  // A lantern's warmth can run out after the last light has landed: its note still has to sound.
  const end = Math.min(stopAt, Math.max(flight.end, ...flight.events.map((event) => event.s)));
  const events = flight.events.filter((event) => event.s <= end);
  let s = 0;
  let next = 0;
  let rested = 0;

  /** @returns {FlightEvent[]} */
  function passed() {
    const out = [];
    while (next < events.length && events[next].s <= s) out.push(events[next++]);
    return out;
  }

  return {
    end,
    get s() { return s; },
    /** @param {number} dt seconds @returns {{ events: FlightEvent[], done: boolean }} */
    advance(dt) {
      if (s < end) s = Math.min(end, s + dt * STEPS_PER_SECOND);
      else rested += dt;
      return { events: passed(), done: s >= end && rested >= (flight.ok ? LINGER_WIN : LINGER) };
    },
  };
}
