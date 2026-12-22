// The trail a finger draws: a dark rim, the light's own colour (it can change on the way), and a
// white dot for every step of flying. The rim keeps it readable on snow as well as in a cave.
import * as THREE from 'three';
import { at, lengths, dist } from './path.js';
import { colourAt } from './rules.js';

export class Line {
  constructor() {
    this.group = new THREE.Group();
    const mk = (o) => { const m = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: o, depthWrite: false, side: THREE.DoubleSide })); m.frustumCulled = false; this.group.add(m); return m; };
    this.under = mk(0.8); this.over = mk(1);
    this.dots = new THREE.InstancedMesh(new THREE.CircleGeometry(1, 14).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.95, depthWrite: false }), 60);
    this.dots.frustumCulled = false; this.group.add(this.dots);
    this.under.renderOrder = 1; this.over.renderOrder = 2; this.dots.renderOrder = 3; this.group.visible = false;
  }
  strip(mesh, path, wide, y, color) {
    const n = path.length; const p = new Float32Array(n * 6); const c = new Float32Array(n * 6); const idx = [];
    path.forEach((q, i) => {
      const a = path[Math.max(0, i - 1)]; const b = path[Math.min(n - 1, i + 1)]; const d = dist(a, b) || 1;
      const nx = -(b[1] - a[1]) / d * wide / 2; const nz = (b[0] - a[0]) / d * wide / 2; const k = color(i);
      p.set([q[0] + nx, y, q[1] + nz, q[0] - nx, y, q[1] - nz], i * 6); c.set([k.r, k.g, k.b, k.r, k.g, k.b], i * 6);
      if (i) idx.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2);
    });
    mesh.geometry.dispose(); mesh.geometry = new THREE.BufferGeometry(); mesh.geometry.setAttribute('position', new THREE.BufferAttribute(p, 3)); mesh.geometry.setAttribute('color', new THREE.BufferAttribute(c, 3)); mesh.geometry.setIndex(idx);
  }
  set(path, hues, table) {
    this.group.visible = !!path && path.length > 1; if (!this.group.visible) return;
    const len = lengths(path); const rim = new THREE.Color('#173f45'); const tint = Object.fromEntries(Object.entries(table).map(([k, v]) => [k, new THREE.Color(v)]));
    this.strip(this.under, path, 0.38, 0.02, () => rim); this.strip(this.over, path, 0.24, 0.024, (i) => tint[colourAt(hues, len[i])]);
    const m = new THREE.Matrix4(); let n = 0;
    for (let s = 1; s < len.at(-1) && n < 60; s += 1) { const { p } = at(path, len, s); m.makeScale(0.07, 1, 0.07).setPosition(p[0], 0.028, p[1]); this.dots.setMatrixAt(n++, m); }
    this.dots.count = n; this.dots.instanceMatrix.needsUpdate = true;
  }
}
