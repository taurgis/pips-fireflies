// One generator per idea. Each returns a level without glow, or null.
import { board } from './gen.mjs'; import { d2, clear } from './geo.mjs';
const r1 = (p) => p.map((v) => Math.round(v * 10) / 10); const COL = ['y', 'b', 'r', 'g'];
const spot = (R, lv, far = 1.7) => { const q = [...lv.flies.map((f) => f.at), ...lv.lamps.map((l) => l.at), ...(lv.flowers ?? []), ...(lv.logs ?? []).flat()]; for (let t = 0; t < 60; t++) { const p = r1([(R() - 0.5) * 6.4, (R() - 0.5) * 8.6]); if (q.every((z) => d2(z, p) > far) && clear(p, p, lv.obs, 0.6)) return p; } return null; };
export const IDEAS = {
  plain: (R, s) => board(R, s),
  flower: (R, s) => { const lv = board(R, s); if (!lv) return null; const p = spot(R, lv); if (!p) return null; lv.flowers = [p]; return lv; },
  log: (R, s) => { const lv = board(R, s); if (!lv) return null; lv.logs = [[spot(R, lv), null]]; if (!lv.logs[0][0]) return null; const a = lv.logs[0][0]; lv.logs = []; for (let t = 0; t < 40; t++) { const b = spot(R, lv); if (b && d2(a, b) > 4) { lv.logs = [[a, b]]; return lv; } } return null; },
  paint: (R, s) => { const lv = board(R, s); if (!lv) return null; // a flower gives its colour: either to a light of a colour nobody has, or as a second way
    const p = spot(R, lv); if (!p) return null; const c = lv.lamps[Math.floor(R() * lv.lamps.length)].needs[0]; const last = lv.flies.length - 1; if (lv.flies.length > 2 && R() < 0.7) { const gone = lv.flies[last].c; lv.flies.pop(); lv.paints = [{ at: p, c: gone }]; } else lv.paints = [{ at: p, c }]; return lv; },
  hedgehog: (R, s) => { const lv = board(R, s); if (!lv) return null; const q = [...lv.flies, ...lv.lamps].map((x) => x.at); for (let t = 0; t < 60; t++) { const p = r1([(R() - 0.5) * 5, (R() - 0.5) * 6]); if (q.every((z) => d2(z, p) > 1.9) && clear(p, p, lv.obs, 1.3)) { lv.nest = p; return lv; } } return null; },
  triple: (R, s) => board(R, { ...s, triple: true }),
  same: (R, s) => { const lv = board(R, s); if (!lv) return null; lv.flies[lv.flies.length - 1].c = lv.flies[0].c; for (const l of lv.lamps) l.needs = l.needs.map((c) => (c === COL[lv.flies.length - 1] ? lv.flies[0].c : c)); return lv.lamps.some((l) => new Set(l.needs).size < 2) ? null : lv; },
  order: (R, s) => { const lv = board(R, s); if (!lv) return null; lv.lamps.forEach((l, k) => { l.n = k + 1; }); return lv; },
  sleeper: (R, s) => { const lv = board(R, s); if (!lv) return null; lv.flies[Math.floor(R() * lv.flies.length)].asleep = true; return lv; },
  fixed: (R, s) => { const lv = board(R, s); if (!lv) return null; const i = Math.floor(R() * lv.flies.length); const mine = lv.lamps.map((l, k) => k).filter((k) => lv.lamps[k].needs.includes(lv.flies[i].c)); if (R() < 0.5) mine.reverse(); lv.flies[i].fixed = mine; return lv; },
  gate: (R, s) => { const lv = board(R, { ...s, obs: Math.min(1, s.obs) }); if (!lv) return null; // a hedge right across, with one gate
    const z = Math.round((R() - 0.5) * 40) / 10, gx = Math.round((R() - 0.5) * 40) / 10; const pts = [...lv.flies, ...lv.lamps]; if (pts.some((p) => Math.abs(p.at[1] - z) < 0.95)) return null; const k = Math.floor(R() * lv.lamps.length);
    lv.obs = lv.obs.filter((o) => Math.min(Math.abs(o[1] - z), Math.abs(o[3] - z)) > 2.2); lv.obs.push([-4.2, z, gx - 1, z, 0.3], [gx + 1, z, 4.2, z, 0.3]); lv.gates = [{ at: [gx, z], cap: [gx - 1, z, gx + 1, z, 0.3], lamp: k }];
    if (!pts.some((p) => p.at[1] < z) || !pts.some((p) => p.at[1] > z)) return null; return lv; },
  mirror: (R, s) => { const lv = board(R, s); if (!lv) return null; const a = lv.flies[0].at; if (Math.abs(a[0]) < 0.9) return null; lv.flies[1].at = [-a[0], a[1]]; lv.flies[1].mirrors = 0; lv.mirror = true; for (const l of lv.lamps) if (l.needs.includes('y') && l.needs.includes('b')) l.at = [0, l.at[1]];
    const pts = [...lv.flies, ...lv.lamps].map((p) => p.at); for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) if (d2(pts[i], pts[j]) < 1.7) return null; const mir = lv.obs.map((o) => [-o[0], o[1], -o[2], o[3], o[4]]); if (pts.some((p) => !clear(p, p, [...lv.obs, ...mir], 0.6))) return null; return lv; },
};
const both = (a, b) => (R, s) => { const lv = IDEAS[a](R, s); return lv && b(R, lv); };
const nap = (R, lv) => { const c = lv.flies.map((f, i) => i).filter((i) => !lv.flies[i].fixed); lv.flies[c[Math.floor(R() * c.length)]].asleep = true; return lv; };
IDEAS['same+sleeper'] = both('same', nap); IDEAS['paint+sleeper'] = both('paint', nap); IDEAS['order+sleeper'] = both('order', nap);
IDEAS['same+order'] = both('same', (R, lv) => { lv.lamps.forEach((l, k) => { l.n = k + 1; }); return lv; });
IDEAS['same+triple'] = (R, s) => IDEAS.same(R, { ...s, triple: true });
export const USES = { flower: 'F', log: 'HI', gate: 'G', sleeper: 'W', paint: 'P', 'same+sleeper': 'W', 'paint+sleeper': 'W', 'order+sleeper': 'W' };
