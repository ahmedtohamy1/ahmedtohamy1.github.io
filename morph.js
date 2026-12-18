// What I do: one swarm of blocks that reshapes into a different object for each service.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { makeScreens } from './screens.js?v=9';

const track = document.querySelector('.services');
const canvas = document.getElementById('morph');
const items = [...track.querySelectorAll('.svc')];
const tabs = [...track.querySelectorAll('.index button')];
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
const scene = new THREE.Scene();
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.75;
const key = new THREE.DirectionalLight(0xffffff, 1.9);
key.position.set(-4, 6, 7);
const rim = new THREE.DirectionalLight(0xb9c6ff, 1.2);
rim.position.set(6, 0, -3);
scene.add(key, rim);
const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);

const N = 2000;
const col = (hex) => new THREE.Color(hex);
const INK = col(0x17171a), PAPER = col(0xe4e6eb), BLUE = col(0x3b5bff), SOFT = col(0xaab2c8), GREEN = col(0x17c27a),
  MINT = col(0x9ff0cd), RED = col(0xff4d3d), ORANGE = col(0xff7a1f), GOLD = col(0xf2b846), STEEL = col(0x8d929e), DEEP = col(0x0f5c46);

// a shape is a list of blocks [x, y, z, size, colour, motion?]; motion(o, t) adjusts the block every frame
let list = [];
const vox = (x, y, z, s, c, f) => list.push({ x, y, z, s, c, f });
const span = (n) => Array.from({ length: n }, (_, i) => i);
const grid = (cols, rows, fn) => span(cols).forEach((x) => span(rows).forEach((y) => fn(x, y, x - (cols - 1) / 2, y - (rows - 1) / 2)));
const shell = (nx, ny, nz, cell, ox, oy, oz, colour, f) => span(nx).forEach((x) => span(ny).forEach((y) => span(nz).forEach((z) => {
  if (x && y && z && x < nx - 1 && y < ny - 1 && z < nz - 1) return;
  vox(ox + (x - (nx - 1) / 2) * cell, oy + (y - (ny - 1) / 2) * cell, oz + (z - (nz - 1) / 2) * cell, cell * 0.9, typeof colour === 'function' ? colour(x, y, z) : colour, f);
})));
const sphere = (n, r, cx, cy, cz, s, colour, f) => span(n).forEach((k) => {
  const y = 1 - (2 * (k + 0.5)) / n, q = Math.sqrt(1 - y * y), a = k * 2.39996;
  vox(cx + Math.cos(a) * q * r, cy + y * r, cz + Math.sin(a) * q * r, s, typeof colour === 'function' ? colour(k, y, a) : colour, f);
});
const line = (from, to, n, s, c, f) => span(n).forEach((i) => {
  const k = n > 1 ? i / (n - 1) : 0;
  vox(from[0] + (to[0] - from[0]) * k, from[1] + (to[1] - from[1]) * k, from[2] + (to[2] - from[2]) * k, s, c, f && ((o, t) => f(o, t, k)));
});
const bob = (speed, amount, phase = 0) => (o, t) => { o.p.y += Math.sin(t * speed + phase) * amount; };

