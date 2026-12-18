// The Arabic wordmark: تهامي in Thmanyah Black with أحمد set small in the pocket under its first two letters,
// the gap carved out of the big word so the two lock together. Same API as sig.js.
(() => {
  const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.ceil(w), height: Math.ceil(h) });
  const face = (px, weight) => `${weight} ${px}px "Thmanyah Sans", "Noto Sans Arabic", system-ui, sans-serif`;
  const BIG = 'تهامي', SMALL = 'أحمد';

  function build(size, weight = 900) {
    const probe = canvas(1, 1).getContext('2d');
    probe.direction = 'rtl';
    const measure = (text, px) => { probe.font = face(px, weight); return probe.measureText(text); };
    const big = measure(BIG, size), alef = measure('ا', size);
    const small = size * .5, drop = size * .36, inset = size * .05, gap = size * .03;
    const sm = measure(SMALL, small);
    const cap = alef.actualBoundingBoxAscent, pad = size * .14, base = big.actualBoundingBoxAscent + pad;
    const width = big.width, w = width + pad * 2;
    const h = base + Math.max(big.actualBoundingBoxDescent, drop + sm.actualBoundingBoxDescent) + pad;

    const write = (g, text, px, x, y) => { g.direction = 'rtl'; g.textAlign = 'left'; g.font = face(px, weight); g.fillStyle = '#fff'; g.fillText(text, x, y); };
    const smallX = pad + width - sm.width - inset, smallY = base + drop;

    const letters = canvas(w, h), line = canvas(w, h);
    const a = letters.getContext('2d'), b = line.getContext('2d');
    write(a, BIG, size, pad, base);
    // cut a gap around the small word out of the big one, so it reads as set into it
    a.globalCompositeOperation = 'destination-out';
    a.lineJoin = 'round'; a.lineWidth = gap * 2; a.strokeStyle = '#000';
    a.direction = 'rtl'; a.textAlign = 'left'; a.font = face(small, weight);
    a.strokeText(SMALL, smallX, smallY);
    a.globalCompositeOperation = 'source-over';
    write(b, SMALL, small, smallX, smallY);

    const all = canvas(w, h), c = all.getContext('2d');
    c.drawImage(letters, 0, 0); c.drawImage(line, 0, 0);
    return { all, letters, line, width, pad, base, cap };
  }

  function tint(src, paint) {
    const out = canvas(src.width, src.height), g = out.getContext('2d');
    g.drawImage(src, 0, 0);
    g.globalCompositeOperation = 'source-in';
    g.fillStyle = typeof paint === 'function' ? paint(g) : paint;
    g.fillRect(0, 0, out.width, out.height);
    return out;
  }

  async function fill(el) {
    const style = getComputedStyle(el), size = 400;
    await document.fonts.load(`900 100px "Thmanyah Sans"`).catch(() => {});
    const m = build(size, 900);
    const art = document.createElement('span'), mask = `url(${m.all.toDataURL()}) 0 0/100% 100% no-repeat`;
    art.style.cssText = `display:inline-block;background:currentColor;width:${m.all.width / size}em;height:${m.all.height / size}em;margin:0 ${-m.pad / size}em;vertical-align:${-(m.all.height - m.base) / size}em;-webkit-mask:${mask};mask:${mask}`;
    const text = document.createElement('span');
    text.hidden = true; text.textContent = 'تهامي';
    el.replaceChildren(text, art);
    el.classList.add('ready');
  }

  window.lockup = { build, tint, fill };
  document.querySelectorAll('[data-lockup]').forEach(fill);
})();
