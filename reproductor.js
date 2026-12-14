/* player.js */
/* El contador del reproductor es relativo al avance. Las pistas y las teorías
   usan el segundo real de la escena dentro del montaje. */
(() => {
  'use strict';
  const root = document.getElementById('viewer');
  const dialog = root.closest('dialog');
  const by = key => root.querySelector('#pv-' + key);
  const two = n => String(n).padStart(2, '0');
  const asset = path => window.assets?.[path] || path;
  const profile = 'https://www.instagram.com/bluewhale.project_/';
  const source = ep => window.seriesSources?.[ep] || {};
  window.hasSource = ep => !!source(ep).src;
  window.frameSource = ep => {
    const spec = source(ep), info = window.bwAvances?.[ep];
    return spec.full ? {...spec, ...spec.meta, src:spec.full, start:0} : {...spec,...info};
  };
  const clock = t => two(Math.floor(t/60))+':'+two(Math.floor(t%60));
  window.getProgress = () => null;
  let current;
  const shapes = {
    pause:'<path stroke-width="4" d="M8 5v14m8-14v14"/>',
    expand:'<path d="M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6"/>',
    shrink:'<path d="M4 9h5V4m6 0v5h5m0 6h-5v5m-6 0v-5H4"/>',
    share:'<path d="m8 11 8-5M8 13l8 5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="5" r="2.5"/><circle cx="18" cy="19" r="2.5"/>',
    sound:'<path d="M3 9h4l5-4v14l-5-4H3Zm13 0q3 3 0 6m2-9q6 6 0 12"/>',
    mute:'<path d="M3 9h4l5-4v14l-5-4H3Zm13 1 5 5m0-5-5 5"/>',
    theory:'<path d="M5 4h14q2 0 2 2v10q0 2-2 2h-9l-5 3v-3q-2 0-2-2V6q0-2 2-2Zm2 5h10M7 13h7"/>',
    find:'<circle cx="10.4" cy="10.4" r="6.8"/><path d="m16 16 5 5"/>',
    replay:'<path d="M4 4v6h6M4 10a8.6 8.6 0 1 1 1.4 7"/>'
  };
  const icon = type => '<svg class="ic" aria-hidden="true" viewBox="0 0 24 24">' +
    (shapes[type] || '<use href="#'+type+'"/>') + '</svg>';
  const ctl = (key, label) => '<button type="button" class="pv-icon" id="pv-'+key+'" title="'+label+'" aria-label="'+label+'">'+icon(key)+'</button>';
  const setIcon = (key, type, title) => {
    const b = by(key);
    b.title = title;
    b.setAttribute('aria-label', title);
    b.innerHTML = icon(type);
  };
  window.playerPause = () => {
    const view = current;
    current = null;
    view?.dispose();
  };
  dialog.addEventListener('close', () => { if (!dialog.open) window.playerPause(); });

  window.playerOpen = (ep, sec = 0, options = {}) => {
    window.playerPause();
    ep = Number(ep);
    const item = window.episodes[ep - 1];
    if (!item) return;
    const spec = source(ep);
    const full = !!(options.full && spec.full);
    const files = full ? window.frameSource(ep) : {...spec,...window.bwAvances?.[ep]};
    const has = !!files.src;
    const direct = !!files.direct && !!files.ig;
    const advance = window.episodes.map((_, i) => i+1).find(n => n > ep && window.hasSource(n));
    const code = two(ep), title = item.title, aspect = files.width/files.height || item.aspect || 4/3;
    const start = files.start || 0;
    const offset = Number(sec) - start;
    const target = offset > 0 && offset < (full?item.end:4) ? offset : 0;
    const igLabel = direct ? 'Ver episodio completo en Instagram' : 'Ver el perfil en Instagram';
    const ig = '<a class="pv-ig" target="_blank" rel="noopener noreferrer">'+icon('ig')+'<span>'+igLabel+'</span>'+icon('outside')+'</a>';
    const watchLabel = full ? 'episodio' : 'avance';
    const card = has
      ? '<div id="pv-card" hidden><p>No se ha podido cargar el '+watchLabel+'.</p><button type="button" id="pv-retry">'+icon('replay')+'Reintentar</button></div>'
      : '<div id="pv-card"><span aria-hidden="true">'+code+'</span><p>Sin avance</p></div>';
    root.innerHTML = `
      <div class="pv-heading">
        <p><i></i>${full ? 'Episodio completo' : has ? 'Avance / 4 s' : 'Bluewhale Project'}${title==='Episodio '+code ? '' : ' / EP. '+code}</p>
        <h2 id="playerTitle"></h2>
      </div>
      <div id="pv-screen" style="--pv-aspect:${aspect}">
        <div id="pv-stage">
          ${card}
          ${has ? `
            <video id="pv-video" aria-label="${full?'Episodio ':'Avance del episodio '}${code}" preload="auto" playsinline webkit-playsinline></video>
            <div id="pv-load" role="status" hidden><span>Cargando…</span><button type="button" id="pv-reload" hidden>Reintentar</button></div>
            <button type="button" id="pv-resume" hidden>${icon('play')}Reproducir ${watchLabel}</button>
            <button type="button" id="pv-hear" hidden>${icon('sound')}Activar sonido</button>
            <div id="pv-end" hidden>
              <button id="pv-again" type="button">${icon('replay')}Repetir ${watchLabel}</button>
              ${ig}
            </div>` : ''}
        </div>
        ${has ? `
        <div id="pv-bar">
          ${ctl('play','Reproducir')}
          <span id="pv-now">00:00</span>
          <input type="range" min="0" max="4" step="any" value="0" id="pv-seek" aria-label="Posición en el ${watchLabel}">
          <span id="pv-total">00:04</span>
          ${ctl('sound','Activar sonido')}
          <input id="pv-volume" type="range" min="0" max="1" value="1" step="0.05" aria-label="Volumen">
          ${ctl('expand','Pantalla completa')}
        </div>` : ''}
      </div>
      <div class="pv-side">
        <p id="pv-desc"></p>
        <div class="pv-watch">
          ${spec.full?`<button id="pv-full" type="button">${icon('play')}${full?'Ver avance · 4 s':'Ver episodio completo'}</button>`:''}
          ${ig}
          ${direct?'':ep===8?'<p>Sigue el proyecto en <b>@bluewhale.project_</b></p>':'<p>Busca el episodio '+code+' en <b>@bluewhale.project_</b></p>'}
        </div>
        <div class="pv-actions">
          ${ep===8?'<button id="pv-characters" type="button">'+icon('clap')+'Cómo elegimos a los personajes'+icon('arr')+'</button>':''}
          ${has?'<button id="pv-room" type="button">'+icon('tape')+'Entrar en la sala'+icon('arr')+'</button>':''}
          ${window.previewMode && window.theory?'<button id="pv-theory" type="button">'+icon('theory')+'Dejar una teoría'+icon('arr')+'</button>':''}
          ${has && !full?'<button id="pv-share" type="button">'+icon('share')+'Compartir avance'+icon('arr')+'</button>':''}
        </div>
        <div id="pv-message" role="status"></div>
        <input id="pv-url" type="text" aria-label="Enlace del avance" hidden readonly>
        ${advance?`<button id="pv-next" type="button"><img alt=""><span>Siguiente avance<b></b></span>${icon('play')}</button>`:''}
      </div>`;
    root.querySelector('#playerTitle').textContent = title;
    by('desc').textContent = item.desc;
    const video = by('video');
    const screen = by('screen');
    const view = current = {dispose};
    const abort = new AbortController();
    const listen = (element, type, callback, capture=false) => element.addEventListener(type, callback, {signal:abort.signal,capture});
    let raf = 0, loadTimer, stallTimer, ready = false, ended = false, length = 4;
    let soundWanted = options.sound ?? window.foley?.enabled ?? true;
    const expanded = () => document.fullscreenElement === screen || document.webkitFullscreenElement === screen;
    function exitScreen() {
      if (!expanded()) return;
      const leave = document.exitFullscreen || document.webkitExitFullscreen;
      leave?.call(document)?.catch?.(()=>{});
    }
    function dispose() {
      abort.abort();
      cancelAnimationFrame(raf);
      clearTimeout(loadTimer);
      clearTimeout(stallTimer);
      dialog.classList.remove('pv-theater');
      exitScreen();
      if (!video) return;
      video.pause();
      video.removeAttribute('src');
      video.load();
    }
    const absolute = () => {
      if (!ready) return start+target;
      const fps = files.fps || 24;
      const frame = Math.min(Math.floor(video.currentTime*fps + .00001), Math.round(length*fps)-1);
      return start + Math.max(0,frame)/fps;
    };
    const message = text => { if (view === current) by('message').textContent = text; };
    const external = root.querySelector('.pv-watch a');
    external.id = 'pv-ig';
    for (const a of root.querySelectorAll('.pv-ig')) {
      a.href = files.ig || profile;
      a.onclick = () => video?.pause();
    }
    if (advance) {
      const next = by('next');
      next.querySelector('img').src = asset('media/avance'+two(advance)+'.webp');
      const name = window.episodes[advance-1].title;
      next.querySelector('b').textContent = /^Episodio \d+$/.test(name) ? name : two(advance)+' · '+name;
      next.onclick = () => window.watch(advance,0,{play:true, sound:soundWanted});
    }
    if (by('theory')) by('theory').onclick = () => window.theory(ep, Math.floor(absolute()));
    if (by('characters')) by('characters').onclick = () => window.goToSection('personajes');
    if (by('full')) by('full').onclick = () => window.watch(ep,0,{full:!full,play:true, sound:soundWanted});
    if (!has) { external.focus({preventScroll:true}); return; }
    by('room').onclick = () => window.openRoom();
    const range = by('seek');
    const end = by('end');
    const playBtn = by('play');
    const counter = by('now'), volume = by('volume'), load = by('load');
    const hear = by('hear'), resume = by('resume');
    let dragging = false, resumeDrag = false, lastSeek = 0, dragPointer;
    let resumeOnShow = document.hidden && (options.play ?? true);
    let loadPending = false, failed = false, attempt = 0, retryAt = start+target;
    if (full && item.end) by('total').textContent=clock(item.end);
    playBtn.setAttribute('aria-keyshortcuts','Space K');
    by('sound').setAttribute('aria-keyshortcuts','M');
    by('expand').setAttribute('aria-keyshortcuts','F');
    range.disabled = true;
    function loading(active) {
      if (active === loadPending) return;
      loadPending = active;
      clearTimeout(loadTimer);
      clearTimeout(stallTimer);
      load.hidden = by('reload').hidden = true;
      if (active) {
        loadTimer = setTimeout(()=>{load.hidden=false;},300);
        stallTimer = setTimeout(()=>{by('reload').hidden=false;},8500);
      }
    }
    function sound() {
      const muted = video.muted || video.volume===0;
      setIcon('sound', muted?'mute':'sound', muted?'Activar sonido':'Silenciar');
      volume.value = muted ? 0 : video.volume;
      volume.style.setProperty('--pv-at', (100*Number(volume.value))+'%');
      hear.hidden = !muted || !soundWanted || !resume.hidden || ended || failed;
    }
    function setSound(on) {
      soundWanted = on;
      if (on && !video.volume) video.volume=1;
      video.muted = !on;
      if (window.foley?.enabled !== on) window.foley?.set(on);
      sound();
    }
    function render() {
      const t = dragging ? range.valueAsNumber : ended ? length : Math.min(video.currentTime,length);
      const text = clock(!full && ended ? 4 : t);
      if (counter.textContent !== text) counter.textContent = text;
      if (!dragging) range.value = t;
      const label = t.toFixed(1).replace('.',',')+' de '+Math.round(length)+' segundos';
      if (range.getAttribute('aria-valuetext')!==label) range.setAttribute('aria-valuetext',label);
      range.style.setProperty('--pv-at', (100*t/length).toFixed(2)+'%');
    }
    function buffer() {
      if (!ready) return;
      const buffered=video.buffered;
      let seconds = 0;
      for(let i=0;i<buffered.length;i++) {
        if (buffered.start(i)<=video.currentTime+.1) seconds=buffered.end(i);
      }
      range.style.setProperty('--pv-buffer', Math.min(100,seconds/length*100)+'%');
    }
    let lastFrame = 0;
    function tick(time) {
      if (video.paused || current!==view || dragging) return;
      if (time-lastFrame>=32) { render(); lastFrame=time; }
      raf = requestAnimationFrame(tick);
    }
    function finish() {
      if (ended || dragging) return;
      ended = true;
      loading(false);
      video.pause();
      hear.hidden = resume.hidden = true;
      end.hidden = false;
      setIcon('play','replay','Repetir '+watchLabel);
      render();
    }
    function seek(t) {
      if (!ready) return;
      ended = false;
      end.hidden = true;
      video.currentTime = Math.min(length,Math.max(0,t));
      if (t >= length) return finish();
      if (video.paused) setIcon('play','play','Reproducir');
      render();
    }
    function fail() {
      if (failed || view!==current) return;
      failed=true;
      retryAt=absolute();
      ready=false;
      loading(false);
      if (dialog.classList.contains('pv-theater')) theater(false);
      exitScreen();
      by('card').hidden = false;
      by('bar').hidden = video.hidden = end.hidden = hear.hidden = resume.hidden = true;
      if (by('share')) by('share').hidden = true;
    }
    function retry() {
      window.watch(ep,failed ? retryAt : absolute(),{full,play:true,sound:soundWanted});
    }
    by('retry').onclick = by('reload').onclick = retry;
    async function play() {
      if (view!==current || failed) return;
      if (ended || video.ended) seek(0);
      resume.hidden = true;
      video.muted = !soundWanted;
      sound();
      loading(true);
      const id = ++attempt;
      // Un enlace directo puede carecer de permiso. Reintentar una vez en silencio.
      for (let pass=0; pass<2; pass++) {
        try {
          await video.play();
          if (id===attempt && current===view && video.readyState>=3) loading(false);
          return;
        } catch (e) {
          if (view!==current || id!==attempt || failed) return;
          if (e.name==='AbortError') return loading(false);
          if (video.error || e.name==='NotSupportedError') return fail();
          if (video.muted || pass>0) break;
          video.muted = true;
          sound();
        }
      }
      loading(false);
      hear.hidden = true;
      resume.hidden = false;
      setIcon('play','play','Reproducir');
    }
    const toggle = () => video.paused ? play() : video.pause();
    playBtn.onclick = resume.onclick = toggle;
    video.onclick = () => !hear.hidden ? hear.click() : toggle();
    by('again').onclick = () => { play(); playBtn.focus({preventScroll:true}); };
    hear.onclick = () => {
      setSound(true);
      if (!ended) play();
    };
    by('sound').onclick = () => {
      if (!hear.hidden) return hear.click();
      setSound(video.muted || video.volume===0);
    };
    volume.oninput = () => {
      video.volume = volume.valueAsNumber;
      setSound(video.volume>0);
    };
    // El control sigue al dedo de inmediato. Solo se pide una posición nueva
    // al decodificador si ya ha terminado la búsqueda anterior.
    range.onpointerdown = e => {
      if (!ready || e.button!==0 || !e.isPrimary) return;
      dragging=true;
      dragPointer=e.pointerId;
      resumeDrag=!video.paused;
      video.pause();
      lastSeek=0;
    };
    range.oninput = () => {
      const t = range.valueAsNumber;
      if (!dragging) return seek(t);
      render();
      end.hidden=true;
      const now=performance.now();
      if (!video.seeking && now-lastSeek>110) {
        video.currentTime=t;
        lastSeek=now;
      }
    };
    function commitDrag(e) {
      if (!dragging || (e.pointerId!==undefined && e.pointerId!==dragPointer)) return;
      dragging=false;
      seek(range.valueAsNumber);
      if (resumeDrag && !ended && !document.hidden) play();
    }
    listen(window,'pointerup',commitDrag);
    listen(window,'pointercancel',commitDrag);
    listen(range,'change',commitDrag);
    function fullscreen() {
      const big = expanded() || dialog.classList.contains('pv-theater');
      setIcon('expand',big?'shrink':'expand',big?'Salir de pantalla completa':'Pantalla completa');
    }
    function theater(active) {
      dialog.classList.toggle('pv-theater',active);
      dialog.scrollTop=0;
      fullscreen();
    }
    by('expand').onclick = async () => {
      if (dialog.classList.contains('pv-theater')) return theater(false);
      if (expanded()) return exitScreen();
      // iPhone admite el modo nativo del vídeo aunque el contenedor no lo admita.
      try {
        if (screen.requestFullscreen && document.fullscreenEnabled!==false) {
          await screen.requestFullscreen(); return;
        }
        if (screen.webkitRequestFullscreen && document.webkitFullscreenEnabled) {
          screen.webkitRequestFullscreen(); return;
        }
      } catch {}
      if (view!==current) return;
      try {
        if (video.webkitEnterFullscreen && ready && !ended) {
          video.webkitEnterFullscreen(); return;
        }
      } catch {}
      theater(true);
    };
    listen(document,'fullscreenchange',fullscreen);
    listen(document,'webkitfullscreenchange',fullscreen);
    listen(dialog,'cancel',e=>{
      if(dialog.classList.contains('pv-theater')) { e.preventDefault(); theater(false); }
    },true);
    listen(dialog,'keydown', e => {
      if (e.ctrlKey || e.metaKey || e.altKey || !ready || e.target.matches('input:not(#pv-seek)')) return;
      if (e.key===' ' && e.target.closest('button,a')) return;
      if (['ArrowLeft','ArrowRight'].includes(e.key)) {
        e.preventDefault();
        seek(video.currentTime+(e.key==='ArrowRight' ? (full?5:.25) : (full?-5:-.25)));
        return;
      }
      const key = {' ':'play',k:'play',f:'expand',m:'sound'}[e.key];
      if (key) { e.preventDefault(); by(key).click(); }
    });
    listen(video,'play', () => {
      message('');
      setIcon('play','pause','Pausar');
    });
    listen(video,'playing', () => {
      loading(false);
      resume.hidden = true;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(tick);
    });
    listen(video,'waiting',()=>{ if (!video.paused && !ended && !dragging) loading(true); });
    listen(video,'pause', () => {
      if (!video.paused) return;
      cancelAnimationFrame(raf);
      loading(false);
      if (!ended) setIcon('play','play','Reproducir');
    });
    listen(video,'ended', finish);
    listen(video,'error',fail);
    listen(video,'volumechange',sound);
    listen(video,'progress',buffer);
    listen(video,'seeked',()=>{
      buffer();
      if (video.currentTime>=length && !dragging) finish();
      else if (!video.paused && video.readyState>=3) loading(false);
    });
    listen(video,'loadedmetadata', () => {
      if (!Number.isFinite(video.duration) || video.duration<=0) return fail();
      screen.style.setProperty('--pv-aspect',video.videoWidth/video.videoHeight || aspect);
      length=full ? video.duration : Math.min(4,video.duration);
      by('total').textContent=clock(full ? length : 4);
      range.max=length;
      range.disabled=false;
      ready = true;
      if(target>0 && target<length) seek(target);
      buffer();
      render();
    });
    listen(video,'timeupdate',()=> {
      if (ready && !ended && !dragging && video.paused) render();
    });
    listen(document,'visibilitychange', () => {
      if (document.hidden) {
        resumeOnShow = (!video.paused || (dragging && resumeDrag)) && !ended;
        dragging=false;
        video.pause();
      } else if (resumeOnShow) {
        resumeOnShow = false;
        play();
      }
    });
    by('url').onclick = () => by('url').select();
    if (by('share')) by('share').onclick = async () => {
      video.pause();
      const clipName = 'BLUEWHALE-Avance-'+code+'.mp4';
      const shareTitle = 'BLUEWHALE PROJECT · Avance '+code;
      // Una copia portátil o una vista previa privada no tiene una URL pública.
      // Se comparte únicamente el fragmento de cuatro segundos.
      const local = location.protocol==='file:' || /(^|\.)preview\.chatgpt\.site$/.test(location.hostname) || !!window.assets || files.src.startsWith('blob:');
      try {
        if (local) {
          if (navigator.share && navigator.canShare && video.currentSrc) {
            const result = await fetch(video.currentSrc || files.src,{signal:abort.signal});
            if (view!==current) return;
            if (!result.ok) throw Error();
            const filesToShare = [new File([await result.blob()], clipName, {type:'video/mp4'})];
            if (view!==current) return;
            if (navigator.canShare({files:filesToShare})) return await navigator.share({title:shareTitle,files:filesToShare});
          }
          if (view!==current) return;
          const link=document.createElement('a');
          link.href=video.currentSrc || files.src;
          link.download=clipName;
          link.click();
          message('Comparte el archivo de vídeo desde Descargas.');
          return;
        }
        const url = new URL(location.pathname,location.origin);
        url.searchParams.set('ep',ep);
        if(navigator.share) return await navigator.share({title:shareTitle,url:url.href});
        if(navigator.clipboard) {
          try { await navigator.clipboard.writeText(url.href); message('Enlace al avance copiado.'); return; } catch {}
        }
        if (current!==view) return;
        by('url').value = url.href;
        by('url').hidden = false;
        by('url').select();
        message('Copia este enlace para compartir el avance.');
      } catch (error) {
        if (error.name!=='AbortError') message('No se ha podido compartir el avance en este navegador.');
      }
    };
    if (!full) video.poster = asset('media/avance'+code+'.webp');
    video.playsInline = true;
    video.muted = !soundWanted;
    if (files.vtt && full) {
      const cc = document.createElement('track');
      cc.kind = 'captions';
      cc.label = 'Español';
      cc.srclang = 'es';
      cc.src = asset(files.vtt);
      cc.default = true;
      video.appendChild(cc);
    }
    video.src = asset(files.src);
    sound();
    playBtn.focus({preventScroll:true});
    // Safari necesita el gesto original. Esperar a loadedmetadata pierde ese permiso.
    if (!resumeOnShow && (options.play ?? true)) play();
  };
})();

