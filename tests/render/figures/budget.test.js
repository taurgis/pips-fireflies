/**
 * The drawing budgets of docs/architecture.md section 4 for figures, lines and
 * signs on the fullest level: 4 lights, 4 lanterns, 1 hedgehog, 1 flower and 4
 * lines of full length. Counted from the scene itself, with the shadow and ink
 * passes. This is workload, not frames per second.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { MAX_POINTS, STEP } from '../../../src/core/path.js';
import { QUALITY } from '../../../src/render/engine/quality.js';
import { createLines } from '../../../src/render/lines/index.js';
import { fullCast, fullPath, workload } from './board.js';

/** docs/architecture.md: the calls of each part at most, and the triangles of one figure.
 * Three parts of a firefly have a line, and the light edge draws each of them once more. */
const CALLS = { fireflies: 10, lanterns: 8, sleepersAndFlowers: 8, flat: 10 };
const EACH = { high: 3000, balanced: 1500, saver: 700 };
/** Of the whole frame; the place, the rocks and Pip need the rest. */
const SHARE = { high: 70_000, balanced: 45_000, saver: 23_000 };

for (const preset of Object.keys(EACH)) {
  test(`${preset}: one firefly and one lantern stay within ${EACH[preset]} triangles`, () => {
    const cast = fullCast(preset);
    for (const [set, count] of [[cast.fireflies, 4], [cast.lanterns, 4]]) {
      let triangles = 0;
      for (const mesh of set.mesh.children.filter((child) => !child.userData.ink && child.visible)) {
        const geometry = mesh.geometry;
        triangles += ((geometry.index?.count ?? geometry.attributes.position.count) / 3) * mesh.count;
      }
      assert.ok(triangles / count <= EACH[preset], `${triangles / count}`);
    }
    cast.dispose();
  });

  test(`${preset}: the fullest level stays within its calls`, (t) => {
    const cast = fullCast(preset);
    const lines = createLines(4);
    for (let i = 0; i < 4; i++) lines.set(i, fullPath(i), 'yellow');
    const parts = {
      fireflies: [cast.fireflies.mesh],
      lanterns: [cast.lanterns.mesh],
      sleepersAndFlowers: [cast.hedgehogs.mesh, cast.flowers.mesh],
      flat: [lines.group, ...cast.group.children.filter((child) => child.isMesh)],
    };
    let triangles = 0;
    for (const [name, roots] of Object.entries(parts)) {
      const cost = workload(roots, QUALITY[preset]);
      t.diagnostic(`${name}: ${cost.calls} calls, ${Math.round(cost.triangles)} triangles`);
      assert.ok(cost.calls <= CALLS[name], `${name}: ${cost.calls} calls`);
      triangles += cost.triangles;
    }
    t.diagnostic(`together: ${Math.round(triangles)} triangles`);
    assert.ok(triangles <= SHARE[preset], `${Math.round(triangles)} triangles`);
    cast.dispose();
    lines.dispose();
  });
}

test('a line can be as long as core allows', () => {
  const path = fullPath(0);
  assert.equal(path.length, MAX_POINTS);
  assert.ok(Math.hypot(path[1][0] - path[0][0], path[1][1] - path[0][1]) <= STEP + 1e-9);
});
