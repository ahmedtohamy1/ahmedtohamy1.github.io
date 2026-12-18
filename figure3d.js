// The real 3D blocky me (same build as the staircase section), photographed once per look direction
// into transparent textures. The hero phone swaps between them, so looking around costs nothing.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { SKIN, SHIRT, RIB, rnd, voxels, solid, se, tube, CELL, makeHead } from './character.js?v=3';

export const FIG = { w: 500, h: 760, top: 96 };

export const makeFigures = () => {
  const SCALE = 1.25;
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  renderer.setSize(FIG.w * SCALE, FIG.h * SCALE, false);
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  const key = new THREE.DirectionalLight(0xffe4cc, 1.7); key.position.set(2, 4, 5);
  const rim = new THREE.DirectionalLight(0x7f9bff, 2.2); rim.position.set(-5, 2, -2);
  scene.add(key, rim);
  const camera = new THREE.PerspectiveCamera(30, FIG.w / FIG.h, 1, 600);
  camera.position.set(0, 27, 112);
  camera.lookAt(0, 27, 0);

  const body = new THREE.Group();
  scene.add(body);
  const knit = (x) => (Math.round(x / CELL) % 2 ? SHIRT : RIB);
  const denim = (x, y, z) => (rnd(x, y, z) > 0.72 ? 0x6285ad : rnd(z, x, y) > 0.5 ? 0x46688f : 0x3b5a80);
  const box = (hw, y0, y1, hd, color) => solid([-hw, y0, -hd], [hw + 0.01, y1 + 0.01, hd + 0.01],
    (x, y, z) => Math.abs(x) <= hw + 0.01 && y >= y0 - 0.01 && y <= y1 + 0.01 && Math.abs(z) <= hd + 0.01, color);
  voxels([
    ...solid([-8, 15, -5], [8, 30, 5], (x, y, z) => se(x, y - 22.5, z, 4.6 + Math.max(0, y - 18) * 0.15, 8.2, 2.9, 3.2), knit),
    ...solid([-4, 29, -4], [4, 33, 4], (x, y, z) => y <= 33 && x * x + z * z <= 11, knit),
    ...box(4.65, 13.6, 18, 2.48, denim),
  ], body);
  const { head, cheeks, lips } = makeHead();
  lips.scale.y *= 0.25;
  head.position.y = 30.5;
  cheeks.forEach((ch) => ch.scale.setScalar(0.5));
  body.add(head);
  const limb = (parent, x, y, parts) => { const g = new THREE.Group(); g.position.set(x, y, 0); voxels(parts, g); parent.add(g); return g; };
  [-1, 1].forEach((side) => limb(body, side * 6.2, 28, [
    ...tube([0, 0, 0], [side * 2.2, -7, 0], 2.1, RIB), ...tube([side * 2.2, -7, 0], [side * 2.6, -13, 1], 1.7, SHIRT), ...tube([side * 2.6, -14, 1], [side * 2.7, -15.6, 1.2], 1.4, SKIN),
  ]));
  [-1, 1].forEach((side) => {
    const hip = limb(body, side * 2.86, 15, box(1.86, -7.44, 0, 2.48, denim));
    limb(hip, 0, -7, [
      ...box(1.86, -6.82, 0, 2.48, denim),
      ...solid([-3, -9, -3], [3, -5, 6], (x, y, z) => se(x, y + 6.9, z - 1.3, 2.6, 1.9, 4, 2.6), (x, y) => (y < -7.8 ? 0xf3f3f6 : 0x16171b)),
    ]);
  });

  const out = {};
  for (const lx of [-1, 0, 1]) for (const ly of [-1, 0, 1]) {
    head.rotation.set(ly * 0.28, lx * 0.55, 0);
    body.rotation.y = lx * 0.18;
    renderer.render(scene, camera);
    const c = document.createElement('canvas');
    c.width = FIG.w * SCALE; c.height = FIG.h * SCALE;
    c.getContext('2d').drawImage(renderer.domElement, 0, 0);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    out[lx + ',' + ly] = t;
  }
  scene.traverse((o) => { if (o.isInstancedMesh) o.dispose(); });
  pmrem.dispose();
  renderer.dispose();
  renderer.forceContextLoss();
  return out;
};
