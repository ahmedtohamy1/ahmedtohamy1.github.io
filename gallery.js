// Projects as a Mac Photos library: every project is an album, every screen is a photo.
import { PROJECTS as EN, CATS as EN_CATS, shotSrc } from './projects/data.js?v=10';
import { cover, banner, badge } from './cover.js?v=4';
import { AR, G } from './i18n.js?v=1';

// Arabic: lay the translated copy over each project. The Latin name stays searchable.
const COPY = AR ? await import('./projects/data-ar.js?v=1') : null;
const CATS = AR ? COPY.CATS : EN_CATS;
const PROJECTS = AR ? EN.map((p) => ({ ...p, ...(COPY.AR[p.slug] || {}), en: p.name, name: p.ar || p.name, ar: '', role: COPY.ROLES[p.role] || p.role, links: p.links.map(([l, h]) => [COPY.LINKS[l] || l, h]) })) : EN;

const root = document.querySelector('.ph');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const svg = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const IC = {
  albums: svg('<rect x="3" y="7" width="18" height="13" rx="2.5"/><path d="M6 4h12"/>'),
  library: svg('<rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="9" cy="10" r="1.6"/><path d="m4 18 6-5 4 3 3-2 3 3"/>'),
  mobile: svg('<rect x="7" y="3" width="10" height="18" rx="2.5"/><path d="M11 18h2"/>'),
  web: svg('<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c3 3 3 14 0 17-3-3-3-14 0-17z"/>'),
  pos: svg('<path d="M5 9h14l-1 11H6zM9 9V7a3 3 0 0 1 6 0v2"/>'),
  tools: svg('<path d="M14.5 6.5a4 4 0 0 0 5 5L11 20l-4-4 8.5-8.5zM15 6l3-2"/>'),
  back: svg(AR ? '<path d="m10 6 6 6-6 6"/>' : '<path d="m14 6-6 6 6 6"/>'),
  next: svg(AR ? '<path d="m14 6-6 6 6 6"/>' : '<path d="m10 6 6 6-6 6"/>'),
  play: svg('<path d="M8 5.5v13l11-6.5z"/>'),
  pause: svg('<path d="M9 6v12M15 6v12"/>'),
  info: svg('<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8v.1"/>'),
  search: svg('<circle cx="11" cy="11" r="6"/><path d="m16 16 4 4"/>'),
  chev: svg('<path d="m9 5 7 7-7 7"/>'),
};

const photos = (p) => ['m', 'w'].flatMap((k) => Array.from({ length: p[k] }, (_, i) => ({ p, k, src: shotSrc(p, k, i + 1), n: i + 1 })));
const ALL = PROJECTS.flatMap(photos);
const bySlug = (s) => PROJECTS.find((p) => p.slug === s);
const plural = (n, w) => (w === 'screen' ? G.screens(n) : G.albumsN(n));
const state = { view: 'albums', cat: 'all', slug: null, q: '', kind: 'all', info: true };
let shown = [], at = 0, timer = 0, pushed = false;

root.innerHTML = `
<div class="ph-win">
  <aside class="ph-side">
    <div class="ph-lights"><button type="button" data-act="home" aria-label="${G.homeLabel}"></button><button type="button" data-act="info" aria-label="${G.infoLabel}"></button><button type="button" data-act="full" aria-label="${G.fullLabel}"></button></div>
    <nav class="ph-nav" aria-label="${G.library}"></nav>
  </aside>
  <div class="ph-main">
    <header class="ph-bar">
      <button type="button" class="ph-ic" data-act="back" aria-label="${G.back}">${IC.back}</button>
      <div class="ph-title"><strong></strong><span></span></div>
      <div class="ph-seg" role="group" aria-label="${G.kinds}"></div>
      <label class="ph-zoom"><span class="sr">${G.thumbSize}</span><i></i><input type="range" min="0" max="100" value="45"><i></i></label>
      <button type="button" class="ph-ic" data-act="play" aria-label="${G.slideshow}">${IC.play}</button>
      <button type="button" class="ph-ic" data-act="info" aria-label="${G.projectInfo}">${IC.info}</button>
      <label class="ph-search">${IC.search}<input type="search" placeholder="${G.search}" aria-label="${G.searchLabel}"></label>
    </header>
    <div class="ph-body"><div class="ph-content"><div class="ph-scroll" tabindex="-1"></div></div><aside class="ph-info" aria-label="${G.details}"></aside></div>
  </div>
  <div class="ph-view" hidden role="dialog" aria-label="${G.viewer}">
    <header><button type="button" class="ph-ic" data-act="close" aria-label="${G.closeViewer}">${IC.back}</button><div class="ph-title"><strong></strong><span></span></div><button type="button" class="ph-ic" data-act="play" aria-label="${G.slideshow}">${IC.play}</button></header>
    <figure><img alt=""></figure>
    <button type="button" class="ph-arrow" data-act="prev" aria-label="${G.prev}">${IC.back}</button>
    <button type="button" class="ph-arrow" data-act="next" aria-label="${G.next}">${IC.next}</button>
    <div class="ph-film"><div class="ph-strip"></div></div>
  </div>
</div>`;

