/**
 * Redraw everything that comes from tools/brand/art.mjs: the drawings and the
 * launch image links in index.html, favicon.svg, the install icons and the
 * launch images. A launch image is a picture of the loading screen itself, so
 * that the one passes into the other without a jump. Then the pictures of the
 * game itself (screenshots.mjs).
 *
 * Run: npm run images
 */
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { makeImages } from 'pips-engine/brand/make-images.mjs';
import { iconSvg, LAUNCH, withDrawings } from './art.mjs';
import { takeScreenshots } from './screenshots.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '../..');

await makeImages({ root, iconSvg, LAUNCH, withDrawings, takeScreenshots });
