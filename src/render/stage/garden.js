/**
 * @file The place around Pip on the start screen: the painted land behind him
 * (render/land), the ground and things of the place (render/places/around.js),
 * and what lives there: clouds that drift behind the land, or small lights far
 * off between the trees.
 *
 * Everything that stands still is in a scene of its own, `still`, which is drawn
 * once into a picture (print.js). Land and ground come together, first; the
 * things fade in when all of them are there. Everything is made one small step at
 * a time, and freed when the screen is left or the place or the canvas changes.
 */

import { Group, InstancedMesh, Mesh, Object3D, Scene } from 'three';
import { addLights } from '../engine/lights.js';
import { cloudGeometry, landMaterial, landSteps } from '../land/index.js';
import { aroundSteps, freeScenery, placeFor } from '../places/index.js';
import { TILT } from './layout.js';

/** The things of a level stand around a board; around Pip they are this much smaller. */
export const SCALE = 0.62;
/** The land lies this far behind him, in his units, and is painted this much smaller. */
const BACK = 4.6 * SCALE;
const LAND = 0.95;
/** Just under Pip's feet. */
const FLOOR = -0.03;
/** Seconds in which the things come in. */
const FADE_S = 0.8;
/** The clouds that drift, and their colour: dark enough to pass behind the name. */
const DRIFT = Object.freeze({ beach: '#4c5f85', roofs: '#5f4868', clouds: '#8c6288' });
/** [x as a part of the canvas, height, size, units a second] of each. */
const CLOUDS = [[0.08, 2.75, 1, 0.14], [0.38, 3.15, 0.75, 0.1], [0.66, 2.5, 0.85, 0.18], [0.9, 3.0, 1.15, 0.12]];
/** Places with small lights far off, and their colour. */
const SPARKS = Object.freeze({ garden: '#ffe38a', pond: '#d6ff9a', forest: '#9af0dc' });
/** [x as a part of the canvas, height, speed, moment] of each of them. */
const LIGHTS = [
  [0.04, 1.25, 1.1, 0], [0.13, 1.6, 0.8, 2.1], [0.21, 1.05, 1.4, 4], [0.33, 1.45, 0.9, 1.2], [0.47, 1.15, 1.2, 5.3],
  [0.58, 1.55, 0.7, 3.1], [0.71, 1.0, 1.0, 0.7], [0.83, 1.35, 1.3, 2.8], [0.94, 1.1, 0.85, 4.6],
];

/**
 * @typedef {import('../places/around.js').View} View
 * @typedef {{ x: number, y: number, width: number, height: number }} Box parts of the canvas, 0 to 1
 */