const win = root.querySelector('.ph-win');
const $ = (s) => root.querySelector(s);
const nav = $('.ph-nav'), scroll = $('.ph-scroll'), info = $('.ph-info'), seg = $('.ph-seg'), view = $('.ph-view'), strip = $('.ph-strip');

// Arrows beside anything that scrolls; each shows only while there is more that way.
function rail(el, host) {
  const [prev, next] = ['prev', 'next'].map((side) => {
    const b = document.createElement('button');
    b.type = 'button'; b.hidden = true; b.innerHTML = IC.chev;
    b.setAttribute('aria-label', side === 'next' ? G.scrollNext : G.scrollPrev);
    host.append(b);
    return b;
  });
  let x = false;
  const sync = () => {
    const dx = el.scrollWidth - el.clientWidth, dy = el.scrollHeight - el.clientHeight;
    x = dx > dy;
    const max = x ? dx : dy, pos = x ? Math.abs(el.scrollLeft) : el.scrollTop;
    prev.className = `ph-go ${x ? 'x' : 'y'} prev`; next.className = `ph-go ${x ? 'x' : 'y'} next`;
    prev.hidden = max < 12 || pos < 8; next.hidden = max < 12 || pos > max - 8;
  };
  const go = (dir) => {
    const behavior = reduce ? 'auto' : 'smooth';
    if (!x && dir < 0 && el === scroll) return el.scrollTo({ top: 0, behavior });
    el.scrollBy({ [x ? 'left' : 'top']: dir * (x && AR ? -1 : 1) * (x ? el.clientWidth : el.clientHeight) * 0.8, behavior });
  };
  prev.onclick = () => go(-1); next.onclick = () => go(1);
  el.addEventListener('scroll', sync, { passive: true });
  el.addEventListener('load', sync, true);
  new ResizeObserver(sync).observe(el);
  new MutationObserver(() => requestAnimationFrame(sync)).observe(el, { childList: true });
}
rail(nav, $('.ph-side'));
rail(scroll, $('.ph-content'));
rail(strip, $('.ph-film'));

const match = (p) => !state.q || [p.name, p.en, p.ar, p.tagline, ...p.tags, ...p.stack].join(' ').toLowerCase().includes(state.q);
const pool = () => PROJECTS.filter((p) => (state.cat === 'all' || p.cat === state.cat) && match(p));

const item = (icon, label, n, attrs, on) => `<button type="button" ${attrs} aria-current="${on}">${icon}<span>${label}</span><em>${n}</em></button>`;
function drawNav() {
  const inAlbums = state.view === 'albums';
  const left = nav.scrollLeft, top = nav.scrollTop;
  nav.innerHTML = `<h3>${G.library}</h3>
    ${item(IC.albums, G.projects, PROJECTS.length, 'data-go="albums" data-cat="all"', inAlbums && state.cat === 'all')}
    ${item(IC.library, G.allScreens, ALL.length, 'data-go="library"', state.view === 'library')}
    <h3>${G.folders}</h3>
    ${Object.entries(CATS).map(([k, label]) => item(IC[k], label, PROJECTS.filter((p) => p.cat === k).length, `data-go="albums" data-cat="${k}"`, inAlbums && state.cat === k)).join('')}
    <h3 class="ph-wide">${G.albums}</h3>
    ${PROJECTS.map((p) => `<button type="button" class="ph-wide" data-open="${p.slug}" aria-current="${state.slug === p.slug}">${badge(p)}<span>${p.name}</span></button>`).join('')}`;
  nav.scrollLeft = left; nav.scrollTop = top;
}

