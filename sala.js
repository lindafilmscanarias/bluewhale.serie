/* vela.js */
/* Palmatoria en dos exposiciones de Cycles, con llama y humo animados en el mismo plano. */
(() => {
 'use strict';
 window.setupCandle=room=>{
   if(room.querySelector('#g-candle'))return window.bwCandle;
   const node=document.createElement('div');
   node.id='g-candle';
   node.innerHTML=`
     <i aria-hidden="true" class="vc-glow"></i>
     <i aria-hidden="true" class="vc-pool"></i>
     <i aria-hidden="true" class="vc-shadow"></i>
     <i aria-hidden="true" class="vc-wax"></i>
     <i aria-hidden="true" class="vc-wax vc-light"></i>
     <i aria-hidden="true" class="vc-flare"></i>
     <canvas aria-hidden="true" class="vc-fire" width="440" height="760"></canvas>
     <button type="button"><i aria-hidden="true"></i><span></span></button>`;
   const button=node.querySelector('button'),label=button.querySelector('span');
   const stage=room.querySelector('.g-stage');
   stage.appendChild(node);
   const asset=window.assets?.['vela.webp']||'vela.webp';
   for(const wax of node.querySelectorAll('.vc-wax'))wax.style.backgroundImage='url("'+asset+'")';
   const canvas=node.querySelector('canvas'),ctx=canvas.getContext('2d');
   const reduced=matchMedia('(prefers-reduced-motion: reduce)');
   const key='bluewhale.vela.1';
   let lit=false,at=-5000,frame=0,last=0;
   try{lit=localStorage.getItem(key)==='1'}catch{}
   const glow=node.querySelector('.vc-flare');
   const flame=ctx.createLinearGradient(0,-95,0,9);
   for(const [p,c] of [[0,'#ffd34230'],[.18,'#ffb00deb'],[.58,'#ffef9f'],[.80,'#ffffe8'],[.89,'#8293ee'],[1,'#3837b100']])flame.addColorStop(p,c);
   const core=ctx.createLinearGradient(0,-61,0,0);
   core.addColorStop(0,'#fff89315');core.addColorStop(.4,'#ffffed');core.addColorStop(.77,'#fffef7');core.addColorStop(1,'#d7c6bb00');
   function burn(t,age){
     const u=reduced.matches?0:t/1000;
     const strike=Math.min(1,age/.21);
     const ignition=strike+(1-strike)*strike*1.72;
     const pulse=.98+.052*Math.sin(13*u)+.033*Math.sin(23*u)+.038*Math.sin(8*u+.3);
     const tip=6*Math.sin(5.2*u)+3*Math.sin(8.7*u+.5)+3*Math.sin(2.1*u+.8)-3;
     const bend=3*Math.sin(3.2*u+.6)+1.2*Math.sin(7.7*u);
     glow.style.transform='translate('+bend*.18+'%,'+(-3*pulse+3)+'%) scale('+(pulse*.52+.48)+')';
     ctx.save();ctx.translate(221,512);ctx.scale(ignition*(2-pulse),pulse*ignition);
     ctx.beginPath();ctx.moveTo(-2,8);
     ctx.bezierCurveTo(-31,-3,-9+bend,-57,tip,-99);
     ctx.bezierCurveTo(tip+2,-70,38+bend,-9,4,8);
     ctx.fillStyle=flame;ctx.fill();
     ctx.beginPath();ctx.moveTo(-2,-3);
     ctx.bezierCurveTo(-19,-11,-4+bend,-42,tip*.6,-66);
     ctx.bezierCurveTo(tip*.26,-44,23+bend,-5,-2,-3);
     ctx.fillStyle=core;ctx.fill();
     ctx.restore();
   }
   function smoke(age){
     ctx.save();ctx.translate(221,508);
     ctx.globalAlpha=Math.max(0,1-age*1.75);
     ctx.beginPath();ctx.arc(0,0,3,0,Math.PI*2);ctx.fillStyle='#ff4315';ctx.fill();
     ctx.globalAlpha=1;
     const end=age*132;
     // Hilo fino junto a la mecha. Al ascender pierde densidad y se deshace.
     for(let j=0;j<3;j++){
       let ox=0,oy=0;
       for(let i=0;i<80;i++){
          const d=i*4;
          if(d>end)break;
          const dissipate=Math.min(1,(end-d)/21)*Math.max(0,1-(end-d)/240);
          const x=.1*d+Math.sin(d*.051-age*3.2)*d*.083+Math.sin(d*.024+.5*j-1.6*age)*d*.122;
          const y=-d+Math.sin(d*.046)*1.3;
          ctx.lineWidth=1.5+d*.025;
          ctx.strokeStyle='rgba(195,203,222,'+(.22*dissipate*(1-d/324))+')';
          ctx.beginPath();ctx.moveTo(ox,oy);ctx.lineTo(x,y);ctx.stroke();ox=x;oy=y;
       }
     }
     for(let i=0;i<32;i++){
       const d=end-i*12;
       if(d<0||d>380)continue;
       const r=6+d*.147;
       const x=Math.sin(1.31*age+d*.043)*(.09*d)+.18*d+2;
       const y=-d+Math.sin(d*.05)*2;
       const oval=ctx.createRadialGradient(x,y,0,x,y,r);
       const power=.31*(1-d/380)*Math.sin(Math.PI*(i+1)/33)*(1-age/3.5);
       oval.addColorStop(0,'rgba(239,234,225,'+power+')');
       oval.addColorStop(1,'rgba(219,232,248,0)');
       ctx.fillStyle=oval;ctx.fillRect(x-r,y-r,2*r,2*r);
     }
     ctx.restore();
   }
   const visible=()=>room.open&&room.dataset.view==='desk'&&!document.hidden;
   function draw(now){
     frame=0;
     if(!visible())return;
     const age=reduced.matches?5:Math.max(0,(now-at)/1000);
     if(now-last>31||!last||reduced.matches){
       last=now;ctx.clearRect(0,0,canvas.width,canvas.height);
       if(lit)burn(now,age);
       else if(age<3.45)smoke(age);
     }
     if(!reduced.matches&&(lit||age<3.5))frame=requestAnimationFrame(draw);
   }
   function size(){
     const w=room.clientWidth,h=room.clientHeight;
     if(!w||!h)return;
     const width=Number(node.closest('.g-stage')?.style.getPropertyValue('--desk-width'))||w;
     const px=room.classList.contains('live3d')?3390/width:1;
     node.style.setProperty('--vc-tap',px*44+'px');node.style.setProperty('--vc-font',px*(w<670?11.8:13)+'px');
   }
   function sync(){
     const text=lit?'Apagar la vela':'Encender la vela';
     if(label.textContent!==text){
        button.setAttribute('aria-label',text);button.setAttribute('aria-pressed',String(lit));label.textContent=text;
     }
     node.classList.toggle('vc-lit',lit);
     button.disabled=!room.open||room.dataset.view!=='desk';
     size();
     if(!visible()){
       cancelAnimationFrame(frame);frame=0;
     }else if(!frame||reduced.matches){
       cancelAnimationFrame(frame);last=0;draw(performance.now());
     }
   }
   function toggle(){
     lit=!lit;at=performance.now();
     try{localStorage.setItem(key,lit?'1':'0')}catch{}
     window.foley?.hit(lit?'ignite':'blow',-.29);
     sync();
     window.dispatchEvent(new CustomEvent('bwcandlechange',{detail:{lit}}));
     return lit;
   }
   button.addEventListener('click',toggle);
   new ResizeObserver(size).observe(room);
   let lastView;
   new MutationObserver(()=>{
     const view=room.open+':'+room.dataset.view+':'+room.classList.contains('live3d');
     if(view!==lastView){lastView=view;sync()}
   }).observe(room,{attributes:true,attributeFilter:['class','data-view','open']});
   document.addEventListener('visibilitychange',sync);reduced.addEventListener('change',sync);
   window.bwCandle={toggle,isLit:()=>lit,sync};
   sync();
   return window.bwCandle;
 };
})();

;

/* casete.js */
/* FIJO / 03. Grabador de sobremesa y banda sonora sintética de dos caras.
   El reloj y los subtítulos siguen funcionando aunque el usuario haya silenciado la sala. */
