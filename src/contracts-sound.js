/**
 * @file The types of the sound, apart from `contracts.js` to keep that file short. Same rules: a
 * change is a small commit of its own, made before any code depends on it.
 */

/** @typedef {import('./contracts.js').Color} Color */
/** @typedef {import('./contracts.js').PipMood} PipMood */
/** @typedef {import('./contracts.js').PlaceName} PlaceName */

/* ---------------------------------------------------------------- sound */

/** @typedef {'pick'|'ready'|'empty'|'leave'|'glow'|'lit'|'out'|'paint'|'up'|'wake'|'bump'|'block'|'late'|'solved'|'map'|'jar'|'undo'|'redo'|'button'|'tick'} SoundName */

/**
 * Made by `audio/index.js`: `createAudio()`. For `lit`, `nth` of `of` lanterns: together they play
 * one tune that ends on the octave. `glow` is a note that hangs, `lit` closes its chord, and `out`
 * lets it die away softly. `keep`: play it when a sleeping context wakes, within a second.
 * `then`: what Pip says after the effect. Pip never talks over 'late', 'wake', 'solved', 'map' and
 * 'jar'. `nth` counts from 1. `side`: the part of the lantern, for 'glow' and 'out'. `color`: the
 * light, for 'pick', and its new colour for 'paint'.
 */
/** @typedef {{
 *   unlock(): void, setMuted(muted: boolean): void,
 *   setVolumes(volumes: { master: number, music: number, sfx: number }): void,
 *   scene(name: 'menu'|PlaceName): void,
 *   sfx(name: SoundName, detail?: { nth?: number, of?: number, side?: number, color?: Color, keep?: boolean,
 *       then?: { text: string, mood?: PipMood } }): void,
 *   pipSay(text: string, mood?: PipMood): void, suspend(): void, resume(): void
 * }} Audio */

/** Made by `audio/read-aloud.js`: `createReader({ getLocale, isEnabled, isMuted })`. Only voices
 *  that run on the device itself. `silenced`: it would read, but the game's sound is off. */
/** @typedef {{ canSpeak(): boolean, silenced(): boolean, hasVoice(): boolean, onVoices(listener: () => void): void,
 *              speak(text: string): void, stop(): void }} Reader */

export {};