const thumb = (x, i) => `<button type="button" class="ph-shot ${x.k}" data-i="${i}" aria-label="${G.screenAria(x.p.name, x.n)}"><img src="${x.src}" alt="" loading="lazy" decoding="async"></button>`;
const grid = (list, from) => `<div class="ph-grid">${list.map((x, i) => thumb(x, from + i)).join('')}<i></i></div>`;

const albumTile = (p, n) => `<button type="button" class="ph-album" data-open="${p.slug}" style="--n:${n}" aria-label="${p.name}">
    <span class="ph-cover">${cover(p)}</span>
    <span>${p.tags[0]} · ${p.m + p.w ? plural(p.m + p.w, 'screen') : p.year}</span>
  </button>`;

function albumsHTML() {
  const list = pool();
  let n = 0;
  if (!list.length) return `<p class="ph-empty">${G.empty(state.q.replace(/[<>&]/g, ''))}</p>`;
  return Object.entries(CATS).map(([k, label]) => {
    const g = list.filter((p) => p.cat === k);
    return g.length ? `<section><h4>${label}<em>${plural(g.length, 'album')}</em></h4><div class="ph-albums">${g.map((p) => albumTile(p, n++)).join('')}</div></section>` : '';
  }).join('');
}

function libraryHTML() {
  shown = [];
  return PROJECTS.filter((p) => match(p) && (p.m || p.w)).map((p) => {
    const list = photos(p).filter((x) => state.kind === 'all' || x.k === state.kind);
    if (!list.length) return '';
    const from = shown.length; shown.push(...list);
    return `<section><h4><button type="button" data-open="${p.slug}">${badge(p)}${p.name} ${IC.next}</button><em>${p.year}</em></h4>${grid(list, from)}</section>`;
  }).join('') || `<p class="ph-empty">${G.nothing}</p>`;
}

function albumHTML(p) {
  const all = photos(p), list = all.filter((x) => state.kind === 'all' || x.k === state.kind);
  shown = list;
  const group = (k, label) => { const g = list.filter((x) => x.k === k); return g.length ? `<h4>${label}<em>${plural(g.length, 'screen')}</em></h4>${grid(g, list.indexOf(g[0]))}` : ''; };
  const actions = (list.length ? `<button type="button" data-act="play">${IC.play}${G.play}</button>` : '') + p.links.slice(0, 2).map(([label, href]) => `<a href="${href}" target="_blank" rel="noopener">${label} ↗</a>`).join('');
  return `${banner(p, actions)}
    <div class="ph-story">${p.about.map((t) => `<p>${t}</p>`).join('')}
      ${p.features.length ? `<ul>${p.features.map(([t, d]) => `<li style="--c:${p.color}"><b>${t}</b><span>${d}</span></li>`).join('')}</ul>` : ''}
    </div>
    ${group('m', G.phone)}${group('w', G.webDesktop)}`;
}

const infoHTML = (p) => {
  const i = PROJECTS.indexOf(p), at = (d) => PROJECTS[(i + d + PROJECTS.length) % PROJECTS.length];
  return `<h4>${G.info}</h4>
  <dl><dt>${G.type}</dt><dd>${CATS[p.cat]}</dd><dt>${G.role}</dt><dd>${p.role}</dd><dt>${G.year}</dt><dd>${p.year}</dd>
  <dt>${G.keywords}</dt><dd>${p.tags.map((t) => `<span>${t}</span>`).join('')}</dd>
  <dt>${G.builtWith}</dt><dd>${p.stack.map((t) => `<span>${t}</span>`).join('')}</dd></dl>
  ${p.links.map(([label, href]) => `<a href="${href}" target="_blank" rel="noopener">${label} ↗</a>`).join('')}
  <nav><button type="button" data-open="${at(-1).slug}">${IC.back}${at(-1).name}</button><button type="button" data-open="${at(1).slug}">${at(1).name}${IC.next}</button></nav>`;
};

// Story blocks and screens slide in as they are reached.
const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); } }), { root: null, rootMargin: '0px 0px -40px' });

