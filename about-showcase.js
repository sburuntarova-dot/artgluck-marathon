(() => {
 const host=document.querySelector('#about .split-visual');
 if(!host)return;
 host.classList.remove('placeholder');host.classList.add('about-showcase');
 const labels=['Скетч','Планировка','3D-модель','Рендер'];
 host.innerHTML=`<div class="as-stage" data-phase="0">
  <div class="as-draft as-sketch is-current" role="img" aria-label="Обмерный скетч квартиры от руки"><img src="assets/prog/sketch-ink.png" alt="" decoding="async"></div>
  <div class="as-draft as-plan" role="img" aria-label="Готовая планировка квартиры с мебелью"><svg viewBox="92 50 780 720" aria-hidden="true"><image href="assets/prog/plan-clean.svg" x="92" y="114" width="780" height="572"/></svg></div>
  <div class="as-photos" style="--reveal:0%">
    <img class="as-clay" src="assets/prog/clay.webp" alt="Интерьер кухни-гостиной в сером материале" decoding="async">
    <img class="as-render" src="assets/prog/render.webp" alt="Готовый рендер кухни-гостиной" decoding="async">
    <span class="as-divider" aria-hidden="true"><i>‹ ›</i></span>
    <input class="as-range" type="range" min="0" max="100" value="0" aria-label="Сравнение 3D-модели и рендера">
  </div>
 </div><div class="as-navigation" role="group" aria-label="Этапы проекта">${labels.map((label,i)=>'<button type="button" data-phase="'+i+'" aria-pressed="'+(i===0)+'"><span class="as-mark"></span><span class="as-lbl">'+label+'</span></button>').join('')}</div>`;
 const stage=host.querySelector('.as-stage'),photos=host.querySelector('.as-photos'),range=host.querySelector('.as-range');
 const buttons=[...host.querySelectorAll('.as-navigation button')];
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let phase=0,timer=0,visible=false,engaged=false,manual=false,ready=false;
 const nav=host.querySelector('.as-navigation');
 // полоска на активном этапе тянется, пока этап показывается сам
 const run=ms=>{nav.style.setProperty('--dur',ms+'ms');nav.classList.remove('run');void nav.offsetWidth;nav.classList.add('run');};
 const stop=()=>{clearTimeout(timer);timer=0;nav&&nav.classList.remove('run');};
 const reveal=(percent,instant=false)=>{
  photos.classList.toggle('is-dragging',instant);
  photos.style.setProperty('--reveal',percent+'%');
  photos.classList.toggle('has-divider',percent>1&&percent<99);
  range.value=percent;
 };
 const select=i=>{
  phase=i;manual=false;
  stage.dataset.phase=i;
  host.querySelector('.as-sketch').classList.toggle('is-current',i===0);
  host.querySelector('.as-plan').classList.toggle('is-current',i===1);
  photos.classList.toggle('is-current',i>=2);
  range.disabled=i<2;range.tabIndex=i>=2?0:-1;
  buttons.forEach((b,n)=>b.setAttribute('aria-pressed',String(n===i)));
  reveal(i===3?100:0);
 };
 const start=()=>{
  stop();if(!visible||engaged||manual||document.hidden||reduced.matches||!ready)return;
  const ms=[3500,4000,2800,7000][phase];
  run(ms);
  timer=setTimeout(()=>{select((phase+1)%4);start();},ms);
 };
 buttons.forEach((b,i)=>{
  b.addEventListener('click',()=>{stop();select(i);manual=true;});
  b.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();const next=(i+(e.key==='ArrowRight'?1:3))%4;buttons[next].focus();select(next);manual=true;stop();}});
 });
 range.addEventListener('input',()=>{stop();manual=true;reveal(Number(range.value),true);});
 photos.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse'||phase<2)return;
  stop();const rect=photos.getBoundingClientRect();
  reveal(Math.max(0,Math.min(100,(e.clientX-rect.left)/rect.width*100)),true);
 });
 photos.addEventListener('pointerleave',()=>{if(!manual)reveal(phase===3?100:0);});
 host.addEventListener('pointerenter',()=>{engaged=true;stop();});
 host.addEventListener('pointerleave',()=>{engaged=false;start();});
 host.addEventListener('focusin',()=>{engaged=true;stop();});
 host.addEventListener('focusout',e=>{if(!host.contains(e.relatedTarget)){engaged=false;start();}});
 new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible)start();else stop();},{threshold:.2}).observe(host);
 document.addEventListener('visibilitychange',start);reduced.addEventListener('change',start);
 Promise.all([...host.querySelectorAll('img')].map(img=>img.decode().catch(()=>{}))).then(()=>{ready=true;start();});
 select(0);
})();
