/* barra.js */
(() => {
 'use strict';
 const $=s=>document.querySelector(s),bar=$('#barra'),nav=$('#nav'),drawer=$('#drawer'),query=$('#query'),heart=$('#hero-heart');
 const controls={nav:$('.burger'),finder:$('#bar-find')};
 const pad=n=>String(n).padStart(2,'0');
 let opened='';
 function action(el,label,run,desc='↗'){
    const b=document.createElement('button');
    b.type='button';b.textContent=label;
    const hint=document.createElement('small');hint.textContent=desc;b.append(hint);
    b.onclick=()=>{show('');run()};el.append(b);
    return b;
 }
 function view(n){
   window.watch(n,0,{play:true});
 }
 const normalize=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 function search(){
    const term=normalize(query.value.trim()),result=$('#results');result.replaceChildren();
    const add=(name,cb,hint,extra='')=>{
      if(!term||normalize(name+' '+extra).includes(term))action(result,name,cb,hint);
    };
    if(term){
      window.episodes.forEach((v,i)=>add('EP. '+pad(i+1)+' · '+v.title,()=>view(i+1),window.hasSource(i+1)?'Avance':'Instagram',v.desc));
    }
    nav.querySelectorAll('a').forEach(a=>add(a.textContent,()=>a.click(),'↗'));
    if(!term)return;
    add('Sala de cintas',()=>window.openRoom(),'Entrar','armario llave cruz pizarra mesa habitación vela pista lámpara');
    Array.from(document.querySelectorAll('#fx-scroll button')).forEach(b=>add(b.innerText,()=>{window.goToSection('rodaje');b.click()},'Antes y después','efectos visuales rodaje'));
    if(!result.childElementCount)result.textContent='No hay coincidencias. Prueba con «puerta» o «iglesia».';
 }
 function show(panel){
    opened=panel;
    drawer.hidden=!panel;
    bar.classList.toggle('unfolded',!!panel);
    Object.entries(controls).forEach(([name,b])=>{
       b.setAttribute('aria-expanded',String(name===panel));
       document.getElementById(name).hidden=panel!==name;
    });
    controls.nav.innerHTML='<svg class="ic"><use href="#'+(panel==='nav'?'cross':'menu')+'"/></svg>';
    if(panel==='finder'){query.value='';search();query.focus({preventScroll:true})}

    drawer.scrollTop=0;
 }
 function colors(){
   const y=bar.getBoundingClientRect().top+100;
   const band=Array.from(document.querySelectorAll('main>section')).find(s=>{const box=s.getBoundingClientRect();return box.top<=y&&box.bottom>y});
   bar.classList.toggle('pale',['participa','apoya','equipo','serie','proceso'].includes(band?.id));
 }
 Object.entries(controls).forEach(([id,b])=>b.onclick=()=>show(opened===id?'':id));
 query.oninput=search;
 $('#bar-play').onclick=()=>{show('');$('#start').click()};
 heart.onclick=$('#bar-saved').onclick=()=>{show('');window.goToSection('apoya')};
 bar.addEventListener('click',e=>{if(e.target.closest('a'))show('')});
 document.addEventListener('pointerdown',e=>{if(opened&&!bar.contains(e.target))show('')});
 document.addEventListener('focusin',e=>{if(opened&&!bar.contains(e.target))show('')});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&opened){const old=opened;show('');controls[old].focus()}});
 window.addEventListener('scroll',colors,{passive:true});window.addEventListener('resize',colors);colors();
 window.blueBar={show};
})();

;

