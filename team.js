// Hire one, get the team: five of the block character, who turn out to be one person.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { cube, SKIN, SHIRT, RIB, rnd, voxels, solid, se, tube, CELL, makeHead } from './character.js?v=3';

const section = document.querySelector('.team');
const canvas = document.getElementById('team');
const labels = [...section.querySelectorAll('.roles li')];
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v) => Math.min(1, Math.max(0, v));
const ease = (v) => v * v * (3 - 2 * v);
const mix = THREE.MathUtils.lerp;
const flat = new THREE.BoxGeometry(1, 1, 1);

// plain boxes [x, y, z, w, h, d, colour] for the things each one holds up
const thing = (parts) => {
  const g = new THREE.Group();
  parts.forEach(([x, y, z, w, h, d, color]) => {
    const m = new THREE.Mesh(cube, new THREE.MeshStandardMaterial({ color, roughness: 0.3, metalness: 0.35 }));
    m.position.set(x, y, z);
    m.scale.set(w, h, d);
    g.add(m);
  });
  return g;
};
const W = 0xf3f3f6, K = 0x0b0c10;
const PROPS = {
  design: (c) => [[0, 0, 0, 11, 8, 1.2, W], [-2.6, 1.2, 0.9, 3.4, 3.4, 1, c], [2.2, 1.8, 0.9, 4, 1.2, 1, K], [2.2, -0.4, 0.9, 4, 1.2, 1, K], [0, -2.4, 0.9, 8.6, 1.2, 1, c]],
  mobile: (c) => [[0, 0, 0, 6.4, 11, 1.4, W], [0, 0.2, 0.9, 5.2, 9, 0.8, K], [0, 2.4, 1.5, 3.8, 2.4, 0.6, c], [0, -0.8, 1.5, 3.8, 1, 0.6, W], [0, -2.6, 1.5, 3.8, 1, 0.6, W]],
  backend: (c) => [-3.2, 0, 3.2].flatMap((y) => [[0, y, 0, 10, 2.6, 6, K], [-3.4, y, 3.1, 1, 1, 0.6, c], [-1.6, y, 3.1, 1, 1, 0.6, W], [2.4, y, 3.1, 3.6, 0.6, 0.6, W]]),
  web: (c) => [[0, 0, 0, 13, 9, 1.2, K], [0, 3.6, 0.8, 13, 1.8, 0.8, W], [-5.2, 3.6, 1.4, 0.9, 0.9, 0.6, c], [-3.6, 3.6, 1.4, 0.9, 0.9, 0.6, K], [-3, -1, 0.9, 5, 5, 0.6, c], [2.8, 0.4, 0.9, 4.6, 1, 0.6, W], [2.8, -1.4, 0.9, 4.6, 1, 0.6, W], [2.8, -3.2, 0.9, 4.6, 1, 0.6, W]],
  launch: (c) => [[0, 0, 0, 4.4, 8, 4.4, W], [0, 5, 0, 3, 2.2, 3, c], [0, 6.8, 0, 1.4, 1.6, 1.4, c], [0, 1, 2.3, 2.2, 2.2, 0.8, K], [-3, -3, 0, 1.8, 3.6, 1.6, c], [3, -3, 0, 1.8, 3.6, 1.6, c], [0, -5.2, 0, 2.6, 2, 2.6, 0xffa033], [0, -6.8, 0, 1.4, 1.6, 1.4, 0xffd766]],
};

// the standing figure, origin between the shoes, in whatever colour jumper
const figure = (head, shirt, ribbed) => {
  const rig = new THREE.Group(), body = new THREE.Group();
  rig.add(body);
  const knit = (x) => (Math.round(x / CELL) % 2 ? shirt : ribbed);
  const denim = (x, y, z) => (rnd(x, y, z) > 0.72 ? 0x6285ad : rnd(z, x, y) > 0.5 ? 0x46688f : 0x3b5a80);
  const box = (hw, y0, y1, hd) => solid([-hw, y0, -hd], [hw + 0.01, y1 + 0.01, hd + 0.01],
    (x, y, z) => Math.abs(x) <= hw + 0.01 && y >= y0 - 0.01 && y <= y1 + 0.01 && Math.abs(z) <= hd + 0.01, denim);
  voxels([
    ...solid([-8, 15, -5], [8, 30, 5], (x, y, z) => se(x, y - 22.5, z, 4.6 + Math.max(0, y - 18) * 0.15, 8.2, 2.9, 3.2), knit),
    ...solid([-4, 29, -4], [4, 33, 4], (x, y, z) => y <= 33 && x * x + z * z <= 11, knit),
    ...box(4.65, 13.6, 18, 2.48),
  ], body);
  const face = head.clone();
  face.position.y = 30.5;
  body.add(face);
  const limb = (parent, x, y, parts) => {
    const g = new THREE.Group();
    g.position.set(x, y, 0);
    voxels(parts, g);
    parent.add(g);
    return g;
  };
  const arms = [-1, 1].map((side) => limb(body, side * 6.2, 28, [
    ...tube([0, 0, 0], [side * 2.2, -7, 0], 2.1, ribbed), ...tube([side * 2.2, -7, 0], [side * 2.6, -13, 1], 1.7, shirt), ...tube([side * 2.6, -14, 1], [side * 2.7, -15.6, 1.2], 1.4, SKIN),
  ]));
  const legs = [-1, 1].map((side) => {
    const hip = limb(body, side * 2.86, 15, box(1.86, -7.44, 0, 2.48));
    const knee = limb(hip, 0, -7, [
      ...box(1.86, -6.82, 0, 2.48),
      ...solid([-3, -9, -3], [3, -5, 6], (x, y, z) => se(x, y + 6.9, z - 1.3, 2.6, 1.9, 4, 2.6), (x, y) => (y < -7.8 ? W : 0x16171b)),
    ]);
    return { hip, knee };
  });
  return { rig, body, face, arms, legs };
};

