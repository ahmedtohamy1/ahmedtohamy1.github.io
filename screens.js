// Phone screens that are about me: a profile, an "about", and one app-style screen per career chapter.
import * as THREE from 'three';

const W = 720, H = 1560;
const LIME = '#b7ff3c';
const AR = document.documentElement.lang === 'ar';
const FONT = AR ? "'Thmanyah Sans', system-ui, sans-serif" : "'Inter Tight', 'Inter', system-ui, sans-serif";
const X = AR ? W - 48 : 48, X2 = AR ? W - 44 : 44, X3 = AR ? W - 40 : 40;
const SIDE = AR ? 'right' : 'left';
const T = AR ? {
  name: ['أحمد', 'تهامي'], title: 'مطوّر Flutter أول', where: 'القاهرة، مصر. iOS وأندرويد وإنترنت الأشياء.', hi: 'كلّمني  ←',
  about: 'عنّي', words: [['تطبيقات', '#fff'], ['يبقى', '#fff'], ['معها', null], ['الناس.', null]],
  cards: [['الموبايل', 'Flutter على iOS وأندرويد'], ['اللحظي', 'Sockets والموقع الحي والحساسات'], ['التسليم', 'الدفع والإشعارات وCI/CD']],
} : {
  name: ['AHMED', 'TOHAMY'], title: 'Senior Flutter developer', where: 'Cairo, Egypt. iOS, Android and IoT.', hi: 'Say hi  →',
  about: 'About', words: [['Apps', '#fff'], ['people', '#fff'], ['keep', null], ['using.', null]],
  cards: [['Mobile', 'Flutter on iOS and Android'], ['Real time', 'Sockets, live location, sensors'], ['Delivery', 'Payments, push, CI/CD']],
};

const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
const wrap = (g, text, x, y, maxW, lh) => {
  let line = '';
  for (const word of text.split(' ')) {
    const t = line ? line + ' ' + word : word;
    if (g.measureText(t).width > maxW && line) { g.fillText(line, x, y); y += lh; line = word; } else line = t;
  }
  if (line) { g.fillText(line, x, y); y += lh; }
  return y;
};

const bar = (g, fg) => {
  g.fillStyle = fg; g.font = `600 26px ${FONT}`; g.textAlign = 'left'; g.direction = 'ltr'; g.fillText('9:41', 48, 66);
  g.fillStyle = '#000'; g.beginPath(); g.arc(W / 2, 62, 17, 0, 7); g.fill();
  g.fillStyle = fg; rr(g, W - 140, 46, 36, 20, 5); g.fill(); rr(g, W - 96, 40, 44, 26, 7); g.fill();
};
const pixels = (g, rows, x, y, cell, color) => {
  g.fillStyle = color;
  rows.forEach((row, j) => [...row].forEach((ch, i) => { if (ch === 'x') g.fillRect(x + i * cell, y + j * cell, cell, cell); }));
};
const GLYPH = [
  ['..x.....x..', '...x...x...', '....xxx....', '..xxxxxxx..', 'xxxxxxxxxxx', '..xxxxxxx..', 'xxxxxxxxxxx', '..xxxxxxx..', 'x...xxx...x', '....xxx....'],
  ['...xxxxx...', '...x...x...', 'xxxxxxxxxxx', 'x.........x', 'x.......x.x', 'xxxxxxxxxxx', '...x...x...', '...xxxxx...', '...x...x...', '...xxxxx...'],
  ['.....x.....', '...xxxxx...', '.xxxxxxxxx.', 'xxxxxxxxxxx', '.xxxxxxxxx.', '..xx...xx..', '..xxxxxxx..', '.........x.', '.........x.', '........xxx'],
  ['....xxx....', '...xxxxx...', '..xxxxxxx..', '..xxxxxxx..', '.xxxxxxxxx.', '.xxxxxxxxx.', 'xxxxxxxxxxx', '...........', '....xxx....', '....xxx....'],
  ['......x....', '....xxxx...', '....xxxx...', 'xxxxxxxxxxx', '.xxxxxxxxx.', '..xxxxxxx..', '...........', 'xx.xx.xx.xx.', '.xx.xx.xx.xx', '...........'],
  ['....xxx....', '..xxxxxxx..', '..x.....x..', '..x.xxx.x..', '..x.....x..', '..x.xxx.x..', '..x.....x..', '..x.xx..x..', '..xxxxxxx..', '...........'],
  ['.....x.....', '....xxx....', '...xxxxx...', '...xx.xx...', '...xxxxx...', '...xxxxx...', '..xxxxxxx..', '.xx.xxx.xx.', 'xx..xxx..xx', '....x.x....'],
];

const profile = (g) => {
  g.fillStyle = LIME; g.fillRect(0, 0, W, H); bar(g, '#000');
  g.fillStyle = '#000'; g.textAlign = SIDE; g.direction = AR ? 'rtl' : 'ltr';
  g.font = `${AR ? 900 : 800} ${AR ? 190 : 150}px ${FONT}`; g.fillText(T.name[0], X3, AR ? 1000 : 990); g.fillText(T.name[1], X3, AR ? 1160 : 1130);
  g.font = `600 36px ${FONT}`; g.fillText(T.title, X, AR ? 1240 : 1210);
  g.font = `400 32px ${FONT}`; g.fillText(T.where, X, AR ? 1295 : 1260);
  g.fillStyle = '#000'; rr(g, 40, 1350, W - 80, 120, 60); g.fill();
  g.fillStyle = LIME; g.textAlign = 'center'; g.font = `700 38px ${FONT}`; g.fillText(T.hi, W / 2, 1424);
};

