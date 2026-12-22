/** @file The device's back button. A stand-in that does nothing; package P1 writes it. */

export function createBackNavigation() {
  return {
    /** @returns {() => void} takes the layer off again */
    push: (_kind, _onBack) => () => {},
  };
}
