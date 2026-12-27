/**
 * @file How every place is built. A place is a recipe: the colours of its
 * ground, what lies on it, what stands around the board and how its obstacles
 * look. The recipe draws each thing once, around its own origin; the kit puts
 * them in their spots, paints the contact shadows, merges everything into the
 * few meshes the budgets allow, and frees it again.
 *
 * A recipe (garden.js shows one):
 *
 *   background  colour beyond the ground
 *   glow        how strongly light shows on this ground: 1 in the dark, under
 *               0.7 on snow and sand (contracts.js, `Place`)
 *   look        how the board stands out from it (pips-engine `look/place.js`):
 *               `floor` 'dark' puts a light edge round the figures, 'light' gives
 *               them a darker line; `mist` is what the surroundings go towards,
 *               darker than the night, paler on a pale place
 *   ground      { around: [a, b], board: [a, b], scale? }: blotches of two
 *               colours outside the board and in the clearing where lights fly
 *   paint?      (x, z, colour, inside) => glow. Its own pattern in the ground,
 *               such as waves or surf. Change `colour`; `inside` is 1 on the board
 *   pools?      [[x, z, radius, colour, strength]]: painted light on the ground
 *   edge?       { gap, make(d, rnd) => shapes }: marks along the board's edge
 *   flat?       (d, rnd) => shapes that lie on the ground (shapes.js)
 *   props       [{ make(d, rnd, variant) => shapes, at: [[x, z, scale?, turn?]],
 *               shade?, variants?, spin?, extra? }]: what stands around the board.
 *               `shade` is the radius of its contact shadow; `extra` things are
 *               left out on Battery saver
 *   round       (d, radius, rnd) => shapes: a bush, stone or snowman
 *   hedge       (d, length, half, rnd) => shapes: along x, centred
 *
 * `d` is the detail of the quality (`DETAIL` of geo.js) with `rich`, false on
 * Battery saver, where a recipe may leave small things out. `home` is what the
 * place needs on the start screen, where around.js lays it out around Pip.
 */

import { Color, Group, Matrix4, Mesh, MeshStandardMaterial } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { DETAIL, merge, ramp } from '../engine/geo.js';
import { actorInk, plainMaterial, sceneInk, tintedMaterial, withMist } from '../engine/materials.js';
import { BOARD } from './anchors.js';
import { contactShadow, flatMesh, GROUND, random } from './shapes.js';

/** How far the ground reaches from the middle, for a wide screen and a tall one. */
const REACH = { x: 24, z: 20 };
/** The part that gets a fine grid, and the size of a cell there and beyond. */
const NEAR = { x: 8, z: 10 };
const CELL = { high: 0.34, balanced: 0.42, saver: 0.75 };
const FAR_CELL = 1.6;
/** Corner of the clearing, and how soft its border is. */
const CORNER = 0.7;
const SOFT = 0.3;

/**
 * The one material of every place: vertex colours, and `tint` (geo.js) read as
 * the light a corner gives of its own.
 */
export const sceneryMaterial = new MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0 });
sceneryMaterial.onBeforeCompile = (shader) => {
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', '#include <common>\nattribute float tint;\nvarying float vGlow;')
    .replace('#include <color_vertex>', '#include <color_vertex>\n\tvGlow = tint;');
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', '#include <common>\nvarying float vGlow;')
    .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n\ttotalEmissiveRadiance += vColor.rgb * vGlow;');
};
sceneryMaterial.customProgramCacheKey = () => 'pip-place';
// It steps back with the surroundings when the engine is told of a place (`look`).
withMist(sceneryMaterial);

const turning = new Matrix4();
const SHARED = new Set([sceneryMaterial, plainMaterial, tintedMaterial, actorInk, sceneInk]);

