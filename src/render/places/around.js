/**
 * @file A place around Pip, for the start screen: the same ground and things as
 * in a level, but the board has shrunk to a round clearing for him, and what
 * stood round it stands round him. x runs to his right, z towards the child, in
 * the units of the place; he sits at 0, 0.
 *
 * Made in steps, one call a step: `ground` first, then `things`. A recipe can say
 * in `home` what it needs here:
 *
 *   dim     how much of its light is left: it is night, and the fireflies are
 *           the brightest thing
 *   flat?   (d) => { level?, own? } shapes that lie on the ground, instead of
 *           the recipe's: `level` in the places of a level, `own` around Pip
 *   seat?   (d) => shapes that stand around or under him, around Pip
 *   props?  [{ make, at: [[x, z, scale?, turn?]], shade?, variants? }] around
 *           Pip, instead of the things of a level
 *   litter? { make, variants?, shade? }: a small thing strewn over the front
 */

import { Box3, Color, Group, Matrix4, Mesh, Vector3 } from 'three';
import { glue } from 'pips-engine/world/shapes.js';
import { merge, ramp } from '../engine/geo.js';
import { BOARD } from './anchors.js';
import { detailFor, drawKind, keyOf, painter, sceneryMaterial, shadeFrom, standingMesh, standingThings, drawnFrom } from './kit.js';
import { contactShadow, flatMesh, GROUND, random } from './shapes.js';

/** The far edge of the ground, where the land behind begins. */
export const BACK = -4.6;
/**
 * The floor that is Pip's and his jars': nothing tall stands on it or in front of
 * it, and nothing at all within it. Long enough for a fox on four legs.
 */
export const KEEP = Object.freeze({ x: 2.35, back: -1.4, front: 2.3 });
/** The round clearing he sits in. */
const CLEARING = Object.freeze({ z: 0.45, x: 3.2, deep: 2.6 });
/** As high as a thing may be and still lie in front of him. */
const LOW = 0.3;
/** As high as a thing may be behind the name and the buttons. */
const BY_NAME = 1.2;
const CELL = { high: 0.36, balanced: 0.45, saver: 0.8 };
/** Beyond this the ground has coarser cells: the eye is on Pip. */
const NEAR = { x: 5.5, z: 5.5 };
/** The rows of small things, from just before Pip to the foot of the screen. */
const ROWS = [3.1, 4.3, 5.8, 7.6, 9.8, 12.4, 15.4, 18.8];
/** Flat shapes that lie this close to the far edge would stick out of the ground. */
const EDGE = 0.25;

/** A level's place for a place around Pip: the board shrinks, what is off it moves up. */
const mapX = (x) => (Math.abs(x) < 4 ? x * 0.52 : Math.sign(x) * (Math.abs(x) - 1.92));
const mapZ = (z) => {
  const near = Math.abs(z) < 5.2 ? z * 0.5 : Math.sign(z) * (Math.abs(z) - 2.6);
  return near < -3 ? -3 + (near + 3) * 0.45 : near;
};
/** The other way, for the painted ground. */
const unmapX = (x) => (Math.abs(x) < 2.08 ? x / 0.52 : Math.sign(x) * (Math.abs(x) + 1.92));
const unmapZ = (z) => {
  const near = z < -3 ? -3 + (z + 3) / 0.45 : z;
  return Math.abs(near) < 2.6 ? near * 2 : Math.sign(near) * (Math.abs(near) + 2.6);
};

/** 1 in the clearing, 0 outside, with a soft rim. */
const inClearing = (x, z) => ramp(1.12, 0.86, Math.hypot(x / CLEARING.x, (z - CLEARING.z) / CLEARING.deep));

/**
 * @typedef {Object} View what of the place the canvas shows, in its units
 * @property {number} left @property {number} right
 * @property {number} front how far towards the child the ground is seen
 * @property {{ side: number, from: number }} quiet where the name stands beside
 *   Pip: `side` 1 right, -1 left, 0 not beside him
 * @property {number} tilt how far the camera looks down, in radians
 */

/**
 * Where a thing goes, so that it is not inside Pip or a jar and does not hide
 * him. Null: it is not seen, leave it out.
 * @param {Box3} box of the thing @param {View} view
 * @returns {{ dx: number, dz: number } | null}
 */
