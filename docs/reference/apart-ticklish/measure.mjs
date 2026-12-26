import { LEVELS } from '../../../src/levels/index.js';
import { fly } from '../../../src/core/flight.js';
import { lineThrough, position, dist } from '../../../src/core/path.js';
export function minGap(level, flight, near, { rest = true } = {}) {
  const T = flight.tracks; let best = { d: Infinity };
  for (let s = 0; s <= flight.end; s += 0.05) for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) {
    if (T[i].path.length < 2 || T[j].path.length < 2 || s < T[i].from || s < T[j].from) continue;
    if (!rest && (s > T[i].from + T[i].end || s > T[j].from + T[j].end)) continue;
    const a = position(T[i].path, T[i].len, s - T[i].from), b = position(T[j].path, T[j].len, s - T[j].from);
    const spots = [...level.lamps.map(l => l.at), ...level.flies.filter(f => f.asleep).map(f => f.at)];
    if (spots.some(p => dist(p, a) < near && dist(p, b) < near)) continue;
    const d = dist(a, b); if (d < best.d) best = { d, s, i, j, p: a };
  }
  return best;
}
const seg = (a, b, c, d) => { const o = (p, q, r) => (q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);
  return o(a,b,c)*o(a,b,d) < 0 && o(c,d,a)*o(c,d,b) < 0; };
export function crossings(level, paths, near, self = false) {
  const out = [];
  for (let i = 0; i < paths.length; i++) for (let j = self ? i : i + 1; j < paths.length; j++) {
    if (self && i !== j) continue;
    const A = paths[i], B = paths[j];
    for (let a = 1; a < A.length; a++) for (let b = i === j ? a + 2 : 1; b < B.length; b++) if (seg(A[a-1], A[a], B[b-1], B[b])) {
      if (level.lamps.some(l => dist(l.at, A[a]) < near)) continue;
      out.push({ i, j, p: A[a] });
    }
  }
  return out;
}
if (process.argv[1].endsWith('measure.mjs')) {
  const row = {};
  const bad = { b: [], c: [] };
  for (const level of LEVELS) {
    const lines = level.plan.map((v, i) => v.length ? lineThrough(level, level.flies[i].at, v) : null);
    const f = fly(level, lines);
    for (const near of [1, 1.3, 1.6]) for (const bump of [0.4, 0.5, 0.6, 0.8, 1]) { const k = `near${near} bump${bump}`; row[k] = (row[k] ?? 0) + (minGap(level, f, near).d < bump); }
    if (minGap(level, f, 1.3).d < 0.5) bad.b.push(level.id);
    const paths = f.tracks.map(t => t.path).filter(p => p.length > 1);
    for (const near of [0.5, 1, 1.3]) { const k = `cross near${near}`; row[k] = (row[k] ?? 0) + (crossings(level, paths, near).length > 0); }
    if (crossings(level, paths, 1).length) bad.c.push(level.id);
    row.self = (row.self ?? 0) + (crossings(level, paths, 1, true).length > 0);
  }
  console.log(row); console.log('bump', bad.b.length, bad.b.join(' ')); console.log('cross', bad.c.length, bad.c.join(' '));
}
