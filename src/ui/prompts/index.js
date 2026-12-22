/**
 * @file What app/ puts over the start screen: the tired card and the question to
 * a grown-up after a crash. A stand-in; package S1 writes it.
 */

export function createPrompts() {
  return {
    /** @param {() => void} _onPass runs only after the right answer */
    askGrownUp(_onPass) {},
    crash() {},
  };
}
