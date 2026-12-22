// Soft-toy models for the fireflies sketch, built with the modelling kit of Pip's Pocket Forts.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { blob, tube, limb, spike } from './lib/animal-geo.js';
import { buildSpeciesModel } from './lib/animal-models.js';
import { RIG_SPECS } from './lib/animal-rig-data.js';
import { createOutlineMaterial } from './lib/materials.js';

export const INK = '#173f45';
const skin = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 });
const ink = createOutlineMaterial({ thickness: 0.026 });
const inkThin = createOutlineMaterial({ thickness: 0.013 });
const C = (h) => new THREE.Color(h);
const dark = (h, k = 0.72) => `#${C(h).multiplyScalar(k).getHexString()}`;
const light = (h, k = 0.3) => `#${C(h).lerp(C('#ffffff'), k).getHexString()}`;
export const soft = (h) => ({ dark: dark(h, 0.78), light: light(h, 0.12) });

function paintFlat(g, color) {
  const c = C(color);
  const n = g.attributes.position.count;
  const a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  return g;
}
export function mesh(geos, { line = ink, cast = true } = {}) {
  const flat = geos.map((g) => { const c = g.index ? g.toNonIndexed() : g; c.deleteAttribute('uv'); return c; });
  const m = new THREE.Mesh(mergeGeometries(flat, false), skin);
  m.castShadow = cast;
  m.receiveShadow = true;
  if (line) m.add(new THREE.Mesh(m.geometry, line));
  return m;
}
const B = (c, r, color, extra = {}) => blob({ c, r, seg: [16, 11], ...extra }, typeof color === 'string' ? soft(color) : color);
const flatBall = (c, r, color) => blob({ c, r, seg: [10, 7] }, color);
const box = (w, h, d, r, color, at = [0, 0, 0]) => paintFlat(new RoundedBoxGeometry(w, h, d, 3, r).translate(...at), color);
const cyl = (r1, r2, h, color, at = [0, 0, 0], n = 28) => paintFlat(new THREE.CylinderGeometry(r1, r2, h, n).translate(...at), color);
const both = (fn) => [fn(1), fn(-1)].flat();
/** Big eyes that also read from above. */
const eyes = (x, y, z, r) => both((s) => [
  flatBall([x * s, y, z], [r, r, r * 0.8], '#ffffff'),
  flatBall([x * s * 1.02, y + r * 0.25, z + r * 0.42], [r * 0.62, r * 0.66, r * 0.55], INK),
  flatBall([x * s + r * 0.2, y + r * 0.62, z + r * 0.78], [r * 0.2, r * 0.2, r * 0.18], '#ffffff'),
]);

// ---- animals from Pocket Forts ------------------------------------------------
const FUR = {
  fox: { fur: '#ec7c32', furDark: '#b34f16', cream: '#fff6de', blush: '#ffbfb0', detail: '#7fc468' },
  rabbit: { fur: '#d9d0ea', furDark: '#9c8ec0', cream: '#fff8e8', blush: '#ffaec2', detail: '#ff8a3d' },
};
export function animal(species, accent, { hat = true } = {}) {
  const spec = RIG_SPECS[species];
  const built = buildSpeciesModel(species, spec, new Map(spec.parts.map((p, i) => [p.name, i])), FUR[species], 'high');
  const flat = (entries) => mergeGeometries(entries.flatMap((e) => e.geos).map((g) => { const c = g.index ? g.toNonIndexed() : g.clone(); c.deleteAttribute('uv'); return c; }), false);
  const g = new THREE.Group();
  const body = new THREE.Mesh(flat(built.body), skin);
  const extra = flat(hat ? built.accent : built.accent.map((e) => ({ ...e, geos: e.geos.slice(0, -2) })));
  paintFlat(extra, accent);
  const more = new THREE.Mesh(extra, skin);
  for (const m of [body, more]) { m.castShadow = true; m.add(new THREE.Mesh(m.geometry, inkThin)); g.add(m); }
  return g;
}
export const pip = () => animal('fox', '#19b8d0', { hat: false });

