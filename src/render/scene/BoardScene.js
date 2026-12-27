/**
 * @file The board: the conductor. It holds which step of which Flight is on the
 * screen, moves that step (the finger, the flight, the glide home) and hands the
 * picture to its parts: figures (`moment.js`, `ideas/`), lines (`drawing.js`),
 * camera (`fit.js`), place (`scenery.js`), help, miss and lesson. It decides no rule. Every picture is built once a frame.
 */

import { castSteps, createCast } from '../figures/cast.js';
import { createLines } from '../lines/index.js';
import { anchors } from '../places/anchors.js';
import { createDrawing, LIGHTS } from './drawing.js';
import { ARRIVE, createPops } from './effects.js';
import { createFit } from './fit.js';
import { createFlyer } from './flyer.js';
import { createHelpShow } from './help.js';
import { createHost } from './host.js';
import { IDEAS } from './ideas/index.js';
import { createMissShow } from './miss.js';
import { createPicture } from './picture.js';
import { createScenery } from './scenery.js';
import { createTeach } from './teach.js';
import { createTimeline } from './timeline.js';

/** @typedef {import('../../contracts.js').Board} Board */
/** @typedef {import('../../contracts.js').Level} Level */
/** @typedef {import('../../contracts.js').Flight} Flight */
/** @typedef {import('../figures/cast.js').CastState} CastState */
/** @typedef {import('./moment.js').Moment} Moment */
/** @typedef {import('./drawing.js').Trace} Trace */

/**
 * What `miss.js` and `teach.js` work with. `show` puts the flight at a step at once, `glide` moves
 * there, forwards or back. `dress` adds figures or marks to every picture until it is given null.
 * `trace` shows a line of its own for light `i`, `rest` the white piece a light still had to fly.
 * `token` gives a function that says false once the board has moved on (a skip or a new level).
 * @typedef {{
 *   level: () => Level, flight: () => Flight, readonly step: number, readonly calm: boolean,
 *   show: (s: number) => void, glide: (s: number, seconds: number) => Promise<void>,
 *   wait: (seconds: number) => Promise<void>, tween: (seconds: number, step: (k: number) => void) => Promise<void>,
 *   dress: (name: string, change: ((cast: CastState, moment: Moment) => void) | null) => void,
 *   trace: (i: number, trace: Trace | null) => void, rest: (path: import('../../contracts.js').Path | null) => void,
 *   token: () => () => boolean, stir: (seconds?: number) => void
 * }} BoardContext
 */

/** Seconds the lights take to glide home under a lifted finger. */
const GLIDE = 0.45;
/** Seconds of a good night. */
const NIGHT = 1.6;

const smooth = (k) => k * k * (3 - 2 * k);
const later = (error) => globalThis.setTimeout(() => {
  throw error;
});

/**
 * @param {import('../../contracts.js').Engine} engine
 * @param {{ report?: (error: unknown) => void, ideas?: import('./ideas/index.js').BoardIdea[],
 *           miss?: typeof createMissShow, teach?: typeof createTeach }} [options] a test passes its own
 * @returns {Board & { pictured: () => { cast: CastState|null, traces: readonly (Trace|null)[] } }}
 */
