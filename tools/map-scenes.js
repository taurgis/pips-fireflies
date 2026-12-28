/**
 * @file What the map shows of each place, and Pip on it, for `npm run map` of
 * pips-engine (its docs/how-to.md, "A game's map walks through its places").
 * The pictures are the game's own drawing: a level of the place as it stands on
 * a tablet, with only the ground and what grows round the clearing left in it.
 */

import { Box3, Plane, Vector3 } from 'three';
import { fly } from '../src/core/flight.js';
import { LEVELS } from '../src/levels/index.js';
import { createEngine } from '../src/render/engine/Engine.js';
import { createPip } from '../src/render/pip/Pip.js';
import { placeFor } from '../src/render/places/index.js';
import { createBoard } from '../src/render/scene/BoardScene.js';

/** A level of each place: its light and its trees stand for the whole stretch. */
const LEVEL_OF = { garden: 15, pond: 35, forest: 65, beach: 85, snow: 115, roofs: 135, cave: 165, clouds: 185 };
/** What stays in a picture of a place (render/places/kit.js). */
const LAND = new Set(['ground', 'standing', 'standing ink']);

/** Eight places: narrower pictures than the others, to stay near 250 KB. */
export const map = { folder: 'src/ui/home/places', places: Object.keys(LEVEL_OF), wide: 896 };

const drawn = (scene, seen) => scene.traverse((node) => {
  if (node.isMesh || node.isPoints || node.isLine || node.isSprite) node.visible = seen(node);
});

/** The board is seen from above; a walk looks across the place, to where its ground ends. */
const LOW = { down: 0.45, across: 15, ahead: -2.5 };
/** Where the ground of a picture ends, and how much nearer at its sides: a low hill against the sky. */
const EDGE = { far: 10.5, falls: 0.12 };
const hill = [-1, 1].map((side) => {
  const out = new Vector3(side * EDGE.falls, 0, 1);
  const long = out.length();
  return new Plane(out.divideScalar(long), EDGE.far / long);
});

function look(camera) {
  const half = Math.atan(Math.tan((camera.fov * Math.PI) / 360) * camera.aspect);
  const away = LOW.across / 2 / Math.tan(half);
  camera.position.set(0, Math.sin(LOW.down) * away, LOW.ahead + Math.cos(LOW.down) * away);
  camera.up.set(0, 1, 0);
  camera.lookAt(0, 0, LOW.ahead);
  camera.far = 200;
  camera.clearViewOffset();
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld(true);
}

/** @param {keyof typeof LEVEL_OF} name @param {HTMLCanvasElement} canvas */
export function place(name, canvas) {
  const engine = createEngine(canvas, { quality: 'high' });
  const board = createBoard(engine);
  const level = LEVELS[LEVEL_OF[name] - 1];
  if (level.place !== name) throw new Error(`level ${level.id} is not in ${name}`);
  const where = placeFor(level.place);
  board.load(level, fly(level, level.flies.map(() => null)), where);
  // Once with everything: the light is set as the board is drawn.
  board.update(0);
  engine.render(true);
  // No board is in the picture, so nothing has to step back for one.
  engine.setPlace?.(null);
  drawn(engine.scene, (node) => LAND.has(node.name));
  const { renderer, scene, camera } = engine;
  look(camera);
  renderer.clippingPlanes = hill;
  const behind = `#${where.background.toString(16).padStart(6, '0')}`;
  return { renderer, scene, camera, sky: behind, behind };
}

/** Pip sitting, as he waits beside the lantern the child is at. @param {HTMLCanvasElement} canvas */
export function pip(canvas) {
  const engine = createEngine(canvas, { quality: 'high' });
  const { renderer, scene, camera } = engine;
  const fox = createPip({ preset: 'high' });
  scene.add(fox.group);
  fox.update(0);
  fox.group.updateMatrixWorld(true);
  const box = new Box3().setFromObject(fox.group);
  const size = box.getSize(new Vector3());
  const middle = box.getCenter(new Vector3());
  // Far enough that all of him is in the picture, seen a little from above.
  const away = (Math.max(size.y, size.x) * 0.75) / Math.tan((camera.fov * Math.PI) / 360);
  camera.position.set(middle.x, middle.y + away * 0.12, middle.z + away);
  camera.lookAt(middle);
  camera.updateProjectionMatrix();
  return { renderer, scene, camera };
}
