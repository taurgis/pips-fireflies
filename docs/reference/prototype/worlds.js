// Eight places in one night. They differ in colour, brightness, ground and what stands around.
// `page` is the colour behind the board, `glow` how strongly light shows on that ground.
import * as THREE from 'three';
import * as M from './models.js';

const put = (g, m, x, z, s = 1, turn = 0) => { m.position.set(x, m.position.y, z); m.scale.multiplyScalar(s); m.rotation.y += turn; g.add(m); return m; };
const plane = (w, h, mat, y = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h).rotateX(-Math.PI / 2), mat); m.position.y = y; m.receiveShadow = true; return m; };
const dice = (seed) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
/** A tile that repeats without a seam: everything drawn near an edge is drawn on the other side too. */
function ground(size, base, fn, seed = 41) {
  const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d'); const rnd = dice(seed);
  x.fillStyle = base; x.fillRect(0, 0, size, size);
  const round = (px, py, r, draw) => { for (const ox of [-size, 0, size]) for (const oy of [-size, 0, size]) { if (px + ox < -r || px + ox > size + r || py + oy < -r || py + oy > size + r) continue; x.save(); x.translate(px + ox, py + oy); draw(x); x.restore(); } };
  fn(x, rnd, round, size);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; t.repeat.set(34 / 17, 34 / 17); return t;
}
const blots = (colors, n, r = 90) => (x, rnd, round, s) => { for (let i = 0; i < n; i++) { const w = r * (0.4 + rnd()); const h = w * 0.5; const a = rnd() * 3; round(rnd() * s, rnd() * s, w, (c) => { c.fillStyle = colors[i % colors.length]; c.rotate(a); c.beginPath(); c.ellipse(0, 0, w, h, 0, 0, 7); c.fill(); }); } };
const tufts = (color, n) => (x, rnd, round, s) => { for (let i = 0; i < n; i++) round(rnd() * s, rnd() * s, 20, (c) => { c.strokeStyle = color; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(-5, 0); c.lineTo(-8, -12); c.moveTo(0, 0); c.lineTo(0, -16); c.moveTo(5, 0); c.lineTo(9, -11); c.stroke(); }); };
const specks = (colors, n, r) => (x, rnd, round, s) => { for (let i = 0; i < n; i++) { const q = r * (0.5 + rnd()); round(rnd() * s, rnd() * s, q, (c) => { c.fillStyle = colors[i % colors.length]; c.beginPath(); c.arc(0, 0, q, 0, 7); c.fill(); }); } };
const waves = (color, n) => (x, rnd, round, s) => { for (let i = 0; i < n; i++) { const w = 40 + rnd() * 90; round(rnd() * s, rnd() * s, w + 20, (c) => { c.strokeStyle = color; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(-w, 0); c.bezierCurveTo(-w / 2, -14, -w / 3, 12, 0, 0); c.bezierCurveTo(w / 3, -12, w / 2, 14, w, 0); c.stroke(); }); } };
const tiles = (light, dark) => (x, rnd, round, s) => { const n = 12; const w = s / n; for (let j = 0; j < n; j++) for (let i = -1; i <= n; i++) { const px = (i + (j % 2) / 2) * w; const k = rnd(); x.fillStyle = k > 0.75 ? light : k < 0.2 ? dark : 'rgba(0,0,0,0)'; x.fillRect(px, j * w, w, w); x.strokeStyle = 'rgba(74,26,30,.55)'; x.lineWidth = 6; x.beginPath(); x.moveTo(px, j * w); x.lineTo(px, (j + 0.55) * w); x.quadraticCurveTo(px + w / 2, (j + 1.3) * w, px + w, (j + 0.55) * w); x.stroke(); } };
const all = (...f) => (...a) => f.forEach((q) => q(...a));