export function createBoard(engine, { report = later, ideas = IDEAS, miss = createMissShow, teach = createTeach } = {}) {
  const { scene } = engine;
  let preset = engine.preset;
  const cast = createCast({ preset });
  const lines = createLines(LIGHTS);
  lines.setPreset(preset);
  const drawing = createDrawing(lines);
  scene.add(cast.group, lines.group);
  const fit = createFit(engine);
  const scenery = createScenery(scene);
  const timeline = createTimeline(report);
  const pops = createPops();
  const help = createHelpShow();
  const host = createHost(scene, preset, timeline);
  const picture = createPicture({ cast, drawing, help, ideas, report });

  /** @type {Level|null} */
  let level = null;
  /** @type {Flight|null} */
  let flight = null;
  /** The step on the screen. */
  let s = 0;
  /** @type {number|null} the light under the finger */
  let finger = null;
  let insets = { top: 0, right: 0, bottom: 0, left: 0 };
  let calm = false;
  let time = 0;
  let stirred = 0;
  let arrived = 1;
  let night = 0;
  let skips = 0;

  const stir = (seconds = 0.3) => {
    stirred = Math.max(stirred, seconds);
  };

  /** @returns {Moment} */
  const moment = () => ({
    level, flight, s, drawing: finger, time, calm, pop: (key) => pops.value(key, time),
  });

  /** The figures and lines of this moment. `dt` 0 turns every light at once. */
  function paint(dt = 0) {
    if (!level) return;
    picture.paint(moment(), { arrived, night, dt });
    // The light in the lines flows, and follows the fireflies only while they really fly.
    lines.update(time, { calm, flight: flyer.on ? flight : null, s });
  }

  /** Stop whatever moves the step by itself. */
  function halt() {
    timeline.stop('glide');
    if (flyer.on) {
      s = 0;
      flyer.land();
    }
  }

  function glide(to, seconds) {
    if (calm || seconds <= 0 || s === to) {
      timeline.stop('glide');
      s = to;
      stir();
      return Promise.resolve();
    }
    const from = s;
    return timeline.run('glide', seconds, (k) => {
      s = from + (to - from) * smooth(k);
    });
  }

  /** @type {BoardContext} */
  const context = {
    level: () => level,
    flight: () => flight,
    get step() { return s; },
    get calm() { return calm; },
    show(next) {
      timeline.stop('glide');
      s = next;
      stir();
    },
    glide,
    wait: (seconds) => timeline.run(Symbol('wait'), seconds),
    tween: (seconds, step) => timeline.run(Symbol('tween'), seconds, step),
    dress(name, change) {
      if (change) picture.dresses.set(name, change);
      else picture.dresses.delete(name);
      picture.mend(name);
      stir();
    },
    trace(i, trace) {
      if (trace) picture.traces.set(i, trace);
      else picture.traces.delete(i);
      stir();
    },
    rest(path) {
      lines.rest(path);
      stir();
    },
    token() {
      const mine = skips;
      return () => mine === skips;
    },
    stir,
  };
  const flyer = createFlyer({ picture, pops, host, moment, report });
  const missShow = miss(context);
  const teaching = teach(context);

  /** Whether a figure moves that the player of the frames cannot know of. */
  const moving = () => flyer.on || timeline.busy || stirred > 0 || pops.busy(time) || host.busy || (!calm && help.moving);

  /** The camera, for this level and these buttons. */
  function frame() {
    if (!level) return;
    fit.frame(anchors(level.w, level.h).bounds, insets);
    stir();
  }

  /** Everything that was going on for the level before. */
  function forget() {
    skips += 1;
    halt();
    timeline.skip();
    help.show(null, time);
    help.hush();
    missShow.clear();
    teaching.clear();
    picture.forget(scene);
    lines.rest(null);
    pops.clear();
    finger = null;
    s = night = 0;
    arrived = 1;
  }

  /** Pip looks where the line is drawn, or where a hand on the board goes. */
  function watch(dt) {
    const seen = picture.pictured().cast;
    host.follow(finger === null ? null : seen?.flies[finger] ?? null, flyer.on ? null : seen?.hand ?? null, dt);
  }

  /** A change of quality shows in the figures at the next level. */
  function follow() {
    if (engine.preset === preset) return;
    preset = engine.preset;
    cast.setPreset(preset);
    lines.setPreset(preset);
    host.rebuild(preset);
  }

  return {
    load(next, nextFlight, place) {
      forget();
      engine.nextLevel();
      follow();
      level = next;
      flight = nextFlight;
      scenery.show(level, place, preset);
      engine.setBackground(place.background);
      cast.setGround(place.glow);
      lines.setGround(place.glow);
      lines.setFenced(level.apart ? level.lamps.map((lamp) => lamp.at) : null);
      picture.build(scene, level, preset);
      host.stand(level.w, level.h);
      frame();
      paint();
      engine.compile?.(); // also what shows later, as the lines do: no program is made in mid-play
      stir();
    },
    lines(nextFlight, live = null, again = []) {
      if (flyer.on) halt();
      timeline.stop('arrive');
      arrived = 1;
      flight = nextFlight;
      picture.fade(again);
      help.settle();
      finger = live ? live.fly : null;
      if (live) {
        timeline.stop('glide');
        // The others stand where they are when the finger's light is at the tip of its line.
        const from = flight.tracks[live.fly].from;
        s = (from < Infinity ? from : 0) + live.s;
      } else if (!timeline.has('glide')) {
        s = 0;
      }
      stir();
    },
    goHome() {
      finger = null;
      glide(0, GLIDE);
      stir(GLIDE);
    },
    fly(nextFlight, onCue) {
      halt();
      timeline.stop('arrive');
      arrived = 1;
      flight = nextFlight;
      help.show(null, time);
      host.hint(null);
      pops.clear();
      finger = null;
      s = 0;
      return flyer.start(level, flight, onCue);
    },
    miss(found) {
      if (!found) {
        missShow.clear();
        stir();
        return Promise.resolve();
      }
      return missShow.show(found);
    },
    help(next) {
      help.show(next, time);
      const named = next?.step === 1 ? (next.bed === undefined ? level.lamps[next.lamp] : level.flies[next.bed]) : null;
      host.hint(named ? { x: named.at[0], z: named.at[1] } : null);
      stir();
    },
    ask(flies) {
      help.ask(flies, time);
      stir(1.6);
    },
    teach(lesson) {
      if (!lesson) {
        teaching.clear();
        stir();
        return Promise.resolve();
      }
      return teaching.show(lesson);
    },
    skip() {
      skips += 1;
      if (flyer.on) halt();
      timeline.skip();
      stir();
    },
    toGround: fit.toGround,
    unitsFor: fit.unitsFor,
    screenOf(what) {
      if (what === 'pip') return fit.screenOf(...host.head());
      const [x, z] = 'at' in what ? what.at : 'fly' in what ? level.flies[what.fly].at : level.lamps[what.lamp].at;
      return fit.screenOf(x, 0, z);
    },
    arrive() {
      if (calm || !level) return Promise.resolve();
      arrived = 0;
      paint();
      return timeline.run('arrive', ARRIVE, (k) => {
        arrived = k;
      });
    },
    goodNight() {
      host.mood('wave');
      stir(1);
      if (calm) {
        night = 1;
        return Promise.resolve();
      }
      return timeline.run('night', NIGHT, (k) => {
        night = k;
      });
    },
    party() {
      host.mood('cheer');
      level?.lamps.forEach((_, k) => pops.start(`lamp${k}`, time + 0.15 + k * 0.12));
    },
    *prepare(next, place) {
      yield* castSteps(() => cast);
      yield* place.steps?.(engine.preset) ?? [];
      yield () => scenery.prepare(next, place, engine.preset);
      // Its bushes and stones too: of a heavy place they alone take longer than a step may.
      yield () => scenery.ahead(next, place, engine.preset);
      yield* host.steps();
      // Builds the shader programs now, not at the first picture of the level, one part at a time.
      for (const part of [...scene.children]) yield () => engine.renderer?.compile?.(part, engine.camera, scene);
      // Shadows, buffers and much of a program are only made at a draw: each mesh once, unseen.
      yield () => fit.frame(anchors(next.w, next.h).bounds, insets);
      for (const mesh of scene.getObjectsByProperty('isMesh', true)) yield () => engine.warm?.(mesh);
    },
    *ahead(place, next) {
      if (!next || !scenery.stands(next, engine.preset)) yield* place.steps?.(engine.preset) ?? [];
      if (next) yield () => scenery.ahead(next, place, engine.preset);
    },
    setCalm(next) {
      calm = next;
      host.setCalm(next);
      stir();
    },
    setQuality(next) {
      engine.setQuality(next);
      follow();
      frame();
    },
    setInsets(next) {
      insets = next;
      frame();
    },
    pipMood(mood) {
      host.mood(mood);
      stir(1);
    },
    update(dt) {
      time += dt;
      stirred = Math.max(0, stirred - dt);
      try {
        let done = false;
        if (flyer.on) ({ s, done } = flyer.advance(dt));
        timeline.update(dt);
        watch(dt);
        host.update(dt);
        paint(dt);
        if (done) flyer.land();
      } catch (error) {
        report(error);
        // The level still ends where the flight ends.
        if (flyer.on) {
          s = flyer.end;
          flyer.land();
        }
      }
    },
    get lively() { return moving(); },
    get calm() { return calm; },
    stir,
    pictured: picture.pictured,
    dispose() {
      forget();
      picture.dispose(scene);
      scenery.dispose();
      scene.remove(cast.group, lines.group);
      cast.dispose();
      lines.dispose();
      host.dispose();
    },
  };
}
