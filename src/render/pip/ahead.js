/**
 * @file Pip made in small steps, for a screen that may not stand still while he
 * is made. This game's own: the fox files beside it are the same in every Pip game.
 */

import { PIP_DETAIL } from '../engine/geo.js';
import { createPip } from './Pip.js';
import { pipShapes } from './pipModel.js';

/**
 * Run `steps` one at a time, then `make` gives him. `make` first does whatever
 * steps were not run, so a screen that cannot wait any longer just calls it.
 * Both work once.
 * @param {{ preset?: import('../../contracts.js').QualityPreset }} [options]
 */
export function createPipAhead({ preset = 'balanced' } = {}) {
  const shapes = pipShapes(PIP_DETAIL[preset]);
  const left = [...shapes.steps];
  const take = () => { left.shift()?.(); };
  return {
    steps: shapes.steps.map(() => take),
    make() {
      while (left.length) take();
      return createPip({ preset, geometry: shapes.join() });
    },
  };
}
