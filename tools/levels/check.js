/** `check`: every rule for a set of levels, each against the others. */
import { alikeFaults } from './alike.js';
import { analyse, RULES } from './analyse.js';
import { createPool } from './pool.js';

/** @typedef {import('../../src/contracts.js').Level} Level */

/** Below this many levels, one thread is quicker than starting several. */
const FEW = 12;

/** Every level against the rules that need no other level, in parallel when there are many. */
export async function analyseAll(/** @type {Level[]} */ levels, /** @type {{ lesson?: boolean }} */ options = {}) {
  if (levels.length < FEW) return levels.map((level) => analyse(level, options));
  const pool = createPool();
  try {
    return await Promise.all(levels.map((level) => pool.run({ job: 'analyse', level, options })));
  } finally {
    await pool.close();
  }
}

/**
 * @param {Level[]} levels the whole set, so that rule 6 sees them all
 * @param {{ lesson?: boolean }} [options]
 * @returns the answer of `analyse` for every level, with rule 6 added, by id
 */
export async function checkLevels(levels, options = {}) {
  const results = await analyseAll(levels, options);
  const alike = alikeFaults(results.flatMap((r) => (r.seen ? [r.seen] : [])));
  for (const result of results) {
    const text = alike.get(result.id);
    if (text) result.failures.push({ rule: 'alike', text });
  }
  const twice = results.map((r) => r.id).filter((id, i, all) => all.indexOf(id) !== i);
  for (const result of results) if (twice.includes(result.id)) result.failures.push({ rule: 'form', text: 'two levels have this number' });
  return results.sort((a, b) => a.id - b.id);
}

/** One line for every fault, then the notes. */
export function faultLines(/** @type {Awaited<ReturnType<typeof checkLevels>>} */ results) {
  return [
    ...results.flatMap((r) => r.failures.map((f) => `level ${r.id}  [${RULES[/** @type {keyof typeof RULES} */ (f.rule)]}]  ${f.text}`)),
    ...results.flatMap((r) => r.notes.map((note) => `level ${r.id}  note: ${note}`)),
  ];
}