function render(keep) {
  const p = state.view === 'album' ? bySlug(state.slug) : null;
  const top = scroll.scrollTop;
  win.dataset.view = state.view;
  win.classList.toggle('has-info', !!p && state.info);
  drawNav();
  shown = [];
  seen.disconnect();
  scroll.classList.toggle('enter', !keep);
  scroll.innerHTML = p ? albumHTML(p) : state.view === 'library' ? libraryHTML() : albumsHTML();
  info.innerHTML = p ? infoHTML(p) : '';
  scroll.scrollTop = keep ? top : 0;
  $('.ph-bar .ph-title strong').textContent = p ? p.name : state.view === 'library' ? G.allScreens : state.cat === 'all' ? G.projects : CATS[state.cat];
  $('.ph-bar .ph-title span').textContent = p ? (p.m + p.w ? plural(p.m + p.w, 'screen') : p.year) : state.view === 'library' ? plural(shown.length, 'screen') : plural(pool().length, 'album');
  const kinds = state.view === 'library' || (p && p.m && p.w);
  seg.innerHTML = kinds ? [['all', G.all], ['m', G.phone], ['w', G.web]].map(([k, l]) => `<button type="button" data-kind="${k}" aria-pressed="${state.kind === k}">${l}</button>`).join('') : '';
  if (!keep && !reduce) scroll.querySelectorAll('.ph-story>*, .ph-story li, .ph-grid').forEach((el, i) => { el.style.transitionDelay = `${(i % 4) * 60}ms`; el.classList.add('ph-reveal'); seen.observe(el); });
  scroll.querySelectorAll('.ph-grid').forEach((g) => {
    const host = document.createElement('div');
    host.className = 'ph-rail';
    g.before(host); host.append(g); rail(g, host);
  });
  // Justified rows need each photo's real shape.
  scroll.querySelectorAll('.ph-shot img').forEach((img) => {
    const fit = () => img.parentElement.style.setProperty('--ar', (img.naturalWidth / img.naturalHeight).toFixed(3));
    img.complete && img.naturalWidth ? fit() : img.addEventListener('load', fit, { once: true });
  });
}

// Open a change of place with the cover growing into the hero where the browser can.
function move(change, from) {
  const run = () => { change(); render(); };
  if (!document.startViewTransition || reduce || document.hidden) return run();
  if (from) from.style.viewTransitionName = 'ph-hero';
  document.startViewTransition(() => { if (from) from.style.viewTransitionName = ''; run(); });
}

function open(slug, from) {
  closeView();
  if (location.hash !== `#work/${slug}`) { history[pushed ? 'replaceState' : 'pushState'](null, '', `#work/${slug}`); pushed = true; }
  move(() => Object.assign(state, { view: 'album', slug, kind: 'all', info: innerWidth > 1100 ? true : state.info }), from);
}

function goto(view, cat = 'all') {
  if (location.hash.startsWith('#work/')) history.replaceState(null, '', '#work');
  pushed = false;
  move(() => Object.assign(state, { view, cat, slug: null, kind: 'all' }));
}

function back() {
  if (!view.hidden) return closeView();
  if (pushed) return history.back();
  goto('albums', state.cat);
}

function show(i, from = (i < at) === AR ? 'from-right' : 'from-left') {
  at = (i + shown.length) % shown.length;
  const x = shown[at];
  const img = view.querySelector('figure img');
  img.className = ''; void img.offsetWidth; img.className = from;
  img.src = x.src;
  view.querySelector('figure img').alt = G.screenAria(x.p.name, x.n);
  view.querySelector('.ph-title strong').textContent = x.p.name;
  view.querySelector('.ph-title span').textContent = G.of(at + 1, shown.length);
  [...strip.children].forEach((b, j) => b.setAttribute('aria-current', j === at));
  const cur = strip.children[at];
  const centre = cur.offsetLeft + cur.clientWidth / 2 - strip.clientWidth / 2;
  strip.scrollTo({ left: AR ? centre - strip.scrollWidth + strip.clientWidth : centre, behavior: reduce ? 'auto' : 'smooth' });
}

function openView(i) {
  strip.innerHTML = shown.map((x, j) => `<button type="button" data-s="${j}" aria-label="${G.screenN(j + 1)}"><img src="${x.src}" alt="" loading="lazy"></button>`).join('');
  view.hidden = false;
  show(i, 'zoom-in');
  view.querySelector('[data-act=close]').focus({ preventScroll: true });
}

