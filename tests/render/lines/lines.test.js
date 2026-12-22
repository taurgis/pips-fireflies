/** The lines and signs: filled into buffers that are made once. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createGlow, createLines, createMarks, createSigns } from '../../../src/render/lines/index.js';
import { LIGHT_COLOURS } from '../../../src/shared/colors.js';
import { fullPath } from '../figures/board.js';

const COLOURS = ['yellow', 'blue', 'red', 'green'];
const strips = (lines) => lines.group.getObjectByName('lines');
const dots = (lines) => lines.group.getObjectByName('line dots');
const buffers = (geometry) => [geometry.index, ...Object.values(geometry.attributes)].map((a) => a.array);

/** The colours of the vertices in use, as hex. */
function coloursOf(lines) {
  const geometry = strips(lines).geometry;
  const { index } = geometry;
  const color = geometry.attributes.color;
  const found = new Set();
  const byte = (v) => {
    const srgb = v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055;
    return Math.round(srgb * 255).toString(16).padStart(2, '0');
  };
  for (let i = 0; i < geometry.drawRange.count; i++) {
    const v = index.getX(i);
    found.add(`#${byte(color.getX(v))}${byte(color.getY(v))}${byte(color.getZ(v))}`);
  }
  return found;
}

test('four full lines are two meshes, filled without new buffers', () => {
  const lines = createLines(4);
  const geometry = strips(lines).geometry;
  const before = buffers(geometry);
  assert.equal(lines.group.children.length, 2);
  COLOURS.forEach((color, i) => lines.set(i, fullPath(i), color));
  lines.rest(fullPath(0));
  assert.equal(strips(lines).geometry, geometry);
  buffers(geometry).forEach((array, i) => assert.equal(array, before[i]));
  assert.ok(geometry.drawRange.count > 0 && geometry.drawRange.count <= geometry.index.count);
  for (let i = 0; i < geometry.drawRange.count; i++) assert.ok(geometry.index.getX(i) < geometry.attributes.position.count);
  // One dot for every whole unit of flying on each line.
  assert.equal(dots(lines).count, 4 * Math.floor((fullPath(0).length - 1) * 0.12 + 1e-6));
  lines.dispose();
});

test('filling four full lines takes under 2 ms', { skip: !!process.env.CI }, () => {
  const lines = createLines(4);
  const paths = COLOURS.map((_, i) => fullPath(i));
  paths.forEach((path, i) => lines.set(i, path, COLOURS[i]));
  const times = [];
  for (let n = 0; n < 40; n++) {
    const from = performance.now();
    lines.set(n % 4, paths[n % 4], COLOURS[n % 4]);
    times.push(performance.now() - from);
  }
  times.sort((a, b) => a - b);
  assert.ok(times[20] < 2, `${times[20]} ms`);
  lines.dispose();
});

test('a line takes the colour its light has on the way', () => {
  const lines = createLines(4);
  const path = fullPath(0).slice(0, 40);
  lines.set(0, path, [{ s: 0, color: 'blue' }, { s: 2, color: 'red' }]);
  const found = coloursOf(lines);
  assert.ok(found.has(LIGHT_COLOURS.blue) && found.has(LIGHT_COLOURS.red), [...found].join());
  lines.dispose();
});

test('a pale line is dashed and has no dots; a line can be taken away', () => {
  const lines = createLines(4);
  const path = fullPath(0).slice(0, 60);
  lines.set(0, path, 'yellow');
  const whole = strips(lines).geometry.drawRange.count;
  lines.set(0, path, 'yellow', { pale: true });
  assert.equal(dots(lines).count, 0);
  assert.notEqual(strips(lines).geometry.drawRange.count, whole);
  assert.ok(!coloursOf(lines).has(LIGHT_COLOURS.yellow));
  lines.set(0, null, 'yellow');
  assert.equal(strips(lines).visible, false);
  lines.dispose();
});

test('a later line lies wholly on top of an earlier one', () => {
  const lines = createLines(4);
  const heights = (i) => {
    COLOURS.forEach((color, slot) => lines.set(slot, slot === i ? fullPath(0).slice(0, 20) : null, color));
    const geometry = strips(lines).geometry;
    const at = geometry.attributes.position;
    const used = Array.from({ length: geometry.drawRange.count }, (_, n) => at.getY(geometry.index.getX(n)));
    return [Math.min(...used), Math.max(...used)];
  };
  for (let i = 1; i < 4; i++) assert.ok(heights(i)[0] > heights(i - 1)[1]);
  lines.dispose();
});

test('signs, marks and glow are one mesh each, filled without new buffers', () => {
  const sets = [createSigns(), createMarks(), createGlow()];
  const [signs, marks, glow] = sets;
  const before = sets.map((set) => buffers(set.group.geometry));
  for (const set of sets) set.begin();
  for (let i = 0; i < 4; i++) {
    signs.light({ x: i, y: 0.3, z: 0 }, COLOURS[i]);
    signs.lamp({ x: i, z: 1, needs: ['yellow', 'blue', 'red'], had: [1, 0, 0], lit: i % 2 });
    marks.shade(i, 0, 0.5);
    glow.pool({ x: i, z: 0, radius: 1, color: '#ffffff' });
  }
  marks.circle({ x: 0, z: 0 });
  signs.hand({ x: 0, z: 0, press: 1 });
  for (const set of sets) set.end();
  sets.forEach((set, n) => {
    const geometry = set.group.geometry;
    buffers(geometry).forEach((array, i) => assert.equal(array, before[n][i]));
    assert.ok(set.group.visible && geometry.drawRange.count > 0);
    // Room to spare: nothing of the fullest level falls off the end.
    assert.ok(geometry.drawRange.count < geometry.index.count);
  });
  for (const set of sets) set.dispose();
});

test('on snow and sand the light is painted, on dark ground it is added', () => {
  const glow = createGlow();
  const { material } = glow.group;
  glow.setGround(1);
  const added = material.blending;
  glow.setGround(0.5);
  assert.notEqual(material.blending, added);
  glow.dispose();
});
