/** The lines and signs: filled into buffers that are made once. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { CELLS, SHAPE_OF } from '../../../src/render/lines/atlas.js';
import { createGlow, createLines, createMarks, createSigns } from '../../../src/render/lines/index.js';
import { LIGHT_COLOURS } from '../../../src/shared/colors.js';
import { fullPath } from '../figures/board.js';

const COLOURS = ['yellow', 'blue', 'red', 'green'];
const strips = (lines) => lines.group.getObjectByName('lines');
const soft = (lines) => lines.group.getObjectByName('line glow');
const buffers = (geometry) => [geometry.index, ...Object.values(geometry.attributes)].map((a) => a.array);

/** Every vertex in use of a mesh, as plain numbers. */
function used(mesh) {
  const { index, attributes, drawRange } = mesh.geometry;
  const { position, aSide, aLine, aMark, aStep, aColor } = attributes;
  const vertices = [...new Set(Array.from(index.array.subarray(0, drawRange.count)))];
  return vertices.map((v) => ({
    x: position.getX(v), z: position.getZ(v),
    across: [aSide.getX(v), aSide.getY(v)],
    reach: Math.abs(aLine.getX(v)), side: Math.sign(aLine.getX(v)), past: aLine.getY(v), s: aLine.getZ(v),
    step: [aStep.getX(v), aStep.getY(v)],
    cell: aMark.getX(v), slot: aMark.getY(v), light: aMark.getZ(v) % 2 === 1, pale: aMark.getZ(v) > 1,
    color: `#${[0, 1, 2].map((c) => aColor.array[v * 3 + c].toString(16).padStart(2, '0')).join('')}`,
  }));
}
const drawn = (lines) => used(strips(lines));
const lengthOf = (path) => path.slice(1).reduce((sum, [x, z], i) => sum + Math.hypot(x - path[i][0], z - path[i][1]), 0);

test('four full lines are two meshes, filled without new buffers', () => {
  const lines = createLines(4);
  const both = [strips(lines), soft(lines)];
  const geometries = both.map((mesh) => mesh.geometry);
  const before = geometries.map(buffers);
  assert.equal(lines.group.children.length, 2);
  COLOURS.forEach((color, i) => lines.set(i, fullPath(i), color));
  lines.rest(fullPath(0));
  both.forEach((mesh, n) => {
    const geometry = mesh.geometry;
    assert.equal(geometry, geometries[n]);
    buffers(geometry).forEach((array, i) => assert.equal(array, before[n][i]));
    assert.ok(geometry.drawRange.count > 0 && geometry.drawRange.count <= geometry.index.count);
    for (let i = 0; i < geometry.drawRange.count; i++) assert.ok(geometry.index.getX(i) < geometry.attributes.position.count);
  });
  lines.dispose();
});

test('each line carries the shape of its light, and its steps are counted along the line', () => {
  const lines = createLines(4);
  COLOURS.forEach((color, i) => lines.set(i, fullPath(i), color));
  COLOURS.forEach((color, i) => {
    const mine = drawn(lines).filter((v) => v.slot === i);
    assert.deepEqual([...new Set(mine.map((v) => v.cell))], [CELLS[SHAPE_OF[color]]]);
    // The shapes stand at every whole `s`, so `s` has to be the way flown, up to the end of the line.
    assert.equal(Math.min(...mine.map((v) => v.s)), 0);
    assert.ok(Math.abs(Math.max(...mine.map((v) => v.s)) - lengthOf(fullPath(i))) < 1e-3);
  });
  assert.equal(new Set(COLOURS.map((color) => SHAPE_OF[color])).size, 4);
  lines.dispose();
});

test('the shapes lie on the line at each whole step, and a corner is rounded without leaving the path', () => {
  const lines = createLines(4);
  const corner = [...Array.from({ length: 21 }, (_, i) => [i * 0.12, 0]), ...Array.from({ length: 20 }, (_, i) => [2.4, (i + 1) * 0.12])];
  lines.set(0, corner, 'green');
  const all = drawn(lines);
  const at = (s) => (s < 2.4 ? [s, 0] : [2.4, s - 2.4]);
  for (const v of all) {
    const n = Math.min(Math.round(v.s), 4.8);
    assert.ok(Math.hypot(v.step[0] - at(n)[0], v.step[1] - at(n)[1]) < 0.12, `step ${n}`);
    // The dark edge alone is 0.19 to each side: the path stays well under the ribbon.
    assert.ok(Math.hypot(v.x - at(v.s)[0], v.z - at(v.s)[1]) < 0.1, `${v.s}`);
  }
  lines.dispose();
});

test('a line reaches past both its ends, where the shader rounds them off', () => {
  const lines = createLines(4);
  const path = fullPath(0).slice(0, 30);
  lines.set(0, path, 'blue');
  for (const mesh of [strips(lines), soft(lines)]) {
    const ends = used(mesh);
    for (const [past, [x, z]] of [[-1, path[0]], [1, path[29]]]) {
      const row = ends.filter((v) => v.past === past);
      assert.ok(row.length >= 2);
      for (const v of row) assert.ok(Math.hypot(v.x - x, v.z - z) < 1e-5);
    }
  }
  lines.dispose();
});

test('the ends of a straight line have their full width, whichever way it runs', () => {
  const lines = createLines(4);
  for (let turn = 0; turn < 8; turn++) {
    const [dx, dz] = [Math.cos(turn * Math.PI / 4), Math.sin(turn * Math.PI / 4)];
    lines.set(0, Array.from({ length: 12 }, (_, i) => [i * 0.12 * dx, i * 0.12 * dz]), 'blue');
    for (const v of drawn(lines).filter((each) => each.past !== 0)) assert.ok(v.reach > 1, `${turn}: ${v.reach}`);
  }
  lines.dispose();
});

