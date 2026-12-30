/**
 * What has to fit on the smallest screens: nothing may lie over a button that a
 * child needs, or over a light, and what is needed to go on stays in view.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { FEATS } from '../../src/core/feats.js';
import { LEVELS } from '../../src/levels/index.js';
import { bubbleTexts } from './bubble-texts.mjs';
import { arrived, draw, key, quiet, serveGame } from './game.mjs';
import { broken, labels, LANGS } from './words.mjs';

const game = serveGame();

/** How many of nine points on an element a finger would reach. */
const reachable = (page, selector) => page.evaluate((css) => {
  const node = document.querySelector(css);
  const box = node.getBoundingClientRect();
  let free = 0;
  for (const fx of [0.15, 0.5, 0.85]) {
    for (const fy of [0.15, 0.5, 0.85]) {
      const at = document.elementFromPoint(box.left + box.width * fx, box.top + box.height * fy);
      if (at && node.contains(at)) free += 1;
    }
  }
  return free;
}, selector);

/** Whether every element of a kind is wholly on the screen. */
const inView = (page, selector) => page.evaluate((css) => [...document.querySelectorAll(css)].every((node) => {
  const box = node.getBoundingClientRect();
  return box.top >= -0.5 && box.left >= -0.5 && box.bottom <= window.innerHeight + 0.5 && box.right <= window.innerWidth + 0.5;
}), selector);

const SMALL = [[568, 320], [375, 553], [320, 454], [360, 560], [568, 232], [320, 568], [667, 331], [375, 600], [375, 667]];

test('the light jars fit on every small screen, and Back stays free', { timeout: 300_000 }, async () => {
  for (const [width, height] of SMALL) {
    for (const count of [1, 3, FEATS.length]) {
      const { context, page, problems } = await game.open({ width, height }, { solved: [1, 2, 3], feats: FEATS.slice(0, count) });
      await page.click(key('jars'));
      await page.waitForTimeout(300);
      const at = `${count} jars at ${width}x${height}`;
      assert.equal(await reachable(page, key('back')), 9, `Back, ${at}`);
      assert.ok(await inView(page, '.home-jar'), at);
      assert.equal(await page.locator('.home-jar').count(), count, at);
      for (const feat of FEATS.slice(0, count)) assert.equal(await reachable(page, key(`jar-${feat}`)), 9, `${feat}, ${at}`);
      // The jar is drawn in its stand, so that has to keep a size.
      const stand = await page.locator('.home-stand').first().boundingBox();
      assert.ok(stand.height >= 24, `the stand is ${stand.height} px high, ${at}`);
      assert.deepEqual(problems, []);
      await context.close();
    }
  }
});

/** Levels in which a light lies at the lower corner of the board, under where the button over Pip was. */
const CORNER = [34, 107, 143];

test('a finger on a light in the lower corner draws, and does not ask Pip', { timeout: 300_000 }, async () => {
  for (const [width, height] of [[568, 320], [667, 331]]) {
    for (const id of CORNER) {
      const solved = Array.from({ length: id - 1 }, (_, i) => i + 1);
      const { context, page, problems } = await game.open({ width, height }, { solved });
      await page.click(key('play'));
      await arrived(page, id);
      await quiet(page);
      const lights = await page.evaluate((count) => Array.from({ length: count }, (_, fly) => window.__pip.screenOf({ fly })), LEVELS[id - 1].flies.length);
      for (const [fly, at] of lights.entries()) {
        // Below the middle too: a small finger does not hit it exactly.
        for (const down of [0, 10]) {
          const under = await page.evaluate(({ x, y }) => document.elementFromPoint(x, y)?.id, { x: at.x, y: at.y + down });
          assert.equal(under, 'scene', `light ${fly} of level ${id}, ${down} px down, at ${width}x${height}`);
        }
      }
      assert.equal(await reachable(page, key('help')), 9, `Pip can still be asked in level ${id} at ${width}x${height}`);
      assert.deepEqual(problems, []);
      await context.close();
    }
  }
});

/** Put every text in turn in Pip's bubble and lay the screen out again, as for a resize. */
const tryTexts = (page, texts) => page.evaluate((all) => {
  const bubble = document.querySelector('[data-key="bubble"]');
  const line = bubble.querySelector('.play-line-text');
  const span = (className, text) => Object.assign(document.createElement('span'), { className, textContent: text });
  return all.map(({ lang, parts }) => {
    document.documentElement.lang = lang;
    line.replaceChildren(...parts.map(({ text, light }) => {
      if (!light) return span('', text);
      const name = span('play-color', '');
      name.innerHTML = '<svg class="play-shape" viewBox="0 0 24 24"></svg>';
      name.append(span('', text));
      return name;
    }));
    window.dispatchEvent(new Event('resize'));
    const box = bubble.getBoundingClientRect();
    const lines = Math.round(line.getBoundingClientRect().height / parseFloat(window.getComputedStyle(bubble).lineHeight));
    const out = box.left < 0 || box.top < 0 || box.right > window.innerWidth + 0.5 || box.bottom > window.innerHeight + 0.5;
    return { lang, lines, out, text: line.textContent };
  });
}, texts);

