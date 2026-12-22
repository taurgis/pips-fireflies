// Exact solver on plans. A plan = for every light, which stops it makes and in which order. A longer line is a wait.
import { ways } from './geo.mjs';
export const WARM = 1.5, NAP = +(process.env.NAP ?? 5), LATE = 60, NEST = 1.2;
const perms = (a) => (a.length < 2 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [x, ...p])));

/** Stops and distances. kinds: S start, L lantern, F flower (nap), G gate, H/I log ends, W wake a sleeper, M mirrored lantern */
export function prepare(lv) {
  const pts = [], stop = [];
  const add = (kind, k, at) => { pts.push(at); stop.push({ kind, k, at }); return pts.length - 1; };
  const ix = { S: [], L: [], F: [], G: [], H: [], I: [], M: [], P: [] };
  lv.flies.forEach((f, k) => ix.S.push(add('S', k, f.at)));
  lv.lamps.forEach((l, k) => ix.L.push(add('L', k, l.at)));
  (lv.flowers ?? []).forEach((p, k) => ix.F.push(add('F', k, p)));
  (lv.gates ?? []).forEach((g, k) => ix.G.push(add('G', k, g.at)));
  (lv.logs ?? []).forEach((g, k) => { ix.H.push(add('H', k, g[0])); ix.I.push(add('I', k, g[1])); });
  (lv.paints ?? []).forEach((g, k) => ix.P.push(add('P', k, g.at)));
  if (lv.mirror) lv.lamps.forEach((l, k) => ix.M.push(add('M', k, [-l.at[0], l.at[1]])));
  const walls = [...(lv.obs ?? []), ...(lv.mirror ? (lv.obs ?? []).map((o) => [-o[0], o[1], -o[2], o[3], o[4]]) : [])];
  const closed = ways(pts, [...walls, ...(lv.gates ?? []).map((g) => g.cap)], lv.scale);
  const open = lv.gates?.length ? ways(pts, walls, lv.scale) : closed;
  // a leg to or from an open gate may touch that gate only
  const D = closed.D.map((r) => r.slice());
  (lv.gates ?? []).forEach((g, k) => { const others = ways(pts, [...walls, ...lv.gates.filter((_, j) => j !== k).map((q) => q.cap)], lv.scale); const i = ix.G[k]; for (let j = 0; j < pts.length; j++) { D[i][j] = others.D[i][j]; D[j][i] = others.D[j][i]; } });
  let around = null; if (lv.nest) around = ways(pts, [...walls, [...lv.nest, ...lv.nest, NEST - 0.42]], lv.scale);
  return { pts, stop, ix, D, closed, open, around };
}
/** Every way to share the lanterns' wishes among the lights, and every order. */
export function plans(lv, pre, { extra = 1, cap = 40000 } = {}) {
  const { ix } = pre;
  const needs = lv.lamps.flatMap((l, k) => l.needs.map((c) => ({ k, c })));
  let shares = [[]];
  for (const n of needs) shares = shares.flatMap((s) => lv.flies.map((f, i) => [f, i]).filter(([f, i]) => (f.c === n.c || (!f.fixed && f.mirrors === undefined && (lv.paints ?? []).some((p) => p.c === n.c))) && !s.some((x) => x.k === n.k && (x.i === i || (x.c === n.c && x.i > i)))).map(([, i]) => [...s, { ...n, i }]));
  const free = []; (lv.flowers ?? []).forEach((_, k) => free.push(['F', ix.F[k]])); (lv.gates ?? []).forEach((_, k) => free.push(['G', ix.G[k]]));
  (lv.logs ?? []).forEach((_, k) => free.push(['H', ix.H[k], ix.I[k]], ['I', ix.I[k], ix.H[k]]));
  (lv.paints ?? []).forEach((_, k) => free.push(['P', ix.P[k]]));
  lv.flies.forEach((f, k) => { if (f.asleep) free.push(['W', ix.S[k]]); });
  // a light that flew through a flower has the colour of that flower from then on
  const right = (i, s, share) => { let c = lv.flies[i].c; return s.every((q) => { if (q[0] === 'P') { c = lv.paints[ix.P.indexOf(q[1])].c; return true; } if (q[0] !== 'L') return true; return share.some((x) => x.i === i && ix.L[x.k] === q[1] && x.c === c); }); };
  const seqs = (i, must, theirs) => { const f = lv.flies[i];
    if (f.fixed) return [f.fixed.map((k) => ['L', ix.L[k]])];
    if (f.mirrors !== undefined) return [[]]; // flies along with somebody else's line
    const twin = lv.flies.findIndex((g) => g.mirrors === i);
    const base = perms([...must.map((k) => ['L', ix.L[k]]), ...(twin >= 0 ? theirs(twin).map((k) => ['M', ix.M[k]]) : [])]);
    let out = base; let last = base;
    for (let e = 0; e < extra; e++) { const more = []; for (const s of last) for (const x of free) { if (x[0] === 'W' && x[1] === ix.S[i]) continue; if (s.some((q) => q[1] === x[1])) continue; for (let p = 0; p <= s.length; p++) { if (p === s.length && x[0] !== 'W') continue; more.push([...s.slice(0, p), x, ...s.slice(p)]); } } last = more; out = out.concat(more); }
    const seen = new Set(); return out.filter((s) => { const k = JSON.stringify(s); if (seen.has(k)) return false; seen.add(k); return true; }); };
  const all = [];
  for (const share of shares) {
    const per = lv.flies.map((_, i) => { const must = share.filter((x) => x.i === i).map((x) => x.k); return seqs(i, must, (j) => share.filter((x) => x.i === j).map((x) => x.k)).filter((q) => !lv.paints || right(i, q, share)); });
    // needs with nobody else to do them on a fixed line must fit that line
    if (lv.flies.some((f, i) => f.fixed && share.some((x) => x.i === i && !f.fixed.includes(x.k)))) continue;
    let combos = [[]]; for (const p of per) { combos = combos.flatMap((c) => p.map((s) => [...c, s])); if (combos.length > cap) return null; }
    for (const c of combos) all.push({ share, seq: c });
    if (all.length > cap) return null;
  }
  if (!lv.nest) return all;
  const near = lv.flies.map((_, i) => i); return all.flatMap((p) => [p, ...near.map((i) => ({ ...p, avoid: near.map((j) => j === i) }))]);
}
/** Earliest times for a plan. null when lights wait for each other for ever or a way is closed. */
export function time(lv, pre, plan, { taut = false, warm = WARM, why = null } = {}) {
  const no = (w) => { if (why) why.w = w; return null; };
  const { ix } = pre; const n = lv.flies.length; const DD = lv.flies.map((_, i) => (plan.avoid?.[i] ? pre.around.D : pre.D));
  const T = plan.seq.map((s) => new Array(s.length).fill(0)); const start = new Array(n).fill(0); const lit = new Array(lv.lamps.length).fill(0);
  const visits = lv.lamps.map((l, k) => plan.share.filter((x) => x.k === k).map((x) => { const m = lv.flies[x.i].mirrors; const i = m ?? x.i; const at = m === undefined ? ix.L[k] : ix.M[k]; return [i, plan.seq[i].findIndex((q) => q[1] === at)]; }));
  if (visits.some((v) => v.some((q) => q[1] < 0))) return no('who');
  for (let i = 0; i < n; i++) if (lv.flies[i].asleep && !plan.seq.some((s) => s.some((q) => q[0] === 'W' && q[1] === ix.S[i]))) return no('asleep');
  for (let round = 0; round < 60; round++) { let moved = false; const up = (a, i, v) => { if (v > a[i] + 1e-6) { a[i] = v; moved = true; } };
    for (let i = 0; i < n; i++) { let at = ix.S[i], t = start[i];
      plan.seq[i].forEach((q, j) => { const e = t + DD[i][at][q[1]]; up(T[i], j, e); if (q[0] === 'G') up(T[i], j, lit[lv.gates[ix.G.indexOf(q[1])].lamp]); t = T[i][j] + (q[0] === 'F' ? NAP : 0) + (q[2] !== undefined ? 0.5 : 0); at = q[2] ?? q[1]; });
      plan.seq[i].forEach((q, j) => { if (q[0] === 'W') up(start, ix.S.indexOf(q[1]), T[i][j]); }); }
    visits.forEach((v, k) => { const m = Math.max(...v.map(([i, j]) => T[i][j])); up(lit, k, m); if (!taut) for (const [i, j] of v) { if (!lv.flies[i].fixed) up(T[i], j, m - warm); }
      if (lv.lamps[k].n > 1) { const b = lv.lamps.findIndex((l) => l.n === lv.lamps[k].n - 1); if (!taut) for (const [i, j] of v) up(T[i], j, lit[b] + 0.5); } });
    if (T.some((r) => r.some((x) => x === Infinity))) return no('closed'); if (T.some((r) => r.some((x) => x > LATE))) return no('loop');
    if (!moved) break; if (round === 59) return no('loop'); }
  // check windows (needed for taut lines and fixed lights) and the used length of line
  for (const v of visits) { const t = v.map(([i, j]) => T[i][j]); if (Math.max(...t) - Math.min(...t) > warm + 1e-6) return no('early'); }
  for (let k = 0; k < lit.length; k++) if (lv.lamps[k].n > 1) { const b = lv.lamps.findIndex((l) => l.n === lv.lamps[k].n - 1); if (lit[k] < lit[b] + 0.3) return no('order'); }
  const len = [], direct = [];
  for (let i = 0; i < n; i++) { let at = ix.S[i], t = start[i], L = 0, X = 0; plan.seq[i].forEach((q, j) => { const d = DD[i][at][q[1]]; X += d; L += q[0] === 'G' ? d : T[i][j] - t; t = T[i][j] + (q[0] === 'F' ? NAP : 0) + (q[2] !== undefined ? 0.5 : 0); at = q[2] ?? q[1]; }); len.push(L); direct.push(X); }
  if (lv.nest) { // two lights at the hedgehog at once wake it
    const busy = []; for (let i = 0; i < n; i++) { if (plan.avoid?.[i]) continue; let at = ix.S[i]; plan.seq[i].forEach((q, j) => { const w = pre.closed.way(at, q[1]); let end = T[i][j]; for (let k = w.length - 1; k > 0; k--) { const l = Math.hypot(w[k][0] - w[k - 1][0], w[k][1] - w[k - 1][1]); const m = Math.max(1, Math.ceil(l / 0.2)); for (let z = 0; z <= m; z++) { const f = z / m; const p = [w[k][0] + (w[k - 1][0] - w[k][0]) * f, w[k][1] + (w[k - 1][1] - w[k][1]) * f]; if (Math.hypot(p[0] - lv.nest[0], p[1] - lv.nest[1]) < NEST) busy.push([i, end - l * f]); } end -= l; } at = q[1]; }); }
    for (const a of busy) for (const b of busy) if (a[0] < b[0] && Math.abs(a[1] - b[1]) < 0.8) return no('hedgehog'); }
  return { T, start, lit, len, direct, visits, wait: len.map((l, i) => l - direct[i]), end: Math.max(...lit) };
}
const nearestFirst = (D, from, set) => { const out = []; let at = from; const left = [...set]; while (left.length) { left.sort((a, b) => D[at][a] - D[at][b]); at = left.shift(); out.push(at); } return out; };
/** The plan of a child who does not think ahead: nearest light for each wish, nearest lantern first, nothing extra. */
export function greedy(lv, pre) {
  const { D, ix } = pre; const share = [];
  lv.lamps.forEach((l, k) => l.needs.forEach((c) => { const who = lv.flies.map((f, i) => i).filter((i) => (lv.flies[i].c === c || (lv.paints && !lv.flies.some((f, j) => f.c === c && !share.some((x) => x.i === j && x.k === k)) && !lv.flies[i].fixed && lv.flies[i].mirrors === undefined)) && !share.some((x) => x.i === i && x.k === k) && (!lv.flies[i].fixed || lv.flies[i].fixed.includes(k))); who.sort((a, b) => D[ix.S[a]][ix.L[k]] - D[ix.S[b]][ix.L[k]]); share.push({ k, c, i: who[0] }); }));
  if (share.some((x) => x.i === undefined)) return null;
  for (const a of share) for (const b of share) if (a.k === b.k && a.c === b.c && share.indexOf(a) < share.indexOf(b) && a.i > b.i) [a.i, b.i] = [b.i, a.i]; // two of one colour: it does not matter which is which
  const seq = lv.flies.map((f, i) => { if (f.fixed) return f.fixed.map((k) => ['L', ix.L[k]]); if (f.mirrors !== undefined) return []; const twin = lv.flies.findIndex((g) => g.mirrors === i);
    const own = nearestFirst(D, ix.S[i], share.filter((x) => x.i === i).map((x) => ix.L[x.k])); // the twin's lanterns come as an afterthought
    return [...own, ...nearestFirst(D, own.at(-1) ?? ix.S[i], share.filter((x) => x.i === twin).map((x) => ix.M[x.k]))].map((p) => [ix.M.includes(p) ? 'M' : 'L', p]); });
  if (false) seq.forEach((s, i) => { const own = [], later = {}; for (const q of s) { const x = share.find((y) => y.i === i && ix.L[y.k] === q[1]); if (!x || x.c === lv.flies[i].c) own.push(q); else (later[x.c] ??= []).push(q); } s.length = 0; s.push(...own); for (const [c, l] of Object.entries(later)) s.push(['P', ix.P[lv.paints.findIndex((p) => p.c === c)]], ...l); });
  // somebody has to wake a sleeper: the nearest light, before anything else
  lv.flies.forEach((f, j) => { if (!f.asleep) return; const w = lv.flies.map((_, i) => i).filter((i) => !lv.flies[i].asleep && !lv.flies[i].fixed && lv.flies[i].mirrors === undefined).sort((a, b) => D[ix.S[a]][ix.S[j]] - D[ix.S[b]][ix.S[j]])[0]; if (w === undefined) return; seq[w].unshift(['W', ix.S[j]]); });
  // a closed gate is on the only way: go through it
  (lv.gates ?? []).forEach((g, k) => seq.forEach((s, i) => { let at = ix.S[i]; for (let p = 0; p < s.length; p++) { if (D[at][s[p][1]] === Infinity) { s.splice(p, 0, ['G', ix.G[k]]); break; } at = s[p][1]; } }));
  return { share, seq };
}
/** The plan of a child who has found the trick: everybody takes the lanterns in the same order, the one nearest to all first. */
export function together(lv, pre, g = greedy(lv, pre)) { const { D, ix } = pre; const S = (x) => ix.S[lv.flies[x.i].mirrors ?? x.i];
  const rank = lv.lamps.map((_, k) => { const w = g.share.filter((x) => x.k === k); return Math.max(...w.map((x) => D[S(x)][lv.flies[x.i].mirrors === undefined ? ix.L[k] : ix.M[k]])); });
  const of = (q) => { const k = ix.L.indexOf(q[1]) >= 0 ? ix.L.indexOf(q[1]) : ix.M.indexOf(q[1]); return k < 0 ? null : rank[k]; };
  return { share: g.share, seq: g.seq.map((s, i) => { if (lv.flies[i].fixed) return s; const core = s.filter((q) => of(q) !== null).sort((a, b) => of(a) - of(b)); let p = 0; return s.map((q) => (of(q) === null ? q : core[p++])); }) }; }
