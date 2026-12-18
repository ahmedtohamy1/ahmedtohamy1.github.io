// Selected work as a cosy office diorama: a copy of me at every desk, meetings, coffee runs. Click a copy to see its project.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const section = document.querySelector('.shift');
const canvas = document.getElementById('shift');
const items = [...section.querySelectorAll('.more li')];
const count = section.querySelector('.count');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const N = items.length;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const rand = (a, b) => a + Math.random() * (b - a);
const pick = (a) => a[Math.floor(Math.random() * a.length)];

const ACT = ['coding', 'refactoring', 'debugging', 'writing tests', 'reviewing a PR', 'shipping', 'pairing', 'in the flow', 'sketching UI', 'on a build'];
const FLOOR = '#e9a95f';

const start = () => {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (e) { return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false; // the furniture never moves: shadows are drawn once
  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xfff0e0, 0x8a6a50, 1.25));
  const sun = new THREE.DirectionalLight(0xffd9a8, 2.6);
  sun.position.set(-260, 340, 240);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -360, right: 360, top: 240, bottom: -240, near: 50, far: 900 });
  sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.6; sun.shadow.radius = 5;
  scene.add(sun);
  const camera = new THREE.PerspectiveCamera(14, 1, 300, 6000);

  // ---------- static world, merged by kind into a handful of draw calls ----------
  const solid = [], glassParts = [];
  const paint = (g, color) => {
    const c = new THREE.Color(color), n = g.attributes.position.count, a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
    g.setAttribute('color', new THREE.BufferAttribute(a, 3));
    return g;
  };
  const put = (list, g, color, x, y, z, ry = 0) => {
    g = g.index ? g.toNonIndexed() : g;
    g.deleteAttribute('uv');
    if (ry) g.rotateY(ry);
    g.translate(x, y, z);
    list.push(paint(g, color));
  };
  const B = (w, h, d, c, x, y0, z, ry = 0, list = solid) => put(list, new THREE.BoxGeometry(w, h, d), c, x, y0 + h / 2, z, ry);
  const Cy = (rt, rb, h, c, x, y0, z, seg = 14) => put(solid, new THREE.CylinderGeometry(rt, rb, h, seg), c, x, y0 + h / 2, z);
  const Sp = (r, c, x, y, z, sy = 1) => { const g = new THREE.IcosahedronGeometry(r, 2); g.scale(1, sy, 1); put(solid, g, c, x, y, z); };
  const mix = (a, b, t) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString();

  // ground and floor
  B(720, 6, 440, '#35563f', 0, -8, 0); // lawn
  B(640, 3, 350, '#c9ab86', 0, -2.4, 0); // slab
  const planks = (() => {
    const c = document.createElement('canvas'); c.width = 256; c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = FLOOR; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#ffffff10' : '#00000010'; g.fillRect(0, i * 32, 256, 32); g.fillStyle = '#0000001c'; g.fillRect(0, i * 32, 256, 2); g.fillRect(((i * 97) % 256), i * 32, 2, 32); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(6, 3.2); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    return t;
  })();
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(620, 330), new THREE.MeshStandardMaterial({ map: planks, roughness: 0.85 }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = 1; floor.receiveShadow = true; scene.add(floor);

  // cut-away walls
  const WALL = '#f3c9a3', TRIM = '#fff1de';
  B(630, 74, 7, WALL, 0, 1, -168); B(634, 3, 9, TRIM, 0, 75, -168);
  B(7, 74, 340, WALL, -313, 1, 0); B(9, 3, 344, TRIM, -313, 75, 0);
  B(630, 7, 5, '#dcb88c', 0, 1, 168); B(5, 7, 340, '#dcb88c', 313, 1, 0);
  const win = (x, z, side) => {
    if (side === 'n') { B(34, 36, 2, '#fff4e4', x, 28, -164); B(28, 30, 2.4, '#bfe0f5', x, 31, -163.4); B(2, 30, 3, '#fff4e4', x, 31, -163.2); B(30, 2, 3, '#fff4e4', x, 45, -163.2); B(40, 3, 6, '#fff4e4', x, 26, -162); }
    else { B(2, 36, 34, '#fff4e4', -309, 28, z); B(2.4, 30, 28, '#bfe0f5', -309.6, 31, z); B(3, 30, 2, '#fff4e4', -309.2, 31, z); B(3, 2, 30, '#fff4e4', -309.2, 45, z); B(6, 3, 40, '#fff4e4', -308, 26, z); }
  };
  [-285, -120, 10, 130, 250].forEach((x) => win(x, 0, 'n'));
  [-110, 10, 110].forEach((z) => win(0, z, 'w'));

  // rug + furniture helpers
  const rug = (x, z, r, c) => { const g = new THREE.CylinderGeometry(r, r, 0.5, 36); put(solid, g, c, x, 1.4, z); };
  const plant = (x, z, h = 1, c = '#3f9a52') => { Cy(5, 4, 8, '#b5654b', x, 1, z, 10); Sp(8 * h, c, x, 16 * h, z, 1.1); Sp(5 * h, mix(c, '#b7ff3c', 0.3), x + 3, 20 * h, z - 2); };
  const tallPlant = (x, z) => { Cy(6, 5, 10, '#d6c3a4', x, 1, z, 10); Sp(7, '#2f8f4a', x, 24, z, 2); Sp(5, '#46b05f', x + 3, 32, z + 1, 1.6); Sp(4, '#2f8f4a', x - 3, 38, z - 1, 1.4); };
  const shelf = (x, z, ry = 0, w = 36) => {
    const c = Math.cos(ry), s = Math.sin(ry), at = (u, y, v) => [x + u * c + v * s, y, z - u * s + v * c];
    const pos = (u, y0, v, bw, bh, bd, col) => { const [px, , pz] = at(u, 0, v); B(bw, bh, bd, col, px, y0, pz, ry); };
    pos(0, 1, -4, w, 58, 2, '#8a5530'); pos(-w / 2 + 1, 1, 0, 2, 58, 10, '#a86a3c'); pos(w / 2 - 1, 1, 0, 2, 58, 10, '#a86a3c'); pos(0, 57, 0, w, 2, 10, '#a86a3c');
    for (let r = 0; r < 4; r++) {
      pos(0, 2 + r * 14, 0, w - 4, 1.6, 9, '#7a4a2a');
      let u = -w / 2 + 3.5;
      while (u < w / 2 - 6) { const bw = rand(1.6, 3), bh = rand(7, 11); pos(u + bw / 2, 3.8 + r * 14, 0.5, bw, bh, 6, pick(['#e24b4a', '#2f7de1', '#f2c14e', '#2f9e5a', '#c77dff', '#fff1de', '#ff8a4a'])); u += bw + 0.3; }
    }
  };
  const chair = (x, z, ry, color = '#d95f5f') => {
    const c = Math.cos(ry), s = Math.sin(ry);
    B(13, 2.4, 13, color, x, 8, z, ry);
    B(13, 14, 2.4, color, x - 6.2 * s, 10, z - 6.2 * c, ry);
    Cy(1.2, 1.2, 7, '#2a2c33', x, 1, z, 6); B(15, 1.4, 2.6, '#2a2c33', x, 1, z, ry); B(2.6, 1.4, 15, '#2a2c33', x, 1, z, ry);
  };

  // ---------- desks: one per project ----------
  const RF = ['#f1c9bf', '#3f4f78', '#cfe3d6', '#ecd88f'], RW = ['#f6a5b8', '#5a72b4', '#9ad1b5', '#f2c14e'];
  const per = 5, gx = 56, gz = 65, x0 = -222, z0 = -92;
  const YAW = 0.17;
  const colors = items.map((li) => new THREE.Color(li.dataset.color));
  const desks = items.map((li, i) => {
    const x = x0 + (i % per) * gx, z = z0 + Math.floor(i / per) * gz;
    const col = li.dataset.color;
    rug(x + 2, z - 6, 25, mix(col, RF[Math.floor(i / per)], 0.4));
    B(44, 2.2, 22, '#f4e6cc', x, 14.2, z);
    B(2, 13.6, 20, '#d6bc94', x - 19, 1, z); B(10, 11, 20, '#d6bc94', x + 15, 3, z);
    B(8, 0.6, 1, '#bda078', x + 15, 9, z + 10.2);
    B(14, 0.8, 5, '#43454e', x - 5, 16.4, z + 3); // keyboard
    B(10, 0.8, 7, '#2e3038', x - 5, 16.4, z - 5.5, 0.1); // laptop base
    B(3, 4, 3, col, x - 17, 16.4, z + 5); // mug
    B(7, 1.4, 5, '#ffffff', x + 4, 16.4, z + 6, 0.2); B(7, 1.4, 5, mix(col, '#ffffff', 0.4), x + 4, 17.8, z + 6, 0.2); // notebooks
    chair(x - 2, z - 18, 0, mix(col, '#7a2f2f', 0.35));
    // stand for the display that faces the room
    Cy(1.2, 2.4, 4, '#2a2c33', x + 14, 16.4, z - 3, 8);
    return { i, x, z, li, col };
  });
  // little desk lights
  desks.forEach(({ x, z }, i) => { if (i % 2) { Cy(0.6, 0.6, 9, '#3a3c44', x + 19, 16.4, z + 7, 6); Sp(2.6, '#ffe39a', x + 19, 27, z + 6, 0.7); } });

  // ---------- kitchen on the west wall ----------
  B(15, 26, 116, '#c98340', -304, 1, 85); B(17, 2.4, 118, '#f1e3c8', -304, 27, 85);
  B(2, 20, 114, '#a8692c', -296, 3, 85);
  B(8, 11, 10, '#cf3f3f', -305, 29.4, 60); B(6, 4, 8, '#2a2c33', -300, 29.4, 60); // espresso machine
  Cy(3, 3, 5, '#fff1de', -304, 29.4, 80, 8); Cy(3, 3, 6, '#e6b800', -304, 29.4, 92, 8);
  B(2, 18, 60, '#8fd1b5', -311, 40, 85); // tiles
  B(1.5, 3, 30, '#f1e3c8', -310.5, 62, 70); B(1.5, 3, 30, '#f1e3c8', -310.5, 54, 105);
  Cy(5, 5, 14, '#ffffff', -296, 1, 140, 12); Cy(4.4, 4.4, 8, '#9fd8ff', -296, 15, 140, 12); // water bottle kit
  shelf(-60, -161.5, 0, 38); shelf(-10, -161.5, 0, 38);

  // ---------- meeting room (north-east) ----------
  rug(193, -90, 58, '#7c6bd1');
  const glass = (w, d, x, z) => B(w, 26, d, '#9fd3f0', x, 1, z, 0, glassParts);
  glass(1.2, 62, 96, -127); glass(1.2, 40, 96, -42); // west wall, door gap between
  glass(78, 1.2, 135, -22); glass(78, 1.2, 252, -22); // south wall with a door gap
  B(1.4, 26, 1.4, '#fff1de', 96, 1, -96); B(1.4, 26, 1.4, '#fff1de', 96, 1, -62); B(1.4, 26, 1.4, '#fff1de', 174, 1, -22); B(1.4, 26, 1.4, '#fff1de', 213, 1, -22);
  B(34, 2.4, 84, '#e8d0a8', 193, 15, -90); B(5, 14, 70, '#9a7a56', 193, 1, -90);
  [-120, -100, -80, -60].forEach((z) => { chair(168, z, Math.PI / 2, '#5e57b5'); chair(218, z, -Math.PI / 2, '#5e57b5'); });
  chair(193, -140, 0, '#5e57b5');
  for (let k = 0; k < 4; k++) { B(5, 1, 7, '#ffffff', 189 + (k % 2) * 8, 17.4, -118 + k * 18, 0.3); }
  Cy(2.5, 2.5, 4, '#e6b800', 195, 17.4, -90, 8);
  // east wall in the meeting room: low wall
  plant(104, -152); plant(300, -152, 1.1); tallPlant(300, -28);

  // ---------- lounge (south-east) ----------
  rug(205, 86, 70, '#59a5a0');
  B(76, 10, 20, '#f2b441', 205, 2, 40); B(76, 20, 6, '#f2b441', 205, 2, 30); B(8, 14, 20, '#e29f2a', 163, 2, 40); B(8, 14, 20, '#e29f2a', 247, 2, 40);
  B(34, 1.6, 24, '#fff1de', 205, 9, 82); Cy(1.6, 1.6, 8, '#a8692c', 205, 1, 82, 6); Cy(12, 12, 1.4, '#e8d0a8', 205, 9, 82, 20);
  B(7, 4, 5, '#2f7de1', 200, 11, 80, 0.4); B(6, 1.4, 8, '#e24b4a', 211, 11, 84, -0.3);
  B(18, 7, 18, '#9a8cd9', 150, 2, 100, 0.5); B(18, 16, 5, '#8478c7', 143, 2, 105, 0.5); // armchair
  B(20, 9, 20, '#f08a5d', 285, 1, 100); Sp(11, '#f08a5d', 285, 9, 100, 0.6); // beanbag
  Cy(0.9, 0.9, 34, '#3a3c44', 118, 1, 130, 6); Sp(7, '#ffe39a', 118, 38, 130, 0.8); // floor lamp
  Cy(0.9, 0.9, 34, '#3a3c44', 296, 1, 40, 6); Sp(7, '#ffe39a', 296, 38, 40, 0.8);
  plant(110, 152); plant(300, 152, 1.2); tallPlant(300, 128); tallPlant(112, 20);
  // water cooler
  B(12, 22, 12, '#f4f4f6', 120, 1, 8); Cy(5, 5, 12, '#9fd8ff', 120, 23, 8, 12); B(5, 1.5, 3, '#2f7de1', 120, 14, 14.5);
  // printer
  B(28, 14, 16, '#f4f4f6', -30, 1, 158); B(24, 4, 12, '#dcdde2', -30, 15, 158); B(16, 1, 9, '#ffffff', -30, 19, 158, 0.2);
  // standup board
  B(60, 24, 2, '#f8f8fa', -222, 26, -164.5); B(62, 2, 2.6, '#8a6a4a', -222, 25, -164); B(62, 2, 2.6, '#8a6a4a', -222, 50, -164);
  const notes = ['#ff7fa8', '#f2c14e', '#6aa7ff', '#b7ff3c', '#c77dff'];
  for (let a = 0; a < 3; a++) for (let b = 0; b < 4; b++) B(7, 7, 0.8, notes[(a * 5 + b * 3) % 5], -240 + b * 14, 29 + a * 8, -163.4);
  plant(-300, -150); tallPlant(70, -150); tallPlant(40, 145); plant(-300, 152);


  // ---------- more details ----------
  const frameArt = (x, c1, c2, w = 15, h = 20) => { B(w + 3, h + 3, 1, '#fff1de', x, 28, -164.2); B(w, h, 1, c1, x, 29.5, -163.6); B(w * 0.5, h * 0.4, 1.2, c2, x, 33, -163.2); B(w * 0.7, 2, 1.2, c2, x, 31, -163.2); };
  frameArt(-185, '#2f7de1', '#fff1de'); frameArt(55, '#e24b4a', '#f2c14e'); frameArt(292, '#2f9e5a', '#fff1de'); frameArt(100, '#7c6bd1', '#ffe39a', 12, 16);
  B(12, 12, 1.5, '#3a3c44', 75, 50, -163.8); B(10, 10, 1.2, '#fff8ec', 75, 51, -163.1);
  B(30, 2, 8, '#a86a3c', -165, 36, -160); [-172, -165, -158].forEach((x, k) => { Cy(2, 1.2, 5 + k, '#f2c14e', x, 38, -160, 8); });
  B(14, 46, 13, '#2a2c33', 45, 1, -158); for (let k = 0; k < 6; k++) B(11, 1.6, 0.8, '#40424c', 45, 6 + k * 7, -151.4);
  // kanban on the west wall
  B(2, 28, 54, '#f8f8fa', -311, 26, -45); B(2.6, 2, 56, '#8a6a4a', -310.6, 25, -45); B(2.6, 2, 56, '#8a6a4a', -310.6, 53, -45);
  for (let c = 0; c < 3; c++) { B(1, 24, 0.6, '#c9c9d0', -309.8, 27, -63 + c * 18); for (let r = 0; r < 3; r++) if ((c + r) % 4 !== 3) B(0.9, 5, 6, ['#ff7fa8', '#f2c14e', '#6aa7ff', '#b7ff3c'][(c * 3 + r) % 4], -309.6, 46 - r * 7.5, -59 + c * 18); }
  // fairy lights along the back wall
  for (let x = -300; x <= 300; x += 10) Sp(1.1, '#ffe39a', x, 66 - Math.abs(Math.sin(x * 0.07)) * 3, -163, 1);
  // fridge, microwave
  B(17, 52, 19, '#e8edf0', -302, 1, 154); B(1, 18, 1.6, '#8a8f98', -293.4, 24, 148); B(1, 10, 1.6, '#8a8f98', -293.4, 40, 148);
  B(8, 6, 10, '#2a2c33', -304, 29.4, 110); B(0.6, 4, 7, '#79c7ff', -299.6, 30.4, 110);
  // meeting table snacks
  B(9, 1.4, 9, '#d9a066', 189, 17.4, -102, 0.2); B(9, 1.4, 9, '#c78a52', 189, 18.8, -102, 0.5); [-70, -62].forEach((z, k) => Cy(1.4, 1.4, 3.6, k ? '#e24b4a' : '#2f7de1', 198, 17.4, z, 8));
  // lounge: side table, magazines, poufs
  Cy(5, 5, 14, '#e8d0a8', 140, 1, 128, 14); Cy(1.2, 1.2, 8, '#3a3c44', 140, 15, 128, 6); Sp(4.4, '#ffe39a', 140, 25, 128, 0.7);
  Cy(7, 7, 6, '#c77dff', 245, 1, 70, 12); Cy(6, 6, 5, '#ff7fa8', 170, 1, 70, 12);
  // ping-pong table in the lounge
  B(44, 1.8, 24, '#1f6fb5', 236, 13, 150); B(1, 5, 25, '#f4f4f6', 236, 14.8, 150); B(1.6, 12, 1.6, '#2a2c33', 216, 1, 140); B(1.6, 12, 1.6, '#2a2c33', 256, 1, 140); B(1.6, 12, 1.6, '#2a2c33', 216, 1, 160); B(1.6, 12, 1.6, '#2a2c33', 256, 1, 160);
  B(0.8, 0.2, 24, '#f4f4f6', 236, 14.8, 150);

  // ---------- rooms with their own decor ----------
  const patch = (x0, x1, z0, z1, c, h = 0.25) => B(x1 - x0, h, z1 - z0, c, (x0 + x1) / 2, 1, (z0 + z1) / 2);
  const wallN = (x0, x1, c) => B(x1 - x0, 74, 0.5, c, (x0 + x1) / 2, 1, -164.3);
  patch(96, 312, -166, -20, '#4b4670'); wallN(96, 312, '#b9a6e8'); // meeting: plum carpet, lavender wall
  patch(96, 312, -14, 166, '#ead9b6'); // lounge: cream carpet
  patch(-268, -180, -166, -116, '#7fb89c', 0.32); wallN(-300, -180, '#9fd3c0'); // standup: sage carpet and wall
  B(0.5, 74, 152, '#a8dcc4', -309.3, 1, 90); // kitchen wall
  for (let a = 0; a < 5; a++) for (let b = 0; b < 15; b++) B(10, 0.25, 10, (a + b) % 2 ? '#f4f4f6' : '#2a2c33', -307 + a * 10, 1, 17 + b * 10); // kitchen checker floor
  // meeting room extras: pendant lamps and wall panels
  [-120, -90, -60].forEach((z) => { Cy(0.4, 0.4, 20, '#2a2c33', 193, 50, z, 4); Cy(7, 3, 5, '#f2c14e', 193, 45, z, 14); });
  // lounge extras: bookcase corner, art
  // standup extras: sticky wall, bean pouf
  Cy(7, 7, 6, '#ffa31a', -200, 1, -130, 12);

  // ---------- walled offices: four themed rooms with half-walls and a hallway on the east ----------
  const ZS = [-165, -59.5, 5.5, 70.5, 165];
  patch(-310, 60, ZS[0], ZS[1], RF[0], 0.2); patch(-310, 60, ZS[1], ZS[2], RF[1], 0.2); patch(-260, 60, ZS[2], ZS[3], RF[2], 0.2); patch(-260, 60, ZS[3], ZS[4], RF[3], 0.2);
  const half = (z, c) => { B(332, 22, 3, c, -144, 1, z); B(334, 2, 4.4, TRIM, -144, 23, z); B(3, 28, 3.4, TRIM, 22, 1, z); B(3, 28, 3.4, TRIM, 62, 1, z); };
  half(ZS[1], RW[1]); half(ZS[2], RW[2]); half(ZS[3], RW[3]);
  const westOverlay = (z0, z1, c) => B(0.5, 74, z1 - z0, c, -309.3, 1, (z0 + z1) / 2);
  westOverlay(ZS[0], ZS[1], RW[0]); westOverlay(ZS[1], ZS[2], RW[1]);
  wallN(-180, 92, RW[0]);
  B(3, 22, 114, '#8fd1b5', -260, 1, 71); B(4.4, 2, 116, TRIM, -260, 23, 71); // kitchen nook wall (door at the bottom aisle)
  // room 0, the design studio: easel, moodboard, swatches
  B(1.4, 26, 1.4, '#a8692c', -282, 1, -124); B(1.4, 26, 1.4, '#a8692c', -270, 1, -124); B(1.4, 24, 1.4, '#a8692c', -276, 1, -118); B(18, 14, 1.6, '#fffaf0', -276, 14, -123); B(14, 9, 1.8, '#ff7fa8', -276, 17, -122.8); B(6, 4, 1.9, '#f2c14e', -273, 15, -122.7);
  B(1, 22, 34, '#fff1de', -310.6, 26, -100); [['#ff7fa8', 0, 0], ['#6aa7ff', 1, 0], ['#f2c14e', 0, 1], ['#b7ff3c', 1, 1], ['#c77dff', 0, 2], ['#2ee6a6', 1, 2]].forEach(([c, a, b]) => B(0.8, 8, 9, c, -309.8, 31 - a * 10, -110 + b * 10));
  tallPlant(-290, -75);
  // room 1, the dev cave: arcade cabinet, rack, neon
  B(14, 36, 13, '#2a2c33', -300, 1, -40); B(11, 8, 1, '#2ee6a6', -300, 24, -33.4); B(11, 3, 5, '#cf3f3f', -300, 16, -35);
  B(14, 46, 13, '#2a2c33', -300, 1, -10); for (let k = 0; k < 6; k++) B(11, 1.6, 0.8, '#40424c', -293.4, 6 + k * 7, -10);
  B(330, 1.2, 1.6, '#6aa7ff', -145, 20, ZS[1] + 2.4);
  // room 2, the product loft: plant wall and cushions
  [-215, -150, -85, -20].forEach((x) => tallPlant(x, 12)); B(34, 1, 22, '#f8f8fa', -120, 1.4, 25); 
  Cy(7, 7, 5, '#9ad1b5', 18, 1, 40, 12); Cy(6, 6, 4, '#f2c14e', 30, 1, 52, 12);
  // room 3, the QA lab: device wall and caution stripe
  B(70, 3, 7, '#3a3c44', -120, 20, ZS[3] + 6); for (let k = 0; k < 12; k++) B(4.6, 8, 0.8, ['#2ee6a6', '#6aa7ff', '#ff7fa8', '#f2c14e'][k % 4], -150 + k * 6, 23, ZS[3] + 8);
  for (let k = 0; k < 32; k++) B(5, 0.1, 1.6, k % 2 ? '#2a2c33' : '#f2c14e', -250 + k * 8, 1.2, 125);

  const solidMesh = new THREE.Mesh(mergeGeometries(solid), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.78, metalness: 0.02 }));
  solidMesh.castShadow = true; solidMesh.receiveShadow = true; scene.add(solidMesh);
  scene.add(new THREE.Mesh(mergeGeometries(glassParts), new THREE.MeshStandardMaterial({ vertexColors: true, transparent: true, opacity: 0.2, roughness: 0.1, depthWrite: false })));

  // ---------- canvases for screens ----------
  const tex = (draw, w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  desks.forEach((d) => {
    const name = d.li.querySelector('h4').textContent;
    const t = tex((g, w, h) => { g.fillStyle = '#141519'; g.fillRect(0, 0, w, h); g.fillStyle = d.col; g.globalAlpha = 0.3; g.fillRect(0, 0, w, h); g.globalAlpha = 1; g.fillStyle = '#fff'; g.font = '600 30px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(name, w / 2, h / 2); }, 320, 200);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(19, 12.5, 1.2), new THREE.MeshStandardMaterial({ color: 0x23252c, roughness: 0.4 }));
    frame.position.set(d.x + 14, 24, d.z - 3); frame.rotation.y = YAW; frame.castShadow = true;
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(17.6, 11), new THREE.MeshBasicMaterial({ map: t, toneMapped: false }));
    scr.position.set(0, 0, 0.65); frame.add(scr);
    scene.add(frame);
    d.screen = scr;
    const img = d.li.querySelector('img.shot');
    if (img) {
      const im = new Image();
      im.onload = () => {
        const cv = t.image, g = cv.getContext('2d'), w = cv.width, h = cv.height;
        g.fillStyle = '#0c0c0f'; g.fillRect(0, 0, w, h);
        const s = Math.max(w / im.width, h / im.height) * 0.0 + Math.min(w / im.width, h / im.height);
        g.drawImage(im, (w - im.width * s) / 2, (h - im.height * s) / 2, im.width * s, im.height * s);
        g.strokeStyle = d.col; g.lineWidth = 8; g.strokeRect(4, 4, w - 8, h - 8);
        t.needsUpdate = true;
      };
      im.src = img.src;
    }
  });
  // meeting-room TV on the north wall, live bars
  const bars = document.createElement('canvas'); bars.width = 512; bars.height = 256;
  const barsTex = new THREE.CanvasTexture(bars); barsTex.colorSpace = THREE.SRGBColorSpace;
  let barsAt = 0;
  const drawBars = (t) => {
    const g = bars.getContext('2d'); g.fillStyle = '#12151c'; g.fillRect(0, 0, 512, 256);
    g.fillStyle = '#fff'; g.font = '600 26px system-ui'; g.fillText('Roadmap · ' + N + ' apps shipped', 24, 42);
    const cs = ['#ff7fa8', '#b7ff3c', '#6aa7ff', '#ffa31a', '#c77dff', '#2ee6a6'];
    for (let k = 0; k < 8; k++) { const h = 40 + (Math.sin(t * 0.8 + k * 1.3) * 0.5 + 0.5) * 120; g.fillStyle = cs[k % 6]; g.fillRect(34 + k * 58, 236 - h, 40, h); }
    barsTex.needsUpdate = true;
  };
  drawBars(0);
  const tv = new THREE.Mesh(new THREE.PlaneGeometry(56, 28), new THREE.MeshBasicMaterial({ map: barsTex, toneMapped: false }));
  tv.position.set(193, 40, -163.7); scene.add(tv);
  const tvFrame = new THREE.Mesh(new THREE.BoxGeometry(60, 32, 1.6), new THREE.MeshStandardMaterial({ color: 0x1b1d22 }));
  tvFrame.position.set(193, 40, -164.5); scene.add(tvFrame);

  // blob shadows that follow the people
  const blobTex = tex((g) => { const f = g.createRadialGradient(64, 64, 0, 64, 64, 64); f.addColorStop(0, '#00000080'); f.addColorStop(1, '#00000000'); g.fillStyle = f; g.fillRect(0, 0, 128, 128); }, 128, 128);
  const blobGeo = new THREE.PlaneGeometry(16, 16); blobGeo.rotateX(-Math.PI / 2);
  const blobMat = new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false });

  // ---------- the character: blocky, cached geometry per colour, one shared material ----------
  const vox = (() => { const c = document.createElement('canvas'); c.width = c.height = 8; const g = c.getContext('2d'); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const v = 205 + Math.floor(Math.random() * 50); g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x, y, 1, 1); } const t = new THREE.CanvasTexture(c); t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const bodyMat = new THREE.MeshStandardMaterial({ vertexColors: true, map: vox, roughness: 0.75 });
  const bx = (w, h, d, c, x, y, z) => { const g = new THREE.BoxGeometry(w, h, d).toNonIndexed(); g.translate(x, y, z); return paint(g, c); };
  const mats = new Map();
  const M = (c, rough = 0.6) => { const k = c + '_' + rough; if (!mats.has(k)) mats.set(k, new THREE.MeshStandardMaterial({ color: c, roughness: rough })); return mats.get(k); };
  const cache = new Map();
  const memo = (k, f) => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k); };
  const SKINC = '#e0a97c', HAIRC = '#1c1511', JEAN = '#46688f', SHOEC = '#f3f3f6';
  const headGeo = () => memo('head', () => mergeGeometries([
    bx(8.8, 8.8, 8.8, SKINC, 0, 0, 0), bx(9.3, 3.2, 9.3, HAIRC, 0, 5.2, 0), bx(9.3, 8, 2.2, HAIRC, 0, 1.4, -3.6), bx(2.2, 5, 7, HAIRC, -4.5, 3, 0), bx(2.2, 5, 7, HAIRC, 4.5, 3, 0),
    bx(9.2, 3.6, 2.4, HAIRC, 0, -3, 3.4), bx(2.4, 5, 5, HAIRC, -4.4, -2, 1), bx(2.4, 5, 5, HAIRC, 4.4, -2, 1),
    bx(1.5, 2, 0.8, '#15110e', -2.1, 0.8, 4.5), bx(1.5, 2, 0.8, '#15110e', 2.1, 0.8, 4.5), bx(1.5, 1.6, 1.2, '#cf936a', 0, -0.9, 4.8),
  ]));
  const torsoGeo = (shirt) => memo('t' + shirt, () => mergeGeometries([bx(11.6, 12.4, 6.8, shirt, 0, 21, 0), bx(11.9, 2.4, 7.1, mix(shirt, '#000000', 0.2), 0, 15.7, 0), bx(5, 1.6, 7.2, mix(shirt, '#000000', 0.2), 0, 26.4, 0)]));
  const armGeo = (shirt) => memo('a' + shirt, () => mergeGeometries([bx(3.4, 7, 3.4, shirt, 0, -3.5, 0), bx(3.6, 2.2, 3.6, mix(shirt, '#000000', 0.2), 0, -6.6, 0), bx(3, 2.8, 3, SKINC, 0, -9, 0)]));
  const thighGeo = () => memo('th', () => bx(4.9, 7.4, 5.2, JEAN, 0, -3.5, 0));
  const shinGeo = () => memo('sh', () => mergeGeometries([bx(4.7, 6.2, 5, mix(JEAN, '#000000', 0.08), 0, -3, 0), bx(4.9, 2.4, 7.2, SHOEC, 0, -6.9, 1)]));
  const person = (shirt, o = {}) => {
    shirt = '#' + new THREE.Color(shirt).getHexString();
    const rig = new THREE.Group(), body = new THREE.Group();
    rig.add(body);
    const mk = (geo, x, y, z, p) => { const m = new THREE.Mesh(geo, bodyMat); m.position.set(x, y, z); p.add(m); return m; };
    mk(torsoGeo(shirt), 0, 0, 0, body);
    const head = new THREE.Group(); head.position.set(0, 32.8, 0); body.add(head); mk(headGeo(), 0, 0, 0, head);
    const arm = (s) => { const g = new THREE.Group(); g.position.set(s * 7.6, 26, 0); body.add(g); mk(armGeo(shirt), 0, 0, 0, g); return g; };
    const arms = [arm(-1), arm(1)];
    const leg = (s) => {
      const hip = new THREE.Group(); hip.position.set(s * 2.7, 14.4, 0); body.add(hip); mk(thighGeo(), 0, 0, 0, hip);
      const knee = new THREE.Group(); knee.position.set(0, -7.2, 0); hip.add(knee); mk(shinGeo(), 0, 0, 0, knee);
      return { hip, knee };
    };
    const legs = [leg(-1), leg(1)];
    const blob = new THREE.Mesh(blobGeo, blobMat); blob.position.y = 1.6;
    const p = { rig, body, head, arms, legs, blob, ...o };
    scene.add(rig, blob);
    return p;
  };
  const sit = (p) => { p.seated = true; p.legs.forEach((l) => { l.hip.rotation.x = -Math.PI / 2; l.knee.rotation.x = Math.PI / 2; }); p.rig.position.y = -5; p.body.position.z = 0; };
  const place = (p, x, z, dir = 0) => { p.rig.position.x = x; p.rig.position.z = z; p.rig.rotation.y = dir; p.blob.position.x = x; p.blob.position.z = z; p.x = x; p.z = z; return p; };

  const all = [];
  // workers
  const workers = desks.map((d, i) => {
    const p = person(colors[i].getHex(), {});
    sit(p); place(p, d.x - 2, d.z - 16, 0);
    p.blob.visible = false;
    Object.assign(p, { d, i, phase: Math.random() * 6.3, act: Math.floor(Math.random() * ACT.length), nextAct: rand(3, 8) });
    return p;
  });
  all.push(...workers);

  // meeting room: six seated, one presenting
  const seated = [];
  [[168, -120, 1], [168, -100, 1], [168, -80, 1], [168, -60, 1], [218, -120, -1], [218, -100, -1], [218, -80, -1], [218, -60, -1]].forEach(([x, z, s], k) => {
    const p = person(pick([0x5e57b5, 0x2f7de1, 0xe24b4a, 0x2f9e5a, 0xf2b441, 0xc77dff]));
    sit(p); place(p, x + s * 1, z, s * Math.PI / 2); p.blob.visible = false; p.meet = true; p.phase = Math.random() * 6; seated.push(p);
  });
  const lead = person(0x2d2f38); place(lead, 193, -146, 0); lead.present = true; lead.phase = 1;
  // standup at the board
  const stand = [[-250, -146], [-232, -142], [-212, -146], [-194, -142]].map(([x, z], k) => {
    const p = person(pick([0xff7fa8, 0xb7ff3c, 0x6aa7ff, 0xffa31a]));
    place(p, x, z, 0.1 * (k - 1.5)); p.stand = true; p.phase = k * 1.7; p.writer = k === 1; return p;
  });
  // lounge
  const couch = [188, 222].map((x) => { const p = person(pick([0xff7fa8, 0x2ee6a6])); sit(p); place(p, x, 44, 0); p.blob.visible = false; p.couch = true; p.phase = x; return p; });
  const reader = person(0x6aa7ff); sit(reader); place(reader, 150, 100, 0.5); reader.blob.visible = false; reader.read = true; reader.phase = 3;
  const bean = person(0xffa31a); sit(bean); place(bean, 285, 98, -0.6); bean.blob.visible = false; bean.couch = true; bean.phase = 5;
  // water-cooler chat
  const chat = [[112, 30, 0.9], [130, 34, -0.9]].map(([x, z, r], k) => { const p = person(pick([0xc77dff, 0x2ee6a6])); place(p, x, z, r + Math.PI); p.chat = true; p.phase = k * 2; return p; });
  all.push(...seated, lead, ...stand, ...couch, reader, bean, ...chat);

  // walkers go between stops and wait there
  const stops = {
    coffee: { x: -284, z: 70, dir: -Math.PI / 2, act: 'coffee break', hub: [[-284, 70], [-284, 148], [45, 148]] },
    printer: { x: -30, z: 143, dir: 0, act: 'printing specs', hub: [[-30, 143], [-30, 148], [45, 148]] },
    cooler: { x: 120, z: 30, dir: Math.PI, act: 'water cooler', hub: [[120, 30], [45, 30], [45, 148]] },
    couch: { x: 205, z: 122, dir: Math.PI, act: 'thinking time', hub: [[205, 122], [45, 122], [45, 148]] },
  };
  const names = Object.keys(stops);
  const route = (a, b) => [...stops[a].hub, ...[...stops[b].hub].reverse()].filter((q, i, arr) => i === 0 || q[0] !== arr[i - 1][0] || q[1] !== arr[i - 1][1]);
  const walkers = [];
  for (let k = 0; k < 7; k++) {
    const home = names[k % names.length], p = person(pick([0xff7fa8, 0xb7ff3c, 0x6aa7ff, 0xffa31a, 0x2ee6a6, 0xc77dff, 0xf2b441]));
    place(p, stops[home].x, stops[home].z, stops[home].dir);
    Object.assign(p, { walker: true, at: home, path: [], pi: 0, wait: rand(1, 6) * (k + 1) * 0.4, phase: Math.random() * 6, speed: rand(26, 34) });
    walkers.push(p);
  }
  all.push(...walkers);
  // a cat on patrol
  const cat = new THREE.Group();
  const cm = (g, c, x, y, z) => { const m = new THREE.Mesh(g, M(c)); m.position.set(x, y, z); cat.add(m); return m; };
  cm(new THREE.CapsuleGeometry(2.4, 6, 3, 8), 0xf0a050, 0, 4, 0).rotation.x = Math.PI / 2;
  cm(new THREE.SphereGeometry(2.6, 10, 8), 0xf0a050, 0, 6, 5.4);
  cm(new THREE.ConeGeometry(0.9, 1.8, 4), 0xf0a050, -1.5, 9, 5.4); cm(new THREE.ConeGeometry(0.9, 1.8, 4), 0xf0a050, 1.5, 9, 5.4);
  const tail = cm(new THREE.CapsuleGeometry(0.7, 6, 2, 6), 0xd98a3a, 0, 6, -6.5); tail.rotation.x = -0.9;
  cat.position.set(180, 1.6, 100); scene.add(cat);
  const cat0 = { x: 180, z: 100, tx: 200, tz: 90, w: 0 };


  // ping-pong players, a ball, a robot vacuum, rack lights
  const pong = [[206, 150, Math.PI / 2], [266, 150, -Math.PI / 2]].map(([x, z, r], k) => { const p = person(k ? 0xff7fa8 : 0x2ee6a6); place(p, x, z, r); p.pong = k; p.phase = k * 3; return p; });
  all.push(...pong);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(1.2, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff })); scene.add(ball);
  const vac = new THREE.Group(); { const m = new THREE.Mesh(new THREE.CylinderGeometry(5, 5, 2, 16), M(0x2a2c33)); m.position.y = 2.4; const l = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 0.4, 8), new THREE.MeshBasicMaterial({ color: 0x2ee6a6 })); l.position.set(0, 3.6, 0); vac.add(m, l); }
  vac.position.set(-120, 0, 136); scene.add(vac); const vc = { x: -120, z: 136, tx: -60, tz: 130, w: 0 };
  const leds = Array.from({ length: 6 }, (_, k) => { const m = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.2, 0.6), new THREE.MeshBasicMaterial({ color: 0x2ee6a6 })); m.position.set(49, 7 + k * 7, -151); scene.add(m); return m; });
  const clockHand = new THREE.Mesh(new THREE.BoxGeometry(0.8, 4, 0.5), new THREE.MeshBasicMaterial({ color: 0x1a1a1a })); clockHand.position.set(75, 51, -162.4); scene.add(clockHand);

  // steam over the coffee machine
  const steam = [0, 1, 2].map((k) => { const m = new THREE.Mesh(new THREE.SphereGeometry(1.4, 6, 6), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0 })); scene.add(m); return { m, k }; });
  // confetti burst when someone ships
  const CONF = 70, cg = new THREE.BufferGeometry(), cp = new Float32Array(CONF * 3), cc = new Float32Array(CONF * 3), cv = new Float32Array(CONF * 3);
  const palette = ['#ff7fa8', '#b7ff3c', '#6aa7ff', '#ffa31a', '#c77dff', '#2ee6a6'].map((c) => new THREE.Color(c));
  for (let i = 0; i < CONF; i++) { const c = pick(palette); cc.set([c.r, c.g, c.b], i * 3); cp[i * 3 + 1] = -999; }
  cg.setAttribute('position', new THREE.BufferAttribute(cp, 3)); cg.setAttribute('color', new THREE.BufferAttribute(cc, 3));
  const confetti = new THREE.Points(cg, new THREE.PointsMaterial({ size: 2.6, vertexColors: true, depthWrite: false, sizeAttenuation: true }));
  confetti.frustumCulled = false; scene.add(confetti);
  let confLife = 0;
  const burst = (x, z) => { for (let i = 0; i < CONF; i++) { cp[i * 3] = x; cp[i * 3 + 1] = 36; cp[i * 3 + 2] = z; const a = Math.random() * 6.28, s = rand(8, 26); cv[i * 3] = Math.cos(a) * s; cv[i * 3 + 1] = rand(28, 60); cv[i * 3 + 2] = Math.sin(a) * s; } confLife = 2.4; };

  // ---------- page furniture ----------
  const pin = section.querySelector('.pin');
  const el = (tag, cls, html) => { const e = document.createElement(tag); e.className = cls; if (html) e.innerHTML = html; return e; };
  const title = el('h2', 'claw-title', `${N} projects. <span>${N} of me.</span>`);
  const veil = el('div', 'claw-veil');
  const hud = el('div', 'claw-hud');
  const hint = el('span', 'claw-hint', matchMedia('(pointer: coarse)').matches ? 'Drag to look around · tap a copy of me' : 'Drag to look around · scroll to zoom · click a copy of me');
  const listBtn = el('button', 'claw-list', 'View as list'); listBtn.type = 'button';
  hud.append(hint, listBtn);
  const ptags = el('div', 'ptags');
  pin.insertBefore(veil, pin.querySelector('.more'));
  pin.append(title, ptags, hud);
  canvas.tabIndex = 0; canvas.setAttribute('role', 'application');
  canvas.setAttribute('aria-label', 'An office with a copy of Ahmed at a desk for each project. Use View as list for a plain list.');
  canvas.removeAttribute('aria-hidden');
  items.forEach((li) => { const x = el('button', 'claw-close', '×'); x.type = 'button'; x.setAttribute('aria-label', 'Close'); x.addEventListener('click', () => closePanel()); li.tabIndex = -1; li.append(x); });
  section.classList.add('live');
  section.style.setProperty('--tint', '#b7ff3c');
  count.textContent = '';

  const mkPill = (label, color, sub) => {
    const b = el(sub ? 'span' : 'button', 'ptag' + (sub ? ' sub' : ''), `<i style="--c:${color}"></i><b>${label}</b><em></em>`);
    if (!sub) { b.type = 'button'; b.setAttribute('aria-label', label + ' project'); }
    ptags.append(b);
    return { b, em: b.querySelector('em'), last: '' };
  };
  workers.forEach((w) => { w.pill = mkPill(w.d.li.querySelector('h4').textContent, w.d.li.dataset.color); w.pill.b.addEventListener('click', (e) => { e.stopPropagation(); select(w.i); }); w.pill.b.addEventListener('pointerenter', () => { hover = w.i; }); w.pill.b.addEventListener('pointerleave', () => { hover = -1; }); });
  walkers.forEach((w, k) => { w.pill = mkPill('Ahmed ' + (k + 2) + '.0', '#b7ff3c', true); });
  lead.pill = mkPill('Ahmed · sprint planning', '#c77dff', true); lead.pill.em.textContent = '';
  stand[1].pill = mkPill('Ahmed · daily standup', '#6aa7ff', true);
  reader.pill = mkPill('Ahmed · reading docs', '#6aa7ff', true);
  couch[0].pill = mkPill('Ahmed · idea break', '#ff7fa8', true);
  pong[0].pill = mkPill('Ahmed · ping-pong', '#ff7fa8', true);
  chat[0].pill = mkPill('Ahmed · water-cooler chat', '#2ee6a6', true);
  [lead, stand[1], reader, couch[0], chat[0], pong[0]].forEach((p) => { p.pill.b.querySelector('b').textContent = p.pill.b.querySelector('b').textContent.replace(/^Ahmed · /, ''); p.pill.b.querySelector('b').textContent = 'Ahmed · ' + p.pill.b.querySelector('b').textContent; });

  // ---------- camera ----------
  let W = 1, H = 1, narrow = false;
  const view = { x: 0, z: 0, dist: 900, el: 1.0, yaw: YAW };
  const goal = { x: 0, z: 0, dist: 900, el: 1.0, yaw: YAW };
  let sel = -1, hover = -1, home = 900, minD = 400;
  const corners = []; [-320, 320].forEach((x) => [-170, 170].forEach((z) => [0, 78].forEach((y) => corners.push(new THREE.Vector3(x, y, z)))));
  const camAt = (v) => { const ce = Math.cos(v.el); camera.position.set(v.x + Math.sin(v.yaw) * ce * v.dist, Math.sin(v.el) * v.dist, v.z + Math.cos(v.yaw) * ce * v.dist); camera.lookAt(v.x, 0, v.z); camera.updateMatrixWorld(); };
  const fit = () => {
    const t = { ...goal, x: 0, z: 0, el: 1.0 };
    let lo = 200, hi = 8000;
    for (let k = 0; k < 18; k++) {
      t.dist = (lo + hi) / 2; camAt(t);
      const out = corners.some((c) => { const p = c.clone().project(camera); return Math.abs(p.x) > 0.97 || p.y > 0.86 || p.y < -0.92; });
      if (out) lo = t.dist; else hi = t.dist;
    }
    home = hi;
  };
  const resize = () => {
    W = canvas.clientWidth; H = canvas.clientHeight; if (!W || !H) return;
    renderer.setSize(W, H, false); camera.aspect = W / H; camera.updateProjectionMatrix();
    narrow = W <= 820; fit();
    if (sel < 0) { goal.dist = view.dist = narrow ? home * 0.5 : home * 0.8; }
  };
  new ResizeObserver(resize).observe(canvas); resize();

  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  const hitBoxes = desks.map((d) => { const m = new THREE.Mesh(new THREE.BoxGeometry(46, 40, 46), new THREE.MeshBasicMaterial({ visible: false })); m.position.set(d.x, 20, d.z - 6); m.userData.i = d.i; scene.add(m); return m; });
  const pickAt = (e) => {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const h = ray.intersectObjects(hitBoxes, false)[0];
    return h ? h.object.userData.i : -1;
  };
  const bounds = () => (narrow ? [300, 150] : [140, 90]);
  let drag = null;
  canvas.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY, gx: goal.x, gz: goal.z, moved: false }; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', (e) => {
    if (drag) {
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (Math.hypot(dx, dy) > 6) drag.moved = true;
      if (drag.moved && sel < 0) {
        const per = (2 * view.dist * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))) / H, cy = Math.cos(view.yaw), sy = Math.sin(view.yaw);
        const rx = -dx * per, rz = -dy * per / Math.sin(view.el);
        const [bx, bz] = bounds();
        goal.x = clamp(drag.gx + rx * cy + rz * sy, -bx, bx); goal.z = clamp(drag.gz - rx * sy + rz * cy, -bz, bz);
      }
    } else { hover = pickAt(e); canvas.style.cursor = hover >= 0 ? 'pointer' : 'grab'; }
  });
  canvas.addEventListener('pointerup', (e) => { const was = drag; drag = null; if (was && !was.moved) { const i = pickAt(e); if (i >= 0) select(i); else if (sel >= 0) closePanel(); } });
  canvas.addEventListener('pointerleave', () => { if (!drag) hover = -1; });
  canvas.addEventListener('wheel', (e) => { if (sel >= 0) return; e.preventDefault(); goal.dist = clamp(goal.dist * (1 + e.deltaY * 0.0012), minD * 1.4, home * 0.95); const k = goal.dist / home; const [bx, bz] = bounds(); goal.x = clamp(goal.x, -bx * (1.2 - k), bx * (1.2 - k)); goal.z = clamp(goal.z, -bz * (1.2 - k), bz * (1.2 - k)); }, { passive: false });
  canvas.addEventListener('keydown', (e) => {
    const s = 24 * (view.dist / 600), [bx, bz] = bounds();
    if (e.key === 'ArrowLeft') goal.x = clamp(goal.x - s, -bx, bx); else if (e.key === 'ArrowRight') goal.x = clamp(goal.x + s, -bx, bx);
    else if (e.key === 'ArrowUp') goal.z = clamp(goal.z - s, -bz, bz); else if (e.key === 'ArrowDown') goal.z = clamp(goal.z + s, -bz, bz);
  });

  function select(i) {
    sel = i;
    items.forEach((li, j) => li.classList.toggle('on', j === i));
    section.classList.add('open');
    section.style.setProperty('--tint', items[i].dataset.color);
    const d = desks[i];
    goal.dist = 560; goal.el = 0.95;
    const vt = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)), vw = 2 * goal.dist * vt * camera.aspect;
    const sx = narrow ? 0 : vw * 0.2, cy = Math.cos(view.yaw), sy = Math.sin(view.yaw);
    goal.x = d.x + 6 + sx * cy; goal.z = d.z - 6 - sx * sy;
    if (narrow) goal.z += 26;
    items[i].focus({ preventScroll: true });
  }
  function closePanel() {
    items.forEach((li) => li.classList.remove('on'));
    section.classList.remove('open');
    if (sel >= 0) { sel = -1; goal.dist = narrow ? home * 0.5 : home * 0.8; goal.el = 1.0; goal.x = goal.z = 0; }
    canvas.focus({ preventScroll: true });
  }
  veil.addEventListener('click', closePanel);
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && sel >= 0) closePanel(); });
  items.forEach((li, i) => li.addEventListener('focusin', () => { if (sel !== i && section.classList.contains('live')) select(i); }));
  listBtn.addEventListener('click', () => {
    const live = section.classList.toggle('live');
    closePanel(); listBtn.textContent = live ? 'View as list' : 'Show the office';
    if (!live) pin.append(listBtn);
  });

  // ---------- animation ----------
  const v3 = new THREE.Vector3();
  const project = (p, x, y, z, rec) => {
    v3.set(x, y, z).project(camera);
    const sx = (v3.x * 0.5 + 0.5) * W, sy = (-v3.y * 0.5 + 0.5) * H;
    rec.b.style.transform = `translate3d(${sx.toFixed(1)}px,${sy.toFixed(1)}px,0) translate(-50%,-100%)`;
    rec.b.style.zIndex = Math.round(sy);
  };
  const rotTo = (obj, target, k) => { let d = target - obj.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); obj.rotation.y += d * k; };
  const startWalk = (p) => {
    let to = pick(names); while (to === p.at) to = pick(names);
    p.path = route(p.at, to); p.pi = 1; p.to = to; p.state = 'go';
  };
  let last = 0, frameId = 0, shipAt = 4, tClock = 0;
  const frame = (now) => {
    frameId = requestAnimationFrame(frame);
    if (!section.classList.contains('live')) return;
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now; tClock += dt;
    const t = tClock;
    // workers
    for (const p of workers) {
      const [aL, aR] = p.arms, ph = p.phase, on = p.i === hover || p.i === sel;
      p.nextAct -= dt; if (p.nextAct <= 0) { p.act = (p.act + 1 + Math.floor(Math.random() * 3)) % ACT.length; p.nextAct = rand(4, 9); }
      const typing = Math.sin(t * 10 + ph) * 0.1;
      p.body.rotation.x = 0.1 + Math.sin(t * 1.5 + ph) * 0.02;
      aL.rotation.x = -1.2 + typing; aR.rotation.x = on ? -2.9 + Math.sin(t * 9) * 0.4 : -1.2 - typing;
      aL.rotation.z = 0.1; aR.rotation.z = on ? -0.25 : -0.1;
      p.head.rotation.y = on ? 0.8 + Math.sin(t * 3) * 0.1 : 0.5 + Math.sin(t * 0.7 + ph) * 0.2;
      p.head.rotation.x = 0.12 + Math.sin(t * 1.7 + ph) * 0.05;
      const txt = ' · ' + ACT[p.act];
      if (p.pill.last !== txt) { p.pill.em.textContent = txt; p.pill.last = txt; }
      p.pill.b.classList.toggle('hot', on);
    }
    // meeting
    for (const p of seated) { const ph = p.phase; p.head.rotation.y = Math.sin(t * 0.5 + ph) * 0.5; p.head.rotation.x = 0.05 + Math.max(0, Math.sin(t * 2 + ph)) * 0.18; p.arms[0].rotation.x = p.arms[1].rotation.x = -1.0 + Math.sin(t * 1.3 + ph) * 0.08; if (Math.sin(t * 0.3 + ph) > 0.8) p.arms[1].rotation.x = -2.5; }
    lead.arms[1].rotation.x = -2.2 + Math.sin(t * 1.6) * 0.25; lead.arms[0].rotation.x = -0.3; lead.head.rotation.y = Math.sin(t * 0.7) * 0.4; lead.rig.position.x = 193 + Math.sin(t * 0.4) * 10; lead.blob.position.x = lead.rig.position.x;
    for (const p of stand) { p.head.rotation.y = Math.sin(t * 0.8 + p.phase) * 0.4; p.arms[0].rotation.x = Math.sin(t * 1.1 + p.phase) * 0.05; p.arms[1].rotation.x = p.writer ? -2.7 + Math.sin(t * 5) * 0.2 : Math.sin(t * 1.2 + p.phase) * 0.06; p.body.position.y = Math.sin(t * 2 + p.phase) * 0.15; }
    for (const p of couch) { p.head.rotation.x = 0.2 + Math.sin(t * 0.8 + p.phase) * 0.06; p.head.rotation.y = Math.sin(t * 0.4 + p.phase) * 0.5; p.arms[0].rotation.x = p.arms[1].rotation.x = -0.9 + Math.sin(t * 1.3 + p.phase) * 0.1; if (Math.sin(t * 0.5 + p.phase) > 0.7) p.arms[1].rotation.x = -2.3; }
    reader.arms[0].rotation.x = reader.arms[1].rotation.x = -1.35; reader.head.rotation.x = 0.4; reader.head.rotation.y = Math.sin(t * 0.3) * 0.15;
    for (const p of chat) { const k = Math.sin(t * 1.6 + p.phase); p.head.rotation.x = k * 0.1; p.head.rotation.y = Math.sin(t * 0.9 + p.phase) * 0.3; p.arms[1].rotation.x = -0.8 + Math.sin(t * 3 + p.phase) * 0.5; p.arms[0].rotation.x = -0.4; p.body.position.y = Math.abs(k) * 0.3; }
    // walkers
    for (const p of walkers) {
      const ph = p.phase;
      if (!p.state) { p.state = 'wait'; }
      if (p.state === 'wait') {
        p.wait -= dt;
        const s = stops[p.at]; rotTo(p.rig, s.dir, 0.1);
        p.legs.forEach((l) => { l.hip.rotation.x *= 0.8; l.knee.rotation.x *= 0.8; });
        p.arms[0].rotation.x = p.at === 'coffee' || p.at === 'cooler' ? -1.6 + Math.sin(t * 2 + ph) * 0.15 : p.at === 'printer' ? -0.9 : -0.2;
        p.arms[1].rotation.x = p.at === 'couch' ? Math.sin(t) * 0.1 : -0.4;
        p.head.rotation.y = Math.sin(t * 0.8 + ph) * 0.3;
        if (p.pill) { const txt = ' · ' + s.act; if (p.pill.last !== txt) { p.pill.last = txt; p.pill.b.querySelector('b').textContent = 'Ahmed'; p.pill.em.textContent = txt; } p.pill.b.style.opacity = 1; }
        if (p.wait <= 0) startWalk(p);
      } else {
        const q = p.path[p.pi], dx = q[0] - p.x, dz = q[1] - p.z, d = Math.hypot(dx, dz), step = p.speed * dt;
        if (d <= step) { p.x = q[0]; p.z = q[1]; p.pi++; if (p.pi >= p.path.length) { p.at = p.to; p.state = 'wait'; p.wait = rand(5, 11); } }
        else { p.x += dx / d * step; p.z += dz / d * step; rotTo(p.rig, Math.atan2(dx, dz), Math.min(1, dt * 9)); }
        p.rig.position.x = p.x; p.rig.position.z = p.z; p.blob.position.x = p.x; p.blob.position.z = p.z;
        const g = t * 9 + ph;
        p.legs[0].hip.rotation.x = Math.sin(g) * 0.7; p.legs[1].hip.rotation.x = -Math.sin(g) * 0.7;
        p.legs[0].knee.rotation.x = Math.max(0, -Math.sin(g)) * 0.8; p.legs[1].knee.rotation.x = Math.max(0, Math.sin(g)) * 0.8;
        p.arms[0].rotation.x = -Math.sin(g) * 0.6; p.arms[1].rotation.x = Math.sin(g) * 0.6; p.body.position.y = Math.abs(Math.sin(g)) * 0.5;
        p.head.rotation.y *= 0.9;
        if (p.pill) { const txt = ' · on the move'; if (p.pill.last !== txt) { p.pill.last = txt; p.pill.em.textContent = txt; } }
      }
    }
    // cat
    {
      const dx = cat0.tx - cat0.x, dz = cat0.tz - cat0.z, d = Math.hypot(dx, dz);
      if (d < 3) { cat0.w -= dt; if (cat0.w <= 0) { cat0.tx = rand(120, 290); cat0.tz = rand(14, 150); cat0.w = rand(1, 5); } }
      else { cat0.x += dx / d * 14 * dt; cat0.z += dz / d * 14 * dt; rotTo(cat, Math.atan2(dx, dz), 0.1); }
      cat.position.x = cat0.x; cat.position.z = cat0.z; tail.rotation.z = Math.sin(t * 4) * 0.4;
    }
    for (const p of pong) { const k = Math.sin(t * 3 + (p.pong ? Math.PI : 0)); p.arms[1].rotation.x = -1.3 + Math.max(0, k) * -0.8; p.arms[0].rotation.x = -0.3; p.body.rotation.y = k * 0.2; p.head.rotation.y = -Math.sin(t * 3) * 0.2; p.body.position.y = Math.abs(k) * 0.4; }
    { const u = (Math.sin(t * 3) + 1) / 2; ball.position.set(214 + u * 44, 17 + Math.abs(Math.cos(t * 3)) * 6, 150 + Math.sin(t * 1.3) * 3); }
    { const dx = vc.tx - vc.x, dz = vc.tz - vc.z, d = Math.hypot(dx, dz); if (d < 2) { vc.w -= dt; if (vc.w <= 0) { vc.tx = rand(-240, 30); vc.tz = rand(120, 152); vc.w = rand(0.5, 3); } } else { vc.x += dx / d * 18 * dt; vc.z += dz / d * 18 * dt; } vac.position.set(vc.x, 0, vc.z); vac.rotation.y += dt * 2; }
    leds.forEach((m, k) => m.material.color.setHex(Math.sin(t * (2 + k) + k * 2) > 0.1 ? 0x2ee6a6 : (k % 3 === 0 ? 0xff7a4a : 0x0f3a2c)));
    clockHand.rotation.z = -t * 0.3; clockHand.position.set(75 - Math.sin(-t * 0.3) * 2, 51 + Math.cos(-t * 0.3) * 2, -162.4);
    // steam
    steam.forEach(({ m, k }) => { const u = ((t * 0.5 + k / 3) % 1); m.position.set(-304 + Math.sin(u * 6 + k) * 1.2, 40 + u * 14, 60); m.material.opacity = (1 - u) * 0.5; m.scale.setScalar(0.6 + u); });
    // ship it
    shipAt -= dt; if (shipAt <= 0) { const w = pick(workers); burst(w.d.x, w.d.z - 6); w.pill.em.textContent = ' · shipped 🚀'; w.pill.last = ''; w.nextAct = 4; shipAt = rand(6, 11); }
    if (confLife > 0) { confLife -= dt; for (let i = 0; i < CONF; i++) { cv[i * 3 + 1] -= 70 * dt; cp[i * 3] += cv[i * 3] * dt; cp[i * 3 + 1] += cv[i * 3 + 1] * dt; cp[i * 3 + 2] += cv[i * 3 + 2] * dt; if (cp[i * 3 + 1] < 2) { cp[i * 3 + 1] = -999; } } cg.attributes.position.needsUpdate = true; }
    // roadmap screen
    barsAt -= dt; if (barsAt <= 0) { drawBars(t); barsAt = 0.12; }
    // camera
    const k = 1 - Math.exp(-dt * 4.5);
    view.x += (goal.x - view.x) * k; view.z += (goal.z - view.z) * k; view.dist += (goal.dist - view.dist) * k; view.el += (goal.el - view.el) * k;
    const sway = sel < 0 ? Math.sin(t * 0.15) * 0.04 : 0;
    camAt({ ...view, yaw: view.yaw + sway });
    ptags.classList.toggle('far', view.dist > home * 0.6 && sel < 0);
    // pills
    for (const p of workers) project(p, p.rig.position.x, 46, p.rig.position.z, p.pill);
    for (const p of [...walkers, lead, stand[1], reader, couch[0], chat[0], pong[0]]) if (p.pill) project(p, p.rig.position.x, 46, p.rig.position.z, p.pill);
    renderer.render(scene, camera);
  };
  renderer.shadowMap.needsUpdate = true;
  new IntersectionObserver(([e]) => { cancelAnimationFrame(frameId); if (e.isIntersecting) frameId = requestAnimationFrame(frame); }).observe(section);
};

// with reduced motion, or without WebGL, the plain list stays
if (!still) start();
