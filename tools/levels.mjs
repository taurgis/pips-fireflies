/**
 * `npm run levels <command>` (docs/level-plan.md section 3).
 *
 *   check                 every src/levels/part-NN.js, live or not, against every rule
 *   check 21-30           report only these (rule 6 still sees all); `check --drafts`: the drafts
 *   check my-levels.js    a file that exports LEVELS, together with the parts
 *   show 37               a picture and what the solver knows; `show 31-40`: ten side by side;
 *                         `--bare` without the plan; `--draft` the draft, not the part;
 *                         `show found.mjs` every level of that file, `--pick 3` one of them
 *   draft 37              the draft of a place as level data
 *   find 37 --count 8     boards for a place. --seed, --ideas a,b, --lights, --lamps,
 *                         --boards (most to look at), --seconds
 *
 * Pictures and finds go to a folder outside the repository (--out, else the temp folder).
 */
import { writeFileSync } from 'node:fs';
import { basename, extname, join } from 'node:path';
import { parseArgs } from 'node:util';
import { STRICT, fly } from '../src/core/flight.js';
import { LEVELS } from '../src/levels/index.js';
import { checkLevels, faultLines } from './levels/check.js';
import { describe } from './levels/describe.js';
import { askFor, find } from './levels/find.js';
import { formatFile, formatLevel } from './levels/format.js';
import { needsLesson } from './levels/ideas.js';
import { planLines } from './levels/lines.js';
import { everyPlace, levelsOf, loadDrafts, loadParts } from './levels/load.js';
import { outputDir, writePicture } from './levels/output.js';
import { svgOf } from './levels/picture.js';

const { values: flags, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    drafts: { type: 'boolean' }, draft: { type: 'boolean' }, bare: { type: 'boolean' }, out: { type: 'string' },
    count: { type: 'string', default: '8' }, seed: { type: 'string', default: '1' }, ideas: { type: 'string' },
    lights: { type: 'string' }, lamps: { type: 'string' }, boards: { type: 'string', default: '40000' }, seconds: { type: 'string', default: '60' },
    pick: { type: 'string' },
  },
});
const [command = 'check', ...rest] = positionals;

/** "37", "31-40" */
const idsOf = (/** @type {string} */ text) => {
  const match = /^(\d+)(?:-(\d+))?$/.exec(text ?? '');
  const from = Number(match?.[1]);
  const to = Number(match?.[2] ?? match?.[1]);
  if (!match || from < 1 || to > 200 || from > to) throw new Error(`"${text}" is not a level or a range of levels`);
  return Array.from({ length: to - from + 1 }, (_, i) => from + i);
};
const isFile = (/** @type {string} */ text) => /\.(js|mjs|json)$/.test(text ?? '');

async function check() {
  const started = Date.now();
  const file = rest.find(isFile);
  const only = rest.filter((word) => !isFile(word)).flatMap(idsOf);
  const parts = flags.drafts ? { levels: loadDrafts().levels, files: 0, faults: [] } : await loadParts();
  const extra = file ? await levelsOf(file) : [];
  const levels = [...parts.levels.filter((level) => !extra.some((e) => e.id === level.id)), ...extra];
  const results = await checkLevels(levels, { lesson: !flags.drafts });
  const wanted = only.length ? results.filter((r) => only.includes(r.id)) : file ? results.filter((r) => extra.some((e) => e.id === r.id)) : results;
  const refused = wanted.filter((r) => r.failures.length);
  // a live level that no part holds yet (the first stand-in) still has to be solvable
  const loose = flags.drafts || file ? [] : LEVELS.filter((level) => !parts.levels.some((p) => p.id === level.id) && !fly(level, planLines(level), STRICT).ok);
  for (const text of [...parts.faults, ...faultLines(wanted), ...loose.map((level) => `live level ${level.id}: its plan fails when checked strictly`)]) console.log(text);
  const missing = only.filter((id) => !results.some((r) => r.id === id));
  if (missing.length) console.log(`not there: ${missing.join(', ')}`);
  const where = flags.drafts ? 'draft(s)' : file && !only.length ? 'level(s) of the file' : `level(s) in ${parts.files} part file(s)`;
  const bad = refused.length + parts.faults.length + loose.length + missing.length;
  console.log(`${bad ? 'LEVELS FAIL' : 'LEVELS OK'}: ${wanted.length - refused.length} of ${wanted.length} ${where} pass, in ${((Date.now() - started) / 1000).toFixed(1)} s`);
  if (bad) process.exitCode = 1;
}