const SHAPES = [
  // mobile: a solid phone whose cards lift off the screen
  () => {
    const cell = 0.18;
    grid(20, 40, (x, y, px, py) => {
      const ex = Math.min(x, 19 - x), ey = Math.min(y, 39 - y);
      if (ex + ey < 2) return;
      let c = PAPER, z = 0.1, f;
      if (ex === 0 || ey === 0) c = INK;
      else if (y > 33 && y < 38) c = BLUE;
      else if (x > 2 && x < 17 && ((y > 23 && y < 31) || (y > 13 && y < 21))) {
        c = x < 7 ? (y > 22 ? ORANGE : GREEN) : SOFT;
        z = 0.55;
        f = (o, t) => { o.p.z += Math.sin(t * 1.6 - (y > 22 ? 0 : 1.4)) * 0.22; };
      } else if (x > 3 && x < 16 && y > 4 && y < 9) { c = BLUE; z = 0.7; f = (o, t) => { o.p.z += Math.sin(t * 2.4) * 0.16; }; }
      vox(px * cell, py * cell, z, cell * 0.92, c, f);
      vox(px * cell, py * cell, -0.17, cell * 0.92, INK);
    });
  },
  // real time: a globe with packets racing round it
  () => {
    sphere(850, 2.15, 0, 0, 0, 0.17, (k, y, a) => (Math.sin(a * 0.5 + y * 6) * Math.sin(y * 9 + a * 0.13) > 0.12 ? BLUE : INK));
    [[2.9, 0.45, GREEN], [3.3, -0.6, ORANGE], [3.7, 1.35, BLUE]].forEach(([r, tilt, c], n) => {
      span(190).forEach((i) => {
        const packet = i % 38 < 5;
        vox(0, 0, 0, packet ? 0.2 : 0.06, packet ? c : STEEL, (o, t) => {
          const a = (i / 190) * Math.PI * 2 + (packet ? t * (1.1 - n * 0.22) : t * 0.05);
          const x = Math.cos(a) * r, z = Math.sin(a) * r;
          o.p.set(x, -z * Math.sin(tilt), z * Math.cos(tilt));
        });
      });
    });
  },
  // hardware: a circuit board sending out signal rings
  () => {
    const cell = 0.19, lay = (x, y, z, s, c, f) => vox(x, y - 1, z, s, c, f);
    grid(30, 30, (x, z, px, pz) => {
      const trace = (x % 6 === 2 && z < 22) || (z % 7 === 3 && x > 6);
      lay(px * cell, 0, pz * cell, cell * 0.93, trace ? MINT : DEEP, trace ? (o, t) => { o.s *= (x + z - Math.floor(t * 9)) % 8 === 0 ? 1.7 : 1; } : undefined);
    });
    shell(11, 3, 11, cell, 0, 0.45, 0, (x, y) => (y === 2 && x > 1 && x < 9 ? INK : STEEL), (o) => { o.p.y -= 1; });
    span(14).forEach((i) => [-2.95, 2.95].forEach((x) => span(3).forEach((h) => lay(x, 0.2 + h * cell, (i - 6.5) * 0.4, 0.15, GOLD))));
    [1, 2, 3].forEach((ringN) => span(90).forEach((i) => lay(0, 0, 0, 0.1, GREEN, (o, t) => {
      const k = (t * 0.4 + ringN / 3) % 1, a = (i / 90) * Math.PI * 2, r = 0.7 + k * 2.6;
      o.p.set(Math.cos(a) * r, -0.2 + k * 2.6, Math.sin(a) * r);
      o.s = 0.13 * (1 - k);
    })));
  },
  // payments: a card, a second one behind it and stacks of coins
  () => {
    const cell = 0.17;
    const card = (ox, oy, oz, body, f) => grid(34, 21, (x, y, px, py) => {
      if (Math.min(x, 33 - x) + Math.min(y, 20 - y) < 2) return;
      let c = body;
      if (x > 3 && x < 10 && y > 9 && y < 15) c = GOLD;
      else if (y === 4 && x > 3 && x < 28 && x % 7 !== 2) c = PAPER;
      vox(ox + px * cell, oy + py * cell, oz + (c === body ? 0 : 0.08), cell * 0.94, c, f);
    });
    card(-0.2, 0.7, 0.3, BLUE, bob(1.3, 0.14));
    card(0.5, 1.45, -0.7, INK, bob(1.3, 0.14, 1.4));
    [[-2.2, 7], [-0.8, 4], [2.4, 10]].forEach(([x, h], n) => span(h).forEach((level) => {
      sphere(1, 0, 0, 0, 0, 0, GOLD);
      list.pop();
      span(34).forEach((i) => {
        const r = i < 22 ? 0.62 : 0.3, a = (i < 22 ? i / 22 : (i - 22) / 12) * Math.PI * 2;
        vox(x + Math.cos(a) * r, -3 + level * 0.2, 1.1 + Math.sin(a) * r, 0.17, level % 2 ? GOLD : ORANGE, level === h - 1 ? bob(3, 0.16, n * 2) : undefined);
      });
    }));
  },
  // maps: a city block with a road, a car and a pin
  () => {
    const cell = 0.19;
    grid(34, 34, (x, z, px, pz) => {
      const road = (x > 9 && x < 13) || (z > 21 && z < 25);
      const h = road ? 0 : Math.floor(Math.abs(Math.sin(Math.floor(x / 4) * 12.7 + Math.floor(z / 4) * 4.3)) * 5);
      const top = road ? INK : h > 2 ? SOFT : h > 0 ? PAPER : MINT;
      vox(px * cell, -1.9 + h * cell, pz * cell, cell * 0.93, top);
      // walls under each roof, so the buildings stand solid
      if (x % 4 === 0 || x % 4 === 3 || z % 4 === 0 || z % 4 === 3) span(h).forEach((level) => vox(px * cell, -1.9 + level * cell, pz * cell, cell * 0.93, STEEL));
    });
    sphere(230, 0.75, 0.6, 1.6, -0.6, 0.17, (k, y, a) => (Math.sin(a) > 0.55 && Math.abs(y) < 0.45 ? PAPER : RED), bob(2.4, 0.25));
    span(7).forEach((level) => span(14 - level * 2 + 1).forEach((i) => {
      const r = 0.55 - level * 0.08, a = (i / (15 - level * 2)) * Math.PI * 2;
      vox(0.6 + Math.cos(a) * r, 0.85 - level * 0.19, -0.6 + Math.sin(a) * r, 0.17, RED, bob(2.4, 0.25));
    }));
    shell(5, 3, 3, 0.19, -0.95, -1.5, 0, ORANGE, (o, t) => { o.p.z += (((t * 1.4) % 6) - 3); });
  },
  // architecture: three layers that pull apart, joined by two pillars
  () => {
    [[BLUE, 1], [PAPER, 0], [GREEN, -1]].forEach(([c, level]) => {
      shell(17, 3, 17, 0.2, 0, 0, 0, c, (o, t) => { o.p.y += level * (1.7 + Math.sin(t * 1.1) * 0.45); });
    });
    [-1.1, 1.1].forEach((x) => line([x, -2, 0], [x, 2, 0], 40, 0.14, STEEL, (o, t, k) => {
      o.p.y *= 1 + Math.sin(t * 1.1) * 0.26;
      o.s *= (k * 8 - t * 2) % 2 > 1 || (k * 8 - t * 2) % 2 > -1 && (k * 8 - t * 2) % 2 < 0 ? 1.8 : 1;
    }));
  },
  // testing: a lens hunting a bug
  () => {
    const move = (o, t) => { o.p.x += Math.sin(t * 0.9) * 0.8; o.p.y += Math.sin(t * 1.8) * 0.4; };
    span(130).forEach((i) => span(5).forEach((j) => {
      const a = (i / 130) * Math.PI * 2, b = (j / 5) * Math.PI * 2, r = 2.1 + Math.cos(b) * 0.22;
      vox(Math.cos(a) * r - 0.4, Math.sin(a) * r + 0.6, Math.sin(b) * 0.22 + 0.7, 0.16, j % 2 ? STEEL : INK, move);
    }));
    shell(16, 3, 3, 0.19, 0, 0, 0, INK, (o, t) => {
      const x = o.p.x;
      o.p.set(1.4 + (x + 1.5) * 0.7 - o.p.y * 0.7, -1.2 - (x + 1.5) * 0.7 - o.p.y * 0.7, o.p.z + 0.7);
      move(o, t);
    });
    const wiggle = (o, t) => { o.p.x += Math.sin(t * 3) * 0.12; };
    span(330).forEach((k) => {
      const y = 1 - (2 * (k + 0.5)) / 330, q = Math.sqrt(1 - y * y), a = k * 2.39996;
      vox(-0.4 + Math.cos(a) * q * 0.85, 0.35 + y * 1.1, Math.sin(a) * q * 0.6 - 0.5, 0.17, Math.abs(Math.cos(a) * q) < 0.14 ? INK : RED, wiggle);
    });
    sphere(110, 0.5, -0.4, 1.75, -0.5, 0.15, INK, wiggle);
    [-1, 1].forEach((side) => [-0.6, 0, 0.6].forEach((y) => line([-0.4 + side * 0.8, 0.35 + y, -0.5], [-0.4 + side * 1.75, 0.35 + y * 1.8, -0.5], 9, 0.13, INK, wiggle)));
  },
  // release: a rocket lifting off
  () => {
    const fly = (o, t) => { o.p.multiplyScalar(0.82); o.s *= 0.82; o.p.y += Math.sin(t * 2) * 0.14 - 0.55; };
    span(26).forEach((level) => span(34).forEach((i) => {
      const a = (i / 34) * Math.PI * 2, y = -1.5 + level * 0.17;
      const window = level > 14 && level < 21 && Math.cos(a - Math.PI / 2) > 0.86;
      vox(Math.cos(a) * 0.95, y, Math.sin(a) * 0.95, 0.165, window ? BLUE : level % 9 === 4 ? ORANGE : PAPER, fly);
    }));
    span(10).forEach((level) => span(32 - level * 3).forEach((i) => {
      const r = 0.95 * (1 - level / 10.5), a = (i / (32 - level * 3)) * Math.PI * 2;
      vox(Math.cos(a) * r, 2.92 + level * 0.17, Math.sin(a) * r, 0.165, ORANGE, fly);
    }));
    span(3).forEach((n) => grid(7, 10, (x, y) => {
      if (y > 9 - x) return;
      const a = (n / 3) * Math.PI * 2 + 0.5, r = 1.1 + x * 0.17;
      vox(Math.cos(a) * r, -1.7 + y * 0.17, Math.sin(a) * r, 0.165, ORANGE, fly);
    }));
    span(260).forEach((i) => vox(0, 0, 0, 0.16, i % 3 ? ORANGE : GOLD, (o, t) => {
      const k = (t * 1.3 + i * 0.618) % 1, a = i * 2.4, r = (0.55 - k * 0.3) * ((i % 7) / 7 + 0.3) + k * k * 0.7;
      o.p.set(Math.cos(a) * r, -2.2 - k * 1.6, Math.sin(a) * r);
      o.s = 0.24 * (1 - k);
    }));
  },
  // backend: a rack with blinking lights
  () => {
    span(4).forEach((n) => {
      const y = (1.5 - n) * 1.25;
      shell(22, 5, 9, 0.19, 0, y, 0, (x, level, z) => (z === 8 && level === 2 && x > 11 && x < 20 ? STEEL : INK));
      span(6).forEach((i) => vox(-1.75 + i * 0.3, y, 0.9, 0.17, i < 2 ? GREEN : BLUE, (o, t) => { o.s *= Math.sin(t * 5 + i * 3.7 + n * 2) > 0.1 ? 1.25 : 0.35; }));
    });
  },
  // teaching: a graduation cap over a stack of books
  () => {
    const float = bob(1.3, 0.18);
    grid(24, 24, (x, z, px, pz) => vox(px * 0.19, 1.45, pz * 0.19, 0.175, INK, float));
    span(5).forEach((level) => span(40).forEach((i) => {
      const a = (i / 40) * Math.PI * 2;
      vox(Math.cos(a) * 1.15, 1.25 - level * 0.18, Math.sin(a) * 1.15, 0.17, INK, float);
    }));
    line([0, 1.65, 0], [2.1, 1.65, 1.2], 14, 0.13, GOLD, float);
    line([2.2, 1.55, 1.3], [2.3, 0.3, 1.4], 11, 0.13, GOLD, float);
    sphere(40, 0.28, 2.3, 0.1, 1.4, 0.13, GOLD, float);
    [[BLUE, 0], [ORANGE, 1], [GREEN, 2]].forEach(([c, n]) => shell(19 - n * 2, 3, 12, 0.19, (n - 1) * 0.25, -2.7 + n * 0.62, 0,
      (x, level, z) => (level === 1 && (z === 11 || x === 18 - n * 2) ? PAPER : c)));
  },
];

