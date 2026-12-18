// About: a block-built Tohamy blows the paragraph out, two words to a balloon.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { CELL, rnd, SKIN, BEARD, SHIRT, RIB, voxels, solid, se, tube, makeHead } from './character.js?v=3';

const section = document.querySelector('.manifesto');
const canvas = document.getElementById('blow');
const copy = section.querySelector('[data-words]');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const words = [...copy.querySelectorAll('span')];
const pairs = words.reduce((all, w, i) => (i % 2 ? all[all.length - 1].push(w) : all.push([w]), all), []);

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
const scene = new THREE.Scene();
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
const key = new THREE.DirectionalLight(0xffe4cc, 1.8);
key.position.set(2, 3, 4);
const rim = new THREE.DirectionalLight(0x7f9bff, 2.6);
rim.position.set(-4, 2, -2);
scene.add(key, rim);
// one unit is one screen pixel, origin bottom left, so balloons can aim at the words
const camera = new THREE.OrthographicCamera(0, 1, 1, 0, -3000, 3000);
camera.position.z = 1000;

// ---- the character, built from small blocks (units; origin at the base of the neck) ----
const man = new THREE.Group();
const { head, cheeks, lips, HY, MOUTH } = makeHead();
scene.add(man);
man.add(head);

// shoulders and turtleneck
voxels([
  ...solid([-11, -13, -6], [11, 1.2, 6], (x, y, z) => y <= 1.2 && se(x, Math.max(0, y + 6), z, 10.5, 7.4, 5.4, 2.6), (x) => (Math.round(x / CELL) % 2 ? SHIRT : RIB)),
  ...solid([-4, 0, -4], [4, 3.6, 4], (x, y, z) => y <= 3.6 && x * x + z * z <= 14, (x, y) => (Math.round(y / CELL) % 2 ? SHIRT : RIB)),
], man);
voxels(solid([-3, 3, -3], [3, 6, 3], (x, y, z) => x * x + z * z <= 8, SKIN), man);

// one raised hand, pinching the balloon's neck
const arm = voxels([...tube([9, -3, 0.5], [11.5, -9, 4], 2.1, SHIRT), ...tube([11.5, -9, 4], [4.6, 3.6, 8.2], 1.7, SHIRT)], man);
voxels([...tube([4.6, 3.6, 8.2], [2.2, 5.8, 8.4], 1.25, SKIN), ...tube([2.4, 5.8, 8.4], [0.7, 6.8, 7.6], 0.5, SKIN), ...tube([2.8, 4.6, 8.4], [0.8, 5.9, 7.8], 0.5, SKIN)], man);