function hash(i, j) {
  let h = Math.imul(i, 374761393) + Math.imul(j, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** Smooth noise from 0 to 1, one lump per unit. */
function noise(x, z) {
  const i = Math.floor(x);
  const j = Math.floor(z);
  const u = ramp(0, 1, x - i);
  const v = ramp(0, 1, z - j);
  const top = hash(i, j) * (1 - u) + hash(i + 1, j) * u;
  const bottom = hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u;
  return top * (1 - v) + bottom * v;
}

/** 1 on the board, 0 outside, with a soft step at its rounded edge. */
function onBoard(x, z) {
  const qx = Math.abs(x) - BOARD.w / 2 + CORNER;
  const qz = Math.abs(z) - BOARD.h / 2 + CORNER;
  const out = Math.hypot(Math.max(qx, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qz), 0) - CORNER;
  return ramp(SOFT, -SOFT, out);
}

/** Every standing thing with its spot, the same in every quality. */
function spotsOf(props) {
  return props.flatMap((prop, kind) => prop.at.map(([x, z, scale = 1, turn = 0], n) => ({
    prop, x, z, scale, turn: prop.spin ? random(kind * 71 + n * 13 + 1)() * Math.PI * 2 : turn,
    variant: n % (prop.variants ?? 1),
  })));
}

/** How much of the light is left at a point, under and beside standing things. */
export function shadeFrom(spots) {
  const shades = spots.filter((spot) => spot.prop.shade).map((spot) => ({ x: spot.x, z: spot.z, r: spot.prop.shade * spot.scale }));
  return (x, z) => {
    let shade = 1;
    for (const spot of shades) {
      const dx = x - spot.x;
      const dz = z - spot.z;
      if (Math.abs(dx) < spot.r * 1.4 && Math.abs(dz) < spot.r * 1.4) {
        shade = Math.min(shade, 1 - 0.3 * ramp(spot.r * 1.4, spot.r * 0.6, Math.hypot(dx, dz)));
      }
    }
    return shade;
  };
}

/** The colour of the ground at any point, and the glow there. `inside`: how far it is the clearing. */
export function painter(recipe, spots) {
  const { around, board, scale = 2.4 } = recipe.ground;
  const [a0, a1, b0, b1] = [...around, ...board].map((colour) => new Color(colour));
  const inner = new Color();
  const pools = (recipe.pools ?? []).map(([x, z, r, colour, strength]) => ({ x, z, r, strength, colour: new Color(colour) }));
  const shade = shadeFrom(spots);

  return (x, z, out, inside = onBoard(x, z)) => {
    // Turned and in two sizes, so that the squares of the noise do not show.
    const u = (x * 0.83 - z * 0.56) / scale;
    const w = (x * 0.56 + z * 0.83) / scale;
    let blot = ramp(0.44, 0.56, noise(u + 11.3, w + 4.7) * 0.7 + noise(u * 2.3 + 3.1, w * 2.3 + 8.9) * 0.3);
    // Far out the grid is too coarse for blotches: they would turn into streaks.
    blot = 0.5 + (blot - 0.5) * ramp(3, 0, Math.max(Math.abs(x) - NEAR.x, Math.abs(z) - NEAR.z));
    const fine = (noise(x * 1.7, z * 1.7) - 0.5) * 0.08;
    out.copy(a0).lerp(a1, blot);
    inner.copy(b0).lerp(b1, blot);
    out.lerp(inner, inside).multiplyScalar(1 + fine * (1 - inside * 0.5));
    const glow = recipe.paint?.(x, z, out, inside) ?? 0;
    for (const pool of pools) {
      const near = ramp(pool.r, 0, Math.hypot(x - pool.x, z - pool.z));
      if (near > 0) out.lerp(pool.colour, near * pool.strength);
    }
    out.multiplyScalar(shade(x, z));
    return glow;
  };
}

/** Grid lines from -reach to reach: close together near the middle. */
function gridLines(reach, near, cell) {
  const lines = [];
  const add = (from, to, step) => {
    const count = Math.ceil((to - from) / step);
    for (let i = 0; i < count; i++) lines.push(from + ((to - from) * i) / count);
  };
  add(-reach, -near, FAR_CELL);
  add(-near, near, cell);
  add(near, reach, FAR_CELL);
  lines.push(reach);
  return lines;
}

function groundGrid(preset, colourAt) {
  const xs = gridLines(REACH.x, NEAR.x, CELL[preset]);
  const zs = gridLines(REACH.z, NEAR.z, CELL[preset]);
  const points = [];
  const colours = [];
  const glows = [];
  for (const z of zs) {
    for (const x of xs) {
      const colour = new Color();
      glows.push(colourAt(x, z, colour));
      points.push([x, z]);
      colours.push(colour);
    }
  }
  const index = [];
  const across = xs.length;
  for (let j = 0; j < zs.length - 1; j++) {
    for (let i = 0; i < across - 1; i++) {
      const at = j * across + i;
      index.push(at, at + across, at + across + 1, at, at + across + 1, at + 1);
    }
  }
  const geometry = flatMesh(points, colours, index, GROUND);
  geometry.attributes.tint.array.set(glows);
  return geometry;
}

/** Points along the edge of the board, just outside it, `gap` apart. */
function edgePoints(gap) {
  const x = BOARD.w / 2 + 0.06;
  const z = BOARD.h / 2 + 0.06;
  const points = [];
  const side = (ax, az, bx, bz) => {
    const count = Math.max(1, Math.round((Math.hypot(bx - ax, bz - az) - CORNER) / gap));
    for (let i = 0; i <= count; i++) {
      const length = Math.hypot(bx - ax, bz - az);
      const k = (CORNER / 2 + (length - CORNER) * (i / count)) / length;
      points.push([ax + (bx - ax) * k, az + (bz - az) * k]);
    }
  };
  side(-x, -z, x, -z);
  side(x, -z, x, z);
  side(x, z, -x, z);
  side(-x, z, -x, -z);
  return points;
}

/** A mesh of standing things, with its ink line. */
export function standingMesh(geometry, name, castShadow) {
  const mesh = new Mesh(geometry, sceneryMaterial);
  mesh.name = name;
  mesh.castShadow = castShadow;
  mesh.receiveShadow = true;
  const ink = new Mesh(mesh.geometry, sceneInk);
  ink.name = `${name} ink`;
  ink.userData.ink = true;
  mesh.add(ink);
  return mesh;
}

/** Glues shapes that need no more work: flat ones, or ones that have their ink directions. */
export function mergeParts(parts) {
  const list = parts.map((g) => (g.index ? g : g.setIndex([...Array(g.attributes.position.count).keys()])));
  const merged = mergeGeometries(list, false);
  for (const part of list) part.dispose();
  return merged;
}

export const detailFor = (preset) => ({ ...DETAIL[preset], rich: preset !== 'saver' });
/** What stands this far out is small on the screen, and drawn a step coarser. */
const isFar = (spot) => Math.abs(spot.x) > 7 || Math.abs(spot.z) > 9;
const COARSER = { high: 'balanced', balanced: 'saver', saver: 'saver' };

/** The grid with everything that lies on it: the recipe's flat shapes and the edge. */
function groundGeometry(recipe, preset, grid) {
  const d = detailFor(preset);
  const rnd = random(5);
  const marks = recipe.edge
    ? edgePoints(recipe.edge.gap).flatMap(([x, z]) => recipe.edge.make(d, rnd).map((g) => g.translate(x, 0, z)))
    : [];
  return mergeParts([grid, ...(recipe.flat?.(d, random(17)) ?? []), ...marks]);
}

/** A copy of a merged shape on its spot. Its ink directions turn with it. */
function copyTo(shape, spot) {
  const copy = shape.clone().scale(spot.scale, spot.scale, spot.scale);
  turning.makeRotationY(spot.turn);
  copy.applyMatrix4(turning);
  copy.attributes.inkNormal.applyMatrix4(turning);
  return copy.translate(spot.x, 0, spot.z);
}

export const keyOf = (spot) => `${spot.variant} ${isFar(spot)}`;

/**
 * One kind of thing, drawn once per variant, near and far, with its ink line
 * worked out. Its spots then only copy it, not work it out for every bush.
 */
export function drawKind(spots, preset, seed) {
  const shapes = new Map();
  for (const spot of spots) {
    if (shapes.has(keyOf(spot))) continue;
    const d = detailFor(isFar(spot) ? COARSER[preset] : preset);
    shapes.set(keyOf(spot), merge(spot.prop.make(d, random(spot.variant * 97 + seed), spot.variant)));
  }
  return shapes;
}

/** Every kind copied to its spots, as one geometry. */
export function standingThings(spots, drawn) {
  const parts = spots.map((spot) => copyTo(drawn.get(spot.prop).get(keyOf(spot)), spot));
  for (const shapes of drawn.values()) for (const shape of shapes.values()) shape.dispose();
  return mergeParts(parts);
}

/** The shapes of one obstacle, on its place, and its shadow. */
function obstacle(recipe, rock, d, colourAt) {
  const rnd = random(rock[0] * 7.3 + rock[1] * 3.1 + 100);
  if (rock.length === 3) {
    const [x, z, radius] = rock;
    const parts = recipe.round(d, radius, rnd).map((g) => g.translate(x, 0, z));
    return [contactShadow(colourAt, x, z, x, z, radius), ...parts];
  }
  const [x1, z1, x2, z2, half] = rock;
  const turn = Math.atan2(z1 - z2, x2 - x1);
  const parts = recipe.hedge(d, Math.hypot(x2 - x1, z2 - z1), half, rnd)
    .map((g) => g.rotateY(turn).translate((x1 + x2) / 2, 0, (z1 + z2) / 2));
  return [contactShadow(colourAt, x1, z1, x2, z2, half), ...parts];
}

/** What a place is drawn from, for who draws it another way (around.js). */
export const drawnFrom = new WeakMap();

/** @returns {import('../../contracts.js').Place} */
export function createPlace(recipe) {
  const spots = spotsOf(recipe.props ?? []);
  const colourAt = painter(recipe, spots);
  /** Scenery being made, per quality: what is still to do and what came out. */
  const jobs = new Map();

  function jobFor(preset) {
    let job = jobs.get(preset);
    if (job) return job;
    const wanted = spots.filter((spot) => !(preset === 'saver' && spot.prop.extra));
    const drawn = new Map();
    let grid;
    job = { ground: null, standing: null, todo: [] };
    job.todo.push(
      () => { grid = groundGrid(preset, colourAt); },
      () => { job.ground = groundGeometry(recipe, preset, grid); },
      ...[...new Set(wanted.map((spot) => spot.prop))].map((prop, n) => () => {
        drawn.set(prop, drawKind(wanted.filter((spot) => spot.prop === prop), preset, n));
      }),
    );
    if (wanted.length) job.todo.push(() => { job.standing = standingThings(wanted, drawn); });
    jobs.set(preset, job);
    return job;
  }

  const place = {
    background: recipe.background,
    glow: recipe.glow,
    look: recipe.look,
    *steps(preset) {
      const job = jobFor(preset);
      for (let left = job.todo.length; left > 0; left--) yield () => job.todo.shift()?.();
    },
    build(preset) {
      const job = jobFor(preset);
      while (job.todo.length) job.todo.shift()();
      jobs.delete(preset);
      const group = new Group();
      group.name = 'place';
      const ground = new Mesh(job.ground, sceneryMaterial);
      ground.name = 'ground';
      ground.receiveShadow = true;
      group.add(ground);
      // Its shadows are painted on the ground: a second pass would double its triangles.
      if (job.standing) group.add(standingMesh(job.standing, 'standing', false));
      return group;
    },
    rocks(rocks, preset) {
      if (!rocks.length) return new Group();
      const d = detailFor(preset);
      return standingMesh(merge(rocks.flatMap((rock) => obstacle(recipe, rock, d, colourAt))), 'obstacles', true);
    },
  };
  drawnFrom.set(place, { recipe, spots });
  return place;
}

/**
 * Frees everything that `build` or `rocks` made. The materials of the game are
 * shared and stay; a material of a place's own goes, with its texture.
 *
 * @param {import('three').Object3D} object
 */
export function freeScenery(object) {
  const geometries = new Set();
  const materials = new Set();
  object.traverse((node) => {
    const mesh = /** @type {any} */ (node);
    if (mesh.geometry) geometries.add(mesh.geometry);
    if (mesh.material && !SHARED.has(mesh.material)) materials.add(mesh.material);
    if (mesh.isInstancedMesh) mesh.dispose();
  });
  for (const geometry of geometries) geometry.dispose();
  for (const material of materials) {
    material.map?.dispose();
    material.dispose();
  }
  object.removeFromParent();
}