test('whatever Pip says, in any language, takes at most four lines', { timeout: 600_000 }, async () => {
  const texts = bubbleTexts();
  for (const [width, height, leftHanded] of [[568, 320], [568, 320, true], [667, 375], [1024, 768], [1180, 820, true], [375, 553]]) {
    const { context, page, problems } = await game.open({ width, height }, { solved: [1, 2, 3, 4], leftHanded });
    await page.click(key('play'));
    await arrived(page, 5);
    await page.waitForSelector(`${key('bubble')}:not([hidden])`);
    const found = await tryTexts(page, texts);
    const bad = found.filter(({ lines, out }) => lines > 4 || out);
    assert.deepEqual(bad.slice(0, 3), [], `${bad.length} of ${found.length} at ${width}x${height}${leftHanded ? ', left-handed' : ''}`);
    assert.deepEqual(problems, []);
    await context.close();
  }
});

test('the question mark by Pip is never behind a button', { timeout: 300_000 }, async () => {
  for (const [width, height] of [[375, 553], [320, 568], [320, 454], [375, 667], [1024, 768]]) {
    const { context, page, problems } = await game.open({ width, height }, { solved: [1, 2, 3, 4, 5, 6, 7, 8] });
    await page.click(key('play'));
    await arrived(page, 9);
    await quiet(page);
    assert.ok(await inView(page, '.play-sign'), `${width}x${height}`);
    const covered = await page.evaluate(() => {
      const sign = document.querySelector('.play-sign').getBoundingClientRect();
      return [...document.querySelectorAll('.play-bottom .btn')].filter((button) => {
        const box = button.getBoundingClientRect();
        return box.left < sign.right && sign.left < box.right && box.top < sign.bottom && sign.top < box.bottom;
      }).map((button) => button.dataset.key);
    });
    assert.deepEqual(covered, [], `${width}x${height}`);
    assert.deepEqual(problems, []);
    await context.close();
  }
});

/** Solve level 8 and wait for its card, which offers three ways on. */
async function solveEight(page) {
  await page.click(key('play'));
  await arrived(page, 8);
  await quiet(page);
  for (const [fly, points] of LEVELS[7].plan.entries()) await draw(page, fly, points);
  await page.click(key('go'));
  await page.waitForSelector(key('next'), { timeout: 90_000 });
  await page.waitForTimeout(500);
}

test('the three buttons of a card stand in one row on a small phone, in the longest languages too', { timeout: 600_000 }, async () => {
  for (const [width, height, locale] of [[375, 553, 'nl-NL'], [360, 560, 'nl-NL'], [320, 568, 'de-DE'], [320, 568, 'ru-RU']]) {
    const { context, page, problems } = await game.open({ width, height }, { solved: [1, 2, 3, 4, 5, 6, 7] }, { locale });
    await solveEight(page);
    const rows = await page.evaluate(() => new Set([...document.querySelectorAll('.play-choices .btn')].map((button) => button.offsetTop)).size);
    assert.equal(rows, 1, `${locale} at ${width}x${height}`);
    // And far enough apart for a finger.
    const gaps = await page.evaluate(() => {
      const boxes = [...document.querySelectorAll('.play-choices .btn')].map((button) => button.getBoundingClientRect()).sort((a, b) => a.left - b.left);
      return boxes.slice(1).map((box, i) => box.left - boxes[i].right);
    });
    assert.ok(gaps.every((gap) => gap >= 7.9), `${gaps.join(', ')} px apart, ${locale} at ${width}x${height}`);
    assert.deepEqual(problems, []);
    await context.close();
  }
});

test('the words under the two small buttons of the start screen are whole on a low screen', { timeout: 300_000 }, async () => {
  for (const locale of ['tr-TR', 'de-DE']) {
    const { context, page, problems } = await game.open({ width: 568, height: 320 }, { solved: [1] }, { locale });
    assert.deepEqual(await broken(page, '.home-places .btn span'), [], locale);
    assert.deepEqual(problems, []);
    await context.close();
  }
});

