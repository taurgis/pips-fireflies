/** @file The device's own way to install the game. A stand-in; package P1 writes it. */

export function createInstall() {
  return {
    /** @returns {import('../contracts.js').InstallWay} */
    way: () => 'browser',
    offlineReady: () => false,
    ask: () => Promise.resolve(false),
    onChange: () => () => {},
  };
}
