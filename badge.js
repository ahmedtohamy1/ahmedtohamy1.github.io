// About me: a 3D ID badge on a lanyard. Grab it to swing it, tap it to flip it.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { slab, flat } from './phone-model.js?v=5';

const canvas = document.getElementById('badge');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
const scene = new THREE.Scene();
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
const key = new THREE.DirectionalLight(0xffffff, 1.6);
key.position.set(-3, 4, 6);
scene.add(key);
const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 100);

const CW = 3.2, CH = 4.6, VIEW = 8.6;
const AR = document.documentElement.lang === 'ar';
const FACE = AR ? '"Thmanyah Sans", sans-serif' : '"Inter Tight", sans-serif';
await document.fonts.load(AR ? '900 100px "Thmanyah Sans"' : '800 100px "Inter Tight"');
await document.fonts.load(AR ? '500 100px "Thmanyah Sans"' : '500 100px "Inter Tight"');
// Arabic text is set from the right edge (card width 640)
const at = (x, w = 640) => (AR ? w - x : x);

const texture = (w, h, draw) => {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};
const type = (g, text, x, y, size, color, weight = 500) => {
  g.fillStyle = color;
  g.font = `${weight} ${size}px ${FACE}`;
  if (AR) { g.direction = 'rtl'; g.textAlign = 'right'; x = 640 - x; }
  g.fillText(text, x, y);
};

const T = AR ? { name: 'أحمد تهامي', role: 'مطوّر Flutter أول', city: 'القاهرة، مصر', grad: 'مشروع التخرج', rated: 'بتقدير ممتاز',
  deg1: 'بكالوريوس هندسة الحاسبات', deg2: 'والاتصالات', school: 'كلية الهندسة بشبرا' }
  : { name: 'Ahmed Tohamy', role: 'Senior Flutter Developer', city: 'Cairo, Egypt', grad: 'Graduation project', rated: 'Rated Excellent',
  deg1: 'B.Eng. Computer and', deg2: 'Communications', school: 'Shoubra Faculty of Engineering' };

// the wordmark, centred on x with its letters sitting on y
const wordmark = (g, x, y, size, paint) => {
  const m = lockup.build(size, 800, -0.02);
  g.drawImage(lockup.tint(m.all, paint), x - m.width / 2 - m.pad, y - m.base);
};

// front: soft liquid light and a tall wordmark that the photo stands in front of
const front = texture(640, 920, (g, w, h) => {
  g.fillStyle = '#0a0a0b';
  g.fillRect(0, 0, w, h);
  for (const [x, y, r, c] of [[90, 220, 420, 'rgba(120,150,255,.55)'], [600, 420, 380, 'rgba(255,140,90,.4)'], [260, 640, 420, 'rgba(120,255,200,.22)']]) {
    const grad = g.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, c); grad.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, w, h);
  }
  g.textAlign = 'center';
  wordmark(g, w / 2, 215, 162, (p) => {
    const chrome = p.createLinearGradient(0, 0, 0, 200);
    ['#fff', '#8d9099', '#fff', '#55575e', '#e9eaee'].forEach((c, i) => chrome.addColorStop(i / 4, c));
    return chrome;
  });
});
// name plate, floating above the bottom of the photo
const plate = texture(640, 220, (g, w, h) => {
  g.fillStyle = '#f4f4f2';
  g.fillRect(0, 0, w, h);
  type(g, T.name, 36, 96, 70, '#0a0a0a', AR ? 800 : 600);
  type(g, T.role, 38, 148, 32, '#555');
  type(g, T.city, 38, 192, 26, '#888');
});
const back = texture(640, 920, (g, w, h) => {
  g.fillStyle = '#f4f4f2';
  g.fillRect(0, 0, w, h);
  type(g, 'Flutter', 48, 170, 130, '#0a0a0a', 800);
  type(g, AR ? 'و ESP32' : '+ ESP32', 48, 290, 130, '#0a0a0a', 800);
  type(g, T.grad, 52, 370, 36, '#555');
  type(g, T.rated, 52, 420, 36, '#555');
  g.fillStyle = '#0a0a0a';
  g.fillRect(48, 640, w - 96, 3);
  type(g, T.deg1, 48, 710, 40, '#0a0a0a');
  type(g, T.deg2, 48, 760, 40, '#0a0a0a');
  type(g, T.school, 48, 830, 30, '#666');
});

