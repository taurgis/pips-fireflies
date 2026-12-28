/** The sum for grown-ups, done the way a grown-up would. */
import { challengeWords } from 'pips-engine/ui/base/parental-gate.js';
import { key } from './game.mjs';

/** Every sum the gate can ask. */
const sums = () => {
  const all = [];
  for (let a = 6; a <= 58; a++) {
    for (let b = 6; b <= 58; b++) {
      if (a <= 9 && b <= 9) all.push({ kind: 'times', a, b, answer: a * b });
      if (a >= 13 && b >= 13) all.push({ kind: 'plus', a, b, answer: a + b });
    }
  }
  return all;
};

/** Do the sum, as the grown-up would. */
export async function answerGate(page) {
  const asked = (await page.locator('.gate-sum').textContent()).replace(/\s*=.*$/, '');
  const { answer } = sums().find((sum) => challengeWords(sum, 'nl').words === asked);
  // As long as a person takes to read a sum. A digit can lie where the button to the corner was, and
  // sooner than this the game takes a tap there for the same one (src/ui/base/ghost-taps.js).
  await page.waitForTimeout(500);
  for (const digit of String(answer)) await page.click(key(`gate-${digit}`));
  await page.click(key('gate-ok'));
}