// ---- things in the night --------------------------------------------------------
export function daisy(color = '#ffffff') {
  return mesh([...Array.from({ length: 7 }, (_, k) => blob({ c: [Math.cos(k * 0.9) * 0.15, 0.1, Math.sin(k * 0.9) * 0.15], r: [0.11, 0.035, 0.07], seg: [8, 5], rot: [0, -k * 0.9, 0] }, color)), flatBall([0, 0.13, 0], [0.09, 0.06, 0.09], '#ffc53d')], { line: inkThin, cast: false });
}

// ---- 2. moles, mouse, burrow ------------------------------------------------------
export function stone(r, seed = 0, color = '#a99bb0', gem = '#4fe0d0') {
  const wob = (v, u) => { const k = 1 + 0.09 * Math.sin(u.x * 4 + seed) + 0.08 * Math.cos(u.z * 5 + seed * 2); v.x *= k; v.z *= k; };
  const list = [blob({ c: [0, r * 0.35, 0], r: [r, r * 0.62, r * 0.94], seg: [15, 10], shape: wob }, { dark: dark(color, 0.66), light: light(color, 0.18) })];
  if (gem) for (const [a, k] of [[0.5, 1], [1.3, 0.75], [-0.2, 0.6]]) list.push(spike({ at: [Math.sin(a + seed) * r * 0.3, r * 0.85, Math.cos(a + seed) * r * 0.3], dir: [Math.sin(a + seed) * 0.5, 1, Math.cos(a + seed) * 0.5], length: r * 0.62 * k, radius: r * 0.17 * k, radial: 5, base: gem, tip: '#eaffff' }));
  return mesh(list);
}