(() => {
 'use strict';
 const rate=24000, tau=Math.PI*2;
 const cuts=[
   {seconds:7.2, cues:[
     [0,'La línea da tono.'],
     [.44,'Suena el teléfono.'],
     [2.28,'Nadie descuelga.'],
     [3.58,'Vuelve a sonar.'],
     [5.36,'Se corta la llamada.'],
     [6.43,'Un clic en la otra cara.']
   ]},
   {seconds:8.4, cues:[
     [0,'Alguien descuelga.'],
     [1.32,'Una respiración al otro lado.'],
     [2.8,'Marcan un cero.'],
     [3.44,'Otro cero. El número es 00.'],
     [4.67,'Un golpe en la madera.'],
     [5.29,'Dos golpes.'],
     [5.91,'Tres golpes.'],
     [6.92,'Se abre una trampilla.']
   ]}
 ];
 function synth(side) {
   const n=Math.floor(cuts[side].seconds*rate), data=new Float32Array(n);
   let seed=97651+side;
   const rand=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed/2147483648};
   const ramp=(t,len,a,r)=>Math.min(1,t/a,(len-t)/r);
   // Portadora de la línea, ruido de óxido y motor. Irregularidad de velocidad de la arrastradora.
   for(let i=0,lo=0,s=0;i<n;i++){
     const t=i/rate,x=rand();
     lo+=.18*(x-lo);
     s+=(1+.002*Math.sin(t*7)+.0013*Math.sin(t*97))/rate;
     data[i]=ramp(t,n/rate,.016,.06)*(.011*(x-lo)+.037*lo+.007*Math.sin(tau*99.8*s)+.0065*Math.sin(tau*149.3*s));
   }
   function tone(start,len,hz,vol,rise=.01,release=.06,fall=0,vibrato=0,mod=0) {
     const a=Math.round(start*rate),b=Math.min(n,a+Math.round(len*rate));
     let phase=rand()*tau;
     for(let i=a;i<b;i++){
       const t=(i-a)/rate;
       phase+=tau/rate*(hz+vibrato*Math.sin(16*t)+hz*.00096*Math.sin(48*t));
       data[i]+=vol*Math.sin(phase)*ramp(t,len,rise,release)*Math.exp(-t*fall)*(mod?.65+.35*Math.cos(tau*t*mod):1);
     }
   }
   function friction(start,len,level,bright=.35,fall=0,rise=.008) {
     const a=Math.round(start*rate),b=Math.min(n,a+Math.round(len*rate));
     let low=0,fast=0;
     for(let i=a;i<b;i++){
       const t=(i-a)/rate;
       fast+=bright*(rand()-fast);low+=bright*.14*(fast-low);
       data[i]+=(fast-low)*ramp(t,len,rise,Math.min(.2,len*.5))*level*Math.exp(-t*fall);
     }
   }
   function click(t,v=1){
     tone(t,.093,521,.19*v,.001,.04,45);
     tone(t+.004,.14,176,.2*v,.002,.075,22);
     friction(t,.064,.62*v,.68,49,.001);
     friction(t+.051,.034,.28*v,.64,92,.001);
   }
   click(.014,.56);
   for(let i=0;i<36;i++)friction(.09+(cuts[side].seconds-.27)*(rand()+1)*.5,.018,.036,.89,120,.001);
   if(!side) {
     for(const t of [.44,3.58]){
       // Timbres de centralita ecualizados por el auricular, con resonancia mecánica detrás.
       tone(t,1.55,425,.151,.02,.081,0,.7,24);
       tone(t,1.55,450,.049,.03,.096,.06,.33);
       tone(t,1.55,850,.019,.02,.106,0,.7,24);
       for(let j=0;j<13;j++){
         const base=j%2?1247:981,v=.040+.011*rand();
         tone(t+.115*j,.41,base,v,.001,.18,12);
         tone(t+.115*j,.25,base*1.41,.4*v,.001,.12,21);
         friction(t+.115*j,.054,.044,.6,68,.002);
       }
     }
     click(5.35,.86);
     for(const t of [5.5,5.91,6.32])tone(t,.202,425,.097,.012,.02);
     friction(6.52,.46,.12,.17,1,.04);
     click(6.87,1.1);click(7,.42);
   } else {
     click(.175,.74);
     tone(.23,1.14,425,.078,.032,.21,0,.96,2);
     tone(.29,6.9,113.1,.053,1.5,1.3,0,1.41);
     tone(.28,6.9,116.3,.047,1.5,1.2,0,.54);
     tone(.44,5.61,481,.008,1.19,1.74,0,8.7);
     friction(1.13,1.34,.23,.102,0,.42);
     friction(1.59,1.12,.074,.29,.26,.27);
     for(const t of [2.8,3.44]){
       click(t-.01,.31);
       for(const f of [941,1336])tone(t,.31,f,.097,.006,.02,0,.59);
     }
     friction(3.92,.62,.27,.12,1.85,.29);
     for(const t of [4.67,5.29,5.91]){
       friction(t,.15,.64,.31,27,.001);
       for(const [f,v] of [[136,.29],[223,.125],[391,.117],[507,.064],[930,.024]]) {
         for(const [delay,gain] of [[0,1],[.053,.21],[.103,.09],[.217,.047]]){
           tone(t+delay,.48,f,v*gain,.002,.28,10+f/48,.74);
         }
       }
     }
     friction(6.92,.62,.31,.14,.12,.1);
     for(let i=0;i<18;i++)tone(6.97+i*.029,.071,376+i*12,.09,.003,.02,38,7);
     click(7.5);click(7.57,.79);click(8.13,.91);
   }
   // Retorno breve de la habitación. Medidor derivado de la señal, también cuando se silencia.
   const levels=[];
   for(let j=0;j<n;j+=600){
     let sum=0;
     for(let i=j;i<j+600&&i<n;i++){
       const x=data[i]+(i>1551?data[i-1551]*.162+data[i-1241]*.074:0);
       data[i]=Math.tanh(x*1.16);
       sum+=data[i]**2;
     }
     levels.push(Math.min(1,Math.sqrt(sum/600)*8.6));
   }
   return {data,levels};
 }
 // Se generan solo al abrir el objeto. Saturar el hilo de la interfaz al pulsar una tecla
 // congelaría el giro y la reacción de los mandos en teléfonos de poca potencia.
 const cache=[],loading=[];
 function warmUp(side) {
   if(loading[side])return loading[side];
   loading[side]=new Promise(resolve=>{
     let worker,url,timer,settled=false;
     function finish(value){
       if(settled)return;
       settled=true;
       clearTimeout(timer);
       worker?.terminate();
       if(url)URL.revokeObjectURL(url);
       cache[side]=value||synth(side);
       resolve();
     }
     try{
       const body='const rate='+rate+',tau='+tau+',cuts='+JSON.stringify(cuts)+';\n'+synth.toString()+
         '\nconst result=synth('+side+');postMessage(result,[result.data.buffer])';
       url=URL.createObjectURL(new Blob([body],{type:'text/javascript'}));
       worker=new Worker(url);
       worker.onmessage=event=>finish(event.data);
       worker.onerror=e=>{e.preventDefault();finish()};
       timer=setTimeout(()=>finish(),4500);
     }catch{timer=setTimeout(()=>finish(),10)}
   });
   return loading[side];
 }
 const icon=path=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+path+'</svg>';
 const glyph={
  play:icon('<path d="M5 3V21L21 12Z"/>'),
  pause:icon('<path d="M5 4H10V20H5ZM14 4H19V20H14Z"/>'),
  back:icon('<path fill="none" stroke="currentColor" stroke-width="2" d="M10 5 3 12l7 7M3 12H21"/>'),
  tape:icon('<path fill="none" stroke="currentColor" stroke-width="1.7" d="M2 5h20v14H2zm4 14 1-3h10l1 3M7 9h10a2 2 0 0 1 0 4H7a2 2 0 0 1 0-4Zm0 0a2 2 0 1 1 0 4m10-4a2 2 0 1 0 0 4"/>'),
  rew:icon('<path d="M12 5V19L1 12ZM23 5V19L12 12Z"/>'),
  flip:icon('<path fill="none" stroke="currentColor" stroke-width="2" d="m6 11-4 4 4 4M2 15h15a4 4 0 0 0 0-8H6"/>')
 };
 function stamp(t){return '00:'+String(Math.floor(t)).padStart(2,'0')+'.'+Math.floor(t*10+.0001)%10}
 window.bwCassette=(container,{unlocked=false,onSolved,onPlayTape,onBack}={})=>{
   warmUp(0).then(()=>warmUp(1));
   const wrap=document.createElement('div');
   wrap.className='mc-shell';
   wrap.innerHTML=`
    <div class="mc-fit">
      <section class="mc-deck" aria-label="Grabadora de casetes">
        <div class="mc-fascia">
          <span>BW <b>CR–03</b></span>
          <div class="mc-meter" aria-hidden="true"><i></i></div>
          <output aria-hidden="true">00:00.0</output>
        </div>
        <div class="mc-door">
          <button type="button" class="mc-tape" data-mc="flip" aria-label="Girar a la cara B">
            <img class="mc-model" alt="Casete rotulado a mano, Fijo 03" draggable="false">
            <b>A</b><i class="mc-left"></i><i class="mc-right"></i>
          </button>
        </div>
        <progress class="mc-progress" aria-label="Posición de la cinta" value="0" max="7.2"></progress>
        <div class="mc-bank">
           <button type="button" data-mc="rew">${glyph.rew}<span>Rebobinar</span></button>
           <button type="button" data-mc="play">${glyph.play}<span>Reproducir</span></button>
           <button type="button" data-mc="flip">${glyph.flip}<span>Girar a B</span></button>
        </div>
      </section>
      <div class="mc-notes">
        <div class="mc-rubric"><i></i> <span>Cara A</span> <b>•</b> <span>En pausa</span></div>
        <p class="mc-caption" aria-live="polite" aria-atomic="true"></p>
        <div class="mc-bottom">
          <button type="button" data-mc="back">${glyph.back} Volver</button>
          <button type="button" data-mc="next" hidden>${glyph.tape} Ver la cinta 00</button>
        </div>
      </div>
    </div>`;
   container.append(wrap);
   const get=s=>wrap.querySelector(s);
   const foley=window.foley,model=get('.mc-model'),tape=get('.mc-tape'),left=get('.mc-left'),right=get('.mc-right');
   const rewind=get('[data-mc=rew]'),play=get('[data-mc=play]'),progress=get('.mc-progress'),time=get('output'),meter=get('.mc-meter i');
   const sideLabel=get('.mc-rubric span'),status=get('.mc-rubric span:last-child'),caption=get('.mc-caption');
   const flip=get('.mc-bank [data-mc=flip]'),next=get('[data-mc=next]');
   const src=window.assets?.['casete.webp']||'casete.webp';
   model.src=src;left.style.backgroundImage=right.style.backgroundImage='url("'+src+'")';
   const reduced=matchMedia('(prefers-reduced-motion: reduce)');
   let side=0, t=0, start=0, playing=false, queued=false, solved=!!unlocked, destroyed=false, lastState='';
   let rewindAt=0,from=0,frame=0,lastPaint=-1,output=null,source=null,flipAnim,fallbackCtx;
   const setText=(node,s)=>{if(node.textContent!==s)node.textContent=s};
   function bus(){
     if(foley?.bus)return foley.bus();
     const Context=window.AudioContext||window.webkitAudioContext;
     if(!Context)return null;
     if(!fallbackCtx)fallbackCtx=new Context();
     return {ctx:fallbackCtx,out:fallbackCtx.destination};
   }
   function paint(){
     const cut=cuts[side],pct=t/cut.seconds;
     const done=pct>=1,letter=side?'B':'A',other=side?'A':'B';
     if(!reduced.matches){
       left.style.transform='rotate('+(-920*pct-238*pct*pct)+'deg)';
       right.style.transform='rotate('+(28-1430*pct+250*pct*pct)+'deg)';
     }
     const level=playing?(cache[side]?.levels[Math.floor(t*40)]||0):0;
     meter.style.transform='scaleX('+(reduced.matches&&playing ? .42 : Math.ceil(level*12)/12)+')';
     progress.value=t;setText(time,stamp(t));
     const active=[side,rewindAt>0,queued,playing,done,t>0,solved].join('.');
     if(active!==lastState){
       lastState=active;
       setText(status,queued?'Cargando':rewindAt?'Rebobinando':done?'Fin de cara':playing?'Reproduciendo':t>0?'Pausa':'Inicio');
       setText(sideLabel,'Cara '+letter);
       setText(tape.querySelector('b'),letter);
       tape.setAttribute('aria-label','Girar a la cara '+other);
       setText(flip.querySelector('span'),'Girar a '+other);
       wrap.classList.toggle('mc-running',playing);
       wrap.classList.toggle('mc-prompt',done&&!side);
       rewind.classList.toggle('mc-pressed',!!rewindAt);
       play.classList.toggle('mc-pressed',playing||queued);
       const label=playing||queued?'Pausar':done?'Repetir':'Reproducir';
       if(play.textContent!==label)play.innerHTML=(playing||queued?glyph.pause:glyph.play)+'<span>'+label+'</span>';
       next.hidden=!solved;
     }
     let msg;
     if(queued)msg='La cinta se pone en marcha.';
     else if(rewindAt)msg='La cinta vuelve al principio.';
     else if(done)msg=side?'La cinta sin etiqueta es la 00.':'Nadie contesta. Dale la vuelta al casete.';
     else if(t>0||playing){
       for(const [at,text] of cut.cues)if(t>=at)msg=text;
     } else msg=side?'La otra cara tiene una grabación.':'Hay una llamada grabada en este casete.';
     setText(caption,msg);
   }
   function stopAudio(){
     if(!source)return;
     const s=source,vol=output,now=s.context.currentTime;
     vol.gain.cancelScheduledValues(now);
     vol.gain.setTargetAtTime(0,now,.004);
     try{s.stop(now+.023)}catch{}
     source=output=null;
   }
   function startAudio(){
     stopAudio();
     if(!playing||!foley?.enabled)return;
     try{
       const channel=bus();
       if(!channel)return;
       const {ctx,out}=channel;
       if(ctx.state!=='running')ctx.resume().catch(()=>{});
       const data=cache[side].data;
       const buffer=ctx.createBuffer(1,data.length,rate);
       buffer.getChannelData(0).set(data);
       const s=ctx.createBufferSource(),vol=ctx.createGain();
       s.buffer=buffer;s.connect(vol);vol.connect(out);
       vol.gain.setValueAtTime(0,ctx.currentTime);
       vol.gain.linearRampToValueAtTime(.9,ctx.currentTime+.012);
       s.onended=()=>{s.disconnect();vol.disconnect()};
       s.start(0,t);
       source=s;output=vol;
     }catch{stopAudio()}
   }
   function halt(){
     playing=queued=false;rewindAt=0;
     cancelAnimationFrame(frame);frame=0;
     stopAudio();
   }
   function advance(now){
     if(destroyed)return;
     if(rewindAt){
        const u=Math.min(1,Math.max(0,(now-rewindAt)/570));
        t=from*(1-u)**2;
        if(u>=1){t=0;rewindAt=0;foley?.hit('cap')}
     }else if(playing){
       t=Math.min(cuts[side].seconds,Math.max(0,(now-start)/1000));
       if(t>=cuts[side].seconds){
         halt();
         if(side&&!solved){solved=true;foley?.hit('signal');onSolved?.()}
         else foley?.hit('cap');
       }
     }
     if(destroyed)return;
     if(now-lastPaint>=32||!playing&&!rewindAt){paint();lastPaint=now}
     if(playing||rewindAt)frame=requestAnimationFrame(advance);
   }
   function toggle(){
     if(playing||queued){halt();foley?.hit('pause');paint();return}
     halt();
     if(t>=cuts[side].seconds)t=0;
     const target=side;
     queued=true;
     foley?.hit('play');
     function begin(){
       if(destroyed||!queued||side!==target)return;
       queued=false;playing=true;
       startAudio();
       start=performance.now()-t*1000;
       paint();frame=requestAnimationFrame(advance);
     }
     if(cache[side])begin();
     else {
       try{if(foley?.enabled)bus()?.ctx?.resume().catch(()=>{})}catch{}
       paint();
       warmUp(side).then(begin);
     }
   }
   function turn(){
     halt();
     side=1-side;t=0;
     progress.max=cuts[side].seconds;
     foley?.hit('eject',.2,.73);
     flipAnim?.cancel();
     if(!reduced.matches&&tape.animate){
       flipAnim=tape.animate([
        {transform:'perspective(700px) translateZ(0) rotateY(0)'},{transform:'perspective(700px) translateZ(85px) rotateY(78deg)',filter:'brightness(.35)',offset:.42},
        {transform:'perspective(700px) translateZ(85px) rotateY(-78deg)',filter:'brightness(.35)',offset:.43},
        {transform:'perspective(700px) translateZ(0) rotateY(0)'}],{duration:570,easing:'cubic-bezier(.36,.1,.2,1)'});
     }
     paint();
   }
   wrap.addEventListener('click',ev=>{
     const which=ev.target.closest('[data-mc]')?.dataset.mc;
     if(which==='back'){halt();onBack?.()}
     if(which==='flip')turn();
     if(which==='play')toggle();
     if(which==='next'&&solved){halt();onPlayTape?.()}
     if(which==='rew'){
       halt();foley?.hit('rew');
       if(!reduced.matches&&t>.09){
         rewindAt=performance.now();from=t;frame=requestAnimationFrame(advance);
       }else t=0;
       paint();
     }
   });
   const visibility=()=>{if(document.hidden){halt();paint()}};
   window.addEventListener('foleychange',startAudio);
   document.addEventListener('visibilitychange',visibility);
   paint();
   return ()=>{
     destroyed=true;
     window.removeEventListener('foleychange',startAudio);
     document.removeEventListener('visibilitychange',visibility);
     halt();flipAnim?.cancel();wrap.remove();
     fallbackCtx?.close().catch(()=>{});
   };
 };
})();

