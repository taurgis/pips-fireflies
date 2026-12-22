/**
 * `npm run levels check`. A stand-in until the level tools are built
 * (docs/plan.md, package T1): it checks only that the live levels can be solved
 * with their own plans.
 */
import { fly, STRICT } from '../src/core/flight.js';
import { lineThrough } from '../src/core/path.js';
import { LEVELS } from '../src/levels/index.js';

const command = process.argv[2] ?? 'check';
if (command !== 'check') {
  console.error(`levels: "${command}" is not there yet (docs/plan.md, package T1)`);
  process.exit(1);
}

const failed = LEVELS.filter((level) => {
  const paths = level.flies.map((light, i) => lineThrough(level, light.at, level.plan[i]));
  return !fly(level, paths, STRICT).ok;
});

if (failed.length) {
  console.error(`LEVELS FAIL: ${failed.map((level) => level.id).join(', ')}`);
  process.exit(1);
}
console.log(`LEVELS OK: the plans of ${LEVELS.length} level(s) fly strictly`);