let glowTex = null;
export const texture = () => { glow('#fff', 1); return glowTex; };
export function glow(color, size, opacity = 0.8) {
  if (!glowTex) {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const x = c.getContext('2d'); const g = x.createRadialGradient(64, 64, 0, 64, 64, 61);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.18, 'rgba(255,255,255,.62)'); g.addColorStop(0.5, 'rgba(255,255,255,.16)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    glowTex = new THREE.CanvasTexture(c);
  }
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false }));
  s.scale.setScalar(size);
  return s;
}
export function firefly(color) {
  const g = new THREE.Group();
  const tail = new THREE.Mesh(blob({ c: [0, 0.3, -0.36], r: [0.25, 0.24, 0.32], seg: [16, 11] }, '#ffffff'), new THREE.MeshBasicMaterial({ color: light(color, 0.08) }));
  tail.add(new THREE.Mesh(tail.geometry, ink));
  g.add(tail, mesh([
    B([0, 0.32, 0], [0.22, 0.2, 0.24], '#8d82b8'), B([0, 0.38, 0.32], [0.26, 0.24, 0.23], '#b3a8dc'), ...eyes(0.12, 0.47, 0.46, 0.09),
    ...both((s) => tube({ path: [[0.08 * s, 0.56, 0.38], [0.14 * s, 0.74, 0.46], [0.24 * s, 0.78, 0.58]], steps: 6, ring: 6, radius: () => 0.022, color: (t, th, o) => o.set('#8d82b8') })),
    ...both((s) => flatBall([0.25 * s, 0.78, 0.6], [0.05, 0.05, 0.05], color)),
  ]));
  const wingMat = new THREE.MeshBasicMaterial({ color: '#dff4ff', transparent: true, opacity: 0.62, depthWrite: false });
  g.userData.wings = [1, -1].map((s) => { const w = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8).scale(0.3, 0.02, 0.17).translate(0.28 * s, 0, 0), wingMat); w.position.set(0.06 * s, 0.52, -0.02); w.rotation.y = 0.5 * s; g.add(w); return w; });
  const halo = glow(color, 2.6, 0.85); halo.position.set(0, 0.35, -0.36); g.add(halo);
  return g;
}
/** Lantern on a stump. Its two halves show which lights it needs. */
export function lantern(a, b, mix) {
  const g = new THREE.Group();
  const half = (color, start) => {
    const m = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.8, 28, 1, start, Math.PI).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.75, depthWrite: false }));
    m.position.y = 0.025; g.add(m); return m;
  };
  const rings = [half(a, Math.PI / 2), half(b, -Math.PI / 2)];
  const glass = (color, s) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.42, 20, 14, s > 0 ? -Math.PI / 2 : Math.PI / 2, Math.PI).scale(1, 1.1, 1), new THREE.MeshBasicMaterial({ color: C('#56648c').lerp(C(color), 0.22), side: THREE.DoubleSide }));
    m.position.y = 0.78; m.userData.color = color; m.userData.off = m.material.color.clone(); g.add(m); return m;
  };
  const panes = [glass(a, 1), glass(b, -1)];
  const hull = new THREE.Mesh(new THREE.SphereGeometry(0.42, 20, 14).scale(1, 1.1, 1).translate(0, 0.78, 0), ink); g.add(hull);
  g.add(mesh([cyl(0.36, 0.42, 0.3, '#8a6a4f', [0, 0.15, 0]), cyl(0.3, 0.3, 0.02, '#c9a27a', [0, 0.31, 0]), cyl(0.12, 0.2, 0.12, '#d9a441', [0, 1.24, 0]), cyl(0.27, 0.22, 0.09, '#d9a441', [0, 0.36, 0]),
    paintFlat(new THREE.TorusGeometry(0.12, 0.03, 6, 16).translate(0, 1.4, 0), '#d9a441')]));
  const halo = glow(mix, 5.4, 0); halo.position.y = 0.8; g.add(halo);
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(6, 6).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: glowTex, color: mix, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
  pool.position.y = 0.02; g.add(pool);
  return { group: g, rings, panes, halo, pool, mix, warm: [0, 0], lit: false };
}
export function bush(r, color = '#2f7a6b', berries = '#ff8fb0') {
  return mesh([B([0, r * 0.75, 0], [r * 0.86, r * 0.82, r * 0.86], color), B([-r * 0.55, r * 0.5, r * 0.25], [r * 0.55, r * 0.52, r * 0.55], color), B([r * 0.55, r * 0.48, r * 0.2], [r * 0.56, r * 0.5, r * 0.56], color), B([0.05, r * 0.42, r * 0.55], [r * 0.5, r * 0.42, r * 0.46], light(color, 0.08)),
    ...[[0.2, 1.4, 0.45], [-0.45, 1.05, 0.55], [0.6, 0.95, 0.5], [-0.05, 0.85, 0.95]].map(([x, y, z]) => flatBall([x * r, y * r, z * r], [0.08, 0.08, 0.08], berries))]);
}
export function mushroom(s = 1, cap = '#ff7f8e') {
  const m = mesh([cyl(0.12, 0.16, 0.36, '#fff1dc', [0, 0.18, 0], 16), blob({ c: [0, 0.36, 0], r: [0.34, 0.26, 0.34], seg: [18, 10], shape: (v) => { if (v.y < 0) v.y *= 0.15; } }, soft(cap)),
    ...[[0, 0.62, 0], [0.2, 0.53, 0.1], [-0.17, 0.53, 0.14], [0.02, 0.52, -0.2]].map((c) => flatBall(c, [0.06, 0.03, 0.06], '#fffdf6'))]);
  m.scale.setScalar(s); return m;
}

