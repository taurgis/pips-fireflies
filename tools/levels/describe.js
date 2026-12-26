/** What the solver knows about a level, in words. */
import { planLines } from './lines.js';
import { fly } from '../../src/core/flight.js';
import { length } from '../../src/core/path.js';
import { partOf } from '../../src/shared/campaign.js';
import { analyse, RULES } from './analyse.js';
import { ideasOf } from './ideas.js';
import { rangeOf } from './roles.js';

/** @typedef {import('../../src/contracts.js').Level} Level */

const list = (values) => values.map((v) => v.toFixed(1)).join(', ');

/** @returns {string} */
export function describe(/** @type {Level} */ level) {
  const { failures, notes, facts } = analyse(level);
  const part = partOf(level.id);
  const ideas = [...ideasOf(level), ...(level.light ? [`limited light ${level.light}`] : [])];
  const out = [
    `level ${level.id} · part ${part} · ${level.place} · ${level.role} · ${'●'.repeat(level.dots)}`,
    `ideas: ${ideas.join(', ') || 'none'}${level.lesson ? ` · lesson "${level.lesson.idea}"${level.lesson.demo ? ' with Pip\'s own try' : ''}` : ''}`,
    `${level.flies.length} lights, ${level.lamps.length} lantern(s), ${level.rocks.length} bushes and hedges`,
  ];
  if (facts.plans !== undefined) {
    const range = rangeOf(level.role, part).tries;
    out.push(
      `plans: ${facts.plans}, of which ${facts.good} work`,
      `nearest lantern first: ${!facts.nearest ? 'no such plan' : facts.nearest.straight ? 'works with straight lines' : facts.nearest.works ? 'works with a longer line' : 'fails'}`,
      `the closest plan that works differs from it in ${facts.changes ?? '-'} thing(s); tempting plans fail by: ${facts.causes.join(', ') || 'nothing'}`,
      `tries: ${facts.tries.toFixed(2)} (±${facts.noise.toFixed(2)}), one child in ten needs ${facts.unlucky}; the role in this part: ${part === 1 ? 'no range' : range.map((v) => v.toFixed(1)).join(' to ')}`,
    );
  }
  if (facts.blocked !== undefined) out.push(`the first try, drawn straight: ${facts.blocked ? (level.apart ? 'meets a fence' : 'ends in giggles') : 'is in nobody\'s way'}`);
  if (facts.wait) out.push(`extra steps per light: the order needs ${list(facts.wait.needed)}; the drawn lines have ${list(facts.wait.drawn)}`);
  if (facts.shaky !== undefined) out.push(`shaky finger: ${facts.shaky} of 12 drawings win`);
  const lines = planLines(level);
  const flight = fly(level, lines);
  out.push(`the plan as played: ${flight.why}; lines ${lines.map((path) => (path ? length(path).toFixed(1) : '-')).join(', ')} long`);
  flight.lamps.forEach((lamp, k) => out.push(`  lantern ${k} (${level.lamps[k].needs.join(' + ')}): ${lamp.best ? lamp.best.pair.map((a) => `light ${a.fly} at step ${a.s.toFixed(1)}`).join(', ') : 'not reached'}`));
  for (const f of failures) out.push(`REFUSED [${RULES[/** @type {keyof typeof RULES} */ (f.rule)]}] ${f.text}`);
  for (const note of notes) out.push(`note: ${note}`);
  if (!failures.length) out.push('passes every rule on its own (rule 6, likeness, needs the other levels: run check)');
  return out.join('\n');
}