const about = (g) => {
  g.fillStyle = '#0c0c0d'; g.fillRect(0, 0, W, H); bar(g, '#fff');
  g.textAlign = SIDE; g.direction = AR ? 'rtl' : 'ltr'; g.fillStyle = '#8c8c92'; g.font = `500 28px ${FONT}`; g.fillText(T.about, X, 230);
  g.font = `${AR ? 900 : 800} ${AR ? 124 : 112}px ${FONT}`;
  T.words.forEach(([w, c], i) => { g.fillStyle = c || LIME; g.fillText(w, X2, 400 + i * (AR ? 150 : 118)); });
  g.strokeStyle = '#ffffff30'; g.lineWidth = 2;
  T.cards.forEach(([t, d], i) => {
    const y = 1000 + i * 150; g.beginPath(); g.moveTo(48, y - 40); g.lineTo(W - 48, y - 40); g.stroke();
    g.fillStyle = '#fff'; g.font = `700 40px ${FONT}`; g.fillText(t, X, y + 14);
    g.fillStyle = '#9a9aa0'; g.font = `400 28px ${FONT}`; g.fillText(d, X, y + 58);
  });
};

const CH = [
  { n: '01', yr: '2019 – 2022', co: ['Xiaomi', 'Egypt'], role: 'Manual QA', c: '#ff6a1f', pts: ['OTA releases and rollbacks', 'ADB logs, hotfixes'] },
  { n: '02', yr: '2022 – 2023', co: ['Smart', 'Code'], role: 'Support and deployment', c: '#2ee6a6', pts: ['POS, networks, fiscal devices', 'ITI full-stack .NET'] },
  { n: '03', yr: '2023 – 2024', co: ['MCIT'], role: 'Programming instructor', c: '#ffd166', pts: ['120+ students', 'About 85% completion'] },
  { n: '04', yr: '2024 – 2025', co: ['Extend', 'IT'], role: 'Flutter developer', c: '#ff7fa8', pts: ['Restaurant management apps', 'Dio, BLoC, WebSockets'] },
  { n: '05', yr: '2024 – 2026', co: ['DIC', 'UK / CZ'], role: 'Senior Flutter developer', c: '#6aa7ff', pts: ['Sustainability and IoT apps', 'International research teams'] },
  { n: '06', yr: '2025 – 2026', co: ['Esca', 'Food'], role: 'Technical consultant', c: '#c58bff', pts: ['Architecture reviews', 'Code audits'] },
  { n: '07', yr: '2025 – now', co: ['The Art', 'Click'], role: 'Senior Flutter developer', c: LIME, pts: ['Customer and merchant apps', 'Payments, push, CI/CD'] },
];
const CH_AR = [
  { co: ['Xiaomi', 'مصر'], role: 'اختبار يدوي', pts: ['إصدارات OTA والرجوع عنها', 'سجلات ADB وإصلاحات عاجلة'] },
  { co: ['Smart', 'Code'], role: 'دعم وتركيب', pts: ['نقاط البيع والشبكات والأجهزة الضريبية', 'ITI .NET المتكامل'] },
  { co: ['MCIT'], role: 'مدرّب برمجة', pts: ['أكثر من 120 طالباً', 'إكمال قرابة 85%'] },
  { co: ['Extend', 'IT'], role: 'مطوّر Flutter', pts: ['تطبيقات إدارة المطاعم', 'Dio وBLoC وWebSockets'] },
  { co: ['DIC', 'بريطانيا / التشيك'], role: 'مطوّر Flutter أول', pts: ['تطبيقات الاستدامة وإنترنت الأشياء', 'فرق بحثية دولية'] },
  { co: ['Esca', 'Food'], role: 'مستشار تقني', pts: ['مراجعات معمارية', 'تدقيق الكود'] },
  { co: ['The Art', 'Click'], role: 'مطوّر Flutter أول', pts: ['تطبيقات للعملاء والتجار', 'مدفوعات وإشعارات وCI/CD'] },
];
const chapter = (g, d0, i) => {
  const d = AR ? { ...d0, ...CH_AR[i] } : d0;
  g.fillStyle = d.c; g.fillRect(0, 0, W, H); bar(g, '#000');
  g.fillStyle = '#000'; g.textAlign = SIDE; g.direction = AR ? 'rtl' : 'ltr'; g.font = `600 30px ${FONT}`; g.direction = 'ltr'; g.fillText(`${d.n} / 07`, X, 200); g.direction = AR ? 'rtl' : 'ltr';
  pixels(g, GLYPH[i], AR ? W - 48 - 440 : 48, 260, 40, '#000');
  g.font = `${AR ? 900 : 800} ${AR ? 140 : 132}px ${FONT}`;
  d.co.forEach((l, k) => g.fillText(l, X2, 860 + k * (AR ? 150 : 128)));
  const y = 860 + d.co.length * (AR ? 150 : 128) + 10;
  g.font = `600 38px ${FONT}`; g.fillText(d.role, X, y);
  g.fillRect(48, y + 28, W - 96, 5);
  g.font = `700 34px ${FONT}`; g.fillText(d.yr, X, y + 86);
  g.font = `400 32px ${FONT}`; d.pts.forEach((t, k) => g.fillText(t, X, y + 160 + k * 50));
};

export const makeScreens = async () => {
  try { await document.fonts.load(`700 40px ${FONT}`); await document.fonts.load(`900 40px ${FONT}`); } catch (e) { /* fall back to system font */ }
  const tex = (draw) => {
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d'); draw(g);
    const t = new THREE.CanvasTexture(c); t.userData.canvas = c; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
  };
  const prof = tex(profile);
  return { profile: prof, about: tex(about), chapters: CH.map((d, i) => tex((g) => chapter(g, d, i))) };
};
