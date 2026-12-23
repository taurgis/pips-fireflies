/**
 * @file What the canvas of the start screen and the jars shows: Pip on a mound
 * with fireflies around him, or the jars, each in the place the page gives it.
 * Only Three.js objects, so tests can count them; StageView.js draws them.
 *
 * One world unit is one CSS pixel. Everything is made ahead in small steps, one
 * with each update, and nothing moves until it is all there: a step that takes
 * long on an old tablet then does not show as a stutter. The fireflies fly in,
 * and the jars pop up, after the last one.
 */

import { CircleGeometry, Mesh, MeshBasicMaterial, OrthographicCamera, Scene } from 'three';
import { addLights } from '../engine/lights.js';
import { installToonShading } from '../engine/materials.js';
import { createFireflies, FLY_HEIGHT } from '../figures/firefly.js';
import { lightHex } from '../figures/shared.js';
import { jarColour } from '../../shared/jar-colours.js';
import { atlasSteps } from '../lines/atlas.js';
import { createGlow } from '../lines/index.js';
import { createPipAhead } from '../pip/ahead.js';
import { createJars } from './jars.js';
import { BESIDE, FLIGHTS, jarLayout, orbit, pipLayout, TILT } from './layout.js';

installToonShading();

/** One leap: he is down again before it is over. */
const JUMP_S = 1;
const DANCE_S = 1.4;
const ARRIVE_S = 1.3;
/** Steps with nothing to do, so that the screen is up before the first figure is made. */
const WAIT = 2;
/** A firefly's size beside Pip, in his units, and in a jar, in the jar's. */
const FLY = 0.46;
const INSIDE = 0.72;
/** Far to the left of every screen: drawn, so that its shader is made, and not seen. */
const AWAY = -1e5;
const MOUNDS = Object.freeze({
  garden: '#2f7a55', pond: '#2b7d85', forest: '#6b4a8c', beach: '#d8b67c',
  snow: '#dfeaf7', roofs: '#a35240', cave: '#3a4a82', clouds: '#f1b3c2',
});

const clamp = (x) => Math.min(1, Math.max(0, x));
const easeOut = (x) => 1 - (1 - clamp(x)) ** 3;
/** Past its size and back, for something that pops up. */
const pop = (x) => {
  const k = clamp(x) - 1;
  return 1 + 2.7 * k * k * k + 1.7 * k * k;
};

