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
     const width=w/h<.95?Math.min(w*1.25,h*1.28):Math.min(w*1.06,h*1.99);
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

/* room3d/rear.js */
/* Cámara del reverso. Los mapas guardan (1/z − 1/5,5) / (1/3 − 1/5,5),
   calculado en Cycles con la misma óptica que el color. El HTML de fondo
   sigue siendo la alternativa si el dispositivo no admite WebGL 2. */
(() => {
  'use strict';
  const vertex = `#version 300 es
    precision highp float;
    out vec2 uv;
    void main() {
      vec2 p = vec2(gl_VertexID == 1 ? 2. : 0., gl_VertexID == 2 ? 2. : 0.);
      gl_Position = vec4(p * 2. - 1., 0., 1.);
      uv = vec2(p.x, 1. - p.y);
    }`;
  const fragment = `#version 300 es
    precision highp float;
    in vec2 uv;
    out vec4 rgb;
    uniform sampler2D photograph;
    uniform sampler2D depth;
    uniform sampler2D emptyHook;
    uniform bool found;
    uniform vec2 shift;
    vec2 photographUV(vec2 p) {
      // Proyección inversa de una traslación XY respecto al plano de la pared.
      // El borde exterior se ancla gradualmente para no estirar el decorado.
      vec2 edge = min(p, 1. - p);
      vec2 d = shift * smoothstep(vec2(0.), vec2(.036, .064), edge);
      float z0 = texture(depth, p).r;
      float z1 = texture(depth, p + z0 * d).r;
      float z2 = texture(depth, p + z1 * d).r;
      float z = mix(z2, (z1 + z2) * .5, smoothstep(.012,.065,abs(z1-z2)));
      // Si dos puntos se proyectan sobre el mismo píxel, prevalece el más cercano.
      float nearer = texture(depth, p + d * min(1.,z + .34)).r;
      float test = texture(depth, p + d * nearer).r;
      if (nearer > z && abs(nearer-test) < .024) z = test;
      return p + z * d;
    }
    void main() {
      vec2 p = photographUV(uv);
      vec3 color = texture(photograph,p).rgb;
      if (found) {
        // Mismo plano de cámara, misma iluminación, gancho sin llave.
        vec2 q = p * vec2(1920.,1080.) - vec2(1200.,304.);
        vec2 edge = min(q, vec2(94.,132.)-q);
        float mask = smoothstep(0.,6.,min(edge.x,edge.y));
        if(mask > 0.) color = mix(color,texture(emptyHook,q/vec2(94.,132.)).rgb,mask);
      }
      rgb = vec4(color,1.);
    }`;
  const unit = n => Number.isFinite(n) ? Math.min(1, Math.max(-1, n)) : 0;
  window.rearLens = function rearLens(canvas, asset) {
    canvas.style.opacity = '0';
    const paths = ['reverso.webp','reverso-z.webp','abierto.webp','abierto-z.webp','sin-llave.webp'];
    const cache = new Map();
    let gl = null, program, shift, found, active = false, failed = false, lost = false;
    let open = false, key = false, x = 0, y = 0, frame = 0;
    let shown = '';
    function hide() {
      shown = '';
      canvas.style.opacity = '0';
    }
    function stop() {
      active = false;
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      hide();
    }
    function release() {
      if (gl && !lost) {
        for (const t of cache.values()) if (t.texture) gl.deleteTexture(t.texture);
        if (program) gl.deleteProgram(program);
      }
      cache.clear();
      program = null;
    }
    function fail() {
      failed = true;
      stop();
      release();
    }
    function contextLost(e) {
      e.preventDefault();
      lost = true;
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      hide();
      release();
    }
    function contextRestored() {
      lost = false;
      if (active) paint(open,key,x,y);
    }
    canvas.addEventListener('webglcontextlost',contextLost);
    canvas.addEventListener('webglcontextrestored',contextRestored);
    function init() {
      gl = canvas.getContext('webgl2',{
        alpha:false, depth:false, stencil:false, antialias:false,
        preserveDrawingBuffer:false, powerPreference:'low-power'
      });
      if (!gl) return false;
      program = gl.createProgram();
      for (const [type, source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]) {
        const shader = gl.createShader(type);
        gl.shaderSource(shader,source);
        gl.compileShader(shader);
        gl.attachShader(program,shader);
        gl.deleteShader(shader);
      }
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program,gl.LINK_STATUS)) return false;
      gl.useProgram(program);
      gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
      shift = gl.getUniformLocation(program,'shift');
      found = gl.getUniformLocation(program,'found');
      ['photograph','depth','emptyHook'].forEach((name,i) => {
        gl.uniform1i(gl.getUniformLocation(program,name),i);
      });
      return true;
    }
    function image(i) {
      let item = cache.get(i);
      if (item) return item.texture;
      item = {texture:null};
      cache.set(i,item);
      const img = new Image();
      img.onload = () => {
        if (lost || failed || cache.get(i) !== item) return;
        try {
          const t = gl.createTexture();
          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D,t);
          gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
          gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
          if (gl.getError() !== gl.NO_ERROR) { gl.deleteTexture(t); fail(); return; }
          item.texture = t;
          schedule();
        } catch { fail(); }
      };
      img.onerror = () => { if (cache.get(i) === item) item.error = true; };
      img.src = asset(paths[i]);
      return null;
    }
    function schedule() {
      if (active && !lost && !failed && !frame) frame = requestAnimationFrame(draw);
    }
    function draw() {
      frame = 0;
      if (!active || lost || failed) return;
      try {
        const index = open ? 2 : 0;
        const color = image(index), z = image(index+1), patch = key ? image(4) : color;
        if (!color || !z || !patch) { hide(); return; }
        // El tamaño CSS lo proporciona la escena, siempre con proporción 16:9.
        const factor = Math.min(2,window.devicePixelRatio || 1);
        const width = Math.min(1920, Math.max(640,Math.round((canvas.clientWidth || 1920)*factor/16)*16));
        const height = width * 9 / 16;
        const signature = [open,key,x,y,width].join('/');
        if (signature === shown && canvas.width === width && canvas.height === height) return;
        if (canvas.width !== width || canvas.height !== height) {
          canvas.width = width;
          canvas.height = height;
        }
        gl.viewport(0,0,width,height);
        [color,z,patch].forEach((texture,i) => {
          gl.activeTexture(gl.TEXTURE0+i);
          gl.bindTexture(gl.TEXTURE_2D,texture);
        });
        gl.uniform2f(shift,9*x/1920,6*y/1080);
        gl.uniform1i(found,key ? 1 : 0);
        gl.drawArrays(gl.TRIANGLES,0,3);
        if (!shown && gl.getError() !== gl.NO_ERROR) { fail(); return; }
        shown = signature;
        canvas.style.opacity = '1';
      } catch { fail(); }
    }
    function paint(isOpen,hasKey,u,v) {
      if (failed) return;
      if (open !== !!isOpen || key !== !!hasKey) hide();
      open = !!isOpen;
      key = !!hasKey;
      x = unit(u);
      y = unit(v);
      active = true;
      if (lost) return;
      try {
        if (!program && !init()) { fail(); return; }
        schedule();
      } catch { fail(); }
    }
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(schedule) : null;
    observer?.observe(canvas);
    return {
      paint, stop,
      dispose() {
        observer?.disconnect();
        canvas.removeEventListener('webglcontextlost',contextLost);
        canvas.removeEventListener('webglcontextrestored',contextRestored);
        fail();
      }
    };
  };
})();