/* app.js */
(() => {
 'use strict';
 const $ = sel => document.querySelector(sel);
 const $$ = sel => [...document.querySelectorAll(sel)];
 const pad = n => String(n).padStart(2,'0');
 
 const icon = key => '<svg class="ic" aria-hidden="true"><use href="#'+key+'"/></svg>';
 if(!window.previewMode) document.body.classList.add('public');
 const menu=active=>window.blueBar.show(active?'nav':'');
 const anchors = $$('#nav a').map(a=>[a,document.getElementById(a.hash==='#sala'?'juego':a.hash.slice(1))]);
 function activeSection(){
   for(const [a,sec] of anchors){
     const box = sec.getBoundingClientRect();
     if(box.top<innerHeight*.32 && box.bottom>innerHeight*.32 || sec.id==='equipo'&&scrollY+innerHeight>=document.body.scrollHeight-2) a.setAttribute('aria-current','location');
     else a.removeAttribute('aria-current');
   }
 }
 addEventListener('scroll',activeSection,{passive:true}); activeSection();
 const media = name=>window.assets?.['media/'+name+'.webp']||'media/'+name+'.webp';
 const mainArt=['','','03','04','05','orden','mirada',''];
 let still=3;
 const film=$('#church'),toggleFilm=$('#still-toggle');
 let moving=!matchMedia('(prefers-reduced-motion: reduce)').matches;
 const updateFilm=()=>{
    const active=true;
    film.classList.toggle('screening',active);
    $('.cinema').classList.toggle('church-open',active);
    $('.cinema').classList.toggle('motion-off',!moving);
    toggleFilm.innerHTML=moving?'<svg class="ic" viewBox="0 0 24 24"><path d="M8 5v14M16 5v14"/></svg>':icon('play');
    toggleFilm.title=moving?'Pausar el fondo':'Reproducir el fondo';toggleFilm.setAttribute('aria-label',toggleFilm.title);
    if(active && moving && !document.hidden && !document.querySelector('dialog[open]') && scrollY<innerHeight){
      if(film.paused)film.play().catch(()=>{});
    }else if(!film.paused)film.pause();
 };
 toggleFilm.onclick=()=>{moving=!moving;updateFilm()};
 new MutationObserver(updateFilm).observe(document.body,{attributes:true,attributeFilter:['open'],subtree:true});
 document.addEventListener('visibilitychange',updateFilm);
 new IntersectionObserver(updateFilm).observe(film);
 const scrollFx=()=>{
    $('.mast').classList.toggle('scrolled',scrollY>45);
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&scrollY<innerHeight*1.1){
      $('.film-stills').style.transform='translate3d(0,'+Math.round(scrollY*.16)+'px,0)';
    }
 };
 addEventListener('scroll',scrollFx,{passive:true});scrollFx();
 $('#episodes').innerHTML=window.episodes.map((ep,i)=>`<button class="ep-card" data-ep="${i+1}"><div class="ep-art">${mainArt[i]?'<img alt="" loading="lazy" src="'+media(mainArt[i])+'">':''}<strong>${pad(i+1)}</strong><span></span><i>${icon(mainArt[i]?'play':'ig')}</i></div><div class="ep-description"><h3>${ep.title}</h3><p>${ep.desc}</p></div><div class="ep-time"></div><div class="ep-open">${icon('arr')}</div></button>`).join('');
 $$('[data-view]').forEach(b=>b.onclick=()=>{
   $$('[data-view]').forEach(other=>other.setAttribute('aria-pressed',String(b===other)));
   $('#episodes').classList.toggle('list',b.dataset.view==='list');
   $('#archive').classList.toggle('in-list',b.dataset.view==='list');
 });
 function displayEp(n){
    const ep=window.episodes[n-1];
    if(!mainArt[n-1])return;
    still=n;
    $$('.ep-card').forEach((e,i)=>e.classList.toggle('highlight',i===n-1));
    $('#archive-still img').src=media(mainArt[n-1]);
    $('#still-play').setAttribute('aria-label','Ver avance del episodio '+pad(n));
    $('#still-meta').innerHTML='<b>EP. '+pad(n)+'</b> '+ep.desc;
 }
 $$('.ep-card').forEach((el,i)=>{
   el.onpointerenter=el.onfocus=()=>displayEp(i+1);
 });
 displayEp(3);
 $('#still-play').onclick=()=>$('.ep-card[data-ep="'+still+'"]').click();
 $('.cinema').classList.add('church-open');
 updateFilm();
 const complete=!!window.seriesSources[5].full;
 $$('.ep-card').forEach((el,i)=>{
    const has=window.hasSource(i+1);
    el.classList.toggle('unavailable',!has);
    el.querySelector('.ep-art span').textContent=el.querySelector('.ep-time').textContent=has?'Avance · 4 s':'Instagram';
    el.setAttribute('aria-label',pad(i+1)+' · '+window.episodes[i].title+(has?' · Ver avance de 4 segundos':' · Consultar perfil de Instagram'));
 });
 if(!complete){
    $('#link-status').textContent='Avances de 4 segundos del 03 al 07. Busca los capítulos completos en Instagram.';
    $('#watch-cut').lastChild.textContent='Ver el avance del 05';
 }
 $('#listen7 span').textContent='Escuchar la advertencia';
 $('#watch-cut').onclick=()=>window.watch(5,complete?52.6:0,{full:complete,play:true});
 $$('[data-shot5]').forEach(b=>b.onclick=()=>window.watch(5,complete?+b.dataset.shot5:0,{full:complete,play:true}));
 const player=$('#player'),room=$('#room');
 let cleanURL,internal=false;
 function resetURL(){
    const url=new URL(location.href);
    url.searchParams.delete('ep');url.searchParams.delete('t');url.searchParams.delete('full');
    if(url.hash==='#sala'||url.hash==='#diseccion')url.hash='';
    return url.href;
 }
 function showURL(url){
   try{
    if(!cleanURL)cleanURL=resetURL();
    history[internal?'replaceState':'pushState']({bw:true},'',url);
    internal=true;
   }catch{}
 }
 function close(noChange=false){
   for(const el of $$('dialog[open]')){
     if(el===player)window.playerPause();

     if(el===room)window.roomPause?.();
     el.close();
   }
   if(!noChange&&cleanURL){
     try{ history.replaceState(null,'',cleanURL); }catch{}
   }
   internal=false;cleanURL=null;
 }
 window.closeDialogs=()=>close();
 window.goToSection=id=>{
    close();menu(false);
    const el=document.getElementById(id);
    if(el){location.hash=id;el.scrollIntoView()}
 };
 document.addEventListener('click',e=>{
   if(e.target.closest('[data-close]'))close();
   else if(e.target.matches('dialog[open]')&&e.target!==room){
    const r=e.target.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close();
   }
 });
 $$('dialog').forEach(d=>d.addEventListener('cancel',e=>{
    if(e.defaultPrevented)return;
    e.preventDefault();
    if(d===room&&window.roomBack?.())return;
    close();
 }));
 window.watch=(ep,sec=0,options={})=>{
    if(!Number.isInteger(ep)||ep<1||ep>8)return;
    sec=Number.isFinite(+sec)?Math.max(0,+sec):0;
    if(!player.open){close();player.showModal()}
    const url=new URL(location.href);url.hash='';url.searchParams.set('ep',ep);url.searchParams.set('t',Math.floor(sec));
    if(options.full)url.searchParams.set('full','1');else url.searchParams.set('full','0');
    showURL(url);
    window.playerOpen(ep,sec,{sound:window.foley?.enabled ?? false,...options});
    player.scrollTop=0;
 };
 function enterRoom(){
   close();menu(false);
   const url=new URL(location.href);url.hash='sala';showURL(url);
   room.showModal();window.roomStart();
 }
 window.openRoom=enterRoom;
 $$('.launch-room').forEach(a=>a.onclick=e=>{e.preventDefault();enterRoom()});
 function route(){
   close(true);
   const url=new URL(location.href);
   const ep=Number(url.searchParams.get('ep')),sec=Number(url.searchParams.get('t'));
   if(url.hash==='#sala'||url.hash==='#diseccion'||Number.isInteger(ep)&&ep>=1&&ep<=8){
     const fromRoom=['#sala','#diseccion'].includes(url.hash);
     const base=resetURL();
     try{history.replaceState(null,'',base)}catch{}
     if(fromRoom) enterRoom();
     else window.watch(ep,sec,{full:url.searchParams.get('full')==='1'||(!url.searchParams.has('full')&&sec>0),play:true});
   }
 }
 addEventListener('popstate',route);
 $('#start').onclick=()=>window.watch(5,0,{play:true});
 $$('.ep-card').forEach(el=>el.onclick=()=>window.watch(+el.dataset.ep,0,{play:true}));
 $('#return5').onclick=()=>window.watch(5,0,{play:true});
 $('#vote').onclick=()=>window.openVote();
 let revealed=false;
 for(const n of [5,8]){
   const btn=$('#reveal'+n),block=$('#secret'+n),original=btn.innerHTML;
   btn.onclick=()=>{
     block.hidden=!block.hidden;
     btn.setAttribute('aria-expanded',String(!block.hidden));
     btn.innerHTML=block.hidden?original:'Ocultar '+(n===5?'la escena':'la conversación')+icon('cross');
     if(n===8){
       revealed=!block.hidden;
       $('#clue-title').textContent=revealed?'¿Qué pasa si paran los tambores?':'El sonido del túnel';
       $('#dark').hidden=revealed;
       $('#clue-intro').textContent=revealed?'En la puerta, el ruido los altera. En el ritual, el silencio pone a Dani en peligro. ¿Por qué creen que pasa eso?':'En la puerta, alguien pide silencio. En el túnel se escucha algo. ¿Por qué están tan pendientes del sonido?';
     }
   };
 }
 addEventListener('episode8ended',()=>{if(!revealed)$('#reveal8').click()});
 $('#listen7').onclick=()=>window.watch(7,0,{play:true,sound:true});
 $('#listen8').onclick=()=>window.open(window.seriesSources[8].ig,'_blank','noopener,noreferrer');
 $('#idea').onclick=()=>window.theory(revealed?8:7,revealed?0:19);
 route();
})();

