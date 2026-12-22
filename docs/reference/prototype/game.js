// Draws and plays the fireflies. The rules live in rules.js and know nothing of this.
import * as THREE from 'three';
import { installToonShading } from './lib/materials.js';
import * as M from './models.js';
import { build, placeOf } from './worlds.js';
import { LEVELS } from './levels.js';
import * as R from './rules.js';
import { extend, smooth, length, lengths, at, dist } from './path.js';
import { Line } from './line.js';
import { sfx, wake, toggle } from './sound.js';

installToonShading();
const $ = (id) => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const HUE = { geel: '#ffd23e', blauw: '#4aa8ff', rood: '#ff5d6c' };
const MIX = { 'blauw+geel': '#66f08a', 'geel+rood': '#ff9d3c', 'blauw+rood': '#c58bff' };
const NAME = { geel: 'Geel', blauw: 'Blauw', rood: 'Rood' };
// Every colour has its own shape, so nobody needs to see colours to play.
const SHAPE = { geel: 'M12 2.6l2.8 6 6.6.8-4.9 4.5 1.3 6.5L12 17.2l-5.8 3.2 1.3-6.5L2.6 9.4l6.6-.8z', blauw: 'M12 2.2c4 5.4 6.6 8.6 6.6 12.2a6.6 6.6 0 0 1-13.2 0C5.4 10.800 8 7.600 12 2.200z', rood: 'M12 20.600C5.500 15.800 2.800 12.500 2.800 8.900a4.700 4.700 0 0 1 9.200-1.500 4.700 4.700 0 0 1 9.200 1.500c0 3.600-2.700 6.900-9.200 11.700z' };
const icon = (c) => `<i class="shape" style="--c:${HUE[c]}"><svg viewBox="0 0 24 24"><path d="${SHAPE[c]}"/></svg></i>`;

// ---- renderer --------------------------------------------------------------
const cv = $('scene');
const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
const camera = new THREE.OrthographicCamera(-5, 5, 5, -5, 0.1, 90);
const TILT = THREE.MathUtils.degToRad(63);
camera.position.set(0, Math.sin(TILT) * 34, Math.cos(TILT) * 34); camera.lookAt(0, 0, 0); camera.updateMatrixWorld();

let G = null;
const tweens = new Set();
const tween = (seconds, fn, then) => { const t = { t: 0, seconds, fn, then }; tweens.add(t); return t; };
const ease = (k) => k * k * (3 - 2 * k);
const say = (t) => { $('line').textContent = t; };

function fit() {
  if (!G || !cv.clientWidth) return;
  const vw = cv.clientWidth; const vh = cv.clientHeight; renderer.setSize(vw, vh, false);
  const top = $('bar').getBoundingClientRect().bottom + 4; const bottom = $('dock').getBoundingClientRect().top - 6;
  const side = vw > vh * 1.15; const v = new THREE.Vector3(); const b = new THREE.Box2(); const { w, h } = G.level;
  for (const x of [-w / 2 - 0.15, w / 2 + 0.15]) for (const [y, z] of [[0, h / 2 + 0.25], [1.9, G.world.pip[1]], [0, -h / 2]]) b.expandByPoint(new THREE.Vector2().copy(v.set(x, y, z).applyMatrix4(camera.matrixWorldInverse)));
  const s = b.getSize(new THREE.Vector2()); const m = b.getCenter(new THREE.Vector2());
  const right = side ? vw - $('dock').offsetWidth - 8 : vw; const y1 = side ? vh - 8 : bottom;
  const u = Math.min(right / s.x, (y1 - top) / s.y); const cx = right / 2; const cy = (top + y1) / 2;
  camera.left = m.x - cx / u; camera.right = m.x + (vw - cx) / u; camera.top = m.y + cy / u; camera.bottom = m.y - (vh - cy) / u; camera.updateProjectionMatrix();
}
const toScreen = (x, y, z) => { const v = new THREE.Vector3(x, y, z).project(camera); return [(v.x + 1) / 2 * cv.clientWidth, (1 - v.y) / 2 * cv.clientHeight]; };
const ray = new THREE.Raycaster(); const floor = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
function toBoard(e) {
  const r = cv.getBoundingClientRect(); const v = new THREE.Vector3();
  ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), camera);
  ray.ray.intersectPlane(floor, v); return [v.x, v.z];
}

