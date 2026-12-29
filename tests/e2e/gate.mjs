/** The sum for grown-ups, done the way a grown-up would (pips-engine's test kit). */
import { answerGate as answer } from 'pips-engine/testing/browser/gate.mjs';

export async function answerGate(page) {
  // As long as a person takes to read a sum. A digit can lie where the button to the corner was, and
  // sooner than this the game takes a tap there for the same one (pips-engine, ui/base/ghost-taps.js).
  await page.waitForTimeout(500);
  await answer(page);
}