// build every shape once; spare blocks drift around as dust, extra ones are thinned out evenly
const dust = (i) => ({ x: 0, y: 0, z: 0, s: i % 3 ? 0 : 0.035, c: SOFT, f: (o, t) => {
  const a = i * 2.39996 + t * (0.04 + (i % 5) * 0.012), r = 4.4 + ((i * 0.618) % 1) * 2.4;
  o.p.set(Math.cos(a) * r, Math.sin(i * 7.13) * 3.8 + Math.sin(t * 0.5 + i) * 0.2, Math.sin(a) * r);
} });
const fill = (build, spare) => {
  list = [];
  build();
  const step = Math.max(1, list.length / N);
  return Array.from({ length: N }, (_, i) => (i * step < list.length ? list[Math.floor(i * step)] : spare(i)));
};
const shapes = SHAPES.map((build) => fill(build, dust));

// the finale: the blocks rebuild the journey's phone, same size and screenshot
const { chapters } = await makeScreens();
const pixels = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
pixels.canvas.width = 24;
pixels.canvas.height = 52;
pixels.drawImage(chapters[0].userData.canvas, 0, 0, 720, 1560, 0, 0, 24, 52);
const rgb = pixels.getImageData(0, 0, 24, 52).data;
const inside = (x, y, w, h, r) => Math.hypot(Math.max(Math.abs(x) - w / 2 + r, 0), Math.max(Math.abs(y) - h / 2 + r, 0)) <= r && Math.abs(x) <= w / 2 && Math.abs(y) <= h / 2;
const TITANIUM = col(0xa8968a), BACK = col(0x2a201c);
const phoneBlocks = fill(() => {
  grid(26, 54, (x, y, px, py) => {
    const X = px * 0.075, Y = py * 0.075;
    if (!inside(X, Y, 1.95, 4.05, 0.31)) return;
    if (inside(X, Y, 1.8, 3.9, 0.22) && x > 0 && x < 25 && y > 0 && y < 53) {
      const k = ((52 - y) * 24 + x - 1) * 4;
      vox(X, Y, 0.08, 0.074, new THREE.Color().setRGB(rgb[k] / 255, rgb[k + 1] / 255, rgb[k + 2] / 255, THREE.SRGBColorSpace));
    } else [-0.045, 0.045].forEach((z) => vox(X, Y, z, 0.074, TITANIUM));
  });
  grid(12, 26, (x, y, px, py) => {
    const X = px * 0.15, Y = py * 0.15;
    if (inside(X, Y, 1.8, 3.9, 0.22)) vox(X, Y, -0.08, 0.148, BACK);
  });
  [[0.62, 1.58], [0.62, 1.14], [0.2, 1.36]].forEach(([x, y]) => sphere(14, 0.11, x, y, -0.17, 0.085, INK));
}, () => ({ x: 0, y: 0, z: 0, s: 0, c: TITANIUM }));

