import { prepare, study, cause, plans, changes } from './solve.mjs'; import { d2, clear, rng } from './geo.mjs'; import { STRICT, KIND } from './e3.mjs'; import { tries as play } from './child.mjs'; import { place } from './recipes.mjs'; import { steady } from './real.mjs';
const COL = ['y', 'b', 'r', 'g']; const XS = [-3, -1.5, 0, 1.5, 3], ZS = [-4.2, -2.8, -1.4, 0, 1.4, 2.8, 4.2]; const sum = (a) => a.reduce((x, y) => x + y, 0); const pick = (R, a) => a[Math.floor(R() * a.length)];
const int = (R, [a, b]) => a + Math.floor(R() * (b - a + 1));
/** A board on a loose grid, so that it looks meant. sym: left and right are alike. */
export function lattice(R, p) {
  const nf = int(R, p.lights), nl = int(R, p.lamps), sym = R() < (p.role === 'feast' ? 0.8 : 0.35) || p.ideas.includes('mirror'); const used = [];
  const okAt = (q, far = 1.95) => used.every((u) => d2(u, q) >= far); const put = (q) => { used.push(q); return q; };
  const some = (test, far) => { for (let t = 0; t < 60; t++) { const q = [pick(R, XS), pick(R, ZS)]; if (test(q) && okAt(q, far)) return put(q); } return null; };
  const flies = []; const edge = (q) => Math.abs(q[0]) === 3 || Math.abs(q[1]) >= 2.8;
  while (flies.length < nf) { const pair = sym && nf - flies.length >= 2; const q = some((q) => edge(q) && (!pair || q[0] < -1)); if (!q) return null; flies.push(q); if (pair) { const m = [-q[0], q[1]]; if (!okAt(m)) return null; flies.push(put(m)); } }
  const at = []; while (at.length < nl) { const pair = sym && nl - at.length >= 2 && R() < 0.75; const q = some((q) => (pair ? q[0] < -1 : sym ? q[0] === 0 : true)); if (!q) return null; at.push(q); if (pair) { const m = [-q[0], q[1]]; if (!okAt(m)) return null; at.push(put(m)); } }
  const deg = new Array(nf).fill(0); const lamps = at.map((q, k) => { const size = p.ideas.includes('triple') && k === 0 ? 3 : 2; const who = [...deg.keys()].sort((a, b) => deg[a] - deg[b] + (R() - 0.5) * 2.2).slice(0, size).sort(); who.forEach((i) => deg[i]++); return { at: q, needs: who.map((i) => COL[i]) }; });
  if (deg.some((d) => d === 0 || d > 3)) return null;
  const obs = []; const no = p.n < 4 ? 0 : Math.floor(R() * 4); for (let k = 0; k < no; k++) for (let t = 0; t < 30; t++) { const long = R() < 0.3; const a = [Math.round((R() - 0.5) * 8) * 0.75, Math.round((R() - 0.5) * 11) * 0.7]; const o = long ? (R() < 0.6 ? [a[0] - 0.8, a[1], a[0] + 0.8, a[1], 0.3] : [a[0], a[1] - 0.8, a[0], a[1] + 0.8, 0.3]) : [a[0], a[1], a[0], a[1], pick(R, [0.6, 0.8])]; const mir = [-o[0], o[1], -o[2], o[3], o[4]]; const both = sym && Math.abs(a[0]) > 0.4; if (used.every((q) => clear(q, q, [o], 0.75) && (!both || clear(q, q, [mir], 0.75))) && Math.abs(o[0]) < 3.6 && Math.abs(o[2]) < 3.6) { obs.push(o); if (both) obs.push(mir); break; } }
  const lv = { flies: flies.map((q, i) => ({ at: q, c: COL[i] })), lamps, obs, sym };
  const free = (test, far) => some((q) => clear(q, q, obs, 0.6) && test(q), far);
  for (const idea of p.ideas) {
    if (idea === 'same') { // a lantern that wants two lights of one colour
      const c = lv.flies.at(-1).c; lv.flies.at(-1).c = 'y'; if (lv.flies[0].mirrors) return null; for (const l of lv.lamps) l.needs = l.needs.map((x) => (x === c ? 'y' : x)); const l = lv.lamps[0]; l.needs = l.needs.length > 2 ? ['y', 'y', 'b'] : ['y', 'y']; if (lv.lamps.some((q, k) => k && new Set(q.needs).size < q.needs.length)) return null; if (lv.lamps.length > 1 && lv.flies.some((f) => !lv.lamps.some((q) => q.needs.includes(f.c)))) return null; }
    if (idea === 'hedgehog') { let q = null; for (let t = 0; t < 40 && !q; t++) { const z = [pick(R, sym ? [0] : [-1.5, -0.75, 0, 0.75, 1.5]), Math.round((R() - 0.5) * 9) * 0.7]; if ([...flies, ...at].every((u) => d2(u, z) > 1.85) && clear(z, z, obs, 1.1)) q = z; } if (!q) return null; lv.nest = q; }
    if (idea === 'sleeper') { const c = lv.flies.map((f, i) => i).filter((i) => !lv.flies[i].fixed && lv.flies[i].mirrors === undefined && !lv.flies.some((g) => g.mirrors === i)); if (!c.length) return null; lv.flies[pick(R, c)].asleep = true; }
    if (idea === 'mirror') { if (lv.flies[1].at[0] !== -lv.flies[0].at[0]) return null; lv.flies[1].mirrors = 0; lv.mirror = true; for (const l of lv.lamps) if (l.needs.includes('y') && l.needs.includes('b') && l.at[0] !== 0) return null; }
    if (idea === 'fixed') { const c = lv.flies.map((f, i) => i).filter((i) => !lv.flies[i].asleep && lv.flies[i].mirrors === undefined && !lv.flies.some((g) => g.mirrors === i) && !lv.flies.some((g, j) => j !== i && g.c === lv.flies[i].c)); if (!c.length) return null; const i = pick(R, c); const mine = lv.lamps.map((l, k) => k).filter((k) => lv.lamps[k].needs.includes(lv.flies[i].c)).sort(() => R() - 0.5); lv.flies[i].fixed = mine; }
    if (idea === 'order') { const o = lv.lamps.map((_, k) => k + 1).sort(() => R() - 0.5); lv.lamps.forEach((l, k) => { l.n = o[k]; }); }
    if (idea === 'paint') { const q = free(() => true); if (!q) return null; const last = lv.flies.length - 1; if (lv.flies.length > 2 && !lv.flies[last].asleep && !lv.flies[last].fixed) { lv.paints = [{ at: q, c: lv.flies[last].c }]; lv.flies.pop(); } else return null; }
  }
  if (p.role === 'show' && lv.flies.length > 3) return null; return lv;
}
/** A light with nothing to do puzzles a child for the wrong reason: every light must be needed. */
export const idle = (lv, seq) => lv.flies.some((f, i) => f.mirrors === undefined && !f.fixed && !seq[i].some((q) => q[0] === 'L' || q[0] === 'M'));
const USE = { sleeper: 'W', paint: 'P' };
export function build(lv, p) {
  const pre = prepare(lv); const opt = { extra: p.ideas.filter((i) => USE[i]).length > 1 ? 2 : 1, cap: 9000, pre }; const st = study(lv, { ...opt, warm: STRICT }); if (!st || !st.good.length) return null;
  let c = st.good.filter((g) => sum(g.r.wait) <= 0.6); for (const i of p.ideas) if (USE[i]) c = c.filter((g) => g.p.seq.some((s) => s.some((q) => q[0] === USE[i]))); c = c.filter((g) => !idle(lv, g.p.seq)); if (!c.length) return null;
  c.sort((a, b) => sum(a.r.len) - sum(b.r.len)); const best = c[0]; const most = Math.max(...best.r.len); lv.glow = lv.flies.map(() => Math.ceil(Math.max(most * 1.25, most + 1.5) * 2) / 2); // one length for every light: one thing to explain
  const kind = study(lv, { ...opt, warm: KIND }); if (kind.good.some((g) => idle(lv, g.p.seq))) return null; if (kind.ch === null || kind.ch < p.ch[0] || kind.ch > p.ch[1]) return null; if (p.trick === false && (kind.thumb || kind.trick)) return null; if (p.trick === 'thumb' && kind.thumb) return null;
  // sensible tries: everything a child could try that is not plainly impossible
  const list = plans(lv, pre, opt); const why = {}; let tries = 0; for (const q of list) { const w = cause(lv, pre, q, { warm: KIND }); if (w === 'asleep' || w === 'closed' || w === 'who') continue; tries++; if (w && changes(kind.greedy.p, q) <= 2) why[w] = (why[w] ?? 0) + 1; }
  const guess = kind.good.length / tries; if (guess < p.guess[0] || guess > p.guess[1]) return null; if (p.ideas.includes('hedgehog') && !why.hedgehog) return null;
  const ex = opt.extra; const y = play(lv, pre, kind.greedy.p, rng(p.n), { extra: ex, runs: 16, max: 14 }); if (y.mean > p.tries[1] * 1.15 || y.mean < p.tries[0] * 0.85) return null; const y2 = play(lv, pre, kind.greedy.p, rng(p.n + 9), { extra: ex, runs: 60, max: 20 }); if (y2.mean > p.tries[1] || y2.mean < p.tries[0]) return null;
  const open = study({ ...lv, glow: null }, { ...opt, warm: KIND }); const bites = open.good.length > kind.good.length * 1.2 || (!kind.trick && open.trick) || (!kind.thumb && open.thumb);
  const tot = sum(Object.values(why)); const causes = Object.entries(why).filter(([, n]) => n / tot >= 0.15).map(([w]) => w).sort();
  return { lv, best: { seq: best.p.seq, share: best.p.share, avoid: best.p.avoid, T: best.r.T, end: best.r.end }, stat: { bites, mean: +y2.mean.toFixed(1), p90: y2.p90, ch: kind.ch, straight: kind.straight, thumb: kind.thumb, trick: kind.trick, guess, plans: tries, good: kind.good.length, causes } };
}
if (process.argv[1].endsWith('make.mjs')) { const [from, step, sec] = process.argv.slice(2).map(Number); const { writeFileSync } = await import('fs'); const { readFileSync, existsSync } = await import('fs'); const again = process.argv[5] === 'again'; const only = process.argv[7]?.split(',').map(Number); const old = again ? JSON.parse(readFileSync(`${process.env.PLAIN ? "plain" : "pool"}-${from}.json`)) : {}; const out = {};
  for (let n = from; n <= 200; n += step) { const p = place(n), R = rng(n * 7919 + (again ? 2 + n : 1) + (only ? 555 + (+process.env.SALT || 0) : 0)), t0 = Date.now(); if (only ? !only.includes(n) : again && old[n].length >= (+process.argv[6] || 10)) { out[n] = old[n]; continue; } const got = again ? old[n].filter((e) => !process.env.FRESH && (e.steady ?? steady(e, n))) : []; let seen = 0; while (Date.now() - t0 < sec * 1000 && got.length < (only ? 120 : 40)) { const lv = lattice(R, p); if (!lv) continue; seen++; const b = build(lv, p); if (b && b.stat.p90 <= 12 && steady(b, n)) { b.steady = true; got.push(b); } } out[n] = got; if (!got.length) console.log(n, p.role, p.ideas.join('+'), 'seen', seen, 'got', got.length); }
  writeFileSync(`${process.env.PLAIN ? "plain" : "pool"}-${from}.json`, JSON.stringify(out)); console.log('part', from, 'pool', Object.values(out).map((x) => x.length).join(' ')); }
