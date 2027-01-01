/**
 * @file What the canvas of the start screen and the jars shows: Pip with fireflies
 * around him, or the jars, each in the place the page gives it. On the start screen
 * Pip has a room of the canvas and the place itself is around him (garden.js); on
 * the jar page he sits on a mound. Only Three.js objects, so tests can count them;
 * StageView.js draws them.
 *
 * One world unit is one CSS pixel. Everything is made ahead in small steps, one
 * with each update, and nothing moves until it is all there: a step that takes
 * long on an old tablet then does not show as a stutter. Land and ground come first,
 * then Pip, then what stands around him; the fireflies fly in, and the jars pop up.
 */

import { OrthographicCamera, Scene } from 'three';
import { addLights } from '../engine/lights.js';
import { installFreshLook, installToonShading } from '../engine/materials.js';
import { FLY_HEIGHT } from '../figures/firefly.js';
import { lightHex } from '../figures/shared.js';
import { jarColour } from '../../shared/jar-colours.js';
import { createPipAhead } from '../pip/ahead.js';
import { clamp, easeOut, pop } from './ease.js';
import { createGarden, SCALE } from './garden.js';
import { BESIDE, FLIGHTS, jarLayout, orbit, pipLayout, standAside, TILT } from './layout.js';
import { createMound, disposeMound, figureSteps, MOUNDS } from './make.js';
import { createNight, poolAlpha } from './night.js';

installToonShading();
installFreshLook();

/** Both leaps and the bow after each: so long the fireflies stay out of his way. */
const [JUMP_S, DANCE_S, ARRIVE_S] = [3.4, 1.4, 1.3];
/** Steps with nothing to do, so that the screen is up before the first figure is made. */
const WAIT = 2;
/** A firefly's size beside Pip, in his units, and in a jar, in the jar's. */
const FLY = 0.46;
const INSIDE = 0.72;

