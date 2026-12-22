/**
 * The beach and the snow, the two light places: there a glowing light is hardest
 * to see. Light is painted, the clearing is deep enough for white and yellow,
 * and what is in the way is far darker.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Color } from 'three';
import { freeScenery, placeFor } from '../../../src/render/places/index.js';
import { LIGHT_COLOURS } from '../../../src/shared/colors.js';

/** Three round obstacles and three long ones: the most a level may have. */
const ROCKS = [[-1.5, 3.5, 0.8], [1.5, 0.5, 0.8], [0, -3, 0.8], [3, 2, 3, 3.6, 0.3], [-3, 2, -3, 3.6, 0.3], [-0.8, -0.4, 0.8, -0.4, 0.3]];

const luminance = ({ r, g, b }) => 0.2126 * r + 0.7152 * g + 0.0722 * b;
const contrast = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);

/** The brightness of the corners of a mesh that `wanted` picks, dark to pale. */
function shades(mesh, wanted) {
  const { position, color } = mesh.geometry.attributes;
  const found = [];
  const shade = new Color();
  for (let i = 0; i < position.count; i++) {
    if (!wanted(position.getX(i), position.getY(i), position.getZ(i))) continue;
    found.push(luminance(shade.fromBufferAttribute(color, i)));
  }
  return found.sort((a, b) => a - b);
}

const at = (list, part) => list[Math.floor((list.length - 1) * part)];
/** The corners of the ground's own grid on the board, not of what lies on it. */
const clearing = (x, y, z) => y < -0.019 && Math.abs(x) < 3.5 && Math.abs(z) < 4.7;

/**
 * How bright an obstacle is seen from above: every face that stands clear of the
 * ground, as much as it covers of it.
 */
function fromAbove(mesh) {
  const { position, color } = mesh.geometry.attributes;
  const index = mesh.geometry.index.array;
  const shade = new Color();
  let light = 0;
  let area = 0;
  for (let i = 0; i < index.length; i += 3) {
    const [a, b, c] = [index[i], index[i + 1], index[i + 2]];
    if (Math.max(position.getY(a), position.getY(b), position.getY(c)) < 0.1) continue;
    const covers = (position.getZ(b) - position.getZ(a)) * (position.getX(c) - position.getX(a))
      - (position.getX(b) - position.getX(a)) * (position.getZ(c) - position.getZ(a));
    if (covers <= 0) continue; // Seen from below.
    for (const corner of [a, b, c]) light += (luminance(shade.fromBufferAttribute(color, corner)) * covers) / 3;
    area += covers;
  }
  return light / area;
}

for (const name of ['beach', 'snow']) {
  test(`${name}: in grey an obstacle stands out from the clearing`, () => {
    const scenery = placeFor(name).build('balanced');
    const obstacles = placeFor(name).rocks(ROCKS, 'balanced');
    const free = at(shades(scenery.getObjectByName('ground'), clearing), 0.5);
    const blocked = fromAbove(obstacles);
    assert.ok(free > blocked * 1.8, `floor ${free.toFixed(2)}, obstacles ${blocked.toFixed(2)}`);
    freeScenery(scenery);
    freeScenery(obstacles);
  });

  test(`${name}: white and yellow stand out on the clearing, and light is painted`, () => {
    assert.ok(placeFor(name).glow < 0.7);
    const scenery = placeFor(name).build('balanced');
    const floor = shades(scenery.getObjectByName('ground'), clearing);
    // All but the palest tenth: ripples and sparkles may be lighter.
    const pale = at(floor, 0.9);
    for (const [who, colour] of [['white', '#ffffff'], ['yellow', LIGHT_COLOURS.yellow]]) {
      const seen = contrast(luminance(new Color(colour)), pale);
      assert.ok(seen > (who === 'white' ? 2 : 1.4), `${who} on the floor: ${seen.toFixed(2)}`);
    }
    freeScenery(scenery);
  });
}
