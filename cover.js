// Key art for each project, composed from its own screens: the album cover and the banner inside.
import { shotSrc } from './projects/data.js?v=10';

// Store images that already draw a phone around the screen: no second frame for these.
const FRAMED = new Set(['motobox', 'negoom', 'projectshub', 'pulsehub', 'qurani', 'seawise', 'ayadina']);

export const badge = (p) => `<span class="ph-badge"><img src="${p.logo}" alt=""></span>`;

function art(p, big) {
  const fig = (k, n, cls, i) => `<figure class="${cls}" style="--i:${i}"><img src="${shotSrc(p, k, n)}" alt="" loading="${big ? 'eager' : 'lazy'}" decoding="async"></figure>`;
  if (!p.m && !p.w) return { kind: 'bare', html: `<img class="cv-mark" src="${p.logo}" alt=""><ul class="cv-float">${p.stack.slice(0, 4).map((t, i) => `<li style="--i:${i}">${t}</li>`).join('')}</ul>` };
  // PowerK's only screen is a web dashboard shot, not a phone.
  if (p.slug === 'powerk') return { kind: 'panel', html: fig('m', 1, 'cv-panel', 0) };
  const phone = FRAMED.has(p.slug) ? 'cv-phone framed' : 'cv-phone';
  if (p.w) {
    let html = (p.w > 1 ? fig('w', 2, 'cv-web back', 0) : '') + fig('w', 1, 'cv-web', 1);
    const n = Math.min(p.m, big ? 2 : 1);
    for (let i = 1; i <= n; i++) html += fig('m', i, phone, i + 1);
    return { kind: `web p${n}${p.w > 1 ? '' : ' one'}`, html };
  }
  const n = Math.min(p.m, big ? 4 : 3);
  return { kind: `phones n${n}`, html: Array.from({ length: n }, (_, i) => fig('m', i + 1, phone, i)).join('') };
}

export function cover(p) {
  const a = art(p, false);
  return `<span class="cv ${a.kind}" style="--c:${p.color}">
    <span class="cv-head">${badge(p)}<span><b>${p.name}</b><i>${p.tagline}</i></span></span>
    <span class="cv-art">${a.html}</span>
  </span>`;
}

export function banner(p, actions) {
  const a = art(p, true);
  return `<div class="bnr"><div class="cv big ${a.kind}" style="--c:${p.color}">
    <div class="cv-copy">${badge(p)}
      <h3>${p.name}</h3>${p.ar ? `<small lang="ar" dir="rtl">${p.ar}</small>` : ''}
      <p>${p.tagline}</p>
      <ul>${p.tags.map((t) => `<li>${t}</li>`).join('')}</ul>
      <div class="cv-actions">${actions}</div>
    </div>
    <div class="cv-art">${a.html}</div>
  </div></div>`;
}