const badge = new THREE.Group();
scene.add(badge);
const metal = new THREE.MeshStandardMaterial({ color: 0xd5d8de, metalness: 1, roughness: 0.18 });
badge.add(slab(CW + 0.1, CH + 0.1, 0.24, 0.14, 0.04, metal));
const layer = (mesh, z, y = 0, ry = 0) => { mesh.position.set(0, y, z); mesh.rotation.y = ry; badge.add(mesh); return mesh; };
const flatPaint = (map) => new THREE.MeshBasicMaterial({ map, toneMapped: false });
layer(flat(CW, CH, 0.2, flatPaint(front)), 0.072);
layer(flat(CW, CH, 0.2, flatPaint(back)), -0.072, 0, Math.PI);

const photoMap = await new THREE.TextureLoader().loadAsync('./brand/ahmed-portrait-2026.webp');
photoMap.colorSpace = THREE.SRGBColorSpace;
photoMap.anisotropy = 8;
const PW = 3.38, PH = (PW * photoMap.image.height) / photoMap.image.width;
layer(new THREE.Mesh(new THREE.PlaneGeometry(PW, PH), new THREE.MeshBasicMaterial({ map: photoMap, transparent: true, alphaTest: 0.03, toneMapped: false })), 0.42, -1.35 + PH / 2);
layer(flat(CW + 0.22, 1.12, 0.14, flatPaint(plate)), 0.56, -1.76);
// clear gloss that catches the light as the card turns
layer(flat(CW, CH, 0.2, new THREE.MeshPhysicalMaterial({ color: 0x000000, roughness: 0.06, transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false })), 0.075);
const clip = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.055, 20, 48), metal);
clip.position.y = CH / 2 + 0.2;
badge.add(clip);

const soft = texture(256, 256, (g) => {
  const grad = g.createRadialGradient(128, 128, 20, 128, 128, 128);
  grad.addColorStop(0, 'rgba(0,0,0,.45)'); grad.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grad; g.fillRect(0, 0, 256, 256);
});
const shadow = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 6.6), new THREE.MeshBasicMaterial({ map: soft, transparent: true, depthWrite: false }));
scene.add(shadow);

// rope: verlet points from a fixed hook to the clip, plus one more that stands for the card's foot
const LINKS = 9, ROPE = 2.5, ANCHOR = VIEW / 2 + 0.2, FOOT = CH + 0.4;
const points = Array.from({ length: LINKS + 2 }, (_, i) => {
  // starts off to the side so it swings in the first time it is seen
  const d = i <= LINKS ? (i / LINKS) * ROPE : ROPE + FOOT;
  const x = still ? 0 : d * 0.16, y = ANCHOR - d * (still ? 1 : 0.987);
  return { p: new THREE.Vector2(x, y), o: new THREE.Vector2(x, y) };
});

const strap = texture(1024, 64, (g, w, h) => {
  g.fillStyle = '#0c0c0d';
  g.fillRect(0, 0, w, h);
  for (let x = 20; x < w; x += w / 4) {
    wordmark(g, x + 108, 38, 46, '#fff');
  }
});
const SAMPLES = 60, curve = new THREE.CatmullRomCurve3(points.slice(0, LINKS + 1).map(() => new THREE.Vector3()));
const ribbon = new THREE.BufferGeometry();
const verts = new Float32Array((SAMPLES + 1) * 6), uvs = new Float32Array((SAMPLES + 1) * 4), faces = [];
for (let i = 0; i <= SAMPLES; i++) {
  uvs.set([(i / SAMPLES) * 1.6, 0, (i / SAMPLES) * 1.6, 1], i * 4);
  if (i < SAMPLES) faces.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
}
ribbon.setAttribute('position', new THREE.BufferAttribute(verts, 3));
ribbon.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
ribbon.setIndex(faces);
strap.wrapS = THREE.RepeatWrapping;
const lanyard = new THREE.Mesh(ribbon, new THREE.MeshBasicMaterial({ map: strap, side: THREE.DoubleSide, toneMapped: false }));
lanyard.frustumCulled = false;
scene.add(lanyard);

