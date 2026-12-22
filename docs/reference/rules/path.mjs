// Lines a finger draws: plain lists of [x, z] points, about STEP apart. No pictures in here.
export const STEP = 0.12;
export const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

/** Cumulative length at every point. */
export function lengths(path) {
  const out = [0];
  for (let i = 1; i < path.length; i++) out.push(out[i - 1] + dist(path[i - 1], path[i]));
  return out;
}
export const length = (path) => lengths(path).at(-1) ?? 0;

/** Position and heading at distance s along the line. */
export function at(path, len, s) {
  if (path.length < 2 || s <= 0) return { p: path[0], dir: heading(path, 0), i: 0 };
  const total = len.at(-1);
  if (s >= total) return { p: path.at(-1), dir: heading(path, path.length - 1), i: path.length - 1 };
  let lo = 0;
  let hi = len.length - 1;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (len[m] <= s) lo = m; else hi = m; }
  const k = (s - len[lo]) / (len[hi] - len[lo] || 1);
  const a = path[lo];
  const b = path[hi];
  return { p: [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k], dir: heading(path, lo), i: lo };
}
function heading(path, i) {
  const a = path[Math.max(0, i - 2)];
  const b = path[Math.min(path.length - 1, i + 3)];
  const d = dist(a, b) || 1;
  return [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
}

/** The nearest point of an obstacle's heart and its radius: a bush is [x, z, r], a hedge [x1, z1, x2, z2, r]. */
export function middle(rock, [x, z]) {
  if (rock.length === 3) return rock;
  const [ax, az, bx, bz, r] = rock;
  const [vx, vz] = [bx - ax, bz - az];
  const k = Math.max(0, Math.min(1, ((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz || 1)));
  return [ax + vx * k, az + vz * k, r];
}

/** Push a point out of every obstacle and back onto the board: a line slides past, it never fails. */
export function free(level, p, room = 0.42) {
  let [x, z] = p;
  for (let n = 0; n < 3; n++) {
    for (const rock of level.rocks ?? []) {
      const [ox, oz, r] = middle(rock, [x, z]);
      const d = Math.hypot(x - ox, z - oz) || 0.001;
      if (d < r + room) { x = ox + ((x - ox) / d) * (r + room); z = oz + ((z - oz) / d) * (r + room); }
    }
    x = Math.max(-level.w / 2 + 0.45, Math.min(level.w / 2 - 0.45, x));
    z = Math.max(-level.h / 2 + 0.45, Math.min(level.h / 2 - 0.45, z));
  }
  return [x, z];
}

/** Add the finger's new place to the line, in small steps, a little smoothed. */
export function extend(level, path, target, max = Infinity) {
  let tip = path.at(-1);
  let guard = 0;
  while (dist(tip, target) > STEP && guard++ < 400) {
    const d = dist(tip, target);
    const want = [tip[0] + ((target[0] - tip[0]) / d) * STEP, tip[1] + ((target[1] - tip[1]) / d) * STEP];
    const next = free(level, want);
    if (dist(next, tip) < STEP * 0.25) break; // pressed straight against an obstacle
    if (length(path) + dist(next, tip) > max) return false;
    path.push(next);
    tip = next;
  }
  return true;
}

/** Take the shake out of a small hand. Ends stay where they are. */
export function smooth(level, path, rounds = 14) {
  let p = path;
  for (let n = 0; n < rounds; n++) {
    p = p.map((q, i) => (i === 0 || i === p.length - 1 ? q
      : free(level, [(p[i - 1][0] + 2 * q[0] + p[i + 1][0]) / 4, (p[i - 1][1] + 2 * q[1] + p[i + 1][1]) / 4])));
  }
  return p;
}
