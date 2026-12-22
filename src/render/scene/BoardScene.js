/**
 * @file The board: the level as boxes and plain lines, seen from above. A
 * stand-in that keeps to the contract; package B1 makes the board.
 */

import { Raycaster, Vector2, Vector3 } from 'three';
import { position } from '../../core/path.js';
import { LIGHT_COLOURS } from '../../shared/colors.js';
import { createFireflies } from '../figures/firefly.js';
import { createLanterns } from '../figures/lantern.js';
import { createLines } from '../lines/index.js';
import { anchors } from '../places/anchors.js';
import { createPip } from '../pip/Pip.js';

/** @typedef {import('../../contracts.js').Board} Board */
/** @typedef {import('../../contracts.js').Level} Level */
/** @typedef {import('../../contracts.js').Flight} Flight */

/** Seconds a light takes for one step. */
const STEP_SECONDS = 0.25;
const DARK = '#5a5872';
const LIT = '#fff3b8';

/** @param {import('../../contracts.js').Engine} engine @returns {Board} */
export function createBoard(engine) {
  const { scene, camera, canvas } = engine;
  const fireflies = createFireflies(4);
  const lanterns = createLanterns(4);
  const lines = createLines(4);
  const pip = createPip();
  scene.add(fireflies.mesh, lanterns.mesh, lines.group, pip.group);

  /** @type {Level|null} */
  let level = null;
  /** @type {Flight|null} */
  let flight = null;
  let scenery = [];
  let insets = { top: 0, right: 0, bottom: 0, left: 0 };
  let calm = false;
  let flying = null;
  let stirred = 0;

  /** Far enough back to hold the board and Pip between the buttons. */
  function frame() {
    if (!level) return;
    const { bounds } = anchors(level.w, level.h);
    const width = Math.max(1, engine.width - insets.left - insets.right);
    const height = Math.max(1, engine.height - insets.top - insets.bottom);
    const tan = Math.tan((camera.fov * Math.PI) / 360);
    const distance = Math.max(
      ((bounds.maxX - bounds.minX) * engine.height) / (2 * tan * width),
      ((bounds.maxZ - bounds.minZ) * engine.height) / (2 * tan * height),
    );
    const z = (bounds.minZ + bounds.maxZ) / 2;
    camera.position.set(0, distance * 0.85, z + distance * 0.53);
    camera.lookAt(0, 0, z);
    camera.setViewOffset(engine.width, engine.height, (insets.right - insets.left) / 2,
      (insets.bottom - insets.top) / 2, engine.width, engine.height);
    camera.updateMatrixWorld();
  }

  /** Every light where it is after `s` steps along its line; without `s` at home. */
  function place(s = 0) {
    level.flies.forEach((light, i) => {
      const track = flight.tracks[i];
      const [x, z] = s > 0 ? position(track.path, track.len, Math.min(s, track.end)) : light.at;
      fireflies.set(i, { x, z, color: LIGHT_COLOURS[light.color] });
    });
  }

  function lamps(lit) {
    level.lamps.forEach((lamp, i) => lanterns.set(i, { x: lamp.at[0], z: lamp.at[1], color: lit(i) ? LIT : DARK }));
  }

  function lineUp() {
    level.flies.forEach((light, i) => {
      const track = flight.tracks[i];
      lines.set(i, track.path, LIGHT_COLOURS[light.color]);
    });
  }

  const stir = (seconds = 0.3) => {
    stirred = Math.max(stirred, seconds);
  };

  function land() {
    const done = flying;
    flying = null;
    done?.resolve();
  }

  return {
    load(next, nextFlight, where) {
      land();
      level = next;
      flight = nextFlight;
      for (const object of scenery) scene.remove(object);
      scenery = [where.build(engine.preset), where.rocks(level.rocks, engine.preset)];
      scene.add(...scenery);
      engine.setBackground(where.background);
      fireflies.show(level.flies.length);
      lanterns.show(level.lamps.length);
      const spot = anchors(level.w, level.h).pip;
      pip.group.position.set(spot.x, spot.y, spot.z);
      pip.group.rotation.y = spot.turn;
      frame();
      place();
      lamps(() => false);
      lineUp();
      stir();
    },
    lines(nextFlight, live = null) {
      flight = nextFlight;
      lineUp();
      place(live?.s ?? 0);
      lamps((i) => Boolean(live) && flight.lamps[i].lit);
      stir();
    },
    goHome() {
      place();
      lamps(() => false);
      stir();
    },
    fly(nextFlight, onCue) {
      land();
      flight = nextFlight;
      lineUp();
      onCue?.('leave');
      return new Promise((resolve) => {
        flying = { s: 0, next: 0, lit: new Set(), onCue, resolve };
      });
    },
    // Nothing to show yet: resolved at once, so the words follow.
    miss: () => Promise.resolve(),
    help(help) {
      if (help?.step === 2) lines.set(help.fly, help.path, LIGHT_COLOURS[level.flies[help.fly].color]);
      if (help?.step === 3) help.paths.forEach((path, i) => lines.set(i, path, LIGHT_COLOURS[level.flies[i].color]));
      if (!help && level) lineUp();
      stir();
    },
    teach: () => Promise.resolve(),
    skip: land,
    toGround(x, y) {
      const box = canvas.getBoundingClientRect();
      const ray = new Raycaster();
      ray.setFromCamera(new Vector2(((x - box.left) / box.width) * 2 - 1, 1 - ((y - box.top) / box.height) * 2), camera);
      const k = -ray.ray.origin.y / ray.ray.direction.y;
      return [ray.ray.origin.x + ray.ray.direction.x * k, ray.ray.origin.z + ray.ray.direction.z * k];
    },
    unitsFor(pixels) {
      const distance = camera.position.length();
      return (pixels * 2 * distance * Math.tan((camera.fov * Math.PI) / 360)) / Math.max(1, engine.height);
    },
    screenOf(what) {
      let point;
      if (what === 'pip') point = pip.group.position.clone().setY(0.8);
      else {
        const [x, z] = 'fly' in what ? level.flies[what.fly].at : level.lamps[what.lamp].at;
        point = new Vector3(x, 0.2, z);
      }
      point.project(camera);
      const box = canvas.getBoundingClientRect();
      return { x: box.left + ((point.x + 1) / 2) * box.width, y: box.top + ((1 - point.y) / 2) * box.height };
    },
    arrive: () => Promise.resolve(),
    goodNight: () => Promise.resolve(),
    party() {
      pip.setPose('jump');
      stir(1);
    },
    *prepare(next, where) {
      yield () => where.build(engine.preset);
    },
    setCalm(next) {
      calm = next;
      pip.setCalm(next);
      stir();
    },
    setQuality(preset) {
      engine.setQuality(preset);
      frame();
    },
    setInsets(next) {
      insets = next;
      frame();
      stir();
    },
    pipMood(mood) {
      pip.setPose(mood === 'cheer' ? 'jump' : mood === 'talk' ? 'idle' : mood);
      stir(1);
    },
    update(dt) {
      pip.update(dt);
      stirred = Math.max(0, stirred - dt);
      if (!flying) return;
      flying.s += dt / STEP_SECONDS;
      while (flying.next < flight.events.length && flight.events[flying.next].s <= flying.s) {
        const event = flight.events[flying.next++];
        if (event.type === 'lit') flying.lit.add(event.lamp);
        flying.onCue?.(event.type, { lamp: event.lamp, side: event.side, nth: flying.lit.size, of: level.lamps.length });
      }
      place(flying.s);
      lamps((i) => flying.lit.has(i));
      if (flying.s >= flight.end + 0.5) land();
    },
    get lively() { return Boolean(flying) || stirred > 0; },
    get calm() { return calm; },
    stir,
    dispose() {
      land();
      fireflies.dispose();
      lanterns.dispose();
      lines.dispose();
      pip.dispose();
    },
  };
}