const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), hit = new THREE.Vector3();
const ndc = new THREE.Vector2();
const aim = (e) => {
  const r = canvas.getBoundingClientRect();
  ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  ray.ray.intersectPlane(plane, hit);
};
let grab = null, flip = 0, spin = 0, spinV = 0, mx = 0;
canvas.addEventListener('pointerdown', (e) => {
  aim(e);
  if (!ray.intersectObject(badge, true).length) return;
  const tip = points[LINKS].p;
  grab = { dx: hit.x - tip.x, dy: hit.y - tip.y, x: e.clientX, y: e.clientY };
  canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointermove', (e) => {
  aim(e);
  canvas.style.cursor = grab ? 'grabbing' : ray.intersectObject(badge, true).length ? 'grab' : 'default';
  if (grab) grab.to = new THREE.Vector2(hit.x - grab.dx, hit.y - grab.dy);
});
canvas.addEventListener('pointerup', (e) => {
  if (grab && Math.hypot(e.clientX - grab.x, e.clientY - grab.y) < 6) flip += 1;
  grab = null;
});
canvas.addEventListener('pointercancel', () => { grab = null; });
addEventListener('pointermove', (e) => { mx = e.clientX / innerWidth - 0.5; });

const STEP = 1 / 60;
const v = new THREE.Vector2();
const hold = (a, b, len, pinA) => {
  v.subVectors(b.p, a.p);
  const off = (v.length() - len) / (v.length() || 1);
  if (pinA) b.p.addScaledVector(v, -off);
  else { a.p.addScaledVector(v, off / 2); b.p.addScaledVector(v, -off / 2); }
};
const simulate = (t) => {
  points.forEach((q, i) => {
    if (!i) return;
    const x = q.p.x, y = q.p.y;
    q.p.x += (q.p.x - q.o.x) * 0.985 + (still ? 0 : Math.sin(t * 0.9) * 0.35 * STEP * STEP);
    q.p.y += (q.p.y - q.o.y) * 0.985 - 26 * STEP * STEP;
    q.o.set(x, y);
  });
  for (let n = 0; n < 24; n++) {
    if (grab?.to) {
      // keep the hand within reach of the strap
      const tip = points[LINKS].p, top = points[0].p;
      tip.copy(grab.to).sub(top).clampLength(0, ROPE).add(top);
    }
    for (let i = 0; i < LINKS; i++) hold(points[i], points[i + 1], ROPE / LINKS, i === 0);
    hold(points[LINKS], points[LINKS + 1], FOOT, Boolean(grab?.to));
  }
};

const draw = (t) => {
  const tip = points[LINKS].p, foot = points[LINKS + 1].p;
  const lean = Math.atan2(foot.x - tip.x, tip.y - foot.y);
  const target = flip * Math.PI + (still ? 0 : mx * 0.55 + Math.sin(t * 0.7) * 0.14);
  spinV = (spinV + (target - spin) * 0.035) * 0.86;
  spin += spinV;
  badge.rotation.set(0, spin, lean, 'ZYX');
  const reach = CH / 2 + 0.3;
  badge.position.set(tip.x + Math.sin(lean) * reach, tip.y - Math.cos(lean) * reach, 0);
  shadow.position.set(badge.position.x + 0.5, badge.position.y - 0.45, -1.2);
  shadow.rotation.z = lean;

  curve.points.forEach((c, i) => c.set(points[i].p.x, points[i].p.y, -0.04));
  const at = new THREE.Vector3(), dir = new THREE.Vector3();
  for (let i = 0; i <= SAMPLES; i++) {
    curve.getPoint(i / SAMPLES, at);
    curve.getTangent(i / SAMPLES, dir);
    const x = -dir.y * 0.17, y = dir.x * 0.17;
    verts.set([at.x + x, at.y + y, at.z, at.x - x, at.y - y, at.z], i * 6);
  }
  ribbon.attributes.position.needsUpdate = true;
  renderer.render(scene, camera);
};

const resize = () => {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  // far enough back for the whole card, even in a tall narrow box
  const tall = Math.max(VIEW, 5.2 / camera.aspect);
  camera.position.z = tall / 2 / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  camera.position.y = (VIEW - tall) / 2;
  camera.updateProjectionMatrix();
};
new ResizeObserver(resize).observe(canvas);
resize();

let last = 0, owed = 0;
const frame = (time) => {
  owed += Math.min((time - last) / 1000, 0.1);
  last = time;
  while (owed > STEP) { simulate(time / 1000); owed -= STEP; }
  draw(time / 1000);
};
new IntersectionObserver(([e]) => renderer.setAnimationLoop(e.isIntersecting ? frame : null), { threshold: 0.2 }).observe(canvas);