export function settle({ min, max }, view) {
  if (max.x < view.left || min.x > view.right || min.z > view.front) return null;
  // Beyond the ground lies the painted land: nothing floats there.
  const up = Math.max(0, BACK + EDGE - (min.z + max.z) / 2);
  const [back, front] = [min.z + up, max.z + up];
  const at = { dx: 0, dz: up };
  if (min.x >= KEEP.x || max.x <= -KEEP.x || front <= KEEP.back) return at;
  const side = (min.x + max.x) / 2 < 0 ? -KEEP.x - max.x : KEEP.x - min.x;
  // How high it shows above his feet, seen from where the camera looks.
  const shows = max.y * Math.cos(view.tilt) - back * Math.sin(view.tilt);
  if (back >= KEEP.front) return shows <= 0.2 ? at : { dx: side, dz: up };
  // Something flat may lie in front of him.
  if (max.y <= LOW) return { dx: 0, dz: up + KEEP.front - back };
  // Behind him, if it is nearer to that and there is room.
  const behind = KEEP.back - front;
  if ((min.z + max.z) / 2 < 0.4 && back + behind > BACK) return { dx: 0, dz: up + behind };
  return { dx: side, dz: up };
}

const turning = new Matrix4();
const moving = new Matrix4();
/** The box of a shape once it stands on its spot. */
function boxOf(shape, spot) {
  if (!shape.boundingBox) shape.computeBoundingBox();
  moving.makeTranslation(spot.x, 0, spot.z).multiply(turning.makeRotationY(spot.turn)).scale(new Vector3(spot.scale, spot.scale, spot.scale));
  return new Box3().copy(shape.boundingBox).applyMatrix4(moving);
}

/** Every spot of `props`, with `at` moved by `map`. */
const spotsOf = (props, map) => props.flatMap((prop, kind) => prop.at.map(([x, z, scale = 1, turn = 0], n) => ({
  prop, ...map(x, z), scale, turn: prop.spin ? random(kind * 71 + n * 13 + 1)() * Math.PI * 2 : turn,
  variant: n % (prop.variants ?? 1),
})));

/** Small things over the front, the same on every visit: one larger and one beside it. */
function strewn(litter, view) {
  const rnd = random(41);
  const at = ROWS.filter((z) => z < view.front).flatMap((z, row) => {
    const spots = [];
    for (let x = view.left + (row % 2) * 1.6 + rnd() * 1.2; x < view.right; x += 3.4 + rnd() * 2.8) {
      const deep = z + (rnd() - 0.5) * 0.8;
      spots.push([x, deep, 0.85 + rnd() * 0.35, rnd() * 6]);
      if (rnd() > 0.45) spots.push([x + 0.45, deep + 0.35, 0.5 + rnd() * 0.3, rnd() * 6]);
    }
    return spots;
  });
  return spotsOf([{ ...litter, at }], (x, z) => ({ x, z }));
}

/** Night over a shape: its light is taken down, and what shines by itself stays. */
function dimmed(geometry, dim) {
  const { color, tint } = geometry.attributes;
  for (let i = 0; i < color.count; i += 1) {
    const k = dim + (1 - dim) * Math.min(1, tint.getX(i) * 1.4);
    color.setXYZ(i, color.getX(i) * k, color.getY(i) * k, color.getZ(i) * k);
  }
  return geometry;
}

/** Grid lines from `from` to `to`, close together near Pip. */
function lines(from, to, near, cell) {
  const out = [from];
  while (out.at(-1) < to - 1e-3) {
    const at = out.at(-1);
    out.push(Math.min(to, at + (Math.abs(at) < near ? cell : cell * 2.4)));
  }
  return out;
}

function groundGrid(preset, colourAt, view) {
  const xs = lines(view.left - 0.4, view.right + 0.4, NEAR.x, CELL[preset]);
  const zs = lines(BACK, view.front + 0.4, NEAR.z, CELL[preset]);
  const points = [];
  const colours = [];
  const glows = [];
  for (const z of zs) {
    for (const x of xs) {
      const colour = new Color();
      glows.push(colourAt(unmapX(x), unmapZ(z), colour, inClearing(x, z)));
      points.push([x, z]);
      colours.push(colour);
    }
  }
  const index = [];
  for (let j = 0; j < zs.length - 1; j += 1) {
    for (let i = 0; i < xs.length - 1; i += 1) {
      const a = j * xs.length + i;
      index.push(a, a + xs.length, a + xs.length + 1, a, a + xs.length + 1, a + 1);
    }
  }
  const geometry = flatMesh(points, colours, index, GROUND);
  geometry.attributes.tint.array.set(glows);
  return geometry;
}

