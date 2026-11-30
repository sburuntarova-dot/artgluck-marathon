(() => {
  /* ---------- шапка и меню ---------- */
  const header = document.querySelector('.site-header');
  const toggle = document.querySelector('.menu-toggle');
  const menu = document.querySelector('.menu-panel');
  const closeMenu = () => { menu.hidden = true; toggle.setAttribute('aria-expanded', 'false'); toggle.setAttribute('aria-label', 'Открыть меню'); header.classList.remove('menu-open'); };
  toggle.addEventListener('click', () => {
    const opening = menu.hidden; menu.hidden = !opening;
    toggle.setAttribute('aria-expanded', String(opening)); toggle.setAttribute('aria-label', opening ? 'Закрыть меню' : 'Открыть меню');
    header.classList.toggle('menu-open', opening);
  });
  menu.addEventListener('click', e => { if (e.target.closest('a')) closeMenu(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
  document.addEventListener('click', e => { if (!menu.hidden && !header.contains(e.target)) closeMenu(); });
  const setHead = () => document.documentElement.style.setProperty('--head', header.offsetHeight + 'px');
  setHead();

  /* ссылка регистрации — когда школа пришлёт */
  if (window.REG_URL) document.querySelectorAll('[data-reg],.top-cta,.hero-cta').forEach(a => { a.href = window.REG_URL; });

  /* ---------- программа: тексты дней — из ТЗ слово в слово ---------- */
  const DAYS = [
    { tab: 'Подготовка', when: 'Подготовительное видео', title: 'Подготовительное видео. Настраиваем всё необходимое',
      bullets: ['Разберём актуальные нейросети и их назначение.', 'Решим вопросы регистрации, оплаты и установки.', 'Настроим ИИ-агентов и подключим их к компьютеру.', 'Настроим доступ к файлам и рабочим программам.'],
      result: ['Итог:', 'всё готово к практической работе на марафоне.'], name: 'Подготовительное видео' },
    { tab: 'День 1', when: '9 декабря, начало в 19:00', title: 'День 1. Как работает современная дизайн-студия',
      bullets: ['Разберём рабочий процесс нашей студии и применение нейросетей на каждом этапе проектирования.', 'Настроим взаимодействие между разными ИИ-инструментами.', 'Создадим своих ИИ-помощников: архитектора, дизайнера и визуализатора.', 'Разработаем скиллы с профессиональными правилами и стандартами работы.', 'Научимся делегировать задачи агентам и контролировать результат.'],
      result: ['Итог дня:', 'собственная команда ИИ-помощников, профессиональные скиллы и система работы над проектом.'], name: 'Как работает современная дизайн-студия' },
    { tab: 'День 2', when: '10 декабря, начало в 19:00', title: 'День 2. От идеи до визуализации: SketchUp, 3ds Max и ИИ',
      bullets: ['Разработаем концепцию интерьера с помощью нейросетей.', 'Подключим ИИ-агентов к SketchUp и 3ds Max.', 'Создадим визуализации на основе 3D-моделей.', 'Поработаем с материалами, мебелью, освещением и разными ракурсами.', 'Выполним финальную постобработку изображений в нейросетях.'],
      result: ['Итог дня:', 'концепция и серия фотореалистичных визуализаций проекта.'], name: 'От идеи до визуализации: SketchUp, 3ds Max и ИИ' },
    { tab: 'День 3', when: '11 декабря, начало в 19:00', title: 'День 3. Revit, Archicad и рабочая документация',
      bullets: ['Подключим ИИ-агентов к работе в Revit и Archicad.', 'Разработаем планы, развёртки, узлы и ведомости.', 'Подготовим чертежи мебели индивидуального изготовления.', 'Настроим оформление и проверку документации с помощью ИИ.', 'Соберём рабочий альбом проекта.'],
      result: ['Итог дня:', 'учебный альбом чертежей и документация для изготовления мебели.'], name: 'Revit, Archicad и рабочая документация' },
    { tab: 'День 4', when: '12 декабря, начало в 11:00', title: 'День 4. Сметы, ведомости и комплектация проекта',
      bullets: ['Автоматизируем создание смет, спецификаций и ведомостей.', 'Найдём мебель, освещение, сантехнику и материалы с учётом актуальных цен и наличия.', 'Сравним предложения поставщиков и проверим КП.', 'Подберём альтернативные позиции и оптимизируем бюджет проекта.'],
      result: ['Итог дня:', 'смета и таблица комплектации с реальными товарами, ценами и ссылками для закупки.'], name: 'Сметы, ведомости и комплектация проекта' },
    { tab: 'День 5', when: '13 декабря, начало в 11:00', title: 'День 5. Вайбкодинг: создаём собственную студию разработки',
      bullets: ['Освоим вайбкодинг с нуля, без опыта программирования.', 'Разберём создание сайта собственной дизайн-студии.', 'Создадим калькуляторы, приложения и сервисы под профессиональные задачи.', 'Научимся дорабатывать функционал и исправлять ошибки с помощью ИИ.', 'Соберём собственную команду ИИ-разработчиков.'],
      result: ['Итог дня:', 'первые собственные цифровые продукты и команда помощников для разработки новых инструментов.'], name: 'Вайбкодинг: создаём собственную студию разработки' }
  ];
  const li = d => d.bullets.map(b => `<li>${b}</li>`).join('');
  const tabs = document.getElementById('ptabs'), copy = document.getElementById('pcopy'), scroll = document.getElementById('pscroll');
  DAYS.forEach((d, i) => {
    tabs.insertAdjacentHTML('beforeend', `<li><button type="button" data-i="${i}"><small>${d.tab}</small><b>${d.name}</b></button></li>`);
    copy.insertAdjacentHTML('beforeend', `<article><p class="when">${d.when}</p><h3>${d.title}</h3><ul>${li(d)}</ul><p class="res"><b>${d.result[0]}</b> ${d.result[1]}</p></article>`);
  });
  const btns = [...tabs.querySelectorAll('button')], arts = [...copy.children];
  let cur = -1;
  const show = i => { if (i === cur) return; cur = i;
    btns.forEach((b, j) => { b.classList.toggle('on', j === i); b.setAttribute('aria-current', j === i ? 'step' : 'false'); });
    arts.forEach((a, j) => a.classList.toggle('on', j === i)); };
  const desk = () => matchMedia('(min-width:1101px)').matches;
  const sizeProgram = () => { scroll.style.height = desk() ? `calc(100svh + ${DAYS.length - 1} * 70svh)` : ''; };
  const progScroll = () => { if (!desk()) return;
    const r = scroll.getBoundingClientRect(), total = scroll.offsetHeight - innerHeight;
    const p = Math.min(.9999, Math.max(0, -r.top / Math.max(1, total)));
    show(Math.floor(p * DAYS.length)); };
  btns.forEach(b => b.addEventListener('click', () => { const i = +b.dataset.i, total = scroll.offsetHeight - innerHeight;
    scrollTo({ top: scroll.getBoundingClientRect().top + scrollY + total * (i + .5) / DAYS.length, behavior: 'smooth' }); }));
  sizeProgram(); show(0);

  /* телефон: дни — карточки, листаются пальцем */
  const deck = document.getElementById('pdeck');
  deck.innerHTML = '<div class="pdeck__track">' + DAYS.map(d =>
    `<article class="pcard"><div class="placeholder"><span>ИЗОБРАЖЕНИЕ</span></div><div class="pcard__txt"><p class="when">${d.when}</p><h3>${d.title}</h3><ul>${li(d)}</ul><p class="res"><b>${d.result[0]}</b> ${d.result[1]}</p></div></article>`).join('') +
    '</div><div class="pdeck__count"><span></span><div><button type="button" aria-label="Назад">←</button><button type="button" aria-label="Вперёд">→</button></div></div>';
  const track = deck.firstChild, cards = [...track.children], [cnt, arrows] = deck.lastChild.children, [prev, next] = arrows.children;
  let di = 0;
  const mark = () => { const x = track.scrollLeft; let best = 1e9;
    cards.forEach((c, j) => { const d = Math.abs(c.offsetLeft - track.offsetLeft - x - parseFloat(getComputedStyle(track).paddingLeft || 0)); if (d < best) { best = d; di = j; } });
    cnt.textContent = DAYS[di].tab; prev.disabled = di === 0; next.disabled = di === cards.length - 1; };
  const go = d => { const j = Math.max(0, Math.min(cards.length - 1, di + d)); track.scrollTo({ left: cards[j].offsetLeft - cards[0].offsetLeft, behavior: 'smooth' }); };
  prev.addEventListener('click', () => go(-1)); next.addEventListener('click', () => go(1));
  track.addEventListener('scroll', mark, { passive: true }); mark();

  /* ---------- прокрутка ---------- */
  let ticking = false, lastW = innerWidth;
  /* умная шапка: прокрутка вниз — прячется, чуть вверх — сразу появляется; наверху страницы видна всегда */
  // с «запасом»: прячется, только если ушли вниз на 60 px подряд, появляется после 24 px вверх — не дёргается от мелкой прокрутки тачпадом
  let lastY = scrollY, run = 0;
  const update = () => {
    const y = scrollY, dy = y - lastY; lastY = y;
    header.classList.toggle('is-scrolled', y > 130);
    if (dy && Math.sign(dy) !== Math.sign(run)) run = 0;
    run += dy;
    if (y < 130 || header.classList.contains('menu-open')) { header.classList.remove('is-hidden'); run = 0; }
    else if (run > 60) header.classList.add('is-hidden');
    else if (run < -24) header.classList.remove('is-hidden');
    progScroll(); ticking = false;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  addEventListener('resize', () => { setHead(); if (innerWidth !== lastW) { lastW = innerWidth; sizeProgram(); } requestAnimationFrame(update); }, { passive: true });
  update();

  /* ---------- появление блоков ---------- */
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
    const targets = document.querySelectorAll('.split-copy h2,.split-text,.split-visual,.statement h2,.systems-intro,.system-panel,.system-row,.results-head > *,.result,.program-intro h2,.program-intro p,.kit-end p,.final h2,.final-cta');
    targets.forEach((t, i) => { t.classList.add('reveal'); if (t.classList.contains('result')) t.style.setProperty('--delay', `${(i % 4) * 65}ms`); });
    document.documentElement.classList.add('motion-ready');
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in-view'); io.unobserve(e.target); } }), { threshold: .08, rootMargin: '0px 0px -8% 0px' });
    targets.forEach(t => io.observe(t));
  }
})();
