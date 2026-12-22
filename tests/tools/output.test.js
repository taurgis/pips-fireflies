/** The written forms of a level: data for a part file, and pictures outside the repository. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { formatFile } from '../../tools/levels/format.js';
import { ROOT, levelsOf, loadDrafts, loadParts } from '../../tools/levels/load.js';
import { outputDir } from '../../tools/levels/output.js';
import { svgOf } from '../../tools/levels/picture.js';

const { levels: DRAFTS } = loadDrafts();

test('a written file reads back as the same levels, every idea included', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'levels-'));
  const file = join(dir, 'part-01.mjs');
  writeFileSync(file, formatFile(DRAFTS, ['a comment']));
  assert.deepEqual(await levelsOf(file), DRAFTS);
});

test('a part file holds the ten levels of its part', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'levels-'));
  writeFileSync(join(dir, 'package.json'), '{"type":"module"}');
  writeFileSync(join(dir, 'part-02.js'), formatFile(DRAFTS.slice(10, 20)));
  writeFileSync(join(dir, 'part-03.js'), formatFile(DRAFTS.slice(20, 29)));
  const { levels, files, faults } = await loadParts(dir);
  assert.equal(files, 2);
  assert.equal(levels.length, 19);
  assert.deepEqual(faults, ['part-03.js has to hold levels 21 to 30, in order']);
});

test('a picture shows the plan, or leaves it out', () => {
  const level = DRAFTS[36];
  const full = svgOf([{ level }]);
  assert.match(full, /^<svg /);
  assert.match(full, /light 12\.5/);
  assert.ok(svgOf([{ level }], { bare: true }).length < full.length);
  // a sheet holds five boards in a row
  assert.match(svgOf(DRAFTS.slice(0, 10).map((l) => ({ level: l }))), /viewBox="0 0 44 27\.8"/);
});

test('pictures never go into the repository', () => {
  assert.throws(() => outputDir(join(ROOT, 'docs', 'pictures')), /outside/);
  assert.throws(() => outputDir(ROOT), /outside/);
  const dir = mkdtempSync(join(tmpdir(), 'levels-'));
  assert.equal(outputDir(dir), dir);
});