// ---- the same person, whole, asleep on their side along the bottom edge ----
// head to the left on both hands pressed together, one elbow out below, long straight legs
const sleeper = new THREE.Group(), lying = new THREE.Group(), chest = new THREE.Group();
sleeper.add(lying);
lying.position.set(-28, -9, 0); // tumbles about its middle
lying.add(chest);
const knit = (x) => (Math.round(x / CELL) % 2 ? SHIRT : RIB);
const denim = (x, y, z) => (rnd(x, y, z) > 0.72 ? 0x6285ad : rnd(z, x, y) > 0.5 ? 0x46688f : 0x3b5a80);
voxels([
  // t-shirt: broad at the shoulders, narrowing to the waist
  ...solid([6, 1, -6], [31, 18, 6], (x, y, z) => {
    const k = Math.min(1, Math.max(0, (x - 9) / 20));
    return se(x - 18.5, y - (10.4 - k * 1.2), z, 12.5, 7.4 - k * 1.3, 4.8, 3.4);
  }, knit),
], chest);
// neck
voxels(tube([5, 10.2, 0], [9, 10.4, 0], 2.8, SKIN), chest);
// upper arm: sleeve, elbow forward, forearm back to the cheek
voxels(tube([9.5, 14.2, 3.5], [12, 13, 5.5], 2.7, RIB), lying);
voxels([...tube([12, 13, 5.5], [13.5, 10.8, 6.8], 1.9, SKIN), ...tube([13.5, 10.8, 6.8], [3.5, 6.4, 7.6], 1.6, SKIN), ...tube([3.5, 6.4, 7.6], [-1.6, 5.6, 7.6], 1.15, SKIN)], lying);
// lower arm: elbow resting out on the edge, forearm coming back under the head
voxels(tube([10.5, 7.5, 1], [11.8, 5, 3], 2.6, RIB), lying);
voxels([...tube([11.8, 5, 3], [15.5, 1.6, 4.5], 1.9, SKIN), ...tube([15.5, 1.6, 4.5], [4.5, 3.9, 6.2], 1.6, SKIN), ...tube([4.5, 3.9, 6.2], [-2, 3.7, 6.8], 1.15, SKIN)], lying);
// jeans, one leg over the other, ankles cuffed
voxels([
  ...solid([29, 1, -6], [38, 17, 6], (x, y, z) => se(x - 33.5, y - 9.2, z, 4.4, 6, 4.5, 3), denim),
  ...tube([34, 11.4, -1.5], [47, 9.6, -1.5], 2.9, denim), ...tube([47, 9.6, -1.5], [59, 8.6, -1.5], 2.1, denim),
  ...tube([34, 6.2, 2], [47, 4.8, 2], 3, denim), ...tube([47, 4.8, 2], [61, 3.4, 2], 2.2, denim),
  ...tube([58, 8.7, -1.5], [59.4, 8.55, -1.5], 2.3, 0x2c4564), ...tube([60, 3.5, 2], [61.4, 3.35, 2], 2.4, 0x2c4564),
], lying);
// bare feet and toes
voxels([[60.5, 8.7, -1.5], [62.5, 3.5, 2]].flatMap(([x0, y0, z0]) => [
  ...tube([x0, y0, z0], [x0 + 3.4, y0, z0], 1.5, SKIN),
  ...tube([x0 + 3.4, y0, z0], [x0 + 4.4, y0 + 1.2, z0], 1.2, SKIN),
  ...[0, 1, 2].flatMap((i) => tube([x0 + 4.8, y0 - 0.6 + i * 1.1, z0 + 0.4], [x0 + 5.4, y0 - 0.6 + i * 1.1, z0 + 0.4], 0.5, 0xc98e66)),
]), lying);
// their own head, cheek down on the forearm
const pillow = new THREE.Group(), dozing = head.clone();
pillow.position.set(0.5, 11, 0);
pillow.rotation.set(0, 0, Math.PI / 2 + 0.1); // crown to the left, face to us
dozing.position.set(0, -HY, 0);
dozing.rotation.set(0, 0, 0);
pillow.add(dozing);
// asleep: headset off, eyes shut
dozing.children.filter((c) => c.name === 'headset').forEach((c) => dozing.remove(c));
voxels([-1, 1].flatMap((side) => [
  ...tube([side * 1.3, 12.3, 5.9], [side * 2.4, 11.9, 6], 0.32, 0x2a170d), ...tube([side * 2.4, 11.9, 6], [side * 3.5, 12.3, 5.6], 0.32, 0x2a170d),
  ...tube([side * 1.3, 13.6, 5.9], [side * 3.7, 13.8, 5.5], 0.42, BEARD),
]), dozing);
lying.add(pillow);
const snoring = dozing.children.find((c) => c.geometry?.type === 'TorusGeometry');
dozing.children.filter((c) => c.isGroup).forEach((c) => c.scale.setScalar(0.55));
sleeper.visible = false;
scene.add(sleeper);

