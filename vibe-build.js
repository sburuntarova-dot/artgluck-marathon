(() => {
  const visual=document.querySelectorAll('.systems .system-panel')[2]?.querySelector('.system-panel-visual');
  if(!visual)return;
  visual.classList.remove('placeholder');
  visual.classList.add('vibe-build');
  visual.setAttribute('role','group');
  visual.setAttribute('aria-label','Создание собственного приложения с помощью ИИ');
  visual.innerHTML=`<div class="vb-scene"><svg class="vb-art" viewBox="0 0 600 440" aria-label="Из команды собирается интерактивный калькулятор проекта">
    <defs><clipPath id="vb-chart-clip"><rect x="232" y="234" width="264" height="52" rx="0"/></clipPath></defs>
    <path class="vb-wire" d="M300 336V296"/>
    <path class="vb-signal" d="M300 336V296" pathLength="100"/>
    <g class="vb-application" transform="translate(-35 0)">
    <rect class="vb-shell" x="150" y="56" width="370" height="240" rx="0"/>
    <g class="vb-part" style="--delay:.55s">
      <path class="vb-divider" d="M150 97H520M205 97V296"/>
      <rect class="vb-soft" x="167" y="69" width="21" height="15" rx="0"/>
      <path class="vb-icon" d="m172 78 5-5 5 5m-10-3 5 5 5-5"/>
      <text class="vb-label" x="224" y="81">Калькулятор проекта</text>
      <circle class="vb-status" cx="495" cy="77" r="8"/>
      <path class="vb-check" d="m491 77 3 3 5-6"/>
      <rect class="vb-selected" x="162" y="111" width="31" height="31" rx="0"/>
      <path class="vb-icon" d="M172 120h11v12h-11zM172 124h11M176 124v8M180 124v8M172 128h11"/>
      <path class="vb-muted-icon" d="M171 166h13v13h-13zM174 170h7M174 174h4M172 212h4v8h-4zM180 207h4v13h-4z"/>
      <circle class="vb-muted-icon" cx="178" cy="275" r="6"/>
    </g>
    <g class="vb-part vb-control" data-control tabindex="0" role="button" aria-label="Изменить площадь и увидеть пересчёт" style="--delay:.85s">
      <rect class="vb-module" x="224" y="115" width="128" height="94" rx="0"/>
      <text class="vb-muted-label" x="237" y="135">Площадь</text>
      <text class="vb-value" x="237" y="165"><tspan class="vb-area">80</tspan><tspan class="vb-unit"> м²</tspan></text>
      <path class="vb-rail" d="M238 189H338"/><path class="vb-fill" d="M238 189H291"/>
      <circle class="vb-knob" cx="291" cy="189" r="4"/>
    </g>
    <g class="vb-part vb-result" style="--delay:1.2s">
      <rect class="vb-module" x="366" y="115" width="136" height="94" rx="0"/>
      <text class="vb-muted-label" x="380" y="135">Расчёт</text>
      <text class="vb-total" x="380" y="165">240 000</text>
      <path class="vb-muted-icon" d="M381 184h53M381 191h32"/>
      <path class="vb-icon" d="m478 187 4 4 7-9"/>
    </g>
    <g class="vb-part" style="--delay:1.5s">
      <rect class="vb-module" x="224" y="222" width="278" height="60" rx="0"/>
      <g class="vb-chart" clip-path="url(#vb-chart-clip)">
        <path class="vb-grid" d="M233 243H494M233 258H494M233 273H494"/>
        <path class="vb-chart-area" d="M234 271 263 267 292 269 322 257 350 259 380 249 410 252 438 242 468 245 494 234V280H234Z"/>
        <path class="vb-chart-line" d="m234 271 29-4 29 2 30-12 28 2 30-10 30 3 28-10 30 3 26-11"/>
      </g>
    </g>
    </g>
    <g class="vb-prompt" transform="translate(40 0)">
      <rect class="vb-prompt-shell" x="75" y="336" width="370" height="54" rx="0"/>
      <path class="vb-icon vb-spark" d="m103 350 3 9 9 3-9 3-3 9-3-9-9-3 9-3z"/>
      <text class="vb-command" x="126" y="368">Создай калькулятор проекта</text>
      <g class="vb-send" tabindex="0" role="button" aria-label="Обновить приложение">
        <rect x="400" y="346" width="34" height="34" rx="0"/>
        <path d="M417 371v-16m-6 6 6-6 6 6"/>
      </g>
    </g>
  </svg></div>`;
  const scene=visual.querySelector('.vb-scene');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let visible=false,timer=0,finish=0,area=80,engaged=false;
  const update=()=>{
    clearTimeout(finish);
    scene.classList.remove('is-updating');
    if(reduced.matches)return;
    void scene.offsetWidth;
    scene.classList.add('is-updating');
    finish=setTimeout(()=>scene.classList.remove('is-updating'),1800);
  };
  const stop=()=>{clearInterval(timer);timer=0;};
  const start=()=>{
    stop();
    if(visible&&!engaged&&!document.hidden&&!reduced.matches)
      timer=setInterval(()=>{setArea(area>=140?60:area+20);update();},4200);
  };
  const setArea=value=>{
    area=value;
    visual.querySelector('.vb-area').textContent=value;
    visual.querySelector('.vb-total').textContent=(value*3000).toLocaleString('ru-RU');
    const x=238+(value-30)/120*100;
    visual.querySelector('.vb-fill').setAttribute('d','M238 189H'+x);
    visual.querySelector('.vb-knob').setAttribute('cx',x);
    visual.querySelector('.vb-chart').style.transform='translateY('+(80-value)*.045+'px)';
  };
  const control=visual.querySelector('[data-control]');
  control.addEventListener('click',()=>{stop();setArea(area>=140?40:area+20);update();});
  control.addEventListener('keydown',e=>{
    if(['ArrowLeft','ArrowRight','Enter',' '].includes(e.key)){
      e.preventDefault();stop();
      setArea(e.key==='ArrowLeft'?Math.max(30,area-10):area>=140?40:area+10);update();
    }
  });
  const send=visual.querySelector('.vb-send');
  const sendUpdate=()=>{setArea(80);update();start();};
  send.addEventListener('click',sendUpdate);
  send.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();sendUpdate();}});
  visual.addEventListener('pointerenter',()=>{engaged=true;stop();});
  visual.addEventListener('pointerleave',()=>{if(!visual.contains(document.activeElement)){engaged=false;start();}});
  visual.addEventListener('focusin',()=>{engaged=true;stop();});
  visual.addEventListener('focusout',e=>{if(!visual.contains(e.relatedTarget)){engaged=false;start();}});
  new IntersectionObserver(entries=>{
    visible=entries[0].isIntersecting;
    if(visible)start();else stop();
  },{threshold:.2}).observe(visual);
  document.addEventListener('visibilitychange',start);
  reduced.addEventListener('change',()=>{scene.classList.remove('is-updating');start();});
  setArea(80);
})();
