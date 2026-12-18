// The wordmark: TOHAMY with AHMED, in the same face, cut into the foot of "TO". One drawing, used everywhere.
(() => {
  const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.ceil(w), height: Math.ceil(h) });

  function build(size, weight = 800, spacing = 0) {
    const face = (px) => `${weight} ${px}px "Inter Tight", "Bricolage Grotesque", sans-serif`;
    const probe = canvas(1, 1).getContext('2d');
    const measure = (text, px) => { probe.font = face(px); probe.letterSpacing = `${spacing * px}px`; return probe.measureText(text); };
    const width = measure('TOHAMY', size).width, cap = measure('H', size).actualBoundingBoxAscent;
    const pad = width * .05, base = cap * 1.2, w = width + pad * 2, h = cap * 1.45;
    const write = (g, text, px, x) => {
      g.font = face(px); g.letterSpacing = `${spacing * px}px`; g.fillStyle = '#fff'; g.fillText(text, x, base);
    };
    const letters = canvas(w, h), line = canvas(w, h);
    const a = letters.getContext('2d', { willReadFrequently: true }), b = line.getContext('2d');
    write(a, 'TOHAMY', size, pad);

    // where the ink of a row of TOHAMY starts and ends, between two x positions
    const span = (y, from, to) => {
      const x0 = Math.max(0, Math.floor(from)), row = a.getImageData(x0, Math.round(y), Math.max(1, Math.ceil(to) - x0), 1).data;
      let first = -1, last = -1;
      for (let i = 3; i < row.length; i += 4) if (row[i] > 127) { if (first < 0) first = x0 + (i - 3) / 4; last = x0 + (i - 3) / 4 + 1; }
      return first < 0 ? [x0, Math.ceil(to)] : [first, last];
    };

    // AHMED sits where the feet of "TO" were: A on the T's leg, M and D grown out of the O's two sides
    const t = measure('T', size), to = measure('TO', size);
    const tLeft = pad - t.actualBoundingBoxLeft, oStart = pad + t.width, oRight = pad + to.actualBoundingBoxRight;
    const rise = cap * .41, gap = Math.max(cap * .055, 1.5), top = base - rise, stroke = rise * .215, air = rise * .11;
    const stem = span(base - cap * .4, tLeft, oStart)[0];
    const oLeft = span(base - cap * .5, oStart, oRight)[0], o = oRight - oLeft;
    const rimLeft = span(top, oStart, oRight)[0], rimRight = span(top, oStart, oRight + 3)[1];
    const aRight = stem + (rimLeft - stem) * .48, mRight = oLeft + o * .41, dLeft = oLeft + o * .71;

    // slice the feet off the T and the O
    a.clearRect(tLeft - 2, top - gap, oRight - tLeft + 2 + gap * .5, h - (top - gap));

    // H and E are drawn, not typed, so every stem in AHMED weighs the same
    const shape = (points) => {
      b.beginPath();
      points.forEach(([x, y], i) => b[i ? 'lineTo' : 'moveTo'](x, y));
      b.closePath(); b.fill();
    };
    const flat = stroke * .74, waist = top + rise * .5 - flat / 2;
    b.fillStyle = '#fff';
    const h0 = aRight + air * .4, h1 = rimLeft - air * .8;
    shape([[h0, top], [h0 + stroke, top], [h0 + stroke, waist], [h1 - stroke, waist], [h1 - stroke, top], [h1, top],
      [h1, base], [h1 - stroke, base], [h1 - stroke, waist + flat], [h0 + stroke, waist + flat], [h0 + stroke, base], [h0, base]]);
    const e0 = mRight + air * .7, e1 = dLeft - air * .7;
    shape([[e0, top], [e1, top], [e1, top + flat], [e0 + stroke, top + flat], [e0 + stroke, waist], [e1 - flat * .4, waist],
      [e1 - flat * .4, waist + flat], [e0 + stroke, waist + flat], [e0 + stroke, base - flat], [e1, base - flat], [e1, base], [e0, base]]);

    // A: its left side is upright, carrying on from the T's leg
    const apex = (aRight - stem) * .56, leg = stroke * 1.12;
    const inner = (y) => stem + apex + (aRight - stem - apex) * (y - top) / rise - leg;
    const bar = base - rise * .2, hole = base - rise * .4, roof = top + stroke;
    b.beginPath();
    [[stem, base], [stem, top], [stem + apex, top], [aRight, base], [inner(base), base], [inner(bar), bar], [stem + stroke, bar], [stem + stroke, base]]
      .forEach(([x, y], i) => b[i ? 'lineTo' : 'moveTo'](x, y));
    b.closePath();
    b.moveTo(stem + stroke, hole); b.lineTo(inner(hole), hole); b.lineTo(Math.max(stem + stroke, inner(roof)), roof); b.lineTo(stem + stroke, roof);
    b.closePath();
    b.fill('evenodd');

    // M: the left side of the O coming down, pushed in at the middle
    const mid = (oLeft + mRight) / 2, waist_ = o * .05, side = rimLeft + stroke * 1.12;
    b.beginPath();
    b.moveTo(rimLeft, top);
    b.bezierCurveTo(rimLeft + waist_, top + rise * .3, rimLeft + waist_, base - rise * .3, rimLeft, base);
    b.lineTo(side, base);
    b.bezierCurveTo(side + waist_ * .5, base - rise * .12, side + waist_ * .7, base - rise * .28, side + waist_ * .7, top + rise * .55);
    b.lineTo(mid, base - rise * .02);
    b.lineTo(mRight - stroke, top + rise * .5);
    b.lineTo(mRight - stroke, base);
    b.lineTo(mRight, base);
    b.lineTo(mRight, top);
    b.lineTo(mRight - stroke * 1.05, top);
    b.lineTo(mid, base - rise * .42);
    b.lineTo(rimLeft + stroke * 1.2, top);
    b.closePath();
    b.fill();

    // D: its bowl is the right side of the O carrying on, one clean curve down to the baseline
    const wide = rimRight - dLeft, within = rimRight - stroke * 1.15;
    b.beginPath();
    b.moveTo(dLeft, top);
    b.lineTo(rimRight, top);
    b.bezierCurveTo(rimRight - wide * .02, top + rise * .6, dLeft + wide * .72, base, dLeft + wide * .34, base);
    b.lineTo(dLeft, base); b.closePath();
    b.moveTo(dLeft + stroke, top + stroke);
    b.lineTo(within, top + stroke);
    b.bezierCurveTo(within - wide * .02, top + rise * .58, dLeft + wide * .6, base - stroke, dLeft + stroke * 1.1, base - stroke);
    b.lineTo(dLeft + stroke, base - stroke); b.closePath();
    b.fill('evenodd');

    const all = canvas(w, h), c = all.getContext('2d');
    c.drawImage(letters, 0, 0); c.drawImage(line, 0, 0);
    return { all, letters, line, width, pad, base, cap };
  }

  // recolour a white drawing; paint may be a colour or a gradient factory
  function tint(src, paint) {
    const out = canvas(src.width, src.height), g = out.getContext('2d');
    g.drawImage(src, 0, 0);
    g.globalCompositeOperation = 'source-in';
    g.fillStyle = typeof paint === 'function' ? paint(g) : paint;
    g.fillRect(0, 0, out.width, out.height);
    return out;
  }

  // swap an element's text for the mark; sizes are in em so it keeps following the font size
  async function fill(el) {
    const style = getComputedStyle(el), size = 400;
    await document.fonts.load(`${style.fontWeight} 100px "Inter Tight"`).catch(() => {});
    const m = build(size, style.fontWeight, -.045);
    // the mark is a mask over currentColor, so it follows the text colour (the nav turns dark on light sections)
    const art = document.createElement('span'), mask = `url(${m.all.toDataURL()}) 0 0/100% 100% no-repeat`;
    art.style.cssText = `display:inline-block;background:currentColor;width:${m.all.width / size}em;height:${m.all.height / size}em;margin:0 ${-m.pad / size}em;vertical-align:${-(m.all.height - m.base) / size}em;-webkit-mask:${mask};mask:${mask}`;
    const text = document.createElement('span');
    text.hidden = true; text.textContent = 'TOHAMY';
    el.replaceChildren(text, art);
    el.classList.add('ready');
  }

  window.lockup = { build, tint, fill };
  document.querySelectorAll('[data-lockup]').forEach(fill);
})();
