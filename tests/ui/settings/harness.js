/** What a test of the grown-ups' sum needs. Package S1 adds the settings to it. */
import { getLocale } from '../../../src/i18n/index.js';
import { challengeWords } from '../../../src/ui/base/parental-gate.js';

/**
 * The right answer to a sum as it stands on the screen, found by trying every
 * sum the game can ask. The open question survives a closed dialog, so a test
 * cannot choose it with `Math.random`.
 */
export function solveSum(asked) {
  for (const [kind, from, to] of [['times', 6, 9], ['plus', 13, 58]]) {
    for (let a = from; a <= to; a += 1) {
      for (let b = from; b <= to; b += 1) {
        if (asked === `${challengeWords({ kind, a, b }, getLocale()).words} =\u00a0?`) {
          return String(kind === 'times' ? a * b : a + b);
        }
      }
    }
  }
  throw new Error(`no sum reads "${asked}"`);
}

/** Press the digits and OK on the sum's own keys. */
export function typeSum(document, typed) {
  const nodes = [...document.body.walk()];
  const key = (name) => nodes.find((node) => node.getAttribute('data-key') === `gate-${name}`);
  for (const digit of typed) key(digit).click();
  key('ok').click();
}
