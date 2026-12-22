// Strict for us, kind for the child: the intended plan must fit a window of 1, a wrong plan must fail even with the window of 2 in the game.
import { study, prepare, cause } from './solve.mjs'; import { rng } from './gen.mjs'; import { IDEAS, USES } from './ideas.mjs';
export const STRICT = 1, KIND = 2; const sum = (a) => a.reduce((x, y) => x + y, 0);
export function fit(lv, name, { slack = 0.25, min = 1.5, calm = 0.6, extra = 1 } = {}) {
  const pre = prepare(lv); const st = study(lv, { pre, warm: STRICT, extra }); if (!st || !st.good.length) return null; const u = USES[name];
  let c = st.good.filter((g) => sum(g.r.wait) <= calm); if (u) c = c.filter((g) => g.p.seq.some((s) => s.some((q) => u.includes(q[0])))); if (!c.length) return null;
  c.sort((a, b) => sum(a.r.len) - sum(b.r.len)); const best = c[0]; lv.glow = best.r.len.map((l) => Math.ceil(Math.max(l * (1 + slack), l + min))); lv.flies.forEach((f, i) => { if (f.mirrors !== undefined || f.fixed) lv.glow[i] = 99; });
  const kind = study(lv, { pre, warm: KIND, extra }); return { lv, pre, best, kind }; }
if (process.argv[1].endsWith('e3.mjs')) { const N = +process.argv[2] || 1200; const pct = (x, n) => (n ? (100 * x / n).toFixed(0) : '-').padStart(4) + '%';
  const mix = process.argv[4] ? [JSON.parse(process.argv[4])] : [{ flies: 2, lamps: 2 }, { flies: 3, lamps: 2 }, { flies: 3, lamps: 3 }, { flies: 4, lamps: 3 }];
  if (!process.argv[3]) console.log('idea       usable boards | straight thumb trick | changes 0/1/2/3+    | plans that work | idea needed | why wrong plans fail');
  for (const [name, make] of Object.entries(IDEAS).filter(([n]) => !process.argv[3] || process.argv[3].split(',').includes(n))) { const R = rng(21); const r = { n: 0, ok: 0, st: 0, th: 0, tr: 0, ch: [0, 0, 0, 0], sh: 0, need: 0, why: {} , bad: 0};
    for (let k = 0; k < N; k++) { const lv = make(R, { ...mix[k % 4], obs: 2 }); if (!lv || (name === 'triple' && lv.flies.length < 3)) continue; r.n++; const f = fit(lv, name); if (!f) continue; const s = f.kind; r.ok++; r.st += s.straight; r.th += s.thumb; r.tr += s.thumb || s.trick; r.ch[Math.min(3, s.ch)]++; r.sh += s.share; const u = USES[name]; if (u) r.need += !s.good.some((g) => g.p.seq.every((q) => q.every((z) => !u.includes(z[0])))); 
      if (!s.thumb) { const w = cause(lv, f.pre, s.greedy.p, { warm: KIND }) ?? '?'; r.why[w] = (r.why[w] ?? 0) + 1; r.bad++; } }
    console.log(name.padEnd(10), String(r.ok).padStart(4), 'of', String(r.n).padStart(4), ' |', pct(r.st, r.ok), '  ', pct(r.th, r.ok), pct(r.tr, r.ok), '|', r.ch.map((c) => pct(c, r.ok)).join(''), '|', pct(r.sh, r.ok), '          |', USES[name] ? pct(r.need, r.ok) : '    ', '       |', Object.entries(r.why).sort((a, b) => b[1] - a[1]).map(([w, n]) => w + pct(n, r.bad)).join(', ')); } }
