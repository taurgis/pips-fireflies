// Runs the rules with the six ideas:  node docs/reference/ideas/check.mjs
import assert from 'node:assert/strict';
import { LEVELS as BASIC } from '../rules/levels.mjs';
import * as basic from '../rules/rules.mjs';
import { draw } from '../rules/wobble.mjs';
import { LEVELS } from './levels.mjs';
import * as rules from './rules.mjs';

for (const level of LEVELS) {
  const paths = level.flies.map((fly, i) => (level.plan[i]?.length ? draw(level, fly.at, level.plan[i]) : null));
  const strict = rules.play(level, paths, rules.STRICT);
  const kind = rules.play(level, paths);
  assert.equal(kind.ok, true, `${level.idea}: the plan fails as played`);
  console.log(`${level.idea.padEnd(20)} plan ${kind.why}${strict.ok ? '' : ` (strictly: ${strict.why})`}`);
}
// Without an idea the two files agree, for good plans and for bad ones.
let compared = 0;
for (const level of BASIC) {
  const stops = level.lamps.map((l) => l.at);
  for (let n = 0; n < 24; n++) {
    const paths = level.flies.map((fly, i) => (n === i ? null : draw(level, fly.at, [stops[(n + i) % stops.length], stops[(n * 3 + i * 2) % stops.length]])));
    const [a, b] = [basic.play(level, paths), rules.play(level, paths)];
    assert.equal(a.ok, b.ok); assert.equal(a.why, b.why);
    assert.deepEqual(a.lamps.map((l) => l.lit), b.lamps.map((l) => l.lit));
    compared += 1;
  }
}
console.log(`${compared} flights without ideas: the same answer as the basic rules`);
