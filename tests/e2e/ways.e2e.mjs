/** Everything beside the straight way: a miss of each kind, taking back, leaving and coming back. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS } from '../../src/levels/index.js';
import { arrived, busy, draw, key, LANDSCAPE, PORTRAIT, quiet, serveGame, shot, solved } from './game.mjs';

const game = serveGame();
const bubble = (page) => page.textContent(key('bubble'));
const can = async (page, name) => !(await page.isDisabled(key(name)))
  && (await page.getAttribute(key(name), 'aria-disabled')) !== 'true';

for (const [name, viewport] of Object.entries({ portrait: PORTRAIT, landscape: LANDSCAPE })) {
  test(`${name}: too early, the lines stay, and leaving loses nothing`, { timeout: 240_000 }, async () => {
    const { context, page, problems } = await game.open(viewport, { solved: [1, 2] });
    await page.click(key('play'));
    await arrived(page, 3);
    await busy(page);
    await quiet(page);
    await shot(page, `${name}-pip-asks`);
    assert.match(await bubble(page), /Teken een figuurtje/);

    // His lines as they are: too early again.
    await page.click(key('go'));
    await busy(page);
    await page.waitForTimeout(1500);
    await shot(page, `${name}-miss-late`);
    await quiet(page);
    assert.match(await bubble(page), /was er al/);
    assert.ok(await can(page, 'go'), 'every line is still there');

    // Home by the device's back button, and on where it was.
    await page.goBack();
    await page.waitForSelector(key('play'));
    await page.click(key('play'));
    await arrived(page, 3);
    assert.ok(await can(page, 'go'), 'the lines are back');
    assert.equal(await page.evaluate(() => window.__pip.busy()), false, 'Pip does not try again');

    // After a reload the game goes on where it was, too (tests/e2e/reload.e2e.mjs).
    await page.reload();
    await page.waitForFunction(() => window.__pip);
    await page.click(key('play'));
    await arrived(page, 3);
    assert.ok(await can(page, 'go'), 'the lines are still there');
    assert.equal(await page.evaluate(() => window.__pip.busy()), false, 'Pip does not try again');
    // One plain way round. The figure of Pip's plan is drawn in tests/e2e/levels-landscape.e2e.mjs.
    await draw(page, 0, [[0.5, 0.8], LEVELS[2].lamps[0].at]);
    await page.click(key('go'));
    await page.waitForSelector(key('next'), { timeout: 60_000 });
    assert.deepEqual(await solved(page), [1, 2, 3]);
    assert.deepEqual(problems, []);
    await context.close();
  });
}

test('a lantern that stays alone, a step back and a wipe', { timeout: 240_000 }, async () => {
  const { context, page, problems } = await game.open(PORTRAIT, { solved: [1, 2, 3, 4, 5] });
  await page.click(key('play'));
  await arrived(page, 6);
  const [yellow, red, blue] = LEVELS[5].plan;

  await draw(page, 0, yellow);
  assert.ok(await can(page, 'undo'));
  assert.equal(await page.locator(key('redo')).isVisible(), false, 'nothing to go forward to');
  const back = await page.locator(key('undo')).boundingBox();
  await page.click(key('undo'));
  assert.equal(await can(page, 'undo'), false, 'nothing left to take back');
  // Step forward brings the line back, and Step back has not moved for it.
  assert.deepEqual(await page.locator(key('undo')).boundingBox(), back);
  await page.click(key('redo'));
  assert.ok(await can(page, 'undo'), 'the line is there again');
  assert.equal(await page.locator(key('redo')).isVisible(), false);
  await page.click(key('undo'));
  await draw(page, 0, yellow);
  await draw(page, 1, red);
  await page.click(key('clear'));
  assert.equal(await can(page, 'go'), false);
  await page.click(key('undo'));
  await draw(page, 2, [[3, -4]]);
  assert.ok(await can(page, 'go'), 'the wiped lines came back');

  // Blue flies past its lantern, so one stays without it.
  await page.click(key('go'));
  await busy(page);
  await page.waitForTimeout(2000);
  await shot(page, 'portrait-miss-alone');
  await quiet(page);
  assert.match(await bubble(page), /Hier kwam geen/);
  assert.ok(await can(page, 'go'));

  await draw(page, 2, blue);
  await page.click(key('go'));
  await page.waitForSelector(key('next'), { timeout: 60_000 });
  assert.deepEqual(problems, []);
  await context.close();
});
