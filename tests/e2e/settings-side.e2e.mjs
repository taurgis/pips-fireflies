/**
 * The settings and the grown-ups corner, above all on a phone on its side: what
 * is chosen is in view, and two buttons stand far enough apart for a finger.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { answerGate } from './gate.mjs';
import { key, serveGame } from './game.mjs';

const game = serveGame();

const SIZES = [[568, 320], [667, 331], [667, 375], [375, 667], [320, 568], [1024, 768]];

/** The pairs of shown buttons on the screen or the dialog with less than 8 px between them. */
const close = (page) => page.evaluate(() => {
  const root = document.querySelector('.modal-card') ?? document.querySelector('.home');
  // As the page opens: further down, what scrolls passes under the title line.
  root.scrollTop = 0;
  const shown = [...root.querySelectorAll('button, input[type=range]')].filter((node) => node.getClientRects().length);
  const boxes = shown.map((node) => node.getBoundingClientRect());
  return shown.flatMap((one, i) => shown.slice(i + 1).flatMap((other, j) => {
    const a = boxes[i];
    const b = boxes[i + 1 + j];
    const across = Math.max(b.left - a.right, a.left - b.right);
    const down = Math.max(b.top - a.bottom, a.top - b.bottom);
    // One lies over the other on purpose: the close button over the title line.
    if (across < -1 && down < -1) return [];
    return Math.max(across, down) < 7.9 ? [`${one.dataset.key} and ${other.dataset.key}`] : [];
  }));
});

/** Whether all of these lie within the dialog as it is, without scrolling. */
const whole = (page, css) => page.evaluate((selector) => {
  const card = document.querySelector('.modal-card').getBoundingClientRect();
  return [...document.querySelectorAll(selector)].every((node) => {
    const box = node.getBoundingClientRect();
    return box.top >= card.top && box.bottom <= card.bottom - 3;
  });
}, css);

test('buttons in the menus stand at least 8 px apart, and a phone on its side shows what is chosen', { timeout: 600_000 }, async () => {
  for (const [width, height] of SIZES) {
    const { context, page, problems } = await game.open({ width, height }, { solved: [1, 2, 3] });
    const at = `${width}x${height}`;
    const low = width > height && height <= 500;
    assert.deepEqual(await close(page), [], `start, ${at}`);
    await page.click(key('settings'));
    assert.deepEqual(await close(page), [], `settings, ${at}`);
    await page.click(`.modal ${key('volume')}`);
    assert.deepEqual(await close(page), [], `volume, ${at}`);
    if (low) assert.ok(await whole(page, '.settings-slider'), `all sliders, ${at}`);
    await page.click(`.modal ${key('back')}`);
    await page.click(`.modal ${key('grownups')}`);
    await answerGate(page);
    await page.waitForSelector('.settings-tab');
    for (const part of ['time', 'game', 'saves', 'access', 'about']) {
      await page.click(key(`tab-${part}`));
      assert.deepEqual(await close(page), [], `${part}, ${at}`);
    }
    if (low) {
      // The part that is chosen begins at the top, beside the list of parts.
      await page.click(key('tab-time'));
      const room = await page.evaluate(() => {
        const card = document.querySelector('.modal-card');
        card.scrollTop = 0;
        return card.getBoundingClientRect().bottom - document.querySelector('.settings-part').getBoundingClientRect().top;
      });
      assert.ok(room >= 180, `${Math.round(room)} px for the part, ${at}`);
    }
    assert.deepEqual(problems, []);
    await context.close();
  }
});