export function createStageScene(old = false) {
  const scene = new Scene();
  const camera = new OrthographicCamera(-1, 1, 1, -1, 1, 8000);
  camera.position.set(0, Math.sin(TILT) * 4000, Math.cos(TILT) * 4000);
  camera.lookAt(0, 0, 0);
  addLights(scene);

  const garden = createGarden();
  const night = createNight();
  scene.add(...night.nodes);
  let stoodAt = null;
  /** Pip's part of a canvas that is the whole start screen, or null. */
  let room = null;
  /** Where the name stands on that canvas, or null. */
  let title = null;
  let preset = /** @type {import('../../contracts.js').QualityPreset} */ ('balanced');
  let width = 300;
  let height = 300;
  /** @type {'pip'|'jars'|null} */
  let mode = null;
  let places = () => [];
  /** @type {import('../../contracts.js').PlaceName} */
  let ground = 'garden';
  /** @type {string[]} the jars beside Pip */
  let beside = [];
  /** @type {{ key: string, x: number, y: number, width: number, height: number }[]} */
  let shelf = [];
  let calm = false;
  let dirty = true;
  let time = 0;
  /** 0 to 1: how far the figures have come in. */
  let arrived = 0;
  let jumping = 0;
  let way = 0;
  /** key of a jar -> seconds it still dances */
  const dancing = new Map();
  /** Still to be made of each screen; only the one that is up is worked on. @type {Record<'pip'|'jars', (() => void)[]>} */
  const todo = { pip: [], jars: [] };
  /** The parts, each made once. */
  const made = {};

  /** The world point that shows at x, y of the canvas, at this depth. */
  const place = (x, y, z = 0) => [x - width / 2, (height / 2 - y + z * Math.sin(TILT)) / Math.cos(TILT), z];
  function fly(set, i, { x, y, z, size, color, turn }) {
    set.set(i, { x, z, turn, color, size, height: y - FLY_HEIGHT });
  }

  /** Where Pip is on the canvas: in his room, or in all of it. */
  function fitPip() {
    const own = room ?? { x: 0, y: 0, width, height };
    const { unit, x, feet } = pipLayout(own.width, own.height);
    return { unit, x: x + own.x, feet: feet + own.y };
  }

  /** The place around Pip for the canvas as it is now. */
  function plant() {
    if (mode !== 'pip' || !room) return;
    const { unit, x, feet } = fitPip();
    // In the units of the place, from Pip.
    const k = unit * SCALE;
    // Where the name and the buttons stand beside Pip, the place stays low.
    const aside = width - room.width > width * 0.3;
    garden.set(ground, preset, {
      left: -x / k,
      right: (width - x) / k,
      front: (height - feet) / k / Math.sin(TILT) + 0.5,
      tilt: TILT,
      quiet: { side: aside ? Math.sign(width / 2 - room.x - room.width / 2) : 0, from: room.width / 2 / k },
    });
  }

  /** Pip, his fireflies and the jars beside him, as they stand now. */
  function writePip() {
    const { unit, x, feet } = fitPip();
    const [px, py] = place(x, feet);
    garden.moveTo(px, py, unit);
    stoodAt = room && garden.version ? { x: px, y: py, unit } : null;
    night.place(stoodAt, { time, calm, frugal: old || preset === 'saver', name: title, width, height });
    if (!made.pip?.pip) return;
    const { pip, mound } = made.pip;
    pip.group.position.set(px, py, 0);
    pip.group.scale.setScalar(unit);
    pip.group.rotation.y = 0.2;
    mound.visible = mode === 'pip' && !room;
    mound.position.set(px, py - unit * 0.03, 0);
    mound.scale.set(unit * 1.5, 1, unit * 1.05);
    mound.material.color.set(MOUNDS[ground] ?? MOUNDS.garden);
    /** @type {any} */ (mound.children[0]).material.color.copy(mound.material.color).multiplyScalar(0.62);
    const { jars, flies, glow } = made.pip;
    // While the rest is being made the figures stay away: writing them would draw them all at once.
    if (todo.pip.length || !jars || !flies || !glow) return;
    const k = easeOut(arrived);
    // Not before they fly in: on the whole screen there is no edge to wait behind.
    flies.show(arrived > 0 ? FLIGHTS.length + beside.length : 0);
    glow.begin();
    FLIGHTS.forEach((flight, i) => {
      const at = orbit(i, time, way);
      // They come in from above, from their own side.
      const far = 1 - k;
      const px2 = px + unit * (at.x + Math.sign(at.x || 1) * 2.4 * far);
      const py2 = py + unit * (at.y + 1.8 * far);
      const item = { x: px2, y: py2, z: unit * at.z, size: unit * FLY * clamp(arrived * 4), color: flight.color, turn: at.turn };
      fly(flies, i, item);
      glow.halo({ x: px2, y: py2, z: item.z - unit * 0.2, radius: unit * 0.42, color: lightHex(flight.color), alpha: 0.55 * k });
      if (room && !old && preset !== 'saver') glow.pool({ x: px2, y: py + 1, z: item.z, radius: unit * 1.05, color: lightHex(flight.color), alpha: poolAlpha(ground) * k });
    });
    jars.show(beside.length);
    beside.forEach((key, i) => {
      const spot = BESIDE[i];
      const size = unit * 0.5 * pop(arrived * 1.6 - 0.3 - i * 0.15);
      const jx = px + unit * spot.x;
      const jz = unit * spot.z;
      jars.set(i, { x: jx, y: py, z: jz, scale: size, color: jarColour(key) });
      const bounce = dancing.has(key) && !calm ? Math.abs(Math.sin(dancing.get(key) * 9)) * 0.1 : 0;
      fly(flies, FLIGHTS.length + i, {
        x: jx, y: py + size * (0.55 + bounce), z: jz, size: size * INSIDE, color: jarColour(key), turn: spot.x < 0 ? 0.6 : -0.6,
      });
      glow.halo({ x: jx, y: py + size * 0.6, z: jz, radius: size * (dancing.has(key) ? 1.1 : 0.75), color: jarColour(key), alpha: 0.75 * clamp(size / unit * 2) });
    });
    if (room) {
      garden.lights((gx, gy, gz, color, alpha) => {
        glow.halo({ x: px + unit * gx, y: py + unit * gy, z: unit * gz, radius: unit * 0.09, color, alpha: alpha * k });
      }, calm);
    }
    glow.end();
    flies.update(time, { calm });
  }

  function writeJars() {
    const { jars, flies, glow } = made.jars ?? {};
    if (todo.jars.length || !jars || !flies || !glow) return;
    jars.show(shelf.length);
    flies.show(shelf.length);
    glow.begin();
    shelf.forEach((box, i) => {
      const fit = jarLayout(box);
      const colour = jarColour(box.key);
      const [x, foot] = place(fit.x, fit.foot);
      const size = fit.unit * pop(arrived * 1.8 - i * 0.1);
      const left = dancing.get(box.key) ?? 0;
      const moving = left && !calm;
      const hop = moving ? Math.abs(Math.sin(left * 8)) * size * 0.08 : 0;
      jars.set(i, { x, y: foot + hop, scale: size, color: colour });
      const round = moving ? left * 7 : 0;
      fly(flies, i, {
        x: x + Math.sin(round) * size * 0.13,
        y: foot + hop + size * (0.56 + (calm ? 0 : Math.sin(time * 2 + i * 1.3) * 0.04)),
        z: size * 0.1,
        size: size * INSIDE,
        color: colour,
        turn: (i % 2 ? -0.7 : 0.7) + round,
      });
      glow.halo({ x, y: foot + hop + size * 0.6, z: 0, radius: size * (left ? 0.95 : 0.66), color: colour, alpha: left ? 0.95 : 0.6 });
    });
    glow.end();
    flies.update(time, { calm });
  }

  const write = () => {
    if (mode === 'pip') writePip();
    else if (mode === 'jars') writeJars();
    if (mode !== 'pip') night.place(stoodAt = null);
    dirty = true;
  };

  /** Only the parts of the screen that is up are seen; on the start screen nobody before the land. */
  function reveal() {
    const early = mode === 'pip' && room && !garden.version;
    for (const [name, parts] of Object.entries(made)) {
      for (const node of parts.nodes) node.visible = name === mode && !early;
    }
    if (made.pip?.mound && room) made.pip.mound.visible = false;
  }

  /** The steps that make the fireflies, jars and glow of one screen. */
  function figures(name, count) {
    const add = (node) => {
      made[name].nodes.push(node);
      scene.add(node);
      reveal();
    };
    return figureSteps(made[name], count, add, (...steps) => todo[name].unshift(...steps));
  }

  function preparePip() {
    if (made.pip) return;
    made.pip = { nodes: [] };
    // Finer only where the device can spare it: the start screen has a budget of triangles.
    const fox = createPipAhead({ preset: preset === 'high' ? 'high' : 'balanced' });
    todo.pip = [
      ...Array.from({ length: WAIT }, () => () => {}),
      ...fox.steps,
      () => {
        const pip = fox.make();
        pip.setCalm(calm);
        const mound = createMound();
        Object.assign(made.pip, { pip, mound });
        made.pip.nodes.push(pip.group, mound);
        scene.add(mound, pip.group);
        reveal();
      },
      ...figures('pip', FLIGHTS.length + BESIDE.length),
    ];
  }

  function prepareJars() {
    if (made.jars) return;
    made.jars = { nodes: [] };
    todo.jars = [...Array.from({ length: WAIT }, () => () => {}), ...figures('jars', 8)];
  }

  /** A screen comes up: what is missing is made, and its figures come in anew. */
  function enter(next, prepare) {
    mode = next;
    dancing.clear();
    jumping = 0;
    made.pip?.pip?.setPose('idle');
    prepare();
    arrived = calm ? 1 : 0;
    reveal();
    plant();
    write();
  }

  const growing = () => mode === 'pip' && garden.busy;
  const waiting = () => (mode && todo[mode].length > 0) || growing();

  /** One step of what is still to be made: land and ground, Pip, the things, the rest. */
  function make() {
    const beforePip = mode === 'pip' && !made.pip?.pip;
    if (mode === 'pip' && garden.first) garden.step();
    else if (growing() && !beforePip) garden.step();
    else if (mode) todo[mode].shift()?.();
    reveal();
    write();
  }

  return {
    scene,
    camera,
    /** What stands still behind Pip on the start screen, for print.js; null elsewhere. */
    get still() {
      if (mode !== 'pip' || !room || !garden.version) return null;
      const name = title && { x: title.x / width, y: title.y / height, width: title.width / width, height: title.height / height };
      return { scene: garden.still, far: garden.far, key: garden.version, fade: garden.fade, name };
    },
    /** Pip's feet and how large his units are, on the start screen with its place round him; null elsewhere. */
    get foot() { return stoodAt; },
    /** Something comes in, jumps or dances, or is still being made. */
    get lively() {
      const leaping = mode === 'pip' && !calm && Boolean(made.pip?.pip?.busy);
      return waiting() || garden.fading || arrived < 1 || jumping > 0 || way > 0 || dancing.size > 0 || leaping;
    },
    /** Everything of the screen that is up has come in. */
    get settled() { return !waiting() && !garden.fading && arrived >= 1; },
    /**
     * @param {number} nextWidth @param {number} nextHeight of the canvas
     * @param {import('../../contracts.js').CanvasBox|null} [nextRoom] Pip's part of it
     * @param {import('../../contracts.js').CanvasBox|null} [name] where the name stands
     */
    resize(nextWidth, nextHeight, nextRoom = null, name = null) {
      room = nextRoom;
      title = name;
      width = Math.max(1, nextWidth);
      height = Math.max(1, nextHeight);
      Object.assign(camera, { left: -width / 2, right: width / 2, top: height / 2, bottom: -height / 2 });
      camera.updateProjectionMatrix();
      if (mode === 'jars') shelf = places().slice(0, 8);
      reveal();
      plant();
      write();
    },
    /** @param {import('../../contracts.js').QualityPreset} next */
    setQuality(next) {
      preset = next;
    },
    /** The start screen is left: what the place made goes, Pip and the rest stay. */
    leave() {
      garden.free();
    },
    /** @param {import('../../contracts.js').PlaceName} [name] @param {string[]} [jars] */
    showPip(name = 'garden', jars = []) {
      ground = name;
      beside = jars.slice(0, BESIDE.length);
      enter('pip', preparePip);
    },
    /** @param {() => typeof shelf} next */
    showJars(next) {
      places = next;
      shelf = places().slice(0, 8);
      enter('jars', prepareJars);
    },
    /** A jar hops and glows; without a key Pip jumps. In calm motion only a jar's light grows. */
    dance(key) {
      if (key) {
        dancing.set(key, DANCE_S);
      } else if (mode === 'pip' && !calm && made.pip?.pip) {
        jumping = JUMP_S;
        made.pip.pip.setPose('jump');
      }
      write();
    },
    setCalm(next) {
      calm = Boolean(next);
      made.pip?.pip?.setCalm(calm);
      if (calm) {
        arrived = 1;
        jumping = 0;
      }
      write();
    },
    /** @returns {boolean} whether the picture changed */
    update(dt) {
      if (dt > 0 && waiting()) {
        // What has come fades in while the rest is made.
        if (garden.update(dt, calm)) dirty = true;
        make();
      } else if (dt > 0) {
        if (garden.update(dt, calm)) dirty = true;
        if (arrived < 1 && !garden.fading) {
          arrived = Math.min(1, arrived + dt / ARRIVE_S);
          dirty = true;
        }
        for (const [key, left] of dancing) {
          if (left <= dt) dancing.delete(key);
          else dancing.set(key, left - dt);
          dirty = true;
        }
        if (jumping > 0) {
          jumping -= dt;
          if (jumping <= 0) made.pip?.pip?.setPose(null);
        }
        way = standAside(way, jumping > 0, dt);
        if (!calm) {
          time += dt;
          if (mode === 'pip') made.pip?.pip?.update(dt);
          dirty = true;
        }
        if (dirty) write();
      }
      const changed = dirty;
      dirty = false;
      return changed;
    },
    dispose() {
      garden.dispose();
      night.dispose();
      for (const { pip, mound, flies, jars, glow } of Object.values(made)) {
        pip?.dispose();
        pip?.group.removeFromParent();
        if (mound) disposeMound(mound);
        flies?.dispose();
        flies?.mesh.removeFromParent();
        jars?.dispose();
        glow?.dispose();
        glow?.group.removeFromParent();
      }
      for (const name of Object.keys(made)) delete made[name];
      todo.pip = [];
      todo.jars = [];
    },
  };
}