export function createStageScene() {
  const scene = new Scene();
  const camera = new OrthographicCamera(-1, 1, 1, -1, 1, 8000);
  camera.position.set(0, Math.sin(TILT) * 4000, Math.cos(TILT) * 4000);
  camera.lookAt(0, 0, 0);
  addLights(scene);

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
  /** key of a jar -> seconds it still dances */
  const dancing = new Map();
  /** @type {(() => void)[]} what is still to be made */
  let queue = [];
  /** The parts, each made once. */
  const made = {};

  /** The world point that shows at x, y of the canvas, at this depth. */
  const place = (x, y, z = 0) => [x - width / 2, (height / 2 - y + z * Math.sin(TILT)) / Math.cos(TILT), z];

  function fly(set, i, { x, y, z, size, color, turn }) {
    set.set(i, { x, z, turn, color, size, height: y - FLY_HEIGHT });
  }

  /** Pip, his fireflies and the jars beside him, as they stand now. */
  function writePip() {
    if (!made.pip?.pip) return;
    const { unit, x, feet } = pipLayout(width, height);
    const [px, py] = place(x, feet);
    const { pip, mound } = made.pip;
    pip.group.position.set(px, py, 0);
    pip.group.scale.setScalar(unit);
    pip.group.rotation.y = 0.2;
    mound.position.set(px, py - unit * 0.03, 0);
    mound.scale.set(unit * 1.5, 1, unit * 1.05);
    mound.material.color.set(MOUNDS[ground] ?? MOUNDS.garden);
    /** @type {any} */ (mound.children[0]).material.color.copy(mound.material.color).multiplyScalar(0.62);
    const { jars, flies, glow } = made.pip;
    // While the rest is being made the figures stay away: writing them would draw them all at once.
    if (queue.length || !jars || !flies || !glow) return;
    const k = easeOut(arrived);
    flies.show(FLIGHTS.length + beside.length);
    glow.begin();
    FLIGHTS.forEach((flight, i) => {
      const at = orbit(i, time);
      // They come in from above, from their own side.
      const far = 1 - k;
      const px2 = px + unit * (at.x + Math.sign(at.x || 1) * 2.4 * far);
      const py2 = py + unit * (at.y + 1.8 * far);
      const item = { x: px2, y: py2, z: unit * at.z, size: unit * FLY, color: flight.color, turn: at.turn };
      fly(flies, i, item);
      glow.halo({ x: px2, y: py2, z: item.z - unit * 0.2, radius: unit * 0.42, color: lightHex(flight.color), alpha: 0.55 * k });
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
    glow.end();
    flies.update(time, { calm });
  }

  function writeJars() {
    const { jars, flies, glow } = made.jars ?? {};
    if (queue.length || !jars || !flies || !glow) return;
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
    dirty = true;
  };

  /** Only the parts of the screen that is up are seen. */
  function reveal() {
    for (const [name, parts] of Object.entries(made)) {
      for (const node of parts.nodes) node.visible = name === mode;
    }
  }

  /**
   * Draw the meshes of a set for the first time one by one, far off the screen:
   * each step then makes one shader and no more. They are hidden at once, before
   * the set is ever drawn.
   * @param {import('three').Object3D} group
   */
  const compileOneByOne = (group) => {
    const meshes = [...group.children];
    for (const mesh of meshes) mesh.visible = false;
    queue.unshift(...meshes.map((mesh) => () => { mesh.visible = /** @type {any} */ (mesh).count !== 0; }));
  };

  /** The soft picture of the light, one drawing a step, and then the light itself. */
  function glowStep(parts, add) {
    const cells = atlasSteps();
    const next = () => {
      const { value, done } = cells.next();
      if (!done) {
        /** @type {() => void} */ (value)();
        queue.unshift(next);
        return;
      }
      parts.glow = createGlow();
      parts.glow.begin();
      parts.glow.halo({ x: AWAY, y: 0, z: 0, radius: 1, color: '#ffffff' });
      parts.glow.end();
      add(parts.glow.group);
    };
    return next;
  }

  /** The steps that make the fireflies, jars and glow of one screen. */
  function figureSteps(name, count) {
    const parts = made[name];
    const add = (group) => {
      parts.nodes.push(group);
      scene.add(group);
      group.visible = name === mode;
    };
    return [
      () => {
        parts.flies = createFireflies(count, { preset: 'high' });
        parts.flies.prepare();
        for (let i = 0; i < count; i++) parts.flies.set(i, { x: AWAY, z: 0, size: 1 });
        add(parts.flies.mesh);
        compileOneByOne(parts.flies.mesh);
      },
      () => {
        parts.jars = createJars(count);
        for (let i = 0; i < count; i++) parts.jars.set(i, { x: AWAY, y: 0, scale: 1 });
        parts.jars.show(count);
        add(parts.jars.group);
        compileOneByOne(parts.jars.group);
      },
      glowStep(parts, add),
    ];
  }

  function preparePip() {
    if (made.pip) return;
    made.pip = { nodes: [] };
    const fox = createPipAhead({ preset: 'high' });
    queue = [
      ...Array.from({ length: WAIT }, () => () => {}),
      ...fox.steps,
      () => {
        const pip = fox.make();
        pip.setCalm(calm);
        const disc = new CircleGeometry(1, 48).rotateX(-Math.PI / 2);
        const mound = new Mesh(disc, new MeshBasicMaterial({ toneMapped: false }));
        // A darker edge under it, a little lower: closer and the two would flicker.
        const edge = new Mesh(disc, new MeshBasicMaterial({ toneMapped: false }));
        edge.scale.set(1.08, 1, 1.12);
        edge.position.y = -0.6;
        mound.add(edge);
        Object.assign(made.pip, { pip, mound });
        made.pip.nodes.push(pip.group, mound);
        scene.add(mound, pip.group);
        reveal();
      },
      ...figureSteps('pip', FLIGHTS.length + BESIDE.length),
    ];
  }

  function prepareJars() {
    if (made.jars) return;
    made.jars = { nodes: [] };
    queue = [...Array.from({ length: WAIT }, () => () => {}), ...figureSteps('jars', 8)];
  }

  /** A screen comes up: what is missing is made, and its figures come in anew. */
  function enter(next, prepare) {
    mode = next;
    dancing.clear();
    jumping = 0;
    made.pip?.pip?.setPose('idle');
    // What was still being made for the other screen is made first.
    const rest = queue;
    queue = [];
    prepare();
    queue = [...rest, ...queue];
    arrived = calm ? 1 : 0;
    reveal();
    write();
  }

  return {
    scene,
    camera,
    /** Something comes in, jumps or dances, or is still being made. */
    get lively() {
      const leaping = mode === 'pip' && !calm && Boolean(made.pip?.pip?.busy);
      return queue.length > 0 || arrived < 1 || jumping > 0 || dancing.size > 0 || leaping;
    },
    /** Everything of the screen that is up has come in. */
    get settled() { return queue.length === 0 && arrived >= 1; },
    resize(nextWidth, nextHeight) {
      width = Math.max(1, nextWidth);
      height = Math.max(1, nextHeight);
      Object.assign(camera, { left: -width / 2, right: width / 2, top: height / 2, bottom: -height / 2 });
      camera.updateProjectionMatrix();
      if (mode === 'jars') shelf = places().slice(0, 8);
      write();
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
      if (dt > 0 && queue.length) {
        queue.shift()();
        write();
      } else if (dt > 0) {
        if (arrived < 1) {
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
          if (jumping <= 0) made.pip?.pip?.setPose('idle');
        }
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
      for (const { pip, mound, flies, jars, glow } of Object.values(made)) {
        pip?.dispose();
        pip?.group.removeFromParent();
        mound?.geometry.dispose();
        mound?.material.dispose();
        /** @type {any} */ (mound?.children[0])?.material.dispose();
        mound?.removeFromParent();
        flies?.dispose();
        flies?.mesh.removeFromParent();
        jars?.dispose();
        glow?.dispose();
        glow?.group.removeFromParent();
      }
      for (const name of Object.keys(made)) delete made[name];
      queue = [];
    },
  };
}
