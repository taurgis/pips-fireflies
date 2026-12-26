// The rules of ../rules/rules.mjs plus the six ideas of docs/design.md section 4: two lights of one
// colour, a sleepyhead (`asleep`), a mirror (`mirrors`), an old firefly (`route`), lanterns in turn
// (`n`) and three colours. Without those fields it answers as the basic rules do, but for one thing that a
// child test asked for: a light that flies circles at a lantern waits there (`stays`).
import { at, lengths, length, dist } from '../rules/path.mjs';

// Played kindly, checked strictly: a level only gets in when its plan also works with STRICT, so a
// wandering finger does not spoil a good plan (docs/research/levels.md).
export const REACH = 1;     // so close counts as "at" a lantern or a flower
export const WARM = 2;      // steps of flying that a first light keeps glowing in a lantern
export const STRICT = { reach: 0.75, warm: 1 };
export const NEST = 1.2;    // the hedgehog's sleeping place
const STEP = 0.05;

/** Every moment this line comes to a place: one for each visit, at the closest point. */
export function passes(path, len, place, reach = REACH) {
  const out = []; let best = null;
  for (let i = 0; i < path.length; i++) {
    const d = dist(path[i], place);
    if (d < reach) { if (!best || d < best.d - 0.02) best = { d, s: len[i] }; } else if (best) { out.push(best.s); best = null; }
  }
  if (best) out.push(best.s);
  return out;
}
/** The same for a lantern, with how long the light stays: circles within 1.5 reach of it are a way to
 *  wait. Without circles `s` and `until` are the same. */
export function stays(path, len, place, reach = REACH) {
  const d = path.map((p) => dist(p, place)); const out = [];
  for (let i = 0; i < path.length; i++) if (d[i] < reach) {
    let j = i; while (j < path.length && d[j] <= reach * 1.5) j++;
    let b = i; for (let k = i; k < j; k++) if (d[k] < reach && d[k] < d[b] - 0.02) b = k;
    const come = len[i] + reach; const gone = j < path.length ? len[j] - d[j] : len[j - 1];
    out.push({ s: come < len[b] - 0.1 ? come : len[b], until: gone > len[b] + 0.1 ? gone : len[b] }); i = j;
  }
  return out;
}
/** Which colour a light has after s steps: a flower paints it from its closest point on. */
export function colours(level, fly, path, len, reach = REACH) {
  const list = [{ s: 0, color: fly.color }];
  for (const f of level.flowers ?? []) for (const s of passes(path, len, f.at, reach)) list.push({ s, color: f.color });
  return list.sort((a, b) => a.s - b.s);
}
export const colourAt = (list, s) => { let c = list[0].color; for (const e of list) if (e.s <= s + 1e-6) c = e.color; return c; };

/** Lines nobody draws: the old firefly always flies its own round, the reflection copies its friend. */
export function withOwn(level, paths) {
  return level.flies.map((f, i) => (f.route ? f.route : f.mirrors !== undefined ? paths[f.mirrors]?.map(([x, z]) => [-x, z]) ?? null : paths[i]));
}
/** When does every light set off? A sleeping one starts when another flies past its bed. */
function starts(level, t, reach) {
  const from = level.flies.map((f) => (f.asleep ? Infinity : 0));
  for (let r = 0; r < level.flies.length; r++) level.flies.forEach((f, i) => { if (f.asleep) t.forEach((a, j) => { if (j !== i && from[j] < Infinity && a.path.length > 1) for (const s of passes(a.path, a.len, f.at, reach)) from[i] = Math.min(from[i], from[j] + s); }); });
  return from;
}
/** Everything that will happen with these lines. Lines may be null: that light stays home. */
export function play(level, drawn, { reach = REACH, warm = WARM } = {}) {
  const t = withOwn(level, drawn).map((p, i) => { const path = p && p.length > 1 ? p : [level.flies[i].at]; const len = lengths(path); return { path, len, end: length(path), hues: colours(level, level.flies[i], path, len, reach) }; });
  const from = starts(level, t, reach); t.forEach((a, i) => { a.from = from[i]; });
  const events = []; from.forEach((s, i) => { if (level.flies[i].asleep && s < Infinity) events.push({ s, type: 'up', fly: i }); });
  const lamps = []; const order = level.lamps.map((_, k) => k).sort((a, b) => (level.lamps[a].n ?? 0) - (level.lamps[b].n ?? 0)); let last = -1; let chain = true;
  for (const k of order) { const l = level.lamps[k];
    const v = l.needs.map((c) => t.flatMap((a, i) => (a.path.length > 1 && a.from < Infinity ? stays(a.path, a.len, l.at, reach).filter(({ s }) => colourAt(a.hues, s) === c).map(({ s, until }) => ({ fly: i, s: s + a.from, until: Math.min(until, a.hues.find((h) => h.s > s + 1e-6 && h.color !== c)?.s ?? Infinity) + a.from })) : [])));
    // one glow for every time a light is there; a colour wanted twice gives the first light the first half
    v.forEach((list, side) => { const halves = l.needs.flatMap((c, i) => (c === l.needs[side] ? [i] : [])); const lights = [...new Set([...list].sort((a, b) => a.s - b.s).map((x) => x.fly))];
      for (const x of list) if (halves[Math.min(lights.indexOf(x.fly), halves.length - 1)] === side) events.push({ s: x.s, type: 'glow', lamp: k, side }); });
    // one visit for every wish, by different lights; with numbers only after the lantern before it
    let best = null; const go = (side, got) => { if (side === v.length) { let s = Math.max(...got.map((x) => x.s)); const gone = Math.min(...got.map((x) => x.until)); const gap = Math.max(0, s - gone); if (l.n > 1 && s <= last && gone > last + 0.02) s = last + 0.02; const early = l.n > 1 && s <= last; const score = gap + (early ? 100 : 0); if (!best || score < best.score || (score === best.score && s < best.s)) best = { gap, early, score, pair: got, s }; return; } for (const x of v[side]) if (!got.some((y) => y.fly === x.fly)) go(side + 1, [...got, x]); };
    go(0, []); const lit = !!best && best.gap <= warm && !best.early && (!(l.n > 1) || chain); if (l.n) { chain = lit; if (lit) last = best.s; }
    if (lit) events.push({ s: best.s + 0.01, type: 'lit', lamp: k }); lamps[k] = { visits: v, best, lit }; }
  t.forEach((a, i) => a.hues.slice(1).forEach((h) => events.push({ s: h.s + a.from, type: 'paint', fly: i, color: h.color })));
  const end = Math.max(0, ...t.map((a) => (a.from < Infinity ? a.from + a.end : 0)));
  const nests = (level.sleepers ?? []).map((p, k) => {
    for (let s = 0; s <= end; s += STEP) {
      const near = t.map((a, i) => (a.path.length > 1 && dist(at(a.path, a.len, s - a.from).p, p.at) < NEST ? i : -1)).filter((i) => i >= 0);
      if (near.length > 1) { events.push({ s, type: 'wake', nest: k }); return { s, flies: near }; }
    }
    return null;
  });
  events.sort((a, b) => a.s - b.s);
  const woken = nests.some(Boolean); const all = lamps.every((l) => l.lit); const abed = from.findIndex((s, i) => s === Infinity && level.flies[i].asleep);
  const why = woken ? 'wake' : all ? 'win' : abed >= 0 ? 'abed' : lamps.some((l) => !l.best) ? 'alone' : lamps.some((l) => l.best.gap > warm) ? 'late' : 'order';
  return { ok: all && !woken, why, abed, lamps, nests, events, end, tracks: t };
}
