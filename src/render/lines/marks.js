/**
 * @file Flat marks on the ground, in one mesh under the figures: the soft shade
 * a thing stands on, the white circle where a late light was, the circle the
 * hedgehog sleeps in and the ring under a light that asks for a line.
 */

import { INK } from '../../shared/colors.js';
import { lightHex } from '../figures/shared.js';
import { createQuads } from './quads.js';

/** The ring is drawn at this part of its cell. */
const RING_AT = 0.8;
const NEST = '#fff4d6';
const AWAKE = '#ff5d6c';
/** The green light is as dark as the grass and the water it stands on: its ring is paler. */
const PALE_RING = Object.freeze({ [lightHex('green')]: '#bdf7ac' });

export function createMarks() {
  const quads = createQuads({ capacity: 32, name: 'marks', order: 2 });
  const ring = (x, z, radius, color, alpha, y, cell = 'ring') => quads.add(/** @type {any} */ (cell), {
    x, y, z, w: (radius * 2) / RING_AT, color, alpha,
  });

  return {
    group: quads.mesh,
    begin: quads.begin,
    end: quads.end,
    /** The contact shade. @param {number} x @param {number} z @param {number} radius */
    shade(x, z, radius) {
      quads.add('soft', { x, y: 0.016, z, w: radius * 2.6, color: INK, alpha: 0.75 });
    },
    /**
     * A circle: white for where a late light was, a light's colour under one that has no line.
     * `quiet`: a thinner one.
     */
    circle({ x, z, radius = 0.55, color = '#ffffff', alpha = 1, quiet = false }) {
      const hex = lightHex(color);
      ring(x, z, radius, PALE_RING[hex] ?? hex, alpha, 0.075, quiet ? 'ring-quiet' : 'ring');
    },
    /** Where the hedgehog sleeps; it turns red when it wakes. */
    nest({ x, z, radius, awake = 0 }) {
      // Thin while it sleeps, so that it does not look like something to touch.
      if (awake > 0.5) ring(x, z, radius, AWAKE, 1, 0.02);
      else ring(x, z, radius, NEST, 0.85, 0.02, 'ring-thin');
    },
    dispose: quads.dispose,
  };
}
