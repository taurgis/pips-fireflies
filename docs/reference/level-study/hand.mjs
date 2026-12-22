// A shaky finger draws a plan on the real drawing code (path.js), and the lanterns are checked on the lines themselves.
import { STEP, dist, lengths, length } from '../rules/path.mjs'; import { cap, ROOM, W, H } from './geo.mjs'; import { WARM } from './solve.mjs';
const near = (o, p) => { const dx = o[2] - o[0], dz = o[3] - o[1], l = dx * dx + dz * dz; let t = l ? ((p[0] - o[0]) * dx + (p[1] - o[1]) * dz) / l : 0; t = Math.max(0, Math.min(1, t)); return [o[0] + dx * t, o[1] + dz * t]; };
export function free(obs, p, room = ROOM) { let [x, z] = p; for (let n = 0; n < 3; n++) { for (const o of obs) { const c = near(o, [x, z]); const d = Math.hypot(x - c[0], z - c[1]) || 0.001; if (d < o[4] + room) { x = c[0] + ((x - c[0]) / d) * (o[4] + room); z = c[1] + ((z - c[1]) / d) * (o[4] + room); } } x = Math.max(-W / 2 + 0.45, Math.min(W / 2 - 0.45, x)); z = Math.max(-H / 2 + 0.45, Math.min(H / 2 - 0.45, z)); } return [x, z]; }
function extend(obs, path, target) { let tip = path.at(-1), guard = 0; while (dist(tip, target) > STEP && guard++ < 400) { const d = dist(tip, target); const next = free(obs, [tip[0] + ((target[0] - tip[0]) / d) * STEP, tip[1] + ((target[1] - tip[1]) / d) * STEP]); if (dist(next, tip) < STEP * 0.25) break; path.push(next); tip = next; } }
function smooth(obs, p, rounds = 14) { for (let n = 0; n < rounds; n++) p = p.map((q, i) => (i === 0 || i === p.length - 1 ? q : free(obs, [(p[i - 1][0] + 2 * q[0] + p[i + 1][0]) / 4, (p[i - 1][1] + 2 * q[1] + p[i + 1][1]) / 4]))); return p; }
/** Slow wander of the finger with this size (board units), plus a little tremor. */
export function drawn(obs, pts, size, R) {
  const path = [pts[0]]; let wx = 0, wz = 0; const g = () => (R() + R() + R() - 1.5) * 1.15;
  for (let i = 1; i < pts.length; i++) { const n = Math.max(1, Math.ceil(dist(pts[i - 1], pts[i]) / 0.35)); for (let k = 1; k <= n; k++) { wx = wx * 0.8 + g() * size * 0.6; wz = wz * 0.8 + g() * size * 0.6; const t = k / n; extend(obs, path, [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t + wx + g() * size * 0.15, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t + wz + g() * size * 0.15]); } }
  return smooth(obs, path);
}
/** All moments (in counts) at which a line is close to a spot: the closest point of each visit. */
export function visits(path, at, reach) { const len = lengths(path); const out = []; let best = null; path.forEach((p, i) => { const d = dist(p, at); if (d < reach) { if (!best || d < best.d) best = { d, t: len[i] }; } else if (best) { out.push(best.t); best = null; } }); if (best) out.push(best.t); return out; }
export { length };