async function show() {
  const file = rest.find(isFile);
  const what = rest.find((word) => !isFile(word));
  const places = file ? new Map((await levelsOf(file)).map((level) => [level.id, level]))
    : flags.draft ? new Map(loadDrafts().levels.map((level) => [level.id, level])) : await everyPlace();
  // several levels of one file may have the same number: `find` writes such a file
  const all = file ? await levelsOf(file) : [];
  const ids = what ? idsOf(what) : [...places.keys()];
  const found = file ? all.filter((level) => ids.includes(level.id)) : ids.flatMap((id) => places.get(id) ?? []);
  const chosen = flags.pick ? found.slice(Number(flags.pick) - 1, Number(flags.pick)) : found;
  if (!chosen.length) throw new Error('no such level');
  const name = `${file ? basename(file, extname(file)) : `${flags.draft ? 'draft' : 'level'}-${what ?? 'all'}`}${flags.pick ? `-pick${flags.pick}` : ''}${flags.bare ? '-bare' : ''}`;
  const items = chosen.map((level, i) => ({ level, caption: all.length > 1 && chosen.length > 1 ? [`${i + 1}: level ${level.id} · ${level.role} ${'●'.repeat(level.dots)}`] : undefined }));
  const files = await writePicture(join(outputDir(flags.out), name), svgOf(items, { bare: flags.bare }));
  if (chosen.length === 1) console.log(describe(chosen[0]));
  console.log(files.join('\n'));
}

function draft() {
  const { levels, notes } = loadDrafts();
  for (const id of idsOf(rest[0])) {
    const note = notes.get(id);
    console.log(`  // draft ${id}: ${note?.ideas.join(', ') || 'no ideas'}; ${note?.tries} tries in the study${note?.again ? `; make again: ${note.again}` : ''}`);
    console.log(formatLevel(levels[id - 1]));
  }
}

async function search() {
  const [id] = idsOf(rest[0]);
  const number = (/** @type {string | undefined} */ text) => (text === undefined ? undefined : Number(text));
  const ask = askFor(id, { ideas: flags.ideas?.split(',').filter(Boolean), lights: number(flags.lights), lamps: number(flags.lamps), seed: Number(flags.seed) });
  console.log(`level ${id}: ${ask.role}, ideas ${ask.ideas.join(' + ') || 'none'}, ${ask.lights} lights and ${ask.lamps} lanterns or close, seed ${ask.seed}`);
  const found = await find(ask, { count: Number(flags.count), boards: Number(flags.boards), seconds: Number(flags.seconds) });
  const why = { count: '', boards: ' (all boards looked at)', time: ' (stopped by the clock: a longer --seconds may find more)' }[found.stopped];
  console.log(`${found.candidates.length} found in ${found.looked} boards, ${found.seconds.toFixed(1)} s${why}`);
  if (!found.candidates.length) {
    process.exitCode = 1;
    return;
  }
  const texts = found.candidates.map((c, i) => `${i + 1}: board ${c.index} · ${c.level.flies.length} lights, ${c.level.lamps.length} lantern(s) · ${c.tries.toFixed(1)} tries · ${c.same} of 10 like a neighbour`);
  for (const text of texts) console.log(`  ${text}`);
  if (needsLesson(id)) console.log('The first level with something new also needs a lesson with Pip\'s own try, written by hand.');
  const base = join(outputDir(flags.out), `find-${id}-seed${ask.seed}`);
  writeFileSync(`${base}.mjs`, formatFile(found.candidates.map((c) => c.level), texts));
  const files = await writePicture(base, svgOf(found.candidates.map((c, i) => ({ level: c.level, caption: [`${i + 1} · board ${c.index} · ${c.tries.toFixed(1)} tries`] }))));
  console.log([`${base}.mjs`, ...files].join('\n'));
}

const commands = { check, show, draft, find: search };
try {
  const run = commands[/** @type {keyof typeof commands} */ (command)];
  if (!run) throw new Error(`unknown command "${command}": check, show, draft or find`);
  await run();
} catch (error) {
  console.error(`levels: ${error.message}`);
  process.exitCode = 1;
}