const swarm = new THREE.InstancedMesh(new RoundedBoxGeometry(1, 1, 1, 1, 0.14), new THREE.MeshStandardMaterial({ metalness: 0.45, roughness: 0.28 }), N);
swarm.frustumCulled = false;
const rig = new THREE.Group();
rig.add(swarm);
scene.add(rig);

let area, half, view;
const resize = () => {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  // the part of the screen the shapes sit in
  const narrow = innerWidth <= 820;
  area = narrow ? { w, h: h - 520, x: w / 2, y: 150 + (h - 520) / 2 } : { w: w * 0.72, h, x: w * 0.54, y: h / 2 };
  half = Math.max(4.2, 3.6 / (area.w / area.h)) * (h / area.h);
  camera.position.z = half / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  view = { w, h };
};
new ResizeObserver(resize).observe(canvas);
resize();

let turn = 0, down = null, mx = 0, my = 0;
canvas.addEventListener('pointerdown', (e) => { down = e.clientX; canvas.setPointerCapture(e.pointerId); });
canvas.addEventListener('pointermove', (e) => { if (down !== null) { turn += (e.clientX - down) * 0.008; down = e.clientX; } });
for (const ev of ['pointerup', 'pointercancel']) canvas.addEventListener(ev, () => { down = null; });
addEventListener('pointermove', (e) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; });

