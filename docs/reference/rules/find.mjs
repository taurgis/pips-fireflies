// Finds levels by recipe, solves them with real lines and keeps only what is worth thinking about.
//   node docs/reference/rules/find.mjs three [seed] [seconds] [count]
import { pathToFileURL } from 'node:url';
import { dist, free, length } from './path.mjs';
import { STRICT, play } from './rules.mjs';
import { field, study, times } from './solve.mjs';
import { draw } from './wobble.mjs';

const COLORS = ['yellow', 'blue', 'red'];
const never = (u) => !Number.isFinite(u.near.need);
/** `pairs`: the lanterns, as indexes in COLORS. `fails`: nearest lantern first must fail. `wakes`: the
 *  straight plan must wake the hedgehog. `light`: the lines get a limit. */
export const RECIPES = {
  one: { pairs: [[0, 1]], want: (u) => u.best.need > 5.5 },
  two: { pairs: [[0, 1], [0, 2]], rocks: 1, fails: true, want: (u) => u.best.need < 11 },
  three: { pairs: [[0, 1], [0, 2], [1, 2]], rocks: 1, fails: true, want: (u) => never(u) && u.best.need < 11.5 },
  hedgehog: { pairs: [[0, 1], [0, 2]], sleepers: 1, wakes: true, want: (u) => u.best.need < 11 },
  light: { pairs: [[0, 1], [0, 2], [1, 2]], rocks: 2, light: true, fails: true, want: (u) => !never(u) && u.near.need > u.best.need * 1.3 && u.best.need < 12.5 },
  four: { pairs: [[0, 1], [0, 2], [1, 2], [0, 1]], rocks: 1, light: true, fails: true, want: (u) => u.near.need > u.best.need * 1.3 && u.best.need < 15.5 },
  night: { pairs: [[0, 1], [0, 2], [1, 2]], sleepers: 1, wakes: true, fails: true, want: (u) => never(u) && u.best.need < 12.5 },
};

export function createFinder(seed = 11) {
  let s = seed;
  const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const round = (p, digits) => p.map((x) => +x.toFixed(digits));

  function layout({ pairs, rocks = 0, sleepers = 0 }) {
    for (;;) {
      const used = [];
      const spot = (gap, sx = 3.1, sz = 4.3) => {
        for (let k = 0; k < 80; k++) {
          const p = round([rnd() * 2 * sx - sx, rnd() * 2 * sz - sz], 1);
          if (used.every(([q, g]) => dist(p, q) > (g + gap) / 2)) { used.push([p, gap]); return p; }
        }
        return null;
      };
      const nests = Array.from({ length: sleepers }, () => spot(3.2, 1.6, 2.6));
      const lamps = pairs.map((pair) => ({ at: spot(2.5), needs: pair.map((i) => COLORS[i]) }));
      const flies = [...new Set(pairs.flat())].sort().map((i) => ({ at: spot(2), color: COLORS[i] }));
      const bushes = Array.from({ length: rocks }, () => spot(2.2));
      if ([...nests, ...bushes, ...lamps.map((x) => x.at), ...flies.map((x) => x.at)].some((p) => !p)) continue;
      return { w: 8, h: 10.4, flies, lamps, rocks: bushes.map((p) => [...p, 0.7]), ...(sleepers ? { sleepers: nests.map((at) => ({ at })) } : {}) };
    }
  }

  /** A point beside the way from `a` to `b`, `far` to one side: one calm bulge. */
  const beside = (level, a, b, along, far) => {
    const d = dist(a, b) || 1;
    return free(level, [a[0] + (b[0] - a[0]) * along - ((b[1] - a[1]) / d) * far, a[1] + (b[1] - a[1]) * along + ((b[0] - a[0]) / d) * far]);
  };

  /** Real lines for one choice of orders: every leg gets the length it needs with one bulge. */
  function realise(level, orders, tries = 40) {
    const t = times(level, orders, field(level));
    for (let q = 0; t && q < tries; q++) {
      const plan = orders.map((order, i) => {
        let from = level.flies[i].at; let was = 0; const via = [];
        order.forEach((lamp, k) => {
          const to = level.lamps[lamp].at; const need = t[i][k] - was;
          if (need > length(draw(level, from, [to])) + 0.5) {
            const side = rnd() < 0.5 ? 1 : -1; const along = 0.3 + rnd() * 0.4;
            let lo = 0; let hi = 6; let v = null;
            for (let n = 0; n < 8; n++) {
              const far = (lo + hi) / 2;
              v = beside(level, from, to, along, far * side);
              if (length(draw(level, from, [v, to])) < need) lo = far; else hi = far;
            }
            via.push(round(v, 2));
          } else if (level.sleepers && rnd() < 0.45) {
            const far = (0.8 + rnd() * 1.9) * (rnd() < 0.5 ? 1 : -1);
            via.push(round(beside(level, from, to, 0.3 + rnd() * 0.4, far), 2));
          }
          via.push(to); from = to; was = t[i][k];
        });
        return via;
      });
      const paths = plan.map((v, i) => draw(level, level.flies[i].at, v));
      const lit = play(level, paths, STRICT).ok && play(level, paths).ok;
      if (lit && (!level.light || paths.every((p) => length(p) <= level.light))) return plan;
    }
    return null;
  }

  const straight = (level, orders) => orders.map((o, i) => draw(level, level.flies[i].at, o.map((l) => level.lamps[l].at)));

  /** One attempt: a level with its plan, or null when the layout is not worth playing. */
  function attempt(recipe) {
    const level = layout(recipe); const u = study(level);
    if (!Number.isFinite(u.best.need) || !recipe.want(u)) return null;
    const calm = u.all.filter((x) => x.need < u.best.need * 1.15).sort((a, b) => a.waiting - b.waiting)[0];
    if (calm.waiting > 0.6) return null; // with the right order, calm lines have to meet by themselves
    if (recipe.wakes && play(level, straight(level, calm.orders)).why !== 'wake') return null;
    if (recipe.fails && play(level, straight(level, u.near.orders)).ok) return null; // also in the kind window
    if (recipe.light) level.light = Math.ceil(Math.max(u.best.need * 1.25, u.best.need + 1.5) * 2) / 2;
    const plan = realise(level, calm.orders);
    return plan && { ...level, plan };
  }
  return { attempt };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const [name = 'two', seed = 11, seconds = 40, count = 4] = process.argv.slice(2);
  const { attempt } = createFinder(Number(seed)); const until = Date.now() + seconds * 1000;
  for (let found = 0; found < count && Date.now() < until;) {
    const level = attempt(RECIPES[name]);
    if (level) { found += 1; console.log(JSON.stringify(level)); }
  }
}
