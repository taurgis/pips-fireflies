/** Words on the screen: put each language's text in place, and see that no word is broken in two. */
import play from '../../src/ui/play/messages.js';

export const LANGS = Object.keys(play);

/** The text of each of these buttons in one language; `other` is a level's number. */
export const labels = (lang, keys) => Object.fromEntries(keys.map((key) => [key,
  key === 'other' ? play[lang].level.replace('{n}', '188') : play[lang][key]]));

/**
 * The texts under `css` whose words are broken in two, or which stick out of
 * their button. Japanese and Chinese break anywhere, so their words are not looked at.
 */
export const broken = (page, css) => page.evaluate((selector) => [...document.querySelectorAll(selector)].flatMap((node) => {
  if (node.getClientRects().length === 0) return [];
  const text = node.textContent;
  const box = node.closest('button').getBoundingClientRect();
  const found = [];
  const walk = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
  for (let at = walk.nextNode(); at; at = walk.nextNode()) {
    for (const word of at.data.matchAll(/\S+/g)) {
      const range = document.createRange();
      range.setStart(at, word.index);
      range.setEnd(at, word.index + word[0].length);
      const rects = [...range.getClientRects()];
      const lines = new Set(rects.map((rect) => Math.round(rect.top))).size;
      const out = rects.some((rect) => rect.left < box.left - 0.5 || rect.right > box.right + 0.5);
      if (out || (lines > 1 && !/^(ja|zh)/.test(document.documentElement.lang))) found.push(`${word[0]} in ${text}`);
    }
  }
  return found;
}), css);