// ---- balloons ----
const COLOURS = [0xff5a4a, 0x4b6bff, 0x23c983, 0xffbd38, 0xff8226, 0xb569ff];
const body = new THREE.SphereGeometry(1, 40, 28);
body.scale(1, 1.18, 1);
body.translate(0, 1.3, 0);
const knot = new THREE.ConeGeometry(0.16, 0.24, 16);
knot.translate(0, 0.08, 0);
const balloons = pairs.map((pair, i) => {
  const material = new THREE.MeshPhysicalMaterial({ color: COLOURS[i % COLOURS.length], roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.08 });
  const b = new THREE.Group();
  b.add(new THREE.Mesh(body, material), new THREE.Mesh(knot, material));
  b.visible = false;
  scene.add(b);
  pair.forEach((w) => w.style.setProperty('--c', `#${material.color.getHexString()}`));
  return b;
});

// the finale: one giant balloon on a string, and away they go
const big = new THREE.Group();
const bigSkin = new THREE.MeshPhysicalMaterial({ color: 0xff4d3d, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05 });
big.add(new THREE.Mesh(body, bigSkin), new THREE.Mesh(knot, bigSkin));
const cord = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 6), new THREE.MeshBasicMaterial({ color: 0xbfc0c6 }));
big.visible = cord.visible = false;
scene.add(big, cord);
const HAND = new THREE.Vector3(1.4, 6.4, 8.2), UP = new THREE.Vector3(0, 1, 0);
const INFLATE = 2.2, GRAB = 0.7, MELT = 1, CHARGE = 1.8, FALL = 1.1, WIPE_AT = 1.7, WIPE = 1;

// one liquid chrome look, shared by the balloon and the splash
const CHROME = `
  uniform float time;
  vec3 env(vec3 r) {
    float y = r.y + 0.18 * sin(r.x * 3.5 + time * 1.3) + 0.1 * sin(r.x * 7.0 + r.y * 4.0 - time * 1.7);
    vec3 col = mix(vec3(0.015, 0.015, 0.025), vec3(0.5, 0.54, 0.64), smoothstep(-0.1, 0.8, y));
    col = mix(col, vec3(1.0), 1.0 - smoothstep(0.05, 0.11, abs(y - 0.32)));
    col = mix(col, vec3(0.9), 0.8 * (1.0 - smoothstep(0.02, 0.06, abs(y + 0.45))));
    col += vec3(1.0, 0.33, 0.22) * pow(max(dot(r, normalize(vec3(-0.9, -0.1, 0.4))), 0.0), 6.0);
    col += vec3(0.25, 0.45, 1.0) * pow(max(dot(r, normalize(vec3(0.9, -0.3, 0.3))), 0.0), 5.0);
    col += vec3(0.75, 0.35, 1.0) * 0.6 * pow(max(dot(r, normalize(vec3(0.1, -1.0, 0.2))), 0.0), 4.0);
    return col;
  }
  vec3 mirror(vec3 n) { return env(2.0 * n.z * n - vec3(0.0, 0.0, 1.0)); }`;

const melt = new THREE.ShaderMaterial({
  uniforms: { time: { value: 0 }, amount: { value: 0 } },
  vertexShader: `
    uniform float time, amount;
    varying vec3 n, at;
    void main() {
      at = position;
      vec3 p = position + normal * amount * 0.11 * sin(position.x * 4.0 + time * 7.0) * sin(position.y * 3.5 - time * 5.0) * sin(position.z * 4.5 + time * 4.0);
      n = normalize(normalMatrix * normal);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
    }`,
  fragmentShader: CHROME + `
    uniform float amount;
    varying vec3 n, at;
    void main() {
      vec3 m = normalize(n + amount * 0.22 * vec3(sin(at.y * 5.0 + time * 5.0), sin(at.x * 4.0 - time * 4.0 + at.z * 3.0), 0.0));
      float lit = max(dot(m, normalize(vec3(0.4, 0.6, 0.7))), 0.0);
      vec3 red = vec3(0.85, 0.2, 0.15) * (0.4 + 0.75 * lit) + pow(lit, 40.0);
      gl_FragColor = vec4(mix(red, mirror(m), amount), 1.0);
    }`,
});

