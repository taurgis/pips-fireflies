/** @file A stand-in without a voice. Package A2 writes the reader. */

/** @typedef {import('../contracts.js').Reader} Reader */

/**
 * @param {{ getLocale: () => string, isEnabled: () => boolean, isMuted: () => boolean }} options
 * @returns {Reader}
 */
export function createReader({ isEnabled, isMuted }) {
  return {
    canSpeak: () => false,
    silenced: () => isEnabled() && isMuted(),
    hasVoice: () => false,
    onVoices() {},
    speak() {},
    stop() {},
  };
}
