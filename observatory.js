(() => {
  'use strict';
  const $ = (q, r = document) => r.querySelector(q);
  const $$ = (q, r = document) => [...r.querySelectorAll(q)];
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = reduced.matches;
  const storage = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k,v) { try { localStorage.setItem(k,v); } catch {} } };
  const theme = storage.get('sd-theme');
  if (theme === 'dark' || theme === 'light') root.dataset.theme = theme;
  const themeButton = $('#theme-toggle');
  function syncTheme() { themeButton.setAttribute('aria-pressed', String(root.dataset.theme === 'dark')); }
  syncTheme();
  themeButton.addEventListener('click', () => { root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'; storage.set('sd-theme',root.dataset.theme); syncTheme(); drawField(performance.now(),true); });
  const motionButton = $('#motion-toggle');
  function updateMotion() {
    root.dataset.motion = paused ? 'paused' : 'running';
    motionButton.setAttribute('aria-pressed', String(paused));
    motionButton.setAttribute('aria-label', paused ? 'Resume animation' : 'Pause animation');
    $('#motion-icon').innerHTML = paused ? '<path d="m7 4 12 8-12 8Z"/>' : '<path d="M8 5v14M16 5v14"/>';
    startField();
  }
  motionButton.addEventListener('click', () => { paused = !paused; updateMotion(); });
  reduced.addEventListener('change', () => { paused = reduced.matches; updateMotion(); });
  $('#menu-toggle').addEventListener('click', e => { const open = e.currentTarget.getAttribute('aria-expanded') !== 'true'; e.currentTarget.setAttribute('aria-expanded',String(open)); $('#main-nav').classList.toggle('is-open',open); });
  $$('#main-nav a').forEach(a => a.addEventListener('click', () => { $('#main-nav').classList.remove('is-open'); $('#menu-toggle').setAttribute('aria-expanded','false'); }));
  function clock() { $('#local-time').textContent = new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Berlin',hour:'2-digit',minute:'2-digit'}).format(new Date()); }
  clock(); setInterval(clock,60000);
  $('#year').textContent = new Date().getFullYear();
  let scrollQueued = false;
  window.addEventListener('scroll', () => { if (!scrollQueued) { scrollQueued = true; requestAnimationFrame(() => { const total = document.documentElement.scrollHeight-innerHeight; $('#reading-progress').style.width = `${total ? scrollY/total*100 : 0}%`; scrollQueued=false; }); } }, {passive:true});

  // Deterministic mathematical forms. This is generative artwork, not a research result.
  const field = $('#field-canvas'), ctx = field.getContext('2d');
  let fw = 0, fh = 0, phase = 0, mode = 0, previousMode = 0, morphStart = 0, raf = 0, lastFrame = 0, active = true, lastTime = 0;
  const pointer = {x:0,y:0,tx:0,ty:0};
  const modes = ['Matter','Signal','Motion'];
  const modeNotes = ['An invitation to wander','Finding structure in noise','Ideas becoming movement'];
  const totalPoints = innerWidth < 700 ? 2100 : 3600;
  const points = Array.from({length:totalPoints}, (_,i) => {
    const u = (i * 2.399963229728653) % (Math.PI*2);
    const v = Math.acos(1 - 2*(i+.5)/totalPoints);
    return {u,v,i,seed:Math.sin(i*127.1)*43758.5453%1};
  });
  function form(p,m,t) {
    const u=p.u,v=p.v,i=p.i;
    if(m===0) {
      const a=u, b=v*2;
      const r=.77+.265*Math.cos(b);
      return [r*Math.cos(a), .265*Math.sin(b), r*Math.sin(a)];
    }
    if(m===1) {
      const x=(i/totalPoints-.5)*2.5;
      const angle=u*3;
      const amp=.31+.18*Math.cos(x*3.2+t*.4);
      return [x,Math.sin(x*7.2+t*.7)*.36+Math.cos(angle)*amp,Math.sin(angle)*amp];
    }
    const k = i%3;
    const a=i/totalPoints*Math.PI*12;
    const r=.25+.58*i/totalPoints;
    return [Math.cos(a+k*2.094)*r,Math.sin(a+k*2.094)*r,(i/totalPoints-.5)*1.4];
  }
  function resizeField() {
    const box=field.getBoundingClientRect(); fw=box.width;fh=box.height;
    const dpr=Math.min(devicePixelRatio || 1,1.75);
    field.width=Math.round(fw*dpr);field.height=Math.round(fh*dpr);ctx?.setTransform(dpr,0,0,dpr,0,0);
    drawField(performance.now(),true);
  }
  function drawField(now,force=false) {
    if(!ctx || !fw || !fh) return;
    if(!force && now-lastFrame<32) return;
    const dt=lastTime ? Math.min(now-lastTime,70) : 16;lastTime=now;lastFrame=now;
    if(!paused && !document.hidden) phase+=dt*.00016;
    pointer.x+=(pointer.tx-pointer.x)*.06;pointer.y+=(pointer.ty-pointer.y)*.06;
    ctx.clearRect(0,0,fw,fh);
    const dark=true;
    const scale=Math.min(fw*.405,fh*.49), cx=fw*.54,cy=fh*.50;
    const rot=phase+pointer.x*.5, tilt=-.55+pointer.y*.3;
    const ease=paused?1:Math.min(1,(now-morphStart)/1000);const mix=ease*ease*(3-2*ease);
    const sin=Math.sin(rot),cos=Math.cos(rot),st=Math.sin(tilt),ct=Math.cos(tilt);
    // A subtle reference orbit adds depth without a heavyweight 3D runtime.
    ctx.save();ctx.translate(cx,cy);ctx.rotate(-.27);ctx.scale(1,.39);ctx.beginPath();ctx.ellipse(0,0,scale*1.3,scale*1.3,0,0,Math.PI*2);ctx.strokeStyle=dark?'#5c765335':'#637b542c';ctx.lineWidth=.7;ctx.stroke();ctx.restore();
    const render=[];
    for(const p of points) {
      const b=form(p,mode,phase),a=mix<1?form(p,previousMode,phase):b;
      const x=a[0]+(b[0]-a[0])*mix,y=a[1]+(b[1]-a[1])*mix,z=a[2]+(b[2]-a[2])*mix;
      const x1=x*cos-z*sin,z1=x*sin+z*cos,y1=y*ct-z1*st,z2=y*st+z1*ct;
      const perspective=2.9/(2.9+z2);
      render.push({x:cx+x1*scale*perspective,y:cy+y1*scale*perspective,z:z2,i:p.i});
    }
    render.sort((a,b)=>b.z-a.z);
    for(const p of render) {
      const depth=Math.max(.14,Math.min(1,(1.65-p.z)/2.2));
      ctx.fillStyle=dark?`rgba(${p.i%11===0?'240,203,129':'165,192,219'},${depth*.83})`:`rgba(${p.i%11===0?'127,151,65':'45,88,57'},${depth*.72})`;
      const radius=(p.i%19===0?1.6:1.03)*Math.max(.6,depth);
      ctx.beginPath();ctx.arc(p.x,p.y,radius,0,Math.PI*2);ctx.fill();
    }
    const guide=dark?'#59724a55':'#8a9a7b4a';ctx.strokeStyle=guide;ctx.lineWidth=.6;
    for(const [x,y] of [[cx-scale*1.16,cy-scale*.9],[cx+scale*1.15,cy+scale*.78]]) {ctx.beginPath();ctx.moveTo(x-6,y);ctx.lineTo(x+6,y);ctx.moveTo(x,y-6);ctx.lineTo(x,y+6);ctx.stroke();}
  }
  function tick(now) { raf=0;drawField(now); if(active && !paused && !document.hidden) raf=requestAnimationFrame(tick); }
  function startField() { if(raf) cancelAnimationFrame(raf);raf=0;lastTime=0;drawField(performance.now(),true);if(active&&!paused&&!document.hidden) raf=requestAnimationFrame(tick); }
  new ResizeObserver(resizeField).observe(field);
  new IntersectionObserver(entries=>{active=entries[0].isIntersecting;startField();},{threshold:0}).observe(field);
  document.addEventListener('visibilitychange',startField);
  $('#field-art').addEventListener('pointermove',e=>{const b=field.getBoundingClientRect();pointer.tx=(e.clientX-b.left)/b.width-.5;pointer.ty=(e.clientY-b.top)/b.height-.5;if(paused)drawField(performance.now(),true);},{passive:true});
  $('#field-art').addEventListener('pointerleave',()=>{pointer.tx=0;pointer.ty=0;});
  $$('[data-field]').forEach(b=>b.addEventListener('click',()=>{previousMode=mode;mode=Number(b.dataset.field);morphStart=performance.now();$$('[data-field]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));$('#field-name').textContent=modes[mode];$('#field-note').textContent=modeNotes[mode];startField();}));
  updateMotion();

  const revealObserver=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('seen');e.target.classList.remove('pending');revealObserver.unobserve(e.target);} }),{threshold:.07});
  $$('.reveal').forEach(e=>{e.classList.add('pending');revealObserver.observe(e);});
  root.classList.add('js');
  $$('[data-filter]').forEach(button=>button.addEventListener('click',()=>{const f=button.dataset.filter;$$('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));let shown=0;$$('[data-category]').forEach(p=>{p.hidden=f!=='all'&&!p.dataset.category.split(' ').includes(f);if(!p.hidden){shown++;p.classList.remove('pending');p.classList.add('seen');}});$('#filter-status').textContent=`${shown} ${shown===1?'project':'projects'} shown`;}));

  // A keyboard-accessible command menu, with entirely local search.
  const command=$('#command-dialog'), commandInput=$('#command-search');
  function showCommand(){command.showModal();document.body.classList.add('dialog-open');commandInput.value='';filterCommands();commandInput.focus();}
  $('#command-open').addEventListener('click',showCommand);
  document.addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();if(command.open) command.close();else showCommand();}});
  function filterCommands(){const q=commandInput.value.trim().toLowerCase();let n=0;$$('.command-list a').forEach(a=>{a.hidden=!a.textContent.toLowerCase().includes(q);if(!a.hidden)n++;});$('#search-empty').hidden=n>0;}
  commandInput.addEventListener('input',filterCommands);
  commandInput.addEventListener('keydown',e=>{if(e.key==='ArrowDown'){e.preventDefault();$('.command-list a:not([hidden])')?.focus();}if(e.key==='Enter')$('.command-list a:not([hidden])')?.click();});
  $$('.command-list a').forEach(a=>a.addEventListener('click',()=>command.close()));
  $$('.dialog').forEach(d=>{d.addEventListener('close',()=>document.body.classList.remove('dialog-open'));d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();}});});
  $$('[data-close]').forEach(b=>b.addEventListener('click',()=>b.closest('dialog').close()));
  $$('[data-case]').forEach(b=>b.addEventListener('click',()=>{const template=$(`#case-${b.dataset.case}`);$('#case-content').replaceChildren(template.content.cloneNode(true));$('#case-dialog').showModal();document.body.classList.add('dialog-open');}));

  // Native tabs preserve keyboard navigation and do not load videos until requested.
  const labTabs=$$('[role=tab]');
  function showLab(tab){labTabs.forEach(t=>{const selected=t===tab;t.setAttribute('aria-selected',String(selected));t.tabIndex=selected?0:-1;$('#'+t.getAttribute('aria-controls')).hidden=!selected;});if(tab.id==='tab-detector'){requestAnimationFrame(drawMap);}if(tab.id!=='tab-robot'){$('#robot-video').pause();}$('#detector-note').hidden=tab.id!=='tab-detector';if(tab.id==='tab-robot'&&!$('#robot-video').getAttribute('src')){loadSimulation();}}
  labTabs.forEach((t,i)=>{t.addEventListener('click',()=>showLab(t));t.addEventListener('keydown',e=>{let next;if(e.key==='ArrowRight')next=(i+1)%labTabs.length;if(e.key==='ArrowLeft')next=(i+labTabs.length-1)%labTabs.length;if(e.key==='Home')next=0;if(e.key==='End')next=labTabs.length-1;if(next!==undefined){e.preventDefault();showLab(labTabs[next]);labTabs[next].focus();}});});
  const simulations={duo:{src:'assets/robotics-duobench-clean.mp4',title:'Two arms. One handover.',prompt:'Grasp the white cube with the right arm, hand it to the left, and place it in the bowl.',note:'Simulation expert replay. Demonstrates the task and controller interface; this is not learned-policy task completion.'},bowl:{src:'assets/robotics-additional.mp4',title:'A smaller task. A useful test.',prompt:'Single-arm cube placement into a bowl.',note:'Recorded single-arm simulation. A supporting demonstration of manipulation research.'},libero:{src:'assets/robotics-libero.mp4',title:'A benchmark, in motion.',prompt:'LIBERO single-arm simulation smoke test.',note:'Recorded benchmark footage. A software integration check, not evidence of general robotic capability.'}};
  function loadSimulation(){const s=simulations[$('#simulation-choice').value];const video=$('#robot-video');video.pause();video.src=s.src;video.load();$('#simulation-title').textContent=s.title;$('#simulation-prompt').textContent=s.prompt;$('#simulation-note').textContent=s.note;}
  $('#simulation-choice').addEventListener('change',loadSimulation);

  // Calibrated ST5937 data, already interpolated in the source repository.
  // This viewer samples the provided map; it never synthesizes QE measurements.
  const mapCanvas=$('#qe-map'),mapCtx=mapCanvas.getContext('2d');let mapData=null,mapImage=null,mapGeometry=null;
  const sliceCanvas=$('#qe-slice'),sliceCtx=sliceCanvas.getContext('2d');
  function interpolateColor(t){const stops=[[23,47,68],[37,184,155],[230,233,142]];const a=t<.5?stops[0]:stops[1],b=t<.5?stops[1]:stops[2],f=t<.5?t*2:(t-.5)*2;return a.map((v,i)=>Math.round(v+(b[i]-v)*f));}
  function mapValue(r,angle){const ri=Math.max(0,Math.min(mapData.radii_mm.length-1,Math.round(r/136.7*(mapData.radii_mm.length-1))));const ai=Math.round((((angle%360)+360)%360)/(mapData.azimuth_deg[1]-mapData.azimuth_deg[0]))%mapData.azimuth_deg.length;return mapData.values[ri][ai];}
  function makeMapImage(){const size=400;const c=document.createElement('canvas');c.width=c.height=size;const cctx=c.getContext('2d'),im=cctx.createImageData(size,size);for(let y=0;y<size;y++)for(let x=0;x<size;x++){const dx=(x-size/2)/(size/2-2),dy=(size/2-y)/(size/2-2),r=Math.hypot(dx,dy);if(r>1)continue;const val=mapValue(r*136.7,Math.atan2(dy,dx)*180/Math.PI),j=(y*size+x)*4;if(!Number.isFinite(val))continue;const col=interpolateColor(Math.max(0,Math.min(1,(val-5)/25)));im.data[j]=col[0];im.data[j+1]=col[1];im.data[j+2]=col[2];im.data[j+3]=255;}cctx.putImageData(im,0,0);mapImage=c;}
  function drawMap(){if(!mapCtx)return;const rect=mapCanvas.getBoundingClientRect();if(!rect.width||!rect.height)return;const dpr=Math.min(devicePixelRatio||1,2);mapCanvas.width=rect.width*dpr;mapCanvas.height=rect.height*dpr;mapCtx.setTransform(dpr,0,0,dpr,0,0);const w=rect.width,h=rect.height,cx=w/2,cy=h/2+2,r=Math.min(w*.34,h*.365);mapGeometry={cx,cy,r,w,h};mapCtx.clearRect(0,0,w,h);if(!mapImage){mapCtx.fillStyle='#bdccae';mapCtx.font='14px sans-serif';mapCtx.textAlign='center';mapCtx.fillText('Loading calibrated response map…',cx,cy);return;}mapCtx.drawImage(mapImage,cx-r,cy-r,r*2,r*2);mapCtx.strokeStyle='#eff5df33';mapCtx.lineWidth=.7;for(const f of [.33,.66,1]){mapCtx.beginPath();mapCtx.arc(cx,cy,r*f,0,Math.PI*2);mapCtx.stroke();}for(let a=0;a<360;a+=45){const t=a*Math.PI/180;mapCtx.beginPath();mapCtx.moveTo(cx,cy);mapCtx.lineTo(cx+Math.cos(t)*r,cy-Math.sin(t)*r);mapCtx.stroke();}const angle=Number($('#qe-angle').value)*Math.PI/180;mapCtx.strokeStyle='#f0ffd4';mapCtx.lineWidth=1.5;mapCtx.setLineDash([4,5]);mapCtx.beginPath();mapCtx.moveTo(cx,cy);mapCtx.lineTo(cx+Math.cos(angle)*r,cy-Math.sin(angle)*r);mapCtx.stroke();mapCtx.setLineDash([]);mapCtx.fillStyle='#dae9cb';mapCtx.font='11px monospace';mapCtx.textAlign='center';for(const [a,label]of [[0,'0°'],[90,'90°'],[180,'180°'],[270,'270°']]){const t=a*Math.PI/180;mapCtx.fillText(label,cx+Math.cos(t)*(r+23),cy-Math.sin(t)*(r+23)+4);}drawSlice();}
  function drawSlice(){if(!mapData||!sliceCtx)return;const angle=Number($('#qe-angle').value);$('#qe-profile-summary').textContent=`Centre: ${mapValue(0,angle).toFixed(2)}% QE · Edge: ${mapValue(136.7,angle).toFixed(2)}% QE`;const box=sliceCanvas.getBoundingClientRect(),w=box.width,h=box.height;if(!w)return;const dpr=Math.min(devicePixelRatio||1,2);sliceCanvas.width=w*dpr;sliceCanvas.height=h*dpr;sliceCtx.setTransform(dpr,0,0,dpr,0,0);sliceCtx.clearRect(0,0,w,h);sliceCtx.strokeStyle='#4a6145';sliceCtx.lineWidth=.5;for(const f of [.25,.5,.75]){sliceCtx.beginPath();sliceCtx.moveTo(0,h*f);sliceCtx.lineTo(w,h*f);sliceCtx.stroke();}sliceCtx.beginPath();for(let i=0;i<mapData.radii_mm.length;i++){const val=mapValue(mapData.radii_mm[i],Number($('#qe-angle').value)),x=i/(mapData.radii_mm.length-1)*w,y=h-7-(val/35)*(h-14);if(i===0)sliceCtx.moveTo(x,y);else sliceCtx.lineTo(x,y);}sliceCtx.strokeStyle='#d4ef86';sliceCtx.lineWidth=2;sliceCtx.stroke();}
  $('#qe-angle').addEventListener('input',e=>{$('#qe-angle-value').textContent=e.target.value+'°';drawMap();});
  mapCanvas.addEventListener('pointermove',e=>{if(!mapData||!mapGeometry)return;const b=mapCanvas.getBoundingClientRect(),g=mapGeometry,dx=e.clientX-b.left-g.cx,dy=g.cy-(e.clientY-b.top),fraction=Math.hypot(dx,dy)/g.r;if(fraction>1){$('#map-readout').textContent='Move over the detector to sample';return;}const v=mapValue(fraction*136.7,Math.atan2(dy,dx)*180/Math.PI);$('#map-readout').textContent=Number.isFinite(v)?`r = ${(fraction*136.7).toFixed(1)} mm · QE = ${v.toFixed(2)}%`:'No data at this position';},{passive:true});
  new ResizeObserver(()=>{if(!$('#panel-detector').hidden)drawMap();}).observe(mapCanvas);
  new IntersectionObserver((entries,o)=>{if(entries.some(e=>e.isIntersecting)){fetch('assets/st5937-qe-percent.json').then(r=>{if(!r.ok)throw new Error('map unavailable');return r.json();}).then(data=>{mapData=data;makeMapImage();drawMap();$('#map-readout').textContent='Move over the detector to sample';}).catch(()=>{$('#map-readout').textContent='Map unavailable. Open the full explorer.';});o.disconnect();}},{rootMargin:'250px'}).observe(mapCanvas);
})();
