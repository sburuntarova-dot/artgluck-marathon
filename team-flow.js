(() => {
 const visual=document.querySelectorAll('.systems .system-panel')[0]?.querySelector('.system-panel-visual');
 if(!visual)return;
 visual.classList.remove('d2','placeholder');visual.classList.add('team-flow');visual.removeAttribute('aria-hidden');
 visual.setAttribute('role','group');visual.setAttribute('aria-label','Команда ИИ-помощников работает над общим проектом');
 const agents=[
  {x:48,y:73,name:'Архитектор',task:'Проверяет планировку',icon:'M1 17V7L10 1 19 7V17H1ZM7 17V10H13V17',path:'M180 111H182Q194 111 194 123V171Q194 185 200 185'},
  {x:420,y:73,name:'Дизайнер',task:'Расставляет мебель',icon:'M3 9V4Q3 2 5 2H15Q17 2 17 4V9M1 8H5V12H15V8H19V16H1ZM4 16V19M16 16V19',path:'M420 111H418Q406 111 406 123V171Q406 185 400 185'},
  {x:48,y:289,name:'Визуализатор',task:'Настраивает свет',icon:'M1 6H5L8 2H13L16 6H19V18H1ZM10 8A4 4 0 1 0 10 16A4 4 0 1 0 10 8',path:'M180 327H182Q194 327 194 315V267Q194 253 200 253'},
  {x:420,y:289,name:'Комплектатор',task:'Подбирает материалы',icon:'M2 2H18V19H2ZM6 6H14M6 10H14M6 14H11',path:'M420 327H418Q406 327 406 315V267Q406 253 400 253'}
 ];
 visual.innerHTML=`<div class="tf-scene"><svg class="tf-art" viewBox="0 0 600 440">
  ${agents.map((a,i)=>'<path class="tf-wire" d="'+a.path+'"/><path class="tf-beam" data-beam="'+i+'" pathLength="100" d="'+a.path+'"/>').join('')}
  
  <rect class="tf-project" x="206" y="101" width="188" height="232" rx="0"/>
  <path class="tf-divider" d="M206 137H394M206 280H394"/>
  <text class="tf-title" x="222" y="124">Общий проект</text>
  <path class="tf-muted" d="M372 116h8M376 112v8"/>
  <g class="tf-plan-base"><path d="M225 154H375V264H225ZM230 159H370V259H230M275 159V206H230M275 226V259M275 206H311M332 206H370M332 206V259"/></g>
  <g class="tf-layer" data-layer="0"><path d="M225 154H375V264H225ZM230 159H370V259H230M275 159V206H230M275 226V259M275 206H311M332 206V259H370"/><path class="tf-detail" d="M275 226V206Q295 206 295 226ZM311 206V185Q332 185 332 206M235 154H263M283 154H308M344 154H367"/></g>
  <g class="tf-layer" data-layer="1"><path d="M291 168H343V185H291ZM287 165V189H347V165M296 168V183M320 168V183M239 166H263V179H239ZM239 188H248V200H239ZM344 225H363V250H344ZM344 233H363"/><ellipse cx="302" cy="238" rx="15" ry="10"/><path d="M288 226l-4-4M316 226l4-4M288 250l-4 4M316 250l4 4"/></g>
  <g class="tf-layer" data-layer="2"><circle class="tf-light-area" cx="319" cy="194" r="22"/><circle class="tf-light-area" cx="303" cy="239" r="17"/><circle class="tf-light" cx="319" cy="194" r="3"/><circle class="tf-light" cx="303" cy="239" r="3"/><path class="tf-detail" d="M319 187V183M319 201V205M312 194H308M326 194H330M303 232V228M303 246V250"/></g>
  <g class="tf-layer" data-layer="3"><rect class="tf-tag" x="315" y="171" width="18" height="12" rx="0"/><path d="m320 177 3 3 5-6"/><rect class="tf-tag" x="344" y="238" width="18" height="12" rx="0"/><path d="m349 244 3 3 5-6"/><path class="tf-detail" d="M237 248H250M237 252H250"/></g>
  <circle class="tf-status" cx="223" cy="299" r="2"/>
  <text class="tf-task-title" x="232" y="303">Проверяет планировку</text>
  <path class="tf-task-rail" d="M223 317H377"/><path class="tf-task-fill" d="M223 317H259"/>
  ${agents.map((a,i)=>'<g class="tf-agent" data-agent="'+i+'" transform="translate('+a.x+' '+a.y+')" role="button" tabindex="0" aria-label="'+a.name+': '+a.task+'" aria-pressed="false"><rect class="tf-agent-face" width="132" height="76" rx="0"/><path class="tf-agent-icon" transform="translate(12 13)" d="'+a.icon+'"/><text class="tf-agent-name" x="41" y="26">'+a.name+'</text><text class="tf-agent-task" x="12" y="50">'+a.task+'</text><path class="tf-agent-rail" d="M12 63H120"/><path class="tf-agent-progress" pathLength="100" d="M12 63H120"/></g>').join('')}
 </svg></div>`;
 const buttons=[...visual.querySelectorAll('.tf-agent')],layers=[...visual.querySelectorAll('.tf-layer')],beams=[...visual.querySelectorAll('.tf-beam')];
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let current=0,visible=false,engaged=false,timer=0,touchTimer=0;
 const activate=i=>{
  current=i;buttons.forEach((el,n)=>{el.classList.toggle('is-current',n===i);el.setAttribute('aria-pressed',String(n===i));});
  layers.forEach((el,n)=>{el.classList.toggle('is-present',n<=i);el.classList.toggle('is-hot',n===i);});
  beams.forEach((el,n)=>el.classList.toggle('is-current',n===i));
  visual.querySelector('.tf-task-title').textContent=agents[i].task;
  visual.querySelector('.tf-task-fill').setAttribute('d','M223 317H'+(223+154*(i+1)/4));
 };
 const stop=()=>{clearInterval(timer);timer=0;};
 const start=()=>{stop();if(visible&&!engaged&&!document.hidden&&!reduced.matches)timer=setInterval(()=>activate((current+1)%4),3900);};
 const release=()=>{clearTimeout(touchTimer);engaged=false;start();};
 const engage=i=>{clearTimeout(touchTimer);engaged=true;stop();activate(i);};
 buttons.forEach((button,i)=>{
  button.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')engage(i);});
  button.addEventListener('focus',()=>engage(i));
  button.addEventListener('click',e=>{engage(i);if(e.pointerType==='touch')touchTimer=setTimeout(release,6000);});
  button.addEventListener('keydown',e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();engage(i);}if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();buttons[(i+(e.key==='ArrowRight'?1:3))%4].focus();}});
 });
 visual.addEventListener('pointerleave',()=>{if(!buttons.some(el=>el.matches(':focus-visible')))release();});
 visual.addEventListener('focusout',e=>{if(!visual.contains(e.relatedTarget))release();});
 new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;visual.classList.toggle('is-visible',visible);if(visible)start();else stop();},{threshold:.2}).observe(visual);
 document.addEventListener('visibilitychange',start);reduced.addEventListener('change',start);activate(0);
})();