;

/* community.js */
/* La muestra no incluye envíos, pagos, medios externos ni usuarios reales. */
(() => {
  'use strict';
  const node = id => document.getElementById('co-' + id);
  const show = id => {
    window.closeDialogs();
    const modal = node(id);
    modal.showModal();
    modal.scrollTop = 0;
  };
  const msg = (field, text) => { node(field).textContent = text; };
  const two = n => String(n).padStart(2, '0');
  const clock = s => two(Math.floor(s / 60)) + ':' + two(s % 60);
  const read = key => {
    try { return JSON.parse(localStorage.getItem('bluewhale.preview.' + key)); }
    catch { return null; }
  };
  const save = (key, value) => {
    try {
      localStorage.setItem('bluewhale.preview.' + key, JSON.stringify(value));
      return true;
    } catch { return false; }
  };
  const from = id => new FormData(node(id));

  // Contacto por mensaje privado. Se descarta el contenido al cerrar.
  const collaboration = node('collabform');
  const showMessage = on => {
    collaboration.hidden = on;
    node('copy').hidden = !on;
    msg('copied', '');
    node('collab').scrollTop = 0;
  };
  node('join').onclick = () => {
    showMessage(false);
    show('collab');
  };
  node('collab').addEventListener('close', () => {
    collaboration.reset();
    node('dm').value = '';
    collaboration.elements.proposal.setCustomValidity('');
  });
  const cleanField = input => {
    input.setCustomValidity(input.value.trim() ? '' : 'Escribe algo antes de continuar.');
    return input.reportValidity();
  };
  collaboration.elements.proposal.oninput = e => e.target.setCustomValidity('');
  collaboration.onsubmit = event => {
    event.preventDefault();
    if (!cleanField(collaboration.elements.proposal)) return;
    const data = from('collabform');
    const area = data.get('area').toLowerCase();
    const description = area === 'otra especialidad' ? '' : ' en ' + area;
    node('dm').value = [
      '¡Hola! Me gustaría colaborar' + description + ' con BLUEWHALE PROJECT.',
      data.get('proposal').trim(),
      'Podéis escribirme por ' + data.get('contact').trim().replace(/^por /i, '') + '.',
      data.get('works') && 'Mis trabajos → ' + data.get('works')
    ].filter(Boolean).join('\n\n');
    showMessage(true);
    node('clipboard').focus({preventScroll:true});
  };
  node('edit').onclick = () => {
    showMessage(false);
    collaboration.elements.area.focus({preventScroll:true});
  };
  node('clipboard').onclick = async () => {
    const field = node('dm');
    try {
      await navigator.clipboard.writeText(field.value);
      msg('copied', 'Mensaje copiado. Abre el perfil y pégalo en un mensaje privado.');
    } catch {
      field.focus();
      field.select();
      field.setSelectionRange(0, field.value.length);
      msg('copied', 'Copia el texto seleccionado y pégalo en un mensaje privado de Instagram.');
    }
  };

  if (window.previewMode !== true) {
    document.querySelectorAll('.community.preview,#participa .preview,#equipo .preview').forEach(el => el.hidden = true);
    window.theory = () => window.goToSection('participa');
    window.openVote = window.theory;
    return;
  }

  // Borradores y revisión locales. Ningún texto ingresado se interpreta como HTML.
  const editor = node('theoryform');
  const time = node('time');
  const episode = node('episode');
  let stories = read('theories');
  stories = Array.isArray(stories) ? stories.filter(s => s && Number.isInteger(s.ep) && s.ep > 0 && s.ep < 9 && Number.isInteger(s.sec) && s.sec >= 0 && typeof s.alias === 'string' && typeof s.text === 'string') : [];
  function updateStories(text) {
    const stored = save('theories', stories);
    msg('written', text + (stored ? '' : ' Los cambios solo duran hasta que cierres o recargues esta pestaña.'));
    renderList();
  }
  function renderList() {
    const mine = node('mine');
    mine.replaceChildren();
    if (!stories.length) mine.textContent = 'Aún no has guardado ninguna teoría en este dispositivo.';
    for (const [i, story] of stories.entries()) {
      const row = document.createElement('article');
      const el = (tag, text, parent = row) => {
        const part = document.createElement(tag);
        part.textContent = text;
        parent.append(part);
        return part;
      };
      const action = (label, run) => {
        const b = el('button', label);
        b.className = 'co-link';
        b.type = 'button';
        b.onclick = run;
      };
      el('small', story.reviewed ? 'Aprobada en la prueba · Privada' : 'Pendiente de revisión local');
      action('EP. ' + two(story.ep) + ' · ' + clock(story.sec) + ' ↗', () => {
        window.closeDialogs();
        window.watch(story.ep,story.sec,{full:!!window.seriesSources[story.ep].full,play:true});
      });
      el('strong', story.alias);
      const body = story.reveal || story.ep === 8 ? el('details', '') : row;
      if (body !== row) el('summary', 'Ver teoría con revelaciones', body);
      el('p', story.text, body);
      if (!story.reviewed) action('Simular aprobación', () => {
        story.reviewed = true;
        updateStories('Aprobada solo en tu prueba. Nadie más puede verla.');
      });
      action('Retirar', () => {
        stories.splice(i, 1);
        updateStories('Teoría retirada de la prueba.');
      });
      mine.append(row);
    }
  }
  function setMine(visible) {
    editor.hidden = visible;
    node('mine').hidden = !visible;
    msg('toggle', visible ? 'Escribir otra teoría' : 'Mis teorías' + (stories.length ? ' (' + stories.length + ')' : ''));
    msg('title', visible ? 'Mis teorías' : 'Deja una teoría');
    node('theory').scrollTop = 0;
    if (visible) renderList();
  }
  function setValues(ep, sec) {
    const fallback = window.getProgress?.() || {ep:window.featuredEpisode, sec:0};
    const chapter = ep || fallback.ep;
    const pos = sec ?? (ep ? 0 : fallback.sec);
    episode.replaceChildren();
    window.episodes.forEach((item, index) => {
      const code=two(index+1);
      const label=item.title==='Episodio '+code ? item.title : code+' · '+item.title;
      episode.add(new Option(label+(item.previewDuration?' · Avance de '+item.previewDuration+' s':''),index+1));
    });
    episode.value = chapter;
    time.value = clock(Math.max(0, Math.floor(pos)));
    time.setCustomValidity('');
    editor.elements.story.setCustomValidity('');
    editor.elements.reveal.checked = Number(chapter) === 8;
  }
  window.theory = (ep, sec) => {
    setValues(ep, sec);
    msg('written', '');
    setMine(false);
    show('theory');
  };
  node('write').onclick = () => window.theory();
  node('toggle').onclick = () => {
    msg('written', '');
    setMine(node('mine').hidden);
    node('toggle').focus({preventScroll:true});
  };
  episode.onchange = () => {
    time.value = '00:00';
    time.setCustomValidity('');
    if (episode.value === '8') editor.elements.reveal.checked = true;
  };
  time.oninput = () => time.setCustomValidity('');
  editor.elements.story.oninput = e => e.target.setCustomValidity('');
  editor.onsubmit = e => {
    e.preventDefault();
    const ep = Number(episode.value);
    const [min, s] = time.value.split(':').map(Number);
    const sec = min * 60 + s;
    const item = window.episodes[ep - 1];
    const duration = item.previewDuration || (item.end && item.end-item.start);
    if (duration && sec >= duration) {
      time.setCustomValidity('Elige un punto entre 00:00 y ' + clock(Math.ceil(duration) - 1) + '.');
      time.reportValidity();
      return;
    }
    if (!cleanField(editor.elements.story)) return;
    const data = from('theoryform');
    stories.unshift({ep, sec, alias:data.get('alias').trim(), text:data.get('story').trim(), reveal: data.has('reveal') || ep === 8, reviewed:false});
    editor.elements.story.value = '';
    updateStories('Guardada para revisión local. Tu teoría sigue siendo privada.');
    setMine(true);
    node('toggle').focus({preventScroll:true});
  };

  // Una preferencia local por navegador. El voto oficial necesita correo y servidor.
  const voteBtns = [...node('vote').querySelectorAll('[data-choice]')];
  let vote = null;
  function showVote() {
    const current = read('round1');
    if (['7','8'].includes(current)) vote = current;
    for (const b of voteBtns) {
      b.disabled = !!vote;
      b.setAttribute('aria-pressed', String(vote === b.dataset.choice));
    }
    const selected = voteBtns.find(b => b.dataset.choice === vote);
    msg('voted', selected ? 'Has elegido «' + selected.textContent + '». Se cuenta un solo voto de prueba en este navegador.' : 'Un voto de prueba por navegador.');
  }
  voteBtns.forEach(b => {
    b.onclick = () => {
      showVote();
      if (vote) return;
      vote = b.dataset.choice;
      const persisted = save('round1', vote);
      showVote();
      if (!persisted) msg('voted', 'Tu voto de prueba solo dura hasta que cierres o recargues esta pestaña.');
    };
  });
  window.openVote = () => {
    showVote();
    show('vote');
  };
  document.getElementById('votacion').onclick = window.openVote;
})();

