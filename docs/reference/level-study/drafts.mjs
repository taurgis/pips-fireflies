// Turns the raw drafts into the form of src/contracts.js:  node docs/reference/level-study/drafts.mjs
// It writes ../level-drafts.json. The raw plans are the shortest ways. Where the strict check needs a
// little waiting, a stretch of a line gets a small bend here, so that every plan passes as it stands.
import { execFile } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { play, STRICT } from '../ideas/rules.mjs';
import { length } from '../rules/path.mjs';
import { draw, wobble } from '../rules/wobble.mjs';
import { convert } from './convert.mjs';
import { rng } from './geo.mjs';
import { dense } from './real.mjs';

const PLACES = [['garden', 20], ['pond', 50], ['forest', 70], ['beach', 100], ['snow', 120], ['roofs', 150], ['cave', 170], ['clouds', 200]];
const IDEAS = { same: 'twins', sleeper: 'sleepyhead', triple: 'three', fixed: 'round', order: 'turn', paint: 'flower', hedgehog: 'hedgehog', mirror: 'mirror' };
const r2 = (p) => p.map((v) => Math.round(v * 100) / 100);
const drawn = (level, plan) => level.flies.map((f, i) => (f.route || f.mirrors !== undefined || !plan[i]?.length ? null : draw(level, f.at, plan[i])));
const fits = (level, plan, rule) => { const paths = drawn(level, plan); return play(level, paths, rule).ok && (!level.light || paths.every((p) => !p || length(p) <= level.light)); };

/** The same plan with up to three small bends, until it passes strictly. Null when none is found. */
function bend(level, plan, n) {
  if (fits(level, plan, STRICT)) return plan;
  const R = rng(n * 97 + 3);
  for (let t = 0; t < 6000; t++) {
    const next = plan.map((p) => p.slice()); const times = 1 + Math.floor(t / 1500);
    for (let k = 0; k < times; k++) {
      const i = Math.floor(R() * plan.length); if (!next[i].length || level.flies[i].route) continue;
      const j = Math.floor(R() * next[i].length); const a = j ? next[i][j - 1] : level.flies[i].at; const b = next[i][j];
      const d = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d < 1) continue;
      const side = (0.4 + R() * 1.1) * (R() < 0.5 ? -1 : 1); const m = 0.3 + R() * 0.4;
      next[i].splice(j, 0, r2([a[0] + (b[0] - a[0]) * m - ((b[1] - a[1]) / d) * side, a[1] + (b[1] - a[1]) * m + ((b[0] - a[0]) / d) * side]));
    }
    if (fits(level, next, STRICT) && fits(level, next)) return next;
  }
  return null;
}

/** One quarter of the drafts, so that four processes share the work. */
function part(from) {
  const out = []; const failed = []; const shaky = [];
  const raw = Object.values(JSON.parse(readFileSync(new URL('raw.json', import.meta.url)))).filter((e) => e.n % 4 === from);
  for (const e of raw) {
    const { level, lines } = convert(e);
    if (e.n <= 10 || !e.stat.bites) delete level.light; // a limit that changes nothing is only something extra to look at
    level.flies.forEach((f) => { f.at = r2(f.at); if (f.route) f.route = dense(f.route).map(r2); });
    level.rocks = level.rocks.map(r2); (level.sleepers ?? []).concat(level.flowers ?? []).forEach((q) => { q.at = r2(q.at); });
    const plan = lines.map((p, i) => (p && !level.flies[i].route ? p.slice(1).map(r2) : []));
    const good = bend(level, plan, e.n); if (!good) failed.push(e.n);
    const hold = wobble({ ...level, plan: good ?? plan }, 0.35, 60, 7, play);
    if (hold < 0.9) shaky.push(`${e.n}:${Math.round(hold * 100)}`);
    const ideas = [...new Set(e.card[2] === '-' ? [] : e.card[2].split('+').map((i) => IDEAS[i]))];
    const tries = e.stat.mean;
    out.push({ id: e.n, place: PLACES.find((p) => e.n <= p[1])[0], ...level, plan: good ?? plan, role: e.role, dots: tries <= 1.5 ? 1 : tries <= 3.5 ? 2 : 3,
      draft: { ideas, tries, unlucky: e.stat.p90, strict: !!good, ...(e.bad && { again: 'too much like another draft' }) } });
  }
  return { out, failed, shaky };
}

if (process.argv[2]) process.stdout.write(JSON.stringify(part(Number(process.argv[2]))));
else {
  const run = promisify(execFile); const me = fileURLToPath(import.meta.url);
  const parts = (await Promise.all(['0', '1', '2', '3'].map((n) => run(process.execPath, [me, n], { maxBuffer: 1e8 })))).map((r) => JSON.parse(r.stdout));
  const all = (name) => parts.flatMap((p) => p[name]);
  const out = all('out').sort((a, b) => a.id - b.id);
  writeFileSync(new URL('../level-drafts.json', import.meta.url), `[\n${out.map((l) => JSON.stringify(l)).join(',\n')}\n]\n`);
  console.log('drafts', out.length, '| no strict plan found', all('failed').join() || 'none', '| shaky finger under 90%', all('shaky').join() || 'none');
  const dots = [0, 0, 0]; out.forEach((l) => { dots[l.dots - 1] += 1; }); console.log('dots', dots.join('/'));
}
