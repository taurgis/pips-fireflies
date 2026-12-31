/**
 * @file From one level to the next in Fireflies: night falls, a swarm of fireflies comes up
 * and fills the sky, and they fly off again over the new level. The engine keeps the timing
 * (`pips-engine/feel/passage.js`); this is only the picture.
 */
import { rise, settle, smooth } from 'pips-engine/feel/ease.js';
import { seeded } from 'pips-engine/world/random.js';

const COVER = 0.42;
const LEAVE = 0.52;

/** The light of one firefly, drawn once. @type {HTMLCanvasElement | undefined} */
let sprite;
function glowOf(/** @type {Document} */ doc) {
  if (sprite) return sprite;
  sprite = doc.createElement('canvas');
  sprite.width = sprite.height = 64;
  const g = /** @type {CanvasRenderingContext2D} */ (sprite.getContext('2d'));
  const light = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  light.addColorStop(0, 'rgba(255,255,235,1)');
  light.addColorStop(0.16, 'rgba(255,236,130,1)');
  light.addColorStop(0.45, 'rgba(235,220,80,0.28)');
  light.addColorStop(1, 'rgba(200,200,60,0)');
  g.fillStyle = light;
  g.fillRect(0, 0, 64, 64);
  return sprite;
}

/** Where each one comes from, where it hovers and how it flies. */
function swarm(/** @type {number} */ width, /** @type {number} */ height) {
  const chance = seeded(7);
  const count = Math.round(Math.min(150, 80 * Math.sqrt((width * height) / 250_000)));
  const size = Math.min(1.6, Math.min(width, height) / 375);
  const columns = Math.round(Math.sqrt((count * width) / height));
  const rows = Math.ceil(count / columns);
  return Array.from({ length: count }, (_, i) => ({
    // Spread over the whole screen, each somewhere in a box of its own.
    tx: (((i % columns) + chance()) / columns) * width,
    ty: ((Math.floor(i / columns) + chance()) / rows) * height,
    sx: chance() * width * 0.9 - 60,
    sy: height + 30 + chance() * height * 0.33,
    ex: (chance() - 0.25) * 260 * size,
    ey: -(0.33 + chance() * 0.5) * height,
    delay: chance() * 0.3,
    size: (24 + chance() * 34) * size,
    phase: chance() * 6.28,
    pace: 5 + chance() * 6,
    wander: (8 + chance() * 18) * size,
  }));
}

/** @type {import('pips-engine/feel/passage.js').Look} */
export const LOOK = {
  cover: COVER,
  leave: LEAVE,
  colour: '#12234a',
  // Lights are soft: one canvas pixel per CSS pixel is enough.
  ratio: 1,
  scene(ctx, width, height) {
    const flies = swarm(width, height);
    const glow = glowOf(/** @type {Document} */ (ctx.canvas.ownerDocument));
    const sky = ctx.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, '#0b1533');
    sky.addColorStop(0.6, '#152a5a');
    sky.addColorStop(1, '#0f3b46');
    return (phase, seconds) => {
      const into = phase === 'in';
      const p = seconds / (into ? COVER : LEAVE);
      ctx.globalAlpha = into ? smooth((p - 0.2) / 0.8) : 1 - smooth((p - 0.05) / 0.75);
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, width, height);
      // Time since the night began to fall, for the flight and the blinking.
      const t = into ? seconds : COVER + seconds;
      ctx.globalCompositeOperation = 'lighter';
      for (const fly of flies) {
        let x;
        let y;
        let light;
        if (into) {
          const q = settle((p - fly.delay * 0.7) / (1 - fly.delay * 0.7));
          x = fly.sx + (fly.tx - fly.sx) * q;
          y = fly.sy + (fly.ty - fly.sy) * q;
          light = smooth(q * 3);
        } else {
          const q = rise((p - fly.delay * 0.4) / (1 - fly.delay * 0.4));
          x = fly.tx + fly.ex * q;
          y = fly.ty + fly.ey * q;
          light = 1 - smooth((p - 0.45 - fly.delay * 0.4) / 0.4);
        }
        // A firefly never flies straight, and blinks in its own time.
        const blink = 0.55 + 0.45 * Math.max(0, Math.sin(t * fly.pace * 1.7 + fly.phase * 3));
        const size = fly.size * (0.8 + 0.3 * blink);
        x += Math.sin(t * fly.pace + fly.phase) * fly.wander;
        y += Math.sin(t * fly.pace * 1.3 + fly.phase) * fly.wander * 0.7;
        ctx.globalAlpha = light * blink;
        ctx.drawImage(glow, x - size / 2, y - size / 2, size, size);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    };
  },
};
