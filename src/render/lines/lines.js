/**
 * @file The lines of all lights in two meshes: the ribbons, and the soft light
 * around them. A ribbon is two strips over the same points, the dark edge and the
 * light inside it; `ribbon.js` works out the picture. On it lies the light's own
 * shape at every step of flying. A pale line is thin and dashed. Two lines more
 * are for the white piece that a late light still had to fly, and for the pale
 * guide of help, which lies under every other so that a child can draw over it.
 *
 * The buffers are made once for the longest lines and only filled, and every
 * line has its own part of them: drawing one line rewrites only that one.
 */

import { BufferAttribute, BufferGeometry, DoubleSide, DynamicDrawUsage, Group, Mesh } from 'three';
import { MAX_POINTS } from '../../core/path.js';
import { lightHex, lightName } from '../figures/shared.js';
import { CELLS, SHAPE_OF } from './atlas.js';
import { createRibbon, KIND, screenColour } from './ribbon.js';

/** @typedef {import('../../contracts.js').Path} Path */
/** @typedef {import('../../contracts.js').Flight} Flight */
/** @typedef {import('../../contracts.js').QualityPreset} QualityPreset */
/** @typedef {{ s: number, color: string }} Hue  from `s` units along the line on */

/** Far off the board: where the knob of a line that has none is put. */
const NOWHERE = 1e4;
/** Height of all lines over the ground. What lies on top follows from the order in which it is drawn, see `join`. */
const HEIGHT = 0.03;
/**
 * The dark edge is drawn this many rows (one and a half steps) ahead of the light in the same line. So a
 * later part covers an earlier one, and a loop shows which way it goes, but a bend does not cut through itself.
 */
const AHEAD = 12;
/** Under this `glow` of a place its ground is light. */
const LIGHT_GROUND = 0.7;
const WHITE = '#ffffff';
/** A colour that changes on the way takes at most this many rows more. */
const EXTRA = 24;
/** Further than any strip reaches. */
const FAR = 9;
/** How often each point moves towards its neighbours. */
const ROUNDING = 3;
/** Rows of one strip: the points, both round ends, and the changes of colour. */
const ROWS = MAX_POINTS + 2 + EXTRA;
const VERTICES = ROWS * 2 * 2;

/** Where a change of colour shows: not halfway a shape, which stands at every whole step. */
function changeAt(/** @type {number} */ s, /** @type {number} */ length) {
  const off = s - Math.round(s);
  if (off <= -0.3 || off >= 0.2 || s > length - 0.5) return s;
  return Math.round(s) + (off < -0.05 ? -0.3 : 0.2);
}

