/* Живой фон по устройству busybox.io.
   Один движущийся фон (шейдер Velaris, автор Aman Shakya — https://21st.dev/@amanshakya307/components/velaris)
   закреплён за экраном на всю страницу. С прокруткой меняются: затемнение (ярко на первом экране,
   приглушено в середине, снова разгорается к финалу), оттенок (теплее/глубже по разделам) и скорость течения
   (ускоряется, пока листаешь). Реагирует на мышку и на касание. */
(() => {
  const main = document.querySelector('main');
  if (!main) return;
  const stage = document.createElement('div');
  stage.className = 'bg-stage';
  stage.setAttribute('aria-hidden', 'true');
  stage.innerHTML = '<canvas></canvas><div class="bg-tint"></div><div class="bg-shade"></div><div class="bg-grain"></div>';
  main.before(stage);
  const canvas = stage.querySelector('canvas');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });

  /* ---------- прокрутка: затемнение, оттенок, «настроение» ---------- */
  // ключевые точки по странице: [элемент, затемнение, тёплое свечение снизу, палитра 0..1 (0 — первый экран, 1 — глубже)]
  const KEYS = [
    ['.hero', 0, 0, 0],
    ['#about', .58, 0, .4],
    ['#what', .62, .2, .6],
    ['#speaker', .6, 0, .5],
    ['#program', .7, 0, .9],
    ['#results', .55, .35, .5],
    ['#tools', .68, .15, .8],
    ['#how', .5, .6, 1],
    ['.final', .3, 1, .2],
    ['.foot', .45, .4, .4]
  ];
  let keys = [], mood = 0, shade = 0, tint = 0;
  const measure = () => {
    keys = KEYS.map(([sel, sh, ti, m]) => { const el = document.querySelector(sel); if (!el) return null;
      const r = el.getBoundingClientRect(); return { y: r.top + scrollY + (sel === '.hero' ? r.height * .5 : r.height * .25), sh, ti, m }; }).filter(Boolean)
      .sort((a, b) => a.y - b.y);
  };
  const sample = () => {
    const p = scrollY + innerHeight * .45;
    let i = keys.findIndex(k => k.y > p);
    if (i === -1) i = keys.length - 1;
    const a = keys[Math.max(0, i - 1)], b = keys[i];
    let t = b.y > a.y ? Math.min(1, Math.max(0, (p - a.y) / (b.y - a.y))) : 1;
    t = t * t * (3 - 2 * t);
    shade = a.sh + (b.sh - a.sh) * t; tint = a.ti + (b.ti - a.ti) * t; mood = a.m + (b.m - a.m) * t;
    stage.style.setProperty('--shade', shade.toFixed(3));
    stage.style.setProperty('--tint', tint.toFixed(3));
  };
  let lastY = scrollY, lastT = performance.now(), vel = 0, queued = false;
  addEventListener('scroll', () => {
    const now = performance.now(), dt = Math.max(16, now - lastT);
    vel = Math.min(1, Math.abs(scrollY - lastY) / dt * .35);   // 0..1 — насколько быстро листают
    lastY = scrollY; lastT = now;
    if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; sample(); }); }
  }, { passive: true });
  addEventListener('resize', () => { measure(); sample(); }, { passive: true });
  addEventListener('load', () => { measure(); sample(); });
  (document.fonts && document.fonts.ready || Promise.resolve()).then(() => { measure(); sample(); });
  measure(); sample();

  if (!gl) return;   // без WebGL остаются затемнение и зерно

  const vertex = `attribute vec2 position; varying vec2 vUv;
    void main(){ vUv = position * 0.5 + 0.5; gl_Position = vec4(position, 0.0, 1.0); }`;
  const fragment = `
    precision highp float;
    varying vec2 vUv;
    uniform vec2 u_resolution; uniform float u_time; uniform float u_grain;
    uniform vec3 u_colors[4]; uniform vec3 u_bg; uniform vec2 u_pointer; uniform float u_touch; uniform float u_lines;
    vec3 permute(vec3 x){ return mod(((x*34.0)+1.0)*x, 289.0); }
    float snoise(vec2 v){
      const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
      vec2 i = floor(v + dot(v, C.yy)); vec2 x0 = v - i + dot(i, C.xx);
      vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
      vec4 x12 = x0.xyxy + C.xxzz; x12.xy -= i1; i = mod(i, 289.0);
      vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
      vec3 m = max(0.5 - vec3(dot(x0,x0), dot(x12.xy,x12.xy), dot(x12.zw,x12.zw)), 0.0); m = m*m; m = m*m;
      vec3 x = 2.0 * fract(p * C.www) - 1.0; vec3 h = abs(x) - 0.5; vec3 ox = floor(x + 0.5); vec3 a0 = x - ox;
      m *= 1.79284291400159 - 0.85373472095314 * (a0*a0 + h*h);
      vec3 g; g.x = a0.x * x0.x + h.x * x0.y; g.yz = a0.yz * x12.xz + h.yz * x12.yw;
      return 130.0 * dot(m, g);
    }
    void main(){
      vec2 uv = vUv; float ratio = u_resolution.x / u_resolution.y;
      vec2 p = uv - 0.5; p.x *= ratio;
      vec2 mouse = u_pointer - 0.5; mouse.x *= ratio;
      float proximity = exp(-dot(p - mouse, p - mouse) * 2.0);
      p += (p - mouse) * proximity * u_touch * 0.095;
      float t = u_time * 0.1;
      float n1 = snoise(p * 0.4 + vec2(t * 0.2, -t * 0.3));
      float n2 = snoise(p * 0.55 + vec2(-t * 0.15, t * 0.25) + n1 * 0.25);
      float n3 = snoise(p * 0.75 + vec2(t * 0.1, -t * 0.2) + n2 * 0.2);
      vec3 col = u_bg; float dist = length(p) * 1.5; float vignette = 1.0 - smoothstep(0.3, 1.2, dist);
      col = mix(col, u_colors[0], smoothstep(-0.2, 0.5, n1) * 0.85);
      col = mix(col, u_colors[1], smoothstep(-0.1, 0.6, n2) * 0.7);
      col = mix(col, u_colors[2], smoothstep(-0.3, 0.4, n3) * 0.6);
      col = mix(col, u_colors[3], smoothstep(0.0, 0.7, n1 * n2) * 0.5);
      col += u_colors[1] * smoothstep(0.8, 0.0, dist) * 0.3;
      col = mix(col * 0.2, col, vignette);
      float warpA = snoise(p * vec2(0.9, 1.15) + vec2(t * 0.04, -t * 0.03));
      float warpB = snoise(p * vec2(2.0, 1.7) - vec2(t * 0.025, t * 0.04));
      float fold = 0.5 + 0.5 * sin((p.x + warpA * 0.18) * 22.0 + p.y * 1.5);
      float fiber = smoothstep(0.55, 0.94, 0.5 + 0.5 * sin((p.x + warpA * 0.15 + warpB * 0.025) * 430.0));
      // волокна только на первом экране; дальше по сайту — плавный цвет (u_lines 1 → 0 с прокруткой)
      col *= mix(1.0, 0.76 + 0.32 * fold + 0.12 * fiber, u_lines);
      float grain = fract(sin(dot(uv, vec2(12.9898, 78.233))) * 43758.5453 + u_time);
      col += (grain - 0.5) * u_grain * 0.1;
      gl_FragColor = vec4(col, 1.0);
    }`;
  const mk = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.error(gl.getShaderInfoLog(s)); return null; } return s; };
  const vs = mk(gl.VERTEX_SHADER, vertex), fs = mk(gl.FRAGMENT_SHADER, fragment);
  if (!vs || !fs) return;
  const prog = gl.createProgram(); gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const pos = gl.getAttribLocation(prog, 'position'); gl.enableVertexAttribArray(pos); gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);
  const U = n => gl.getUniformLocation(prog, n);
  const loc = { res: U('u_resolution'), time: U('u_time'), grain: U('u_grain'), colors: U('u_colors[0]'), bg: U('u_bg'), ptr: U('u_pointer'), touch: U('u_touch'), lines: U('u_lines') };
  gl.uniform3f(loc.bg, 0.035, 0.008, 0.006);
  gl.uniform1f(loc.grain, 0.18);
  // палитры: первый экран (тёплый оранжевый) → глубже, красно-коричневая (середина сайта)
  const PAL_A = [0.29, 0.054, 0.024, 0.64, 0.15, 0.040, 0.91, 0.30, 0.080, 0.055, 0.010, 0.008];
  const PAL_B = [0.22, 0.040, 0.026, 0.46, 0.09, 0.040, 0.70, 0.19, 0.070, 0.045, 0.010, 0.008];
  const pal = new Float32Array(12);
  let mixed = mood;

  let W = 0, H = 0;
  const resize = () => {
    const k = (innerWidth < 700 ? .5 : .62) * Math.min(devicePixelRatio || 1, 1.5);
    const w = Math.min(1600, Math.round(innerWidth * 1.06 * k)), h = Math.min(1000, Math.round(innerHeight * 1.06 * k));
    if (w === W && (h === H || (innerWidth < 700 && H))) return;   // телефон: адресная строка меняет высоту — буфер не сбрасываем
    W = w; H = h; canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); gl.uniform2f(loc.res, w, h);
  };
  resize(); addEventListener('resize', resize, { passive: true });

  // мышка и касание — по всей странице
  const ptr = { x: .5, y: .5, tx: .5, ty: .5, a: 0, ta: 0 };
  let idle = 0;
  const setPtr = (cx, cy) => { ptr.tx = cx / innerWidth; ptr.ty = 1 - cy / innerHeight; ptr.ta = 1; idle = performance.now();
    if (!reduced.matches) { canvas.style.setProperty('--bx', `${((.5 - cx / innerWidth) * 18).toFixed(1)}px`); canvas.style.setProperty('--by', `${((.5 - cy / innerHeight) * 18).toFixed(1)}px`); } };
  addEventListener('pointermove', e => setPtr(e.clientX, e.clientY), { passive: true });
  addEventListener('touchmove', e => { const t = e.touches[0]; if (t) setPtr(t.clientX, t.clientY); }, { passive: true });
  document.addEventListener('pointerleave', () => { ptr.ta = 0; });

  let time = 0, last = performance.now(), lastDraw = 0, speed = 1;
  const fps = innerWidth < 700 ? 24 : 30;
  const frame = now => {
    requestAnimationFrame(frame);
    if (document.hidden) { last = now; return; }
    const dt = Math.min(100, now - last); last = now;
    // течение ускоряется, пока листают, и плавно успокаивается
    vel *= .94;
    speed += ((1 + vel * 3) - speed) * .08;
    if (!reduced.matches) time += dt * .001 * 1.3 * speed;
    if (now - idle > 2500) ptr.ta = 0;
    ptr.x += (ptr.tx - ptr.x) * .06; ptr.y += (ptr.ty - ptr.y) * .06; ptr.a += (ptr.ta - ptr.a) * .05;
    if (now - lastDraw < 1000 / fps) return;
    lastDraw = now;
    mixed += (mood - mixed) * .1;
    for (let i = 0; i < 12; i++) pal[i] = PAL_A[i] + (PAL_B[i] - PAL_A[i]) * mixed;
    gl.uniform3fv(loc.colors, pal);
    gl.uniform1f(loc.time, time);
    gl.uniform2f(loc.ptr, ptr.x, ptr.y);
    gl.uniform1f(loc.touch, ptr.a);
    { const hh = (document.querySelector('.hero') || {}).offsetHeight || innerHeight; const x = Math.min(1, Math.max(0, (scrollY - hh * .25) / (hh * .6))); gl.uniform1f(loc.lines, 1 - x * x * (3 - 2 * x)); }
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
  requestAnimationFrame(frame);
})();
