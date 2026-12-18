const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const clamp = (v) => Math.min(1, Math.max(0, v));

// loader
let n = 0;
const tick = setInterval(() => {
  n = Math.min(100, n + 4);
  $('#count').textContent = n;
  if (n === 100) { clearInterval(tick); $('.loader').classList.add('done'); }
}, 30);

// Cairo time
const clock = () => {
  const now = new Date().toLocaleTimeString('en-GB', { timeZone: 'Africa/Cairo', hour: '2-digit', minute: '2-digit' });
  $('#time').textContent = $('#footTime').textContent = now;
};
clock();
setInterval(clock, 15000);

// manifesto words; blow.js pops them in from balloons. *word keeps its balloon's colour.
const copy = $('[data-words]');
const source = copy.textContent.trim().split(/\s+/);
copy.innerHTML = source.map((w) => `<span${w[0] === '*' ? ' class="k"' : ''}>${w.replace('*', '')}</span>`).join(' ');

const journey = $('.journey'), bar = $('.timeline i');
const chapters = $$('.chapters li'), marks = $$('.timeline button');
const themed = $$('main [data-theme]');

let chapter = 0;
function onScroll() {
  const vh = innerHeight;
  const j = journey.getBoundingClientRect();
  const tops = themed.map((s) => s.getBoundingClientRect().top);

  const p = clamp((-j.top - vh) / (j.height - vh * 2));
  bar.style.scale = `${p} 1`;
  // the phone turns half way between two chapters; change the words at the same moment
  const at = Math.round(p * (chapters.length - 1));
  if (at !== chapter) {
    chapter = at;
    chapters.forEach((li, i) => li.classList.toggle('on', i === at));
    marks.forEach((b, i) => b.classList.toggle('on', i === at));
    $('.journey-count').textContent = `0${at + 1} / 0${chapters.length}`;
  }

  let theme = 'black';
  themed.forEach((s, i) => { if (tops[i] < 40) theme = s.dataset.theme; });
  document.body.dataset.theme = theme;
}
let queued = false;
addEventListener('scroll', () => {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => { queued = false; onScroll(); });
}, { passive: true });
addEventListener('resize', onScroll);
addEventListener('load', onScroll);
onScroll();

marks.forEach((b, i) => b.addEventListener('click', () => {
  const top = journey.getBoundingClientRect().top + scrollY;
  scrollTo({ top: top + innerHeight + (i / (marks.length - 1)) * (journey.offsetHeight - innerHeight * 2), behavior: 'smooth' });
}));

// the language switch remembers the choice, so an Arabic browser can still read the English site
document.querySelectorAll('[data-lang]').forEach((a) => a.addEventListener('click', () => { try { localStorage.setItem('lang', a.dataset.lang); } catch (e) { /* private mode */ } }));
