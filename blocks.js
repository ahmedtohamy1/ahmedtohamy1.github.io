// Small block-built objects: one per project, reused as props on the staircase.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const geometry = new RoundedBoxGeometry(0.94, 0.94, 0.94, 2, 0.16);
const WHITE = 0xf4f4f7, INK = 0x14151a, GREY = 0x8b8f9c, GOLD = 0xffc14d;
const CORAL = 0xff5a4a, BLUE = 0x4b6bff, GREEN = 0x23c983, ORANGE = 0xff8226, VIOLET = 0xb569ff, SEA = 0x1f9ec9;

// every model is a list of unit blocks: [x, y, z, colour]
const fill = (out, x0, x1, y0, y1, z0, z1, color, inside) => {
  for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++)
    if (!inside || inside(x, y, z)) out.push([x, y, z, typeof color === 'function' ? color(x, y, z) : color]);
  return out;
};
const art = (out, rows, x0, y0, z, palette) => {
  rows.forEach((row, j) => [...row].forEach((ch, i) => { if (palette[ch] !== undefined) out.push([x0 + i, y0 - j, z, palette[ch]]); }));
  return out;
};

export const models = {
  // a ticket with its QR code
  ticket: () => {
    const out = [];
    fill(out, -10, 10, -6, 6, 0, 0, CORAL, (x, y) => !((Math.abs(x) === 10 || (x >= -10 && x <= -8)) && Math.abs(y) <= 1 && Math.abs(x) >= 9) && !(x === 3 && y % 2 === 0));
    art(out, ['xxx.x.xxx', 'x.x..xx.x', 'xxx.x.xxx', '...xx....', 'x.x.xxx.x', '.x..x..x.', 'xxx.xx.x.', 'x.x...xxx', 'xxx.x.x..'], -7, 4, 1, { x: WHITE });
    fill(out, 5, 8, 2, 3, 1, 1, WHITE);
    fill(out, 5, 7, -1, -1, 1, 1, WHITE);
    fill(out, 5, 8, -4, -3, 1, 1, GOLD);
    return out;
  },
  // an open book
  book: () => {
    const out = [];
    const lift = (x) => Math.round(Math.sin((Math.min(Math.abs(x), 9) / 9) * Math.PI) * 2);
    for (let x = -10; x <= 10; x++) {
      for (let y = -7; y <= 7; y++) out.push([x, y, -1, VIOLET]);
      if (Math.abs(x) > 9) continue;
      for (let y = -6; y <= 6; y++) out.push([x, y, lift(x), x === 0 ? GREY : y % 2 === 0 && Math.abs(x) > 1 && Math.abs(x) < 8 && y < 5 && y > -5 && !(y === -4 && Math.abs(x) > 5) ? GREY : WHITE]);
    }
    fill(out, 4, 5, -10, -7, 1, 1, CORAL);
    return out;
  },
  // a ship riding waves; blocks tagged 4 = sea, which keeps moving
  ship: () => {
    const out = [];
    fill(out, -8, 8, -3, 0, -2, 2, (x, y) => (y === 0 ? WHITE : y === -1 ? CORAL : 0x46518a), (x, y, z) => x <= 8 + y && x >= -8 - y && !(Math.abs(z) === 2 && Math.abs(x) > 6));
    fill(out, -5, 0, 1, 4, -1, 1, (x, y) => (y === 3 && x % 2 ? BLUE : WHITE));
    fill(out, 2, 3, 1, 5, 0, 1, (x, y) => (y > 3 ? INK : ORANGE));
    [[4, 7], [5, 8], [6, 8], [7, 10]].forEach(([x, y]) => out.push([x, y, 0, GREY], [x, y + 1, 0, GREY]));
    for (let x = -11; x <= 11; x++) for (let z = -4; z <= 4; z++) out.push([x, -5, z, (x + z) % 3 === 0 ? 0x57c4e5 : SEA, 4]);
    return out;
  },
  // a shield with a lock
  shield: () => {
    const out = [];
    const half = (y) => (y > 0 ? 8 : Math.round(8 * Math.sqrt(Math.max(0, 1 - (y / 10) ** 2))));
    for (let y = -10; y <= 8; y++) for (let x = -half(y); x <= half(y); x++) {
      const edge = Math.abs(x) >= half(y) - 1 || y >= 7 || y === -10;
      out.push([x, y, 0, edge ? WHITE : BLUE]);
      if (edge) out.push([x, y, 1, WHITE]);
    }
    fill(out, -3, 3, -3, 1, 1, 2, GOLD);
    art(out, ['.xxx.', 'x...x', 'x...x'], -2, 4, 2, { x: WHITE });
    out.push([0, -1, 3, INK], [0, -2, 3, INK]);
    return out;
  },
  // a till printing its receipt
  till: () => {
    const out = [];
    fill(out, -9, 9, -7, -3, -3, 3, (x, y) => (y === -5 && Math.abs(x) < 4 ? INK : GREEN));
    fill(out, -7, 7, -2, -1, -3, 1, 0x1a9c66);
    for (let x = -5; x <= 3; x += 2) for (let z = -1; z <= 2; z += 2) out.push([x, -2 + (z > 0 ? 0 : 1), z + 1, x === 3 ? GOLD : WHITE]);
    fill(out, -7, 1, 0, 5, -3, -2, (x, y) => (x === -7 || x === 1 || y === 0 || y === 5 ? INK : y === 3 && x < -1 ? GREEN : 0x2b2e38));
    fill(out, 3, 7, 0, 9, -2, -2, (x, y) => (y % 2 === 0 && x > 3 && x < 7 ? GREY : WHITE));
    return out;
  },
  // a digital business card and a calendar page
  card: () => {
    const out = [];
    fill(out, -10, 5, -2, 7, 0, 0, INK);
    fill(out, -8, -5, 2, 5, 1, 1, SKIN_TONE);
    fill(out, -8, -5, 0, 1, 1, 1, ORANGE);
    fill(out, -3, 3, 4, 4, 1, 1, WHITE);
    fill(out, -3, 1, 2, 2, 1, 1, GREY);
    fill(out, -3, 2, 0, 0, 1, 1, ORANGE);
    fill(out, 1, 10, -8, 1, 2, 2, (x, y) => (y > -2 ? CORAL : x % 2 === 0 && y % 2 === 0 ? (x === 6 && y === -6 ? ORANGE : GREY) : WHITE));
    out.push([3, 2, 2, GREY], [8, 2, 2, GREY]);
    return out;
  },
  // a crescent moon, stars, a cloud to sleep on
  moon: () => {
    const out = [];
    fill(out, -8, 8, -6, 9, -1, 1, GOLD, (x, y, z) => x * x + (y - 2) ** 2 <= 49 - z * z * 8 && (x - 3.5) ** 2 + (y - 4) ** 2 > 32);
    fill(out, -9, 9, -10, -5, -2, 2, WHITE, (x, y, z) => [[-5, -8, 3], [0, -7, 3.6], [5, -8, 3]].some(([a, b, r]) => (x - a) ** 2 + (y - b) ** 2 + z * z <= r * r));
    [[6, 7], [9, 1], [-9, 8]].forEach(([x, y]) => out.push([x, y, 0, WHITE], [x + 1, y, 0, WHITE], [x - 1, y, 0, WHITE], [x, y + 1, 0, WHITE], [x, y - 1, 0, WHITE]));
    return out;
  },
  // a processor on its board
  chip: () => {
    const out = [];
    fill(out, -10, 10, -10, 10, -1, -1, 0x0e3d2b, (x, y) => (Math.abs(x) + Math.abs(y)) < 19);
    for (let i = -5; i <= 5; i += 2) for (let d = 7; d <= 9; d++) out.push([i, d, 0, GOLD], [i, -d, 0, GOLD], [d, i, 0, GOLD], [-d, i, 0, GOLD]);
    fill(out, -6, 6, -6, 6, 0, 1, (x, y) => (Math.abs(x) === 6 || Math.abs(y) === 6 ? GREY : INK));
    art(out, ['.xx..x.', 'x..x.x.', 'xxxx.x.', 'x..x.x.', 'x..x.x.'], -3, 2, 2, { x: GREEN });
    return out;
  },
  // props for the staircase
  cap: () => {
    const out = [];
    fill(out, -8, 8, 2, 2, -8, 8, INK, (x, y, z) => Math.abs(x) + Math.abs(z) <= 9);
    fill(out, -4, 4, -2, 1, -4, 4, 0x23252e, (x, y, z) => x * x + z * z <= 17);
    [[0, 3], [1, 3], [2, 3], [3, 3], [4, 3], [5, 3], [6, 3], [7, 2], [7, 1], [7, 0], [7, -1], [7, -2]].forEach(([x, y]) => out.push([x, y, 1, GOLD]));
    return out;
  },
  antenna: () => {
    const out = [];
    fill(out, -5, 5, -8, -6, -3, 3, WHITE);
    fill(out, 0, 0, -5, 3, 0, 0, GREY);
    out.push([0, 4, 0, CORAL], [0, 5, 0, CORAL]);
    [4, 7].forEach((r) => { for (let a = -0.9; a <= 0.9; a += 0.18) out.push([Math.round(Math.cos(a) * r), Math.round(4 + Math.sin(a) * r), 0, GREEN], [Math.round(-Math.cos(a) * r), Math.round(4 + Math.sin(a) * r), 0, GREEN]); });
    return out;
  },
};
const SKIN_TONE = 0xbf845c;