;

/* pares.js */
window.pares=[["cocina", 768, 576, 12.0, 48], ["despertar", 848, 480, 24.0, 96], ["suelo", 848, 480, 24.0, 84], ["llamada", 848, 480, 24.0, 86], ["cielo", 480, 360, 12.0, 46], ["mano", 480, 360, 12.0, 41], ["aparicion", 848, 480, 24.0, 105]];

;

/* rodaje.js */
(() => {
 'use strict';
 const items={
    cocina:['La puerta','La iglesia al otro lado.','Fíjate en la puerta de la cocina. Durante el rodaje se veía el cristal. En el episodio, la misma puerta se abre a un campo con una iglesia.',5,57],
    despertar:['El despertar','Del patio al campo.','El actor se tumba sobre las baldosas del patio. Los efectos sustituyen el suelo por hierba y cambian el color de la sudadera.',7,3],
    suelo:['El velo','Bajo la tela.','Sigue los dedos al levantar la tela. Las tablas del salón desaparecen y bajo su cabeza aparece la hierba.',6,20],
    llamada:['La llamada','Un cuarto lleno de sombras.','Mira por encima de su hombro. En el mismo instante, la pared de una habitación da paso al interior de la iglesia.',6,30],
    cielo:['El campo','A cielo abierto.','Sigue la línea del techo hasta que aparezca el cielo. Para seguir el gesto sin interrupciones hemos unido dos fragmentos que el episodio separa con un plano de la iglesia.',6,34],
    mano:['La mano','Una mano sobre la cara.','Pausa cuando los dedos le cubran el ojo. La mano sigue en el mismo sitio, pero el fondo y la luz de la cara cambian.',6,24],
    aparicion:['La aparición','Dos versiones de la aparición.','Las dos versiones ya tienen efectos. Fíjate en los pilares, el color de la camiseta y el lugar por el que asoma la figura del fondo.',null,0,'Versión A','Versión B','Arrastra la línea para comparar dos montajes de la escena, uno a cada lado.','Dos montajes'],
 };
 const get=name=>document.getElementById('fx-'+name),asset=path=>window.assets?.[path]||path;
 const pairs=window.pares.filter(([key])=>items[key]);
 const section=document.getElementById('rodaje');
 if(!pairs.length){section.hidden=true;return}
 // Un único MP4 guarda cada pareja lado a lado. El canvas muestra la misma muestra temporal en los dos lados.
 const clip=get('clip'),screen=get('canvas'),v=get('source'),ctx=screen.getContext('2d',{alpha:false}),wipe=get('wipe'),btn=get('play'),full=get('expand'),r=get('time');
 const pad=n=>String(n).padStart(2,'0');
 let current=-1,w,h,rate,frames,base,visible=false,auto=!matchMedia('(prefers-reduced-motion: reduce)').matches,raf=-1,last=-1,ready=false;
 get('scroll').innerHTML=pairs.map(([key],i)=>`<button class="scene-step" aria-pressed="false"><img src="${asset('media/fx-'+key+'.webp')}" alt="" loading="lazy"><span>${items[key][0]}</span></button>`).join('');
 const tabs=[...get('scroll').children],modes=[...get('mode').children];
 const normalGuide=get('how').textContent;
 function episodeLink(ep,second){
    const button=get('episode'),source=window.seriesSources?.[ep];
    button.hidden=!(source?.full||source?.src);
    if(button.hidden){button.onclick=null;return}
    const label=source.full?'Ver esta escena en el episodio '+pad(ep)+' · 00:'+pad(second):'Ver el avance del episodio '+pad(ep)+' · 4 s';
    button.innerHTML=label+' <svg class="ic"><use href="#arr"/></svg>';
    button.onclick=()=>window.watch(ep,source.full?second:0,{full:!!source.full,play:true});
 }
 function compare(value){
   wipe.value=value;
   split(true);
 }
 modes.forEach(b=>b.onclick=()=>compare(+b.dataset.cut));

 function show(){
    const active=!v.paused;
    btn.setAttribute('aria-label',active?'Pausar':'Reproducir');
    btn.innerHTML=active?'<svg class="ic" viewBox="0 0 24 24"><path d="M8 5v14M16 5v14"/></svg>':'<svg class="ic"><use href="#play"/></svg>';
 }
 function paint(){
    if(!ready||v.readyState<2||v.seeking)return;
    const x=Math.round(w*wipe.valueAsNumber/100);
    if(x>0)ctx.drawImage(v,0,0,x,h,0,0,x,h);
    if(w>x)ctx.drawImage(v,w+x,0,w-x,h,x,0,w-x,h);
    screen.style.opacity=1;
    const t=Math.floor(v.currentTime*rate+.0001);
    r.value=v.currentTime;
    get('clock').textContent=(t/rate).toFixed(2).replace('.',',')+' / '+(frames/rate).toFixed(2).replace('.',',')+' s';
 }
 function loop(){
    cancelAnimationFrame(raf);paint();
    if(!v.paused)raf=requestAnimationFrame(loop);
 }
 function load(){
   if(v.getAttribute('src')===base)return;
   v.preload='auto';v.src=base;v.load();
 }
 function check(){
    if(!visible||document.hidden||document.querySelector('dialog[open]')){v.pause();return}
    load();
    if(auto && v.paused)v.play().catch(()=>show());
 }
 function split(sound=false){
   const value=wipe.valueAsNumber;
   clip.style.setProperty('--pos',value+'%');
   const a=get('label-a'),b=get('label-b');
   wipe.setAttribute('aria-valuetext',Math.round(value)+' % '+a.textContent+', '+(100-Math.round(value))+' % '+b.textContent);
   a.hidden=value<24;b.hidden=value>76;
   get('knob').hidden=value===0||value===100;
   modes.forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.cut===value)));
   paint();
   if(sound&&performance.now()-last>85){last=performance.now();window.foley?.hit('scrub',value/100-.5,.7)}
 }
 function pick(i){
    if(i===current)return;
    const [key,x,y,f,n]=pairs[i],data=items[key];
    const [,title,description,ep,second,left='Sin efectos',right='Con efectos',guide=normalGuide,kicker='Antes y después   /   Efectos visuales']=data;
    current=i;w=x;h=y;rate=f;frames=n;
    tabs.forEach((b,k)=>b.setAttribute('aria-pressed',String(i===k)));
    const rail=get('scroll');
    rail.scrollLeft=tabs[i].offsetLeft-(rail.clientWidth-tabs[i].offsetWidth)/2;
    get('name').textContent=title;
    get('text').textContent=description;
    episodeLink(ep,second);
    get('kicker').textContent=kicker;
    get('how').textContent=guide;
    get('label-a').textContent=left;get('label-b').textContent=right;
    modes[0].textContent=key==='aparicion'?'Solo A':'Solo rodaje';
    modes[2].textContent=key==='aparicion'?'Solo B':'Solo resultado';
    screen.setAttribute('aria-label',data[0]+' · '+left+' a la izquierda y '+right+' a la derecha');
    v.pause();ready=false;
    screen.width=w;screen.height=h;screen.style.opacity=0;
    clip.style.setProperty('--aspect',w/h);get('poster').src=asset('media/fx-'+key+'.webp');
    base=asset('media/fx-'+key+'.mp4');
    wipe.value=key==='cocina'?25:50;split();
    get('notice').textContent='';
    r.max=(frames-1)/rate;r.value=0;
    get('clock').textContent='0,00 / '+(frames/rate).toFixed(2).replace('.',',')+' s';
    show();check();
 }
 v.onloadeddata=()=>{
   if(!v.videoWidth||!v.videoHeight)return;
   // Admite también las copias ligeras de las tomas de rodaje.
   w=screen.width=v.videoWidth/2;h=screen.height=v.videoHeight;
   ready=true;
   if(pairs[current][0]==='cocina'&&v.paused)v.currentTime=3.3334;
   paint();
 };
 v.onseeked=paint;v.onplay=()=>{show();loop()};
 v.onpause=()=>{show();cancelAnimationFrame(raf);paint()};
 v.onerror=()=>{get('notice').textContent='No se pudo leer este par de vídeos en el navegador.'};
 v.muted=true;v.loop=true;v.playsInline=true;
 tabs.forEach((el,i)=>el.onclick=()=>pick(i));
 wipe.oninput=()=>split(true);
 const move=t=>{
   load();auto=false;v.pause();
   v.currentTime=Math.max(0,Math.min((frames-1)/rate,t));
   paint();
 };
 r.oninput=()=>move(r.valueAsNumber);
 btn.onclick=()=>{auto=v.paused;if(auto){load();v.play().catch(show)}else v.pause()};
 full.onclick=async()=>{
    if(document.fullscreenElement){await document.exitFullscreen();return}
    if(section.classList.contains('expanded')){section.classList.remove('expanded');return}
    if(section.requestFullscreen)try{await section.requestFullscreen();return}catch{}
    section.classList.add('expanded');
 };
 document.addEventListener('keydown',e=>{if(e.key==='Escape')section.classList.remove('expanded')});
 window.showFX=key=>{
    const i=pairs.findIndex(([id])=>id===key);
    if(i<0)return false;
    pick(i);compare(key==='cocina'?25:50);
    window.goToSection('rodaje');
    return true;
 };
 addEventListener('playersource',()=>{
    const data=items[pairs[current][0]];
    episodeLink(data[3],data[4]);
 });
 pick(0);
 new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;check()},{threshold:.03}).observe(get('lens'));
 new MutationObserver(check).observe(document.body,{attributes:true,attributeFilter:['open'],subtree:true});
 document.addEventListener('visibilitychange',check);
})();