const start = () => {
  section.classList.add('live');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.25));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene();
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  const key = new THREE.DirectionalLight(0xffe4cc, 1.7);
  key.position.set(2, 4, 5);
  const rim = new THREE.DirectionalLight(0x7f9bff, 2.2);
  rim.position.set(-5, 2, -2);
  scene.add(key, rim);
  const camera = new THREE.PerspectiveCamera(30, 1, 1, 2000);

  const { head, lips, cheeks } = makeHead();
  lips.scale.y *= 0.25;
  cheeks.forEach((c) => c.scale.setScalar(0.5));

  // a soft pool of light under each pair of shoes
  const sheet = document.createElement('canvas');
  sheet.width = sheet.height = 128;
  const ink = sheet.getContext('2d');
  const fade = ink.createRadialGradient(64, 64, 0, 64, 64, 64);
  fade.addColorStop(0, '#ffffffcc');
  fade.addColorStop(1, '#ffffff00');
  ink.fillStyle = fade;
  ink.fillRect(0, 0, 128, 128);
  const glow = new THREE.CanvasTexture(sheet);

  const team = labels.map((li, i) => {
    const color = new THREE.Color(li.dataset.color);
    const me = li.dataset.role === 'mobile'; // the one the others fold into
    const shirt = me ? SHIRT : color.getHex();
    const person = figure(head, shirt, me ? RIB : color.clone().multiplyScalar(0.82).getHex());
    // the copies are only on screen small: twelve triangles a cube is plenty
    if (!me) person.rig.traverse((o) => { if (o.isInstancedMesh) o.geometry = flat; });
    const prop = thing(PROPS[li.dataset.role](color.getHex()));
    const pool = new THREE.Mesh(new THREE.PlaneGeometry(26, 26), new THREE.MeshBasicMaterial({ map: glow, color, transparent: true, depthWrite: false, opacity: 0.4 }));
    pool.rotation.x = -Math.PI / 2;
    scene.add(person.rig, prop, pool);
    return { ...person, prop, pool, me, li, i };
  });
  // copies leave in this order, outer ones first
  const order = { design: 0, launch: 1, backend: 2, web: 3 };

  let narrow = false, wide = 0, high = 0, lookY = 44;
  const resize = () => {
    wide = canvas.clientWidth;
    high = canvas.clientHeight;
    renderer.setSize(wide, high, false);
    camera.aspect = wide / high;
    camera.updateProjectionMatrix();
    narrow = wide <= 820;
    const t = Math.tan(THREE.MathUtils.degToRad(15));
    const tall = narrow ? Math.max(195, 66 / camera.aspect) : Math.max(136, 150 / camera.aspect);
    lookY = narrow ? 36 : 53;
    const dist = tall / (2 * t);
    camera.position.set(0, lookY + dist * 0.12, dist);
    camera.lookAt(0, lookY, 0);
  };
  new ResizeObserver(resize).observe(canvas);
  resize();

  const spot = (i) => (narrow
    ? [[-21, 12], [0, 12], [21, 12], [-11, -46], [11, -46]][i]
    : [[-52, 0], [-26, 0], [0, 0], [26, 0], [52, 0]][i]);
  // "me" sits third in the row whatever order the list is in
  const seats = [0, 2, 1, 3, 4];
  const point = new THREE.Vector3();
  let u = null, frameId = 0;
  const frame = (time) => {
    frameId = requestAnimationFrame(frame);
    const t = time / 1000;
    const r = section.getBoundingClientRect();
    const target = clamp(-r.top / (r.height - innerHeight));
    u = u === null ? target : u + (target - u) * 0.12;

    const home = narrow ? [0, -18] : [0, 0];
    let joined = 0, pulse = 0;
    team.forEach((p) => {
      const at = spot(seats[p.i]);
      if (p.me) return;
      const n = order[p.li.dataset.role];
      const go = clamp((u - 0.14 - n * 0.14) / 0.2);
      const there = ease(go);
      const gone = clamp((go - 0.78) / 0.22);
      joined += gone;
      pulse += Math.sin(gone * Math.PI);
      const walking = go > 0 && go < 1 ? Math.min(1, Math.sin(go * Math.PI) * 2) : 0;
      const stride = Math.sin(there * 16) * walking;
      const x = mix(at[0], home[0], there), y = mix(at[1], home[1], there);
      p.rig.position.set(x, y, -go * 6);
      p.rig.scale.setScalar(Math.max(0.001, 1 - ease(gone)));
      p.rig.visible = gone < 1;
      p.body.rotation.y = walking * (at[0] < home[0] ? 1.1 : -1.1);
      p.body.position.y = Math.abs(stride) * 0.9 + Math.sin(t * 2 + p.i) * 0.3;
      p.face.rotation.y = -p.body.rotation.y * 0.35 + Math.sin(t * 1.2 + p.i * 2) * 0.12;
      p.legs.forEach(({ hip, knee }, side) => {
        const swing = stride * (side ? -0.6 : 0.6);
        hip.rotation.x = swing;
        knee.rotation.x = Math.max(0, -swing) * 0.9;
      });
      p.arms.forEach((arm, side) => {
        const out = side ? 1 : -1;
        arm.rotation.z = out * 0.1;
        // busy hands while standing, swinging while walking
        arm.rotation.x = walking ? -stride * out * 0.7 : -0.5 + Math.sin(t * 9 + side * Math.PI + p.i) * 0.18;
      });
      p.pool.position.set(x, y - 0.4, -go * 6);
      p.pool.material.opacity = 0.4 * (1 - gone);
      // their tool stays behind and circles the one who is left
      const front = narrow && at[1] < 0;
      const hx = at[0] + (front ? Math.sign(at[0]) * 19 : 0), hy = at[1] + (front ? 30 : narrow ? 56 : 60);
      const loop = ease(clamp((go - 0.6) / 0.4));
      const a = t * 0.6 + (n * Math.PI) / 2;
      const ring = narrow ? 24 : 34;
      p.prop.position.set(
        mix(hx, home[0] + Math.cos(a) * ring, loop),
        mix(hy, home[1] + (narrow ? 40 : 36) + Math.sin(a * 2) * 4 + (n % 2 ? 12 : -8), loop),
        mix(0, Math.sin(a) * 18, loop),
      );
      p.prop.position.y += Math.sin(t * 2 + p.i) * 0.8;
      p.prop.rotation.y = Math.sin(t * 0.9 + p.i) * 0.5;
      p.prop.scale.setScalar(narrow ? 0.75 : 1);
    });

    const me = team.find((p) => p.me);
    const all = ease(clamp((u - 0.78) / 0.16));
    const at = spot(seats[me.i]);
    const grow = ease(clamp((u - 0.14) / 0.6));
    const x = mix(at[0], home[0], grow), y = mix(at[1], home[1], grow);
    me.rig.position.set(x, y, 0);
    me.rig.scale.setScalar(1 + grow * (narrow ? 0.35 : 0.22) + pulse * 0.05);
    me.body.position.y = Math.sin(t * 2) * 0.3 + Math.abs(Math.sin(t * 5)) * 2 * all;
    me.face.rotation.y = Math.sin(t * 1.2) * 0.12;
    me.arms.forEach((arm, side) => {
      const out = side ? 1 : -1;
      arm.rotation.z = out * (0.1 + all * (2.5 + Math.sin(t * 8) * 0.18));
      arm.rotation.x = -0.4 * (1 - grow) + Math.sin(t * 9 + side * Math.PI) * 0.15 * (1 - grow);
    });
    me.pool.position.set(x, y - 0.4, 0);
    me.pool.scale.setScalar(1 + grow * 0.8);
    me.prop.position.set(x, mix(at[1] + (narrow ? 56 : 60), home[1] + (narrow ? 80 : 70), grow) + Math.sin(t * 2) * 0.8, 0);
    me.prop.rotation.y = Math.sin(t * 0.9) * 0.5;
    me.prop.scale.setScalar(narrow ? 0.75 : 1);

    // names under their feet, fading as each one folds in
    team.forEach((p) => {
      point.set(p.rig.position.x, p.rig.position.y - 3, p.rig.position.z).project(camera);
      p.li.style.translate = `${((point.x + 1) / 2) * wide}px ${((1 - point.y) / 2) * high}px`;
      p.li.style.opacity = p.me ? 1 - clamp((u - 0.14) / 0.1) : p.rig.visible ? clamp(p.rig.scale.x * 1.6 - 0.6) : 0;
    });
    section.classList.toggle('one', u > 0.8);
    section.querySelector('.tally b').textContent = 5 - Math.round(joined);
    renderer.render(scene, camera);
  };
  new IntersectionObserver(([e]) => {
    cancelAnimationFrame(frameId);
    u = null;
    if (e.isIntersecting) frameId = requestAnimationFrame(frame);
  }).observe(section);
};

// with reduced motion the plain list stays
if (!still) start();
