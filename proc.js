/* «Как пройдёт марафон» — крутилка по образцу busybox.io (блок «From call to running system»):
   экран закреплён, шаги меняются прокруткой, снизу линейка из палочек едет и «дышит».
   Числа и формулы — как в их коде. */
(() => {
  const pin = document.querySelector('.proc__pin');
  if (!pin) return;
  const proc = pin.parentElement;
  const glow = pin.querySelector('.proc__glow'), inner = pin.querySelector('.proc__inner'),
        ptl = pin.querySelector('.ptl'), strip = pin.querySelector('.ptl__strip');
  const steps = [...pin.querySelectorAll('.pstep')], S = steps.length;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  // как у busybox: на сенсорных экранах заголовок не летает, подпись просто проявляется, «подъезд» выключен
  const touch = matchMedia('(hover: none), (pointer: coarse)').matches;
  const still = reduce || touch;
  const STEP = 1268; // расстояние между шагами на линейке, px

  /* палочки: [left, top, opacity, ось] — их разметка, укороченная до 4 шагов */
  const T = [[0,409,.1],[66.889,409,.1],[133.778,409,.1],[200.667,409,.1],[267.556,409,.1],[334.444,409,.1],[401.333,409,.1],[468.222,409,.1],[535.111,409,.1],[601.5,0,.6,1]];
  const seg = [[127,.2],[164,.2],[164,.1],[164,.1],[164,.1],[164,.1],[164,.1],[164,.1],[164,.1],[164,.1],[164,.1],[164,.1],[164,.1],[164,.1],[164,.1],[164,.1],[164,.2],[127,.2]];
  const segX = [668.889,735.778,802.667,869.556,936.445,1003.33,1070.22,1137.11,1204,1268,1334.889,1401.778,1468.667,1535.556,1602.444,1669.333,1736.222,1803.111];
  for (let k = 0; k < S; k++) {
    const off = k * STEP;
    if (k < S - 1) { seg.forEach((s, j) => T.push([segX[j] + off, s[0], s[1]])); T.push([1870 + off, 0, .6]); }
    else { [[127,.2],[164,.2],[449,.1],[449,.1],[449,.1],[542,.1],[542,.1],[542,.1],[542,.1]].forEach((s, j) => T.push([668.889 + j * 66.889 + off, s[0], s[1]])); }
  }
  strip.style.width = T[T.length - 1][0] + 'px';
  strip.innerHTML = T.map(t => `<i class="ptl__tick${t[3] ? ' ptl__tick--axis' : ''}" style="left:${t[0]}px;opacity:${t[2]};transform:scaleY(.059)"></i>`).join('');
  const ticks = [...strip.children].map((el, i) => ({ el, x: T[i][0], top: T[i][1], o: T[i][2], op: -1, s: -1, ph: i * 2.399 }));

  /* текст шага — по строкам, как у них */
  const parts = steps.map(s => [s.querySelector('.pstep__num'), s.querySelector('.pstep__head'), s.querySelector('.pstep__text')]);
  const split = el => {
    el.innerHTML = el.textContent.trim().split(/\s+/).map(w => `<span class="w">${w}</span>`).join(' ');
    const lines = []; let top = null;
    el.querySelectorAll('.w').forEach(w => { if (w.offsetTop !== top) { lines.push([]); top = w.offsetTop; } lines[lines.length - 1].push(w.textContent); });
    el.innerHTML = lines.map(l => `<span class="line">${l.join(' ')}</span>`).join('');
    el.classList.add('is-split');
    return [...el.querySelectorAll('.line')];
  };
  let cur = 0;
  parts.forEach((p, i) => { if (i) p.forEach(e => e.style.opacity = 0); });
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(() => {
    parts.forEach((p, i) => { const txt = p.pop(); const lines = split(txt); lines.forEach(l => { l.style.opacity = +(i === cur); p.push(l); }); txt.style.opacity = .7; });
  });
  const anim = (els, from, to, dur, delay, stagger, ease) => els.forEach((el, k) => {
    if (reduce) { el.style.opacity = to.opacity; return; }
    el.getAnimations().forEach(a => a.cancel());
    const a = el.animate([from, to], { duration: dur, delay: delay + k * stagger, easing: ease, fill: 'both' });
    a.onfinish = () => { el.style.opacity = to.opacity; el.style.filter = to.filter || ''; if ('--m' in to) el.style.setProperty('--m', to['--m']); a.cancel(); };
  });
  const setStep = i => {
    if (i === cur) return;
    const out = parts[cur], inn = parts[i]; cur = i;
    steps.forEach((s, j) => s.classList.toggle('is-active', j === i));
    anim(out, { opacity: getComputedStyle(out[0]).opacity, filter: 'blur(0px)' }, { opacity: 0, filter: 'blur(8px)' }, 350, 0, 40, 'cubic-bezier(.55,.085,.68,.53)');
    anim(inn, { opacity: 0, filter: 'blur(10px)', '--m': 100 }, { opacity: 1, filter: 'blur(0px)', '--m': 0 }, 900, 180, 80, 'cubic-bezier(.25,.46,.45,.94)');
  };

  /* прокрутка: высота экрана берётся один раз (100svh) — на телефоне не дёргается от адресной строки */
  const probe = document.createElement('div');
  probe.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:100svh;visibility:hidden;pointer-events:none';
  document.body.appendChild(probe);
  let VH = probe.offsetHeight || innerHeight, v = 1;
  const snaps = touch ? Array.from({ length: S }, (_, k) => { const m = document.createElement('i'); m.className = 'proc__snap'; proc.appendChild(m); return m; }) : [];
  // точки остановки включаются только пока крутилка на экране — иначе iPhone «цепляется» за прокрутку на всей странице
  if (touch) new IntersectionObserver(es => document.documentElement.classList.toggle('proc-snap', es[0].isIntersecting), { rootMargin: '-10% 0px -10% 0px' }).observe(proc);
  const size = () => { VH = probe.offsetHeight || innerHeight; proc.style.height = (pin.offsetHeight + (S - 1) * VH) + 'px'; v = ptl.clientHeight || 1;
    snaps.forEach((m, k) => { m.style.top = (k * VH) + 'px'; }); };
  const easeIO = x => x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
  const target = p => { const t = p * (S - 1), n = Math.min(S - 2, Math.floor(t)), r = t - n; return n + easeIO(Math.min(1, Math.max(0, (r - .12) / .76))); };
  const progress = () => { const r = proc.getBoundingClientRect(); return Math.min(1, Math.max(0, -r.top / ((S - 1) * VH))); };

  let h = 0, g = 0, vel = 0, seen = false;
  const b = { k: 0, started: false }, x = { x: 0, y: 0, tx: 0, ty: 0, k: 0, in: false };
  if (fine) {
    addEventListener('pointermove', e => { const t = ptl.getBoundingClientRect();
      x.in = seen && e.clientY > t.top - 140 && e.clientY < t.bottom && e.clientX >= t.left && e.clientX <= t.right;
      x.tx = e.clientX - t.left; x.ty = Math.max(0, e.clientY - t.top); }, { passive: true });
    document.addEventListener('pointerleave', () => { x.in = false; });
  }
  const startIntro = () => { if (b.started) return; b.started = true; const t0 = performance.now();
    const run = now => { const p = Math.min(1, (now - t0) / 1600); b.k = 1 - Math.pow(1 - p, 3); if (p < 1) requestAnimationFrame(run); };
    requestAnimationFrame(run); };

  function draw(n) {
    const r = pin.clientWidth, i = r / 2 - 602.5 - g * STEP, a = r / 2;
    strip.style.transform = `translate3d(${i.toFixed(2)}px,0,0)`;
    glow.style.opacity = (.15 + .65 * g / (S - 1)).toFixed(3);
    const o = Math.min(1, Math.abs(vel) * STEP / 2400);
    ticks.forEach(e => {
      const t = i + e.x; if (t < -40 || t > r + 40) return;
      const s = Math.abs(t - a) / r, c = Math.max(18, v - Math.max(0, e.top * .55)), l = Math.exp(-s * s * 9) * b.k;
      let u = 18 + (c - 18) * l;
      const d = .5 + .25 * Math.sin(n * 2.1 + e.ph) + .25 * Math.sin(n * 3.7 + e.ph * 1.7);
      u += (14 + o * 170) * d * Math.exp(-s * s * 4) * b.k;
      let f = 0;
      if (x.k > .001) { const q = (t - x.x) / 70; f = Math.exp(-q * q) * x.k; u += (Math.max(18, v - x.y) - u) * f * .9; }
      const p = Math.max(0, Math.min(1, u / v));
      if (Math.abs(p - e.s) > .001) { e.s = p; e.el.style.transform = `scaleY(${p.toFixed(4)})`; }
      const m = e.o + (.85 - e.o) * f;
      if (Math.abs(m - e.op) > .004) { e.op = m; e.el.style.opacity = m.toFixed(3); }
    });
    setStep(Math.round(g));
  }
  /* мягкий «подъезд» содержимого, когда экран подходит к верху */
  const drift = () => { if (still) return; const t = pin.getBoundingClientRect().top, r = innerHeight * .6; let i = 0;
    if (t > 0 && t < r) i = t * t * (2 - t / r) / r - t; else if (t < 0 && t > -r) { const e = -t; i = e - e * e * (2 - e / r) / r; }
    inner.style.transform = i ? `translate3d(0,${i.toFixed(2)}px,0)` : ''; };

  /* заголовок раздела уменьшается и улетает в подпись наверху экрана */
  const title = document.querySelector('.proc__title'), label = pin.querySelector('.proc__label');
  if (touch) label.style.transition = 'opacity .5s ease';
  const fly = {};
  const flySize = () => { title.style.transform = ''; const cs = getComputedStyle(title), th = title.offsetHeight;
    fly.c0 = innerHeight * .62; fly.c1 = -parseFloat(cs.marginBottom) - th / 2; fly.T = label.offsetTop + label.offsetHeight / 2; fly.s = 16 / parseFloat(cs.fontSize);
    const tr = title.getBoundingClientRect(); fly.start = tr.top + scrollY + th / 2 - fly.c0; fly.end = proc.getBoundingClientRect().top + scrollY; };
  const flyUpdate = () => { if (still) { label.style.opacity = +(scrollY >= fly.end - 1); return; }
    const e = Math.min(1, Math.max(0, (scrollY - fly.start) / Math.max(1, fly.end - fly.start))), r = easeIO(e);
    const y = fly.c0 + (fly.T - fly.c0) * r - (fly.c0 + (fly.c1 - fly.c0) * e);
    title.style.transform = `translate3d(0,${y.toFixed(2)}px,0) scale(${(1 + (fly.s - 1) * r).toFixed(4)})`;
    const done = e >= 1; title.style.visibility = done ? 'hidden' : ''; label.style.opacity = +done; };

  new IntersectionObserver(es => { seen = es[0].isIntersecting; }).observe(pin);
  let last = performance.now();
  const tick = now => {
    const dt = Math.max(1, now - last); last = now;
    h = target(progress());
    const pr = proc.getBoundingClientRect();
    if (pr.top <= 1 && pr.bottom >= innerHeight - 1) startIntro();
    if (seen) {
      drift();
      const k = 1 - Math.exp(-dt / 140);
      if (x.k < .01) { x.x = x.tx; x.y = x.ty; }
      x.x += (x.tx - x.x) * k; x.y += (x.ty - x.y) * k; x.k += (+x.in - x.k) * (1 - Math.exp(-dt / 220));
      const prev = g; g += (h - g) * (reduce ? 1 : 1 - Math.exp(-dt / 260)); if (Math.abs(h - g) < 1e-4) g = h;
      vel += ((g - prev) / dt * 1000 - vel) * .2;
      draw(now / 1000);
    }
    flyUpdate();
    requestAnimationFrame(tick);
  };
  let lastW = innerWidth;
  const resize = () => { size(); flySize(); };
  addEventListener('resize', () => { if (innerWidth === lastW) return; lastW = innerWidth; resize(); });
  addEventListener('load', resize);
  resize(); g = h = target(progress()); draw(0);
  requestAnimationFrame(tick);
})();
