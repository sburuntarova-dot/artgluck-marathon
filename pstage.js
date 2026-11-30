/* Программа: справа — лист проекта этого дня (как в светлой версии), затемнённый под тёмный фон,
   поверх — аккуратные пометки прямо на рисунке (ровные кружки, рамки, подписи), без «дрожащей руки».
   Компьютер: лист меняется вместе с днём. Телефон: тот же лист в карточке дня. */
(() => {
  const stage = document.getElementById('pstage');
  const copy = document.getElementById('pcopy');
  if (!stage || !copy) return;
  const A = 'assets/prog/';
  const PLAN_VB = [92, 114, 780, 572];
  const ROOMS = [['Прихожая', '5,28', 331.5, 209.6, 26, -22], ['Кухня-гостиная', '37,73', 362.7, 575.2, 20, -14], ['Кабинет', '8,47', 544.1, 201.1, 20, 26],
    ['Спальня', '20,76', 629.2, 493.0, 18, -16], ['Гост. санузел', '5,05', 209.7, 263.4, -90, 30], ['Ванная', '6,47', 668.8, 235.1, 16, 64]];
  // [код, название, точка x, y, подпись x, y, 'end' = подпись слева от x] — подписи разнесены, чтобы не наезжали друг на друга
  const MARKS = [['М-01', 'Кухня', 173.5, 466, 166, 440], ['М-02', 'Остров', 288.8, 471.7, 282, 522], ['М-04', 'Диван 3000×1050', 429.3, 519.8, 421, 468],
    ['М-05', 'Кресло', 501.5, 582.2, 490, 628, 'end'], ['М-07', 'Кровать 1800×2000', 755.3, 528.4, 767, 576, 'end'],
    ['М-14', 'Стол кабинета', 506.4, 293.1, 500, 280], ['М-12', 'Шкаф прихожей', 384.2, 298.9, 396, 346, 'end']];
  // ink: чертёж на белом → светлые линии на тёмном; photo: картинка, приглушённая
  const STATES = [
    { media: ['sketch-ink.png'], kind: 'ink', w: 1122, h: 1224, vb: [0, 0, 1122, 1224], notes: [
      ['circle', 215, 352, 70, 34], ['circle', 500, 330, 64, 32], ['circle', 882, 332, 62, 32], ['circle', 282, 664, 76, 34], ['circle', 590, 668, 76, 34], ['circle', 874, 648, 76, 34],
      ['line', 640, 1060, 1060, 1060], ['text', 'S = 54,7 м²', 700, 1110, 42]] },
    { media: ['plan-clean.svg'], kind: 'ink', w: 780, h: 572, vb: PLAN_VB,
      notes: ROOMS.flatMap(r => [['dot', r[2], r[3]], ['text', r[0] + ' · ' + r[1], r[2] + r[4], r[3] + r[5], 17]]) },
    { media: ['clay.webp', 'render.webp'], kind: 'photo', w: 1448, h: 1086, vb: [0, 0, 1448, 1086], apply: true, notes: [
      ['circle', 580, 280, 80, 62], ['circle', 788, 288, 74, 58], ['text', 'свет', 560, 180, 34],
      ['circle', 550, 715, 150, 60], ['text', 'ткань', 350, 640, 34],
      ['rect', 318, 186, 420, 392], ['text', 'дерево', 250, 150, 34],
      ['line', 1310, 820, 1200, 900], ['text', 'пол', 1320, 815, 34]] },
    { media: ['sheet-ink.png'], kind: 'ink', w: 1900, h: 1343, vb: [0, 0, 1191, 842], notes: [
      ['rect', 118, 118, 758, 152], ['rect', 105, 150, 128, 660], ['rect', 760, 100, 1160, 240],
      ['text', 'ведомость', 1000, 262, 18], ['text', 'размеры', 560, 112, 18]] },
    { media: ['plan-clean.svg'], kind: 'ink', w: 780, h: 572, vb: PLAN_VB,
      notes: MARKS.flatMap(m => [['dot', m[2], m[3]], ['text', m[0] + ' ' + m[1], m[4], m[5], 16, m[6]]]) },
    { media: ['vibe-site.webp'], kind: 'photo', w: 1800, h: 949, vb: [0, 0, 1800, 949], notes: [
      ['rect', 28, 52, 300, 94], ['text', 'меню', 40, 140, 34],
      ['rect', 180, 100, 1620, 425], ['text', 'заголовок', 1260, 470, 38],
      ['rect', 30, 860, 240, 930], ['text', 'кнопка', 260, 905, 34]] }
  ];
  const shape = (n, s) => {
    const [t, ...a] = n;
    // рамки как карточки интерфейса: тонкая светлая линия, скруглённые углы (стиль иллюстраций «Что будет»)
    const R = 0;   // без скруглений, как везде на сайте
    if (t === 'circle') return `<rect x="${a[0] - a[2]}" y="${a[1] - a[3]}" width="${2 * a[2]}" height="${2 * a[3]}" rx="${Math.min(R, a[3])}" pathLength="1"/>`;
    if (t === 'rect') return `<rect x="${a[0]}" y="${a[1]}" width="${a[2] - a[0]}" height="${a[3] - a[1]}" rx="${R}" pathLength="1"/>`;
    if (t === 'line') return `<line x1="${a[0]}" y1="${a[1]}" x2="${a[2]}" y2="${a[3]}" pathLength="1"/>`;
    if (t === 'dot') { const r = s.vb[2] / 300; return `<g class="dot"><circle class="ring" cx="${a[0]}" cy="${a[1]}" r="${(r * 2.6).toFixed(1)}"/><circle cx="${a[0]}" cy="${a[1]}" r="${r.toFixed(1)}"/></g>`; }
    if (t === 'text') return `<text x="${a[1]}" y="${a[2]}" font-size="${a[3]}"${a[4] ? ` text-anchor="${a[4]}"` : ''}>${a[0]}</text>`;
    return '';
  };
  const build = (s, lazy) => {
    const imgs = s.media.map((m, k) => `<img class="ps-media${k ? ' after' : ''}" src="${A + m}" alt="" ${lazy ? 'loading="lazy" ' : ''}decoding="async">`).join('');
    // линии и точки — в SVG; подписи — отдельными плашками (белое стекло с размытием) поверх листа
    const notes = s.notes.map((n, k) => n[0] === 'text' ? '' : shape(n, s).replace(/^<(\w+)/, `<$1 style="--k:${k}"`)).join('');
    const [vx, vy, vw, vh] = s.vb;
    const labels = s.notes.map((n, k) => n[0] !== 'text' ? '' :
      `<span class="ps-label${n[5] === 'end' ? ' end' : ''}" style="--k:${k};left:${((n[2] - vx) / vw * 100).toFixed(2)}%;top:${((n[3] - vy) / vh * 100).toFixed(2)}%">${n[1]}</span>`).join('');
    return `<div class="ps-state ps-${s.kind}"><div class="ps-fig" style="--ar:${(s.w / s.h).toFixed(4)}">${imgs}<svg class="ps-notes" viewBox="${s.vb.join(' ')}" preserveAspectRatio="xMidYMid meet">${notes}</svg>${labels}</div></div>`;
  };

  /* подписи не должны наезжать друг на друга и вылезать за лист: раздвигаем по вертикали, прижимаем внутрь (на любом размере экрана) */
  const relax = () => document.querySelectorAll('.ps-fig').forEach(f => {
    const ls = [...f.querySelectorAll('.ps-label')]; if (!ls.length) return;
    ls.forEach(l => { l.style.marginTop = l.style.marginLeft = '0px'; });
    const F = f.getBoundingClientRect(); if (!F.width) return;
    const R = ls.map(l => { const r = l.getBoundingClientRect(); return { l, x: r.left, y: r.top, w: r.width, h: r.height, dx: 0, dy: 0 }; });
    const G = 3;
    R.forEach(r => { r.dx = Math.min(0, F.right - (r.x + r.w)) + Math.max(0, F.left - r.x); });
    for (let it = 0; it < 40; it++) {
      let moved = false;
      for (let a = 0; a < R.length; a++) for (let b = a + 1; b < R.length; b++) {
        const p = R[a], q = R[b];
        const px = p.x + p.dx, qx = q.x + q.dx, py = p.y + p.dy, qy = q.y + q.dy;
        if (px < qx + q.w + G && qx < px + p.w + G && py < qy + q.h + G && qy < py + p.h + G) {
          const [u, d] = py <= qy ? [p, q] : [q, p];
          const need = (u.y + u.dy + u.h + G) - (d.y + d.dy);
          u.dy -= need / 2; d.dy += need / 2; moved = true;
        }
      }
      R.forEach(r => { r.dy = Math.max(F.top - r.y, Math.min(F.bottom - (r.y + r.h), r.dy)); });
      if (!moved) break;
    }
    R.forEach(r => { r.l.style.marginTop = r.dy.toFixed(1) + 'px'; r.l.style.marginLeft = r.dx.toFixed(1) + 'px'; });
  });
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(relax, 150); });
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => requestAnimationFrame(relax));

  /* компьютер */
  stage.classList.remove('placeholder');
  stage.innerHTML = STATES.map((s, i) => build(s, i > 0)).join('');
  const states = [...stage.children];
  let cur = -1, timers = [];
  const play = (els, i) => {
    timers.forEach(clearTimeout); timers = [];
    els.forEach((el, j) => { el.classList.remove('drawn', 'applied'); el.classList.toggle('on', j === i); });
    timers.push(setTimeout(() => els[i].classList.add('drawn'), 450));
    if (STATES[i].apply) timers.push(setTimeout(() => els[i].classList.add('applied'), 2000));
  };
  const sync = () => { const i = [...copy.children].findIndex(a => a.classList.contains('on')); if (i > -1 && i !== cur) { cur = i; play(states, i); } };
  new MutationObserver(sync).observe(copy, { subtree: true, attributes: true, attributeFilter: ['class'] });
  sync();

  /* телефон: тот же лист в карточке дня, пометки рисуются, когда карточка на экране */
  const cards = [...document.querySelectorAll('#pdeck .pcard')];
  cards.forEach((c, i) => {
    const ph = c.querySelector('.placeholder'); if (!ph || !STATES[i]) return;
    ph.outerHTML = `<div class="ps-card">${build(STATES[i], true)}</div>`;
    const st = c.querySelector('.ps-state'); st.classList.add('on');
    let t = [];
    new IntersectionObserver(es => es.forEach(e => {
      t.forEach(clearTimeout); t = [];
      if (e.isIntersecting) { t.push(setTimeout(() => st.classList.add('drawn'), 300)); if (STATES[i].apply) t.push(setTimeout(() => st.classList.add('applied'), 1900)); }
      else st.classList.remove('drawn', 'applied');
    }), { threshold: .6 }).observe(c);
  });
  requestAnimationFrame(relax);
})();