/** Where things stand around the board, near ones first. */
const RIM = [[-5.5, -4.4], [5.5, -2.6], [-5.6, 0.7], [5.6, 2.3], [-5.5, 4.9], [5.4, 5.9], [3.3, -6.7], [-3.5, -6.8], [8.2, -5], [-8.4, -2], [-8.6, 3.6], [8.6, -0.4], [8.5, 5.4], [-8.3, 7]];
const SMALL = [[-4.45, 2.8], [4.45, -4.7], [-4.5, -2.4], [4.5, 4.4], [4.45, 0.3], [-1.9, -5.9], [2, -6]];
const PLACES = {
  tuin: { name: 'De tuin', page: '#47936a', lights: ['#ffe3c4', '#4f7f8a', 1.7, '#ffbd85', 1.25], glow: 0.8,
    ground: ['#57a873', all(blots(['rgba(65,138,98,.4)', 'rgba(126,190,120,.4)'], 90), blots(['rgba(150,214,226,.75)'], 7, 70), tufts('rgba(40,110,84,.55)', 380), specks(['#ffd9ee', '#fff2b8', '#ffffff'], 70, 5))],
    rock: (r, i) => M.bush(r, i % 2 ? '#3f9c6c' : '#4aa868', '#ff8fb0'), rim: (i) => M.bush(1.25, ['#3c8f66', '#4a9d5f', '#327f66'][i % 3], i % 2 ? '#ffd23e' : '#ff8fb0'), small: (i) => [M.daisy(['#ffd3e4', '#ffffff', '#ffe9a8'][i % 3]), 1.7] },
  vijver: { name: 'De vijver', page: '#1c93a6', lights: ['#d6fbff', '#1f6f8f', 1.65, '#dff4ff', 1.1], glow: 0.9,
    ground: ['#25a5b5', all(blots(['rgba(22,132,156,.45)', 'rgba(84,204,204,.32)'], 70, 120), waves('rgba(190,250,246,.5)', 80))],
    rock: (r, i) => M.stone(r, i + 1, '#8fa6b8', null), rim: (i) => (i % 3 === 2 ? M.reed() : M.lily(1.05, i % 2 ? '#ff9fcb' : null)), rimS: (i) => (i % 3 === 2 ? 1.5 : 1.1), small: (i) => (i % 2 ? [M.lily(0.5, '#ffd3ec'), 1] : [M.lily(0.62), 1]) },
  bos: { name: 'Paddenstoelenbos', page: '#46306f', lights: ['#d9c4ff', '#4a2f86', 1.45, '#ffc7f0', 0.95], glow: 1,
    ground: ['#563c86', all(blots(['rgba(66,42,112,.55)', 'rgba(124,84,164,.4)'], 100), tufts('rgba(150,110,200,.5)', 260), specks(['#7ff0dd', '#ff9fe0'], 70, 5))],
    rock: (r) => M.mushroom(r * 2.5, '#ff6fa5'), rim: (i) => M.mushroom(3.3, ['#ff6fa5', '#38cfc0', '#ffb14a', '#a78bff'][i % 4]), rimGlow: ['#ff8fc0', '#5ff0dc', '#ffc56a', '#b9a2ff'], small: (i) => [M.mushroom(1, ['#5fe6d2', '#ffb14a', '#ff8fc0'][i % 3]), 1] },
  strand: { name: 'Het strand', page: '#d9b98a', lights: ['#fff0d2', '#7f8fc0', 1.5, '#fff0d8', 1.0], glow: 0.55,
    ground: ['#e2c594', all(blots(['rgba(206,170,120,.45)', 'rgba(246,226,184,.5)'], 80), waves('rgba(190,150,104,.4)', 50), specks(['#fff7e4', '#c79a66'], 260, 3))], sea: true,
    rock: (r, i) => M.stone(r, i, '#b8a7a0', null), rim: (i) => (i % 2 ? M.palm() : M.stone(0.9, i, '#b3a3a6', null)), rimS: (i) => (i % 2 ? 1.5 : 1), small: (i) => [M.shell(['#ff9f8f', '#fff0d8', '#c9a2ff'][i % 3]), 1.4] },
  sneeuw: { name: 'De sneeuw', page: '#a3c4ea', lights: ['#f2f8ff', '#86a3dc', 1.6, '#ffffff', 1.0], glow: 0.45,
    ground: ['#bcd7f4', all(blots(['rgba(150,186,228,.5)', 'rgba(238,247,255,.75)'], 90), specks(['#ffffff', '#ffffff', '#d3c8ff'], 170, 5))], aurora: true,
    rock: (r, i) => (i % 2 ? M.snowman() : M.fir(r)), rim: (i) => M.fir(1.15), rimS: (i) => 1.15 + (i % 3) * 0.2, small: (i) => [M.stone(0.42, i, '#ffffff', null), 1] },
  daken: { name: 'De daken', page: '#8e3f45', lights: ['#ffd9b8', '#5a3a78', 1.4, '#ffd2a0', 1.05], glow: 0.9,
    ground: ['#b4564c', tiles('rgba(214,116,86,.75)', 'rgba(140,58,66,.6)')],
    rock: (r) => M.chimney(r), rim: (i) => (i % 2 ? M.chimney(0.9) : M.skylight()), rimS: (i) => (i % 2 ? 1.1 : 1.25), rimGlow: ['#ffcf6a', null], small: (i) => [M.skylight(), 0.55], noTurn: true },
  grot: { name: 'De kristalgrot', page: '#1b2a4c', lights: ['#bcd8ff', '#2b2f70', 1.25, '#bff4ff', 0.9], glow: 1,
    ground: ['#263a63', all(blots(['rgba(24,36,72,.6)', 'rgba(58,92,140,.45)'], 110), specks(['#6ff0ff', '#ff9ff0', '#ffffff'], 90, 4))],
    rock: (r, i) => M.crystal(r, i % 2 ? '#ff7fd6' : '#4fe3f0', i), rim: (i) => M.crystal(1.15, ['#4fe3f0', '#ff7fd6', '#9b8bff'][i % 3], i), rimGlow: ['#5fe9f5', '#ff8fdc', '#a99bff'], small: (i) => [M.crystal(0.42, ['#ffd76a', '#4fe3f0', '#ff7fd6'][i % 3], i), 1] },
  wolken: { name: 'De wolken', page: '#ffb7a0', lights: ['#fff3e0', '#d987b8', 1.75, '#ffd79a', 1.35], glow: 0.5,
    ground: ['#ffc6a8', all(blots(['rgba(255,226,190,.7)', 'rgba(248,160,170,.42)', 'rgba(255,240,214,.6)'], 80, 130), specks(['#fffbe8'], 40, 6))], sun: true,
    rock: (r) => M.puff(r * 1.1), rim: (i) => M.puff(1.4, i % 2 ? '#fff6ee' : '#ffe0dc'), small: (i) => [M.puff(0.45, '#fffaf2'), 1] },
};
export const placeOf = (level) => PLACES[level.place];

