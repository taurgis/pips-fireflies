// Shortest ways around obstacles. Obstacles are capsules [x1,z1,x2,z2,r]; a round bush has x1=x2, z1=z2.
export const W = 8, H = 10.4, ROOM = 0.42, EDGE = 0.45;
export const d2 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const cap = (o) => (o.length === 3 ? [o[0], o[1], o[0], o[1], o[2]] : o);
function segPt(a, b, p) { const dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy; let t = l ? ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l : 0; t = Math.max(0, Math.min(1, t)); return Math.hypot(a[0] + dx * t - p[0], a[1] + dy * t - p[1]); }
const cross = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
function segSeg(a, b, c, d) { if (cross(a, b, c) * cross(a, b, d) < 0 && cross(c, d, a) * cross(c, d, b) < 0) return 0; return Math.min(segPt(a, b, c), segPt(a, b, d), segPt(c, d, a), segPt(c, d, b)); }
export function clear(a, b, obs, room = ROOM) { for (const o of obs) if (segSeg(a, b, [o[0], o[1]], [o[2], o[3]]) < o[4] + room - 1e-6) return false; return true; }
export function corners(obs) {
  const out = [];
  for (const o of obs) { const R = (o[4] + ROOM) / Math.cos(Math.PI / 12) + 0.001;
    for (const [x, z] of o[0] === o[2] && o[1] === o[3] ? [[o[0], o[1]]] : [[o[0], o[1]], [o[2], o[3]]])
      for (let k = 0; k < 12; k++) { const p = [x + R * Math.cos(k * Math.PI / 6), z + R * Math.sin(k * Math.PI / 6)];
        if (Math.abs(p[0]) <= W / 2 - EDGE && Math.abs(p[1]) <= H / 2 - EDGE && clear(p, p, obs)) out.push(p); } }
  return out;
}
/** All shortest distances between pts, plus the ways. scale(a,b) can make a stretch longer or shorter (wind). */
export function ways(pts, obs, scale) {
  const nodes = [...pts, ...corners(obs)], n = nodes.length, m = pts.length;
  const w = new Float64Array(n * n).fill(Infinity);
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (clear(nodes[i], nodes[j], obs)) { const d = d2(nodes[i], nodes[j]); w[i * n + j] = d * (scale ? scale(nodes[i], nodes[j]) : 1); w[j * n + i] = d * (scale ? scale(nodes[j], nodes[i]) : 1); }
  const D = [], P = [];
  for (let s = 0; s < m; s++) { const dist = new Array(n).fill(Infinity), prev = new Array(n).fill(-1), done = new Uint8Array(n); dist[s] = 0;
    for (;;) { let u = -1; for (let i = 0; i < n; i++) if (!done[i] && dist[i] < Infinity && (u < 0 || dist[i] < dist[u])) u = i; if (u < 0) break; done[u] = 1; for (let v = 0; v < n; v++) if (dist[u] + w[u * n + v] < dist[v]) { dist[v] = dist[u] + w[u * n + v]; prev[v] = u; } }
    D.push(dist.slice(0, m)); P.push(prev); }
  const way = (a, b) => { const out = []; for (let i = b; i >= 0; i = P[a][i]) out.unshift(nodes[i]); return out; };
  return { D, way };
}
export function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
