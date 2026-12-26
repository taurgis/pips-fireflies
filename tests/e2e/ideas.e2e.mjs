/**
 * The two ideas of the later levels, done with a finger, upright and on its side: a fence that
 * stops a line, and two lights that bump and are drawn again. And the save of a child who solved
 * these levels before they changed.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS } from '../../src/levels/index.js';
import { LANDSCAPE, PORTRAIT, arrived, busy, draw, key, quiet, serveGame, solved } from './game.mjs';

const game = serveGame();
const SCREENS = [['upright', PORTRAIT], ['on its side', LANDSCAPE]];
const upTo = (id) => LEVELS.filter((level) => level.id < id).map((level) => level.id);

const words = (page) => page.locator(`${key('bubble')} .play-line-text`);
const saysSoon = (page, pattern) => page.waitForFunction(
  ([selector, source]) => new RegExp(source).test(document.querySelector(selector)?.textContent ?? ''),
  [`${key('bubble')} .play-line-text`, pattern.source], { timeout: 30_000 },
);

/** Open the level a child is up to, and let Pip have his try. */
async function start(viewport, id) {
  const opened = await game.open(viewport, { solved: upTo(id) });
  await opened.page.click(key('play'));
  await arrived(opened.page, id);
  await busy(opened.page);
  await quiet(opened.page);
  return opened;
}

/** Draw the light of the lesson as the level's plan says, fly, and see it solved. */
async function finish(page, id) {
  const level = LEVELS[id - 1];
  const fly = level.lesson.demo.redo;
  await draw(page, fly, level.plan[fly]);
  await page.click(key('go'));
  await page.waitForSelector(key('next'), { timeout: 90_000 });
  assert.ok((await solved(page)).includes(id), `level ${id} is solved`);
}

for (const [name, viewport] of SCREENS) {
  test(`a fence stops a line, and around it the level is solved (${name})`, { timeout: 300_000 }, async () => {
    const { context, page, problems } = await start(viewport, 151);
    const level = LEVELS[150];
    assert.equal(level.apart, true);
    // Straight to the lantern, right across the line that is there.
    await draw(page, level.lesson.demo.redo, [level.lamps[0].at]);
    await saysSoon(page, /hekje van/);
    await finish(page, 151);
    assert.deepEqual(problems, []);
    await context.close();
  });

  test(`two lights that bump giggle, and one is drawn again (${name})`, { timeout: 300_000 }, async () => {
    const { context, page, problems } = await start(viewport, 171);
    const level = LEVELS[170];
    assert.equal(level.ticklish, true);
    await draw(page, level.lesson.demo.redo, [level.lamps[0].at]);
    await page.click(key('go'));
    await saysSoon(page, /dat kietelt/);
    assert.equal(await page.locator(key('next')).count(), 0, 'the level is not solved');
    await quiet(page);
    await finish(page, 171);
    assert.deepEqual(problems, []);
    await context.close();
  });
}

/** Level 153 half played as it was before the fences: its mark, and one line of the first light. */
const OLD_153 = { level: 153, of: '33945ebf', lines: [[1750, 3750, 1250, -2800]], now: [0, -1, -1, -1], steps: [], helped: 0, attempts: 0, seen: {} };

test('a save from before: 151 to 200 stay solved, and the half-played 153 starts fresh', { timeout: 300_000 }, async () => {
  const all = LEVELS.map((level) => level.id);
  const { context, page, problems } = await game.open(PORTRAIT, { solved: all });
  // The export that prepares a save leaves this field out, so it is written by the page itself.
  await page.evaluate((kept) => {
    const stored = JSON.parse(window.localStorage.getItem('pip-fireflies.v1'));
    const data = { ...stored.data, halfway: kept };
    let hash = 0x811c9dc5;
    for (const char of `pips-fireflies:${JSON.stringify(data)}`) hash = Math.imul(hash ^ char.charCodeAt(0), 0x01000193);
    window.localStorage.setItem('pip-fireflies.v1', JSON.stringify({ ...stored, data, checksum: (hash >>> 0).toString(16).padStart(8, '0') }));
  }, OLD_153);
  await page.reload();
  await page.waitForFunction(() => window.__pip);
  await page.click(key('map'));
  // A tap right after the road has moved is taken for part of the scroll (ui/base/slid-taps.js).
  await page.locator(key('part-16')).scrollIntoViewIfNeeded();
  await page.waitForTimeout(800);
  await page.click(key('part-16'));
  await page.click(key('level-153'));
  await arrived(page, 153);
  await quiet(page);
  assert.equal(await page.locator(key('undo')).isEnabled(), false, 'no line of the old board');
  assert.deepEqual(await solved(page), all);
  assert.deepEqual(problems, []);
  await context.close();
});