export function createGarden() {
  const still = new Scene();
  addLights(still);
  const far = new Scene();
  const stand = new Group();
  const things = new Group();
  things.scale.setScalar(SCALE);
  things.position.y = FLOOR;
  const land = new Mesh(undefined, landMaterial());
  land.name = 'land';
  land.position.set(0, 0, -BACK);
  land.rotation.x = -TILT;
  land.scale.setScalar(LAND);
  stand.add(land, things);
  stand.visible = false;
  still.add(stand);

  const drift = new Group();
  far.add(drift);
  /** @type {InstancedMesh|null} */
  let clouds = null;
  const material = landMaterial();
  const spot = new Object3D();

  /** What is up or being made, as text. */
  let key = '';
  let version = 0;
  let fade = 1;
  let time = 0;
  /** @type {(() => unknown)[]} land and ground, then the things */
  let groundWork = [];
  /** @type {(() => unknown)[]} */
  let thingWork = [];
  /** @type {View|null} */
  let view = null;
  let name = '';

  function drop(node) {
    if (node) freeScenery(node);
  }

  function clear() {
    for (const node of [...things.children]) drop(node);
    if (clouds) {
      clouds.geometry.dispose();
      clouds.dispose();
      clouds.removeFromParent();
      clouds = null;
    }
    land.geometry.dispose();
    stand.visible = false;
  }

  function writeClouds() {
    if (!clouds) return;
    const span = view.right * SCALE - view.left * SCALE + 2;
    CLOUDS.forEach(([at, y, size, speed], i) => {
      const x = view.left * SCALE - 1 + ((at * span + time * speed) % span);
      spot.position.set(x, y, -BACK - 1);
      spot.scale.setScalar(size);
      spot.rotation.x = -TILT;
      spot.updateMatrix();
      clouds.setMatrixAt(i, spot.matrix);
    });
    clouds.instanceMatrix.needsUpdate = true;
  }

  function plant(preset, mine) {
    const step = (run) => () => { if (key === mine) run(); };
    const half = (Math.max(-view.left, view.right) * SCALE) / LAND;
    const painted = landSteps(name, half, { side: view.quiet.side, from: (view.quiet.from * SCALE) / LAND });
    const around = aroundSteps(placeFor(/** @type {any} */ (name)), preset, view);
    groundWork = [
      ...painted.steps.map(step),
      ...around.groundSteps.map(step),
      // All at once: whatever was up before goes as the new land and ground come.
      step(() => {
        clear();
        land.geometry = painted.build();
        const ground = around.ground();
        things.add(ground);
        if (DRIFT[name]) {
          clouds = new InstancedMesh(cloudGeometry(DRIFT[name]), material, CLOUDS.length);
          clouds.name = 'clouds';
          clouds.frustumCulled = false;
          drift.add(clouds);
          writeClouds();
        }
        stand.visible = true;
        version += 1;
        fade = 1;
      }),
    ];
    thingWork = preset === 'saver' ? [] : [
      ...around.thingSteps.map(step),
      step(() => {
        things.add(around.things());
        version += 1;
        fade = 0;
      }),
    ];
  }

  function free() {
    key = '';
    groundWork = [];
    thingWork = [];
    clear();
  }

  return {
    still,
    far,
    /**
     * Plant this place for this canvas; nothing happens when it is there already.
     * @param {string} place @param {import('../../contracts.js').QualityPreset} preset @param {View} wanted
     */
    set(place, preset, wanted) {
      const round = (n) => n.toFixed(1);
      const next = [place, preset, round(wanted.left), round(wanted.right), round(wanted.front), wanted.quiet.side, round(wanted.quiet.from)].join();
      if (next === key) return;
      // Another place: what stands there now goes at once. The same place on a
      // turned screen stays up until it is made anew.
      if (place !== name) free();
      key = next;
      name = place;
      view = wanted;
      plant(preset, next);
    },
    /** Where Pip is, so where the place is: his feet and how large his units are. */
    moveTo(x, y, unit) {
      for (const group of [stand, drift]) {
        group.position.set(x, y, 0);
        group.scale.setScalar(unit);
      }
    },
    /** Land and ground are still to come: they are made before anything else. */
    get first() { return groundWork.length > 0; },
    get busy() { return groundWork.length + thingWork.length > 0; },
    get fading() { return fade < 1; },
    /** Which picture of what stands still this is; 0 while there is none. */
    get version() { return stand.visible ? version : 0; },
    /** How far the newest picture has come in, 0 to 1. */
    get fade() { return fade; },
    step() {
      (groundWork.length ? groundWork : thingWork).shift()?.();
    },
    /** @returns {boolean} whether the picture changed */
    update(dt, calm) {
      const fading = fade < 1;
      if (fading) fade = calm ? 1 : Math.min(1, fade + dt / FADE_S);
      if (!calm) {
        time += dt;
        writeClouds();
      }
      return fading || Boolean(clouds && !calm);
    },
    /**
     * The small lights far off, as glows: x and y in Pip's units from his feet.
     * @param {(x: number, y: number, z: number, color: string, alpha: number) => void} light
     * @param {boolean} calm
     */
    lights(light, calm) {
      const color = SPARKS[name];
      if (!color || !view || !stand.visible) return;
      for (const [at, y, speed, moment] of LIGHTS) {
        const x = (view.left + at * (view.right - view.left)) * SCALE;
        // Not where the name and the buttons stand.
        if (view.quiet.side && x * view.quiet.side > view.quiet.from * SCALE) continue;
        const glow = calm ? 0.45 : 0.12 + 0.8 * Math.max(0, Math.sin(time * speed + moment)) ** 3;
        light(x, y, -BACK * 0.8, color, glow);
      }
    },
    free,
    dispose() {
      free();
      land.material.dispose();
      material.dispose();
    },
  };
}
