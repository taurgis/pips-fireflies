/** Levels 1 to 10 from start to finish, each one drawn as its plan says. */
import assert from 'node:assert/strict';
import { LEVELS } from '../../src/levels/index.js';
import { arrived, busy, draw, key, quiet, shot, solved } from './game.mjs';

export async function playThrough(game, name, viewport) {
  const { context, page, problems } = await game.open(viewport);
  await shot(page, `${name}-start`);
  await page.click(key('play'));
  for (const level of LEVELS) {
    await arrived(page, level.id);
    if (level.lesson?.demo) {
      // Pip tries first.
      await busy(page);
      await quiet(page);
    }
    await shot(page, `${name}-${level.id}`);
    for (const [fly, points] of level.plan.entries()) {
      // A given line is there, and after his own try all but one of Pip's lines fit already.
      if (level.flies[fly].given || (level.lesson?.demo && level.lesson.demo.redo !== fly)) continue;
      await draw(page, fly, points);
    }
    await shot(page, `${name}-${level.id}-drawn`);
    if (!level.lesson?.auto) await page.click(key('go'));
    // The card of a level has Next; the end of the part asks whether to go on.
    await page.waitForSelector(level.id === LEVELS.length ? key('enough') : key('next'), { timeout: 60_000 });
    await shot(page, `${name}-${level.id}-solved`);
    assert.ok((await solved(page)).includes(level.id));
    if (level.id < LEVELS.length) await page.click(key('next'));
  }
  // With everything solved the way on is the night map.
  await page.click(key('next'));
  await page.waitForSelector(key('back'));
  await shot(page, `${name}-map`);
  await page.click(key('back'));
  await page.waitForSelector(key('play'));
  assert.deepEqual(await solved(page), LEVELS.map((level) => level.id));
  assert.deepEqual(problems, []);
  await context.close();
}