;

/* mesa.js */
/* Copias del sobre. La lupa lee el mismo archivo que la copia de papel. */
(() => {
 'use strict';
 const prints=[
   {src:'media/iglesia.webp',caption:'El campanario',alt:'Una iglesia aislada en el campo.',look:'Alguien mira desde el balcón de la torre.',hint:'Mira arriba, junto a la aguja.',at:[.486,.213],radius:.092,
    back:'Dani juró que el campanario estaba vacío. Volví a mirar la foto.',word:'EL FIJO'},
   {src:'mesa-luz.webp',caption:'La silla vacía',alt:'Una vela encendida entre dos sillas vacías.',look:'La vela sigue encendida.',hint:'Busca la llama sobre la mesa de cristal.',at:[.459,.428],radius:.09,
    back:'Calenté el papel junto a la vela. Las letras aparecieron solas.',word:'SONÓ'},
   {src:'fijo.webp',caption:'La centralita',alt:'Un teléfono de disco con un pequeño piloto.',look:'El piloto se encendió a las dos de la mañana.',hint:'Busca una luz roja en el teléfono.',at:[.616,.607],radius:.09,
    back:'Me despertó el teléfono. Nadie en casa tenía ese número.',word:'SIN CABLE'}
 ];
 const icon=d=>'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>';
 const right=icon('M4 12h16m-7-7 7 7-7 7');
 const turn=icon('M5 5h14v4M5 16v3h14v-3M20 5l-3 3m3-3-3-3M5 19l3 3m-3-3 3-3M2 12h20');
 const count=arr=>arr.filter(Boolean).length;
 const picture=file=>window.assets?.[file]||file;
 window.photoTable=(root,{game,save,returnToDesk,play,update})=>{
   const s=game(), lit=()=>!!window.bwCandle?.isLit();
   let index=s.print<3?s.print:0,back=false,pressed=false,active=0,raf=0,box=null;
   root.innerHTML=`
    <div class="pr-desk">
     <div class="pr-stage">
      <div class="pr-card">
       <div class="pr-face">
        <button class="pr-crop" type="button" aria-label="Buscar una pista. Mueve la lupa con el dedo o las flechas y pulsa para señalar.">
         <img class="pr-image" alt="" draggable="false">
         <span class="pr-mark" hidden></span><i class="pr-ring"><i></i></i>
        </button>
        <span class="pr-legend"></span><small class="pr-date"></small>
       </div>
       <button class="pr-back" type="button" tabindex="-1">
        <span>ARCHIVO &nbsp; / &nbsp; BW</span>
        <em></em><strong></strong><i>POSITIVO &nbsp; • &nbsp; 35 MM</i>
       </button>
      </div>
     </div>
     <section class="pr-file">
      <div class="pr-refs"></div>
      <h3></h3>
      <p class="pr-desc" role="status"></p>
      <div class="pr-picks" role="group" aria-label="Fotografías del sobre">${prints.map((p,i)=>`<button data-print="${i}" aria-label="${p.caption}"><img src="${picture(p.src)}" alt="" draggable="false"><span>0${i+1}</span></button>`).join('')}</div>
      <div class="pr-actions"><button data-pr="flip">${turn} Girar foto</button><button data-pr="hint">Una pista</button></div>
      <div class="pr-sum" hidden></div>
      <button class="pr-next" hidden></button>
     </section>
    </div>`;
   const q=sel=>root.querySelector(sel);
   const img=q('.pr-image'), field=q('.pr-crop'), sheet=q('.pr-card'), lens=q('.pr-ring'), mark=q('.pr-mark'), status=q('.pr-desc'), next=q('.pr-next'), reverse=q('.pr-back'), glow=q('.pr-sum'), hint=q('[data-pr=hint]');
   const audio=(key)=>window.foley?.hit(key,-.1,.88);
   let pos=[.5,.57],hinted=false;
   const clamp=x=>Math.max(0,Math.min(x,1));
   function place(){
     raf=0;if(!box||!box.width)return;
     const [x,y]=pos,mag=2.55;
     lens.style.transform='translate3d('+x*box.width+'px,'+y*box.height+'px,0) translate(-50%,-50%)';
     lens.firstElementChild.style.transform='translate3d('+(-x*box.width*mag)+'px,'+(-y*box.height*mag)+'px,0)';
   }
   function position(x,y){
     pos=[clamp(x),clamp(y)];if(!raf)raf=requestAnimationFrame(place);
   }
   function measure(){
     const rect=field.getBoundingClientRect();
     box={x:rect.left,y:rect.top,width:field.clientWidth,height:field.clientHeight};
     lens.firstElementChild.style.width=box.width*2.55+'px';
     lens.firstElementChild.style.height=box.height*2.55+'px';place();
   }
   function show(){
     const p=prints[index],seen=s.photos[index],all=count(s.photos)===3;
     if(all && lit() && !s.revealed){s.revealed=true;save();audio('signal')}
     sheet.classList.toggle('reversed',back);
     sheet.classList.toggle('warm',lit());
     reverse.tabIndex=back?0:-1;field.tabIndex=back?-1:0;
     field.setAttribute('aria-hidden',String(back));reverse.setAttribute('aria-hidden',String(!back));
     mark.hidden=!seen&&!hinted;
     mark.classList.toggle('sample',!seen);lens.hidden=!!seen;
     mark.style.left=(p.at[0]*100)+'%';mark.style.top=(p.at[1]*100)+'%';
     q('.pr-back strong').textContent=seen&&(s.revealed||lit())?p.word:'';
     q('.pr-back em').textContent=p.back;
     q('.pr-refs').textContent='SOBRE 05   /   '+count(s.photos)+' DE 3 INDICIOS';
     q('h3').textContent=p.caption;
     status.textContent=all?s.revealed?'En el sobre, detrás de la última foto, hay una cinta.':'La tinta del reverso reacciona al calor. Prueba con la vela del escritorio.':
      back?'En el dorso se nota el relieve de unas letras.':seen?p.look:hinted?p.hint:'Mueve la lupa por la foto y toca el detalle que parece fuera de lugar.';
     q('[data-pr=flip]').innerHTML=turn+(back?' Ver foto':' Girar foto');hint.hidden=seen||back;
     for(const [i,el] of [...q('.pr-picks').children].entries()){
       el.setAttribute('aria-pressed',String(i===index));
       el.querySelector('span').textContent=s.photos[i]?'✓':'0'+(i+1);
     }
     glow.hidden=!s.revealed;
     glow.textContent=s.revealed?'«El fijo sonó sin cable»':'';
     next.hidden=!seen&&!all;
     next.innerHTML=all?s.revealed?'Ver VHS 05 · La llamada '+right:'Volver a la vela '+right:'Siguiente foto '+right;
     update();
   }
   function change(i){
     index=i;back=hinted=false;pos=[.5,.57];s.print=i;save();
     const p=prints[i];img.src=picture(p.src);img.alt=p.alt;
     lens.firstElementChild.style.backgroundImage='url("'+img.src+'")';
     q('.pr-date').textContent='BW  /  0'+(i+1);
     q('.pr-legend').textContent=p.caption;
     show();measure();
   }
   function flip(){
     back=!back;audio('paper');show();
     if(!back)requestAnimationFrame(measure);
   }
   function inspect(){
     if(s.photos[index])return flip();
     const [x,y]=pos,p=prints[index];
     if(Math.hypot((x-p.at[0])*1.15,y-p.at[1])<=p.radius*1.35){
       s.photos[index]=true;save();audio('signal');show();
     }else{
       audio('click');status.textContent=p.hint;
     }
   }
   function slide(e){
     if(!box||!box.width)return;
     position((e.clientX-box.x)/box.width,(e.clientY-box.y)/box.height);
   }
   const resize=new ResizeObserver(measure);resize.observe(field);
   field.onpointerdown=e=>{
     if(e.button!==0||!e.isPrimary||back)return;
     measure();field.setPointerCapture(e.pointerId);active=e.pointerId;pressed=true;
     field.classList.add('holding');slide(e);
   };
   field.onpointerenter=()=>{if(!back&&!pressed)measure()};
   field.onpointermove=e=>{
     if(!pressed&&e.pointerType!=='mouse'||!e.isPrimary||back)return;
     if(!pressed&&!box)measure();slide(e);
   };
   field.onpointercancel=()=>{pressed=false;field.classList.remove('holding')};
   field.onpointerup=e=>{
     if(pressed&&active===e.pointerId){
       pressed=false;field.classList.remove('holding');slide(e);inspect();
     }
   };
   field.onclick=e=>{if(!e.detail)inspect()};
   field.onkeydown=e=>{
     let [x,y]=pos;
     if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))return;
     e.preventDefault();
     position(x+.05*((e.key==='ArrowRight')-(e.key==='ArrowLeft')),y+.05*((e.key==='ArrowDown')-(e.key==='ArrowUp')));
   };
   reverse.onclick=flip;
   q('[data-pr=flip]').onclick=flip;
   hint.onclick=()=>{
     if(hinted)return inspect();
     hinted=true;audio('paper');position(...prints[index].at);show();
     status.textContent=prints[index].hint+' Pulsa en la marca para guardarlo.';
     hint.textContent='Guardar indicio';
   };
   function pick(n){audio('paper');hint.textContent='Una pista';change(n)}
   for(const b of q('.pr-picks').children)b.onclick=()=>pick(+b.dataset.print);
   next.onclick=()=>{
     if(s.revealed)return play();
     if(count(s.photos)===3)return returnToDesk();
     pick(s.photos.findIndex(x=>!x));
   };
   change(index);
   return ()=>{resize.disconnect();cancelAnimationFrame(raf);root.replaceChildren()};
 };
})();