test('the light bar never sticks out from under Pip\'s bubble', { timeout: 300_000 }, async () => {
  for (const [width, height] of [[375, 553], [320, 454], [1024, 768]]) {
    const solved = Array.from({ length: 58 }, (_, i) => i + 1);
    const { context, page, problems } = await game.open({ width, height }, { solved });
    await page.click(key('play'));
    await arrived(page, 59);
    await quiet(page);
    await page.click(key('help'));
    await page.waitForSelector(`${key('bubble')}:not([hidden])`);
    await page.waitForTimeout(500);
    const shown = await page.evaluate(() => {
      const bubble = document.querySelector('[data-key="bubble"]').getBoundingClientRect();
      const bar = document.querySelector('[data-key="light"]');
      const box = bar.getBoundingClientRect();
      const under = box.left < bubble.right && bubble.left < box.right && box.top < bubble.bottom && bubble.top < box.bottom;
      return { under, seen: window.getComputedStyle(bar).visibility !== 'hidden' };
    });
    assert.ok(!(shown.under && shown.seen), `${width}x${height}`);
    // Where the two do not meet, the bar stays in view.
    assert.equal(shown.seen, !shown.under, `${width}x${height}`);
    assert.deepEqual(problems, []);
    await context.close();
  }
});

test('on a low screen a part of the map opens with the level whose turn it is in view', { timeout: 300_000 }, async () => {
  const solved = Array.from({ length: 95 }, (_, i) => i + 1);
  for (const [width, height] of [[568, 320], [667, 331], [667, 375], [375, 553], [360, 560], [320, 568], [320, 454], [568, 232]]) {
    const { context, page, problems } = await game.open({ width, height }, { solved });
    await page.click(key('map'));
    await page.click(key('part-10'));
    const seen = await page.evaluate(() => {
      const night = document.querySelector('.home-field').getBoundingClientRect();
      const whole = (node) => {
        const box = node.getBoundingClientRect();
        return box.top >= night.top - 0.5 && box.bottom <= Math.min(night.bottom, window.innerHeight) + 0.5;
      };
      const levels = [...document.querySelectorAll('.home-level')];
      return { open: levels.filter((level) => level.matches('.is-open')).slice(0, 1).map(whole), all: levels.every(whole) };
    });
    const at = `${width}x${height}`;
    assert.deepEqual(seen.open, [true], at);
    // Where there is room for all ten, all ten are there at once.
    if (height >= 320 && !(width === 320 && height === 454)) assert.ok(seen.all, `all levels, ${at}`);
    assert.deepEqual(problems, []);
    await context.close();
  }
});

/** Scroll the dialog to its end and say whether it had anything to scroll. */
const toEnd = (page) => page.evaluate(() => {
  const card = document.querySelector('.modal-card');
  card.scrollTop = card.scrollHeight;
  return card.scrollTop > 0;
});

test('the way out of the settings and the language picker stays in view while scrolling', { timeout: 300_000 }, async () => {
  for (const [width, height, locale] of [[320, 568, 'nl-NL'], [568, 320, 'nl-NL'], [320, 454, 'ar'], [568, 232, 'nl-NL']]) {
    const { context, page, problems } = await game.open({ width, height }, { solved: [1] }, { locale });
    const at = `${locale} at ${width}x${height}`;
    await page.click(key('settings'));
    await toEnd(page);
    assert.equal(await reachable(page, '.modal-close'), 9, `close in the settings, ${at}`);
    await page.click(`.modal ${key('language')}`);
    assert.ok(await toEnd(page), `the picker scrolls, ${at}`);
    assert.equal(await reachable(page, '.modal-close'), 9, `close in the picker, ${at}`);
    assert.equal(await reachable(page, '.settings-back'), 9, `Back in the picker, ${at}`);
    await page.click('.modal-close');
    assert.equal(await page.locator('.modal').count(), 0, at);
    assert.deepEqual(problems, []);
    await context.close();
  }
});

/** Put one language on these buttons and lay the screen out again, as for a resize. */
const speak = (page, lang, texts) => page.evaluate(({ id, on }) => {
  document.documentElement.lang = id;
  for (const [name, text] of Object.entries(on)) {
    const span = document.querySelector(`[data-key="${name}"] span`);
    if (span) span.textContent = text;
  }
  window.dispatchEvent(new Event('resize'));
}, { id: lang, on: texts });

/** The sizes of the letters on the buttons that are shown. */
const letters = (page, css) => page.evaluate((selector) => [...document.querySelectorAll(selector)]
  .filter((node) => node.getClientRects().length > 0).map((node) => parseFloat(window.getComputedStyle(node).fontSize)), css);

