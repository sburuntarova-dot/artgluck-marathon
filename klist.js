/* «После марафона»: картинка следует за курсором с плавной задержкой (lerp 0.15), меняется со сменой строки */
(() => {
  const sec = document.querySelector('.klist'); if (!sec) return;
  const fl = sec.querySelector('.kl-float'), frame = fl.querySelector('.kl-frame'), imgs = [...fl.querySelectorAll('img')], rows = [...sec.querySelectorAll('.kl-row')];
  if (!matchMedia('(hover:hover) and (pointer:fine)').matches) {
    /* телефон: картинка и список закреплены вместе на экране; список прокручивается внутри своей области (под картинку не заезжает),
       активная строка — по ходу прокрутки, картинка меняется на неё */
    const list = sec.querySelector('.kl-list');
    const pin = document.createElement('div'); pin.className = 'kl-pin';
    const box = document.createElement('div'); box.className = 'kl-sticky'; box.setAttribute('aria-hidden', 'true');
    box.innerHTML = imgs.map(im => `<img src="${im.getAttribute('src')}" alt="" decoding="async">`).join('');
    const view = document.createElement('div'); view.className = 'kl-view';
    list.before(pin); pin.append(box, view); view.append(list);
    const spacer = document.createElement('div'); spacer.className = 'kl-spacer'; pin.after(spacer);
    const pics = [...box.children], N = rows.length, STEP = 90;   // ~90px прокрутки на строку
    spacer.style.height = (N - 1) * STEP + 'px';
    let on = -1;
    // сколько прокручено, пока блок закреплён: верх картинки стоит, а пустой отступ под ним уезжает вверх
    const dist = () => pin.getBoundingClientRect().top + pin.offsetHeight - spacer.getBoundingClientRect().top;
    const pick = () => {
      const p = Math.max(0, Math.min(1, dist() / ((N - 1) * STEP)));
      const shift = Math.max(0, list.scrollHeight - view.clientHeight);
      list.style.transform = `translateY(${(-p * shift).toFixed(1)}px)`;
      const k = Math.round(p * (N - 1));
      if (k !== on) { on = k; rows.forEach((r, j) => r.classList.toggle('on', j === k)); pics.forEach((q, j) => q.classList.toggle('on', j === k)); }
    };
    let t = 0; addEventListener('scroll', () => { if (!t) t = requestAnimationFrame(() => { t = 0; pick(); }); }, { passive: true });
    addEventListener('resize', pick);
    rows.forEach((r, j) => r.addEventListener('click', () => scrollBy({ top: j * STEP - dist(), behavior: 'smooth' })));
    pick(); return;
  }
  let tx = 0, ty = 0, x = 0, y = 0, raf = 0, cur = -1;
  const loop = () => {
    x += (tx - x) * .15; y += (ty - y) * .15;
    fl.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
    raf = Math.abs(tx - x) + Math.abs(ty - y) > .3 ? requestAnimationFrame(loop) : 0;
  };
  const move = e => {
    tx = e.clientX + 24; ty = e.clientY - fl.offsetHeight * .55;
    tx = Math.min(tx, innerWidth - fl.offsetWidth - 16);   // не уходит за правый край
    if (!raf) raf = requestAnimationFrame(loop);
  };
  const show = i => {
    cur = i; rows.forEach((r, j) => r.classList.toggle('on', j === i)); imgs.forEach((im, j) => im.classList.toggle('on', j === i));
    // рамка принимает пропорции картинки — картинка видна целиком, без обрезки
    const im = imgs[i]; if (im && im.naturalWidth) frame.style.aspectRatio = im.naturalWidth + ' / ' + im.naturalHeight;
    fl.classList.toggle('on', i > -1);
  };
  rows.forEach((r, i) => r.addEventListener('mouseenter', e => { if (cur < 0) { tx = x = e.clientX + 24; ty = y = e.clientY - fl.offsetHeight * .55; } show(i); }));
  sec.querySelector('.kl-list').addEventListener('mouseleave', () => show(-1));
  sec.addEventListener('mousemove', move);
})();
