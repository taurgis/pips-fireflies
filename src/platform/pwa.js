/**
 * @file Register the service worker, which makes the game work offline. A first
 * version that only registers; package P1 decides when a new one is applied.
 */

/**
 * @param {{ onUpdateReady?: () => void, canApply?: () => boolean }} [_options]
 * @returns {Promise<{ applyUpdate(): void }>}
 */
export async function registerPwa(_options = {}) {
  if (!('serviceWorker' in navigator)) return { applyUpdate() {} };
  const { registerSW } = await import('virtual:pwa-register');
  const update = registerSW({});
  return { applyUpdate: () => update(true) };
}
