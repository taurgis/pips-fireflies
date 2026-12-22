import { study } from './solve.mjs'; import { board, setGlow, rng } from './gen.mjs';
const N = +process.argv[2] || 400;
const specs = { '2 lights 2 lanterns': { flies: 2, lamps: 2 }, '3 lights 2 lanterns': { flies: 3, lamps: 2 }, '3 lights 3 lanterns': { flies: 3, lamps: 3 }, '4 lights 3 lanterns': { flies: 4, lamps: 3 }, '4 lights 4 lanterns': { flies: 4, lamps: 4 } };
const pct = (x, n) => (100 * x / n).toFixed(0).padStart(4) + '%';
for (const [name, s] of Object.entries(specs)) { const R = rng(7); const row = {}; const add = (rule, st) => { const r = row[rule] ??= { n: 0, solv: 0, straight: 0, thumb: 0, ch: [0, 0, 0, 0], share: 0 }; r.n++; if (!st.good.length) return; r.solv++; r.straight += st.straight; r.thumb += st.thumb; r.ch[Math.min(3, st.ch)]++; r.share += st.core.ok / st.core.n; };
  for (let k = 0; k < N; k++) { const lv = board(R, { ...s, obs: 2 }); if (!lv) continue; const free = study(lv, { extra: 0 }); if (!free) continue; add('free line', free); add('taut line', study(lv, { extra: 0, taut: true }));
    if (free.good.length) for (const sl of [0.5, 0.25, 0.15]) { const q = { ...lv }; setGlow(q, free, sl, sl === 0.5 ? 2 : sl === .25 ? 1.5 : 1); add('glow +' + sl * 100 + '%', study(q, { extra: 0, pre: free.pre })); } }
  console.log('\n' + name); for (const [r, v] of Object.entries(row)) console.log(r.padEnd(12), 'solvable', pct(v.solv, v.n), ' straight', pct(v.straight, v.solv), ' thumb+longer line', pct(v.thumb, v.solv), ' changes 0/1/2/3+', v.ch.map((c) => pct(c, v.solv)).join(''), ' plans that work', pct(v.share, v.solv)); }
