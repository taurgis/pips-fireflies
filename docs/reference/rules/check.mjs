// Runs the reference rules over the example levels:  node docs/reference/rules/check.mjs
import assert from 'node:assert/strict';
import { LEVELS } from './levels.mjs';
import { length } from './path.mjs';
import { STRICT, play } from './rules.mjs';
import { study } from './solve.mjs';
import { draw, wobble } from './wobble.mjs';

LEVELS.forEach((level, n) => {
  const paths = level.flies.map((fly, i) => draw(level, fly.at, level.plan[i]));
  assert.equal(play(level, paths, STRICT).ok, true, `level ${n + 1}: the plan fails when checked strictly`);
  assert.equal(play(level, paths).ok, true, `level ${n + 1}: the plan fails as played`);
  if (level.light) assert.ok(paths.every((p) => length(p) <= level.light), `level ${n + 1}: too little light`);
  const u = study(level);
  const straight = u.near.orders.map((o, i) => draw(level, level.flies[i].at, o.map((l) => level.lamps[l].at)));
  const nearest = level.flowers ? '-' : play(level, straight).why;
  const good = u.all.filter((x) => x.need <= (level.light ?? 60)).length;
  const hold = [0.35, 0.6].map((off) => `${Math.round(wobble(level, off) * 100)}%`).join(' / ');
  console.log(`${n + 1} ${level.place.padEnd(7)} orders that work ${good}/${u.total}, nearest lantern first: ${nearest}, shaky finger ${hold}`);
});