function play(on) {
  clearInterval(timer); timer = 0;
  if (on) timer = setInterval(() => show(at + 1), 2600);
  view.classList.toggle('playing', on);
  view.querySelector('[data-act=play]').innerHTML = on ? IC.pause : IC.play;
}

function closeView() { play(false); view.hidden = true; }

function full(on) {
  win.classList.toggle('full', on);
  document.documentElement.classList.toggle('ph-lock', on);
}

root.addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  const d = b.dataset;
  if (d.open) return open(d.open, b.querySelector('.ph-cover'));
  if (d.go) return goto(d.go, d.cat);
  if (d.kind) { state.kind = d.kind; return render(); }
  if (d.i) return openView(+d.i);
  if (d.s) { play(false); return show(+d.s); }
  if (d.act === 'back') back();
  if (d.act === 'home') { closeView(); goto('albums'); }
  if (d.act === 'info') { state.info = !state.info; win.classList.toggle('has-info', state.view === 'album' && state.info); }
  if (d.act === 'full') full(!win.classList.contains('full'));
  if (d.act === 'close') closeView();
  if (d.act === 'prev') { play(false); show(at - 1); }
  if (d.act === 'next') { play(false); show(at + 1); }
  if (d.act === 'play') {
    if (!view.hidden) return play(!timer);
    if (!shown.length) return;
    openView(0); play(true);
  }
});

// Covers lean towards the pointer.
root.addEventListener('pointermove', (e) => {
  const c = e.target.closest('.ph-album')?.querySelector('.ph-cover'); if (!c || e.pointerType !== 'mouse' || reduce) return;
  const r = c.getBoundingClientRect();
  c.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 9}deg`);
  c.style.setProperty('--rx', `${(0.5 - (e.clientY - r.top) / r.height) * 9}deg`);
});
scroll.addEventListener('scroll', () => {
  const b = scroll.querySelector('.cv.big'); if (b && !reduce) b.style.setProperty('--par', `${Math.min(scroll.scrollTop, 460) * 0.18}px`);
}, { passive: true });

let swipe = null;
view.addEventListener('pointerdown', (e) => { swipe = e.target.closest('figure') ? e.clientX : null; });
view.addEventListener('pointerup', (e) => { if (swipe !== null && Math.abs(e.clientX - swipe) > 50) { play(false); show(at + ((e.clientX < swipe) === AR ? -1 : 1)); } swipe = null; });

$('.ph-zoom input').addEventListener('input', (e) => win.style.setProperty('--zoom', e.target.value / 100));
$('.ph-search input').addEventListener('input', (e) => {
  state.q = e.target.value.trim().toLowerCase();
  if (state.view === 'album') { state.view = 'albums'; state.slug = null; state.cat = 'all'; history.replaceState(null, '', '#work'); pushed = false; }
  render();
});

addEventListener('keydown', (e) => {
  if (e.target.matches('input')) return;
  const r = win.getBoundingClientRect();
  if (r.bottom < 0 || r.top > innerHeight) return;
  if (!view.hidden) {
    if (e.key === (AR ? 'ArrowRight' : 'ArrowLeft')) { play(false); show(at - 1); }
    else if (e.key === (AR ? 'ArrowLeft' : 'ArrowRight')) { play(false); show(at + 1); }
    else if (e.key === ' ') { e.preventDefault(); play(!timer); }
    else if (e.key === 'Escape') closeView();
  } else if (e.key === 'Escape') {
    if (win.classList.contains('full')) full(false);
    else if (state.view === 'album') back();
  }
});

function fromURL() {
  const slug = location.hash.startsWith('#work/') && location.hash.slice(6);
  closeView();
  if (slug && bySlug(slug)) Object.assign(state, { view: 'album', slug, kind: 'all' });
  else { pushed = false; if (state.view === 'album') Object.assign(state, { view: 'albums', slug: null, kind: 'all' }); }
  render();
  return slug && bySlug(slug);
}
addEventListener('popstate', fromURL);
state.info = innerWidth > 1100;
if (fromURL()) addEventListener('load', () => setTimeout(() => root.querySelector('.ph-win').scrollIntoView(), 900), { once: true });