const m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3(), c = new THREE.Color(), e = new THREE.Euler();
const hash = (i, k) => Math.abs(Math.sin(i * 127.1 + k * 311.7) * 43758.5453) % 1;

// returns a mesh plus pose(burst, time): 0 is assembled, 1 is blown apart
export const build = (name) => {
  const list = models[name]();
  const mesh = new THREE.InstancedMesh(geometry, new THREE.MeshStandardMaterial({ roughness: 0.32, metalness: 0.15 }), list.length);
  list.forEach(([, , , color], i) => mesh.setColorAt(i, c.set(color)));
  mesh.frustumCulled = false;
  const pose = (burst, time) => {
    list.forEach(([x, y, z, , sea], i) => {
      const wave = sea ? Math.round(Math.sin(x * 0.55 + z * 0.4 + time * 2.4) * 1.4) * 0.8 : 0;
      const late = Math.min(1, Math.max(0, burst * 1.5 - hash(i, 1) * 0.5));
      const fly = late * late;
      p.set(x + (hash(i, 2) - 0.5) * 30 * fly, y + wave + (hash(i, 3) - 0.35) * 26 * fly, z + (hash(i, 4) - 0.5) * 22 * fly);
      q.setFromEuler(e.set(fly * hash(i, 5) * 5, fly * hash(i, 6) * 5, 0));
      mesh.setMatrixAt(i, m.compose(p, q, s.setScalar(1 - fly * 0.45)));
    });
    mesh.instanceMatrix.needsUpdate = true;
  };
  pose(0, 0);
  return { mesh, pose, sea: list.some((b) => b[4]) };
};