test('in a sharp bend the inside of a strip stops before the middle of the bend', () => {
  const lines = createLines(4);
  const radius = 0.4;
  const round = Array.from({ length: 16 }, (_, i) => [radius * Math.cos(i * 0.3), radius * Math.sin(i * 0.3)]);
  for (const path of [round, round.map(([x, z]) => [x, -z])]) {
    lines.set(0, path, 'red');
    const inside = drawn(lines).filter((v) => v.s > 0.4 && v.s < 1.4 && v.x * v.across[0] + v.z * v.across[1] < 0);
    assert.ok(inside.length > 0);
    for (const v of inside) assert.ok(v.reach <= radius, `${v.reach}`);
  }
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

test('a line takes the colour and the shape its light has on the way', () => {
  const lines = createLines(4);
  const path = fullPath(0).slice(0, 40);
  lines.set(0, path, [{ s: 0, color: 'blue' }, { s: 2, color: 'red' }]);
  const at = (/** @type {number} */ low, /** @type {number} */ high) => {
    const part = drawn(lines).filter((v) => v.s > low && v.s < high);
    return [[...new Set(part.map((v) => v.color))], [...new Set(part.map((v) => v.cell))]];
  };
  assert.deepEqual(at(-1, 1.6), [[LIGHT_COLOURS.blue], [CELLS.drop]]);
  assert.deepEqual(at(2.3, 9), [[LIGHT_COLOURS.red], [CELLS.heart]]);
  lines.dispose();
});

test('a pale line has no shapes and no glow; a line can be taken away', () => {
  const lines = createLines(4);
  const path = fullPath(0).slice(0, 60);
  lines.set(0, path, 'yellow');
  assert.ok(soft(lines).visible && drawn(lines).every((v) => !v.pale && v.cell >= 0));
  lines.set(0, path, 'yellow', { pale: true });
  assert.equal(soft(lines).visible, false);
  assert.ok(drawn(lines).length > 0 && drawn(lines).every((v) => v.pale && v.cell < 0));
  lines.set(0, null, 'yellow');
  assert.equal(strips(lines).visible, false);
  lines.dispose();
});

test('a later line is painted over an earlier one, and a loop over itself', () => {
  const lines = createLines(4);
  // Set in another order than they lie.
  [2, 0, 3, 1].forEach((i) => lines.set(i, fullPath(i), COLOURS[i]));
  // `used` keeps the order of painting.
  const all = drawn(lines);
  const turns = COLOURS.map((_, i) => all.flatMap((v, n) => (v.slot === i ? [n] : [])));
  for (let i = 1; i < 4; i++) assert.ok(turns[i][0] > turns[i - 1].at(-1));
  assert.equal(strips(lines).material.depthWrite, false);
  const when = (light, s) => all.findIndex((v) => v.slot === 0 && v.light === light && v.s >= s);
  // The edge of a part that comes two steps later covers the light of the earlier part...
  assert.ok(when(false, 7) > when(true, 5));
  // ...and the light covers the edge of what is close by, or a tight bend would cut through itself.
  assert.ok(when(true, 5) > when(false, 6));
  lines.dispose();
});

test('battery saver leaves out the glow and nothing else', () => {
  const lines = createLines(4);
  lines.setPreset('saver');
  lines.set(0, fullPath(0), 'green');
  assert.ok(strips(lines).visible);
  assert.equal(soft(lines).visible, false);
  lines.setPreset('high');
  assert.equal(soft(lines).visible, true);
  lines.dispose();
});

test('a line lights up behind its firefly, and is still in calm motion', () => {
  const lines = createLines(4);
  const { uniforms } = strips(lines).material;
  const flown = (i) => uniforms.uLines.value[i].w;
  const track = (from, end) => ({ path: [], len: [], from, end, hues: [] });
  const flight = { tracks: [track(0, 3), track(2, 9), track(Infinity, 4)] };
  COLOURS.forEach((color, i) => lines.set(i, fullPath(i), color));
  lines.update(1, { flight, s: 5 });
  // Up to its end; from the moment it woke; not at all when it sleeps or is not there.
  assert.deepEqual([0, 1, 2, 3].map(flown), [3, 3, -1, -1]);
  assert.notEqual(uniforms.uTime.value, 0);
  lines.update(2, { calm: true });
  assert.deepEqual([0, 1, 2, 3].map(flown), [-1, -1, -1, -1]);
  assert.equal(uniforms.uTime.value, 0);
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
  // Premultiplied, so the colour is added in full and `cover` alone says how much ground goes.
  assert.equal(material.premultipliedAlpha, true);
  glow.setGround(1);
  assert.ok(glow.cover < 0.5);
  glow.setGround(0.5);
  assert.equal(glow.cover, 1);
  glow.dispose();
});

test('a line that cannot be taken ends without the knob, and gets it back as a line that can', () => {
  const lines = createLines(4);
  const path = fullPath(0).slice(0, 30);
  const end = () => strips(lines).material.uniforms.uLines.value[0];
  lines.set(0, path, 'blue', { fixed: true });
  assert.ok(Math.hypot(end().x, end().y) > 1000);
  assert.ok(Math.abs(end().z - lengthOf(path)) < 1e-3);
  lines.set(0, path, 'blue');
  assert.ok(Math.hypot(end().x - path[29][0], end().y - path[29][1]) < 1e-5);
  lines.dispose();
});
