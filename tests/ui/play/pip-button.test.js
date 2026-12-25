/**
 * The button over Pip lies over the board's lower corner on a small screen, and
 * a button always wins from the board. So it is measured, for every level and
 * the screens it is played on: no light lies under it.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS } from '../../../src/levels/index.js';
import { anchors } from '../../../src/render/places/anchors.js';
import { createFit } from '../../../src/render/scene/fit.js';
import { LIGHT_ROOM, pipButton, pipSpot, sideways } from '../../../src/ui/play/place.js';
import { fakeEngine } from '../../render/scene/stage.js';

const SCREENS = [
  [568, 320], [667, 331], [667, 375], [874, 402], [320, 454], [320, 568], [375, 553], [375, 667], [402, 874],
  [1024, 768], [768, 1024], [1376, 1032],
];

/** What the buttons take of the screen, as `ui/base/variables.css` says, without safe areas. */
function insets(width, height) {
  const tablet = width >= 700 && height >= 600;
  if (!sideways(width, height)) return { top: tablet ? 92 : 76, right: 0, bottom: tablet ? 112 : 96, left: 0 };
  const side = tablet && width >= height * 1.25 ? 188 : 124;
  return { top: 26, right: side, bottom: 4, left: side };
}

test('no light lies under the button over Pip, in any level on any screen', () => {
  for (const [width, height] of SCREENS) {
    const fit = createFit(fakeEngine({ width, height }));
    const tablet = width >= 700 && height >= 600;
    const { half, above, below } = pipButton(tablet);
    const under = [];
    let smallest = Infinity;
    for (const level of LEVELS) {
      const { bounds, pip } = anchors(level.w, level.h);
      fit.frame(bounds, insets(width, height));
      const lights = level.flies.map(({ at: [x, z] }) => fit.screenOf(x, 0, z));
      const spot = pipSpot({ width, height, tablet, lights, pip: fit.screenOf(pip.x, 0.9, pip.z) });
      smallest = Math.min(smallest, above + below - spot.cut);
      for (const light of lights) {
        const beside = Math.abs(light.x - spot.x) >= half + LIGHT_ROOM;
        const over = light.y <= spot.y - above + spot.cut - LIGHT_ROOM + 0.01 || light.y >= spot.y + below + LIGHT_ROOM;
        if (!beside && !over) under.push(level.id);
      }
    }
    assert.deepEqual(under, [], `${width}x${height}`);
    assert.ok(smallest >= 44, `${width}x${height}: the button is ${smallest} px high somewhere`);
  }
});
