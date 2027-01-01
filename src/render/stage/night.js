/**
 * @file The night air round Pip on the start screen: motes that glint, and the soft shade that he sits in.
 */

import { contactShade } from 'pips-engine/look/contact.js';
import { createMotes } from 'pips-engine/look/motes.js';
import { TILT } from './layout.js';

/** In Pip's units from his feet. */
const MOTES = { count: 70, size: 0.042, alpha: 1, box: [[-3.2, 6], [0.1, 2.9], [-1.6, 1.2]], colour: '#ffe58a', add: true, blink: 0.95, drift: 0.7, order: 20 };
/** How strong a firefly's pool of light lies. Less on wood and tiles, or the raft outshines Play, and on white cloud. */
const POOL = { pond: 0.2, roofs: 0.3, clouds: 0.22 };
export const poolAlpha = (ground) => POOL[ground] ?? 0.5;

/** How far a mote strays from its spot, its own size with it, in Pip's units: to the side, up, and to the front. */
const STRAY = { x: 0.95, y: 0.31, z: 0.21 };

/**
 * Puts out the motes that could ever pass behind the name: white letters have to stay easy to read.
 * @param {ReturnType<typeof createMotes>} air
 * @param {{ x: number, y: number, unit: number }} at
 * @param {{ x: number, y: number, width: number, height: number }|null} name on a canvas of this size
 * @param {{ width: number, height: number }} canvas
 */
function clearName(air, at, name, canvas) {
  const { geometry } = air.mesh;
  const spot = geometry.getAttribute('spot');
  const more = /** @type {any} */ (geometry.getAttribute('more'));
  const full = (more.full ??= Float32Array.from({ length: more.count }, (_, i) => more.getY(i)));
  const [sin, cos] = [Math.sin(TILT), Math.cos(TILT)];
  for (let i = 0; i < more.count; i++) {
    const x = at.x + spot.getX(i) * at.unit + canvas.width / 2;
    const y = canvas.height / 2 - ((at.y + spot.getY(i) * at.unit) * cos - spot.getZ(i) * at.unit * sin);
    const [dx, dy] = [STRAY.x * at.unit, (STRAY.y * cos + STRAY.z * sin) * at.unit];
    const behind = name && x + dx > name.x && x - dx < name.x + name.width && y + dy > name.y && y - dy < name.y + name.height;
    more.setY(i, behind ? 0 : full[i]);
  }
  more.needsUpdate = true;
}

export function createNight() {
  const air = createMotes(MOTES);
  let cleared = '';
  // The land behind him is a picture without depth.
  const shade = contactShade({ depthTest: false, around: 16, dark: 0.92, lean: [0.12, 0] });
  // Laid on the picture of the ground before Pip is drawn, or it would darken his paws.
  const paint = /** @type {import('three').MeshBasicMaterial} */ (shade.material).clone();
  paint.transparent = false;
  shade.material = paint;
  shade.renderOrder = -1;
  air.mesh.visible = false;
  shade.visible = false;
  return {
    nodes: [air.mesh, shade],
    /**
     * @param {{ x: number, y: number, unit: number }|null} at Pip's feet; null where no place is round him
     * @param {{ time: number, calm: boolean, frugal: boolean, name: {x:number, y:number, width:number, height:number}|null,
     *   width: number, height: number }} [now] `name`: where the name stands on the canvas
     */
    place(at, now) {
      shade.visible = Boolean(at);
      air.mesh.visible = Boolean(at) && !now?.frugal;
      if (!at || !now) return;
      // Under his paws, the one held forward too.
      shade.position.set(at.x + at.unit * 0.04, at.y + 0.5, at.unit * 0.14);
      shade.scale.set(at.unit * 0.74, 1, at.unit * 0.72);
      air.mesh.position.set(at.x, at.y, 0);
      air.mesh.scale.setScalar(at.unit);
      const key = JSON.stringify([at, now.name, now.width, now.height]);
      if (key !== cleared) {
        cleared = key;
        clearName(air, at, now.name, now);
      }
      air.update(now.time, { calm: now.calm });
    },
    /** The shade's shape is the engine's, shared. */
    dispose() {
      air.dispose();
      paint.dispose();
      shade.removeFromParent();
    },
  };
}
