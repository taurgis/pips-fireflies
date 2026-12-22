// Exact study of a level: who goes to which lantern in which order, and what that costs.
//
// Arrival times are the least fixpoint of two rules: a light arrives no earlier than its last stop
// plus the shortest way from there, and no earlier than its partner's arrival minus the warm window.
// When three lights each start with another lantern, the times grow for ever: they wait for each
// other. That is what makes the order a puzzle and a longer line no answer.
//
// It knows two lights per lantern, bushes and limited light. It does not know the hedgehog, flowers
// or a light that passes a lantern twice; for those, rules.mjs with real lines decides.
import { dist } from './path.mjs';
import { STRICT } from './rules.mjs';

const ROOM = 0.42; // how far a line stays from a bush, as in path.mjs `free`
const EDGE = 0.44;
const permutations = (list) => (list.length < 2 ? [list]
  : list.flatMap((x, i) => permutations([...list.slice(0, i), ...list.slice(i + 1)]).map((rest) => [x, ...rest])));

/** Shortest way between two points past the bushes, over points set around every bush. */
export function field(level) {
  const { rocks = [], w, h } = level;
  if (!rocks.length) return dist;
  const clear = (a, b) => rocks.every(([ox, oz, r]) => {
    const vx = b[0] - a[0]; const vz = b[1] - a[1];
    const k = Math.max(0, Math.min(1, ((ox - a[0]) * vx + (oz - a[1]) * vz) / (vx * vx + vz * vz || 1e-9)));
    return Math.hypot(a[0] + vx * k - ox, a[1] + vz * k - oz) >= r + ROOM - 0.02;
  });
  const ring = rocks
    .flatMap(([ox, oz, r]) => Array.from({ length: 12 }, (_, k) => [
      ox + Math.cos((k * Math.PI) / 6) * (r + ROOM) * 1.04, oz + Math.sin((k * Math.PI) / 6) * (r + ROOM) * 1.04]))
    .filter(([x, z]) => Math.abs(x) <= w / 2 - EDGE && Math.abs(z) <= h / 2 - EDGE
      && rocks.every(([ox, oz, r]) => Math.hypot(x - ox, z - oz) >= r + ROOM - 0.01));
  const links = ring.map((a) => ring.map((b) => (clear(a, b) ? dist(a, b) : Infinity)));
  const memo = new Map();
  return (a, b) => {
    const key = `${a}|${b}`;
    if (memo.has(key)) return memo.get(key);
    let out = Infinity;
    if (clear(a, b)) out = dist(a, b);
    else {
      const far = ring.map((q) => (clear(a, q) ? dist(a, q) : Infinity));
      const done = new Set();
      for (;;) {
        let u = -1;
        far.forEach((v, i) => { if (!done.has(i) && v < Infinity && (u < 0 || v < far[u])) u = i; });
        if (u < 0) break;
        done.add(u);
        links[u].forEach((d, i) => { if (far[u] + d < far[i]) far[i] = far[u] + d; });
      }
      ring.forEach((q, i) => { if (far[i] < Infinity && clear(q, b)) out = Math.min(out, far[i] + dist(q, b)); });
    }
    memo.set(key, out);
    return out;
  };
}

/** The places a light passes: its home, then its lanterns in this order. */
const stop = (level, fly, order, k) => (k < 0 ? level.flies[fly].at : level.lamps[order[k]].at);

/** Smallest arrival times for one choice of orders, or null when the lights wait for each other for ever. */
export function times(level, orders, way, cap = 60) {
  const t = orders.map((o) => o.map(() => 0));
  for (let round = 0; round < 200; round++) {
    let moved = false;
    orders.forEach((order, i) => order.forEach((lamp, k) => {
      let v = (k ? t[i][k - 1] : 0) + way(stop(level, i, order, k - 1), stop(level, i, order, k));
      orders.forEach((other, j) => {
        const m = j === i ? -1 : other.indexOf(lamp);
        if (m >= 0) v = Math.max(v, t[j][m] - STRICT.warm);
      });
      if (v > t[i][k] + 1e-9) { t[i][k] = v; moved = true; }
    }));
    if (!moved) return t;
    if (t.some((row) => row.some((v) => v > cap))) return null;
  }
  return null;
}

/**
 * Every choice of orders with what it needs. `need` is the longest line, Infinity when it never
 * works. `waiting` is how much longer the lines are than the shortest way: the smaller, the more
 * calmly the lights meet by themselves. `near` is what a child does without thinking: always the
 * nearest lantern first.
 */
export function study(level) {
  const way = field(level);
  const jobs = level.flies.map((f) => level.lamps.flatMap((l, i) => (l.needs.includes(f.color) ? [i] : [])));
  let choices = [[]];
  for (const job of jobs) choices = choices.flatMap((c) => permutations(job).map((p) => [...c, p]));
  const all = choices.map((orders) => {
    const t = times(level, orders, way);
    if (!t) return { orders, t, need: Infinity, waiting: Infinity };
    const direct = orders.map((o, i) => o.reduce((sum, _, k) => sum + way(stop(level, i, o, k - 1), stop(level, i, o, k)), 0));
    const last = t.map((row) => row.at(-1) ?? 0);
    return { orders, t, need: Math.max(...last), waiting: last.reduce((sum, v, i) => sum + v - direct[i], 0) };
  }).sort((a, b) => a.need - b.need);
  const nearest = jobs.map((job, i) => {
    let from = level.flies[i].at; const left = [...job]; const order = [];
    while (left.length) {
      left.sort((a, b) => way(from, level.lamps[a].at) - way(from, level.lamps[b].at));
      order.push(left.shift()); from = level.lamps[order.at(-1)].at;
    }
    return order;
  });
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  return { total: all.length, never: all.filter((x) => !x.t).length, all, best: all[0], near: all.find((x) => same(x.orders, nearest)) };
}
