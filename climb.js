// Track record: the block character wakes up and climbs, one step for each milestone.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { cube, SKIN, SHIRT, RIB, rnd, voxels, solid, se, tube, CELL, makeHead } from './character.js?v=3';
import { build } from './blocks.js?v=2';

const section = document.querySelector('.record');
const canvas = document.getElementById('climb');
const facts = [...section.querySelectorAll('li')].map((li) => ({
  title: li.querySelector('h3').textContent,
  lines: li.querySelector('p').innerHTML.split(/<br\s*\/?>/i),
  year: li.querySelector('span').textContent,
  model: li.dataset.model,
  colour: li.dataset.color,
}));
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const N = facts.length, STEP = 44, RISE = 12, DEPTH = 26, BOTTOM = -44;
const clamp = (v) => Math.min(1, Math.max(0, v));
const ease = (v) => v * v * (3 - 2 * v);

const start = () => {
  section.classList.add('live');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x050505);
  scene.fog = new THREE.Fog(0x050505, 200, 500);
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  const key = new THREE.DirectionalLight(0xffe4cc, 1.7);
  key.position.set(2, 4, 5);
  const rim = new THREE.DirectionalLight(0x7f9bff, 2.2);
  rim.position.set(-5, 2, -2);
  scene.add(key, rim);
  const camera = new THREE.PerspectiveCamera(30, 1, 1, 2000);

  // ---- the staircase ----
  const BLOCK = 4;
  const bricks = [];
  const column = (x0, x1, top, colour) => {
    for (let x = x0 + BLOCK / 2; x < x1; x += BLOCK) for (let y = top - BLOCK / 2; y > BOTTOM; y -= BLOCK) for (let z = -DEPTH / 2 + BLOCK / 2; z < DEPTH / 2; z += BLOCK) {
      const lid = y > top - BLOCK, shell = lid || x < x0 + BLOCK || x > x1 - BLOCK || z > DEPTH / 2 - BLOCK;
      if (shell) bricks.push([x, y, z, lid ? colour : rnd(x, y, z) > 0.8 ? 0x1d1f26 : 0x141519]);
    }
  };
  column(-72, -0.5, 0, 0x3a3d47);
  facts.forEach((f, i) => column(i * STEP, (i + 1) * STEP - 0.5, (i + 1) * RISE, new THREE.Color(f.colour).getHex()));
  const stairs = new THREE.InstancedMesh(cube, new THREE.MeshStandardMaterial({ roughness: 0.45, metalness: 0.15 }), bricks.length);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3().setScalar(BLOCK * 0.95), c = new THREE.Color();
  bricks.forEach(([x, y, z, colour], i) => {
    stairs.setMatrixAt(i, m.compose(p.set(x, y, z), q, s));
    stairs.setColorAt(i, c.set(colour));
  });
  stairs.frustumCulled = false;
  scene.add(stairs);

  // the words, painted on the face of each step
  const font = getComputedStyle(document.body).fontFamily;
  const props = facts.map((f, i) => {
    const sheet = document.createElement('canvas');
    sheet.width = 800;
    sheet.height = 440;
    const ink = sheet.getContext('2d');
    const write = (text, y, size, weight, colour) => {
      ink.font = `${weight} ${size}px ${font}`;
      ink.fillStyle = colour;
      const wide = ink.measureText(text).width;
      if (wide > 760) ink.font = `${weight} ${(size * 760) / wide}px ${font}`;
      if (document.documentElement.lang === 'ar') { ink.direction = 'rtl'; ink.textAlign = 'right'; ink.fillText(text, 780, y); } else ink.fillText(text, 20, y);
    };
    write(f.year, 56, 44, 600, f.colour);
    write(f.title, 176, 124, 600, '#ffffff');
    f.lines.forEach((line, j) => write(line, 262 + j * 66, 52, 400, j ? '#ffffff' : '#a8a9b2'));
    const map = new THREE.CanvasTexture(sheet);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const board = new THREE.Mesh(new THREE.PlaneGeometry(40, 22), new THREE.MeshBasicMaterial({ map, transparent: true, toneMapped: false }));
    board.position.set(i * STEP + STEP / 2, (i + 1) * RISE - 16, DEPTH / 2 + 0.6);
    scene.add(board);
    const prop = build(f.model);
    prop.mesh.scale.setScalar(0.62);
    prop.mesh.position.set(i * STEP + STEP * 0.76, (i + 1) * RISE + 9, -6);
    prop.mesh.visible = false;
    scene.add(prop.mesh);
    return { ...prop, burst: 1 };
  });

  // ---- the same person, on their feet: origin between the shoes ----
  const rig = new THREE.Group(), body = new THREE.Group();
  rig.add(body);
  scene.add(rig);
  const knit = (x) => (Math.round(x / CELL) % 2 ? SHIRT : RIB);
  const denim = (x, y, z) => (rnd(x, y, z) > 0.72 ? 0x6285ad : rnd(z, x, y) > 0.5 ? 0x46688f : 0x3b5a80);
  // straight-cut jeans: plain boxes, no rounding
  const box = (hw, y0, y1, hd, color) => solid([-hw, y0, -hd], [hw + 0.01, y1 + 0.01, hd + 0.01],
    (x, y, z) => Math.abs(x) <= hw + 0.01 && y >= y0 - 0.01 && y <= y1 + 0.01 && Math.abs(z) <= hd + 0.01, color);
  voxels([
    ...solid([-8, 15, -5], [8, 30, 5], (x, y, z) => se(x, y - 22.5, z, 4.6 + Math.max(0, y - 18) * 0.15, 8.2, 2.9, 3.2), knit),
    ...solid([-4, 29, -4], [4, 33, 4], (x, y, z) => y <= 33 && x * x + z * z <= 11, knit),
    ...box(4.65, 13.6, 18, 2.48, denim),
  ], body);
  const { head, cheeks, lips } = makeHead();
  lips.scale.y *= 0.25;
  const headset = head.getObjectsByProperty('name', 'headset');
  head.position.y = 30.5;
  cheeks.forEach((ch) => ch.scale.setScalar(0.5));
  body.add(head);
  const limb = (parent, x, y, parts) => {
    const g = new THREE.Group();
    g.position.set(x, y, 0);
    voxels(parts, g);
    parent.add(g);
    return g;
  };
  const arms = [-1, 1].map((side) => limb(body, side * 6.2, 28, [
    ...tube([0, 0, 0], [side * 2.2, -7, 0], 2.1, RIB), ...tube([side * 2.2, -7, 0], [side * 2.6, -13, 1], 1.7, SHIRT), ...tube([side * 2.6, -14, 1], [side * 2.7, -15.6, 1.2], 1.4, SKIN),
  ]));
  const legs = [-1, 1].map((side) => {
    const hip = limb(body, side * 2.86, 15, box(1.86, -7.44, 0, 2.48, denim));
    const knee = limb(hip, 0, -7, [
      ...box(1.86, -6.82, 0, 2.48, denim),
      ...solid([-3, -9, -3], [3, -5, 6], (x, y, z) => se(x, y + 6.9, z - 1.3, 2.6, 1.9, 4, 2.6), (x, y) => (y < -7.8 ? 0xf3f3f6 : 0x16171b)),
    ]);
    return { hip, knee };
  });

  // asleep before the climb
  const zed = document.createElement('canvas');
  zed.width = zed.height = 64;
  const pen = zed.getContext('2d');
  pen.font = `700 56px ${font}`;
  pen.textAlign = 'center';
  pen.textBaseline = 'middle';
  pen.fillStyle = '#fff';
  pen.fillText('z', 32, 30);
  const map = new THREE.CanvasTexture(zed);
  const zs = [0, 1, 2].map(() => new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthTest: false })));
  scene.add(...zs);

  let narrow = false, dist = 200;
  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    narrow = w <= 820;
    const t = Math.tan(THREE.MathUtils.degToRad(15));
    dist = Math.max(104 / (2 * t), (narrow ? 52 : 112) / (2 * t * camera.aspect));
    scene.fog.near = dist * 1.05;
    scene.fog.far = dist * 2.1;
  };
  new ResizeObserver(resize).observe(canvas);
  resize();

  const spot = (i) => (i < 0 ? { x: -22, y: 0 } : { x: i * STEP + STEP / 2 - 6, y: (i + 1) * RISE });
  const look = new THREE.Vector3(), want = new THREE.Vector3();
  let u = 0, first = true;
  const frame = (time) => {
    const t = time / 1000;
    const r = section.getBoundingClientRect();
    const target = clamp(-r.top / (r.height - innerHeight)) * (N + 1);
    u = first ? target : u + (target - u) * 0.09;

    // half a unit to wake, then one unit per step: walk, jump, stand
    const i = Math.min(N - 1, Math.max(0, Math.floor(u - 0.5)));
    const f = clamp((u - 0.5 - i) / 0.65);
    const a = spot(i - 1), b = spot(i);
    const air = clamp((f - 0.45) / 0.4);
    const x = a.x + (b.x - a.x) * ease(f);
    const y = a.y + (b.y - a.y) * ease(air) + Math.sin(air * Math.PI) * 9;
    const lie = 1 - ease(clamp((u - 0.12) / 0.4));
    const walk = clamp(f * 6) * clamp((1 - f) * 6);
    const jump = Math.sin(air * Math.PI);
    const cheer = ease(clamp((u - N - 0.3) / 0.4));
    const stride = Math.sin((x + 22) * 0.36) * walk * (1 - jump);

    rig.position.set(x + lie * 24, y + lie * 9, 0);
    rig.rotation.z = lie * (Math.PI / 2);
    body.rotation.y = (0.18 + walk * 1.05) * (1 - lie);
    body.position.y = Math.abs(stride) * 0.9 + Math.sin(t * 2) * 0.25;
    headset.forEach((part) => { part.visible = lie < 0.5; });
    head.rotation.set(Math.sin(t * 1.3) * 0.03, -body.rotation.y * 0.35, lie * -0.2);
    legs.forEach(({ hip, knee }, side) => {
      const swing = stride * (side ? -0.7 : 0.7);
      hip.rotation.x = swing - jump * (side ? 0.5 : 0.95);
      hip.rotation.z = lie * (side ? 0.3 : 0.55);
      knee.rotation.z = -lie * (side ? 0.5 : 0.95);
      knee.rotation.x = Math.max(0, -swing) * 0.9 + jump * 1.2;
    });
    // a wave on arrival, both arms up at the top
    const hello = f >= 1 ? Math.sin(Math.PI * clamp((u - 0.5 - i - 0.65) / 0.35)) : 0;
    arms.forEach((arm, side) => {
      const out = side ? 1 : -1;
      arm.rotation.x = -stride * out * 0.7 - jump * 1.4;
      arm.rotation.z = out * (lie * 2.75 + 0.08 + jump * 0.6 + cheer * (2.5 + Math.sin(t * 8) * 0.2) + (side ? hello * (2.3 + Math.sin(t * 10) * 0.3) * (1 - cheer) : 0));
    });
    if (cheer > 0) rig.position.y += Math.abs(Math.sin(t * 5)) * 3 * cheer;

    zs.forEach((z, k) => {
      const life = (t * 0.35 + k / 3) % 1;
      z.visible = lie > 0.6;
      z.position.set(rig.position.x - 44 + life * 10, 20 + life * 16, 6);
      z.scale.setScalar(4 + life * 5);
      z.material.opacity = Math.sin(life * Math.PI);
    });

    // each prop gathers itself when they arrive on its step
    props.forEach((prop, k) => {
      const here = u > k + 0.95;
      prop.burst += ((here ? 0 : 1) - prop.burst) * 0.07;
      prop.mesh.visible = prop.burst < 0.97;
      if (!prop.mesh.visible) return;
      prop.pose(prop.burst < 0.004 ? 0 : prop.burst, t);
      prop.mesh.rotation.y = Math.sin(t * 0.8 + k) * 0.55;
      prop.mesh.position.y = (k + 1) * RISE + 9 + Math.sin(t * 1.5 + k) * 0.8;
    });

    // the camera keeps them company, a little ahead
    const centre = a.x + 6 + (b.x - a.x) * ease(f);
    want.set(narrow ? centre + lie * 6 : x + 12 - lie * 4, y + 13, 0);
    look.lerp(want, first ? 1 : 0.1);
    first = false;
    camera.position.set(look.x - dist * 0.14, look.y + dist * 0.14, dist);
    camera.lookAt(look);
    renderer.render(scene, camera);
  };
  new IntersectionObserver(([e]) => {
    renderer.setAnimationLoop(e.isIntersecting ? frame : null);
    if (!e.isIntersecting) first = true;
  }).observe(section);
};

// with reduced motion the plain list stays
if (!still) Promise.all(['400', '600', '800'].map((w) => document.fonts.load(`${w} 40px ${getComputedStyle(document.body).fontFamily}`))).catch(() => {}).then(() => document.fonts.ready).then(start);
