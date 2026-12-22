// Fresh numbers for the 200 chosen levels: other random seeds than the ones they were chosen with.
import { readFileSync, writeFileSync } from 'fs'; import { rng } from './geo.mjs'; import { prepare, study } from './solve.mjs'; import { tries } from './child.mjs'; import { real } from './real.mjs';
const L = JSON.parse(readFileSync('raw.json')); const [from, step] = process.argv.slice(2).map(Number); const out = {};
for (let n = from; n <= 200; n += step) { const e = L[n]; const r = real(e), R = rng(n * 31 + 5); const pre = prepare(e.lv); const u = (e.lv.paints ? 1 : 0) + (e.lv.flies.some((f) => f.asleep) ? 1 : 0); const extra = Math.max(1, u); const k = study(e.lv, { pre, extra, cap: 9000, warm: 2 }); const y = tries(e.lv, pre, k.greedy.p, rng(n + 4242), { extra, runs: 80, max: 20 });
  out[n] = { calm: r.calm, phone: r.hand(0.3, 25, R), wild: r.hand(0.5, 25, R), mean: +y.mean.toFixed(2), p90: y.p90 }; }
writeFileSync(`check-${from}.json`, JSON.stringify(out));