/** @param {number} maxLights */
export function createLines(maxLights) {
  const slots = maxLights + 2;
  const [restSlot, guideSlot] = [maxLights, maxLights + 1];
  const make = (/** @type {number} */ size) => new BufferAttribute(new Float32Array(slots * VERTICES * size), size);
  const attributes = {
    position: make(3),
    /** The direction to this side of the line, on the ground. */
    aSide: make(2),
    /** How far the strip may reach (its sign is the side), -1 or 1 past an end, and the steps along the line. */
    aLine: make(3),
    /** The shape (a cell of the atlas, or -1), the line it belongs to, and the kind of strip. */
    aMark: make(3),
    /** Where the nearest whole step of flying lies on the ground. */
    aStep: make(2),
    aColor: new BufferAttribute(new Uint8Array(slots * VERTICES * 3), 3, true),
  };
  const index = new BufferAttribute(new Uint16Array(slots * ROWS * 2 * 6), 1);
  const softIndex = new BufferAttribute(new Uint16Array(slots * ROWS * 6), 1);
  const ribbon = createRibbon(slots);
  const mesh = (/** @type {string} */ name, /** @type {BufferAttribute} */ order, /** @type {any} */ material, /** @type {number} */ when) => {
    const geometry = new BufferGeometry();
    for (const [key, attribute] of Object.entries(attributes)) geometry.setAttribute(key, attribute);
    geometry.setIndex(order);
    geometry.setDrawRange(0, 0);
    material.side = DoubleSide;
    const made = new Mesh(geometry, material);
    made.name = name;
    made.frustumCulled = false;
    made.renderOrder = when;
    made.visible = false;
    return made;
  };
  for (const attribute of [...Object.values(attributes), index, softIndex]) attribute.setUsage(DynamicDrawUsage);
  // After what stands on the ground, before the shades and circles that lie over a line.
  const soft = mesh('line glow', softIndex, ribbon.soft, 0.4);
  const strips = mesh('lines', index, ribbon.body, 0.5);
  const group = new Group();
  group.add(soft, strips);

  /** For every line the rows of a strip, and after which rows it is not joined to the next. */
  const held = Array.from({ length: slots }, () => ({ rows: 0, cuts: /** @type {number[]} */ ([]), glows: false }));
  let glowing = true;
  /** The line being written: the way flown at each point, the points without their sharp corners, and the nearest steps. */
  const along = new Float32Array(MAX_POINTS);
  const xs = new Float32Array(MAX_POINTS);
  const zs = new Float32Array(MAX_POINTS);
  const stepX = new Float32Array(MAX_POINTS);
  const stepZ = new Float32Array(MAX_POINTS);
  /** @type {Map<string, number[]>} */
  const colours = new Map();
  const colourOf = (/** @type {string} */ name) => {
    let found = colours.get(name);
    if (!found) {
      found = screenColour(name === WHITE ? WHITE : lightHex(name)).map((c) => Math.round(c * 255));
      colours.set(name, found);
    }
    return found;
  };
  const cellOf = (/** @type {string} */ name) => CELLS[SHAPE_OF[lightName(name)]] ?? -1;

  /**
   * Work out the points of a line. A finger draws sharp corners and shivers a little; the picture
   * rounds both off, a tenth of a unit at most in an ordinary corner. `along` stays the way that is really flown.
   */
  function trace(path, last) {
    along[0] = 0;
    for (let i = 0; i <= last; i++) {
      [xs[i], zs[i]] = path[i];
      if (i) along[i] = along[i - 1] + Math.hypot(xs[i] - xs[i - 1], zs[i] - zs[i - 1]);
    }
    for (let pass = 0; pass < ROUNDING; pass++) {
      for (const list of [xs, zs]) {
        let before = list[0];
        for (let i = 1; i < last; i++) {
          const here = list[i];
          list[i] = (before + 2 * here + list[i + 1]) / 4;
          before = here;
        }
      }
    }
    let j = 0;
    for (let i = 0; i <= last; i++) {
      const step = Math.min(Math.round(along[i]), along[last]);
      while (j > 0 && along[j] > step) j--;
      while (j < last - 1 && along[j + 1] < step) j++;
      const part = (step - along[j]) / Math.max(along[j + 1] - along[j], 1e-6);
      stepX[i] = xs[j] + (xs[j + 1] - xs[j]) * part;
      stepZ[i] = zs[j] + (zs[j + 1] - zs[j]) * part;
    }
  }

  /** The direction of the line at a point, into `way`; false where it has none. */
  const way = [0, 1];
  function tangent(i, last) {
    const x = xs[Math.min(last, i + 1)] - xs[Math.max(0, i - 1)];
    const z = zs[Math.min(last, i + 1)] - zs[Math.max(0, i - 1)];
    const long = Math.hypot(x, z);
    if (long < 1e-6) return false;
    way[0] = x / long;
    way[1] = z / long;
    return true;
  }

  /** How far from the line the crosswise rows of two neighbours meet: positive on one side, negative on the other. */
  function fold(i, j, last) {
    if (i < 0 || j > last || !tangent(i, last)) return FAR;
    const [ax, az] = way;
    if (!tangent(j, last)) return FAR;
    const turn = ax * way[1] - az * way[0];
    if (Math.abs(turn) < 1e-3) return FAR;
    return (0.92 * Math.hypot(xs[j] - xs[i], zs[j] - zs[i])) / turn;
  }

  /** Fill one strip of a line, from vertex `nv` on. */
  function strip(nv, slot, last, hues, kind, plain) {
    const { position, aSide, aLine, aMark, aStep, aColor } = attributes;
    const item = held[slot];
    let colour = colourOf(hues[0].color);
    let cell = plain ? -1 : cellOf(hues[0].color);
    let dx = 0;
    let dz = 1;
    let inside = 1;
    let room = FAR;
    item.rows = 0;
    item.cuts.length = 0;

    const row = (/** @type {number} */ i, /** @type {number} */ past) => {
      for (let side = -1; side <= 1; side += 2) {
        const v3 = nv * 3;
        position.array[v3] = xs[i];
        position.array[v3 + 1] = HEIGHT;
        position.array[v3 + 2] = zs[i];
        aSide.array[nv * 2] = dz * side;
        aSide.array[nv * 2 + 1] = -dx * side;
        aLine.array[v3] = side * (side === inside ? room : FAR);
        aLine.array[v3 + 1] = past;
        aLine.array[v3 + 2] = along[i];
        aStep.array[nv * 2] = stepX[i];
        aStep.array[nv * 2 + 1] = stepZ[i];
        aMark.array[v3] = cell;
        aMark.array[v3 + 1] = slot;
        aMark.array[v3 + 2] = kind;
        aColor.array[v3] = colour[0];
        aColor.array[v3 + 1] = colour[1];
        aColor.array[v3 + 2] = colour[2];
        nv++;
      }
      item.rows++;
    };

    let next = 1;
    for (let i = 0; i <= last; i++) {
      if (tangent(i, last)) [dx, dz] = [way[0], way[1]];
      // On the inside of a bend a strip stops where it would cross the piece before or after it.
      const before = fold(i - 1, i, last);
      const after = fold(i, i + 1, last);
      const tight = Math.abs(before) < Math.abs(after) ? before : after;
      inside = tight > 0 ? -1 : 1;
      room = Math.abs(tight);
      if (i === 0) row(0, -1);
      while (next < hues.length && changeAt(hues[next].s, along[last]) <= along[i] + 1e-6) {
        if (i > 0 && item.cuts.length < EXTRA) {
          row(i, 0);
          item.cuts.push(item.rows - 1);
        }
        colour = colourOf(hues[next].color);
        if (!plain) cell = cellOf(hues[next].color);
        next++;
      }
      row(i, 0);
    }
    row(last, 1);
    return nv;
  }

  /** Join the rows of every line in the order they are painted: line after line, and in a line from its firefly to its end. */
  function join() {
    let count = 0;
    let softCount = 0;
    const piece = (/** @type {Uint16Array} */ into, /** @type {number} */ n, /** @type {number} */ a) => {
      into[n] = a;
      into[n + 1] = a + 1;
      into[n + 2] = a + 2;
      into[n + 3] = a + 1;
      into[n + 4] = a + 3;
      into[n + 5] = a + 2;
      return n + 6;
    };
    [guideSlot, ...held.keys()].forEach((slot, n) => {
      if (n && slot === guideSlot) return;
      const { rows, cuts, glows } = held[slot];
      const edge = slot * VERTICES;
      const light = edge + rows * 2;
      for (let r = -AHEAD; r < rows - 1; r++) {
        const ahead = r + AHEAD;
        if (ahead < rows - 1 && !cuts.includes(ahead)) {
          count = piece(index.array, count, edge + ahead * 2);
          if (glows) softCount = piece(softIndex.array, softCount, edge + ahead * 2);
        }
        if (r >= 0 && !cuts.includes(r)) count = piece(index.array, count, light + r * 2);
      }
    });
    for (const [attribute, used] of /** @type {[BufferAttribute, number][]} */ ([[index, count], [softIndex, softCount]])) {
      attribute.clearUpdateRanges();
      attribute.addUpdateRange(0, used);
      attribute.needsUpdate = true;
    }
    strips.geometry.setDrawRange(0, count);
    soft.geometry.setDrawRange(0, softCount);
    strips.visible = count > 0;
    soft.visible = glowing && softCount > 0;
  }

  /** Put one line into its part of the buffers. */
  function put(slot, path, hues, { pale = false, plain = false, fixed = false } = {}) {
    const item = held[slot];
    if (!path || path.length < 2) {
      if (!item.rows) return;
      item.rows = 0;
      join();
      return;
    }
    const last = Math.min(path.length, MAX_POINTS) - 1;
    trace(path, last);
    const first = slot * VERTICES;
    const middle = strip(first, slot, last, hues, pale ? KIND.paleEdge : KIND.edge, pale || plain);
    const end = strip(middle, slot, last, hues, pale ? KIND.paleLight : KIND.light, pale || plain);
    item.glows = !pale && !plain;
    // A line that cannot be taken further ends without the knob: its end is nowhere for the shader.
    ribbon.lines[slot].set(fixed ? NOWHERE : path[last][0], fixed ? NOWHERE : path[last][1], along[last], -1);
    for (const attribute of Object.values(attributes)) {
      attribute.addUpdateRange(first * attribute.itemSize, (end - first) * attribute.itemSize);
      attribute.needsUpdate = true;
    }
    join();
  }

  return {
    group,
    /**
     * The line of light `i`; null takes it away. The points are read now, so set
     * it again when the path has grown.
     * @param {number} i @param {Path|null} path
     * @param {string|Hue[]} hues one colour, or the colours along the way (`tracks[i].hues` of a flight)
     * @param {{ pale?: boolean, fixed?: boolean }} [options] `fixed`: no finger can take this line
     */
    set(i, path, hues, { pale = false, fixed = false } = {}) {
      put(i, path, typeof hues === 'string' ? [{ s: 0, color: hues }] : hues, { pale, fixed });
    },
    /** The piece a late light still had to fly, in white; null takes it away. @param {Path|null} path */
    rest(path) {
      put(restSlot, path, [{ s: 0, color: WHITE }], { plain: true });
    },
    /** The pale line to draw over, under all the others; null takes it away. @param {Path|null} path @param {Hue[]} [hues] */
    guide(path, hues = [{ s: 0, color: WHITE }]) {
      put(guideSlot, path, hues, { pale: true });
    },
    /** How strongly light shows on the ground of the place (`Place.glow`). @param {number} value */
    setGround(value) {
      ribbon.setGround(value >= LIGHT_GROUND);
    },
    /** Lines that may not cross each have a little fence, open at the lanterns. @param {[number, number][] | null} gates */
    setFenced: ribbon.setFenced,
    /** Battery saver leaves out the light around the lines. @param {QualityPreset} preset */
    setPreset(preset) {
      glowing = preset !== 'saver';
      soft.visible = glowing && soft.geometry.drawRange.count > 0;
    },
    /**
     * Once for every picture. The light in a line flows to its end, not in calm motion. With a
     * `flight` that stands at step `s`, a line lights up behind the light that flies along it.
     * @param {number} now seconds
     * @param {{ calm?: boolean, flight?: Flight|null, s?: number }} [motion]
     */
    update(now, { calm = false, flight = null, s = 0 } = {}) {
      ribbon.setTime(calm ? 0 : now);
      for (let i = 0; i < maxLights; i++) {
        const track = flight?.tracks[i];
        ribbon.lines[i].w = track && s > track.from ? Math.min(s - track.from, track.end - track.from) : -1;
      }
    },
    dispose() {
      strips.geometry.dispose();
      soft.geometry.dispose();
      ribbon.dispose();
    },
  };
}