;

/* sala.js */
/* BLUEWHALE PROJECT • Juego privado, independiente de los episodios. */
(() => {
 'use strict';
 const room=document.getElementById('room');
 const $=s=>room.querySelector(s), $$=s=>[...room.querySelectorAll(s)];
 const icons={
  photos:'M3 4h18v16H3zM4 16l5-5 5 5 3-3 4 4M15 8a1 1 0 1 0 2 0 1 1 0 1 0-2 0',
  desk:'M2 14h20v3H2zM4 17v4m16-4v4M7 11V4h10v7zM12 11v3',
  film:'M2 5h20v14H2zM7 9h10a2.1 2.1 0 1 1 0 4H7a2.1 2.1 0 1 1 0-4zm0 0a2.1 2.1 0 1 1 0 4m10-4a2.1 2.1 0 1 0 0 4M6 19l1-3h10l1 3',
  book:'M6 3h13v18H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm-2 16q0-2 2-2h13M10 7h5m-5 4h3',
  draw:'M5 13 16 2l6 6-11 11H5zM14 5l5 5M5 16l-3 5 6-2m4 2h10',
  lock:'M6 10h12q2 0 2 2v7q0 2-2 2H6q-2 0-2-2v-7q0-2 2-2zm1 0V7a5 5 0 1 1 10 0v3m-5 4v3',
  check:'m4 12 5 5 11-11',close:'m5 5 14 14m0-14L5 19',back:'M21 12H3m8-8-8 8 8 8', next:'M3 12h18m-8-8 8 8-8 8',
  sound:'M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8m3-11q6 7 0 14', mute:'M3 9h4l5-4v14l-5-4H3zM16 10l5 5m0-5-5 5',
  help:'M9 9a3 3 0 1 1 4.5 2.6Q12 12 12 14m0 3v.1M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0',
  play:'M6 4v16l13-8z',pause:'M8 5v14m8-14v14',minus:'M5 12h14',plus:'M5 12h14M12 5v14',
  lamp:'M4 15 8 3h8l4 12zM12 15v6m-5 0h10m0-6v3',
  up:'m5 15 7-7 7 7', down:'m5 9 7 7 7-7'
 };
 const ic=n=>`<svg class="ic" aria-hidden="true" viewBox="0 0 24 24"><path d="${icons[n]}"/></svg>`;
 const labels=['Desde dentro','La cámara','La puerta','El túnel','El observador','La llamada','El último pase'];
 const asset=path=>window.assets?.[path]||path;
 const clockTimes=[8,8,8,8,8,12,12];
 const dials=[24,76,37], centers=[2.5,5.5,3.8], code=[6,1,7];
 const hotspots=[
  ['t1',19.9,77.7,'Cinta 01 · La cámara',16,13],
  ['t2',74.1,79.8,'Cinta 02 · La puerta',16,13],
  ['t3',18.4,32.2,'Cinta 03 · El túnel',15,11],
  ['draw',29.6,86,'Pintar con marcadores',7,9],
  ['book',77.6,18.7,'Tablero de pistas',18,24],
  ['lock',74,66.8,'Probar la combinación',14,16],
  ['film',50,39.6,'Reproductor',24,32],
  ['lamp',84.8,39,'Apagar la lámpara',12,13],
  ['whiteboard',16.2,54.2,'Pizarra blanca',13,16],
  ['wood',54,85,'Pintar o rayar la mesa',10,8],
  ['photos',37.1,83.8,'Examinar las fotografías',10,11],
  ['cassette',74.1,54.1,'Escuchar el casete',10,10]
 ];
 const tabs={desk:'Sala',film:'Cintas',photos:'Fotos',draw:'Pintar',book:'Pistas',lock:'Caja'};
 const key='bw.sala.1';
 const empty=()=>({found:[],solved:[],open:false,dark:false,seen:false,night:{},photos:[false,false,false],print:0,revealed:false,answered:false,listened:false,zero:false,knocks:0,final:false,complete:false});
 let state=empty(),view='desk',selected=0,last='desk',muted=true;
 const foley=window.foley;
 let cleanup, scrubbing=false, pendingSeek=null, blocked=false, quickPlay=false;
 let lastMessage='', digits=[0,0,0], hint=false, failed=false, serial=0;
 try{
   const stored=JSON.parse(localStorage.getItem(key));
   if(Array.isArray(stored?.found)&&Array.isArray(stored?.solved))state={...state,...stored};
 }catch{}
 if(!Array.isArray(state.photos)||state.photos.length!==3)state.photos=[false,false,false];
 // Mantener la recompensa de quien ya investigó la sala en la edición anterior.
 if(state.night?.tape)state.hasZero=true;
 if(state.night?.seen)state.zero=true;
 const canWatch=n=>n===0?state.listened||state.hasZero:n===4?state.open:n===5?state.revealed:n===6?state.final:n>=1&&n<=3;
 const save=()=>{try{localStorage.setItem(key,JSON.stringify(state))}catch{}};
 const remember=(arr,n)=>{if(!arr.includes(n)){arr.push(n);save()}};
 const found=n=>state.found.includes(n);
 const solved=n=>state.solved.includes(n);
 const total=()=>state.solved.filter(n=>n>=1&&n<=3).length;
 const photoCount=()=>state.photos.filter(Boolean).length;
 const knocksReady=()=>state.zero&&state.answered&&state.seen;
 const progress=()=>total()+photoCount()+Number(state.answered)+Number(state.listened)+Number(state.zero)+Number(state.seen)+Number(state.final);
 const describe=()=>{
   if(!state.listened)return 'Escucha la cara B del casete.';
   if(!state.zero)return 'Pon la cinta sin etiqueta en el VHS.';
   if(photoCount()<3)return 'Busca tres detalles en las fotografías.';
   if(!state.revealed)return 'Enciende la vela y revisa las fotos.';
   if(!state.answered)return 'Cuenta los timbres de la cinta 05.';
   if(!state.seen)return state.open?'Reproduce la cinta 04 de la caja.':'Recupera los tres números de la caja.';
   if(!state.final)return 'Han sonado tres golpes bajo la mesa.';
   return state.complete?'Has encontrado las siete cintas.':'Queda una última cinta en el cajón.';
 };
 const pad=n=>String(n).padStart(2,'0');
 const clock=t=>'00:'+pad(Math.floor(t))+'.'+Math.floor((t+.0001)*10)%10;
 const btn=(name,label,icon=name)=>`<button type="button" class="g-icon" data-do="${name}" title="${label}" aria-label="${label}">${ic(icon)}</button>`;
 room.innerHTML=`
 <div class="g-world">
  <div class="g-stage">
   <div class="g-scene"></div><div class="g-scene g-dark"></div>
   <button id="g-post" hidden data-do="draw" aria-label="Volver a tu dibujo"><img alt=""></button>
   <div id="g-lightcode" hidden>01 &nbsp;·&nbsp; 02 &nbsp;·&nbsp; 03<br>2,5 &nbsp; 5,5 &nbsp; 3,8</div>
   <div id="g-led" hidden>00:00:00</div>
   <img id="g-insert" hidden alt="">
   <div id="g-screen" hidden>
    <video id="g-video" playsinline webkit-playsinline disablepictureinpicture muted preload="none" aria-label="Grabación del juego"></video>
    <div class="g-scan"></div>
    <div id="g-osd"></div><div id="g-detection"></div>
    <div id="g-digit" hidden></div>
   </div>
   <div id="g-whiteboard" aria-hidden="true"><i class="enamel"></i><img alt="" hidden></div>
   <img id="g-woodmarks" alt="" hidden>
   <div id="g-prints" aria-hidden="true"><img src="${asset('media/iglesia.webp')}" alt="" draggable="false"><img src="${asset('fijo.webp')}" alt="" draggable="false"></div>
   <div id="g-recorder" aria-hidden="true"><img src="${asset('casete.webp')}" alt="" draggable="false"></div>
   <div class="g-hotspots">${hotspots.map(([k,x,y,label,w,h])=>`<button type="button" data-do="${k}" aria-label="${label}" aria-description="Explorar" class="g-spot g-${k}" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%"><i></i><span>${label}</span></button>`).join('')}</div>
  </div>
 </div>
 <div class="g-filter"></div>
 <div class="g-top">
  <div class="g-title">${btn('home','Volver a la sala','back')}<strong id="g-heading">Sala de cintas</strong></div>
  <div class="g-tools"><button id="g-progress" data-do="book"></button>${btn('mute','Activar sonido')+btn('help','Cómo jugar')+btn('close','Salir de la sala')}</div>
 </div>
 <div class="g-intro" hidden><div id="g-mission" role="status"></div><button id="g-turn" data-do="turn"></button><div id="g-inventory"></div></div>
 <div id="g-panel" hidden></div>
 <div id="g-special" hidden></div>
 <div id="g-board" hidden></div>
 <div id="g-controls" hidden>
  <div class="g-transport">
    <button data-do="rew" aria-label="Retroceder un segundo">−1 s</button>
    ${btn('play','Reproducir','play')}
    <button data-do="ff" aria-label="Avanzar un segundo">+1 s</button>
    <div class="g-position"><i id="g-zone"></i><input id="g-time" type="range" min="0" max="7.9" step=".1" value="0" aria-label="Segundo de la cinta"></div>
    <span id="g-code"></span>
  </div>
  <div class="g-track">
    <label for="g-tune">Tracking</label>
    <input id="g-tune" type="range" min="0" max="100" step="1" value="50" aria-label="Tracking de la cinta">
    <output id="g-meter" for="g-tune"></output>
  </div>
  <div class="g-result"><span id="g-guidance" role="status"></span><button id="g-advance"></button></div>
 </div>
 <div class="g-dock" role="group" aria-label="Lugares de la sala">
  ${Object.entries(tabs).map(([k,label])=>`<button data-do="${k}">${ic(k)}<span>${label}</span></button>`).join('')}
 </div>`;
 const video=$('#g-video'),track=$('#g-tune'),time=$('#g-time'),panel=$('#g-panel'),stage=$('.g-stage');
 window.setupCandle(room);
 const special=$('#g-special');
 const live=window.createLiveRoom?.(room);
 const advance=$('#g-advance'), heading=$('#g-heading');
 const setText=(node,val)=>{if(node.textContent!==val)node.textContent=val};
 let videoFrame=0;
 function sound(on){
   muted=!on;video.muted=muted||!room.open;
   const b=$('[data-do="mute"]');b.innerHTML=ic(on?'sound':'mute');b.title=on?'Silenciar':'Activar sonido';b.setAttribute('aria-label',b.title);b.setAttribute('aria-pressed',String(on));
 }
 window.addEventListener('foleychange',()=>sound(foley.enabled));
 sound(foley?.enabled ?? true);
 function light(){
   room.classList.toggle('dark',state.dark);
   $('#g-turn').innerHTML=ic('lamp')+(state.dark?'Encender la lámpara':'Apagar la lámpara');
   live?.light(state.dark);
   $('.g-lamp').setAttribute('aria-label',state.dark?'Encender la lámpara':'Apagar la lámpara');
   $('.g-lamp span').textContent=$('.g-lamp').getAttribute('aria-label');
   $('#g-lightcode').hidden=!state.dark||view!=='desk';
 }
 function badge(){
   $('#g-progress').innerHTML=ic('book')+' '+progress()+' / 11 <span>pistas</span>';
   $('#g-progress').setAttribute('aria-label','Ver pistas, '+progress()+' de 11');
 }
 function refresh(){
   badge();
   $('.g-photos').classList.toggle('done',!!state.revealed);
   $('.g-cassette').classList.toggle('done',!!state.listened);
   room.classList.toggle('knocks',knocksReady()&&!state.final);
   const desc=knocksReady()?'Abrir el cajón secreto':'Pintar o rayar la mesa';
   $('.g-wood').setAttribute('aria-label',desc);$('.g-wood span').textContent=desc;
   for(let i=1;i<=3;i++){
     const target=$('.g-t'+i);
     target.classList.toggle('done',solved(i));
     target.querySelector('i').innerHTML=solved(i)?ic('check'):'';
   }
   const note=window.boardPreview?.('paper');
   for(const [id,surface] of [['#g-whiteboard img','whiteboard'],['#g-woodmarks','wood']]){
     const art=window.boardPreview?.(surface);
     $(id).hidden=!art;
     if(art&&$(id).getAttribute('src')!==art)$(id).src=art;
   }
   $('#g-post').hidden=!note;
   if(note)$('#g-post img').src=note;
   $('.g-book').classList.toggle('hasnote',!!note);
   light();
 }
 function layout(immediate=false){
   if(!room.open)return;
   const W=room.clientWidth,H=room.clientHeight, portrait=W/H<.95;
   const top=$('.g-top').getBoundingClientRect().bottom;
   const dock=$('.g-dock').getBoundingClientRect().top;
   room.classList.toggle('portrait',portrait);
   let w=portrait?Math.min(W*1.25,H*1.28):Math.min(W*1.06,H*1.99),h=w*.56273;
   let zoom=1, x=.5,y=.5,cx=W/2,cy=(top+dock)/2-(portrait?27:18);
   if(view==='desk'){
     const end=$('.g-intro').getBoundingClientRect().top;
     // Mantén las baldas y la parte baja de la mesa dentro del área táctil.
     const available=end-top, margin=available<300?16:21;
     w=Math.min(w,Math.max(300,(available-2*margin)/.418));
     h=w*.56273;
     cy=(top+end)/2-.005*w;
     stage.style.setProperty('--desk-width',String(w));
   }
   if(view==='watch'){
      const controls=$('#g-controls').getBoundingClientRect();
      let available=controls.top-top;
      if((W/H>=1.54&&W>=680)||(W<680&&H<=500&&W>H)){
        cx=W*.259;cy=(top+dock)/2;
        zoom=Math.min(W*.414,(dock-top)*1.12)/(w*.243);
      }else{
        zoom=Math.min(W*.82,Math.max(100,available)*1.14)/(w*.243);
        cy=top+available/2;
      }
      y=.393;x=.498;
   }else if(view!=='desk'){
     const pos=({photos:[.38,.8,2],cassette:[.74,.56,2],knock:[.52,.88,2],draw:[.765,.19,2.38],book:[.769,.20,2.05],lock:[.741,.669,2.64],film:[.5,.605,1.58],help:[.5,.46,1.12]})[view];
     if(pos)[x,y,zoom]=pos;
   }
   stage.style.width=w+'px';stage.style.height=h+'px';
   if(immediate)stage.style.transition='none';
   stage.style.transform=`translate3d(${cx-x*w*zoom}px,${cy-y*h*zoom}px,0) scale(${zoom})`;
   if(immediate){void stage.offsetWidth;stage.style.transition=''}
   live?.layout({W,H,w,h,top,dock,cx,cy,zoom,view,selected,dark:state.dark,immediate});
 }
 let observing=new ResizeObserver(()=>layout(true));observing.observe(room);
 function page(name,html){
    panel.innerHTML=`<section class="g-sheet"><h3>${name}</h3>${html}</section>`;
    panel.scrollTop=0;
 }
 function action(k,text){return `<button class="g-action" data-do="${k}">${text} ${ic('next')}</button>`}
 function collection(){
   const row=n=>{
     const visible=n>=4||n===0||found(n);
     const action=visible?'t'+n:'find'+n;
     const image=n>=1&&n<=4?'<img alt="" src="'+asset('vhs'+n+'.webp')+'">':'<span class="g-tape-art">'+ic('film')+'</span>';
     const sub=visible?(solved(n)?'Pista recuperada':clockTimes[n]+' s · Reproducir'):['Busca junto a la taza','Busca debajo de la caja','Busca sobre el archivo'][n-1];
     return `<button class="g-entry" data-do="${action}">${image}<span><b>${pad(n)} &nbsp;${labels[n]}</b><small>${sub}</small></span>${ic(visible?'play':'next')}</button>`;
   };
   return [1,2,3,4,5,0,6].filter(canWatch).map(row).join('')+
    `<button class="g-entry audio-tape" data-do="cassette"><img src="${asset('casete.webp')}" alt=""><span><b>Fijo / 03</b><small>Casete · Caras A y B</small></span>${ic('sound')}</button>`;
 }
 function book(){
    page('Tablero de pistas',`<p>La caja se abre con los números de las tres primeras cintas, en orden.</p><div class="g-evidence">${centers.map((t,i)=>`<button data-do="${(found(i+1)?'t':'find')+(i+1)}"><span>0${i+1}<br>${labels[i+1]}</span><strong>${solved(i+1)?code[i]:'?'}</strong><small>${solved(i+1)?clock(t):found(i+1)?'Revisar':'Buscar'}</small></button>`).join('')}</div>
    <p>${total()===3?'Has recuperado los tres números de la combinación.':state.dark?'Los segundos del cristal son 2,5 · 5,5 · 3,8. Pausa ahí y ajusta el tracking.':'Hay algo escrito en el cristal. Prueba a apagar la lámpara.'}</p>
    <div class="g-log">
    ${[['photos','Sobre 05 · '+photoCount()+' de 3 fotos',state.revealed],['cassette','Casete · Fijo / 03',state.listened],
       [state.open?'t4':'lock','VHS 04 · La caja',state.seen],[state.revealed?'t5':'photos','VHS 05 · La llamada',state.answered],
       [canWatch(0)?'t0':'cassette','VHS 00 · Sin etiqueta',state.zero],
       ['knock','El cajón de la mesa',state.final]].map(([k,label,done])=>`<button data-do="${k}">${ic(done?'check':k==='photos'?'photos':k==='cassette'?'sound':'film')}${label}${ic('next')}</button>`).join('')}
    </div><p>${describe()}</p>
    ${state.final?action('t6','Ver el último pase'):knocksReady()?action('knock','Examinar la mesa'):action(total()===3?'lock':'draw',total()===3?'Ir a la caja':'Dibujar una teoría')}`);
 }
 function drawer(){
   if(!knocksReady()){
     page('Un cajón sin tirador',`<p>La madera está hueca. Hay tres marcas en el canto del escritorio.</p><p>${describe()}</p>${action(!state.listened?'cassette':!state.zero?'t0':!state.revealed?'photos':!state.answered?'t5':state.open?'t4':'book','Seguir la pista')}`);
     return;
   }
   const opened=state.final;
   page(opened?'El último pase':'Bajo el escritorio',`<p id="g-knock-text" role="status">${opened?'Entre los cables hay una cinta con tu letra. ¿Recuerdas haberla grabado?':'Apoya los nudillos en la madera. Repite los golpes de la grabación.'}</p>
      <button class="kn-wood ${opened?'opened':''}" data-do="${opened?'t6':'tap'}" aria-label="${opened?'Reproducir la cinta 06':'Dar un golpe en la madera'}">
        <span class="kn-tray"><span class="kn-cass"><i></i><b>06 / ÚLTIMO PASE</b><i></i></span></span>
        <span class="kn-front"><i></i><b></b><i></i></span>
      </button>
      ${opened?action('t6','Reproducir VHS 06'):'<span id="g-knocks">Golpes · '+state.knocks+' / 3</span>'}`);
 }
 function tap(){
    if(!knocksReady()||state.final)return;
    foley?.hit('knock',.02);
    state.knocks=Math.min(3,state.knocks+1);
    $('#g-knocks').textContent='Golpes · '+state.knocks+' / 3';
    if(!reduced.matches)$('.kn-front').animate([{transform:'translateY(4px)'},{transform:'none'}],{duration:160});
    if(state.knocks===3){
       state.final=true;drawer();foley?.hit('unlock');badge();
    }
    save();
 }
 function safe(){
    if(state.open){
      page('La cuarta cinta',`<p>En el fondo de la caja hay una grabación sin fecha. Reconoces el lugar.</p><button class="g-reward" data-do="t4"><img src="${asset('vhs4.webp')}" alt="Cinta 04"></button>${action('t4','Reproducir la cinta 04')}`);
      return;
    }
    page('Caja de seguridad',`<p>Un número por cinta, del 01 al 03. ${total()===3?'Los tres están en tus pistas.':'Te faltan '+(3-total())+(total()===2?' pista.':' pistas.')}</p>
     <div class="g-wheels">${digits.map((n,i)=>`<div><button data-do="add${i}" aria-label="Sumar uno al dígito ${i+1}">${ic('up')}</button><output aria-label="Dígito ${i+1}">${n}</output><button data-do="sub${i}" aria-label="Restar uno al dígito ${i+1}">${ic('down')}</button></div>`).join('')}</div>
     <p id="g-safe-note" role="status">Combinación &nbsp; ${code.map((n,i)=>solved(i+1)?n:'_').join(' · ')}</p>
     ${action('unlock','Abrir la caja')}`);
 }
 function help(reset=false){
    page('Cómo jugar',reset?`<p>Vas a borrar las pistas de esta partida. Se conservan tus dibujos.</p>${action('confirm','Sí, reiniciar')}<button class="g-link" data-do="help">Cancelar</button>`:`
    <ol><li>Busca tres cintas sobre el escritorio. Toca los puntos para investigar.${room.classList.contains('live3d')&&!reduced.matches?' Arrastra sobre la mesa o usa las flechas para mirar alrededor.':''}</li>
    <li>Pausa la grabación dentro de la franja marcada. Ajusta el <b>tracking</b> hasta recuperar un número.</li>
    <li>Dibuja en la pizarra, graba la mesa o deja una nota en el corcho.</li>
    <li>Consulta Pistas y abre la caja con los tres números.</li>
    <li>Abre el sobre de fotos. Arrastra la lupa y toca un detalle en cada copia. La vela puede revelar las palabras ocultas.</li>
    <li>Escucha el casete por las dos caras. Hay una cinta sin etiqueta y algo más bajo la mesa. Las pistas sonoras también están escritas.</li></ol>
    <p>Las grabaciones se crearon para el juego. La partida se guarda en este navegador.</p>
    ${action('resume','Volver')} <button class="g-link" data-do="reset">Reiniciar partida</button>`);
 }
 function desk(){
    const text=lastMessage||(knocksReady()||state.open?describe():total()===3?'Ya tienes los tres números. Abre la caja.':state.dark?'Mira los segundos en el cristal del monitor.':total()===2?'Falta un número de la caja.':total()?'Faltan dos números de la caja.':photoCount()===3&&!state.revealed?'Acerca las fotos a la vela.':'Busca tres cintas o abre el sobre de fotos.');
    setText($('#g-mission'),text);lastMessage='';
    $('#g-inventory').innerHTML='<button data-do="cassette">'+ic('sound')+' Casete</button>'+
       (knocksReady()?'<button data-do="knock">'+ic('lock')+' Cajón</button>':'<button data-do="photos">'+ic('photos')+' Fotos</button>');
 }
 function go(to,src=null,instant=false){
   const prev=view;
   if(!instant)foley?.move(to,prev);
   if(prev==='watch'){video.pause();cancelAnimationFrame(videoFrame);scrubbing=false;pendingSeek=null}
   cleanup?.();cleanup=null;special.hidden=!['cassette','photos'].includes(to);
   special.scrollTop=0;
   $('#g-insert').hidden=true;
   if(to==='help'&&prev!=='help')last=prev;
   view=to;
   room.dataset.view=view;
   $('.g-intro').hidden=view!=='desk';
   $('.g-hotspots').hidden=view!=='desk';
   $('#g-post').disabled=view!=='desk';
   $('#g-controls').hidden=view!=='watch';
   $('#g-screen').hidden=view!=='watch';
   $('#g-led').hidden=view!=='watch';
   $('#g-board').hidden=view!=='draw';
   panel.hidden=['watch','draw','desk','photos','cassette'].includes(view);
   heading.textContent=view==='watch'?pad(selected)+'  /  '+labels[selected]:({desk:'Sala de cintas',knock:'Cajón',photos:'El sobre',cassette:'Fijo / 03',draw:'Marcadores',film:'Cintas',book:'Pistas',lock:'Caja',help:'Ayuda'})[view];
   $$('.g-dock button').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.do===(view==='watch'?'film':view))));
   $$('.g-spot').forEach(el=>el.classList.remove('suggest'));
   refresh();
   if(to==='desk')desk();
   if(to==='photos'){
     cleanup=window.photoTable(special,{game:()=>state,save,update:badge,play:()=>openTape(5),returnToDesk(){
       lastMessage='Enciende la vela y vuelve a las fotos.';go('desk');$('#g-candle button').focus({preventScroll:true});
     }});
   }
   if(to==='cassette')cleanup=window.bwCassette(special,{unlocked:state.listened,onSolved:()=>{state.listened=true;save();badge()},onPlayTape:()=>openTape(0),onBack:()=>go('desk')});
   if(to==='knock')drawer();
   if(to==='draw')window.initBoard($('#g-board'),src||'whiteboard');
   if(to==='film')page('Cintas del juego',`<p>${state.dark?'Segundos del cristal · 02,5 / 05,5 / 03,8':'Explora el escritorio para encontrarlas.'}</p><div class="g-files">${collection()}</div>`);
   if(to==='book')book();
   if(to==='lock')safe();
   if(to==='help')help();
   if(to==='watch'&&!src)render();
   if(to==='lock'&&state.open||to==='knock'||to==='help'||to==='book'||to==='film')panel.scrollTop=0;
   layout(instant);
   if(!room.contains(document.activeElement)||document.activeElement?.closest('[hidden]')||document.activeElement===document.body) $(view==='desk'?'.g-dock [data-do="desk"]':'[data-do="home"]').focus({preventScroll:true});
 }
 function find(i){
   lastMessage=['Junto a la taza hay una cinta.','Mira los papeles debajo de la caja.','Revisa la pila sobre las cajas de archivo.'][i-1];
   go('desk');const b=$('.g-t'+i);b.classList.add('suggest');b.focus({preventScroll:true});
   live?.focus(i);
 }

 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 function slideIn(n){
   if(reduced.matches||!stage.animate)return;
   if(live?.insert(n))return;
   const img=$('#g-insert'),[,x,y]=hotspots[n-1];
   img.src=window.assets?.['vhs'+n+'.webp']||'vhs'+n+'.webp';img.hidden=false;
   img.getAnimations().forEach(a=>a.cancel());
   img.animate([
     {left:x+'%',top:y+'%',transform:'translate(-50%,-50%) scale(.96) rotate(-6deg)',opacity:.4},
     {left:'43%',top:'74%',transform:'translate(-50%,-50%) scale(1.34) rotate(-3deg)',opacity:1,offset:.49},
     {left:'44.9%',top:'71%',transform:'translate(-50%,-50%) scale(1,.53) rotate(-5deg)',opacity:1,offset:.74},
     {left:'44.9%',top:'70.1%',transform:'translate(-50%,-50%) scale(.93,.12) rotate(-5deg)',opacity:0}
   ],{duration:690,easing:'ease-in-out',fill:'both'});
 }
 function openTape(n){
    if(!canWatch(n))return;
    ++serial;
    selected=n;remember(state.found,n);failed=blocked=quickPlay=hint=false;
    const reward=n===0||n>=4;
    $('.g-track').hidden=reward;
    track.value=solved(n)?dials[n-1]:50;
    $('#g-zone').hidden=reward;
    time.max=clockTimes[n]-.01;
    $('#g-zone').style.left=((centers[n-1]||0)-1)*100/clockTimes[n]+'%';
    video.pause();video.loop=!reward;video.muted=muted;
    const insert=view==='desk'&&!reward;
    video.setAttribute('aria-label','Grabación del juego · '+labels[n]);
    video.style.opacity=0;
    go('watch',true);
    if(insert)slideIn(n);
    foley?.tape(n,insert&&!reduced.matches&&!!stage.animate);
    // El gesto que inserta la cinta es también el que arranca el reproductor.
    const filename='juego'+n+'.mp4';
    video.src=window.films?.[n]||asset(filename);
    play();render();
 }
 async function play(){
   if(video.ended)video.currentTime=0;
   const run=serial;
   video.muted=muted;blocked=false;quickPlay=false;
   try{await video.play()}catch(e){
     if(run!==serial||view!=='watch'||e.name==='AbortError')return;
     if(e.name==='NotAllowedError'&&!video.muted){
       video.muted=true;
       try{await video.play();blocked=true;render();return}catch{}
     }
     if(run!==serial||view!=='watch')return;
     if(e.name==='NotAllowedError')quickPlay=true;
     else failed=true;
     render();
   }
 }
 function toggle(){
   foley?.hit(video.paused?'play':'pause',-.07);
   video.paused?play():video.pause();
 }
 function seek(t){
   video.pause();
   if(video.readyState){
      pendingSeek=Math.max(0,Math.min(Number(time.max),t));
      if(!video.seeking){const at=pendingSeek;pendingSeek=null;video.currentTime=at}
   }
   render();
 }
 function render(){
    if(view!=='watch'||!room.open)return;
    const i=selected-1,t=video.currentTime||0;
    setText($('#g-led'),'00:00:'+pad(Math.floor(t)));
    const paused=video.paused,secret=selected>=4||selected===0;
    const inZone=!secret&&Math.abs(t-centers[i])<=1.001;
    const dist=dials[i]-Number(track.value);
    const good=Math.abs(dist)<=4;
    const result=paused&&inZone&&good&&!scrubbing&&!video.seeking;
    const was=solved(selected);
    if(!was&&result&&video.readyState>1&&!failed){
       remember(state.solved,selected);refresh();foley?.hit('signal');
    }
    const foundDigit=solved(selected);
    const osd=video.ended?'END':paused?'II PAUSE':'▶ PLAY';
    setText($('#g-osd'),osd+'   00:'+clock(t));
    const b=$('[data-do="play"]'),name=paused?'Reproducir':'Pausar';
    if(b.title!==name){b.title=name;b.setAttribute('aria-label',name);b.innerHTML=ic(paused?'play':'pause')}
    if(!scrubbing&&pendingSeek===null)time.value=t;setText($('#g-code'),clock(t));
    setText($('#g-detection'),!secret&&inZone&&!result?'SEÑAL':'');
    $('#g-screen').classList.toggle('signal',inZone&&!good);
    $('#g-digit').hidden=!result;
    if(result)setText($('#g-digit'),String(code[i]));
    setText($('#g-meter'),inZone?(good?'OK':(dist>0?'→ ':'← ')+Math.round(100-Math.abs(dist))+'%'):'—');
    const info=!inZone?'Busca la señal':good?'Señal alineada':dist>0?'Hacia la derecha':'Hacia la izquierda';
    if(track.getAttribute('aria-valuetext')!==info)track.setAttribute('aria-valuetext',info);
    let text='',next='hint',label='Ayuda';
    if(failed){
      text='No se pudo abrir la grabación. Comprueba el archivo y vuelve a intentarlo.';
      next='t'+selected;label='Reintentar';
    }else if(quickPlay){
      text='Toca para arrancar la cinta.';next='play';label='Reproducir';
    }else if(blocked){
      text='Esta cinta se está reproduciendo en silencio.';next='hear';label='Activar sonido';
    }else if(video.readyState<2&&!video.seeking){
      text='Cargando la cinta…';next='t'+selected;label='Reintentar';
    }else if(selected===0){
      if(t>=6.8&&!state.zero){state.zero=true;save();badge()}
      text=state.zero?'Tres golpes desde el interior de la mesa.':'Escucha. Alguien está golpeando la madera.';
      next=state.zero?'knock':'book';label=state.zero?'Examinar cajón':'Pistas';
    }else if(selected===5){
      const bell=[1.20,4.05,6.90].findIndex(x=>t>=x&&t<x+1.15);
      setText($('#g-detection'),bell<0?'':'RING');
      if(!state.answered&&t>=8.05){state.answered=true;save();badge()}
      text=t<8.05?(bell<0?'Cuenta los timbres y observa el piloto rojo.':'Suena el teléfono. El piloto parpadea.'):'Ha sonado tres veces. El cable está cortado.';
      next=knocksReady()?'knock':'cassette';label=knocksReady()?'Abrir cajón':'Oír el casete';
    }else if(selected===6){
      if(t>=10.8&&!state.complete){state.complete=true;save();foley?.hit('reveal')}
      text=t>=6?'Las fotos son las tuyas. ¿Quién las acaba de hacer?':'Mira el balcón de la iglesia.';
      next=state.complete?'finish':'photos';label=state.complete?'Cerrar el caso':'Ver fotos';
    }else if(secret){
      text=state.seen||t>=6?'Si esta sala está vacía, ¿quién sostiene la cámara?':'Reconoces tu escritorio. Fíjate en el monitor.';
      if(t>=6&&!state.seen){state.seen=true;save();badge();foley?.hit('reveal')}
      next=knocksReady()?'knock':!state.answered?'photos':'cassette';label=knocksReady()?'Abrir cajón':!state.answered?'Ver fotos':'Oír el casete';
    }else if(foundDigit){
      text='Pista 0'+selected+' guardada · '+code[i];
      next=total()===3?'lock':'desk';
      label=total()===3?'Abrir caja':'Volver a la sala';
    }else if(!inZone){
      text=hint?'Pausa en '+clock(centers[i])+' y mueve el tracking.':'Pausa dentro de la franja marcada.';
      if(hint){next='jump';label='Ir a la señal'}
    }else if(!paused){
      text='¡Hay señal! Pausa ahora.';
      next='play';label='Pausar';
    }else{
      text='Desliza el tracking hacia la '+(dist>0?'derecha.':'izquierda.');
      next='tune';label='Alinear';
    }
    setText($('#g-guidance'),text);setText(advance,label);
    advance.dataset.do=next;
 }
 let lastFrame=-1;
 function tick(now=0){
    if(lastFrame<0||now-lastFrame>=65){render();lastFrame=now}
    if(!video.paused&&view==='watch'&&room.open)videoFrame=requestAnimationFrame(tick);
 }
 video.onloadedmetadata=()=>{if(Number.isFinite(video.duration))time.max=Math.max(.01,video.duration-.01)};
 video.onloadeddata=()=>{video.style.opacity=1;render()};
 video.onerror=()=>{if(video.getAttribute('src')){failed=true;render()}};
 video.onplay=()=>{cancelAnimationFrame(videoFrame);lastFrame=-1;tick()};
 video.onpause=video.onended=render;
 video.onseeked=()=>{
   if(pendingSeek!==null){const at=pendingSeek;pendingSeek=null;video.currentTime=at}
   render();
 };
 video.onplaying=()=>{if(view!=='watch'||!room.open)video.pause();else{video.style.opacity=1;render()}};
 time.onpointerdown=()=>{scrubbing=true};
 time.onchange=time.onpointerup=time.onpointercancel=()=>{scrubbing=false;render()};
 time.oninput=()=>seek(+time.value);
 track.oninput=render;
 $('#g-screen').onclick=toggle;
 window.addEventListener('bwboardsurface',e=>{
   if(view==='draw')heading.textContent=({paper:'Notas',wood:'Mesa de madera',whiteboard:'Pizarra'})[e.detail.surface];
 });
 window.addEventListener('bwboardchange',()=>{if(view==='desk')refresh()});
 room.addEventListener('keydown',e=>{
   if(view==='watch'&&e.code==='Space'&&!e.target.closest('button,input')){e.preventDefault();toggle()}
 });
 room.addEventListener('click',e=>{
   const b=e.target.closest('[data-do]');
   if(!b)return;
   const k=b.dataset.do;
   foley?.action(k,b);
   if(k==='close')window.closeDialogs();
   else if(k==='home'||k==='desk')go('desk');
   else if(k==='mute'){if(blocked){blocked=false;foley?.set(true);video.muted=false;render()}else foley?foley.set(muted):sound(muted)}
   else if(k==='reset')help(true);
   else if(k==='confirm'){
     state=empty();selected=0;digits=[0,0,0];save();foley?.lamp(false);go('desk');
   }
   else if(k==='resume')go(last);
   else if(k==='wood'&&knocksReady()||k==='knock')go('knock');
   else if(k==='tap')tap();
   else if(k==='finish'){go('desk');lastMessage='Siete cintas. En la última la cámara te está mirando.';desk()}
   else if(k==='cassette')go('cassette');
   else if(k==='hear'){blocked=false;foley?.set(true);video.muted=false;play()}
   else if(k==='wood'||k==='whiteboard'||k==='draw')go('draw',k==='draw'?(b.classList.contains('g-spot')||b.id==='g-post'?'paper':'whiteboard'):k);
   else if(k==='lamp'||k==='turn'){
     state.dark=!state.dark;save();light();desk();
     foley?.lamp(state.dark);layout(true);
   }
   else if(k==='play')toggle();
   else if(k==='rew'||k==='ff')seek(video.currentTime+(k==='rew'?-1:1));
   else if(k==='hint'){hint=true;render()}
   else if(k==='jump')seek(centers[selected-1]);
   else if(k==='tune'){track.value=dials[selected-1];render()}
   else if(k.startsWith('find'))find(+k.at(-1));
   else if(/^t[0-6]$/.test(k))openTape(+k[1]);
   else if(k.startsWith('add')||k.startsWith('sub')){
     const i=+k.at(-1);
     digits[i]=(digits[i]+(k.startsWith('add')?1:9))%10;
     $$('.g-wheels output')[i].textContent=digits[i];
     $('#g-safe-note').textContent='Combinación   '+code.map((n,j)=>solved(j+1)?n:'_').join(' · ');
   }
   else if(k==='unlock'){
     if(total()!==3)$('#g-safe-note').textContent='Recupera las tres pistas antes de abrir.';
     else if(digits.join('')!==code.join(''))$('#g-safe-note').textContent='Sigue cerrada. Revisa el orden en Pistas.';
     else{state.open=true;save();safe()}
     foley?.hit(state.open?'unlock':'locked',.27);
   }
   else if(tabs[k]||k==='help')go(k);
 });
 window.roomPause=()=>{
   live?.stop();cleanup?.();cleanup=null;
   ++serial;video.pause();cancelAnimationFrame(videoFrame);video.muted=true;video.removeAttribute('src');video.load();
   foley?.leave();
 };
 window.addEventListener('bwcandlechange',e=>{
   if(view==='desk'&&room.open){
     if(e.detail.lit&&photoCount()===3&&!state.revealed)lastMessage='Abre las fotos junto a la vela encendida.';
     desk();layout(true);
   }
 });
 window.roomStart=()=>{
   sound(foley?.enabled ?? !muted);
   foley?.enter(state.dark);
   go('desk',null,true);
   $('#g-heading').setAttribute('tabindex','-1');
   $('#g-heading').focus({preventScroll:true});
   if(window.films)return;
   const off=new Image();off.src=window.assets?.[room.classList.contains('portrait')?'movil-noche.webp':'oscura.webp']||(room.classList.contains('portrait')?'movil-noche.webp':'oscura.webp');
 };
 window.roomBack=()=>{
   if(view==='desk'&&live?.isFocused()){go('desk');return true;}
   if(view==='desk')return false;
   go(view==='help'?last:'desk');return true;
 };
 document.addEventListener('visibilitychange',()=>{
   if(document.hidden&&room.open)video.pause();
 });
})();
