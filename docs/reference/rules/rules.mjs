// The rules of Pip's Fireflies, without any picture. The game, the preview under the finger, the
// hint and the level maker all use this file.
import { at, lengths, length, dist } from './path.mjs';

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
/** Which colour a light has after s steps: a flower paints it from its closest point on. */
export function colours(level, fly, path, len, reach = REACH) {
  const list = [{ s: 0, color: fly.color }];
  for (const f of level.flowers ?? []) for (const s of passes(path, len, f.at, reach)) list.push({ s, color: f.color });
  return list.sort((a, b) => a.s - b.s);
}
export const colourAt = (list, s) => { let c = list[0].color; for (const e of list) if (e.s <= s + 1e-6) c = e.color; return c; };

/** Everything that will happen with these lines. Lines may be null: that light stays home. */
export function play(level, paths, { reach = REACH, warm = WARM } = {}) {
  const t = paths.map((p, i) => { const path = p && p.length > 1 ? p : [level.flies[i].at]; const len = lengths(path); return { path, len, end: length(path), hues: colours(level, level.flies[i], path, len, reach) }; });
  const events = [];
  const lamps = level.lamps.map((l, k) => {
    const v = l.needs.map((c) => t.flatMap((a, i) => (a.path.length > 1 ? passes(a.path, a.len, l.at, reach).filter((s) => colourAt(a.hues, s) === c).map((s) => ({ fly: i, s })) : [])));
    v.forEach((list, side) => list.forEach((x) => events.push({ s: x.s, type: 'glow', lamp: k, side })));
    let best = null;
    for (const a of v[0]) for (const b of v[1]) if (a.fly !== b.fly) { const gap = Math.abs(a.s - b.s); if (!best || gap < best.gap) best = { gap, pair: [a, b], s: Math.max(a.s, b.s) }; }
    const lit = !!best && best.gap <= warm;
    if (lit) events.push({ s: best.s + 0.01, type: 'lit', lamp: k });
    return { visits: v, best, lit };
  });
  t.forEach((a, i) => a.hues.slice(1).forEach((h) => events.push({ s: h.s, type: 'paint', fly: i, color: h.color })));
  const end = Math.max(0, ...t.map((a) => a.end));
  const nests = (level.sleepers ?? []).map((p, k) => {
    for (let s = 0; s <= end; s += STEP) {
      const near = t.map((a, i) => (a.path.length > 1 && dist(at(a.path, a.len, s).p, p.at) < NEST ? i : -1)).filter((i) => i >= 0);
      if (near.length > 1) { events.push({ s, type: 'wake', nest: k }); return { s, flies: near }; }
    }
    return null;
  });
  events.sort((a, b) => a.s - b.s);
  const woken = nests.some(Boolean); const all = lamps.every((l) => l.lit);
  return { ok: all && !woken, why: woken ? 'wake' : all ? 'win' : lamps.some((l) => l.visits.some((v) => !v.length)) ? 'alone' : 'late', lamps, nests, events, end, tracks: t };
}