;

/* desglose.js */
(() => {
  // Los visores de Blender y de rodaje comparten gestos y teclado. La medida
  // se toma al pulsar y solo se escribe una posición por refresco de pantalla.
  window.bindComparison = (frame, grip, control, update) => {
    let drag = null, scheduled = 0;
    function set(value) {
      control.value = Math.max(0, Math.min(100, value));
      update(true);
    }
    control.addEventListener('input', () => update(true));
    control.addEventListener('keydown', e => {
      const step = { ArrowLeft:-1, ArrowRight:1, ArrowDown:-1, ArrowUp:1, PageDown:-10, PageUp:10 }[e.key];
      if (!step || e.altKey || e.ctrlKey || e.metaKey) return;
      e.preventDefault();
      set(control.valueAsNumber + step * (e.shiftKey ? 5 : 1));
    });
    if (!window.PointerEvent) return;
    frame.classList.add('bw-pointer');

    function draw() {
      scheduled = 0;
      if (drag) set(100 * (drag.x - drag.left) / drag.width);
    }
    function cancel() {
      if (scheduled) cancelAnimationFrame(scheduled);
      scheduled = 0;
      drag = null;
      frame.classList.remove('scrubbing');
    }
    frame.addEventListener('pointerdown', e => {
      if (!e.isPrimary || e.button !== 0 || drag || control.hidden) return;
      const { left, width } = frame.getBoundingClientRect();
      if (!width) return;
      const immediate = e.pointerType !== 'touch' || grip.contains(e.target);
      drag = { id:e.pointerId, x:e.clientX, origin:e.clientX, y:e.clientY, left, width, active:immediate };
      frame.setPointerCapture(e.pointerId);
      if (e.pointerType !== 'touch') control.focus({ preventScroll:true });
      if (immediate) {
        frame.classList.add('scrubbing');
        draw();
      }
    });
    frame.addEventListener('pointermove', e => {
      if (e.pointerId !== drag?.id) return;
      if (!drag.active) {
        // Si el gesto empieza fuera del tirador, sigue siendo posible deslizar la página.
        const dx = Math.abs(e.clientX - drag.origin);
        if (dx < 4 || dx < Math.abs(e.clientY - drag.y)) return;
        drag.active = true;
        frame.classList.add('scrubbing');
      }
      drag.x = e.clientX;
      if (!scheduled) scheduled = requestAnimationFrame(draw);
    });
    frame.addEventListener('pointerup', e => {
      if (e.pointerId !== drag?.id) return;
      if (drag.active || Math.abs(e.clientY - drag.y) < 8) set(100 * (e.clientX - drag.left) / drag.width);
      cancel();
    });
    for (const name of ['pointercancel','lostpointercapture']) {
      frame.addEventListener(name, e => { if (e.pointerId === drag?.id) cancel(); });
    }
  };

  function init() {
    const root = document.getElementById('desglose');
    if (!root || root.querySelector('input')) return;
    const views = [
      {
        title:'Sala', before:'modelo.webp', after:'sala.webp',
        label:'de la sala',
        alt:'El escritorio con el televisor de tubo, una pila de VHS y una lámpara roja junto a la caja fuerte.',
        icon:'<path d="M3 19V5h18v14ZM3 14h18M8 14V8h8v6M6 17v2m12-2v2"/>'
      },
      {
        title:'Televisor', before:'modelo-tv.webp', after:'detalle-tv.webp',
        label:'del televisor',
        alt:'Detalle de los diales y las conexiones del televisor sobre el reproductor de cintas.',
        icon:'<rect x="2" y="5" width="20" height="14" rx="2"/><rect x="5" y="8" width="10" height="8" rx="1"/><path d="M18 9h1m-1 3h1m-1 3h1M6 19v2m12-2v2"/>'
      },
      {
        title:'Cinta', before:'modelo-vhs.webp', after:'detalle-vhs.webp',
        label:'de la cinta',
        alt:'Detalle de las bobinas del VHS rotulado a mano «01 / La cámara».',
        icon:'<rect x="2" y="5" width="20" height="14" rx="1"/><circle cx="7" cy="11" r="2"/><circle cx="17" cy="11" r="2"/><path d="M2 16h20m-11-6h2m-2 2h2"/>'
      }
    ];
    root.innerHTML = `
      <div class="bw-comparison" id="bw-compare-view"></div>
      <div class="bw-views" role="group" aria-label="Elige qué modelo comparar">
        ${views.map((view, index) => `
          <button type="button" aria-pressed="${index === 0}" aria-controls="bw-compare-view">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${view.icon}</svg>
            ${view.title}
          </button>`).join('')}
      </div>
      <div role="status" class="bw-view-status"></div>`;
    const frame = root.querySelector('.bw-comparison');
    frame.innerHTML = `
      <img class="bw-final" alt="" loading="lazy" decoding="async">
      <img class="bw-clay" alt="" loading="lazy" decoding="async">
      <span class="bw-before" aria-hidden="true">Antes <b>Modelo 3D</b></span>
      <span class="bw-after" aria-hidden="true">Después <b>Acabado final</b></span>
      <input type="range" min="0" max="100" step="0.01" value="44">
      <span class="bw-divider" aria-hidden="true"><span class="bw-grip">
        <svg viewBox="0 0 32 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
          <path d="M9 4 3 10l6 6M3 10h10"/><path d="m23 4 6 6-6 6m6-6H19"/>
        </svg>
      </span></span>`;
    const src = file => window.assets?.[file] || file;
    const before = frame.querySelector('.bw-clay');
    const after = frame.querySelector('.bw-final');
    const control = frame.querySelector('input');
    const buttons = root.querySelectorAll('.bw-views button');
    const status = root.querySelector('.bw-view-status');
    let activeView = 0;
    let request = 0;

    function showView(index) {
      const view = views[index];
      before.src = src(view.before);
      after.src = src(view.after);
      after.alt = view.alt;
      control.setAttribute('aria-label', 'Comparar el modelo sin texturas con el acabado final ' + view.label);
      buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
      activeView = index;
    }

    showView(0);
    // Mostrar el par nuevo solo cuando ambos archivos estén decodificados.
    buttons.forEach((button, index) => button.addEventListener('click', async () => {
      const id = ++request;
      buttons.forEach(el => el.removeAttribute('aria-busy'));
      status.textContent = '';
      if (index === activeView) return;
      button.setAttribute('aria-busy', 'true');
      try {
        const view = views[index];
        await Promise.all([view.before, view.after].map(file => {
          const image = new Image();
          image.src = src(file);
          return image.decode();
        }));
        if (id === request) showView(index);
      } catch {
        if (id === request) status.textContent = 'No se pudo cargar el detalle. Vuelve a intentarlo.';
      } finally {
        if (id === request) button.removeAttribute('aria-busy');
      }
    }));

    const labels = [frame.querySelector('.bw-before'), frame.querySelector('.bw-after')];
    const divider = frame.querySelector('.bw-divider');
    let thresholds = [0, 0], spoken = -1;

    function measure() {
      const width = frame.clientWidth || 1;
      thresholds = labels.map(label => 100 * (label.offsetWidth + 10) / width);
      update();
    }

    function update() {
      const percent = control.valueAsNumber;
      const rounded = Math.round(percent);
      if (rounded !== spoken) {
        spoken = rounded;
        control.setAttribute('aria-valuetext',
          rounded + ' % del modelo sin texturas y ' + (100 - rounded) + ' % del acabado final');
      }
      before.style.clipPath = 'inset(0 ' + (100 - percent) + '% 0 0)';
      divider.style.transform = 'translate3d(' + percent + '%,0,0)';
      // Ocultar el rótulo si la línea está demasiado cerca para leerlo completo.
      labels.forEach((label, index) => {
        const space = index ? 100 - percent : percent;
        label.style.opacity = space > thresholds[index] ? '1' : '0';
      });
    }
    window.bindComparison(frame, divider, control, update);
    if (window.ResizeObserver) {
      const sizes = new ResizeObserver(measure);
      [frame, ...labels].forEach(el => sizes.observe(el));
    } else window.addEventListener('resize', measure);
    document.fonts?.ready.then(measure);
    measure();

  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

;

/* casting.js */
/* Ficha de casting. Ningún adjunto viaja al servidor hasta confirmar el envío. */
(() => {
  'use strict';
  const modal = document.createElement('dialog');
  modal.id = 'casting-form';
  modal.setAttribute('aria-labelledby', 'cast-title');
  const profile = 'https://www.instagram.com/bluewhale.project_/';
  const ig = '<a href="' + profile + '" target="_blank" rel="noopener noreferrer">@bluewhale.project_</a>';
  const svg = (paths, size=24) => '<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">'+paths+'</svg>';
  const cross = svg('<path d="M5 5l14 14m0-14L5 19"/>',20);
  const photo = svg('<rect x="2.5" y="4" width="19" height="16" rx="1"/><circle cx="8" cy="9" r="1.6"/><path d="m3 17 5-4 3 2 5-6 6 6"/>');
  const film = svg('<rect x="2" y="5" width="14" height="14" rx="1"/><path d="m16 10 6-4v12l-6-4"/>');
  const arrow = svg('<path d="M2 12h20m-8-8 8 8-8 8"/>',21);
  modal.innerHTML = `
    <div class="cast-head">
      <span><i></i> BLUEWHALE <span>/</span> CASTING</span>
      <button type="button" data-close aria-label="Cerrar el casting">${cross}</button>
    </div>
    <div class="cast-in">
      <h2 id="cast-title" tabindex="-1">Participa en la serie</h2>
      <p class="cast-lead" id="cast-lead" role="status"></p>
      <form method="dialog" id="cast-entry" autocomplete="off">
        <fieldset>
          <div class="cast-columns">
            <section aria-labelledby="cast-about">
              <h3 id="cast-about"><span>01</span> Tu perfil</h3>
              <label>Nombre o nombre artístico
                <input name="name" maxlength="80" required placeholder="Cómo te llamas">
              </label>
              <label>Correo o @ de Instagram
                <input name="contact" maxlength="120" required autocapitalize="none" spellcheck="false" placeholder="Para poder contactarte">
              </label>
              <div class="cast-half">
                <label>Me interesa
                  <select name="area" required>
                    <option>Interpretación</option><option>Figuración</option><option>Voz</option><option>Otro perfil</option>
                  </select>
                </label>
                <label>Ciudad <span>Opcional</span>
                  <input name="city" maxlength="80" placeholder="Tu ciudad">
                </label>
              </div>
              <label>Sobre ti <span>Opcional</span>
                <textarea rows="3" name="bio" maxlength="500" placeholder="¿Qué papel te gustaría interpretar?"></textarea>
              </label>
            </section>
            <section aria-labelledby="cast-material" class="cast-files">
              <h3 id="cast-material"><span>02</span> Tu material</h3>
              <p>Elige al menos una foto o un vídeo. Prueba a grabar tu reacción al oír un teléfono que está desenchufado.</p>
              <div class="cast-bin">
                <input type="file" id="cast-photo" accept="image/jpeg,image/png,image/webp,.jpeg,.jpg,.png,.webp" multiple aria-describedby="cast-types cast-warning">
                <label for="cast-photo">${photo}<b>Añadir fotos</b><span id="cast-photo-total">0 / 3</span></label>
                <input type="file" id="cast-video" accept="video/mp4,video/quicktime,video/webm,.mp4,.mov,.webm" aria-describedby="cast-types cast-warning">
                <label for="cast-video">${film}<b>Añadir vídeo</b><span id="cast-video-total">0 / 1</span></label>
              </div>
              <p id="cast-types">Fotos en JPG, PNG o WebP de hasta 8 MB cada una. Vídeo en MP4, MOV o WebM de hasta 50 MB.</p>
              <div id="cast-warning" role="alert"></div>
              <div id="cast-preview"></div>
            </section>
          </div>
          <label class="cast-agree">
            <input type="checkbox" name="consent" value="1" required>
            <span id="cast-consent"></span>
          </label>
          <p id="cast-privacy"></p>
        </fieldset>
        <div id="cast-error" role="alert"></div>
        <div class="cast-actions">
          <button type="submit" id="cast-submit" class="cast-primary" disabled><span></span>${arrow}</button>
          <button type="button" id="cast-stop" hidden>Cancelar envío</button>
        </div>
      </form>
      <section id="cast-handoff" hidden>
        <label>Mensaje para producción<textarea id="cast-text" readonly rows="6"></textarea></label>
        <div class="cast-actions">
          <button type="button" id="cast-copy">Copiar mensaje</button>
          <a href="${profile}" target="_blank" rel="noopener noreferrer" class="cast-primary">Abrir Instagram ${arrow}</a>
        </div>
        <p id="cast-reminder"></p>
        <div id="cast-native" hidden>
          <p>Si tu móvil lo permite, elige Instagram y el chat privado de @bluewhale.project_ en el menú de compartir. Comprueba el destinatario antes de enviar.</p>
          <button type="button" id="cast-share">Compartir archivos…</button>
        </div>
        <p role="status" id="cast-feedback"></p>
        <button type="button" id="cast-edit">← Editar ficha</button>
      </section>
      <section id="cast-sent" hidden>
        <p id="cast-reference"></p>
        <p id="cast-receipt"></p>
        <button type="button" class="cast-primary" data-close>Volver a la serie ${arrow}</button>
      </section>
    </div>`;
  document.body.append(modal);
  const el = key => modal.querySelector('#cast-'+key);
  const entry = el('entry'), fields = entry.elements;
  const submit = el('submit'), preview = el('preview');
  const api = '/api/casting';
  const files = [];
  let mode = '', task = null;

  function title(text, lead) {
    el('title').textContent = text;
    el('lead').textContent = lead;
    el('title').focus({preventScroll:true});
    modal.scrollTop = 0;
  }
  function showForm() {
    el('handoff').hidden = el('sent').hidden = true;
    entry.hidden = false;
    title('Participa en la serie', el('lead').textContent);
    setMode(mode);
  }
  function busy(value) {
    entry.querySelector('fieldset').disabled = value;
    entry.setAttribute('aria-busy', String(value));
    submit.disabled = value || !mode;
    submit.querySelector('span').textContent = value ? 'Enviando…' : ({
      demo:'Probar el envío', direct:'Enviar candidatura', manual:'Preparar mensaje', '':'Un momento…'
    })[mode];
    el('stop').hidden = !value;
  }
  function setMode(next) {
    mode = next;
    modal.dataset.mode = mode;
    el('lead').textContent = ({
      demo:'Prueba privada. Usa solo datos y archivos ficticios. La ficha se guarda temporalmente en el servidor de prueba y no llega a producción.',
      direct:'Envía tu presentación en privado al equipo de casting de BLUEWHALE.',
      manual:'La entrega se hace por mensaje privado en Instagram. Prepara tu ficha aquí y adjunta los archivos en el chat.',
      '':'Comprobando cómo enviar tu candidatura…'
    })[mode];
    el('consent').textContent = mode === 'demo'
      ? 'Confirmo que el material es de prueba y autorizo su uso temporal en esta demostración.'
      : 'Tengo permiso para enviar este material y autorizo al equipo de BLUEWHALE a revisarlo y contactarme para el casting.';
    el('privacy').innerHTML = mode === 'direct'
      ? 'Solo el equipo de selección tendrá acceso. Eliminaremos tu ficha y tus archivos a los 90 días. Para retirarlos antes, escribe a '+ig+'.'
      : mode === 'manual'
      ? 'La web no guarda tu ficha. Al enviarla por Instagram, se aplican las condiciones de esa plataforma. Para retirarla, escribe a '+ig+'.'
      : '';
    busy(false);
  }
  async function check() {
    if (!/^https?:$/.test(location.protocol) || /(^|\.)github\.io$/i.test(location.hostname)) {
      setMode('manual');
      return;
    }
    const controller = task = new AbortController();
    const timer = setTimeout(()=>controller.abort(), 4500);
    let next = 'manual';
    try {
      const result = await fetch(api,{signal:controller.signal, cache:'no-store', redirect:'error', credentials:'same-origin', referrerPolicy:'no-referrer'});
      if (result.ok) {
        const config = await result.json();
        if (config.enabled === true) next = config.demo === true ? 'demo' : 'direct';
      }
    } catch { /* En una copia estática la entrega es manual. */ }
    finally {
      clearTimeout(timer);
      if (task === controller && modal.open) { task = null; setMode(next); }
    }
  }

  function updateCounts() {
    for (const [kind,limit] of [['photo',3],['video',1]]) {
      const n = files.filter(item=>item.kind===kind).length;
      el(kind+'-total').textContent = n+' / '+limit;
      el(kind).disabled = n >= limit;
    }
  }
  function remove(item) {
    const index = files.indexOf(item);
    if (index < 0) return;
    const video = item.card.querySelector('video');
    if (video) { video.pause(); video.removeAttribute('src'); video.load(); }
    URL.revokeObjectURL(item.url);
    item.card.remove();
    files.splice(index,1);
    el('warning').textContent = '';
    updateCounts();
  }
  function reset() {
    task?.abort();
    task = null;
    [...files].forEach(remove);
    entry.reset();
    fields.name.setCustomValidity('');
    fields.contact.setCustomValidity('');
    el('text').value = '';
    for (const key of ['feedback','error','warning','reminder','receipt','reference']) el(key).textContent = '';
    mode = '';
  }
  function add(file,kind) {
    const video = kind==='video', limit = video ? 50 : 8;
    if (files.filter(item=>item.kind===kind).length >= (video ? 1 : 3)) {
      return video ? 'Solo puedes añadir un vídeo.' : 'Puedes añadir hasta tres fotos.';
    }
    if (!file.size) return 'El archivo está vacío.';
    if (file.size > limit*1024*1024) return (video ? 'El vídeo' : 'Cada foto')+' puede pesar hasta '+limit+' MB.';
    const allowed = video ? /^(video\/(mp4|quicktime|webm))$/i : /^image\/(jpeg|png|webp)$/i;
    const extension = video ? /\.(mp4|mov|webm)$/i : /\.(jpe?g|png|webp)$/i;
    if (!(file.type ? allowed.test(file.type) : extension.test(file.name)))
      return video ? 'Elige un vídeo MP4, MOV o WebM.' : 'Elige una imagen JPG, PNG o WebP.';
    if (files.some(x=>x.file.name===file.name && x.file.size===file.size && x.file.lastModified===file.lastModified))
      return 'Ya has añadido ese archivo.';
    const card = document.createElement('figure');
    card.className = 'cast-'+kind;
    const item = {file,kind,card,url:URL.createObjectURL(file)};
    const media = document.createElement(video?'video':'img');
    media.setAttribute('aria-label',file.name);
    media.addEventListener('error',()=>{
      if (!files.includes(item)) return;
      if (video) {
        media.hidden = true;
        const note = document.createElement('small');
        note.textContent='Este navegador no puede previsualizar el vídeo. Puedes enviarlo igualmente.';
        card.prepend(note);
      } else {
        remove(item);
        el('warning').textContent='No hemos podido abrir esa foto. Elige otra.';
      }
    },{once:true});
    if (video) {
      media.controls = true;
      media.preload = 'metadata';
      media.playsInline = true;
    } else media.alt = file.name;
    const caption = document.createElement('figcaption');
    caption.textContent = file.name;
    const del = document.createElement('button');
    del.type='button';
    del.innerHTML=cross;
    del.setAttribute('aria-label','Quitar '+file.name);
    del.onclick=()=>{remove(item);el(kind).focus({preventScroll:true});};
    card.append(media,caption,del);
    files.push(item);
    preview.append(card);
    media.src=item.url;
    return '';
  }
  for(const kind of ['photo','video']) {
    const input=el(kind);
    input.onchange=()=>{
      const issues = [...input.files].map(file=>add(file,kind)).filter(Boolean);
      input.value='';
      el('warning').textContent = [...new Set(issues)].join(' ');
      updateCounts();
    };
  }
  fields.name.oninput = () => fields.name.setCustomValidity('');
  fields.contact.oninput = () => fields.contact.setCustomValidity('');
  function pauseVideo() { preview.querySelector('video')?.pause(); }
  document.addEventListener('visibilitychange',()=>{ if (document.hidden) pauseVideo(); });

  function handoff(data) {
    const msg = [
      'Hola, me presento al casting de BLUEWHALE.',
      data.name+' · '+data.area+(data.city?' · '+data.city:''),
      data.contact, data.bio, el('consent').textContent
    ];
    el('text').value = msg.filter(Boolean).join('\n');
    el('reminder').textContent = 'Adjunta en el chat '+(files.length===1?'el archivo elegido':'los '+files.length+' archivos elegidos')+'. El mensaje y los archivos se envían por separado.';
    el('feedback').textContent='';
    let canShare=false;
    try { canShare=!!navigator.share && !!navigator.canShare?.({files:files.map(x=>x.file)}); } catch {}
    el('native').hidden = !canShare;
    entry.hidden=true;
    el('handoff').hidden=false;
    title('Tu ficha está lista','Aún no se ha enviado nada. Copia el mensaje y envíalo por privado a @bluewhale.project_.');
  }
  el('copy').onclick = async () => {
    try {
      await navigator.clipboard.writeText(el('text').value);
      el('feedback').textContent = 'Mensaje copiado. Pégalo en el chat de Instagram.';
    } catch {
      el('text').focus(); el('text').select();
      el('feedback').textContent='Copia el texto seleccionado y pégalo en el chat de Instagram.';
    }
  };
  el('share').onclick=async () => {
    try {
      await navigator.share({files:files.map(x=>x.file)});
      el('feedback').textContent='Comprueba en el chat que el mensaje y los archivos han llegado a @bluewhale.project_.';
    } catch (e) {
      el('feedback').textContent = e.name==='AbortError'?'Has cancelado la acción.':'Adjunta los archivos directamente en el chat de Instagram.';
    }
  };
  el('edit').onclick = showForm;
  el('stop').onclick = () => task?.abort();
  entry.onsubmit = async e => {
    e.preventDefault();
    if (task || !mode || !modal.open) return;
    const data = Object.fromEntries([...new FormData(entry)].map(([key,v])=>[key,v.trim()]));
    fields.name.setCustomValidity(data.name?'':'Escribe tu nombre o tu nombre artístico.');
    fields.contact.setCustomValidity(/^(@[-A-Za-z0-9._]{1,60}|[^\s@]+@[^\s@]+\.[^\s@]+)$/.test(data.contact)?'':'Escribe tu correo o tu usuario de Instagram con @.');
    if (!entry.reportValidity()) return;
    el('error').textContent = '';
    if (!files.length) {
      el('warning').textContent='Añade al menos una foto o un vídeo.';
      el('photo').focus();
      return;
    }
    pauseVideo();
    if (mode === 'manual') { handoff(data); return; }
    const body = new FormData();
    for(const [name,value] of Object.entries(data)) body.append(name,value);
    for(const item of files) body.append('files',item.file);
    const controller = task = new AbortController();
    const timer = setTimeout(()=>controller.abort(),180000);
    busy(true);
    try {
      const response = await fetch(api,{
        method:'POST', body, signal:controller.signal, cache:'no-store', redirect:'error', credentials:'same-origin', referrerPolicy:'no-referrer'
      });
      const result = await response.json().catch(()=>({}));
      if (task!==controller || !modal.open) return;
      if (!response.ok || !result.ok || !result.id) {
        el('error').textContent = typeof result.error==='string' ? result.error :
          response.status===413 ? 'Los archivos superan el límite del servidor. Prueba con archivos más pequeños.' :
          'No se ha podido confirmar la entrega. Inténtalo más tarde.';
        return;
      }
      const demo=mode==='demo'||result.demo===true;
      reset();
      entry.hidden = true;
      el('sent').hidden=false;
      title(demo ? 'Prueba guardada' : 'Candidatura recibida',demo ?
        'Los datos son temporales y no se han enviado al equipo de producción.' :
        'Gracias por presentarte. Si tu perfil encaja, el equipo se pondrá en contacto contigo.');
      el('reference').textContent='Referencia · '+result.id;
      el('receipt').innerHTML=demo?'Puedes cerrar esta prueba.':'Guarda tu referencia. Para retirar tu candidatura, escríbenos a '+ig+'.';
    } catch {
      if (task===controller && modal.open) el('error').textContent=controller.signal.aborted
        ? 'Envío interrumpido. No podemos confirmar si llegó tu ficha.'
        : 'No hemos podido confirmar la entrega. Comprueba tu conexión e inténtalo de nuevo.';
    } finally {
      clearTimeout(timer);
      if (task===controller) {task=null;busy(false);}
    }
  };
  function openCasting() {
    if (modal.open) return;
    window.closeDialogs?.();
    reset();
    modal.showModal();
    showForm();
    check();
  }
  modal.addEventListener('close',()=>{ if (!modal.open) reset(); });
  document.getElementById('casting-open')?.addEventListener('click', openCasting);
  window.openCasting = openCasting;
})();

;

/* foley.js */
// Efectos de BLUEWHALE. Todo se sintetiza aquí. Las voces y la mezcla de los vídeos
// conservan su propio canal, sin pasar por AudioContext.
(() => {
  'use strict';
  const $ = sel => document.querySelector(sel);
  const room = $('#room'), toggle = $('#sound-toggle');
  const ctxClass = window.AudioContext || window.webkitAudioContext;
  const clamp = (x,lo,hi) => Math.min(hi,Math.max(lo,x));
  const vary = () => .94 + Math.random()*.12;
  const panAt = x => clamp((x/innerWidth-.5)*1.13,-.65,.65);
  let ctx, main, fx, air, roomSend, noise, enabled=true, inside=false, dark=false;
  let pen, currentGroup, lastTick=0, lastHover=0, swing=0;
  let wind, bellTimer, count=0, portada=true, listening=false, bootFailed=false;
  const events = new Map(), ambience = new Set();
  const ready = () => enabled && ctx?.state==='running' && !document.hidden;
  function paintSound(){
    if(!toggle)return;
    const pending=enabled && ctx?.state!=='running';
    const on=enabled && !pending;
    const label=on?'Silenciar':'Activar sonido';
    toggle.dataset.pending=String(pending);
    toggle.setAttribute('aria-pressed',String(on));
    toggle.setAttribute('aria-label',label);
    toggle.title=label;
    document.getElementById('hear-intro').hidden=!pending;
  }
  // Cuatro capas de viento y una campana de parciales inarmónicos. Cada golpe
  // termina de forma natural, sin un corte en el bucle de cinco segundos.
  function church(){
    if(!ctx)return;
    const active=ready() && portada && !inside && !document.querySelector('dialog[open]');
    if(active && !listening){
      listening=true;
      for(const [hz,vol,pan,speed] of [[169,.15,-.26,.78],[319,.059,.3,.57],[920,.016,-.42,.84],[1820,.006,.42,.96]]){
        const {f,source}=hiss(node(vol,stage(pan,wind)),hz,1.05,speed);
        const swell=ctx.createOscillator();
        swell.frequency.value=.045+speed*.051;
        swell.connect(node(hz*.31,f.frequency));
        swell.start();source.start(0,speed*1.7);
      }
      for(const freq of [73.41,110,146.83,147.2,219.6]){
        const o=ctx.createOscillator();
        o.frequency.value=freq;
        o.connect(node(freq<90?.019:freq>200?.005:.009,wind));
        o.start();
      }
    }
    if(!active){
      clearTimeout(bellTimer);bellTimer=0;
    }else if(!bellTimer){
      const chime=()=>{
        if(!ready()||!portada||inside||document.querySelector('dialog[open]')){bellTimer=0;return;}
        const base=(count++%4===3?164.8:146.83);
        for(const [ratio,amp,d] of [[.5,.018,6],[1,.064,8.2],[1.003,.024,7.8],[1.199,.023,4.4],[1.504,.014,5.9],[2.015,.026,3.8],[2.741,.007,2.1],[4.12,.004,1.8]]){
          const osc=ctx.createOscillator(), envelope=node(0,wind);
          const now=ctx.currentTime;
          osc.frequency.value=base*ratio;
          envelope.gain.setValueAtTime(.00001,now);
          envelope.gain.linearRampToValueAtTime(amp,now+.04);
          envelope.gain.exponentialRampToValueAtTime(.00001,now+d);
          osc.connect(envelope);
          osc.start();osc.stop(now+d+.1);
        }
        bellTimer=setTimeout(chime, count%3===1?5900:15600);
      };
      bellTimer=setTimeout(chime,count?3800:420);
    }
    fade(wind.gain,active?.91:0,active?.38:.035);
  }
  function home(on){portada=on;church()}
  function wake(){
    if(!enabled||bootFailed||document.hidden)return;
    try{
      boot();
      if(ctx.state!=='running')ctx.resume().catch(paintSound);
    }catch{bootFailed=true;}
    paintSound();
    roomTone();mix();
  }
  function bus(){if(enabled&&!ready())wake();return ctx&&main?{ctx,out:main}:null}

  function node(gain, out) {
    const g=ctx.createGain();
    g.gain.value=gain;
    g.connect(out);
    return g;
  }
  function fade(param,value,time=.01) {
    const t=ctx.currentTime;
    param.cancelScheduledValues(t);
    param.setTargetAtTime(value,t,time);
  }
  function stage(p, out) {
    if (!ctx.createStereoPanner) return out;
    const pan=ctx.createStereoPanner();
    pan.pan.value=p;
    pan.connect(out);
    return pan;
  }
  function hiss(output,center,q,rate=1) {
    const f=ctx.createBiquadFilter(), source=ctx.createBufferSource();
    source.buffer=noise;
    source.loop=true;
    source.playbackRate.value=rate;
    f.type='bandpass';
    f.frequency.value=center;
    f.Q.value=q;
    source.connect(f).connect(output);
    return {f,source};
  }
  function buffer(seconds,ir=false) {
    const b=ctx.createBuffer(ir?2:1,Math.floor(ctx.sampleRate*seconds),ctx.sampleRate);
    for(let n=0;n<b.numberOfChannels;n++) {
      const channel=b.getChannelData(n);
      let prev=0;
      for(let i=0;i<channel.length;i++) {
        const x=Math.random()*2-1;
        if(!ir) channel[i]=x;
        else if(i>ctx.sampleRate*.009) {
          // Reflexiones tempranas y cola corta de una habitación con muebles.
          prev=.64*prev+.36*x;
          channel[i]=prev*Math.exp(-8*i/channel.length);
        }
      }
    }
    return b;
  }
  function boot() {
    if(ctx) return;
    ctx=new ctxClass({latencyHint:'interactive'});
    const limit=ctx.createDynamicsCompressor();
    limit.threshold.value=-11;
    limit.ratio.value=7;
    limit.knee.value=6;
    limit.attack.value=.002;
    limit.release.value=.14;
    limit.connect(ctx.destination);
    main=node(0,limit);
    fx=node(1,main);
    air=node(0,main);
    wind=node(0,main);
    ctx.addEventListener('statechange',()=>{paintSound();roomTone();mix()});
    noise=buffer(2.4);
    const reverb=ctx.createConvolver();
    reverb.buffer=buffer(.42,true);
    reverb.connect(main);
    roomSend=node(0,reverb);
    fx.connect(roomSend);
  }

  // Volumen de los tres planos sonoros, con prioridad para la palabra.
  function mix() {
    if(!ctx)return;
    const playing=inside && !$('#g-video')?.paused;
    const quiet=!ready() || !!$('#player[open],#casting-form[open]');
    church();
    fade(main.gain,quiet ? 0 : .89,quiet ? .006 : .025);
    fade(fx.gain,playing ? .53 : 1,playing ? .045 : .06);
    fade(air.gain,inside&&ready() ? (playing ? .18 : dark ? .52 : 1) : 0,inside&&ready() ? .16 : .012);
    fade(roomSend.gain,inside ? .14 : 0,.05);
  }
  function stop(sources) {
    for(const s of sources) {
      try { s.stop(ctx.currentTime+.036); } catch {}
    }
  }
  function cancel(group) {
    for(const [s,id] of events) if(group==null||group===id) stop([s]);
  }
  function roomTone() {
    if(!ready() || !inside || ambience.size)return;
    const fan=hiss(node(.057,stage(-.24,air)),295,1.3,.79).source;
    const power=node(.012,stage(.28,air)), pulse=ctx.createOscillator();
    pulse.frequency.value=.134;
    pulse.connect(node(.004,power.gain));
    ambience.add(pulse);ambience.add(fan);
    for(const [freq,level] of [[50,1],[100.27,.55],[148.1,.24],[65.4,.74]]) {
      const osc=ctx.createOscillator();
      osc.frequency.value=freq;
      osc.connect(node(level,power));
      ambience.add(osc);
    }
    for(const s of ambience)s.start();
  }
  function silence() {
    endStroke();
    stop(ambience);
    ambience.clear();
    cancel();
  }
  function set(on) {
    enabled=!!on;
    if(enabled){bootFailed=false;wake()}
    else {silence();mix();paintSound()}
    window.dispatchEvent(new Event('foleychange'));
    if(enabled) hit('on');
  }
  function enter(isDark) {
    inside=true; dark=isDark;
    roomTone();
    mix();
    hit('crt',-.08);
  }
  function leave() {
    inside=false;
    silence();
    mix();
  }

  // Por impacto combinamos la fricción del material con sus modos de resonancia.
  // Los tiempos se programan en el reloj de audio para conservar los transitorios.
  function note(source,output,at,length,amp,rise,randomOffset=false) {
    const t=ctx.currentTime+at;
    const env=output.gain;
    env.setValueAtTime(0,t);
    env.linearRampToValueAtTime(amp,t+rise);
    env.exponentialRampToValueAtTime(.00001,t+length);
    events.set(source,currentGroup);
    source.onended=()=>events.delete(source);
    if(randomOffset)source.start(t,Math.random()*1.8);
    else source.start(t);
    source.stop(t+length+.01);
    return t;
  }
  function hit(name,pan=0,amount=1) {
    if(!ready() || $('#player[open],#casting-form[open]'))return;
    currentGroup=name;
    const out=stage(pan,fx), drift=vary();
    function ring(at,f,len,amp,end=f,attack=.002) {
      const o=ctx.createOscillator(), gain=node(0,out);
      o.connect(gain);
      const t=note(o,gain,at,len,amp*amount,attack);
      o.frequency.setValueAtTime(f*drift,t);
      o.frequency.exponentialRampToValueAtTime(end*drift,t+len*.85);
    }
    function rub(at,f,len,amp,end=f,q=1.5,rise=.003) {
      const gain=node(0,out), h=hiss(gain,f*drift,q);
      const t=note(h.source,gain,at,len,amp*amount,rise,true);
      h.f.frequency.setValueAtTime(f*drift,t);
      h.f.frequency.exponentialRampToValueAtTime(end*drift,t+len*.83);
    }
    function tap(at,pitch=1,vol=1) {
      rub(at,2570*pitch,.052,vol*.26,1140*pitch);
      ring(at,640*pitch,.05,vol*.041,510*pitch);
      ring(at,228*pitch,.082,vol*.059,180*pitch);
    }
    function thump(at,vol=1) {
      rub(at,580,.19,vol*.42,230,.73);
      ring(at,131,.21,vol*.17,53);
      ring(at,270,.14,vol*.064,185);
    }
    switch(name) {
      case 'insert': {
        tap(0,.71);
        rub(.02,1050,.29,.12,2030,1.4,.038);
        tap(.58,.93);
        rub(.56,1730,.41,.26,430,1.14,.085);
        ring(.56,326,.42,.043,88,.079);
        thump(.68,1.3);
        tap(.728,1.46,.75);
        tap(.842,.74);
        rub(.84,3130,.38,.089,895,.76,.019);
        break;
      }
      case 'load': tap(0);thump(.09);tap(.18,1.28);break;
      case 'eject':
        tap(0,.8);ring(.02,137,.32,.034,354,.06);
        rub(.014,430,.39,.27,1650,1,.085);
        tap(.215,1.2);tap(.26,.64);thump(.265,.55);break;
      case 'crt':
        tap(0,.85,.67);
        ring(.03,188,.59,.071,47,.012);
        rub(.04,3900,.85,.08,1060,.74,.065);
        ring(.13,1820,.48,.009,1200,.015);break;
      case 'lamp':
        tap(0,1.51);tap(.045,.65);ring(.045,118,.2,.04,90);break;
      case 'ignite':
        // Roce corto, ráfaga y crepitación. Salida de ambiente de la propia sala.
        cancel('blow');
        rub(0,1250,.125,.23,5760,1.18,.016);
        rub(.065,5100,.085,.24,2210,1.6,.001);
        rub(.084,1280,.43,.28,304,.72,.035);
        rub(.14,3770,.41,.067,1750,.62,.053);
        for(let i=0;i<6;i++)rub(.11+Math.random()*.32,2400+Math.random()*1600,.018,.052,736,.86);
        break;
      case 'blow':
        cancel('ignite');
        rub(0,740,.54,.42,295,.81,.083);
        rub(.02,2100,.34,.105,710,1.9,.052);
        rub(.13,340,.48,.28,173,.76,.072);
        break;
      case 'play':tap(0,.8);tap(.047,1.23,.75);thump(.055,.43);break;
      case 'pause':tap(0,1.25);tap(.031,.88);break;
      case 'rew':case 'ff':
        tap(0,.72,.75);
        ring(.02,name==='ff'?134:375,.215,.031,name==='ff'?370:131,.025);
        rub(.013,1130,.26,.13,2680,2,.042);break;
      case 'paper':
        rub(0,1640,.21,.23,3290,1.1,.026);
        rub(.05,2890,.36,.19,690,1.3,.064);
        rub(.18,604,.22,.21,320,.96,.022);
        tap(.2,.6,.35);break;
      case 'cap':
        tap(0,1.54,.72);tap(.029,1.8,.7);
        ring(.025,910,.069,.043,1400);break;
      case 'pen':rub(0,1060,.1,.11,2310);tap(0,1.15,.42);break;
      case 'wheel':tap(0,1.7);ring(.004,1770,.1,.02);tap(.047,.92,.72);break;
      case 'knock':thump(0,1.44);ring(.003,137,.29,.069,102,.14);tap(.008,.53,.45);break;
      case 'answer':thump(.09,.8);ring(.1,98,.62,.067,70,.38);thump(.43,1.21);thump(.80,1.05);break;
      case 'box':thump(0,.68);ring(.011,857,.24,.02);tap(.06,.68,.75);break;
      case 'locked':tap(0,1.26);thump(.03,.6);tap(.097,1.4);ring(.082,716,.12,.021);break;
      case 'unlock':
        tap(0,1.28);rub(.026,1800,.21,.23,563,1,.058);
        tap(.092,.88);ring(.091,1193,.31,.043);
        thump(.114,.94);tap(.132,1.65,.84);
        rub(.2,486,.56,.14,1278,4,.09);
        ring(.2,161,.43,.031,310,.116);thump(.48,.71);break;
      case 'signal':
        rub(0,2800,.19,.085,570);
        ring(0,985,.43,.036,973);
        ring(.05,1470,.66,.017,1461,.008);
        ring(.045,121,.68,.062,61,.05);break;
      case 'reveal':
        ring(0,80,1.6,.105,32,.066);ring(.09,118,1.5,.034,47,.106);
        rub(.05,310,1.1,.11,167,1.9,.12);break;
      case 'tracking':rub(0,2810,.059,.093,480,.66);tap(0,1.92,.24);break;
      case 'scrub':rub(0,1320,.092,.085,790,1,.012);break;
      case 'next':tap(0,.87,.58);rub(.012,2020,.17,.103,675,1.5,.025);tap(.06,1.17,.43);break;
      case 'on':tap(0,.75);tap(.068,1.12,.68);ring(.06,559,.2,.018);break;
      case 'hover':tap(0,1.4,.21);break;
      default:tap(0,1.18,.55);tap(.038,.92,.37);
    }
  }
  // El fieltro y la goma tienen distinta respuesta a la velocidad. Los silencios
  // dentro de un mismo trazo se resuelven sin crear nodos por cada movimiento.
  function startStroke(e,erase,size) {
    if(!ready())return;
    endStroke();
    hit('pen',panAt(e.clientX),erase ? .7 : 1);
    const pan=stage(panAt(e.clientX),fx), g=node(0,pan);
    const tip=hiss(g,erase?530:1500,erase?1.6:4.7);
    const paper=hiss(node(erase ? .7 : .37,g),erase?760:2730,1.5,.9);
    tip.source.start(0,Math.random());paper.source.start(0,Math.random());
    pen={pan,g,tip,paper,erase,size,x:e.clientX,y:e.clientY,last:e.timeStamp};
  }
  function stroke(e) {
    if(!pen||!ready())return;
    const {pan,g,tip,paper,erase,size,x,y,last}=pen;
    const dx=e.clientX-x,dy=e.clientY-y,travel=Math.hypot(dx,dy);
    if(travel<.7 || e.timeStamp-last<7)return;
    const speed=Math.min(1,travel/(e.timeStamp-last));
    const pressure=e.pointerType==='pen'? .7+e.pressure : 1;
    const color=(erase?490:1050)+(erase?370:1060)*speed;
    const intensity=(.061+.22*speed)*(1+size*.1)*pressure;
    if(pan.pan)fade(pan.pan,panAt(e.clientX),.023);
    fade(tip.f.frequency,color*vary()*(.9+.3*Math.abs(dy)/travel),.012);
    fade(paper.source.playbackRate,.66+speed*.45,.017);
    fade(g.gain,intensity,.008);
    g.gain.setTargetAtTime(0,ctx.currentTime+.036,.025);
    Object.assign(pen,{x:e.clientX,y:e.clientY,last:e.timeStamp});
  }
  function endStroke() {
    if(!pen)return;
    fade(pen.g.gain,0,.006);
    stop([pen.tip.source,pen.paper.source]);
    pen=null;
  }
  function action(k,b) {
    if(!ready())return;
    const box=b.getBoundingClientRect();
    const pan=panAt(box.x+box.width*.5);
    if(['play','mute','unlock','lamp','close','turn'].includes(k)||/^t[0-6]$/.test(k))return;
    if(/^(add|sub)/.test(k)) hit('wheel',pan);
    else if(['book','draw','help'].includes(k))hit('paper',pan);
    else if(k==='lock')hit('box',pan);
    else if(k==='film')hit('crt',pan);
    else if(k==='rew'||k==='ff')hit(k,pan);
    else if(room.dataset.view!=='watch')hit('click',pan);
  }
  function move(to,from) {
    if(from==='draw')endStroke();
    if(from==='watch'&&to!=='watch') {
      cancel('insert');cancel('load');
      hit('eject',-.09);
    }
    if(to==='watch')cancel('eject');
  }
  function lamp(isDark) {
    dark=isDark;
    hit('lamp',.43);
    mix();
  }
  function tick(type,pan) {
    const now=performance.now();
    if(!ready()||now-lastTick<65)return;
    lastTick=now;hit(type,pan);
  }
  function tape(n,animate) {
    if(!ready())return;
    cancel('insert');cancel('load');
    hit(animate?'insert':'load',[0,-.26,.24,-.27,.1,.29,.12][n]??0);
  }
  // Los botones de serie y los de la sala comparten preferencia. La mezcla de
  // las películas permanece bajo el control del reproductor.
  function pageAction(e) {
    const b=e.target.closest('button,a');
    if(!b||b.disabled||b.closest('#room, #player')||b===toggle||b.matches('.scene-step'))return;
    if(!ready())return;
    const box=b.getBoundingClientRect();
    const pan=panAt(box.x+box.width*.5);
    hit(b.matches('.ep-card')?'next':'click',pan);
  }
  // El navegador decide si permite audio antes del primer gesto.
  function unlock(e){
    if(!enabled||ready()||e.target.closest?.('#sound-toggle,#hear-intro,[data-do=mute],#pv-sound'))return;
    if(e.type==='keydown' && (e.repeat || e.metaKey || e.ctrlKey || e.altKey || e.key==='Escape'))return;
    wake();
  }
  for(const name of ['pointerdown','pointerup','touchend','click','keydown'])document.addEventListener(name,unlock,{capture:true,passive:true});
  toggle?.addEventListener('click',()=>set(!enabled || ctx?.state!=='running'));
  $('#hear-intro').addEventListener('click',()=>set(true));
  document.addEventListener('click',pageAction,true);
  document.addEventListener('pointerover',e=>{
    if(e.pointerType!=='mouse'||!ready()||performance.now()-lastHover<145)return;
    const b=e.target.closest('.mast a, .ep-card, .scene-step, .g-spot');
    if(!b||b.contains(e.relatedTarget))return;
    lastHover=performance.now();
    hit('hover',panAt(e.clientX));
  });
  document.addEventListener('input',e=>{
    if(!ready())return;
    if(e.target.id==='g-tune')tick('tracking',.13);
    if(e.target.id==='g-time')tick('scrub',-.14);
    if(e.target.closest('#desglose'))tick('scrub',e.target.valueAsNumber/100-.5);
  });
  // La manija del comparador mueve el input por código, sin eventos input.
  document.addEventListener('pointerdown',e=>{
    if(!e.target.closest('#desglose')||!e.isPrimary||e.button!==0)return;
    swing=e.pointerId;
    tick('hover',panAt(e.clientX));
  });
  document.addEventListener('pointermove',e=>{
    if(swing!==e.pointerId||!e.buttons||!ready())return;
    tick('scrub',panAt(e.clientX));
  });
  for(const name of ['pointerup','pointercancel','lostpointercapture']) {
    document.addEventListener(name,e=>{if(swing===e.pointerId)swing=0;});
  }
  for(const name of ['play','pause','ended']) {
    document.addEventListener(name,e=>{if(e.target.id==='g-video')mix();},true);
  }
  const observer=new MutationObserver(mix);
  observer.observe(document.body,{attributes:true,subtree:true,attributeFilter:['open']});
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)silence();
    else if(enabled) wake();
    mix();
  });
  window.foley={
    get enabled(){return enabled;},
    set, bus, home, enter, leave, lamp, move, tape, action, hit, startStroke, stroke, endStroke,
  };
  wake();
})();

