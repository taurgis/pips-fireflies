import { study } from './solve.mjs'; import { setGlow, rng } from './gen.mjs'; import { IDEAS, USES } from './ideas.mjs';
const N = +process.argv[2] || 600; const pct = (x, n) => (n ? (100 * x / n).toFixed(0) : '-').padStart(4) + '%';
const mix = [{ flies: 2, lamps: 2 }, { flies: 3, lamps: 2 }, { flies: 3, lamps: 3 }, { flies: 4, lamps: 3 }];
console.log('idea      made solvable | with glow +25%: straight thumb  0/1/2/3+ changes      plans that work | idea is needed');
for (const [name, make] of Object.entries(IDEAS)) { const R = rng(11); const r = { n: 0, solv: 0, st: 0, th: 0, ch: [0, 0, 0, 0], sh: 0, need: 0 };
  for (let k = 0; k < N; k++) { const lv = make(R, { ...mix[k % 4], obs: 2 }); if (!lv || (name === 'triple' && lv.flies.length < 3)) continue; const st = study(lv); if (!st) continue; r.n++; if (!st.good.length) continue; r.solv++;
    const u = USES[name]; let src = st; if (u) { const w = st.good.filter((g) => g.p.seq.some((s) => s.some((q) => u.includes(q[0])))); if (w.length) src = { ...st, good: w }; } setGlow(lv, src); const s2 = study(lv, { pre: st.pre }); if (!s2.good.length) continue; r.st += s2.straight; r.th += s2.thumb; r.ch[Math.min(3, s2.ch)]++; r.sh += s2.share;
    if (u) r.need += !s2.good.some((g) => g.p.seq.every((s) => s.every((q) => !u.includes(q[0])))); }
  console.log(name.padEnd(9), pct(r.n, N), pct(r.solv, r.n), '   |', pct(r.st, r.solv), pct(r.th, r.solv), ' ', r.ch.map((c) => pct(c, r.solv)).join(''), '    ', pct(r.sh, r.solv), '          |', USES[name] ? pct(r.need, r.solv) : ''); }
