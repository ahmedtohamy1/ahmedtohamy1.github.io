// The phone and screenshot crops, shared by the travelling 3D phone and the project covers.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// screen is 9:19.5, with an even thin bezel around it
export const SW = 1.8, SH = 3.9;
const BEZEL = 0.065;
export const W = SW + BEZEL * 2, H = SH + BEZEL * 2;
const D = 0.2, R = 0.3;

export const roundedShape = (w, h, r) => {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0);
  s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2);
  s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI);
  s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5);
  return s;
};
export const slab = (w, h, r, depth, bevel, material) => {
  const g = new THREE.ExtrudeGeometry(roundedShape(w - bevel * 2, h - bevel * 2, r - bevel), {
    depth: depth - bevel * 2, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 5, curveSegments: 32,
  });
  g.center();
  return new THREE.Mesh(g, material);
};
export const flat = (w, h, r, material) => {
  const g = new THREE.ShapeGeometry(roundedShape(w, h, r), 32);
  const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
  return new THREE.Mesh(g, material);
};

// [crop x, y, width, height] — trims the frame that is baked into each screenshot
const SHOTS = {
  cloudmate: [18, 28, 478, 1062],
  projectshub: [8, 52, 462, 1004],
  qurani: [73, 92, 338, 744],
  motobox: [16, 28, 478, 1062],
};
const loader = new THREE.TextureLoader();
export const shot = (name) => new Promise((done, fail) => {
  const t = loader.load(`./projects/shots/${name}.png`, () => {
    const [x, y, w, h] = SHOTS[name], { width, height } = t.image;
    t.repeat.set(w / width, h / height);
    t.offset.set(x / width, 1 - (y + h) / height);
    done(t);
  }, undefined, fail);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
});

export function makePhone(map) {
  const phone = new THREE.Group();
  const add = (mesh, x, y, z, parent = phone) => { mesh.position.set(x, y, z); parent.add(mesh); return mesh; };

  const titanium = new THREE.MeshStandardMaterial({ color: 0xa8968a, metalness: 1, roughness: 0.3 });
  const matte = new THREE.MeshPhysicalMaterial({ color: 0x2a201c, metalness: 0.2, roughness: 0.55, clearcoat: 0.4, clearcoatRoughness: 0.4 });
  const black = new THREE.MeshPhysicalMaterial({ color: 0x030303, roughness: 0.08, clearcoat: 1 });

  phone.add(slab(W, H, R, D, 0.035, titanium));
  add(flat(W - 0.045, H - 0.045, R - 0.022, black), 0, 0, D / 2 + 0.001);
  const back = add(flat(W - 0.06, H - 0.06, R - 0.03, matte), 0, 0, -D / 2 - 0.001);
  back.rotation.y = Math.PI;

  const screen = add(flat(SW, SH, R - BEZEL, new THREE.MeshBasicMaterial({ map, toneMapped: false })), 0, 0, D / 2 + 0.003);

  // soft diagonal reflection on the glass
  const glare = document.createElement('canvas');
  glare.width = 256; glare.height = 512;
  const gg = glare.getContext('2d');
  const grad = gg.createLinearGradient(0, 0, 256, 300);
  grad.addColorStop(0, '#fff'); grad.addColorStop(0.45, '#333'); grad.addColorStop(0.46, '#000');
  gg.fillStyle = grad; gg.fillRect(0, 0, 256, 512);
  add(flat(SW, SH, R - BEZEL, new THREE.MeshBasicMaterial({
    map: new THREE.CanvasTexture(glare), transparent: true, opacity: 0.1, blending: THREE.AdditiveBlending, depthWrite: false,
  })), 0, 0, D / 2 + 0.005);

  // side buttons
  const button = (x, y, h) => add(new THREE.Mesh(new RoundedBoxGeometry(0.05, h, 0.09, 3, 0.022), titanium), x, y, 0);
  button(W / 2 + 0.008, 0.75, 0.55);
  button(-W / 2 - 0.008, 1.1, 0.34);
  button(-W / 2 - 0.008, 0.65, 0.34);

  // back: camera island with three lenses, and the mark
  const rear = new THREE.Group();
  rear.rotation.y = Math.PI;
  rear.position.z = -D / 2;
  phone.add(rear);
  add(slab(0.98, 1.02, 0.26, 0.07, 0.022, matte), -0.4, 1.36, 0.035, rear);
  const disc = (r, depth, material, x, y, z) => {
    const m = add(new THREE.Mesh(new THREE.CylinderGeometry(r, r, depth, 48), material), x, y, z, rear);
    m.rotation.x = Math.PI / 2;
  };
  const lensGlass = new THREE.MeshPhysicalMaterial({ color: 0x0b1830, metalness: 0.6, roughness: 0.05, clearcoat: 1 });
  for (const [x, y] of [[-0.62, 1.58], [-0.62, 1.14], [-0.2, 1.36]]) {
    disc(0.19, 0.07, titanium, x, y, 0.09);
    disc(0.15, 0.02, black, x, y, 0.127);
    disc(0.075, 0.012, lensGlass, x, y, 0.14);
  }
  disc(0.055, 0.02, new THREE.MeshStandardMaterial({ color: 0xfff1c8, roughness: 0.3 }), -0.2, 1.7, 0.075);

  const mark = () => {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 128;
    const g = c.getContext('2d');
    const m = lockup.build(96, 800);
    g.drawImage(lockup.tint(m.all, '#c9b6a8'), 256 - m.width / 2 - m.pad, 80 - m.base);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
  const logo = add(new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.3), new THREE.MeshBasicMaterial({ map: mark(), transparent: true })), 0, -0.3, 0.004, rear);
  document.fonts.load('800 80px "Inter Tight"').finally(() => { logo.material.map = mark(); logo.material.needsUpdate = true; });

  return { phone, screen };
}
