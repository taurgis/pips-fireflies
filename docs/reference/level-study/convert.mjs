// From the level finder's form to the form of the playable version (src/contracts.js, Level), with the intended lines.
import { prepare } from './solve.mjs';
export const NAMES = { y: 'yellow', b: 'blue', r: 'red', g: 'green' };
export function convert(e) {
  const lv = e.lv, pre = prepare(lv), { ix } = pre;
  const lines = lv.flies.map((f, i) => { if (f.mirrors !== undefined) return null; let at = ix.S[i]; const w = e.best.avoid?.[i] ? pre.around : pre.closed; const pts = [f.at]; for (const q of e.best.seq[i]) { pts.push(...w.way(at, q[1]).slice(1)); at = q[1]; } return pts; });
  const out = { w: 8, h: 10.4, light: lv.glow[0],
    flies: lv.flies.map((f, i) => ({ at: f.at, color: NAMES[f.c], ...(f.asleep && { asleep: true }), ...(f.fixed && { route: lines[i] }), ...(f.mirrors !== undefined && { mirrors: f.mirrors }) })),
    lamps: lv.lamps.map((l) => ({ at: l.at, needs: l.needs.map((c) => NAMES[c]), ...(l.n && { n: l.n }) })), rocks: lv.obs.map((o) => (o[0] === o[2] && o[1] === o[3] ? [o[0], o[1], o[4]] : o)),
    ...(lv.nest && { sleepers: [{ at: lv.nest }] }), ...(lv.paints && { flowers: lv.paints.map((p) => ({ at: p.at, color: NAMES[p.c] })) }) };
  return { level: out, lines, pre };
}