/** How many things a child has to do differently from the plan that comes first. */
export function changes(a, b) {
  let n = 0;
  for (const x of a.share) if (!b.share.some((y) => y.k === x.k && y.c === x.c && y.i === x.i)) n++;
  a.seq.forEach((s, i) => { const p = s.map((z) => z[1]), r = b.seq[i].map((z) => z[1]); if (p.filter((z) => r.includes(z)).join() !== r.filter((z) => p.includes(z)).join()) n++; // another order
    n += b.seq[i].filter((z) => z[0] !== 'L' && z[0] !== 'M' && !p.includes(z[1])).length; });
  if (b.avoid) n += b.avoid.filter((x, i) => x && !a.avoid?.[i]).length;
  return n;
}
/** With a colour flower the first idea is the plan with the shortest lines. */
function shortest(lv, pre, list) { let best = null; for (const p of list) { let d = 0; p.seq.forEach((s, i) => { let at = pre.ix.S[i]; for (const q of s) { d += pre.D[at][q[1]]; at = q[1]; } }); if (lv.flies.some((f, i) => f.asleep && !p.seq.some((s) => s.some((q) => q[1] === pre.ix.S[i])))) continue; if (!best || d < best.d) best = { d, p }; } return best?.p ?? null; }
/** Everything about a level. glow: number, list, or null for lines as long as you like. */
export function study(lv, opt = {}) {
  const pre = opt.pre ?? prepare(lv); const list = plans(lv, pre, opt); if (!list) return null;
  const fits = (r) => r && (!lv.glow || r.len.every((l, i) => l <= lv.glow[i] + 1e-6));
  const g = lv.paints ? shortest(lv, pre, list) : greedy(lv, pre); if (!g) return null; const gt = time(lv, pre, g, opt); const gs = time(lv, pre, g, { taut: true });
  const good = []; const core = { n: 0, ok: 0 };
  for (const p of list) { const r = time(lv, pre, p, opt); const bare = p.seq.every((s) => s.every((q) => 'LMWGP'.includes(q[0]))); if (bare) core.n++; if (fits(r)) { good.push({ p, r, ch: changes(g, p) }); if (bare) core.ok++; } }
  good.sort((a, b) => a.ch - b.ch || a.r.end - b.r.end);
  return { pre, plans: list.length, good, share: good.length / list.length, core, straight: !!fits(gs), thumb: !!fits(gt), greedy: { p: g, r: gt }, trick: !!fits(time(lv, pre, together(lv, pre, g), opt)), ch: good.length ? good[0].ch : null };
}

/** Why does this plan not work? far: the way itself is too long. early: somebody would have to wait longer than the glow lasts. */
export function cause(lv, pre, plan, opt) { const why = {}; const r = time(lv, pre, plan, { ...opt, why }); if (!r) return why.w; if (!lv.glow) return null; if (r.direct.some((d, i) => d > lv.glow[i] + 1e-6)) return 'far'; if (r.len.some((d, i) => d > lv.glow[i] + 1e-6)) return lv.lamps.some((l) => l.n) ? 'order' : 'early'; return null; }
