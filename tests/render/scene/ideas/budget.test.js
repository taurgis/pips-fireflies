/** Every draft with an idea that has files of its own stays within the budgets of a whole frame. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { fly } from '../../../../src/core/flight.js';
import { QUALITY } from '../../../../src/render/engine/quality.js';
import { mirror } from '../../../../src/render/scene/ideas/mirror.js';
import { round } from '../../../../src/render/scene/ideas/round.js';
import { sleepyhead } from '../../../../src/render/scene/ideas/sleepyhead.js';
import { three } from '../../../../src/render/scene/ideas/three.js';
import { turn } from '../../../../src/render/scene/ideas/turn.js';
import { twins } from '../../../../src/render/scene/ideas/twins.js';
import { placeFor } from '../../../../src/render/places/index.js';
import { DRAFTS, planLines } from '../../../core/levels.mjs';
import { workload } from '../../figures/board.js';
import { fakeEngine, open, play } from '../stage.js';

/** docs/architecture.md section 4: calls and triangles of a frame. */
const FRAME = { high: [80, 200_000], balanced: [60, 100_000], saver: [40, 40_000] };

for (const idea of [twins, sleepyhead, mirror, three, round, turn]) {
  for (const [preset, [calls, triangles]] of Object.entries(FRAME)) {
    test(`${preset}: every draft with ${idea.name} stays within a frame`, (t) => {
      const drafts = DRAFTS.filter((level) => idea.uses(level));
      assert.ok(drafts.length > 10);
      const engine = fakeEngine({ preset });
      const { board } = open(drafts[0], { engine });
      const most = { calls: 0, triangles: 0 };
      for (const level of drafts) {
        const flight = fly(level, planLines(level));
        board.load(level, flight, placeFor(level.place));
        board.lines(flight);
        play(board, 0.05);
        const cost = workload([engine.scene], QUALITY[preset]);
        most.calls = Math.max(most.calls, cost.calls);
        most.triangles = Math.max(most.triangles, Math.round(cost.triangles));
      }
      t.diagnostic(`at most ${most.calls} calls and ${most.triangles} triangles`);
      assert.ok(most.calls <= calls, `${most.calls} calls`);
      assert.ok(most.triangles <= triangles, `${most.triangles} triangles`);
      board.dispose();
    });
  }
}