const soft = (color, w, h, o, add = false) => { const m = plane(w, h, new THREE.MeshBasicMaterial({ map: M.texture(), color, transparent: true, opacity: o, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending })); m.receiveShadow = false; return m; };
export function build(level) {
  const P = placeOf(level); const g = new THREE.Group();
  g.add(plane(34, 34, new THREE.MeshStandardMaterial({ map: ground(1024, ...P.ground) }), 0));
  const clear = soft('#ffffff', level.w + 6, level.h + 6, 0.2); clear.position.y = 0.006; g.add(clear); // a lighter clearing: here the lights can fly
  if (P.sea) { // the surf glows along the upper edge
    const s = new THREE.Shape(); s.moveTo(-17, 12); for (let i = 0; i <= 60; i++) s.lineTo(-17 + i * 34 / 60, Math.sin(i * 0.9) * 0.22 + Math.sin(i * 0.37) * 0.2); s.lineTo(17, 12);
    const sea = (c, dz, y) => { const m = new THREE.Mesh(new THREE.ShapeGeometry(s).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: c })); m.position.set(0, y, dz); g.add(m); };
    sea('#f4fffb', -5.05, 0.007); sea('#69e6e6', -5.22, 0.008); sea('#2f8fc0', -5.75, 0.009);
  }
  if (P.aurora) for (const [x, z, c, w, t] of [[-3.4, -5.4, '#6ff0c0', 12, 0.2], [3.6, -6.1, '#c79bff', 12, -0.16], [0, -4.3, '#7fd8ff', 15, 0.05], [2, 6.5, '#ff9fe0', 13, 0.12]]) { const m = soft(c, w, 3.6, 0.55); m.position.set(x, 0.007, z); m.rotation.y = t; g.add(m); }
  if (P.sun) { const m = soft('#fff3b0', 22, 14, 0.95); m.position.set(0, 0.007, -7.6); g.add(m); }
  level.rocks.forEach(([x, z, r], i) => put(g, P.rock(r, i), x, z));
  RIM.forEach(([x, z], i) => { if (P.sea && z < -4) return; put(g, P.rim(i), x, z, P.rimS?.(i) ?? 1, P.noTurn ? 0 : i * 1.3); const c = P.rimGlow?.[i % P.rimGlow.length]; if (c && i < 8) { const q = M.glow(c, 4, 0.4); q.position.set(x, 1, z); g.add(q); } });
  SMALL.forEach(([x, z], i) => { if (P.sea && z < -4) return; const [m, s] = P.small(i); put(g, m, x, z, s, P.noTurn ? 0 : i * 0.9); });
  if (P.sea || level.place === 'vijver') put(g, M.raft(), 0, -6.2);
  return { group: g, pip: [0, -6.25], place: P };
}