// ---- opening a level ---------------------------------------------------------------
export function open(n = 0, saved = null) {
  tweens.clear(); G?.scene.traverse((o) => { o.geometry?.dispose?.(); });
  const level = LEVELS[n]; const scene = new THREE.Scene(); const world = build(level); const P = world.place;
  G = { n, level, scene, world, busy: false, won: false, clock: 0, cheer: 0, labels: [], hint: 0 };
  scene.add(world.group); scene.add(new THREE.HemisphereLight(P.lights[0], P.lights[1], P.lights[2]));
  const sun = new THREE.DirectionalLight(P.lights[3], P.lights[4]); sun.position.set(-5, 12, 5); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 9, bottom: -9, near: 1, far: 34 }); sun.shadow.bias = -0.002; scene.add(sun);
  G.pip = M.pip(); G.pip.scale.setScalar(2.1); G.pip.position.set(world.pip[0], 0, world.pip[1]); scene.add(G.pip);
  const bright = P.glow < 0.7; // additive light vanishes on snow and sand, so there it is painted
  const dim = (m, o) => { if (bright) { m.material.blending = THREE.NormalBlending; m.material.opacity *= o; } };
  G.lamps = level.lamps.map((l) => { const L = M.lantern(HUE[l.needs[0]], HUE[l.needs[1]], MIX[[...l.needs].sort().join('+')]); L.group.position.set(l.at[0], 0, l.at[1]); L.rings.forEach((r) => { r.material.opacity = 1; }); dim(L.halo, 1); dim(L.pool, 1); scene.add(L.group); return L; });
  G.nests = (level.sleepers ?? []).map((s) => { const g = M.sleeper(); g.position.set(s.at[0], 0, s.at[1]); scene.add(g); const c = new THREE.Mesh(new THREE.RingGeometry(R.NEST - 0.07, R.NEST, 60).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#fff6dc', transparent: true, opacity: 0.75, depthWrite: false })); c.position.set(s.at[0], 0.014, s.at[1]); scene.add(c); return { g, c, stir: 0 }; });
  for (const f of level.flowers ?? []) { const g = M.flower(HUE[f.color]); g.position.set(f.at[0], 0, f.at[1]); g.children[1] && dim(g.children[1], 1); scene.add(g); }
  G.pieces = level.flies.map((f, i) => {
    const g = new THREE.Group(); const skins = {};
    for (const c of new Set([f.color, ...(level.flowers ?? []).map((x) => x.color)])) { const m = M.firefly(HUE[c]); m.scale.setScalar(1.25); m.visible = c === f.color; m.children.filter((x) => x.isSprite).forEach((x) => dim(x, 0.9)); skins[c] = m; g.add(m); }
    g.position.set(f.at[0], 0.35, f.at[1]); scene.add(g); const line = new Line(); scene.add(line.group);
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.66, 0.8, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: HUE[f.color], transparent: true, depthWrite: false })); ring.position.set(f.at[0], 0.03, f.at[1]); scene.add(ring);
    return { i, at: f.at, color: f.color, g, skins, line, ring, path: null, phase: i * 1.7 };
  });
  G.mark = new THREE.Mesh(new THREE.RingGeometry(0.32, 0.46, 30).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, depthWrite: false })); G.mark.position.y = 0.035; G.mark.renderOrder = 5; G.mark.visible = false; scene.add(G.mark);
  $('game').style.background = P.page; $('name').textContent = P.name; $('count').textContent = `Level ${n + 1} van ${LEVELS.length}`;
  $('prev').disabled = n === 0; $('succ').disabled = n === LEVELS.length - 1; $('meter').hidden = !level.light; $('win').hidden = true;
  // labels: which shapes a lantern wants, and which shape a light has
  $('labels').replaceChildren(); const add = (html, cls, x, z) => { const el = document.createElement('div'); el.className = cls; el.innerHTML = html; $('labels').append(el); G.labels.push({ el, x, z }); return el; };
  G.pieces.forEach((p) => { p.badge = add(icon(p.color), 'badge', p.at[0], p.at[1] + 0.95); });
  G.lamps.forEach((L, k) => { const l = level.lamps[k]; L.label = add(l.needs.map(icon).join(''), 'pair', l.at[0], l.at[1] + 1.02); });
  saved?.forEach((p, i) => { if (p && G.pieces[i]) G.pieces[i].path = p; });
  fit(); refresh(); say(level.first);
}
export const state = () => G && { n: G.n, paths: G.pieces.map((p) => p.path) };
const ready = (p) => !!p.path && length(p.path) > 1;