;

/* pizarra.js */
/* Notas de la sala. Solo se guardan trazos en este dispositivo. */
(() => {
  'use strict';
  const colors = [
    ['Rojo','#be2326'], ['Negro','#1e2025'], ['Azul','#164fae'],
    ['Verde','#14734c'], ['Violeta','#713991'], ['Naranja','#d9680d']
  ];
  const paths = {
    undo:'M9 5 3 11l6 6M4 11h10a6 6 0 0 1 6 6v2',
    redo:'m15 5 6 6-6 6M20 11H10a6 6 0 0 0-6 6v2',
    erase:'m3 13 10-10a2 2 0 0 1 3 0l5 5a2 2 0 0 1 0 3L11 21H8l-5-5a2 2 0 0 1 0-3Zm5-5 8 8m-6 5h11',
    clear:'M3 6h18M9 6V3h6v3m-10 0 1 15h12l1-15M10 10v7m4-7v7',
    download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
    check:'m4 12 5 5L20 6',
    link:'M8 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0Zm14 2a3 3 0 1 1-6 0 3 3 0 1 1 6 0Zm-7 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM8 5l8 2m-10 1 5 8m2 0 5-6'
  };
  const icon = name => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
  const button = (action,name) => `<button type="button" data-act="${action}" title="${name}" aria-label="${name}">${icon(action)}</button>`;
  const sheets={
    paper: {key:'bluewhale.pizarra.1',name:'Papel',label:'Hoja cuadriculada',clue:'¿Qué conecta las pistas?',hint:'Dibuja tu teoría. Al volver, verás la hoja en el corcho.',tool:0},
    whiteboard: {key:'bw.pizarra.blanca',name:'Pizarra',label:'Pizarra blanca',clue:'Reconstruye la escena',hint:'Traza un mapa con los rotuladores. El borrador te permite corregirlo.',tool:2},
    wood: {key:'bw.mesa.grabado',name:'Mesa',label:'Mesa de madera',clue:'Deja una marca',hint:'Desliza el dedo o el ratón para rayar la madera. Elige un rotulador para pintar.',tool:-2}
  };
  Object.assign(paths,{
    paper:'M5 2h10l4 4v16H5ZM14 2v5h5M8 11h8m-8 4h6',
    whiteboard:'M2 4h20v14H2zM5 21h14M5 7h1m2 0h1m7 8h3',
    wood:'M2 8h20v4H2zm2 4v8h2v-8m12 0v8h2v-8M2 8l2-4h16l2 4',
    scratch:'M4 20 9 5M10 19l5-15m1 14 5-15M3 9l18 6',
  });
  const empty=()=>({w:0,h:0,lines:[]});
  for(const sheet of Object.values(sheets)){
    Object.assign(sheet,{model:empty(),saved:true,preview:null,undo:[],redo:[],size:1});
    try{
      const data=JSON.parse(localStorage.getItem(sheet.key));
      if(data?.w>0 && data.h>0 && Array.isArray(data.lines) &&
        data.lines.every(s=>Array.isArray(s.p) && s.p.length>=2 && s.p.length%2===0 && s.p.every(Number.isFinite) &&
        Number.isFinite(s.size) && Number.isInteger(s.ink) && s.ink>=-2 && s.ink<colors.length)) sheet.model=data;
    } catch {sheet.saved=false}
  }
  let surface='paper', sheet=sheets.paper, active=null, panel, board, canvas, ro, raf=0;
  let width=0, height=0, scale=1, ratio=1;
  const steps=[2,4.5,10], scratchSteps=[1.5,3.8,7.5], rubberSteps=[16,32,58];
  const sizes=i=>i===-2?scratchSteps:i===-1?rubberSteps:steps;
  function switchTo(id){
    if(!Object.prototype.hasOwnProperty.call(sheets,id))id='paper';
    if(active)end();
    sheet=sheets[id];surface=id;
    panel.dataset.surface=id;
    $('.pb-blank strong').textContent=sheet.clue;
    $('.pb-blank small').textContent=sheet.hint;
    $('.pb-blank i').innerHTML=icon(id==='paper'?'link':id==='wood'?'scratch':'whiteboard');
    canvas.setAttribute('aria-label',sheet.label+' para dibujar con el dedo, el lápiz o el ratón');
    $('.pb-tip').hidden=true;
    act('scratch').hidden=id!=='wood';
    $('.pb-confirm').hidden=true;
    for(const node of panel.querySelectorAll('.pb-tools,.pb-sheet,.pb-top'))node.inert=false;
    for(const b of panel.querySelectorAll('[data-surface-id]')) b.setAttribute('aria-pressed',String(b.dataset.surfaceId===surface));
    status(); resize();
    window.dispatchEvent(new CustomEvent('bwboardsurface',{detail:{surface}}));
  }
  // El veteado, los nudos y los arañazos se generan solo al tocar la mesa.
  function timber(){
    if(sheets.wood.texture)return sheets.wood.texture;
    const c=document.createElement('canvas'),w=c.width=1260,h=c.height=730;
    const g=c.getContext('2d'),img=g.createImageData(w,h),pixels=img.data;
    let seed=9421;
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const lut=Float32Array.from({length:65536},()=>rand()-.5);
    function noise(x,y){
      const ix=Math.floor(x),iy=Math.floor(y),u=x-ix,v=y-iy;
      const a=ix+iy*317;
      return (lut[a&65535]*(1-u)+lut[(a+1)&65535]*u)*(1-v)+(lut[(a+317)&65535]*(1-u)+lut[(a+318)&65535]*u)*v;
    }
    const {sin,cos,hypot,exp,abs}=Math;
    const knotX=[306,987,412],knotY=[157,368,637],tone=[0,-6,9];
    let at=0;
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const board=y<231?0:y<499?1:2;
      const dx=x-knotX[board],dy=y-knotY[board];
      const r=hypot(dx*.38,dy), b=board*193;
      const ripple=dy*1.6*exp(-r*.027)+5.4*noise(x*.004,(y+b)*.013)+2.4*noise(x*.012,y*.03)+3.6*sin(x*.006+y*.002+b);
      const Y=y+b-ripple;
      const phase=Y*.33+noise(x*.0014,Y*.019)*7.5+sin(x*.004+Y*.006)*2.1;
      const band=sin(phase)+sin(phase*.31)*.72;
      const knot=exp(-r*.085);
      const grain=24*noise(x*.006,Y*.18)+28*noise(x*.017,Y*.92)+19*noise(x*.11,Y*2.9)+band*6+19*noise(x*.002,Y*.014)-12*Math.pow(abs(sin(phase*1.27)),18);
      const n=(rand()-.5)*12+grain-38*knot+22*knot*cos(r*1.32);
      const shade=20-38*((x/w-.66)**2+(y/h-.38)**2) +tone[board];
      pixels[at++]=114+shade+n;
      pixels[at++]=70+shade*.75+n*.76;
      pixels[at++]=41+shade*.56+n*.58;
      pixels[at++]=255;
    }
    g.putImageData(img,0,0);
    for(const y of [231,499]){
      const shadow=g.createLinearGradient(0,y-6,0,y+5);
      [ [0,'#1b080000'],[.36,'#1b080024'],[.45,'#170901b0'],[.54,'#100501ed'],[.69,'#e6b77899'],[1,'#e6b77800'] ].forEach(([d,k])=>shadow.addColorStop(d,k));
      g.fillStyle=shadow;g.fillRect(0,y-6,w,11);
    }
    for(let i=0;i<620;i++){
      const x=rand()*w,y=rand()*h;
      const dx=rand()**3*95-2,dy=(rand()-.5)*dx*1.14;
      g.lineWidth=.2+rand()**3*1.1;
      g.strokeStyle=i%2?'#24160955':'#ffce8b45';
      g.beginPath();g.moveTo(x,y);g.lineTo(x+dx,y+dy);g.stroke();
    }
    return sheets.wood.texture=c;
  }
  function material(target,s){
    const c=target.getContext('2d'),w=target.width,h=target.height;
    if(s==='wood'){
      c.drawImage(timber(),0,0,w,h);
      const halo=c.createRadialGradient(w*.74,h*.2,0,w*.7,h*.32,Math.max(w,h)*.86);
      halo.addColorStop(0,'#ffc17733');halo.addColorStop(.51,'#200f0508');halo.addColorStop(1,'#120803b3');
      c.fillStyle=halo;c.fillRect(0,0,w,h);
    }else if(s==='whiteboard'){
      const sheen=c.createLinearGradient(0,0,w,h*.34);
      [[0,'#b8bfbd'],[.21,'#d7dcda'],[.56,'#ecedea'],[.75,'#e7eae7'],[.78,'#f3f5f1'],[.805,'#eaece8'],[.84,'#eeefeb'],[1,'#bec9c9']].forEach(([k,v])=>sheen.addColorStop(k,v));
      c.fillStyle=sheen;c.fillRect(0,0,w,h);
      c.save();c.scale(w/1000,h/640);
      for(let i=1;i<72;i++){
        c.lineWidth=7+i%26;
        c.strokeStyle=['#ffffff13','#68777606','#71889106'][i%3];
        c.beginPath();c.arc(i*619%1174-60,i*557%800,136+i*13%183,1+i*.24,1.8+i*.24);c.stroke();
      }
      c.restore();
    }else{
      const paper=c.createLinearGradient(0,h,w,0);
      paper.addColorStop(0,'#eaddc2'); paper.addColorStop(1,'#faf1dc');
      c.fillStyle=paper;c.fillRect(0,0,w,h);
      c.fillStyle='#80959c35';
      const spacing=Math.max(w,h)/36, line=Math.max(1,spacing*.035);
      for(let i=0;i<Math.max(w,h);i+=spacing) {
        c.fillRect(Math.round(i),0,line,h);
        c.fillRect(0,Math.round(i),w,line);
      }
      c.fillStyle='#a02f2b42';c.fillRect(w*.068,0,line,h);
    }
  }
  const cursors=colors.map(([,color])=>{
    const pen=`<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48">
      <defs><linearGradient id="t"><stop stop-color="#000" stop-opacity=".55"/><stop offset=".35" stop-color="#fff" stop-opacity=".45"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".65"/></linearGradient></defs>
      <g transform="translate(4 44) rotate(45)">
        <path d="M-2 0v-8h4v6z" fill="${color}"/>
        <rect x="-5.5" y="-56" width="11" height="44" rx="2" fill="#eee7d6" stroke="#483e31" stroke-width=".6"/>
        <path d="M-5-7h10v-8H-5z" fill="#ddd7c8"/>
        <path d="M-6-12H6v-11H-6zM-5-26H5v-2H-5zM-5-51H5v-4H-5z" fill="${color}"/>
        <path d="M-5.5-7h11v-48h-11z" fill="url(#t)"/>
      </g></svg>`;
    return 'url("data:image/svg+xml,'+encodeURIComponent(pen)+'") 4 44, crosshair';
  });
  function paint(ctx,line,s){
    const {ink,size,p}=line;
    const scratch=ink===-2,rubber=ink===-1;
    ctx.globalCompositeOperation=rubber?'destination-out':'source-over';
    ctx.lineCap=ctx.lineJoin='round';
    const path=new Path2D();
    path.moveTo(p[0],p[1]);
    for(let i=2;i<p.length-2;i+=2)
      path.quadraticCurveTo(p[i],p[i+1],(p[i]+p[i+2])/2,(p[i+1]+p[i+3])/2);
    path.lineTo(p[p.length-2]+(p.length===2?.01:0),p[p.length-1]);
    function pass(col,weight,opacity,x=0,y=0){
      ctx.save();ctx.translate(x*size,y*size);ctx.globalAlpha=opacity;ctx.lineWidth=weight*size;ctx.strokeStyle=col;ctx.stroke(path);ctx.restore();
    }
    if(rubber){pass('#000',1,1);return}
    if(scratch){
      pass('#2e1304',1.33,.75);
      pass('#ffe3a1',1.12,.87,.13,.16);
      pass('#281407',.98,.93,-.03,-.04);
      pass('#ad6634',.63,.98,-.02,-.01);
      pass('#edb978',.35,.93,.12,.08);
      ctx.setLineDash([.86*size,.52*size,2.2*size,1.21*size]);
      pass('#ffecb3',.20,.69,.14,.08);
      ctx.setLineDash([]);
    }else{
      const col=colors[ink][1];
      pass(col,1.08,s==='wood'?.77:.66);
      pass(col,.71,.64,-.10,.02);
      pass('#fff8d7',.085,s==='whiteboard'?.18:.11,.24,.14);
      pass('#120c0d',.13,.14,-.28,-.19);
    }
  }
  // Separar la base de los trazos y el trazo activo evita repasar el historial con cada movimiento.
  function draw(target,factor,s,model){
    const c=target.getContext('2d');
    c.clearRect(0,0,target.width,target.height);
    c.save();c.translate(target.width/2,target.height/2);c.scale(factor,factor);
    for(const line of model.lines)paint(c,line,s);
    c.restore();
  }
  function image(res,s,preview){
    const {model}=sheets[s];
    const out=document.createElement('canvas');
    const aspect=preview&&s!=='paper'?s==='wood'?2:1.5:model.w/model.h;
    out.width=Math.max(1,Math.round(res*Math.min(1,aspect)));
    out.height=Math.max(1,Math.round(res*Math.min(1,1/aspect)));
    const factor=Math.min(out.width/model.w,out.height/model.h);
    draw(out,factor,s,model);
    if(!(preview&&s==='wood')){
      const bg=document.createElement('canvas');bg.width=out.width;bg.height=out.height;
      material(bg,s);
      const c=out.getContext('2d');c.globalCompositeOperation='destination-over';c.drawImage(bg,0,0);
    }
    return out;
  }
  window.boardPreview=(s='paper')=>{
    const item=sheets[s];if(!item?.model?.lines.length)return '';
    return item.preview ||=image(s==='wood'?760:480,s,true).toDataURL('image/png');
  };
  const $ = sel => panel.querySelector(sel);
  const act = name => $('[data-act="'+name+'"]');
  const dry=document.createElement('canvas');
  function refresh(){
    raf=0;
    const c=canvas.getContext('2d');
    c.clearRect(0,0,canvas.width,canvas.height);c.drawImage(dry,0,0);
    if(active){
      c.save();c.translate(canvas.width/2,canvas.height/2);c.scale(ratio*scale,ratio*scale);
      paint(c,active.line,surface);c.restore();
    }
  }
  function settle(){
    const {model}=sheet;
    scale=model.w?Math.min(width/model.w,height/model.h):1;
    draw(dry,ratio*scale,surface,model);refresh();
  }
  function resize(){
    const rect=canvas.getBoundingClientRect();
    if(!rect.width || !rect.height)return;
    if(active)end();
    width=rect.width;height=rect.height;
    ratio=Math.max(1,Math.min(window.devicePixelRatio || 1,2.5));
    const bg=$('.pb-material');
    canvas.width=dry.width=bg.width=Math.round(width*ratio);
    canvas.height=dry.height=bg.height=Math.round(height*ratio);
    material(bg,surface);settle();
  }
  function status(){
    const {model,undo,redo,saved,size,tool:ink}=sheet;
    act('undo').disabled=!undo.length;
    act('redo').disabled=!redo.length;
    act('clear').disabled=act('download').disabled=!model.lines.length;
    $('.pb-blank').hidden=!!model.lines.length||!!active;
    const state=$('.pb-state');
    const message=saved?'Guardado local':'Solo en esta pestaña';
    state.setAttribute('aria-label',message);
    if(state.title!==message){state.title=message;state.innerHTML=icon('check')+'<span>'+message+'</span>'}
    panel.querySelectorAll('[data-ink]').forEach((b,i)=>b.setAttribute('aria-pressed',i===ink));
    panel.querySelectorAll('[data-size]').forEach((b,i)=>b.setAttribute('aria-pressed',i===size));
    act('erase').setAttribute('aria-pressed',ink===-1);
    act('scratch').setAttribute('aria-pressed',ink===-2);
    panel.style.setProperty('--ink',ink===-1?'#777':ink===-2?'#ffdcac':colors[ink][1]);
    canvas.style.cursor=ink<0?'crosshair':cursors[ink];
    $('.pb-tip').style.width=sizes(ink)[size]+'px';
  }
  function update(next){
    sheet.model=next;
    sheet.preview=null;
    try{
      if(next.lines.length)localStorage.setItem(sheet.key,JSON.stringify(next));
      else localStorage.removeItem(sheet.key);
      sheet.saved=true;
    }catch{sheet.saved=false}
    status();settle();
    window.dispatchEvent(new CustomEvent('bwboardchange',{detail:{surface}}));
  }
  function commit(next){
    sheet.undo.push(sheet.model);
    if(sheet.undo.length>90)sheet.undo.shift();
    sheet.redo.length=0;
    update(next);
  }
  function history(from,to){
    if(active||!from.length)return;
    window.foley?.hit(surface==='paper'?'paper':'click',.15,.42);
    to.push(sheet.model);update(from.pop());
  }
  function addPoint(e) {
    const a=active, p=a.line.p;
    const x=Math.round(10*(e.clientX-a.cx)/scale)/10;
    const y=Math.round(10*(e.clientY-a.cy)/scale)/10;
    if (p.length && Math.hypot(x-p[p.length-2],y-p[p.length-1])*scale<.65) return;
    a.w=Math.max(a.w,Math.abs(x)*2+a.line.size);
    a.h=Math.max(a.h,Math.abs(y)*2+a.line.size);
    p.push(x,y);
  }
  function start(e) {
    const {tool:ink,size,model}=sheet;
    if(active || e.button!==0 || !e.isPrimary || (ink===-1 && !model.lines.length))return;
    if(!width)resize();
    if(!width||!height)return;
    const rect=canvas.getBoundingClientRect();
    canvas.setPointerCapture(e.pointerId);
    active={id:e.pointerId,cx:rect.left+width/2,cy:rect.top+height/2,w:model.w||width,h:model.h||height,
      line:{ink,size:sizes(ink)[size]/scale,p:[]}};
    window.foley?.startStroke(e,ink<0,size);
    if(ink===-2){active.last=e.timeStamp;window.foley?.hit('wheel',.12,.32)}
    addPoint(e);
    $('.pb-blank').hidden=true;
    refresh();
  }
  function move(e) {
    if(e.pointerType!=='touch'){
      const dot=$('.pb-tip'), rect=canvas.getBoundingClientRect();
      dot.hidden=false;
      dot.style.left=e.clientX-rect.left+'px';
      dot.style.top=e.clientY-rect.top+'px';
    }
    if(!active || e.pointerId!==active.id)return;
    window.foley?.stroke(e);
    if(active.line.ink===-2&&e.timeStamp-active.last>65){
      window.foley?.hit('tracking',.05,.34);active.last=e.timeStamp;
    }
    const events=e.getCoalescedEvents?.();
    if(events?.length) for(const sample of events)addPoint(sample);
    else addPoint(e);
    if(!raf)raf=requestAnimationFrame(refresh);
  }
  function end(e) {
    if(!active || (e && active.id!==e.pointerId))return;
    window.foley?.endStroke();
    if(e?.type==='pointerup')addPoint(e);
    const {line,w,h}=active;
    active=null;
    cancelAnimationFrame(raf);
    commit({w:Math.min(w,width/scale),h:Math.min(h,height/scale),lines:sheet.model.lines.concat(line)});
  }
  function download() {
    const name=sheet.name;
    image(2000,surface,false).toBlob(blob=>{
      if(!blob)return;
      const link=document.createElement('a');
      link.href=URL.createObjectURL(blob);
      link.download='BLUEWHALE-'+name+'.png';
      link.click();
      setTimeout(()=>URL.revokeObjectURL(link.href),30000);
    });
  }
  function confirm(show) {
    $('.pb-confirm').hidden=!show;
    $('.pb-sheet').inert=$('.pb-top').inert=show;
    $('.pb-tools').inert=show;
    (show ? act('cancel') : act('clear')).focus({preventScroll:true});
  }
  function action(e) {
    const b=e.target.closest('button');
    if(!b || active)return;
    const {undo,redo}=sheet;
    if(b.dataset.surfaceId){
      window.foley?.hit(b.dataset.surfaceId==='paper'?'paper':'box',-.18,.65);
      switchTo(b.dataset.surfaceId);return;
    }
    if(b.dataset.ink!=null||b.dataset.act==='erase')window.foley?.hit('cap',-.26);
    else if(!['undo','redo'].includes(b.dataset.act))window.foley?.hit('click',.17);
    if(b.dataset.ink!=null) sheet.tool=sheet.lastInk=Number(b.dataset.ink);
    if(b.dataset.size!=null) sheet.size=Number(b.dataset.size);
    if(sheet.tool!==-1)sheet.beforeErase=sheet.tool;
    switch (b.dataset.act) {
      case 'erase': sheet.tool=sheet.tool===-1?(sheet.beforeErase??0):-1;break;
      case 'scratch': sheet.tool=sheet.tool===-2?(sheet.lastInk??0):-2;break;
      case 'undo': history(undo,redo);break;
      case 'redo': history(redo,undo);break;
      case 'clear': confirm(true);break;
      case 'cancel': confirm(false);break;
      case 'confirm': confirm(false); commit(empty()); act('undo').focus({preventScroll:true});break;
      case 'download': download();break;
    }
    status();
  }
  window.initBoard = (element, id='paper') => {
    if (board===element && element.contains(panel)) {switchTo(id);return;}
    end();
    ro?.disconnect();
    board=element;
    board.innerHTML=`
      <div class="pb-panel">
        <div class="pb-top">
          <div class="pb-tabs" role="group" aria-label="Superficie">
          ${Object.entries(sheets).map(([id,obj])=>`<button type="button" data-surface-id="${id}" title="${obj.label}">${icon(id)}${obj.name}</button>`).join('')}
          </div>
          <span role="status" class="pb-state"></span>
        </div>
        <div class="pb-sheet">
          <div class="pb-page">
            <canvas class="pb-material" aria-hidden="true"></canvas>
            <canvas class="pb-canvas"></canvas>
            <div class="pb-tip" hidden></div>
            <div class="pb-blank" aria-hidden="true"><i></i><strong></strong><small></small></div>
          </div>
        </div>
        <div class="pb-tools">
          <div class="pb-markers" role="group" aria-label="Rotuladores">
            ${colors.map(([name,color],i)=>`<button type="button" style="--pigment:${color}" data-ink="${i}" title="${name}" aria-label="Rotulador ${name.toLowerCase()}"><i><em></em><span></span></i></button>`).join('')}
          </div>
          <button type="button" data-act="scratch" title="Rayar la madera" aria-label="Rayar la madera">${icon('scratch')} Rayar</button>
          <div class="pb-options">
            <div role="group" aria-label="Grosor" class="pb-sizes">
              ${['Fino','Medio','Grueso'].map((name,i)=>`<button type="button" data-size="${i}" title="${name}" aria-label="Trazo ${name.toLowerCase()}"><i></i></button>`).join('')}
            </div>
            ${button('erase','Borrador')}
            <div class="pb-space"></div>
            ${button('undo','Deshacer')}${button('redo','Rehacer')}
            <div class="pb-space"></div>
            ${button('download','Descargar PNG')}${button('clear','Borrar todos los trazos')}
          </div>
        </div>
        <div class="pb-confirm" hidden role="alertdialog" aria-modal="true" aria-label="Borrar todos los trazos">
          <div><strong>¿Quieres borrar todos los trazos?</strong><p>Puedes deshacerlo mientras sigas en esta pestaña.</p>
          <div><button type="button" data-act="cancel">Cancelar</button><button type="button" data-act="confirm">Borrar todo</button></div></div>
        </div>
      </div>`;
    panel=board.firstElementChild;
    canvas=$('.pb-canvas');
    canvas.onpointerdown=start;
    canvas.onpointermove=move;
    canvas.onpointerleave=()=>{$('.pb-tip').hidden=true;};
    canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=end;
    panel.onclick=action;
    switchTo(id);
    ro=new ResizeObserver(resize);
    ro.observe(canvas);
  };
  document.addEventListener('keydown',e=>{
    if(!panel?.isConnected || !panel.getClientRects().length)return;
    if(!$('.pb-confirm').hidden) {
      if(e.key==='Escape'){ e.preventDefault(); e.stopPropagation(); confirm(false); }
      return;
    }
    if(!(e.ctrlKey || e.metaKey) || e.altKey || !['z','y'].includes(e.key.toLowerCase()))return;
    e.preventDefault();
    const {undo,redo}=sheet;
    if (e.key.toLowerCase()==='y' || e.shiftKey) history(redo,undo);
    else history(undo,redo);
  },true);
})();
