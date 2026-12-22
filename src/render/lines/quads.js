/**
 * @file Many flat pictures from the atlas in one mesh: signs, marks on the
 * ground and glow. The buffers are made once, at their largest size, and only
 * filled: `begin()`, `add(...)`, `end()`.
 */

import {
  BufferAttribute, BufferGeometry, Color, DynamicDrawUsage, Mesh, MeshBasicMaterial,
} from 'three';
import { atlasTexture, CELLS, GRID } from './atlas.js';

/** The way "up" points on a picture that faces the camera. */
const UP = Object.freeze([0, 0.53, -0.848]);
const CORNERS = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
/** Kept inside its cell, so that a neighbour never shows at the edge. */
const INSET = 0.004;

const colour = new Color();

/**
 * @typedef {{ x: number, y?: number, z: number, w: number, h?: number, color?: string|Color,
 *             alpha?: number, turn?: number, face?: boolean, part?: [number, number] }} Quad
 * `w`, `h`: its size in world units. `face`: it faces the camera instead of
 * lying on the ground. `turn`: around the upright axis, for one that lies.
 * `part`: only this stretch of the cell from left to right, 0 to 1.
 */

/**
 * @param {Object} options
 * @param {number} options.capacity
 * @param {string} options.name
 * @param {number} [options.order] when it is drawn among see-through things
 * @param {Partial<import('three').MeshBasicMaterialParameters>} [options.material]
 */
export function createQuads({ capacity, name, order = 0, material: extra = {} }) {
  const position = new BufferAttribute(new Float32Array(capacity * 12), 3);
  const uv = new BufferAttribute(new Float32Array(capacity * 8), 2);
  const color = new BufferAttribute(new Float32Array(capacity * 16), 4);
  const index = new Uint16Array(capacity * 6);
  for (let i = 0; i < capacity; i++) index.set([0, 1, 2, 0, 2, 3].map((n) => n + i * 4), i * 6);
  for (const attribute of [position, uv, color]) attribute.setUsage(DynamicDrawUsage);

  const geometry = new BufferGeometry();
  geometry.setAttribute('position', position);
  geometry.setAttribute('uv', uv);
  geometry.setAttribute('color', color);
  geometry.setIndex(new BufferAttribute(index, 1));
  geometry.setDrawRange(0, 0);

  const texture = atlasTexture();
  const material = new MeshBasicMaterial({
    map: texture, vertexColors: true, transparent: true, depthWrite: false, toneMapped: false, ...extra,
  });
  const mesh = new Mesh(geometry, material);
  mesh.name = name;
  mesh.frustumCulled = false;
  mesh.renderOrder = order;
  mesh.visible = false;
  let count = 0;

  return {
    mesh,
    material,
    get count() { return count; },
    begin() {
      count = 0;
    },
    /** @param {keyof typeof CELLS} cell @param {Quad} quad */
    add(cell, { x, y = 0, z, w, h = w, color: tint = '#ffffff', alpha = 1, turn = 0, face = false, part = [0, 1] }) {
      if (count >= capacity || alpha <= 0) return;
      const n = CELLS[cell];
      const u = (n % GRID) / GRID;
      const v = Math.floor(n / GRID) / GRID;
      const size = 1 / GRID - INSET * 2;
      const cos = Math.cos(turn);
      const sin = Math.sin(turn);
      if (tint instanceof Color) colour.copy(tint);
      else colour.set(tint);
      CORNERS.forEach(([cx, cy], corner) => {
        const at = count * 4 + corner;
        const across = (cx * w) / 2;
        const along = (cy * h) / 2;
        if (face) {
          position.setXYZ(at, x + across, y + UP[1] * along, z + UP[2] * along);
        } else {
          position.setXYZ(at, x + across * cos - along * sin, y, z - across * sin - along * cos);
        }
        const right = cx > 0 ? part[1] : part[0];
        uv.setXY(at, u + INSET + size * right, v + INSET + size * ((cy + 1) / 2));
        color.setXYZW(at, colour.r, colour.g, colour.b, alpha);
      });
      count++;
    },
    end() {
      for (const attribute of [position, uv, color]) {
        attribute.clearUpdateRanges();
        attribute.addUpdateRange(0, count * 4 * attribute.itemSize);
        attribute.needsUpdate = true;
      }
      geometry.setDrawRange(0, count * 6);
      mesh.visible = count > 0;
    },
    dispose() {
      geometry.dispose();
      material.dispose();
      texture.dispose();
    },
  };
}