// the splash: chrome dots thrown at the screen, then squeegeed off
const DROPS = 72, BIG = 12;
const drops = Array.from({ length: DROPS }, () => new THREE.Vector3());
const splash = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
  transparent: true,
  premultipliedAlpha: true,
  depthTest: false,
  depthWrite: false,
  uniforms: { time: { value: 0 }, drops: { value: drops }, size: { value: new THREE.Vector2(1, 1) }, buffer: { value: new THREE.Vector2(1, 1) }, wipe: { value: 0 } },
  vertexShader: 'void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: CHROME + `
    uniform vec3 drops[${DROPS}];
    uniform vec2 size, buffer;
    uniform float wipe;
    void main() {
      vec2 p = gl_FragCoord.xy / buffer * size;
      // the squeegee: everything left of the blade is already clean
      float along = p.x + p.y * 0.3, blade = wipe * (size.x + size.y * 0.3 + 60.0) - 30.0;
      float edge = wipe > 0.0 && wipe < 1.0 ? 1.0 - smoothstep(0.0, 3.0, abs(along - blade)) : 0.0;
      vec2 w = p + 3.5 * vec2(sin(p.y * 0.05 + 1.7) + sin(p.y * 0.11), cos(p.x * 0.043) + sin(p.x * 0.09 + 0.6));
      float f = 0.0;
      vec2 g = vec2(0.0);
      for (int i = 0; i < ${DROPS}; i++) {
        vec2 d = w - drops[i].xy;
        float d2 = dot(d, d) + 1.0, q = drops[i].z * drops[i].z / d2;
        q *= q;
        f += q;
        g -= 4.0 * q * d / d2;
      }
      float alpha = smoothstep(0.92, 1.08, f) * (wipe > 0.0 ? smoothstep(blade - 2.0, blade + 2.0, along) : 1.0);
      if (alpha <= 0.0 && edge <= 0.0) discard;
      float h = sqrt(clamp(1.0 - 1.0 / sqrt(max(f, 1.0)), 0.0, 1.0));
      vec2 slope = g / (4.0 * pow(max(f, 1.0), 1.5) * max(h, 0.15)) * 34.0;
      vec2 flow = 0.3 * vec2(sin(p.x * 0.05 + 2.0 * sin(p.y * 0.031 + time)), sin(p.y * 0.047 + 2.0 * sin(p.x * 0.027 - time)));
      vec3 n = normalize(vec3(-slope + flow * h, 0.9));
      vec3 col = mirror(n) * alpha;
      col = mix(col, vec3(0.85), edge * 0.6);
      gl_FragColor = vec4(col, max(alpha, edge * 0.6));
    }`,
}));
splash.frustumCulled = false;
splash.renderOrder = 10;
splash.visible = false;
scene.add(splash);
const pin = section.querySelector('.pin');
const middle = new THREE.Vector2();

// p: seconds since the pop. Twelve splats, the rest are the dots flung around them.
const back = (u) => 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2;
const splat = (p) => {
  const small = Math.min(W, H);
  for (let i = 0; i < DROPS; i++) {
    const own = i < BIG, k = own ? i : i % BIG;
    let x = (((k % 4) + 0.15 + rnd(k, 2, 5) * 0.7) / 4) * W;
    let y = ((Math.floor(k / 4) + 0.15 + rnd(k, 7, 3) * 0.7) / 3) * H;
    const main = small * (0.045 + rnd(k, 3, 3) * 0.05);
    let r = main;
    if (!own) {
      const a = rnd(i, 1, 2) * Math.PI * 2, far = main * (1.25 + rnd(i, 4, 1) * 1.7);
      x += Math.cos(a) * far;
      y += Math.sin(a) * far;
      r = small * (0.007 + rnd(i, 5, 8) ** 2 * 0.022);
    }
    const u = clamp((p - rnd(i, 9, 9) * 0.1) / 0.24), go = back(u);
    // they stick, then the heavier ones run down the glass
    const run = Math.max(0, p - 0.35) * (own ? 10 : i % 3 ? 4 : 46) * rnd(i, 6, 2);
    drops[i].set(middle.x + (x - middle.x) * go, middle.y + (y - middle.y) * go - run, u > 0 ? r * Math.min(1, u * 1.6) : 0);
  }
};

// sleeping z's
const zed = document.createElement('canvas');
zed.width = zed.height = 64;
const ink = zed.getContext('2d');
ink.font = '700 56px system-ui, sans-serif';
ink.textAlign = 'center';
ink.textBaseline = 'middle';
ink.fillStyle = '#fff';
ink.fillText('z', 32, 30);
const zs = [0, 1, 2].map(() => new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(zed), transparent: true, depthTest: false })));
zs.forEach((z) => { z.visible = false; });
scene.add(...zs);
const snore = (show) => { zs.forEach((z) => { z.visible = show; }); };
// the standing me that jumps out of the hero phone: a flat photo of him on a fixed layer, free of the canvas edges
const jumper = document.createElement('canvas');
jumper.width = 500; jumper.height = 760;
jumper.style.cssText = 'position:fixed;left:0;top:0;pointer-events:none;z-index:60;display:none;transform-origin:50% 50%;will-change:transform,opacity';
document.body.appendChild(jumper);
const pen2 = jumper.getContext('2d');
let jumperSrc = null;
window.jumpP = 0;
const bed = new THREE.Vector3(), crown = new THREE.Vector3();

let W = 1, H = 1, unit = 1;
const home = new THREE.Vector3();
const targets = [];
const measure = () => {
  W = canvas.clientWidth;
  H = canvas.clientHeight;
  renderer.setSize(W, H, false);
  camera.right = W;
  camera.top = H;
  camera.updateProjectionMatrix();
  const narrow = W <= 820;
  unit = (H * (narrow ? 0.32 : 0.54)) / 33;
  home.set(narrow ? W * 0.27 : Math.max(W * 0.17, 240), (narrow ? 13 : 9) * unit, 0);
  splash.material.uniforms.size.value.set(W, H);
  renderer.getDrawingBufferSize(splash.material.uniforms.buffer.value);
  const box = copy.getBoundingClientRect(), view = canvas.getBoundingClientRect();
  pairs.forEach((pair, i) => {
    const r = pair[0].getBoundingClientRect();
    targets[i] = new THREE.Vector3(r.left - view.left + r.width / 2, H - (r.top - view.top + r.height / 2), 0);
  });
  return box;
};
new ResizeObserver(measure).observe(canvas);
document.fonts.ready.then(measure);

const clamp = (v) => Math.min(1, Math.max(0, v));
const ease = (v) => v * v * (3 - 2 * v);
const BREATH = 0.36, FILL = 0.34, FLY = 0.8;
let clock = null, last = 0, popped = 0, landedAt = null;
const SETTLE = 1.5; // seconds he spends straightening his clothes before the first balloon
const reset = () => {
  clock = null;
  landedAt = null;
  popped = 0;
  words.forEach((w) => w.classList.remove('on'));
  balloons.forEach((b) => { b.visible = false; });
  big.visible = cord.visible = splash.visible = false;
  snore(false);
  sleeper.visible = false;
  jumper.style.display = 'none';
  window.jumpP = 0;
  pin.style.zIndex = canvas.style.zIndex = '';
};

const mouth = new THREE.Vector3(), bend = new THREE.Vector3(), grip = new THREE.Vector3(), tie = new THREE.Vector3(), offset = new THREE.Vector3();
const frameLoop = (time) => {
  const dt = Math.min((time - last) / 1000, 0.05);
  last = time;
  const t = time / 1000;
  const top = section.getBoundingClientRect().top;
  const jp1 = still || !window.heroFig ? 1 : clamp((innerHeight * 0.95 - top) / (innerHeight * 0.63));
  // after the landing he fixes his clothes, then the blowing starts
  if (clock === null && jp1 >= 1) { if (landedAt === null) landedAt = t; } else if (jp1 < 1) landedAt = null;
  if (clock === null && top < innerHeight * 0.3 && landedAt !== null && t - landedAt > SETTLE) { measure(); clock = -0.3; }
  if (clock !== null) clock += dt;

  // turned three quarters towards the words, chin up, breathing
  const k = clock === null && landedAt !== null ? clamp((t - landedAt) / SETTLE) : 1;
  const fixing = k < 1, sw = Math.sin(k * Math.PI);
  man.rotation.set(-0.06, 0.55 * ease(clamp(k * 1.6)) + Math.sin(t * 0.7) * 0.05, 0);
  arm.rotation.z = fixing ? -0.32 * sw + Math.sin(k * 34) * 0.07 * sw : 0;
  arm.position.y = fixing ? sw * 0.9 : 0;
  man.position.copy(home);
  if (fixing) man.position.y -= Math.sin(k * Math.PI * 3) * unit * 0.35 * (1 - k);
  man.scale.setScalar(unit);
  // scroll-scrubbed jump from the hero phone to the spot he blows from
  const hf = window.heroFig;
  const jp = still || !hf ? 1 : clamp((innerHeight * 0.95 - top) / (innerHeight * 0.63));
  window.jumpP = hf && !still ? jp : 0;
  man.visible = jp >= 0.93;
  const flying = !!hf && jp > 0 && jp < 1;
  jumper.style.display = flying ? 'block' : 'none';
  if (flying) {
    if (jumperSrc !== hf.img) { pen2.clearRect(0, 0, 500, 760); pen2.drawImage(hf.img, 0, 0, 500, 760); jumperSrc = hf.img; }
    const CROUCH = 0.14, e = ease(clamp((jp - CROUCH) / (1 - CROUCH))), crouch = Math.sin(clamp(jp / CROUCH) * Math.PI / 2) * (jp < CROUCH ? 1 : 1 - clamp((jp - CROUCH) / 0.05)), view = canvas.getBoundingClientRect();
    const ex = view.left + home.x, ey = view.top + (H - (home.y - 3.5 * unit)), eh = 60 * unit;
    const lerp = (a2, c3) => a2 + (c3 - a2) * e;
    const land = jp > 0.88 ? Math.sin(((jp - 0.88) / 0.12) * Math.PI) * 0.07 : 0;
    const h0 = lerp(hf.h, eh), h = h0 * (1 + Math.sin(Math.PI * e) * 0.1 - land - crouch * 0.13);
    const w = h0 * (500 / 760) * (1 + land * 1.2 + crouch * 0.1);
    const vx = lerp(hf.x, ex), vy = lerp(hf.y, ey) - Math.sin(Math.PI * e) * innerHeight * 0.3 + crouch * h0 * 0.065;
    jumper.style.width = w + 'px'; jumper.style.height = h + 'px';
    jumper.style.transform = `translate(${vx - w / 2}px,${vy - h / 2}px) rotate(${-e * 360}deg)`;
    jumper.style.opacity = jp < 0.93 ? 1 : 1 - (jp - 0.93) / 0.07;
  }
  // seconds into the finale, which starts once the last word has popped
  const end = clock === null ? -1 : clock - ((pairs.length - 1) * BREATH + FILL + FLY + 0.3);
  const filling = end > 0 && end < INFLATE;
  const index = clock === null ? -1 : Math.floor(clock / BREATH);
  const blowing = index >= 0 && index < pairs.length;
  const puff = filling ? Math.abs(Math.sin((end / INFLATE) * Math.PI * 3)) * 1.25 : blowing ? Math.sin(clamp((clock - index * BREATH) / FILL) * Math.PI) : 0;
  head.rotation.set(-0.08 - puff * 0.07 + Math.sin(t * 1.3) * 0.015 + (fixing ? sw * 0.28 : 0), puff * 0.05, 0);
  head.position.y = Math.sin(t * 1.6) * 0.15 + puff * 0.3;
  cheeks.forEach((c) => c.scale.setScalar(0.45 + puff * 0.8));
  lips.scale.setScalar(blowing || filling ? 0.8 + puff * 0.45 : 1);
  man.updateMatrixWorld();
  head.localToWorld(mouth.copy(MOUTH));

  balloons.forEach((b, i) => {
    const age = clock === null ? -1 : clock - i * BREATH;
    const gone = age > FILL + FLY + 0.18;
    b.visible = age > 0 && !gone;
    if (age > FILL + FLY && !pairs[i][0].classList.contains('on')) pairs[i].forEach((w) => w.classList.add('on'));
    if (!b.visible) return;
    const size = Math.min(W * 0.075, unit * 5.2) * (0.85 + rnd(i, 3, 7) * 0.3);
    if (age < FILL) {
      // inflating at the lips
      const k = age / FILL;
      b.position.copy(mouth);
      b.position.z += 40;
      b.scale.setScalar(size * (1 - (1 - k) ** 2) * (1 + Math.sin(k * 26) * 0.05));
      b.rotation.set(0, 0, -0.85 + Math.sin(k * 14) * 0.06);
      return;
    }
    // let go: float over to the words, then pop
    const k = ease(clamp((age - FILL) / FLY)), to = targets[i];
    bend.set((mouth.x + to.x) / 2 + size * 2.2, Math.max(mouth.y, to.y) + size * 0.4, 200);
    b.position.set(0, 0, 0).addScaledVector(mouth, (1 - k) ** 2).addScaledVector(bend, 2 * k * (1 - k)).addScaledVector(to, k * k);
    b.position.y -= size * 1.3 * k;
    const pop = clamp((age - FILL - FLY) / 0.18);
    b.scale.setScalar(size * (1 - k * 0.3) * (1 + pop * 0.8));
    b.scale.multiplyScalar(pop > 0.6 ? 0.001 : 1);
    b.rotation.set(0, 0, -0.85 * (1 - k) + Math.sin(age * 8 + i) * 0.14 * (1 - k));
  });

  big.visible = cord.visible = splash.visible = false;
  snore(false);
  sleeper.visible = false;
  let covering = false;
  if (end > 0) {
    const R = Math.min(W * 0.17, unit * 10);
    const grab = ease(clamp((end - INFLATE) / GRAB));
    const after = end - INFLATE - GRAB;
    const chrome = ease(clamp(after / MELT)), c = clamp((after - MELT) / CHARGE), rush = c ** 2.4;
    const popped = after - MELT - CHARGE; // seconds since the balloon burst
    const fill = clamp(end / INFLATE);
    // it strains and swells just before it gives
    const strain = clamp((popped + 0.25) / 0.25);
    const round = Math.max(0.001, R * (fill + Math.sin(fill * Math.PI * 6) * 0.05) * (1 + rush * 0.35 + strain * strain * 0.25));
    const s = 1 - rush * 0.35;

    man.rotation.z = grab * Math.sin(t * 2.1) * 0.14 * (1 - c);
    man.rotation.y += (0.08 - man.rotation.y) * ease(c);
    offset.copy(HAND).applyEuler(man.rotation).multiplyScalar(unit);
    grip.copy(home).add(offset);
    grip.y += grab * unit * 2.5 + chrome * unit * 2.5;
    // the knot travels from the lips to above the head, then the balloon pulls towards the middle
    tie.set(grip.x + Math.sin(t * 1.7) * unit * grab, grip.y + unit * 16, grip.z);
    tie.x += (W * 0.5 - tie.x) * ease(c);
    tie.y += (H * 0.72 - R * 1.35 * 1.3 - tie.y) * ease(c);
    grip.x += (tie.x - unit * 3 - grip.x) * ease(c);
    grip.y += (tie.y - unit * 15 * s - grip.y) * ease(c);
    man.position.copy(grip).sub(offset.copy(HAND).applyEuler(man.rotation).multiplyScalar(unit * s));
    man.scale.setScalar(unit * s);

    big.position.copy(mouth).lerp(tie, grab);
    big.position.z = Math.max(mouth.z, tie.z) + round;
    big.scale.setScalar(round);
    big.rotation.set(0, 0, -1.25 * (1 - grab) + Math.sin(t * 1.7 + 1) * 0.09 * grab * (1 - c));
    const skin = chrome > 0 ? melt : bigSkin;
    big.children.forEach((part) => { part.material = skin; });
    melt.uniforms.time.value = splash.material.uniforms.time.value = t;
    melt.uniforms.amount.value = chrome;
    big.visible = popped < 0;
    covering = c > 0.05 && popped < WIPE_AT + WIPE;

    if (popped >= 0) {
      // out they drop, tumbling, and end up stretched along the bottom left (the splash hides the change of pose)
      const narrow = W <= 820;
      const small = Math.min((W * (narrow ? 0.9 : 0.55)) / 77, H * 0.0125);
      const f = clamp(popped / FALL), landed = Math.max(0, popped - FALL);
      const rest = ease(clamp(landed / 0.6));
      const breath = Math.sin(t * 1.5);
      man.visible = false;
      sleeper.visible = true;
      bed.set(12 + small * 36, 8 + small * 9, 0);
      sleeper.position.set(
        big.position.x + (bed.x - big.position.x) * (1 - (1 - f) ** 2),
        big.position.y + (bed.y - big.position.y) * f * f + Math.sin(clamp(landed / 0.45) * Math.PI) * small * 4,
        0,
      );
      sleeper.scale.setScalar(unit * 0.65 + (small - unit * 0.65) * f);
      sleeper.rotation.set(0.2 * f, 0, (1 - ease(f)) * Math.PI * 2);
      chest.scale.y = 1 + breath * 0.035 * rest;
      pillow.position.y = 11 + breath * 0.25 * rest;
      snoring.scale.set(0.8, 0.3 + Math.max(0, breath) * 0.12, 0.5);

      // the dots come off the pop, stick, and get wiped away
      const wipe = clamp((popped - WIPE_AT) / WIPE);
      if (wipe < 1) {
        middle.set(big.position.x, big.position.y + round * 1.3);
        splat(popped);
        splash.material.uniforms.wipe.value = ease(wipe);
        splash.visible = true;
      }
      if (rest > 0) {
        sleeper.updateMatrixWorld(true);
        lying.localToWorld(crown.set(-4, 19, 0));
        snore(true);
        zs.forEach((z, i) => {
          const k = (t * 0.32 + i / 3) % 1;
          z.position.set(crown.x + small * (k * 9 + Math.sin(k * 9) * 2), crown.y + small * (k * 9 - 3), 500);
          z.scale.setScalar(small * (3.5 + k * 4.5));
          z.material.opacity = Math.sin(k * Math.PI) * rest;
        });
      }
    }
    if (grab > 0 && big.visible) {
      bend.copy(big.position).setZ(grip.z).sub(grip);
      cord.position.copy(grip).addScaledVector(bend, 0.5);
      cord.scale.set(1.2 * s, bend.length(), 1.2 * s);
      cord.quaternion.setFromUnitVectors(UP, bend.normalize());
      cord.visible = true;
    }
  }
  // the splash has to pass over the words and the phone too
  const lift = covering;
  pin.style.zIndex = lift ? '5' : '';
  canvas.style.zIndex = lift ? '4' : '';
  renderer.render(scene, camera);
};

if (still) {
  words.forEach((w) => w.classList.add('on'));
  measure();
  man.rotation.y = 0.55;
  renderer.render(scene, camera);
} else {
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting) { last = performance.now(); renderer.setAnimationLoop(frameLoop); }
    else { renderer.setAnimationLoop(null); reset(); }
  }).observe(section);
}
