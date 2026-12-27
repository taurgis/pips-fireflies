/**
 * @file The flight on the board: it moves the step on, tells the sound what
 * happens on the way, lets figures jump, and resolves when it is over. A finger
 * that comes while it flies makes the rest go by three times as fast (GF2 of
 * pips-engine's docs/game-feel.md).
 */

import { createPlayback } from './playback.js';

/** How many times as fast a hurried flight goes, and the seconds it takes to get there. */
export const FAST = 3;
export const RAMP = 0.45;

/** @typedef {import('../../contracts.js').Level} Level */
/** @typedef {import('../../contracts.js').Flight} Flight */
/** @typedef {import('../../contracts.js').Cue} Cue */
/** @typedef {(cue: Cue, detail?: object) => void} OnCue */

/**
 * @param {Object} parts
 * @param {ReturnType<typeof import('./picture.js').createPicture>} parts.picture
 * @param {ReturnType<typeof import('./effects.js').createPops>} parts.pops
 * @param {ReturnType<typeof import('./host.js').createHost>} parts.host
 * @param {() => import('./moment.js').Moment} parts.moment
 * @param {(error: unknown) => void} parts.report
 * @param {(lamp: number) => void} [parts.lit] a lantern has just lit
 */
export function createFlyer({ picture, pops, host, moment, report, lit = () => {} }) {
  /** @type {{ level: Level, player: ReturnType<typeof createPlayback>, lit: number,
   *           resolve: () => void, onCue?: OnCue } | null} */
  let flying = null;
  /** @type {number|null} seconds since a finger asked this flight to hurry */
  let hurried = null;

  /** A sound that throws never stops the flight. */
  function tell(/** @type {Cue} */ cue, detail) {
    try {
      flying.onCue?.(cue, detail);
    } catch (error) {
      report(error);
    }
  }

  function pass(/** @type {Flight['events'][number]} */ event) {
    const { level } = flying;
    const { time } = moment();
    const detail = { lamp: event.lamp, side: event.side, color: event.color };
    if (event.type === 'lit') {
      flying.lit += 1;
      Object.assign(detail, { nth: flying.lit, of: level.lamps.length });
      pops.start(`lamp${event.lamp}`, time);
      host.perk();
      lit(event.lamp);
    }
    for (const idea of picture.inUse(level)) {
      const key = idea.pops && picture.guard(idea.name, () => idea.pops(event, moment()));
      if (key) pops.start(key, time);
    }
    tell(event.type, detail);
  }

  function land() {
    const done = flying;
    flying = null;
    done?.resolve();
  }

  return {
    get on() { return Boolean(flying); },
    /** The step at which the flight is over. */
    get end() { return flying?.player.end ?? 0; },
    /** @param {Level} level @param {Flight} flight @param {OnCue} [onCue] @returns {Promise<void>} */
    start(level, flight, onCue) {
      const stops = picture.inUse(level)
        .map((idea) => picture.guard(idea.name, () => idea.stopsAt?.(flight)) ?? Infinity);
      return new Promise((resolve) => {
        hurried = null;
        flying = { level, player: createPlayback(flight, Math.min(Infinity, ...stops)), lit: 0, onCue, resolve };
        tell('leave');
      });
    },
    /** The rest of this flight goes by quicker: climbing to it, or in calm motion at once. */
    hurry(/** @type {boolean} */ calm) {
      if (flying) hurried ??= calm ? RAMP : 0;
    },
    /** @param {number} dt seconds @returns {{ s: number, done: boolean }} */
    advance(dt) {
      const { player } = flying;
      if (hurried !== null) hurried += dt;
      const pace = hurried === null ? 1 : 1 + (FAST - 1) * Math.min(1, hurried / RAMP);
      const { events, done } = player.advance(dt * pace);
      for (const event of events) pass(event);
      return { s: player.s, done };
    },
    /** It is over, whether it played to its end or not. */
    land,
  };
}