/** A hedgehog in its nest, with a nightcap. Its eyes open when there is too much light. */
export function sleeper() {
  const g = new THREE.Group(); const spikes = [];
  for (let r = 0; r < 4; r++) for (let i = 0; i < 7 + r * 2; i++) {
    const up = 1.35 - r * 0.33; const a = Math.PI * (0.92 + 1.16 * i / (6 + r * 2)); const d = [Math.cos(a) * Math.cos(up), Math.sin(up), Math.sin(a) * Math.cos(up)];
    spikes.push(spike({ at: [d[0] * 0.5, 0.3 + d[1] * 0.36, d[2] * 0.52 - 0.06], dir: d, length: 0.3, radius: 0.085, radial: 5, base: '#7a5a45', tip: '#e8cfae' }));
  }
  const nest = mesh([paintFlat(new THREE.TorusGeometry(0.72, 0.17, 8, 26).rotateX(-Math.PI / 2).translate(0, 0.1, 0), '#a5763f'), cyl(0.7, 0.7, 0.05, '#d3a65f', [0, 0.05, 0])]);
  const body = mesh([B([0, 0.36, -0.06], [0.52, 0.4, 0.5], '#8a6650'), B([0, 0.32, 0.36], [0.34, 0.27, 0.26], '#f0cfa8'), flatBall([0, 0.36, 0.63], [0.075, 0.065, 0.065], INK), ...both((s) => flatBall([0.21 * s, 0.27, 0.55], [0.06, 0.04, 0.04], '#ff9f9f')), ...spikes,
    B([0.08, 0.72, 0.2], [0.3, 0.12, 0.24], '#ff7fa0'), B([0.22, 0.84, 0.12], [0.2, 0.17, 0.16], '#ff7fa0'), flatBall([0.42, 0.88, 0.08], [0.09, 0.09, 0.09], '#fffdf6')]);
  const shut = mesh(both((s) => tube({ path: [[0.06 * s, 0.46, 0.55], [0.13 * s, 0.415, 0.585], [0.21 * s, 0.46, 0.52]], steps: 6, ring: 5, radius: () => 0.022, color: (q, th, o) => o.set(INK) })), { line: null, cast: false });
  const wide = mesh(eyes(0.14, 0.47, 0.5, 0.115), { line: null, cast: false }); wide.visible = false;
  g.add(nest, body, shut, wide); g.userData = { body, shut, wide }; return g;
}
/** A flower that paints a light in its own colour. */
export function flower(color) {
  const g = new THREE.Group();
  g.add(mesh([...Array.from({ length: 7 }, (_, i) => { const a = i / 7 * 6.283; return blob({ c: [Math.cos(a) * 0.42, 0.16, Math.sin(a) * 0.42], r: [0.27, 0.09, 0.27], seg: [12, 8] }, soft(color)); }), flatBall([0, 0.22, 0], [0.24, 0.13, 0.24], '#fff3b8'), ...both((s) => blob({ c: [0.6 * s, 0.05, 0.34], r: [0.3, 0.05, 0.17], seg: [10, 6] }, soft('#4fae6a')))]));
  const h = glow(color, 3, 0.5); h.position.y = 0.4; g.add(h); return g;
}
export function fir(r, snow = true) {
  const list = [cyl(0.14, 0.18, 0.4, '#8a5a3c', [0, 0.2, 0], 12)];
  [[1.05, 0.35], [0.82, 0.75], [0.56, 1.12]].forEach(([w, y], i) => { list.push(paintFlat(new THREE.ConeGeometry(w * r * 1.2, 0.72, 16).translate(0, y + 0.3, 0), i % 2 ? '#3f9a86' : '#358a7a')); if (snow) list.push(paintFlat(new THREE.ConeGeometry(w * r * 0.82, 0.5, 16).translate(0, y + 0.43, 0), '#ffffff')); });
  return mesh(list);
}
export function snowman() {
  return mesh([B([0, 0.34, 0], [0.5, 0.42, 0.5], '#f6fbff'), B([0, 0.94, 0], [0.36, 0.34, 0.36], '#ffffff'), ...both((s) => flatBall([0.12 * s, 1.02, 0.31], [0.045, 0.045, 0.04], INK)), spike({ at: [0, 0.94, 0.33], dir: [0, 0, 1], length: 0.3, radius: 0.06, radial: 7, base: '#ff9a3c', tip: '#ff9a3c' }), paintFlat(new THREE.TorusGeometry(0.31, 0.08, 8, 20).rotateX(Math.PI / 2).translate(0, 0.68, 0), '#ff5d6c'), cyl(0.24, 0.26, 0.28, '#3b4a78', [0, 1.36, 0]), cyl(0.38, 0.38, 0.05, '#3b4a78', [0, 1.23, 0])]);
}
export function chimney(r) {
  return mesh([box(r * 1.5, 0.95, r * 1.5, 0.06, '#c9694d', [0, 0.45, 0]), box(r * 1.8, 0.16, r * 1.8, 0.05, '#f3d9bd', [0, 0.96, 0]), cyl(r * 0.36, r * 0.4, 0.3, '#8b4a3b', [r * 0.32, 1.15, 0], 16), cyl(r * 0.36, r * 0.4, 0.22, '#8b4a3b', [-r * 0.36, 1.12, 0], 16)]);
}
export function crystal(r, color, seed = 0) {
  const list = [blob({ c: [0, 0.1, 0], r: [r * 0.95, 0.22, r * 0.85], seg: [14, 8] }, soft('#4a5a86'))];
  for (let i = 0; i < 6; i++) { const a = i * 1.05 + seed; const k = i ? 0.45 : 0; list.push(spike({ at: [Math.sin(a) * r * k, 0.12, Math.cos(a) * r * k], dir: [Math.sin(a) * k, 1, Math.cos(a) * k], length: r * (i ? 1.2 + 0.3 * Math.sin(i * 5 + seed) : 1.9), radius: r * (i ? 0.24 : 0.34), radial: 6, base: color, tip: '#ffffff' })); }
  return mesh(list);
}
export function puff(r, color = '#ffffff') { return mesh([B([0, r * 0.5, 0], [r * 0.8, r * 0.62, r * 0.7], color), B([-r * 0.62, r * 0.32, r * 0.1], [r * 0.52, r * 0.4, r * 0.5], color), B([r * 0.62, r * 0.36, r * 0.05], [r * 0.56, r * 0.44, r * 0.52], color), B([0.1 * r, r * 0.26, r * 0.45], [r * 0.6, r * 0.3, r * 0.4], color)]); }
export function lily(r, bloom) {
  const pad = new THREE.CylinderGeometry(r, r * 0.96, 0.07, 26, 1, false, 0.35, 5.6).translate(0, 0.04, 0);
  const list = [paintFlat(pad, '#58b368')];
  if (bloom) { for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; list.push(blob({ c: [Math.cos(a) * 0.2, 0.2, Math.sin(a) * 0.2], r: [0.15, 0.13, 0.15], seg: [9, 7] }, soft(bloom))); } list.push(flatBall([0, 0.27, 0], [0.12, 0.1, 0.12], '#ffe27a')); }
  return mesh(list);
}
export function reed() { return mesh([[-0.18, 1.1], [0, 1.45], [0.17, 0.95]].flatMap(([x, h], i) => [cyl(0.03, 0.04, h, '#4e9a5e', [x, h / 2, i * 0.09], 7), cyl(0.085, 0.085, 0.36, '#8a5a3c', [x, h, i * 0.09], 10)])); }
export function shell(color) { return mesh([blob({ c: [0, 0.08, 0], r: [0.24, 0.12, 0.2], seg: [14, 8], shape: (v, u) => { const k = 1 + 0.12 * Math.sin(Math.atan2(u.z, u.x) * 9); v.x *= k; v.z *= k; } }, soft(color))]); }
export function palm() {
  const list = [tube({ path: [[0, 0, 0], [0.12, 0.8, 0], [0.34, 1.6, 0.05]], steps: 8, ring: 9, radius: () => 0.13, color: (q, th, o) => o.set('#a8754a') })];
  for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283; list.push(blob({ c: [0.34 + Math.cos(a) * 0.62, 1.62, 0.05 + Math.sin(a) * 0.62], r: [0.62, 0.07, 0.17], seg: [12, 6], rot: [0, -a, 0] }, soft('#3fa277'))); }
  return mesh(list);
}
export function skylight() { return mesh([box(1.1, 0.14, 1.3, 0.05, '#7a4a3a', [0, 0.06, 0]), box(0.42, 0.1, 0.52, 0.03, '#ffd76a', [-0.25, 0.12, -0.3]), box(0.42, 0.1, 0.52, 0.03, '#ffe08a', [0.25, 0.12, -0.3]), box(0.42, 0.1, 0.52, 0.03, '#ffe08a', [-0.25, 0.12, 0.3]), box(0.42, 0.1, 0.52, 0.03, '#ffc94f', [0.25, 0.12, 0.3])]); }

export function raft() { return mesh([...[-0.6, -0.2, 0.2, 0.6].map((x) => paintFlat(new THREE.CapsuleGeometry(0.19, 1.3, 4, 10).rotateX(Math.PI / 2).translate(x, 0.05, 0), '#b98452')), box(1.7, 0.08, 0.14, 0.03, '#8f6038', [0, 0.24, -0.4]), box(1.7, 0.08, 0.14, 0.03, '#8f6038', [0, 0.24, 0.45])]); }
