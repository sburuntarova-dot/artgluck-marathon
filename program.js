(function(){

/* Тексты дней — из ТЗ слово в слово */
const DAYS=[
 {sheet:'Подготовка',dim:'Видео',when:'Подготовительное видео',title:'Подготовительное видео. Настраиваем всё необходимое',
  bullets:['Разберём актуальные нейросети и их назначение.','Решим вопросы регистрации, оплаты и установки.','Настроим ИИ-агентов и подключим их к компьютеру.','Настроим доступ к файлам и рабочим программам.'],
  result:['Итог:','всё готово к практической работе на марафоне.'],tab:'Подготовительное видео',tool:['Midjourney','assets/p/c0-midjourney.webp']},
 {sheet:'День 1',dim:'9.12 · 19:00',when:'9 декабря, начало в 19:00',title:'День 1. Как работает современная дизайн-студия',
  bullets:['Разберём рабочий процесс нашей студии и применение нейросетей на каждом этапе проектирования.','Настроим взаимодействие между разными ИИ-инструментами.','Создадим своих ИИ-помощников: архитектора, дизайнера и визуализатора.','Разработаем скиллы с профессиональными правилами и стандартами работы.','Научимся делегировать задачи агентам и контролировать результат.'],
  result:['Итог дня:','собственная команда ИИ-помощников, профессиональные скиллы и система работы над проектом.'],tab:'Как работает современная дизайн-студия',tool:['Codex','assets/p/c1-variants.webp']},
 {sheet:'День 2',dim:'10.12 · 19:00',when:'10 декабря, начало в 19:00',title:'День 2. От идеи до визуализации: SketchUp, 3ds Max и ИИ',
  bullets:['Разработаем концепцию интерьера с помощью нейросетей.','Подключим ИИ-агентов к SketchUp и 3ds Max.','Создадим визуализации на основе 3D-моделей.','Поработаем с материалами, мебелью, освещением и разными ракурсами.','Выполним финальную постобработку изображений в нейросетях.'],
  result:['Итог дня:','концепция и серия фотореалистичных визуализаций проекта.'],tab:'От идеи до визуализации: SketchUp, 3ds Max и ИИ',tool:['Meshy','assets/p/c2-meshy.webp']},
 {sheet:'День 3',dim:'11.12 · 19:00',when:'11 декабря, начало в 19:00',title:'День 3. Revit, Archicad и рабочая документация',
  bullets:['Подключим ИИ-агентов к работе в Revit и Archicad.','Разработаем планы, развёртки, узлы и ведомости.','Подготовим чертежи мебели индивидуального изготовления.','Настроим оформление и проверку документации с помощью ИИ.','Соберём рабочий альбом проекта.'],
  result:['Итог дня:','учебный альбом чертежей и документация для изготовления мебели.'],tab:'Revit, Archicad и рабочая документация',tool:['Revit','assets/p/c3-revit.webp']},
 {sheet:'День 4',dim:'12.12 · 11:00',when:'12 декабря, начало в 11:00',title:'День 4. Сметы, ведомости и комплектация проекта',
  bullets:['Автоматизируем создание смет, спецификаций и ведомостей.','Найдём мебель, освещение, сантехнику и материалы с учётом актуальных цен и наличия.','Сравним предложения поставщиков и проверим КП.','Подберём альтернативные позиции и оптимизируем бюджет проекта.'],
  result:['Итог дня:','смета и таблица комплектации с реальными товарами, ценами и ссылками для закупки.'],tab:'Сметы, ведомости и комплектация проекта',tool:['Ведомость','assets/p/c4-light.webp']},
 {sheet:'День 5',dim:'13.12 · 11:00',when:'13 декабря, начало в 11:00',title:'День 5. Вайбкодинг: создаём собственную студию разработки',
  bullets:['Освоим вайбкодинг с нуля, без опыта программирования.','Разберём создание сайта собственной дизайн-студии.','Создадим калькуляторы, приложения и сервисы под профессиональные задачи.','Научимся дорабатывать функционал и исправлять ошибки с помощью ИИ.','Соберём собственную команду ИИ-разработчиков.'],
  result:['Итог дня:','первые собственные цифровые продукты и команда помощников для разработки новых инструментов.'],tab:'Вайбкодинг: создаём собственную студию разработки',tool:['Codex','assets/p/c5-code.webp']}
];

/* Пометки «красным карандашом» на кальке. Координаты — в системе исходного листа.
   Названия помещений, площади и марки мебели — из альбома R09; подписи-пометки — примеры. */
const PLAN_VB=[92,114,780,572];
const ROOMS=[['01','Прихожая','5,28',331.5,209.6,26,-22],['02','Кухня-гостиная','37,73',362.7,575.2,20,-14],['03','Кабинет','8,47',544.1,201.1,20,26],
 ['04','Спальня','20,76',629.2,493.0,18,-16],['05','Гост. санузел','5,05',209.7,263.4,-90,30],['06','Ванная','6,47',668.8,235.1,16,26]];
const MARKS=[['М-01','Кухня',173.5,466],['М-02','Остров',288.8,471.7],['М-04','Диван 3000×1050',429.3,519.8],['М-05','Кресло',501.5,582.2],
 ['М-07','Кровать 1800×2000',755.3,528.4],['М-14','Стол кабинета',506.4,293.1],['М-12','Шкаф прихожей',384.2,298.9]];
const STATES=[
 {media:['assets/sketch.webp'],w:1122,h:1224,vb:[0,0,1122,1224],notes:[
   ['rect',80,198,1058,896,6],
   ['circle',215,352,70,34],['circle',500,330,64,32],['circle',882,332,62,32],['circle',282,664,76,34],['circle',590,668,76,34],['circle',874,648,76,34],
   ['text','S = 54,7 м²',700,1110,44],['line',640,1060,1060,1060],['check',1068,40]]},
 {media:['assets/p/plan-clean.svg'],w:780,h:572,vb:PLAN_VB,notes:ROOMS.flatMap(r=>[['circle',r[3],r[4],9,8],['text',r[1]+' · '+r[2],r[3]+r[5],r[4]+r[6],15]])},
 {media:['assets/clay.webp','assets/render.webp'],w:1448,h:1086,vb:[0,0,1448,1086],apply:true,notes:[
   ['circle',580,280,80,62],['circle',788,288,74,58],['text','свет',560,180,34],
   ['circle',550,715,150,60],['text','ткань',350,640,34],
   ['rect',318,186,420,392,8],['text','дерево',250,150,34],
   ['line',1310,820,1200,900],['text','пол',1320,815,34]]},
 {media:['assets/p/sheet-r09.jpg'],w:1900,h:1343,vb:[0,0,1191,842],notes:[
   ['rect',118,118,758,152,4],['check',770,128],['rect',105,150,128,660,4],
   ['rect',760,100,1160,240,5],['text','ведомость',1000,262,18],['text','размеры',560,112,18]]},
 {media:['assets/p/plan-clean.svg'],w:780,h:572,vb:PLAN_VB,notes:MARKS.flatMap(m=>[['circle',m[2],m[3],13,9],(m[2]>650?['text',m[0]+' '+m[1],m[2]-16,m[3]-14,13,'end']:['text',m[0]+' '+m[1],m[2]+16,m[3]-14,13])])},
 {media:['assets/vibe-site.webp'],w:1800,h:949,vb:[0,0,1800,949],notes:[
   ['rect',28,52,300,94,6],['text','меню',40,140,34],
   ['rect',180,100,1620,425,10],['text','заголовок',1260,470,38],
   ['rect',30,860,240,930,6],['text','кнопка',260,905,34],['check',1700,72]]}
];

/* ---------- сборка ---------- */
const $=s=>document.querySelector(s);
const sheets=$('#sheets'), copy=$('#copy'), stage=$('#stage');
DAYS.forEach((d,i)=>{
  sheets.insertAdjacentHTML('beforeend',`<li><button data-i="${i}"><small>${d.sheet}</small><span>${d.tab}</span><em>${i?'День '+i:'Подг.'}</em><i>${i?d.dim.split(' · ')[0]:'видео'}</i></button></li>`);
  copy.insertAdjacentHTML('beforeend',`<article><div class="when">${d.when}</div><h3>${d.title}</h3><ul>${d.bullets.map(b=>`<li>${b}</li>`).join('')}</ul><p><b>${d.result[0]}</b> ${d.result[1]}</p></article>`);
});

/* дрожащая линия «от руки» */
let seed=7; const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647-.5};
function hand(pts,j){return 'M'+pts.map(([x,y],k)=>`${(x+rnd()*j).toFixed(1)} ${(y+rnd()*j).toFixed(1)}`).join(' L')}
function shape(n,u){ // u — масштаб «толщины руки»
  const [t,...a]=n;
  if(t==='circle'){const [cx,cy,rx,ry]=a,p=[];for(let k=0;k<=30;k++){const t=-.6+k/30*Math.PI*2.15;p.push([cx+Math.cos(t)*rx*(1+.04*Math.sin(k)),cy+Math.sin(t)*ry])}return `<path pathLength="1" d="${hand(p,u*.6)}"/>`}
  if(t==='rect'){const [x0,y0,x1,y1]=a;const p=[[x0,y0],[x1,y0],[x1,y1],[x0,y1],[x0,y0+(y1-y0)*.15]];
    const seg=[];for(let k=0;k<p.length-1;k++){for(let s=0;s<=6;s++)seg.push([p[k][0]+(p[k+1][0]-p[k][0])*s/6,p[k][1]+(p[k+1][1]-p[k][1])*s/6])}return `<path pathLength="1" d="${hand(seg,u*.8)}"/>`}
  if(t==='line'){const [x0,y0,x1,y1]=a;const seg=[];for(let s=0;s<=8;s++)seg.push([x0+(x1-x0)*s/8,y0+(y1-y0)*s/8]);return `<path pathLength="1" d="${hand(seg,u*.5)}"/>`}
  if(t==='check'){const [x,y]=a,s=u*9;return `<path pathLength="1" d="M${x} ${y} L${x+s*.9} ${y+s} L${x+s*2.6} ${y-s*1.3}"/>`}
  if(t==='text'){const [str,x,y,fs,anc]=a;return `<text x="${x}" y="${y}" font-size="${fs}"${anc?` text-anchor="${anc}"`:''}>${str}</text>`}
}
STATES.forEach((s,i)=>{
  const u=s.vb[2]/260, sw=(s.vb[2]/380).toFixed(2);
  const imgs=s.media.map((m,k)=>`<img class="media${k?' after':''}" src="${m}" alt="" ${i?'loading="lazy"':''}>`).join('');
  const notes=s.notes.map(n=>shape(n,u)).join('');
  stage.insertAdjacentHTML('beforeend',`<figure class="state" data-i="${i}" data-w="${s.w}" data-h="${s.h}">${imgs}
    <svg class="notes" viewBox="${s.vb.join(' ')}" preserveAspectRatio="xMidYMid meet" stroke-width="${sw}">${notes}</svg></figure>`);
});
// пометки появляются по очереди
document.querySelectorAll('.state').forEach(st=>st.querySelectorAll('.notes path, .notes text').forEach((el,k)=>{el.style.transitionDelay=(.05+k*.07)+'s'}));

/* лист вписывается в сцену с сохранением пропорций исходника */
function fit(){
  const r=stage.getBoundingClientRect(), pad=innerWidth<900?8:Math.min(48,r.width*.05);
  stage.querySelectorAll('.state').forEach(st=>{  // только компьютерная сцена, не карточки телефона
    const w=+st.dataset.w,h=+st.dataset.h, k=Math.min((r.width-2*pad)/w,(r.height-2*pad)/h);
    st.style.width=w*k+'px'; st.style.height=h*k+'px'; st.style.marginLeft=-w*k/2+'px'; st.style.marginTop=-h*k/2+'px';
  });
}


/* переключение листов */
let cur=0, timers=[];
const tabs=[...sheets.querySelectorAll('button')], arts=[...copy.children], states=[...stage.querySelectorAll('.state')];
function show(i){
  cur=i; timers.forEach(clearTimeout); timers=[];
  tabs.forEach((b,j)=>{b.classList.toggle('on',j===i);b.setAttribute('aria-current',j===i?'step':'false')});
  arts.forEach((a,j)=>a.classList.toggle('on',j===i));
  if(window.__dayNav) window.__dayNav(i);
  states.forEach((s,j)=>{s.classList.remove('drawn','applied');s.classList.toggle('on',j===i)});
  const st=states[i];
  timers.push(setTimeout(()=>st.classList.add('drawn'),520));
  if(STATES[i].apply) timers.push(setTimeout(()=>st.classList.add('applied'),2600));
  // активный лист виден в ведомости на телефоне
  { if(innerWidth<900){ const ul=sheets, b=tabs[i]; ul.scrollTo({left:b.offsetLeft-(ul.clientWidth-b.offsetWidth)/2,behavior:'smooth'}); } }
}

/* скролл ведёт по листам; клик — прыжок к листу */
const prog=$('#programScroll')||$('#program');
const mob=()=>innerWidth<900;
const nav=document.createElement('div'); nav.className='daynav';
nav.innerHTML='<button type="button" aria-label="Предыдущий день">←</button><span></span><button type="button" aria-label="Следующий день">→</button>';
stage.insertAdjacentElement('afterend',nav);
const [navPrev,navLbl,navNext]=nav.children;
const step=d=>{ const i=Math.max(0,Math.min(DAYS.length-1,cur+d)); if(i!==cur){ show(i); fit(); } };
navPrev.addEventListener('click',()=>step(-1)); navNext.addEventListener('click',()=>step(1));
let tx=null; stage.addEventListener('touchstart',e=>{tx=e.touches[0].clientX},{passive:true});
stage.addEventListener('touchend',e=>{ if(tx===null||!mob()) return; const dx=e.changedTouches[0].clientX-tx; tx=null; if(Math.abs(dx)>45) step(dx<0?1:-1); },{passive:true});  // телефон/планшет: без прокрутки по дням, только нажатие на вкладку
function onScroll(){
  if(mob()) return;
  const r=prog.getBoundingClientRect(), total=prog.offsetHeight-innerHeight;
  const p=Math.min(.9999,Math.max(0,-r.top/total));
  const i=Math.floor(p*DAYS.length); if(i!==cur) show(i);
}
tabs.forEach(b=>b.addEventListener('click',()=>{
  if(mob()){ show(+b.dataset.i); fit(); return; }
  const i=+b.dataset.i, total=prog.offsetHeight-innerHeight;
  scrollTo({top:prog.offsetTop+total*(i+.5)/DAYS.length,behavior:'smooth'});
}));
addEventListener('scroll',onScroll,{passive:true});
window.__programScroll=onScroll;
addEventListener('resize',fit);
new ResizeObserver(fit).observe(stage);
window.__dayNav=i=>{ navLbl.textContent=i?`День ${i} из 5`:'Подготовка'; navPrev.disabled=i===0; navNext.disabled=i===DAYS.length-1; };
fit(); show(0); onScroll();

/* телефон: карусель карточек-дней — картинка сверху, текст ниже, край следующей карточки виден справа, точки снизу */
const deck=document.createElement('div'); deck.className='daydeck';
deck.innerHTML='<div class="daydeck__track">'+DAYS.map((d,i)=>{
  return `<article class="dcard"><div class="dcard__pic"></div>`+
    `<div class="dcard__txt"><p class="dcard__when">${d.when}</p><h3>${d.title}</h3><ul>${d.bullets.map(b=>`<li>${b}</li>`).join('')}</ul>`+
    `<p class="dcard__res"><b>${d.result[0]}</b> ${d.result[1]}</p></div></article>`;}).join('')+'</div>'+
  '<div class="daydeck__dots">'+DAYS.map(()=>'<i></i>').join('')+'</div>';
prog.appendChild(deck);
const dtrack=deck.firstChild, dots=[...deck.lastChild.children], cards=[...dtrack.children];
/* в карточку кладём ту же «кальку», что на компьютере: картинка + красные пометки; надписи крупнее для узкого экрана */
const mini=states.map((st,i)=>{
  const c=st.cloneNode(true); c.classList.remove('on','drawn','applied'); c.classList.add('dstate'); c.removeAttribute('style');
  c.style.aspectRatio=st.dataset.w+'/'+st.dataset.h;
  c.classList.add((+st.dataset.w)/(+st.dataset.h)>=4/3?'wide':'tall');  // вписать в окно 4:3 по центру
  c.querySelectorAll('img').forEach(im=>{im.loading='lazy';im.decoding='async'});
  const svg=c.querySelector('.notes'); if(svg){ svg.setAttribute('stroke-width',(+svg.getAttribute('stroke-width')*1.6).toFixed(2));
    svg.querySelectorAll('text').forEach(t=>t.setAttribute('font-size',(+t.getAttribute('font-size')*2.1).toFixed(1))); }
  cards[i].querySelector('.dcard__pic').appendChild(c); return c; });
let dcur=-1, dtimers=[];
function playCard(i){ if(i===dcur) return; dcur=i; dtimers.forEach(clearTimeout); dtimers=[];
  mini.forEach(m=>m.classList.remove('drawn','applied'));
  dtimers.push(setTimeout(()=>mini[i].classList.add('drawn'),350));
  if(STATES[i].apply) dtimers.push(setTimeout(()=>mini[i].classList.add('applied'),2400)); }
const markDot=()=>{ const mid=dtrack.scrollLeft+dtrack.clientWidth/2; let i=0,best=1e9; cards.forEach((c,j)=>{const d=Math.abs(c.offsetLeft+c.offsetWidth/2-mid); if(d<best){best=d;i=j}});
  dots.forEach((d,j)=>d.classList.toggle('on',j===i)); if(deckSeen) playCard(i); };
/* пометки рисуются, когда карусель видна на экране */
let deckSeen=false;
new IntersectionObserver(es=>es.forEach(e=>{ deckSeen=e.isIntersecting; if(deckSeen){ dcur=-1; markDot(); } }),{threshold:.35}).observe(dtrack);
dtrack.addEventListener('scroll',markDot,{passive:true}); markDot();
dots.forEach((d,j)=>d.addEventListener('click',()=>dtrack.scrollTo({left:cards[j].offsetLeft+cards[j].offsetWidth/2-dtrack.clientWidth/2,behavior:'smooth'})));

})();