;

/* noche.js */
/* Investigación en la pared de enfrente. Las coordenadas se refieren al encuadre de Blender. */
(()=>{
'use strict';
window.createNight=(room,{get,save,go,play})=>{
 const asset=p=>window.assets?.[p]||p;
 const sound=(kind,pan=0)=>window.foley?.hit(kind,pan);
 const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const scene=document.createElement('section');
 scene.id='night';scene.hidden=true;scene.setAttribute('aria-label','La puerta y el armario');
 const spots=[
   ['cabinet','El archivador',.115,.396,.145,.32],
   ['photo','La foto de la silla',.308,.595,.087,.104],
   ['door','Llamar a la puerta',.520,.420,.148,.48],
   ['key','Coger la llave',.65,.341,.06,.114],
   ['wardrobe','Abrir el armario',.825,.436,.19,.52],
   ['box','La caja de la ballena',.823,.41,.154,.115],
   ['reels','Las bobinas',.82,.285,.148,.088],
   ['cross','La cruz caída',.505,.867,.18,.108],
   ['paper','Las hojas del suelo',.715,.877,.108,.094]
 ];
 const whale='<svg class="n-whale" viewBox="0 0 320 236" aria-hidden="true"><use href="#tail"/></svg>';
 const icon=d=>'<svg class="ic" aria-hidden="true" viewBox="0 0 24 24"><path d="'+d+'"/></svg>';
 const left=icon('M15 5l-7 7 7 7'),right=icon('M9 5l7 7-7 7');
 const lamp=icon('M3 4h11v4l-3 5v8H6v-8L3 8zM3 8h11m-8 5h5m8-6 2-1m-2 5h3m-3 4 2 1');
 scene.innerHTML=`
   <div class="n-vista"><div class="n-plane">
    <img alt="" class="n-bg" draggable="false"><img alt="" class="n-patch" hidden draggable="false">
    <canvas class="n-depth" aria-hidden="true"></canvas>
    <div class="n-beam"></div><div class="n-crack"></div>
    ${spots.map(([k,label,x,y,w,h])=>`<button data-night="${k}" class="n-spot" aria-label="${label}" style="left:${x*100}%;top:${y*100}%;width:${w*100}%;height:${h*100}%"><i></i><span>${label}</span></button>`).join('')}
   </div></div>
   <div class="n-hud">
    <div class="n-status"><button data-night="left" class="n-pan" aria-label="Mirar a la izquierda">${left}</button>
    <span role="status"></span><button data-night="right" class="n-pan" aria-label="Mirar a la derecha">${right}</button></div>
    <div class="n-actions"><button data-night="return">${icon('M7 3 2 8l5 5M3 8h11a6 6 0 1 1 0 12h-2')}Escritorio</button>
    <button data-night="light" aria-pressed="true" aria-label="Linterna" title="Linterna">${lamp}<span>Linterna</span></button>
    <button data-night="hint">${icon('M9 18h6m-5 3h4M8 15c0-3-3-3-3-7a7 7 0 0 1 14 0c0 4-3 4-3 7z')}<span>Una pista</span></button></div>
   </div>
   <div class="n-detail" hidden><div class="n-paper" role="group" aria-labelledby="n-name"></div></div>`;
 room.append(scene);
 const q=s=>scene.querySelector(s), b=k=>q('[data-night="'+k+'"]');
 const bg=q('.n-bg'),patch=q('.n-patch'),vista=q('.n-vista'),plane=q('.n-plane'),card=q('.n-detail'),sheet=q('.n-paper');
 let lens,active=false,lit=true,center=.5,overflow=0,beam=[.5,.57],drag=null,dist=0;
 let run=0,opening=false,knocks=0,last=0,backTo='',ready=false,focusTimer;
 const files={};
 function prepare(){
   if(ready)return;
   ready=true;
   for(const name of ['reverso','abierto','giro1','giro2','giro3','giro4','sin-llave']){
     const img=new Image();img.src=asset(name+'.webp');files[name]=img;
   }
   patch.src=files['sin-llave'].src;
   lens=window.rearLens?.(q('canvas'),asset);
 }
 function say(t){q('.n-status span').textContent=t}
 function counts(){return ['cross','photo','key','tape'].filter(k=>get()[k]).length}
 function summary(){
   const s=get();
   if(s.answered)return 'El armario · La puerta ha respondido a los tres golpes.';
   if(!counts())return 'En la oscuridad puedes darte la vuelta. Hay algo en el suelo.';
   return 'Al otro lado · '+[s.cross&&'Cruz',s.photo&&'Foto',s.key&&'Llave',s.tape&&'Cinta 00'].filter(Boolean).join(' · ');
 }
 function update(){
   const s=get();
   for(const [k] of spots){
     const el=b(k);
     el.hidden= k==='wardrobe'?!!s.open:['reels','box'].includes(k)?!s.open:k==='key'?!!s.key:false;
     el.classList.toggle('picked',!!s[k]||k==='box'&&!!s.tape||k==='door'&&!!s.answered);
     el.classList.remove('lit');
   }
   bg.src=files[s.open?'abierto':'reverso'].src;
   patch.hidden=!s.key;
   b('light').setAttribute('aria-pressed',String(lit));
   scene.classList.toggle('flash',lit);
   scene.classList.toggle('warm',!!window.bwCandle?.isLit());
   scene.classList.toggle('answered',!!s.answered);
   aim(...beam);
 }
 function aim(x,y){
   beam=[clamp(x,0,1),clamp(y,0,1)];
   plane.style.setProperty('--beam-x',beam[0]*100+'%');plane.style.setProperty('--beam-y',beam[1]*100+'%');
   if(opening||!active)return;
   lens?.paint(!!get().open,!!get().key,reduced.matches?0:beam[0]*2-1,reduced.matches?0:beam[1]*2-1);
 }
 function pan(x,transition=true){
   const w=plane.offsetWidth;
   const lim=overflow/(w||1);
   center=clamp(x,.5-lim,.5+lim);
   plane.style.transition=transition&&!reduced.matches?'left .44s cubic-bezier(.15,.83,.3,1)':'none';
   plane.style.left=(vista.clientWidth/2-center*w)+'px';
   b('left').disabled=center<=.5-lim+.001;
   b('right').disabled=center>=.5+lim-.001;
 }
 function resize(){
   if(!active)return;
   const H=room.clientHeight,W=room.clientWidth,short=H<500;
   const available=H-(short?78:121);
   const width=Math.round(Math.min(W*2.7,Math.max(Math.min(W,H*1.72),available*16/9)));
   plane.style.width=width+'px';
   overflow=Math.max(0,(width-W)/2);
   scene.classList.toggle('wide-scene',overflow>7);
   pan(center,false);aim(...beam);
 }
 function show(on){
   if(on===active)return;
   run++;opening=false;drag=null;dist=0;knocks=0;
   clearTimeout(focusTimer);active=on;scene.hidden=!on;
   card.hidden=true;vista.inert=q('.n-hud').inert=false;
   scene.classList.remove('opening','knock');
   if(!on){lens?.stop();return}
   prepare();center=.5;beam=[.505,.71];
   update();resize();
   say(get().answered?'Tres golpes desde el otro lado.':get().seen?'Devuelve los golpes en la puerta.':get().open?'Busca la ballena dentro del armario.':overflow>7?'Desliza para mirar a ambos lados.':'Hay algo en el suelo.');
   if(!reduced.matches)vista.animate([{opacity:0,transform:'perspective(900px) rotateY(-12deg) translateX(6%) scale(1.13)'},{opacity:1,transform:'none'}],{duration:610,easing:'cubic-bezier(.18,.72,.24,1)'});
   sound('next',.47);
 }
 function back(){
   if(!active||card.hidden)return false;
   card.hidden=true;
   vista.inert=q('.n-hud').inert=false;
   const target=b(backTo);
   if(target&&!target.hidden)target.focus({preventScroll:true});
   else b('hint').focus({preventScroll:true});
   return true;
 }
 function note(title,body,more='',pic=''){
   card.hidden=false;vista.inert=q('.n-hud').inert=true;
   sheet.innerHTML=`<button data-night="close" aria-label="Cerrar la pista">${icon('M5 5l14 14m0-14L5 19')}</button>${pic}<div class="n-copy"><small>BLUEWHALE &nbsp; / &nbsp; ${counts()} DE 4</small><h3 id="n-name">${title}</h3><p>${body}</p><button class="n-go" data-night="${more[0]||'close'}">${more[1]||'Seguir buscando'}${right}</button></div>`;
   if(!reduced.matches)sheet.animate([{opacity:0,transform:'translateY(12px) rotate(-1deg)'},{opacity:1,transform:'none'}],{duration:270,easing:'ease-out'});
   q('.n-go').focus({preventScroll:true});
 }
 function point(k,msg){
   clearTimeout(focusTimer);
   q('.n-spot.lit')?.classList.remove('lit');
   const [,,x,y]=spots.find(a=>a[0]===k);
   pan(x);aim(x,y);
   const button=b(k);
   button.classList.add('lit');
   focusTimer=setTimeout(()=>button.classList.remove('lit'),6500);
   say(msg);
 }
 function hint(){
   const s=get();
   if(!s.cross)return point('cross','Mira la cruz del suelo.');
   if(!s.photo)return point('photo','Dale la vuelta a la foto de la silla.');
   if(!s.key)return point('key','Busca un brillo en la pared.');
   if(!s.open)return point('wardrobe','Prueba la llave en el armario.');
   if(!s.tape||!s.seen)return point('box','Abre la caja y mira la cinta hasta el final.');
   if(!s.answered)return point('door','Da tres golpes seguidos en la puerta.');
   point('box','Has resuelto el misterio de la cinta 00.');
 }
 async function open(){
   if(opening)return;
   const id=run;
   opening=true;
   const s=get();
   sound('unlock',.6);
   pan(.81);aim(.825,.41);
   lens?.stop();scene.classList.add('opening');say('La llave gira.');
   if(!reduced.matches)for(let i=1;i<=4;i++){
     await new Promise(resolve=>setTimeout(resolve,i===1?150:115));
     if(run!==id)return;
     bg.src=files['giro'+i].src;
   }
   await new Promise(resolve=>setTimeout(resolve,reduced.matches?0:130));
   if(run!==id)return;
   opening=false;scene.classList.remove('opening');s.open=true;save();update();say('Hay una caja entre las bobinas y las cintas.');
   b('box').focus({preventScroll:true});
 }
 function knock(){
   const s=get(),now=performance.now();
   if(now-last>2500)knocks=0;
   last=now;knocks++;sound('knock');
   if(!reduced.matches)q('.n-crack').animate([{opacity:1},{opacity:.2},{opacity:1}],{duration:260});
   if(s.answered||!s.seen){say(s.answered?'La puerta vuelve a quedarse en silencio.':'La puerta está cerrada. Parece que alguien escucha.');return}
   if(knocks<3){say(knocks===1?'Un golpe…':'Dos golpes…');return}
   s.answered=true;save();sound('answer',-.31);scene.classList.add('answered');
   say('Tres golpes de vuelta.');
   if(!reduced.matches)q('.n-crack').animate([1,0,1,0,1,0].map(opacity=>({opacity})),{duration:1240});
   const id=run;
   setTimeout(()=>{if(active&&id===run&&card.hidden){backTo='door';note('Hay alguien ahí.','Te contestan desde el pasillo. En la etiqueta de la cinta, bajo el polvo, se lee «Cámara 00 · Interior del armario». ¿Quién la puso ahí?',['return','Volver al escritorio'],whale)}},1250);
 }
 function examine(k){
   const s=get();
   if(k==='close')return back();
   if(k==='return')return go('desk');
   if(k==='play')return play();
   if(k==='light'){lit=!lit;update();sound('lamp');say(lit?'Linterna encendida.':'Linterna apagada.');return}
   if(k==='left'||k==='right'){pan(center+(k==='left'?-1:1)*.76*vista.clientWidth/plane.offsetWidth);aim(center,.5);sound('next');return}
   if(opening)return;
   if(k==='hint'){sound('paper');hint();return}
   if(k!=='flip')backTo=k;
   if(k==='door')return knock();
   if(k==='wardrobe'&&s.key)return open();
   if(k==='wardrobe'){sound('locked',.64);return note('Está cerrado.','Hay arañazos alrededor de la cerradura. Busca una llave de latón.')}
   if(k==='key'){
     s.key=true;save();update();sound('box',.26);say('Has recogido la llave.');
     return note('Una llave de latón','En la anilla cuelga una etiqueta. Alguien ha tachado «puerta» y ha escrito «armario» encima.');
   }
   if(k==='box'){
     if(!s.cross||!s.photo){sound('locked');return note(s.cross||s.photo?'Falta una marca':'Faltan dos marcas',s.cross?'Dale la vuelta a la fotografía de la silla.':s.photo?'Busca la cruz del suelo.':'La tapa tiene dos huecos, uno en forma de cruz y otro del tamaño de una foto.')}
     s.tape=true;save();update();sound('reveal');say('Cinta 00 recuperada.');
     return note('Desde dentro','Una cinta sin fecha. Bajo el número 00, alguien ha escrito «Si llaman, contesta».',['play','Reproducir la cinta 00'],whale);
   }
   sound('paper');
   if(k==='cross'){
      s.cross=true;save();update();say('Cruz encontrada.');
      return note('La cruz caída','Al darle la vuelta descubres una inscripción bajo el barniz. «Dejé la iglesia en la silla».');
   }
   if(k==='photo')return note('El campanario','La misma iglesia de la cinta. Hay algo escrito al dorso.',['flip','Girar la foto'],'<img class="n-print" alt="La iglesia del episodio 03" src="'+asset('media/iglesia.webp')+'">');
   if(k==='flip'){
      s.photo=true;save();update();say('La fotografía lleva el sello de la ballena.');
      return note('Al dorso','«La llave cuelga entre las dos puertas. Guarda esta foto. La necesitarás para abrir la caja».','',whale);
   }
   if(k==='paper')return note('Una hoja arrancada','«No contestes hasta haber visto la cinta entera. Da tantos golpes como oigas».');
   if(k==='reels')return note('Las bobinas','Las tres están vacías. Hay una marca rectangular en el polvo de la balda de abajo.');
   if(k==='cabinet')return note('Ficha de préstamo','N.º 00. Formato VHS. Ubicación original desconocida. Última anotación a lápiz, «Devuelta a la caja de la ballena».');
 }
 scene.addEventListener('click',e=>{
   if(dist>7&&e.detail&&vista.contains(e.target)){dist=0;return}
   const el=e.target.closest('[data-night]');
   if(el)examine(el.dataset.night);
   else if(e.target===card)back();
 });
 vista.addEventListener('pointerdown',e=>{
   if(!e.isPrimary||e.button!==0)return;
   drag={x:e.clientX,y:e.clientY,id:e.pointerId,from:center};dist=0;
 });
 vista.addEventListener('pointermove',e=>{
   if(!e.isPrimary)return;
   if(drag&&e.pointerId===drag.id){
     const dx=e.clientX-drag.x;dist=Math.max(dist,Math.hypot(dx,e.clientY-drag.y));
     if(dist>7){vista.setPointerCapture?.(drag.id);pan(drag.from-dx/plane.offsetWidth,false)}
   }
   const r=plane.getBoundingClientRect();
   aim((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height);
 });
 for(const type of ['pointerup','pointercancel'])vista.addEventListener(type,()=>{drag=null});
 vista.addEventListener('focusin',e=>{
   const item=spots.find(([k])=>e.target===b(k));if(!item)return;
   const r=e.target.getBoundingClientRect();
   if(r.left<0||r.right>vista.clientWidth)pan(item[2]);
   aim(item[2],item[3]);
 });
 room.addEventListener('keydown',e=>{
   if(!active||!card.hidden||!['ArrowRight','ArrowLeft'].includes(e.key))return;
   e.preventDefault();examine(e.key==='ArrowRight'?'right':'left');
 });
 return {show,resize,summary,back};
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
 const labels=['La cámara','La puerta','El túnel','El observador','Desde dentro'];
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
  ['wood',54,85,'Pintar o rayar la mesa',11,8]
 ];
 const tabs={desk:'Sala',film:'Cintas',draw:'Pintar',book:'Pistas',lock:'Caja'};
 const key='bw.sala.1';
 const empty=()=>({found:[],solved:[],open:false,dark:false,seen:false,night:{}});
 let state=empty(),view='desk',selected=0,last='desk',muted=true;
 const foley=window.foley;
 let lastMessage='', digits=[0,0,0], hint=false, failed=false, serial=0;
 try{
   const stored=JSON.parse(localStorage.getItem(key));
   if(Array.isArray(stored?.found)&&Array.isArray(stored?.solved))state={...state,...stored};
 }catch{}
 const save=()=>{try{localStorage.setItem(key,JSON.stringify(state))}catch{}};
 const remember=(arr,n)=>{if(!arr.includes(n)){arr.push(n);save()}};
 const found=n=>state.found.includes(n);
 const solved=n=>state.solved.includes(n);
 const total=()=>state.solved.length;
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
    <video id="g-video" playsinline muted preload="none" aria-label="Grabación del juego"></video>
    <div class="g-scan"></div>
    <div id="g-osd"></div><div id="g-detection"></div>
    <div id="g-digit" hidden></div>
   </div>
   <div id="g-whiteboard" aria-hidden="true"><i class="enamel"></i><img alt="" hidden></div>
   <img id="g-woodmarks" alt="" hidden>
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
 const night=window.createNight(room,{get:()=>state.night,save,go,play:()=>openTape(5)});
 const live=window.createLiveRoom?.(room);
 const advance=$('#g-advance'), heading=$('#g-heading');
 const setText=(node,val)=>{if(node.textContent!==val)node.textContent=val};
 let videoFrame=0;
 function sound(on){
   muted=!on;video.muted=muted||!room.open;
   const b=$('[data-do="mute"]');b.innerHTML=ic(on?'sound':'mute');b.title=on?'Silenciar':'Activar sonido';b.setAttribute('aria-label',b.title);b.setAttribute('aria-pressed',String(on));
 }
 window.addEventListener('foleychange',()=>sound(foley.enabled));
 sound(false);
 function light(){
   room.classList.toggle('dark',state.dark);
   $('#g-turn').innerHTML=state.dark?'<svg class="ic" viewBox="0 0 24 24"><path d="M7 6 2 11l5 5M3 11h12a6 6 0 0 1 0 12"/></svg>Darte la vuelta':ic('lamp')+'Apagar la lámpara';
   live?.light(state.dark);
   $('.g-lamp').setAttribute('aria-label',state.dark?'Encender la lámpara':'Apagar la lámpara');
   $('.g-lamp span').textContent=$('.g-lamp').getAttribute('aria-label');
   $('#g-lightcode').hidden=!state.dark||view!=='desk';
 }
 function refresh(){
   $('#g-progress').innerHTML=ic('book')+' '+total()+' / 3 <span>pistas</span>';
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
   if(view==='rear'){live?.stop();night.resize();return}
   const W=room.clientWidth,H=room.clientHeight, portrait=W/H<.95;
   const top=$('.g-top').getBoundingClientRect().bottom;
   const dock=$('.g-dock').getBoundingClientRect().top;
   room.classList.toggle('portrait',portrait);
   let w=portrait?Math.min(W*1.25,H*1.28):Math.min(W*1.06,H*1.99),h=w*.56273;
   let zoom=1, x=.5,y=.5,cx=W/2,cy=(top+dock)/2-(portrait?27:18);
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
     const pos=({draw:[.765,.19,2.38],book:[.769,.20,2.05],lock:[.741,.669,2.64],film:[.5,.605,1.58],help:[.5,.46,1.12]})[view];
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
   return labels.map((label,j)=>{
     let i=j+1,visible=found(i)||i===4&&state.open||i===5&&state.night.tape;
     if(i===5)return visible?`<button class="g-entry zero" data-do="t5">${ic("film")}<span><b>00 &nbsp;${label}</b><small>Reproducir</small></span>${ic('play')}</button>`:'';
     if(!visible&&i===4&&!state.open)return '';
     return `<button class="g-entry" data-do="${visible?'t'+i:'find'+i}"><img src="${window.assets?.['vhs'+i+'.webp']||('vhs'+i+'.webp')}" alt=""><span><b>${pad(i)} &nbsp;${label}</b><small>${visible?solved(i)?'Pista recuperada':'Reproducir': ['Busca junto a la taza','Busca debajo de la caja','Busca sobre el archivo'][j]}</small></span>${ic(visible?'play':'next')}</button>`;
   }).join('');
 }
 function book(){
    page('Tablero de pistas',`<p>Alguien dejó tres espacios en blanco. La caja se abre con los números de las cintas en orden.</p><div class="g-evidence">${centers.map((t,i)=>`<button data-do="${(found(i+1)?'t':'find')+(i+1)}"><span>0${i+1}<br>${labels[i]}</span><strong>${solved(i+1)?code[i]:'?'}</strong><small>${solved(i+1)?clock(t):found(i+1)?'Revisar':'Buscar'}</small></button>`).join('')}</div>
    <p>${state.dark?'Con la lámpara apagada, el cristal revela los segundos exactos. Busca cada señal y ajusta el tracking.':'Hay algo escrito en el cristal. Prueba a apagar la lámpara.'}</p>
    <p>${night.summary()}</p>${action('reverse','Explorar detrás de ti')}
    ${action(total()===3?'lock':'draw',total()===3?'Ir a la caja':'Dibujar una teoría')}`);
 }
 function safe(){
    if(state.open){
      page('La cuarta cinta',`<p>En el fondo de la caja hay una grabación sin fecha. Reconoces el lugar.</p><button class="g-reward" data-do="t4"><img src="vhs4.webp" alt="Cinta 04"></button>${action('t4','Reproducir la cinta 04')}`);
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
    <li>Apaga la lámpara y pulsa «Darte la vuelta». Arrastra para explorar. Fíjate en lo que hay en el suelo. La vela te ayudará a ver mejor.</li></ol>
    <p>Las grabaciones se crearon para el juego. La partida se guarda en este navegador.</p>
    ${action('resume','Volver')} <button class="g-link" data-do="reset">Reiniciar partida</button>`);
 }
 function desk(){
    const text=lastMessage||(state.open?'La cuarta cinta está en la caja.':total()===3?'Ya tienes los tres números. Abre la caja.':state.dark?'En el cristal se ven tres tiempos. Toca el monitor.':total()===2?'Sigue investigando. Falta un número.':total()?'Sigue investigando. Faltan dos números.':'Busca tres cintas para abrir la caja.');
    setText($('#g-mission'),text);lastMessage='';
    $('#g-inventory').innerHTML=labels.slice(0,3).map((label,i)=>`<button data-do="${(found(i+1)?'t':'find')+(i+1)}">${ic(solved(i+1)?'check':'film')} ${pad(i+1)}</button>`).join('');
 }
 function go(to,src=null,instant=false){
   const prev=view;
   if(!instant)foley?.move(to,prev);
   if(prev==='watch')video.pause();
   $('#g-insert').hidden=true;
   if(to==='help'&&prev!=='help')last=prev;
   view=to;
   room.dataset.view=view;
   night.show(view==='rear');
   if(prev==='rear'&&view==='desk'&&!reduced.matches) $('.g-world').animate([{opacity:0,transform:'scale(1.09) translateX(-3%)'},{opacity:1,transform:'none'}],{duration:480,easing:'ease-out'});
   $('.g-intro').hidden=view!=='desk';
   $('.g-hotspots').hidden=view!=='desk';
   $('#g-post').disabled=view!=='desk';
   $('#g-controls').hidden=view!=='watch';
   $('#g-screen').hidden=view!=='watch';
   $('#g-led').hidden=view!=='watch';
   $('#g-board').hidden=view!=='draw';
   panel.hidden=['watch','draw','desk','rear'].includes(view);
   heading.textContent=view==='watch'?(selected===5?'00':pad(selected))+'  /  '+labels[selected-1]:({desk:'Sala de cintas',rear:'Al otro lado',draw:'Marcadores',film:'Cintas',book:'Pistas',lock:'Caja',help:'Ayuda'})[view];
   $$('.g-dock button').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.do===(view==='watch'?'film':view))));
   $$('.g-spot').forEach(el=>el.classList.remove('suggest'));
   refresh();
   if(to==='desk')desk();
   if(to==='draw')window.initBoard($('#g-board'),src||'whiteboard');
   if(to==='film')page('Cintas del juego',`<p>${state.dark?'Segundos del cristal · 02,5 / 05,5 / 03,8':'Explora el escritorio para encontrarlas.'}</p><div class="g-files">${collection()}</div>`);
   if(to==='book')book();
   if(to==='lock')safe();
   if(to==='help')help();
   if(to==='watch'&&!src)render();
   layout(instant);
   if(view==='rear'||!room.contains(document.activeElement)||document.activeElement?.closest('[hidden]')||document.activeElement===document.body) $(view==='desk'?'.g-dock [data-do="desk"]':'[data-do="home"]').focus({preventScroll:true});
 }
 function find(i){
   lastMessage=['Junto a la taza hay una cinta.','Mira los papeles debajo de la caja.','Revisa la pila sobre las cajas de archivo.'][i-1];
   go('desk');const b=$('.g-t'+i);b.classList.add('suggest');b.focus({preventScroll:true});
   live?.focus(i);
 }
 const movieCache={};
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
    if(n===4&&!state.open||n===5&&!state.night.tape)return;
    const run=++serial;
    selected=n;remember(state.found,n);failed=false;hint=false;
    const reward=n>=4;
    $('.g-track').hidden=reward;
    track.value=solved(n)?dials[n-1]:50;
    $('#g-zone').hidden=reward;
    $('#g-zone').style.left=((centers[n-1]||0)-1)*100/7.9+'%';
    video.pause();video.loop=!reward;video.muted=muted;
    const insert=view==='desk'&&!reward;
    video.setAttribute('aria-label','Grabación del juego · '+labels[n-1]);
    $('#g-video').style.opacity=0;
    go('watch',true);
    if(insert)slideIn(n);
    foley?.tape(n,insert&&!reduced.matches&&!!stage.animate);
    function loadMovie(src){
      if(serial!==run||!room.open)return;
      video.src=src;video.load();render();
      if(view==='watch')play();
    }
    const fileIndex=n===5?0:n,filename='juego'+fileIndex+'.mp4';
    if(movieCache[n])loadMovie(movieCache[n]);
    else if(window.films?.[fileIndex]||location.protocol==='file:')loadMovie(window.films?.[fileIndex]||filename);
    else fetch(filename).then(res=>{if(!res.ok)throw Error();return res.blob()}).then(b=>{
      movieCache[n]=URL.createObjectURL(b);loadMovie(movieCache[n]);
    }).catch(()=>loadMovie(filename));
 }
 function play(){
   if(video.ended)video.currentTime=0;
   video.play().catch(()=>{render()});
 }
 function toggle(){
   foley?.hit(video.paused?'play':'pause',-.07);
   video.paused?play():video.pause();
 }
 function seek(t){
   video.pause();
   if(video.readyState)video.currentTime=Math.max(0,Math.min(7.9,t));
   render();
 }
 function render(){
    if(view!=='watch'||!selected||!room.open)return;
    const i=selected-1,t=video.currentTime||0;
    setText($('#g-led'),'00:00:'+pad(Math.floor(t)));
    const paused=video.paused,secret=selected>=4;
    const inZone=!secret&&Math.abs(t-centers[i])<=1.001;
    const dist=dials[i]-Number(track.value);
    const good=Math.abs(dist)<=4;
    const result=paused&&inZone&&good;
    const was=solved(selected);
    if(!was&&result&&video.readyState>1&&!failed){
       remember(state.solved,selected);refresh();foley?.hit('signal');
    }
    const foundDigit=solved(selected);
    const osd=video.ended?'END':paused?'II PAUSE':'▶ PLAY';
    setText($('#g-osd'),osd+'   00:'+clock(t));
    const b=$('[data-do="play"]'),name=paused?'Reproducir':'Pausar';
    if(b.title!==name){b.title=name;b.setAttribute('aria-label',name);b.innerHTML=ic(paused?'play':'pause')}
    time.value=t;setText($('#g-code'),clock(t));
    setText($('#g-detection'),!secret&&inZone&&!result?'SEÑAL':'');
    $('#g-screen').classList.toggle('signal',inZone&&!good);
    $('#g-digit').hidden=!result;
    if(result)setText($('#g-digit'),String(code[i]));
    setText($('#g-meter'),inZone?(good?'OK':(dist>0?'→ ':'← ')+Math.round(100-Math.abs(dist))+'%'):'—');
    track.setAttribute('aria-valuetext',!inZone?'Busca la señal':good?'Señal alineada':dist>0?'Hacia la derecha':'Hacia la izquierda');
    let text='',next='hint',label='Ayuda';
    if(failed){
      text='No se pudo abrir la grabación. Comprueba el archivo y vuelve a intentarlo.';
      next='t'+selected;label='Reintentar';
    }else if(selected===5){
      if(t>=6.8&&!state.night.seen){state.night.seen=true;save()}
      text=state.night.answered?'La puerta ha contestado.':state.night.seen?'Tres golpes. Prueba en la puerta.':'Mira el monitor. Cuenta los golpes.';
      next='reverse';label='Volver a la puerta';
    }else if(secret){
      text=state.seen||t>=6?'Si esta sala está vacía, ¿quién sostiene la cámara?':'Reconoces tu escritorio. Fíjate en el monitor.';
      if(t>=6&&!state.seen){state.seen=true;save();foley?.hit('reveal')}
      next=state.seen?'draw':'book';label=state.seen?'Dibujar':'Pistas';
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
 function tick(){
    render();
    if(!video.paused&&view==='watch'&&room.open)videoFrame=requestAnimationFrame(tick);
 }
 video.onloadeddata=()=>{video.style.opacity=1;render()};
 video.onerror=()=>{failed=true;render()};
 video.onplay=()=>{cancelAnimationFrame(videoFrame);tick()};
 video.onpause=video.onseeked=video.onended=render;
 video.onplaying=()=>{if(view!=='watch'||!room.open)video.pause()};
 time.oninput=()=>seek(+time.value);
 track.oninput=render;
 $('#g-screen').onclick=toggle;
 window.addEventListener('bwboardsurface',e=>{
   if(view==='draw')heading.textContent=({paper:'Notas',wood:'Mesa de madera',whiteboard:'Pizarra'})[e.detail.surface];
 });
 window.addEventListener('bwboardchange',()=>{if(view==='desk')refresh()});
 room.addEventListener('keydown',e=>{
   if(e.code==='KeyR'&&state.dark&&['desk','rear'].includes(view)&&!e.repeat&&!e.metaKey&&!e.ctrlKey&&!e.altKey){
     e.preventDefault();if(!night.back())go(view==='rear'?'desk':'rear');
   }
   if(view==='watch'&&e.code==='Space'&&!e.target.closest('button,input')){e.preventDefault();toggle()}
 });
 room.addEventListener('click',e=>{
   const b=e.target.closest('[data-do]');
   if(!b)return;
   const k=b.dataset.do;
   foley?.action(k,b);
   if(k==='close')window.closeDialogs();
   else if(k==='home'||k==='desk')go(k==='home'&&view==='watch'&&selected===5?'rear':'desk');
   else if(k==='mute')foley?foley.set(muted):sound(muted);
   else if(k==='reset')help(true);
   else if(k==='confirm'){
     state=empty();selected=0;digits=[0,0,0];save();foley?.lamp(false);go('desk');
   }
   else if(k==='resume')go(last);
   else if(k==='reverse'||k==='turn'&&state.dark){
     if(!state.dark){state.dark=true;save();foley?.lamp(true)}
     go('rear');
   }
   else if(k==='wood'||k==='whiteboard'||k==='draw')go('draw',k==='draw'?(b.classList.contains('g-spot')||b.id==='g-post'?'paper':'whiteboard'):k);
   else if(k==='lamp'||k==='turn'){
     state.dark=!state.dark;save();light();desk();
     foley?.lamp(state.dark);
   }
   else if(k==='play')toggle();
   else if(k==='rew'||k==='ff')seek(video.currentTime+(k==='rew'?-1:1));
   else if(k==='hint'){hint=true;render()}
   else if(k==='jump')seek(centers[selected-1]);
   else if(k==='tune'){track.value=dials[selected-1];render()}
   else if(k.startsWith('find'))find(+k.at(-1));
   else if(/^t[1-5]$/.test(k))openTape(+k[1]);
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
   live?.stop();night.show(false);
   ++serial;video.pause();cancelAnimationFrame(videoFrame);video.muted=true;
   foley?.leave();
 };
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
   if(view==='rear'&&night.back())return true;
   if(view==='watch'&&selected===5){go('rear');return true}
   if(view==='desk'&&live?.isFocused()){go('desk');return true;}
   if(view==='desk')return false;
   go(view==='help'?last:'desk');return true;
 };
 document.addEventListener('visibilitychange',()=>{
   if(document.hidden&&room.open)video.pause();
 });
})();
