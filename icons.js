// Liquid chrome icons, same material as the footer name.
// One hidden WebGL canvas renders each visible icon and copies it into that icon's 2D canvas.
(() => {
  const nodes = [...document.querySelectorAll('canvas.lq')];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const S = 384;
  const stage = document.createElement('canvas');
  stage.width = stage.height = S;
  const gl = stage.getContext('webgl', { premultipliedAlpha: true, antialias: false, depth: false });
  if (!gl) return;

  // drawn in a 200×200 box as thick rounded tubes
  const line = (g, d) => g.stroke(new Path2D(d));
  const solid = (g, d) => { const p = new Path2D(d); g.fill(p); g.stroke(p); };
  const ICONS = {
    qa(g) { line(g, 'M136 84a52 52 0 1 1-104 0a52 52 0 1 1 104 0'); g.lineWidth = 32; line(g, 'M124 124L170 170'); },
    printer(g) { line(g, 'M58 72V32h84v40'); line(g, 'M58 142H36V74h128v68h-22'); line(g, 'M58 116h84v54H58z'); },
    grad(g) { solid(g, 'M100 46L180 80L100 114L20 80z'); line(g, 'M56 108v38c20 24 68 24 88 0v-38'); line(g, 'M180 82v60'); },
    bell(g) { solid(g, 'M38 142c24-22 6-84 62-96c56 12 38 74 62 96z'); line(g, 'M100 46V30'); line(g, 'M80 172q20 18 40 0'); },
    ship(g) { solid(g, 'M26 122h148l-26 44H52z'); line(g, 'M56 116V86h88v30'); line(g, 'M100 82V40h28'); },
    clipboard(g) { line(g, 'M72 46H46v132h108V46h-26'); line(g, 'M76 32h48v28H76z'); line(g, 'M70 116l24 24l40-46'); },
    rocket(g) {
      line(g, 'M100 22c38 28 46 80 28 124H72C54 102 62 50 100 22z');
      line(g, 'M70 112l-30 44l36-10'); line(g, 'M130 112l30 44l-36-10'); line(g, 'M100 170v14');
      line(g, 'M112 82a12 12 0 1 1-24 0a12 12 0 1 1 24 0');
    },
  };

  const FRAG = `
  precision mediump float;
  uniform float t;
  uniform sampler2D icon;
  float hash(vec2 p){ vec3 q = fract(p.xyx*.1031); q += dot(q, q.yzx+33.33); return fract((q.x+q.y)*q.z); }
  float noise(vec2 p){
    vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
    return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+1.), f.x), f.y);
  }
  void main(){
    vec2 uv = gl_FragCoord.xy / ${S}.;
    vec2 wobble = vec2(noise(uv*4. + t*.6), noise(uv*4. - t*.5 + 7.)) - .5;
    vec2 p = uv + wobble * .022;
    vec2 m = texture2D(icon, p).rg;                    // r: shape, g: blurred height
    if (m.r < .01) { gl_FragColor = vec4(0.); return; }
    vec2 e = vec2(4. / ${S}., 0.);
    vec2 n = -vec2(texture2D(icon, p + e.xy).g - texture2D(icon, p - e.xy).g,
                   texture2D(icon, p + e.yx).g - texture2D(icon, p - e.yx).g) * 4.5;
    float flow = noise(uv*3. + n*1.4 + vec2(t*.35, -t*.2));
    float a = n.x*1.7 + n.y*2.6 + flow*3.2;
    vec3 bands = vec3(sin(a*2.4 - .12), sin(a*2.4), sin(a*2.4 + .12));
    float edge = clamp(length(n), 0., 1.);
    vec3 col = mix(vec3(.10, .09, .09), vec3(.42), smoothstep(.3, .7, flow));
    col += smoothstep(.45, 1., bands) * (.25 + edge * .85);
    col += pow(clamp(dot(n, vec2(-.6, .8)), 0., 1.), 2.) * .7;
    float alpha = smoothstep(.2, .8, m.r);
    gl_FragColor = vec4(min(col, 1.) * alpha, alpha);
  }`;

  const shader = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const prog = gl.createProgram();
  gl.attachShader(prog, shader(gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'));
  gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.error(gl.getProgramInfoLog(prog)); return; }
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const uT = gl.getUniformLocation(prog, 't');
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);

  const items = nodes.map((node, i) => {
    const mask = document.createElement('canvas');
    mask.width = mask.height = S;
    const g = mask.getContext('2d');
    g.fillStyle = '#000';
    g.fillRect(0, 0, S, S);
    g.globalCompositeOperation = 'lighter';
    g.scale(S / 200, S / 200);
    g.lineCap = g.lineJoin = 'round';
    const draw = (color) => { g.strokeStyle = g.fillStyle = color; g.lineWidth = 24; ICONS[node.dataset.icon](g); };
    draw('#f00');
    // blurred copy into green: draw far off-canvas so only the shadow lands
    g.shadowColor = '#0f0';
    g.shadowBlur = 24;
    g.shadowOffsetX = S * 3;
    g.translate((-S * 3 * 200) / S, 0);
    draw('#0f0');

    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, mask);
    for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]])
      gl.texParameteri(gl.TEXTURE_2D, k, v);
    return { node, tex, ctx: node.getContext('2d'), seed: i * 3.1, visible: false };
  });

  const render = (item, now) => {
    gl.bindTexture(gl.TEXTURE_2D, item.tex);
    gl.uniform1f(uT, (still ? 4 : now / 1000) + item.seed);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    item.ctx.clearRect(0, 0, S, S);
    item.ctx.drawImage(stage, 0, 0);
  };

  let frame = 0, last = 0;
  const loop = (now) => {
    const live = items.filter((i) => i.visible);
    if (now - last > 30) { last = now; live.forEach((i) => render(i, now)); }
    frame = live.length && !still ? requestAnimationFrame(loop) : 0;
  };
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      const item = items.find((i) => i.node === e.target);
      item.visible = e.isIntersecting;
      if (e.isIntersecting) render(item, performance.now());
    }
    if (!frame && !still) frame = requestAnimationFrame(loop);
  });
  items.forEach((i) => io.observe(i.node));
})();