/** The flat shapes of a level, each moved to its place around Pip as a whole. */
function moved(shapes, view) {
  return shapes.filter((shape) => {
    shape.computeBoundingBox();
    const { min, max } = shape.boundingBox;
    const [x, z] = shape.userData.at ?? [(min.x + max.x) / 2, (min.z + max.z) / 2];
    // What a level has on its board would lie heaped together in the clearing.
    if (Math.abs(x) < BOARD.w / 2 + 0.5 && Math.abs(z) < BOARD.h / 2 + 0.5) {
      shape.dispose();
      return false;
    }
    const [dx, dz] = [mapX(x) - x, mapZ(z) - z];
    shape.translate(dx, 0, dz);
    // By its far edge: part of a shape beyond the ground would lie in the sky.
    const kept = min.z + dz > BACK && min.z + dz < view.front && max.x + dx > view.left && min.x + dx < view.right;
    if (!kept) shape.dispose();
    return kept;
  });
}

/**
 * The steps that lay a place out around Pip. `ground` can be built when the steps
 * of `groundSteps` have run, `things` when those of `thingSteps` have.
 *
 * @param {import('../../contracts.js').Place} place
 * @param {import('../../contracts.js').QualityPreset} preset
 * @param {View} view
 */
export function aroundSteps(place, preset, view) {
  const { recipe } = drawnFrom.get(place);
  const home = recipe.home ?? {};
  const dim = home.dim ?? 0.8;
  const d = detailFor(preset);
  const paint = painter(recipe, []);
  let grid;
  let ground;
  let standing;

  let level = [];
  let own = [];
  const groundSteps = [
    () => { grid = groundGrid(preset, paint, view); },
    () => {
      const flats = home.flat?.(d) ?? { level: recipe.flat?.(d, random(17)) };
      level = moved(flats.level ?? [], view);
      own = (flats.own ?? []).filter((shape) => {
        shape.computeBoundingBox();
        return shape.boundingBox.min.z >= BACK;
      });
    },
    () => { ground = dimmed(glue([grid, ...level, ...own]), dim); },
  ];

  const fromLevel = () => spotsOf(recipe.props ?? [], (x, z) => ({ x: mapX(x), z: mapZ(z) }));
  const wanted = preset === 'saver' ? [] : [
    ...(home.props ? spotsOf(home.props, (x, z) => ({ x, z })) : fromLevel()),
    ...(home.litter ? strewn(home.litter, view) : []),
  ];
  const drawn = new Map();
  let stay = [];
  let extra = [];

  /** Which things stay, how large, and where. */
  function arrange() {
    stay = wanted.flatMap((spot) => {
      const shape = drawn.get(spot.prop).get(keyOf(spot));
      // Small behind the name and the buttons, so that they stay easy to read.
      const box = boxOf(shape, spot);
      const beside = view.quiet.side && spot.x * view.quiet.side > view.quiet.from;
      const small = { ...spot, scale: beside && box.max.y > BY_NAME ? spot.scale * (BY_NAME / box.max.y) : spot.scale };
      const to = settle(boxOf(shape, small), view);
      return to ? [{ ...small, x: small.x + to.dx, z: small.z + to.dz }] : [];
    });
  }

  /** The shade each thing brings, as the ground was painted before they stood there, and the seat. */
  function underThem() {
    const shade = shadeFrom(stay);
    const colourAt = (x, z, out) => {
      paint(unmapX(x), unmapZ(z), out, inClearing(x, z));
      out.multiplyScalar(shade(x, z));
    };
    const shades = preset === 'saver' ? [] : stay.filter((spot) => spot.prop.shade)
      .map((spot) => contactShadow(colourAt, spot.x, spot.z, spot.x, spot.z, spot.prop.shade * spot.scale * 0.8));
    extra = [...shades, ...(home.seat?.(d) ?? [])];
  }

  const thingSteps = [
    ...[...new Set(wanted.map((spot) => spot.prop))].map((prop, n) => () => {
      drawn.set(prop, drawKind(wanted.filter((spot) => spot.prop === prop), preset, n));
    }),
    arrange,
    underThem,
    () => {
      const parts = [
        ...(stay.length ? [standingThings(stay, drawn)] : []),
        ...(extra.length ? [merge(extra)] : []),
      ];
      if (!stay.length) for (const shapes of drawn.values()) for (const shape of shapes.values()) shape.dispose();
      standing = parts.length ? glue(parts) : null;
    },
    () => { if (standing) dimmed(standing, dim); },
  ];

  return {
    groundSteps,
    thingSteps,
    ground() {
      const mesh = new Mesh(ground, sceneryMaterial);
      mesh.name = 'ground';
      return mesh;
    },
    things() {
      const group = new Group();
      group.name = 'things';
      // An ink line around things on High only, as on the board.
      if (standing) {
        const mesh = standingMesh(standing, 'standing', false);
        if (preset !== 'high') mesh.clear();
        group.add(mesh);
      }
      return group;
    },
  };
}
