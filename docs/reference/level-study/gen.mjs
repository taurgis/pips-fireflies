import { W, H, EDGE, d2, clear, rng } from './geo.mjs';
export { rng };
const COL = ['y', 'b', 'r', 'g'];
/** Random board. spec: {flies, lamps, obs, deg(max visits per light)} */
export function board(R, spec) {
  for (let tries = 0; tries < 60; tries++) {
    const pts = []; const spot = (far, edge) => { for (let t = 0; t < 80; t++) { const p = [(R() - 0.5) * (W - 2 * EDGE - 0.6), (R() - 0.5) * (H - 2 * EDGE - 0.6)]; if (edge && Math.abs(p[0]) < 2.2 && Math.abs(p[1]) < 3.4) continue; if (pts.every((q) => d2(p, q) >= far)) { pts.push(p); return p.map((v) => Math.round(v * 10) / 10); } } return null; };
    const flies = []; for (let i = 0; i < spec.flies; i++) flies.push({ at: spot(2, true), c: COL[i] });
    const lamps = []; const used = new Array(spec.flies).fill(0); let bad = flies.some((f) => !f.at);
    for (let k = 0; k < spec.lamps && !bad; k++) { const at = spot(2); const size = spec.triple && k === 0 ? 3 : 2; const who = [...flies.keys()].sort((a, b) => used[a] - used[b] + (R() - 0.5) * 1.6).slice(0, size); if (!at) bad = true; who.forEach((i) => used[i]++); lamps.push({ at, needs: who.map((i) => COL[i]) }); }
    if (bad || used.some((u) => u === 0 || u > (spec.deg ?? 3))) continue;
    const obs = []; for (let k = 0; k < (spec.obs ?? 0); k++) for (let t = 0; t < 40; t++) { const long = R() < (spec.hedge ?? 0.3); const a = [(R() - 0.5) * 6, (R() - 0.5) * 8], an = R() * Math.PI, l = long ? 1.2 + R() * 1.6 : 0; const o = [a[0], a[1], a[0] + Math.cos(an) * l, a[1] + Math.sin(an) * l, long ? 0.3 : 0.5 + R() * 0.45].map((v) => Math.round(v * 10) / 10); if (Math.abs(o[2]) > 3.3 || Math.abs(o[3]) > 4.4) continue; if (pts.every((p) => clear(p, p, [o], 0.75))) { obs.push(o); break; } }
    return { flies, lamps, obs };
  }
  return null;
}
/** Give every light just enough glow: the least any working plan needs, plus slack for a shaky hand. */
export function setGlow(lv, st, slack = 0.25, min = 1.5) { let best = null; for (const g of st.good) { const c = g.r.len.reduce((a, b) => a + b, 0); if (!best || c < best.c) best = { c, g }; } lv.glow = best.g.r.len.map((l) => Math.ceil(Math.max(l * (1 + slack), l + min))); return best.g; }
