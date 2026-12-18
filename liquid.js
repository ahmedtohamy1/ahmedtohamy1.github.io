// Liquid sections (hero, footer): black-and-silver fluid, colour where the cursor passes, glassy chrome word.
// The fluid is drawn into a quarter-size buffer (it is soft anyway), so the full-size pass
// only does a few texture lookups per pixel.
const AR = document.documentElement.lang === 'ar';
const FACE = AR ? '"Thmanyah Sans", system-ui, sans-serif' : '"Inter Tight", "Bricolage Grotesque", sans-serif';
document.querySelectorAll('.liquid').forEach((canvas) => {
  const section = canvas.parentElement;
  const slot = section.querySelector('.chrome-word');
  const word = slot.textContent.trim(), weight = slot.dataset.weight || 600;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, depth: false });
  if (!gl) return void lockup.fill(slot);
  // phones allow about 8 WebGL contexts and this page has more, so the browser may drop this one:
  // fall back to the plain white wordmark instead of leaving the section empty
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    cancelAnimationFrame(frame);
    section.classList.remove('has-liquid');
    canvas.style.display = 'none';
    lockup.fill(slot);
  });

  const VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';

  const FLUID = `
  precision mediump float;
  uniform vec2 res;
  uniform float t;
  uniform sampler2D trail;

  float hash(vec2 p){ vec3 q = fract(p.xyx*.1031); q += dot(q, q.yzx+33.33); return fract((q.x+q.y)*q.z); }
  float noise(vec2 p){
    vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
    return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+1.), f.x), f.y);
  }
  float liquid(vec2 p, vec2 q){
    float v = noise(p + 2.2*q) * .75 + noise(p*2.1 - 1.6*q) * .25;
    return smoothstep(.54, .82, v) * .17 + pow(smoothstep(.64, .86, v), 2.) * .45
         + smoothstep(.03, .0, abs(v - .45)) * .05;
  }

  void main(){
    vec2 uv = gl_FragCoord.xy / res;
    float m = smoothstep(.04, .9, texture2D(trail, uv).r);
    vec2 e = vec2(.02, 0.);
    vec2 push = vec2(texture2D(trail, uv + e.xy).r - texture2D(trail, uv - e.xy).r,
                     texture2D(trail, uv + e.yx).r - texture2D(trail, uv - e.yx).r);
    vec2 p = mat2(.8,-.6,.6,.8) * vec2(uv.x * res.x / res.y, uv.y) * vec2(1.5, 2.3) - push * 1.4;
    vec2 q = vec2(noise(p*.9 + t*.07), noise(p*.9 + 5.2 - t*.06));
    float d = m * .14;
    vec3 c = vec3(liquid(p + d, q), liquid(p, q), liquid(p - d, q));
    vec3 spectrum = .5 + .5 * cos(6.283 * (q.x*1.6 + uv.x + uv.y + vec3(0., .33, .67)));
    c = mix(c, c * spectrum * 2.4 + spectrum * c.g * .5, m);
    c *= .55 + .45 * smoothstep(0., .5, uv.y);
    gl_FragColor = vec4(c + .018, 1.);
  }`;

  const GLASS = `
  precision mediump float;
  uniform vec2 res;
  uniform float t, bevel;
  uniform sampler2D fluid, word;

  void main(){
    vec2 uv = gl_FragCoord.xy / res;
    vec3 col = texture2D(fluid, uv).rgb;
    vec2 flow = vec2(texture2D(fluid, fract(uv*.9 + vec2(t*.012, .3))).g,
                     texture2D(fluid, fract(uv*.9 + vec2(.5, t*.01))).g);
    vec2 wuv = uv + (flow - .12) * .012;
    vec2 m = texture2D(word, wuv).rg;                 // r: letter shape, g: blurred height
    if (m.r > .01) {
      vec2 e = vec2(max(3., bevel * .25)) / res;
      vec2 g = vec2(texture2D(word, wuv + vec2(e.x,0.)).g - texture2D(word, wuv - vec2(e.x,0.)).g,
                    texture2D(word, wuv + vec2(0.,e.y)).g - texture2D(word, wuv - vec2(0.,e.y)).g);
      vec2 n = -g * 4.;                                // points out of the nearest edge
      float rim = 1. - smoothstep(.5, .92, m.g);
      float lit = smoothstep(.0, .55, abs(dot(n, vec2(-.55, .83))));

      vec3 glass = vec3(.19) + texture2D(fluid, uv + n*.1).rgb * .55;
      // thin bright lip, split into colours at the very edge
      vec3 lip = vec3(texture2D(word, wuv + n*.0022).g, m.g, texture2D(word, wuv - n*.0022).g);
      lip = smoothstep(.45, .56, lip) * (1. - smoothstep(.57, .72, lip));
      lip = mix(lip, vec3(lip.g), .6);              // keep the colour fringe subtle
      glass += lip * (.2 + lit * .85) * smoothstep(.02, .3, flow.x + flow.y + lit*.12);
      // molten highlights that drift along the bevel
      float blob = texture2D(fluid, fract(wuv*vec2(2.3, 1.7) + n*.22 + vec2(t*.02, 0.))).g;
      glass += smoothstep(.07, .3, blob) * smoothstep(.0, .6, rim + .2) * 1.15;

      col = mix(col, glass, smoothstep(.15, .85, m.r));
    }
    gl_FragColor = vec4(col, 1.);
  }`;

  const shader = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s));
    return s;
  };
  const program = (frag, names) => {
    const p = gl.createProgram();
    gl.attachShader(p, shader(gl.VERTEX_SHADER, VERT));
    gl.attachShader(p, shader(gl.FRAGMENT_SHADER, frag));
    gl.bindAttribLocation(p, 0, 'p');
    gl.linkProgram(p);
    return { p, ok: gl.getProgramParameter(p, gl.LINK_STATUS), u: Object.fromEntries(names.map((n) => [n, gl.getUniformLocation(p, n)])) };
  };
  const fluid = program(FLUID, ['res', 't', 'trail']);
  const glass = program(GLASS, ['res', 't', 'bevel', 'fluid', 'word']);
  if (!fluid.ok || !glass.ok) return;

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);

  // one texture per unit: 0 cursor trail, 1 fluid buffer, 2 wordmark mask
  const texture = (unit) => {
    const tex = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]])
      gl.texParameteri(gl.TEXTURE_2D, k, v);
    return tex;
  };
  texture(0);
  const fluidTex = texture(1);
  texture(2);
  const fbo = gl.createFramebuffer();

  // cursor trail, painted on a tiny 2D canvas
  const trail = document.createElement('canvas');
  trail.width = 160; trail.height = 90;
  const tg = trail.getContext('2d');
  tg.fillStyle = '#000';
  tg.fillRect(0, 0, 160, 90);
  const dab = (x, y, strength) => {
    const r = tg.createRadialGradient(x, y, 0, x, y, 17);
    r.addColorStop(0, `rgba(255,255,255,${strength})`);
    r.addColorStop(1, 'rgba(255,255,255,0)');
    tg.fillStyle = r;
    tg.fillRect(x - 17, y - 17, 34, 34);
  };
  let pointer = null, movedAt = -1e4;
  section.addEventListener('pointermove', (e) => {
    const b = section.getBoundingClientRect();
    pointer = { x: ((e.clientX - b.left) / b.width) * 160, y: ((e.clientY - b.top) / b.height) * 90 };
    movedAt = performance.now();
  });

  const mask = document.createElement('canvas');
  let fw = 2, fh = 2, bevel = 12;
  const layout = () => {
    const scale = Math.min(devicePixelRatio, 1.25);
    const f = section.getBoundingClientRect(), s = slot.getBoundingClientRect();
    if (!s.width) return;
    canvas.width = mask.width = Math.round(f.width * scale);
    canvas.height = mask.height = Math.round(f.height * scale);
    fw = Math.max(2, Math.round(f.width / 4));
    fh = Math.max(2, Math.round(f.height / 4));

    gl.activeTexture(gl.TEXTURE1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, fw, fh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, fluidTex, 0);

    const g = mask.getContext('2d');
    g.fillStyle = '#000';
    g.fillRect(0, 0, mask.width, mask.height);
    g.globalCompositeOperation = 'lighter';
    const font = (px) => `${weight} ${px}px ${FACE}`;
    g.direction = AR ? 'rtl' : 'ltr';
    g.font = font(100);
    const signed = slot.hasAttribute('data-signed');
    let size = (100 * s.width * scale) / g.measureText(word).width;
    if (AR && signed) size = Math.min(size, Math.min(f.height * scale * 0.4, s.width * scale * 0.45));   // the Arabic word is short and tall, so height decides
    g.font = font(size);
    g.textAlign = 'center';
    const x = (s.left - f.left + s.width / 2) * scale;
    const y = (s.bottom - f.top) * scale - size * 0.04;
    if (!signed) {          // the footer spells the whole name, so it needs no signature
      g.fillStyle = '#f00';
      g.fillText(word, x, y);
      g.shadowColor = '#0f0';
      g.shadowBlur = bevel = size * 0.09;
      g.shadowOffsetX = mask.width * 2;
      g.fillText(word, x - mask.width * 2, y);
      g.shadowColor = 'transparent';
    } else {
      // letters and the signature go in as one shape, so both come out as the same glass
      const mark = lockup.build(size, weight), left = x - mark.width / 2 - mark.pad;
      const top = AR ? (s.top + s.height / 2 - f.top) * scale - mark.all.height * 0.5 : y - mark.base;
      g.drawImage(lockup.tint(mark.all, '#f00'), left, top);
      // blurred copy into green (drawn off-canvas so only its shadow lands); the thin line gets a tighter blur
      bevel = size * 0.09;
      g.shadowColor = '#0f0';
      g.shadowOffsetX = mask.width * 2;
      g.shadowBlur = bevel;
      g.drawImage(mark.letters, left - mask.width * 2, top);
      g.shadowBlur = bevel * .3;
      g.drawImage(mark.line, left - mask.width * 2, top);
      g.shadowColor = 'transparent';
    }
    g.globalCompositeOperation = 'source-over';

    gl.activeTexture(gl.TEXTURE2);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, mask);
    section.classList.add('has-liquid');
    draw(performance.now());
  };

  function draw(now) {
    const t = still ? 20 : now / 1000;

    tg.fillStyle = 'rgba(0,0,0,.09)';
    tg.fillRect(0, 0, 160, 90);
    if (now - movedAt < 120) dab(pointer.x, pointer.y, 0.5);
    else if (now - movedAt > 2000) dab(34 + Math.sin(t * 0.7) * 26, 26 + Math.sin(t * 1.1) * 18, 0.09); // idle drift

    gl.activeTexture(gl.TEXTURE0);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, trail);

    gl.useProgram(fluid.p);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.viewport(0, 0, fw, fh);
    gl.uniform2f(fluid.u.res, fw, fh);
    gl.uniform1f(fluid.u.t, t);
    gl.uniform1i(fluid.u.trail, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    gl.useProgram(glass.p);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(glass.u.res, canvas.width, canvas.height);
    gl.uniform1f(glass.u.t, t);
    gl.uniform1i(glass.u.fluid, 1);
    gl.uniform1i(glass.u.word, 2);
    gl.uniform1f(glass.u.bevel, bevel);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  // the fluid moves slowly, so 30 fps looks the same and leaves room for the 3D phone
  let visible = false, frame = 0, last = 0;
  const loop = (now) => {
    if (now - last > 30) { last = now; draw(now); }
    if (visible && !still) frame = requestAnimationFrame(loop);
  };
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    cancelAnimationFrame(frame);
    if (visible) frame = requestAnimationFrame(loop);
  }).observe(section);

  document.fonts.load(`${weight} 100px ${AR ? '"Thmanyah Sans"' : '"Inter Tight"'}`).finally(() => new ResizeObserver(layout).observe(section));
});
