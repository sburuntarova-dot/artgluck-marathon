/* Ленты «Результат марафона» и «После марафона у вас останутся».
   Экран НЕ закрепляется: страница листается как обычно, ленту человек крутит сам.
   Компьютер: перетаскивание мышкой с инерцией и мягкой доводкой до карточки, пружина у краёв,
   тачпад/Shift+колесо — тоже с мягкой доводкой; стрелки — плавно на одну карточку.
   Телефон: родной свайп с доводкой. В «Результате» картинки внутри карточек слегка сдвигаются (параллакс). */
(() => {
  const pad = n => String(n).padStart(2, '0');
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const easeOut = t => 1 - Math.pow(1 - t, 4);

  document.querySelectorAll('.kit-rib').forEach(sec => {
    sec.style.height = '';
    const track = sec.querySelector('.ktrack'), items = [...track.children], N = items.length;
    const count = sec.querySelector('.kcount'), prev = sec.querySelector('.kprev'), next = sec.querySelector('.knext');
    const para = sec.classList.contains('gal-rib') && !reduce;
    const imgs = items.map(f => f.querySelector('img'));
    if (fine) track.classList.add('js-glide');
    let cur = -1, anim = 0;

    const maxX = () => track.scrollWidth - track.clientWidth;
    const lefts = () => items.map(f => Math.min(maxX(), f.offsetLeft - items[0].offsetLeft));
    const nearestTo = x => { const L = lefts(); let i = 0, best = 1e9; L.forEach((l, j) => { const d = Math.abs(l - x); if (d < best) { best = d; i = j; } }); return i; };
    const nearest = () => (track.scrollLeft >= maxX() - 2 ? N - 1 : nearestTo(track.scrollLeft));
    const mark = i => { if (i === cur) return; cur = i; items.forEach((f, j) => f.classList.toggle('on', j === i));
      count.textContent = `${pad(i + 1)} / ${pad(N)}`; prev.disabled = i === 0; next.disabled = i === N - 1; };

    const parallax = () => { if (!para) return; const tw = track.clientWidth, c = track.scrollLeft + tw / 2;
      items.forEach((f, j) => { const k = (f.offsetLeft - items[0].offsetLeft + f.offsetWidth / 2 - c) / tw;
        imgs[j].style.transform = `translate3d(${(-k * 7).toFixed(2)}%,0,0) scale(1.14)`; }); };

    const stop = () => { cancelAnimationFrame(anim); anim = 0; };
    const glideTo = (x, dur = 750) => {
      stop(); x = Math.max(0, Math.min(maxX(), x));
      if (reduce) { track.scrollLeft = x; return; }
      const from = track.scrollLeft, d = x - from, t0 = performance.now();
      const step = now => { const t = Math.min(1, (now - t0) / dur); track.scrollLeft = from + d * easeOut(t); if (t < 1) anim = requestAnimationFrame(step); else anim = 0; };
      anim = requestAnimationFrame(step);
    };
    const go = i => { i = Math.max(0, Math.min(N - 1, i)); if (fine) glideTo(lefts()[i], 700); else track.scrollTo({ left: lefts()[i], behavior: 'smooth' }); };
    prev.addEventListener('click', () => go(cur - 1));
    next.addEventListener('click', () => go(cur + 1));

    let ticking = false;
    track.addEventListener('scroll', () => { if (ticking) return; ticking = true;
      requestAnimationFrame(() => { ticking = false; mark(nearest()); parallax(); }); }, { passive: true });

    if (fine) {
      // перетаскивание мышкой: 1:1 за курсором, у краёв — пружина, после отпускания — инерция и доводка до карточки
      let down = false, sx = 0, sl = 0, moved = 0, samples = [], over = 0, startI = 0;
      const shift = v => { track.style.translate = v ? `${v.toFixed(1)}px 0` : ''; };   // свойство translate — transform у ленты занят
      track.addEventListener('pointerdown', e => {
        if (e.pointerType !== 'mouse' || e.button !== 0) return;
        stop(); down = true; moved = 0; over = 0; startI = nearest(); sx = e.clientX; sl = track.scrollLeft; samples = [{ x: e.clientX, t: performance.now() }];
        track.classList.add('dragging'); track.setPointerCapture(e.pointerId);
      });
      track.addEventListener('pointermove', e => {
        if (!down) return;
        const dx = e.clientX - sx; moved = Math.max(moved, Math.abs(dx));
        let x = sl - dx; const m = maxX();
        if (x < 0) { over = -x; x = 0; } else if (x > m) { over = m - x; x = m; } else over = 0;
        track.scrollLeft = x;
        shift(over ? Math.sign(over) * Math.pow(Math.abs(over), .8) * .35 : 0);   // пружина за краем
        samples.push({ x: e.clientX, t: performance.now() }); if (samples.length > 6) samples.shift();
      });
      const up = () => {
        if (!down) return; down = false; track.classList.remove('dragging');
        if (over) { track.style.transition = 'translate .5s cubic-bezier(.22,1,.36,1)'; shift(0); setTimeout(() => { track.style.transition = ''; }, 520); }
        const a = samples[0], b = samples[samples.length - 1], dt = Math.max(16, b.t - a.t);
        const v = Math.max(-2.5, Math.min(2.5, (b.x - a.x) / dt));     // px/мс, с ограничением
        const projected = track.scrollLeft - v * 260;                 // куда «долетит» по инерции
        let i = nearestTo(projected);
        if (Math.abs(v) > .25 && i === cur) i = cur + (v < 0 ? 1 : -1);   // быстрый взмах — хотя бы на одну карточку
        i = Math.max(startI - 2, Math.min(startI + 2, i));            // за один взмах — не дальше двух карточек
        i = Math.max(0, Math.min(N - 1, i));
        glideTo(lefts()[i], 650 + Math.min(350, Math.abs(lefts()[i] - track.scrollLeft) * .3));
      };
      track.addEventListener('pointerup', up); track.addEventListener('pointercancel', up);
      track.addEventListener('click', e => { if (moved > 5) { e.preventDefault(); e.stopPropagation(); } }, true);
      imgs.forEach(im => im.setAttribute('draggable', 'false'));
      // тачпад / Shift+колесо: прокрутка как есть, потом мягкая доводка до ближайшей карточки
      let wt = 0;
      track.addEventListener('wheel', e => { if (Math.abs(e.deltaX) < 1 && !e.shiftKey) return; stop(); clearTimeout(wt); wt = setTimeout(() => go(nearest()), 160); }, { passive: true });
    }
    mark(0); parallax();
    addEventListener('resize', parallax);
  });
})();