test('the words on the buttons of the game are large and whole, in every language', { timeout: 900_000 }, async () => {
  for (const [width, height] of [[320, 568], [375, 553], [360, 560], [375, 667], [568, 320], [667, 375], [1024, 768]]) {
    const { context, page, problems } = await game.open({ width, height }, { solved: [1, 2, 3, 4, 5, 6, 7] });
    await solveEight(page);
    const at = `${width}x${height}`;
    for (const lang of LANGS) {
      await speak(page, lang, labels(lang, ['again', 'next', 'other']));
      assert.ok((await letters(page, '.play-choices .btn span')).every((size) => size >= 16), `card letters, ${lang} at ${at}`);
      assert.deepEqual(await broken(page, '.play-choices .btn span'), [], `card, ${lang} at ${at}`);
      assert.ok(await inView(page, '.play-card .btn'), `card in view, ${lang} at ${at}`);
      // Upright the card stays low: its three ways on in one row.
      if (width < height) {
        const rows = await page.evaluate(() => new Set([...document.querySelectorAll('.play-choices .btn')].map((button) => button.offsetTop)).size);
        assert.equal(rows, 1, `rows, ${lang} at ${at}`);
      }
    }
    await page.click(key('next'));
    await arrived(page, 9);
    await quiet(page);
    // Step forward too, which is otherwise only there after a step back.
    await page.evaluate(() => { document.querySelector('[data-key="redo"]').hidden = false; });
    for (const lang of LANGS) {
      await speak(page, lang, labels(lang, ['undo', 'redo', 'go', 'clear']));
      assert.ok((await letters(page, '.play-bottom .btn span')).every((size) => size >= 16), `bar letters, ${lang} at ${at}`);
      assert.deepEqual(await broken(page, '.play-bottom .btn span'), [], `bar, ${lang} at ${at}`);
      assert.ok(await inView(page, '.play-bottom .btn'), `bar in view, ${lang} at ${at}`);
    }
    assert.deepEqual(problems, []);
    await context.close();
  }
});

test('every language is whole in its tile of the language picker, in every language', { timeout: 900_000 }, async () => {
  for (const [width, height] of [[568, 320], [667, 331], [320, 568], [375, 667], [1024, 768]]) {
    for (const locale of ['nl-NL', 'de-DE', 'ru-RU', 'hi-IN', 'tr-TR']) {
      const { context, page, problems } = await game.open({ width, height }, { solved: [1] }, { locale });
      await page.click(key('language'));
      assert.deepEqual(await broken(page, '.settings-tile span, .settings-tile small'), [], `${locale} at ${width}x${height}`);
      assert.deepEqual(problems, []);
      await context.close();
    }
  }
});

/**
 * The places just beside and under the shown buttons, out to the edge of the
 * screen, where a tap would be lost. `ways` says which sides have an edge near.
 */
const dead = (page, keys, ways) => page.evaluate(({ names, sides }) => names.flatMap((name) => {
  const node = document.querySelector(`[data-key="${name}"]`);
  const box = node.getBoundingClientRect();
  const middle = { x: box.left + box.width / 2, y: box.top + box.height / 2 };
  // Nine px out, or one px short of the edge of the screen.
  const spots = {
    top: { x: middle.x, y: Math.max(box.top - 9, 1) },
    bottom: { x: middle.x, y: Math.min(box.bottom + 9, window.innerHeight - 1) },
    left: { x: Math.max(box.left - 9, 1), y: middle.y },
    right: { x: Math.min(box.right + 9, window.innerWidth - 1), y: middle.y },
  };
  return (sides[name] ?? []).filter((side) => !node.contains(document.elementFromPoint(spots[side].x, spots[side].y)))
    .map((side) => `${name} ${side}`);
}), { names: keys, sides: ways });

test('a tap just beside or under a button still counts', { timeout: 300_000 }, async () => {
  const solved = [1, 2, 3, 4, 5, 6, 7, 8];
  // Upright: under every button and beside the outer two. On its side: toward the edge of the screen.
  const cases = [
    [375, 667, false, { undo: ['bottom', 'left'], go: ['bottom'], clear: ['bottom', 'right'] }],
    [320, 568, true, { clear: ['bottom', 'left'], go: ['bottom'], undo: ['bottom', 'right'] }],
    [667, 375, false, { undo: ['right'], go: ['right'], clear: ['right', 'bottom'] }],
    [667, 375, true, { undo: ['left'], go: ['left'], clear: ['left', 'bottom'] }],
    [1024, 768, false, { undo: ['right'], go: ['right'], clear: ['right'] }],
  ];
  for (const [width, height, leftHanded, ways] of cases) {
    const { context, page, problems } = await game.open({ width, height }, { solved, leftHanded });
    await page.click(key('play'));
    await arrived(page, 9);
    await quiet(page);
    const at = `${width}x${height}${leftHanded ? ', left-handed' : ''}`;
    assert.deepEqual(await dead(page, ['undo', 'go', 'clear'], ways), [], at);
    // Home takes its own tap further out; Back on the map does the same.
    await page.click(key('home'));
    await page.click(key('map'));
    await page.waitForTimeout(300);
    assert.deepEqual(await dead(page, ['back'], { back: ['top', 'bottom', 'left'] }), [], `map, ${at}`);
    assert.deepEqual(problems, []);
    await context.close();
  }
});