const ease = (v) => { v = Math.min(1, Math.max(0, v)); return v * v * (3 - 2 * v); };
// scroll, in screens: 2 for the phone to break into the first shape, 7 through the services,
// 2 to rebuild the phone, 1 to hand over to the journey
const reach = () => innerHeight * 7;
const scrolled = () => -track.getBoundingClientRect().top;
// how much of a phone the swarm is: 1 on the way in, 0 through the services, 1 again on the way out
const unit01 = (v) => Math.min(1, Math.max(0, v));
const asPhone = () => {
  const s = scrolled() / innerHeight;
  return Math.max(1 - unit01((s - 0.2) / 1.8), unit01((s - 9) / 2));
};
const pin = track.querySelector('.pin');
const chrome = [...pin.querySelectorAll('header, .svcs, .index')];
const PAPERBG = col(0xf4f4f2), BLACKBG = col(0x050505), bg = new THREE.Color();
const last = shapes.length - 1;
const target = () => {
  const raw = Math.min(1, Math.max(0, (scrolled() - innerHeight * 2) / reach())) * last;
  const i = Math.min(last - 1, Math.floor(raw));
  return i + ease((raw - i - 0.2) / 0.6);
};
tabs.forEach((b, i) => b.addEventListener('click', () => scrollTo({ top: scrollY + track.getBoundingClientRect().top + innerHeight * 2 + (reach() * i) / last, behavior: 'smooth' })));

