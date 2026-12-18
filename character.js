// The block-built Tohamy: shared voxel helpers and his head.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const CELL = 0.62;
const cube = new RoundedBoxGeometry(1, 1, 1, 1, 0.22);
const rnd = (a, b, c) => Math.abs(Math.sin(a * 12.9898 + b * 78.233 + c * 37.719) * 43758.5453) % 1;
const SKIN = 0xbf845c, HAIR = 0x24150c, BEARD = 0x3a2417, SHIRT = 0xf3f3f6, RIB = 0xdcdde4;

const voxels = (list, parent, roughness = 0.55, metalness = 0.05) => {
  const mesh = new THREE.InstancedMesh(cube, new THREE.MeshStandardMaterial({ roughness, metalness }), list.length);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3(), c = new THREE.Color();
  list.forEach(([x, y, z, size, color], i) => {
    mesh.setMatrixAt(i, m.compose(p.set(x, y, z), q, s.setScalar(size)));
    mesh.setColorAt(i, c.set(color));
  });
  parent.add(mesh);
  return mesh;
};
// fill a region and keep only its skin
const solid = (min, max, inside, color, cell = CELL, size = () => cell * 0.98) => {
  const out = [];
  for (let x = min[0]; x <= max[0]; x += cell) for (let y = min[1]; y <= max[1]; y += cell) for (let z = min[2]; z <= max[2]; z += cell) {
    if (!inside(x, y, z)) continue;
    if ([[cell, 0, 0], [-cell, 0, 0], [0, cell, 0], [0, -cell, 0], [0, 0, cell], [0, 0, -cell]].every(([a, b, d]) => inside(x + a, y + b, z + d))) continue;
    out.push([x, y, z, size(x, y, z), typeof color === 'function' ? color(x, y, z) : color]);
  }
  return out;
};
const se = (x, y, z, rx, ry, rz, n = 2.5) => Math.abs(x / rx) ** n + Math.abs(y / ry) ** n + Math.abs(z / rz) ** n <= 1;
const tube = (a, b, r, color) => {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), line = new THREE.Line3(A, B), p = new THREE.Vector3(), near = new THREE.Vector3();
  return solid([Math.min(a[0], b[0]) - r, Math.min(a[1], b[1]) - r, Math.min(a[2], b[2]) - r], [Math.max(a[0], b[0]) + r, Math.max(a[1], b[1]) + r, Math.max(a[2], b[2]) + r],
    (x, y, z) => line.closestPointToPoint(p.set(x, y, z), true, near).distanceTo(p) <= r, color);
};


export const makeHead = () => {
const head = new THREE.Group();
// head: face, beard along the jaw, short hair on the sides
const HY = 11;
const face = (x, y, z) => {
  const front = z > 0.2, lips = Math.abs(x) < 1.7 && y > 6.4 && y < 8.5 && front;
  if (!lips && y < 7.6 + Math.max(0, Math.abs(x) - 3.4) * 1.5 && z > -1) return rnd(x, y, z) > 0.8 ? 0x4a2f1e : BEARD;
  if (front && y >= 8.5 && y < 9.2 && Math.abs(x) < 2.8) return BEARD;
  return SKIN;
};
voxels(solid([-7, 3.5, -7], [7, 19, 7], (x, y, z) => se(x, y - HY, z, 6, 7.2, 5.9), face), head);
// curls
voxels(solid([-8, 8, -8], [8, 22, 7], (x, y, z) => se(x, y - HY - 0.5, z + 0.3, 6.9, 8.4, 6.6) && (y > 15.4 - Math.max(0, -z) * 1.1 || (z < -2 && y > 9) || (Math.abs(x) > 5 && y > 13 && z < 2.5)),
  (x, y, z) => (rnd(y, z, x) > 0.82 ? 0x43291a : HAIR), 0.7, (x, y, z) => 0.55 + rnd(x, y, z) * 0.65), head, 0.8);
// nose, ears
voxels([
  ...solid([-1.6, 9, 5], [1.6, 12, 8], (x, y, z) => se(x, y - 10.2, z - 5.8, 1.1, 1.5, 1.5, 2), SKIN, 0.5),
  ...[-1, 1].flatMap((side) => solid([side * 6.3 - 1, 9, -1.8], [side * 6.3 + 1, 13, 1], (x, y, z) => se(x - side * 6.1, y - 11, z + 0.4, 0.8, 1.7, 1.2, 2), SKIN, 0.5)),
], head);
// the headset: black glass in a white frame, straps back to the ears
const visor = [], frame = [];
for (let a = -1.25; a <= 1.25; a += 0.075) for (let y = 11.1; y <= 14.2; y += 0.5) {
  const x = Math.sin(a) * 6.5, z = Math.cos(a) * 6.5 + 0.2, edge = y < 11.4 || y > 13.9 || Math.abs(a) > 1.12;
  if (!edge && Math.abs(a) < 0.12 && y < 11.9) continue;
  (edge ? frame : visor).push([x, y, z, 0.56, edge ? 0xe9ecf3 : 0x07080b]);
}
for (const side of [-1, 1]) for (let z = -1; z <= 2.8; z += 0.45) frame.push([side * 6.45, 12.2, z, 0.62, 0xe9ecf3]);
voxels(visor, head, 0.06, 0.9).name = 'headset';
voxels(frame, head, 0.25, 0.6).name = 'headset';

// cheeks and lips move with every breath
const cheeks = [-1, 1].map((side) => {
  const g = new THREE.Group();
  g.position.set(side * 3.1, 8.8, 4.2);
  voxels(solid([-2, -2, -2], [2, 2, 2], (x, y, z) => se(x, y, z, 1.7, 1.6, 1.7, 2), (x, y) => (y < -0.5 ? BEARD : 0xc77f5e), 0.55), g);
  head.add(g);
  return g;
});
const lips = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.42, 12, 24), new THREE.MeshStandardMaterial({ color: 0xb35f55, roughness: 0.4 }));
lips.position.set(0, 7.35, 6.15);
head.add(lips);
const MOUTH = new THREE.Vector3(0, 7.35, 6.8);

return { head, cheeks, lips, HY, MOUTH };
};

export { CELL, cube, rnd, SKIN, HAIR, BEARD, SHIRT, RIB, voxels, solid, se, tube };
