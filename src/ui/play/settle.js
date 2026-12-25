/**
 * @file A card comes by itself, at the end of a flight, and may come right under
 * a finger that is still tapping on Go. So its buttons take a tap only once
 * there was no tap for a moment, or else after a while: a child who keeps on
 * tapping sees what was earned, and is not held up for long. A tap counts by when
 * the finger landed: a slow device hears of it late, after the card has come.
 */

/** A pause this long between two taps: the finger is not hammering. */
export const QUIET_MS = 500;
/** From then on a tap counts, however the taps came. */
export const LATEST_MS = 2000;

/** @param {Pick<Document, 'addEventListener'>} page @param {() => number} [now] */
export function createSettle(page, now = () => performance.now()) {
  let last = -Infinity;
  let shown = 0;
  let open = true;
  // On the way down, so that the answer is there before the click.
  page.addEventListener('pointerdown', (event) => {
    const at = Math.min(event?.timeStamp || Infinity, now());
    // A finger that landed before the card came cannot have meant it.
    open ||= at >= shown && (at - last >= QUIET_MS || at - shown >= LATEST_MS);
    last = at;
  }, true);
  return {
    /** A card has come. */
    come() {
      shown = now();
      open = false;
    },
    /** Whether this tap on it counts. A key counts at once. @param {MouseEvent} [event] */
    takes: (event) => open || !(event?.detail > 0),
  };
}