/** Work out what the lines do, redraw them, and show the night at step s (0 = everyone at home). */
function refresh(live = null) {
  G.sim = R.play(G.level, G.pieces.map((p) => p.path));
  G.pieces.forEach((p, i) => { if (!live || live === p) p.line.set(p.path, G.sim.tracks[i].hues, HUE); });
  $('go').disabled = G.busy || !G.pieces.every(ready); $('go').classList.toggle('pulse', !$('go').disabled && !G.won);
  $('wipe').disabled = G.busy || !G.pieces.some((p) => p.path); $('hint').disabled = G.busy;
  $('prev').disabled = G.busy || G.n === 0; $('succ').disabled = G.busy || G.n === LEVELS.length - 1;
  const p = live ?? null; if (G.level.light) { const left = 1 - (p?.path ? length(p.path) : 0) / G.level.light; $('fill').style.width = `${Math.max(0, left * 100)}%`; $('fill').style.background = HUE[p?.color] ?? '#fff3b8'; $('meter').setAttribute('aria-label', `Nog ${Math.round(left * 100)} procent licht`); }
  if (!G.busy) scene(live ? length(live.path) : 0, live);
}
/** Everyone as far as `s` steps along their own line. This is what flies along with the finger. */
function scene(s, live = null, sounds = false) {
  const { sim, level } = G;
  G.pieces.forEach((p, i) => {
    const t = sim.tracks[i]; const { p: q, dir } = at(t.path, t.len, s); p.g.position.x = q[0]; p.g.position.z = q[1];
    if (s > 0.02 && s < t.end) face(p.g, dir[0], dir[1]); else if (s === 0) p.g.rotation.y = 0;
    const c = R.colourAt(t.hues, s); for (const [k, m] of Object.entries(p.skins)) m.visible = k === c;
  });
  sim.lamps.forEach((l, k) => {
    const L = G.lamps[k]; const lit = l.lit && s >= l.best.s; const was = L.lit;
    l.visits.forEach((v, side) => { L.warm[side] = lit ? 1 : Math.max(0, ...v.map((x) => (s >= x.s ? 1 - (s - x.s) / R.WARM : 0))); });
    L.lit = lit; if (lit && !was) { tween(0.5, (q) => { L.group.scale.setScalar(1 + Math.sin(q * Math.PI) * 0.22); }); if (sounds) sfx.lit(G.count++); }
    L.label.classList.toggle('ok', lit); l.visits.forEach((v, side) => L.label.children[side].classList.toggle('on', lit || L.warm[side] > 0));
  });
  sim.nests.forEach((w, k) => { const N = G.nests[k]; const up = !!w && s >= w.s; if (up && !N.up && sounds) sfx.wake(); N.up = up; N.g.userData.wide.visible = up; N.g.userData.shut.visible = !up; N.c.material.color.set(up ? '#ff5d6c' : '#fff6dc'); });
  if (level.lamps.length) place();
}
function place() { for (const l of G.labels) { const [x, y] = toScreen(l.x, 0, l.z); l.el.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`; } }
function face(g, dx, dz, k = 0.3) { const to = Math.atan2(dx, dz); let d = to - g.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); g.rotation.y += d * k; }

// ---- the finger ---------------------------------------------------------------------
let hold = null;
/** What the finger means: a light (start again), the end of a line (go on), or a line (redo from there). */
function grab(p) {
  let best = null; const offer = (a, d, from) => { if (!best || d < best.d) best = { a, d, from }; };
  for (const a of G.pieces) {
    const d = dist(p, a.at); if (d < 1.15) offer(a, d - 0.25, 0); if (!a.path) continue;
    const e = dist(p, a.path.at(-1)); if (e < 0.95) offer(a, e - 0.2, a.path.length - 1);
    let q = -1; let w = 0.5; a.path.forEach((o, i) => { const x = dist(p, o); if (x < w) { w = x; q = i; } }); if (q > 0) offer(a, w, q);
  }
  return best;
}
cv.addEventListener('pointerdown', (e) => {
  if (!G || G.busy || hold) return; wake(); const p = toBoard(e); const b = grab(p); if (!b) return;
  hold = { ...b, id: e.pointerId, moved: false, start: p }; cv.setPointerCapture?.(e.pointerId); sfx.pick(); G.won = false; $('win').hidden = true; G.mark.visible = false;
});
cv.addEventListener('pointermove', (e) => {
  if (!hold || e.pointerId !== hold.id || !G) return; const { a } = hold; const lv = G.level;
  for (const ev of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) {
    const p = toBoard(ev);
    if (!hold.moved) { if (dist(p, hold.start) < 0.25) continue; hold.moved = true; hold.raw = hold.from ? a.path.slice(0, hold.from + 1) : [a.at.slice()]; }
    const before = hold.raw.length; extend(lv, hold.raw, p); a.path = smooth(lv, hold.raw);
    if (lv.light && length(a.path) > lv.light) { hold.raw.length = Math.max(1, before); a.path = smooth(lv, hold.raw); if (!hold.empty) { hold.empty = true; sfx.empty(); say(`${NAME[a.color]} heeft geen licht meer. Kan het korter?`); } }
  }
  if (hold.moved) refresh(a);
});
function drop(e) {
  if (!hold || e.pointerId !== hold.id) return; const { a, moved, empty } = hold; hold = null; if (!moved) return;
  if (!a.path || a.path.length < 5) a.path = null; const from = a.path ? length(a.path) : 0; const mine = G; G.home = tween(calm ? 0.01 : 0.45, (k) => { if (G === mine && !hold && !G.busy) scene(from * (1 - ease(k))); }, () => { if (G === mine && !hold && !G.busy) scene(0); });
  refresh(a); if (a.path) sfx.ready(); if (empty) return;
  say(G.pieces.every(ready) ? 'Klaar? Druk op Start!' : G.pieces.filter(ready).length === 1 && G.n === 0 ? 'Mooi! Teken nu het andere. Zie je hoe het eerste meevliegt?' : G.level.tip);
}
for (const t of ['pointerup', 'pointercancel']) cv.addEventListener(t, drop);

// ---- playing the night -----------------------------------------------------------------
export function go() {
  if (!G || G.busy || !G.pieces.every(ready)) return; G.busy = true; G.count = 0; G.mark.visible = false; refresh(); scene(0); say('Daar gaan ze!');
  const r = G.sim; const mine = G; G.last = r; let seen = 0; G.pieces.forEach((p) => { p.ring.visible = false; p.badge.hidden = true; });
  tween(r.end / 1.7, (k) => { if (G !== mine) return; const s = k * r.end; while (seen < r.events.length && r.events[seen].s <= s) { const e = r.events[seen++]; if (e.type === 'glow') sfx.warm(e.side); if (e.type === 'paint') sfx.paint(); } scene(Math.max(0.001, s), null, true); }, () => setTimeout(() => { if (G === mine) after(r); }, 900));
}
function after(r) {
  const mine = G;
  if (r.ok) { G.won = true; G.busy = false; G.cheer = 3; sfx.win(); say('Alle lantaarns branden. Wat mooi!'); const last = G.n === LEVELS.length - 1; buttons(); $('go').disabled = true; $('win').hidden = false; $('next').textContent = last ? 'Opnieuw vanaf 1' : 'Volgende'; return; }
  sfx.late();
  if (r.why === 'wake') say('Oei, twee lichtjes tegelijk! De egel is wakker. Laat er eentje omvliegen.');
  else if (r.why === 'alone') say('Bij een lantaarn kwam maar één lichtje. Elke lantaarn heeft er twee nodig.');
  else { const k = r.lamps.findIndex((l) => !l.lit && l.best); const [x, y] = [...r.lamps[k].best.pair].sort((a, b) => a.s - b.s); const t = r.tracks[y.fly]; const { p } = at(t.path, t.len, x.s); G.mark.position.x = p[0]; G.mark.position.z = p[1]; G.mark.visible = true; const L = G.lamps[k]; tween(1.6, (q) => L.group.scale.setScalar(1 + Math.abs(Math.sin(q * Math.PI * 3)) * 0.22), () => L.group.scale.setScalar(1));
    say(`Bijna! Toen ${NAME[R.colourAt(r.tracks[x.fly].hues, x.s)]} bij deze lantaarn was, vloog ${NAME[R.colourAt(t.hues, y.s)]} nog bij het witte rondje.`); }
  setTimeout(() => { if (G !== mine) return; G.busy = false; G.pieces.forEach((p) => { p.ring.visible = true; p.badge.hidden = false; }); refresh(); }, 1500);
}
function buttons() { G.pieces.forEach((p) => { p.badge.hidden = true; }); $('wipe').disabled = false; $('hint').disabled = false; $('prev').disabled = G.n === 0; $('succ').disabled = G.n === LEVELS.length - 1; }

// ---- help in three steps: one lantern, one line, everything --------------------------------
const plan = (i) => { const p = [G.pieces[i].at.slice()]; for (const v of G.level.solution[i]) extend(G.level, p, v); return smooth(G.level, p); };
export function hint() {
  if (!G || G.busy) return; G.won = false; $('win').hidden = true; G.mark.visible = false; const lv = G.level; G.hint++;
  const who = lv.flies.findIndex((f, i) => lv.solution[i].length === Math.max(...lv.solution.map((s) => s.length)));
  if (G.hint === 1) { const own = R.play(lv, lv.flies.map((_, i) => plan(i))); const first = own.lamps.map((l, k) => [l.best.s, k]).sort((a, b) => a[0] - b[0])[0][1]; const L = G.lamps[first]; tween(2.4, (k) => { L.group.scale.setScalar(1 + Math.abs(Math.sin(k * Math.PI * 4)) * 0.25); }, () => L.group.scale.setScalar(1)); say('Kijk, deze lantaarn kan als eerste aan.'); return; }
  if (G.hint === 2) { G.pieces[who].path = plan(who); refresh(); say(`Zo kan ${NAME[lv.flies[who].color]} vliegen. Weet jij de rest?`); return; }
  G.hint = 0; G.pieces.forEach((p, i) => { p.path = plan(i); }); refresh(); say('Kijk, zo kan het ook.'); const mine = G; setTimeout(() => { if (G === mine) go(); }, 1000);
}
export function wipe() { if (!G || G.busy) return; G.pieces.forEach((p) => { p.path = null; p.ring.visible = true; p.badge.hidden = false; }); G.won = false; G.mark.visible = false; $('win').hidden = true; refresh(); say(G.level.tip); }
export const sound = toggle;

// ---- every frame --------------------------------------------------------------------------
let last = performance.now(); const white = new THREE.Color('#ffffff');
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(0.05, (now - last) / 1000); last = now; if (!G) return; G.clock += dt; const T = G.clock;
  for (const t of [...tweens]) { t.t += dt; const k = Math.min(1, t.t / t.seconds); t.fn(k); if (k >= 1) { tweens.delete(t); t.then?.(); } if (!G) return; }
  G.cheer = Math.max(0, G.cheer - dt); G.pip.position.y = G.cheer > 0 && !calm ? Math.abs(Math.sin(G.cheer * 9)) * 0.55 : 0;
  for (const p of G.pieces) {
    p.ring.material.opacity = p.path ? 0.35 : calm ? 0.8 : 0.6 + Math.sin(T * 4) * 0.35;
    p.g.position.y = 0.35 + (calm ? 0 : Math.sin(T * 2.4 + p.phase) * 0.12);
    for (const m of Object.values(p.skins)) m.userData.wings.forEach((w, k) => { w.rotation.z = (k ? -1 : 1) * (0.35 + (calm ? 0 : Math.sin(T * 34) * 0.4)); });
  }
  const g = G.world.place.glow;
  G.lamps.forEach((L) => { const on = L.lit ? 1 : 0; L.glow = (L.glow ?? 0) + (on - (L.glow ?? 0)) * Math.min(1, dt * 9); L.halo.material.opacity = L.glow * (g < 0.7 ? 0.7 : 0.95 * g); L.pool.material.opacity = L.glow * (g < 0.7 ? 0.75 : 0.6);
    L.panes.forEach((m, k) => { m.material.color.copy(m.userData.off).lerp(new THREE.Color(m.userData.color), Math.min(1, L.warm[k] * 1.2)); if (L.lit) m.material.color.lerp(new THREE.Color(L.mix).lerp(white, 0.35), L.glow); }); });
  G.nests.forEach((N) => { const s = calm ? 0 : Math.sin(T * 1.8); N.g.userData.body.scale.set(1, N.up ? 1.08 : 1 + s * 0.025, 1); });
  if (G.mark.visible && !calm) G.mark.scale.setScalar(1 + Math.sin(T * 5) * 0.12);
  renderer.render(G.scene, camera);
}
requestAnimationFrame(frame); addEventListener('resize', () => { fit(); if (G) place(); }); document.fonts?.ready.then(() => { fit(); if (G) place(); });
export const test = { G: () => G, toScreen: (p) => { const r = cv.getBoundingClientRect(); const [x, y] = toScreen(p[0], 0, p[1]); return [x + r.left, y + r.top]; }, info: () => renderer.info.render };
export { placeOf };
