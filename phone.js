// One 3D phone that travels down the page: hero → manifesto → career chapters.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { makePhone, H, SW, SH } from './phone-model.js?v=5';
import { makeScreens } from './screens.js?v=9';
import { makeFigures, FIG } from './figure3d.js?v=2';

const canvas = document.getElementById('stage');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.toneMapping = THREE.ACESFilmicToneMapping;

const scene = new THREE.Scene();
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
const key = new THREE.DirectionalLight(0xffd2a0, 1.6);
key.position.set(-3, 4, 5);
const rim = new THREE.DirectionalLight(0xbcd6ff, 1.4);
rim.position.set(4, 1, -3);
scene.add(key, rim);
const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
camera.position.z = 10;

const phone = new THREE.Group();
scene.add(phone);

const screens = await makeScreens();
const { phone: model, screen } = makePhone(screens.profile);
// the standing me sits on the profile screen; looking around only swaps a pre-made texture
const fig = new THREE.Mesh(new THREE.PlaneGeometry(SW * FIG.w / 720, SH * FIG.h / 1560),
  new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false, depthWrite: false }));
fig.position.set(0, (780 - FIG.top - FIG.h / 2) / 1560 * SH, 0.002);
screen.add(fig);
let figures = null;
fig.visible = false;
// built a moment after first paint so the hero appears instantly
setTimeout(() => { figures = makeFigures(); Object.values(figures).forEach((t) => renderer.initTexture(t)); }, 900);
const dir = (v) => (v < -0.12 ? -1 : v > 0.12 ? 1 : 0);
phone.add(model);

// pose: x/y as a fraction of the half viewport, height as a fraction of viewport height
const POSES = {
  wide:   [{ x: 0, y: -0.02, h: 0.64, ry: -0.42, rz: -0.1 }, { x: 0.66, y: -0.05, h: 0.68, ry: -0.55, rz: 0.08 }, { x: -0.62, y: -0.06, h: 0.64, ry: 0.42, rz: -0.05 }],
  narrow: [{ x: 0, y: 0.02, h: 0.48, ry: -0.42, rz: -0.1 }, { x: 0.75, y: -0.55, h: 0.3, ry: -0.7, rz: 0.2 }, { x: 0, y: 0.34, h: 0.34, ry: 0.35, rz: -0.05 }],
};

const about = document.querySelector('.manifesto');
const journey = document.querySelector('.journey');
const work = document.querySelector('.work');
const ease = (v) => { v = Math.min(1, Math.max(0, v)); return v * v * (3 - 2 * v); };
const mix = (a, b, t) => Object.fromEntries(Object.keys(a).map((k) => [k, a[k] + (b[k] - a[k]) * t]));

let mx = 0, my = 0;
addEventListener('pointermove', (e) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; });

const resize = () => {
  renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
  camera.aspect = canvas.clientWidth / canvas.clientHeight;
  camera.updateProjectionMatrix();
};
addEventListener('resize', resize);
resize();

let cur = null;
renderer.setAnimationLoop((time) => {
  const vh = innerHeight;
  const gone = work.getBoundingClientRect().top;
  canvas.style.opacity = gone < vh * 0.25 ? 0 : 1;
  canvas.style.visibility = gone < 0 ? 'hidden' : 'visible';
  if (gone < 0) return;

  const poses = POSES[innerWidth > 820 ? 'wide' : 'narrow'];
  const j = journey.getBoundingClientRect();
  const toAbout = ease((vh - about.getBoundingClientRect().top) / (vh * 0.85));
  const toJourney = ease((vh - j.top) / vh);
  const p = Math.min(1, Math.max(0, (-j.top - vh) / (j.height - vh * 2)));

  let target = mix(mix(poses[0], poses[1], toAbout), poses[2], toJourney);
  // one full spin between chapters; the screen swaps while the back is facing
  const c = p * 6, step = Math.min(5, Math.floor(c));
  const turn = step + ease((c - step - 0.2) / 0.6);
  target.ry += turn * Math.PI * 2;
  cur = cur && !still ? mix(cur, target, 0.09) : target;

  const halfH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
  const bob = still ? 0 : Math.sin(time / 900) * 0.05;
  phone.position.set(cur.x * halfH * camera.aspect, cur.y * halfH + bob, 0);
  phone.scale.setScalar((cur.h * halfH * 2) / H);
  phone.rotation.set(still ? 0 : my * 0.25, cur.ry + (still ? 0 : mx * 0.5), cur.rz);

  const shot = toJourney > 0.5 ? screens.chapters[Math.round(turn) % screens.chapters.length] : toAbout > 0.5 ? screens.about : screens.profile;
  if (screen.material.map !== shot) screen.material.map = shot;
  fig.visible = !!figures && shot === screens.profile && !(window.jumpP > 0);
  if (fig.visible) { const m = figures[dir(mx * 2) + ',' + dir(my * 2)]; if (fig.material.map !== m) { fig.material.map = m; fig.material.needsUpdate = true; } }
  renderer.render(scene, camera);
  // tell the About section where the standing me is on screen, so he can jump out of the phone
  if (figures) {
    const r = canvas.getBoundingClientRect(), a = new THREE.Vector3(0, SH * FIG.h / 1560 / 2, 0), b = new THREE.Vector3(0, -SH * FIG.h / 1560 / 2, 0);
    [a, b].forEach((v) => { fig.localToWorld(v).project(camera); v.set(r.left + (v.x * 0.5 + 0.5) * r.width, r.top + (0.5 - v.y * 0.5) * r.height, 0); });
    window.heroFig = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, h: Math.abs(b.y - a.y), img: (fig.material.map || figures['0,0']).image };
  }
  // the services finale lands its block phone on this pose
  window.stagePose = {
    x: cur.x, y: cur.y + bob / halfH, h: cur.h, rx: phone.rotation.x, ry: phone.rotation.y, rz: cur.rz,
    w: canvas.clientWidth, ht: canvas.clientHeight,
  };
});