// how each shape is held: [yaw, pitch, swing]
const POSE = [[-0.3, 0.04, 0.3], [0, 0.2, 3], [0.6, 0.6, 0.4], [-0.25, 0.1, 0.35], [0.75, 0.55, 0.35],
  [0.75, 0.38, 0.3], [-0.15, 0.08, 0.3], [0, 0.05, 1.2], [-0.5, 0.2, 0.35], [0.45, 0.3, 0.4]];
const make = () => ({ p: new THREE.Vector3(), s: 0, c: INK });
const a = make(), b = make(), m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), axis = new THREE.Vector3(0.6, 0.8, 0), c = new THREE.Color();
const read = (v, o, t) => { o.p.set(v.x, v.y, v.z); o.s = v.s; o.c = v.c; v.f?.(o, t); };

let p = target(), x = asPhone(), active = -1, before = 0;
const frame = (time) => {
  const goal = target();
  const glide = still ? 1 : 1 - Math.exp(-Math.min(time - before, 100) / 160);
  p += (goal - p) * glide;
  const shape = asPhone();
  x += (shape - x) * glide;
  if (Math.abs(shape - x) < 0.001) x = shape;
  before = time;
  const t = still ? 2 : time / 1000;
  const front = Math.round(p);
  if (front !== active) {
    active = front;
    items.forEach((el, i) => el.classList.toggle('on', i === front));
    tabs.forEach((el, i) => el.classList.toggle('on', i === front));
  }

  const from = Math.min(last - 1, Math.floor(p)), mix = p - from;
  for (let i = 0; i < N; i++) {
    const delay = ((i * 0.618) % 1) * 0.45, k = ease((mix - delay) / 0.55);
    read(shapes[from][i], a, t);
    q.identity();
    c.copy(a.c);
    if (k > 0) {
      read(shapes[from + 1][i], b, t);
      a.p.lerp(b.p, k);
      a.s += (b.s - a.s) * k;
      c.lerp(b.c, k);
      // blocks fly out on an arc between shapes
      const arc = Math.sin(k * Math.PI);
      a.p.x += Math.sin(i * 12.9) * arc * 1.8;
      a.p.z += Math.cos(i * 7.3) * arc * 2.2;
      q.setFromAxisAngle(axis, arc * 3);
    }
    if (x > 0) {
      // blow apart, then each block flies home into the phone
      const out = 1 - (1 - Math.min(1, x / 0.38)) ** 3, home = ease((x - 0.38 - delay * 0.6) / 0.35);
      const up = 1 - (2 * (i + 0.5)) / N, ring = Math.sqrt(1 - up * up), turnBy = i * 2.39996, far = 3 + ((i * 0.618) % 1) * 6;
      a.p.x += Math.cos(turnBy) * ring * far * out;
      a.p.y += up * far * out;
      a.p.z += Math.sin(turnBy) * ring * far * 0.7 * out;
      const end = phoneBlocks[i];
      b.p.set(end.x, end.y, end.z);
      a.p.lerp(b.p, home);
      a.s += (end.s - a.s) * home;
      c.lerp(end.c, home);
      q.setFromAxisAngle(axis, out * (1 - home) * (4 + (i % 5)));
    }
    swarm.setMatrixAt(i, m.compose(a.p, q, s.setScalar(a.s)));
    swarm.setColorAt(i, c);
  }
  swarm.instanceMatrix.needsUpdate = true;
  swarm.instanceColor.needsUpdate = true;

  const held = (n) => { const [yaw, pitch, swing] = POSE[n]; return [yaw + Math.sin(t * 0.45) * swing, pitch]; };
  const [y0, x0] = held(from), [y1, x1] = held(from + 1);
  let rx = x0 + (x1 - x0) * mix + (still ? 0 : my * 0.2), ry = y0 + (y1 - y0) * mix + turn + (still ? 0 : mx * 0.3), rz = 0;

  // settle exactly where the journey's phone is, so one can fade into the other
  const e = ease((x - 0.3) / 0.65), phone = window.stagePose;
  rig.position.set(0, 0, 0);
  rig.scale.setScalar(1);
  if (e > 0 && phone) {
    const unit = (2 * half) / view.h;
    rig.position.set(((phone.w / 2) * (1 + phone.x) - view.w / 2) * unit * e, (view.h / 2 - (phone.ht / 2) * (1 - phone.y)) * unit * e, 0);
    rig.scale.setScalar(1 + ((phone.h * phone.ht * unit) / 4.03 - 1) * e);
    const round = Math.PI * 2, gap = ((((phone.ry - ry) % round) + round * 1.5) % round) - Math.PI;
    ry += (gap + round) * e;
    rx += (phone.rx - rx) * e;
    rz = phone.rz * e;
  }
  rig.rotation.set(rx, ry, rz);

  camera.setViewOffset(view.w, view.h, (view.w / 2 - area.x) * (1 - e), (view.h / 2 - area.y) * (1 - e), view.w, view.h);

  const words = 1 - ease(x / 0.25);
  chrome.forEach((el) => { el.style.opacity = words; el.style.visibility = words ? '' : 'hidden'; });
  const night = ease((x - 0.25) / 0.6);
  pin.style.backgroundColor = `#${bg.copy(PAPERBG).lerp(BLACKBG, night).getHexString()}`;
  track.dataset.theme = night > 0.5 ? 'black' : 'paper';
  // fades in over the real phone on the way in, and out to it on the way out
  const s01 = scrolled() / innerHeight;
  pin.style.opacity = Math.min(ease(s01 / 0.25), 1 - ease((s01 - 11) / 0.9));
  renderer.render(scene, camera);
};
new IntersectionObserver(([e]) => renderer.setAnimationLoop(e.isIntersecting ? frame : null)).observe(track);
