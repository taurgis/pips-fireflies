import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import { manifest, offline } from 'pips-engine/page/install.mjs';
import { unsupportedPlugin } from 'pips-engine/page/plugin.mjs';
import { privacy } from './tools/privacy/plugin.mjs';

export default defineConfig({
  base: './',
  build: {
    target: ['es2021', 'safari15'],
    sourcemap: true,
    chunkSizeWarningLimit: 1000,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [{ name: 'three', test: (id) => /node_modules[\\/]three[\\/]/.test(id) }],
        },
      },
    },
  },
  plugins: [
    // privacy.html, with only what this build does (a Sentry address or not).
    privacy(),
    // The script for old browsers, `unsupported.js`, comes from the engine with this game's name.
    unsupportedPlugin('Fireflies', { words: { es: { reload: 'Recargar' } }, warns: 'Wind-Ups' }),
    VitePWA({
      // 'prompt': a new version waits; src/platform/pwa.js decides when to apply it,
      // so a child is never reloaded in the middle of a level.
      registerType: 'prompt',
      // Without this the virtual register module makes `vite dev` answer HTTP 500.
      devOptions: { enabled: true },
      includeManifestIcons: false,
      manifest: manifest({
        folder: 'pips-fireflies',
        name: "Pip's Fireflies",
        shortName: 'Fireflies',
        description: 'A 3D firefly puzzle for children. No ads, no tracking, plays offline.',
        colour: '#1b2a4c',
        // What the browser shows before it installs the game (tools/brand/screenshots.mjs).
        screenshots: [
          { src: 'screenshots/level-upright.jpg', sizes: '1080x1920', type: 'image/jpeg', form_factor: 'narrow', label: 'A level on the roofs of the village' },
          { src: 'screenshots/start-upright.jpg', sizes: '1080x1920', type: 'image/jpeg', form_factor: 'narrow', label: 'Pip with his jars of light' },
          { src: 'screenshots/level-wide.jpg', sizes: '1920x1080', type: 'image/jpeg', form_factor: 'wide', label: 'A level on the pond' },
          { src: 'screenshots/map-wide.jpg', sizes: '1920x1080', type: 'image/jpeg', form_factor: 'wide', label: 'The map of the night' },
        ],
      }),
      workbox: offline(),
    }),
  ],
});
