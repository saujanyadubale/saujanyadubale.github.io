import {drawWavingCharacter,greetingAngle,WAVE_DURATION} from './character-wave.mjs?v=20261201-intact';
import {labelPosition} from './scene-viewport.mjs';
import {stepBody,collide,dragDistance,releaseVelocity} from './physics.mjs';
const specs=[{id:'space',label:'Space',p:[.84,.28],mobile:[0.84,0.2],size:335,mobileSize:98,turn:0,angle:-.08},{id:'ideas',label:'Ideas',p:[.18,.23],mobile:[0.16,0.2],size:255,mobileSize:98,turn:0,angle:-.12},{id:'people',label:'Connections',p:[.65,.15],mobile:[0.5,0.2],size:205,mobileSize:92,turn:0,angle:0},{id:'light',label:'Light',p:[.12,.59],mobile:[0.15,0.68],size:270,mobileSize:108,turn:0,angle:-.1},{id:'motion',label:'Motion',p:[.86,.68],mobile:[0.85,0.68],size:290,mobileSize:108,turn:0,angle:.07},{id:'unknown',label:'Meet Saujanya',p:[.24,.72],mobile:[0.36,0.8],size:295,mobileSize:138,turn:0,angle:.13},{id:'rocket',chapter:'work',label:'Selected work',p:[.68,.76],mobile:[0.7,0.8],size:250,mobileSize:104,turn:0,angle:-.2}];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function loadImage(src){return new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>reject(Error('Missing object asset: '+src));img.src=src;});}

const mobileQuery='(max-width:760px), (hover:none) and (pointer:coarse) and (max-width:1024px)';
const mobilePaths={
 space:'<ellipse cx="60" cy="62" rx="45" ry="12" transform="rotate(-24 60 62)"/><circle cx="60" cy="56" r="26" fill="ACCENT"/><path d="M37 67c9 7 28 8 45-1M38 43c11-4 28-4 42 1"/>',
 ideas:'<path d="M31 22h48a9 9 0 0 1 9 9v65H39a9 9 0 0 1-9-9V31a9 9 0 0 1 9-9Z" fill="ACCENT"/><path d="M40 23v72M49 42h27M49 54h21M49 66h27M49 78h17M31 87h57"/>',
 people:'<path d="m31 35 33 17 26-21M31 35l-4 45 37-28 25 36M64 52l26-21M27 80l62 8"/><circle cx="64" cy="52" r="12" fill="ACCENT"/><circle cx="31" cy="35" r="8" fill="BG"/><circle cx="90" cy="31" r="7" fill="BG"/><circle cx="27" cy="80" r="7" fill="BG"/><circle cx="89" cy="88" r="8" fill="BG"/>',
 light:'<path d="M40 56a27 27 0 1 1 40 0L72 68H48Z" fill="ACCENT"/><path d="M46 35c1-8 7-13 14-13M48 68h24v22H48ZM50 77h20M50 86h20M53 91v11M60 91v11M67 91v11"/>',
 motion:'<path d="M29 96h62M36 88h48v8H36ZM45 88l9-29 22-20 18 2" fill="none"/><path d="m43 58 13-9 13 8-11 30H43ZM56 49l17-21 13 11-17 18Z" fill="ACCENT"/><circle cx="50" cy="57" r="8" fill="BG"/><circle cx="78" cy="34" r="8" fill="BG"/><path d="m86 30 12 3 2 11-8 5M98 33l7-1M100 44l7 3"/>',
 rocket:'<path d="M60 17c-15 13-21 31-20 51l20 12 20-12c1-20-5-38-20-51Z" fill="ACCENT"/><circle cx="60" cy="44" r="9" fill="BG"/><path d="m40 57-12 9-2 19 18-11M80 57l12 9 2 19-18-11M51 83l9 19 9-19M52 68h16"/>'
};
const mobileIconImages=new Map();let mobileIconPromise=null;
function prepareMobileIcons(){
 if(mobileIconPromise)return mobileIconPromise;
 mobileIconPromise=Promise.all(['dark','light'].flatMap(theme=>Object.entries(mobilePaths).map(async([id,paths])=>{
  const palette=theme==='light'?{BG:'#f6f2e9',ACCENT:'#d6e1ea',INK:'#243f59',LINE:'#46637b'}:{BG:'#14243a',ACCENT:'#2a415b',INK:'#d8e6f4',LINE:'#a8c1d9'};
  const body=paths.replaceAll('ACCENT',palette.ACCENT).replaceAll('BG',palette.BG);
  const svg='<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 120 120"><g fill="none" stroke="'+palette.INK+'" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">'+body+'</g></svg>';
  mobileIconImages.set(theme+':'+id,await loadImage('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)));
 })));
 return mobileIconPromise;
}

export async function createCanvasWorld({canvas,container,onOpen,onHover,onDrag}){
 const [images,reachImage]=await Promise.all([Promise.all(specs.map(s=>loadImage(s.id==='unknown'?'assets/personal/saujanya-explorer.webp':`assets/objects/${s.id}.webp`))),loadImage('assets/objects/motion-reach.webp'),matchMedia(mobileQuery).matches?prepareMobileIcons():Promise.resolve()]);
 const chapterImages=new Map(),loading=new Map(),frameCache=new Map();
 function loadChapter(id){if(chapterImages.has(id)||loading.has(id))return;loading.set(id,loadImage(`assets/objects/chapters/${id}.webp`).then(image=>{chapterImages.set(id,image);loading.delete(id);}).catch(()=>loading.delete(id)));}
 function frameFor(image,index,columns,cell){if(!window.createImageBitmap)return null;const key=image.src+':'+index;let record=frameCache.get(key);if(!record){record={bitmap:null};frameCache.set(key,record);createImageBitmap(image,(index%columns)*cell,Math.floor(index/columns)*cell,cell,cell).then(bitmap=>{if(frameCache.has(key))record.bitmap=bitmap;else bitmap.close();}).catch(()=>{});if(frameCache.size>30){const oldest=frameCache.keys().next().value;frameCache.get(oldest).bitmap?.close();frameCache.delete(oldest);}}return record.bitmap;}
 const ctx=canvas.getContext('2d',{alpha:true});if(!ctx)throw Error('Canvas unavailable');
 const labels=document.querySelector('#object-labels');labels.replaceChildren();let labelExclusions=[],labelSizes=[],width=1,height=1,unit=1,mobile=false,paused=matchMedia('(prefers-reduced-motion: reduce)').matches,chapter=null,drag=null,hovered=-1,time=0,previous=performance.now(),frames=0,totalFrame=0,lastMeasure=performance.now(),pose=0,rotation=0,rotationTarget=0,extraAngle=0,greeting=0,greetTarget=0,waveStart=.5,disposed=false;
 const bodies=specs.map((s,i)=>{const label=document.createElement('span');label.className='object-label';label.innerHTML=`${s.label}<span class="label-action">EXPLORE</span>`;labels.append(label);return{...s,image:images[i],label,x:0,y:0,vx:0,vy:0,home:{x:0,y:0},target:{x:0,y:0},seed:i*1.73,radius:1,resetting:false,spin:0};});
 const starList=Array.from({length:140},(_,i)=>{const random=n=>{const v=Math.sin(n*127.1+3.4)*43758.5453;return v-Math.floor(v);};return{x:random(i+1),y:random(i+90),r:.4+random(i+270)*1,alpha:.12+random(i+380)*.48};});
 function measureLabels(){
  const origin=container.getBoundingClientRect();
  labelExclusions=['.hero-copy','.topbar','.weather-widget','.interaction-hint','.world-tools','.world-navigation','#sky-preview-badge'].flatMap(selector=>{
   const element=container.querySelector(selector);if(!element||element.hidden||getComputedStyle(element).display==='none')return[];
   const r=element.getBoundingClientRect();return[{x:r.left-origin.left,y:r.top-origin.top,width:r.width,height:r.height}];
  });
  labelSizes=bodies.map(b=>({width:b.label.offsetWidth,height:b.label.offsetHeight}));
 }
 function resize(reset=false){const box=canvas.parentElement.getBoundingClientRect();width=Math.max(1,box.width);height=Math.max(1,box.height);mobile=matchMedia(mobileQuery).matches;canvas.style.touchAction=mobile?'pan-y pinch-zoom':'none';if(mobile)prepareMobileIcons();const dpr=Math.min(devicePixelRatio||1,mobile?2:1.5);canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);unit=height/10;if(!chapter)bodies.forEach(b=>{const p=mobile?b.mobile:b.p;b.home.x=(p[0]-.5)*width/unit;b.home.y=(.5-p[1])*height/unit;b.radius=(mobile?b.mobileSize:b.size*width/1363)*.25/unit;if(reset||!b.initialized){b.x=b.home.x;b.y=b.home.y;b.initialized=true;}else b.resetting=true;});if(!chapter)measureLabels();}
 function rectFor(b){if(chapter){const size=mobile?Math.min(width*.52,height*.75):Math.min(width*1.02,height*.73);return{x:width*.5,y:height*(mobile ? .51 : .43),size};}return{x:width*.5+b.x*unit,y:height*.5-b.y*unit,size:(mobile?b.mobileSize:b.size)*(mobile?1:width/1363)*1};}
 bodies.forEach((b,i)=>b.index=i);
 function point(e){const rect=canvas.getBoundingClientRect();return{x:e.clientX-rect.left,y:e.clientY-rect.top};}
 function pick(e){const p=point(e);let found=-1;for(let i=0;i<bodies.length;i++){const b=bodies[i];if(chapter&&b.id!==chapter)continue;const r=rectFor(b);if(mobile&&b.id!=='unknown'?Math.abs(p.x-r.x)<r.size*.46&&Math.abs(p.y-r.y)<r.size*.46:Math.hypot((p.x-r.x)/(b.id==='space'?1.1:1),p.y-r.y)<r.size*.35)found=i;}return found;}
 canvas.addEventListener('touchstart',e=>{if(mobile&&e.touches.length===1&&pick(e.touches[0])>=0)e.preventDefault();},{passive:false});
 canvas.addEventListener('pointerdown',e=>{if(e.button!==0)return;const i=pick(e);if(i<0)return;const p=point(e),b=bodies[i];drag={i,start:{x:e.clientX,y:e.clientY},last:p,lastAt:performance.now(),offset:{x:b.x-(p.x-width/2)/unit,y:b.y-(height/2-p.y)/unit},moved:false,rotate:!!chapter};b.target={x:b.x,y:b.y};canvas.setPointerCapture(e.pointerId);canvas.style.touchAction=mobile?'pan-y pinch-zoom':'none';onDrag?.(true);});
 canvas.addEventListener('pointermove',e=>{const p=point(e);if(drag){const d=drag,b=bodies[d.i];d.moved=d.moved||dragDistance(d.start,{x:e.clientX,y:e.clientY})>7;if(d.rotate){rotationTarget+=(p.x-d.last.x)*.008;extraAngle+=(p.y-d.last.y)*.002;}else{b.target={x:(p.x-width/2)/unit+d.offset.x,y:(height/2-p.y)/unit+d.offset.y};const now=performance.now();d.velocity=releaseVelocity((p.x-d.last.x)/unit,-(p.y-d.last.y)/unit,(now-d.lastAt)/1000);b.spin+=(p.x-d.last.x)*.002;d.lastAt=now;}d.last=p;return;}const i=pick(e);if(i!==hovered){hovered=i;bodies.forEach((b,j)=>b.label.classList.toggle('hovered',j===i));onHover?.(i<0?null:bodies[i].label.textContent);greetTarget=i>=0&&bodies[i].id==='unknown'?1:0;if(greetTarget&&time-waveStart>WAVE_DURATION+.4)waveStart=time+.05;}}, {passive:true});
 function release(e,cancel=false){if(!drag)return;const d=drag,b=bodies[d.i];drag=null;canvas.style.touchAction=mobile?'pan-y pinch-zoom':'none';try{canvas.releasePointerCapture(e.pointerId);}catch{}onDrag?.(false);if(!d.rotate&&d.velocity){b.vx=d.velocity.x;b.vy=d.velocity.y;}if(!d.moved&&!cancel&&!chapter)onOpen(b.chapter||b.id);else if(!d.moved&&!cancel&&chapter==='unknown')waveStart=time+.05;}
 canvas.addEventListener('pointerup',e=>release(e));canvas.addEventListener('pointercancel',e=>release(e,true));canvas.addEventListener('lostpointercapture',e=>{if(drag)release(e,true);});canvas.addEventListener('pointerleave',()=>{if(!drag){hovered=-1;bodies.forEach(b=>b.label.classList.remove('hovered'));onHover?.(null);greetTarget=0;}});
 function sprite(b,r,angle,turn){
 if(mobile&&b.id!=='unknown'){
  const theme=['day','sunrise','sunset'].includes(document.body.dataset.skyPhase)?'light':'dark';
  const image=mobileIconImages.get(theme+':'+b.id);
  if(image){ctx.save();ctx.translate(r.x,r.y);ctx.rotate(chapter?clamp(rotation,-.3,.3):0);ctx.drawImage(image,-r.size/2,-r.size/2,r.size,r.size);ctx.restore();canvas.dataset.mobileArtwork='vector';return;}
 }const key=b.id==='motion'&&pose?'motion-reach':b.id;const hd=chapterImages.get(key);const source=(chapter&&hd)?hd:(b.id==='motion'&&pose?reachImage:b.image);if(b.id==='unknown'){
  ctx.save();ctx.translate(r.x,r.y);ctx.rotate(angle+Math.sin(turn)*.07);
  const h=r.size*.83,w=h*source.width/source.height;
  const wave=paused||matchMedia('(prefers-reduced-motion: reduce)').matches?0:greetingAngle(time-waveStart);
  drawWavingCharacter(ctx,source,w,h,wave);ctx.restore();return;
 }const count=chapter&&hd?72:24,columns=count===72?12:6,cell=source.width/columns;canvas.dataset.views=String(count);let normalized=((turn/(Math.PI*2))%1+1)%1;const f=normalized*count,i=Math.floor(f),frac=f-i;
  function layer(index,alpha){index%=count;ctx.globalAlpha=alpha;const frame=frameFor(source,index,columns,cell);if(frame)ctx.drawImage(frame,-r.size*.5,-r.size*.5,r.size,r.size);else ctx.drawImage(source,(index%columns)*cell,Math.floor(index/columns)*cell,cell,cell,-r.size*.5,-r.size*.5,r.size,r.size);}
  ctx.save();ctx.translate(r.x,r.y);ctx.rotate(angle);layer(Math.round(f)%count,1);ctx.restore();ctx.globalAlpha=1;
 }
 function render(now){if(disposed)return;requestAnimationFrame(render);if(document.hidden||(mobile&&!chapter)||(!chapter&&document.querySelector('.index-dialog[open],.contact-dialog[open],.astro-dialog[open]'))){previous=now;return;}const start=performance.now(),dt=Math.min(.025,Math.max(.001,(now-previous)/1000));previous=now;if(!paused)time+=dt;rotation+=(rotationTarget-rotation)*(1-Math.exp(-dt*14));greeting+=(greetTarget-greeting)*(1-Math.exp(-dt*10));document.body.dataset.characterGreeting=!paused&&time>waveStart&&time<waveStart+WAVE_DURATION?'waving':'idle';ctx.clearRect(0,0,width,height);if(!chapter){bodies.forEach((b,i)=>stepBody(b,dt,time,{x:width/2/unit-.05,y:height/2/unit-.08},drag?.i===i,paused));for(let i=0;i<bodies.length;i++)for(let j=i+1;j<bodies.length;j++)if(drag?.i!==i&&drag?.i!==j)collide(bodies[i],bodies[j]);}
  const occupiedLabels=[];for(const b of bodies){if(chapter&&b.id!==chapter)continue;const r=rectFor(b);const drift=0;let turn=b.turn+drift+b.spin*.3+(chapter?rotation:0);if(b.id==='unknown'&&hovered===b.index)turn+=Math.sin(time*1.7)*.09;const angle=b.angle+(chapter?clamp(extraAngle,-.6,.6):b.vx*.008);sprite(b,r,angle,turn);if(!chapter){const label=labelPosition(r,labelSizes[b.index]||{width:110,height:25},[...labelExclusions,...occupiedLabels],width,height,b.id==='unknown'?.45:.32);
   b.label.style.visibility=label?'visible':'hidden';if(label){b.label.style.transform=`translate3d(${label.x}px,${label.y}px,0)`;occupiedLabels.push(label);}b.spin*=Math.exp(-dt*.5);}}
  frames++;totalFrame+=performance.now()-start;if(now-lastMeasure>1200){document.body.dataset.frameMs=(totalFrame/frames).toFixed(2);document.body.dataset.drawCalls='7 sprites';document.body.dataset.renderer='canvas-rendered-3d';totalFrame=frames=0;lastMeasure=now;}
 }
 new ResizeObserver(()=>resize()).observe(container);new ResizeObserver(()=>{if(chapter)resize();}).observe(document.querySelector('#chapter-model'));resize(true);document.fonts.ready.then(()=>{if(!chapter)measureLabels();});new ResizeObserver(()=>{if(!chapter)measureLabels();}).observe(container.querySelector('.hero-copy'));requestAnimationFrame(render);document.body.classList.add('scene-ready');document.body.dataset.renderState='ready';document.body.dataset.renderer='canvas-rendered-3d';
 return{reset(){bodies.forEach(b=>{b.vx=b.vy=b.spin=0;b.resetting=true;});rotation=rotationTarget=extraAngle=0;},setChapter(id){chapter=id;if(id==='unknown')waveStart=time+.25;if(id&&id!=='unknown'&&!mobile)loadChapter(id);drag=null;hovered=-1;rotation=rotationTarget=extraAngle=0;if(id)document.querySelector('#chapter-model').append(canvas);else container.insertBefore(canvas,container.children[1]);bodies.forEach(b=>b.label.hidden=!!id);resize();},setPaused(v){paused=v;},setPose(v){pose=v;if(v)loadChapter('motion-reach');},dispose(){disposed=true;},getState(){return{chapter,paused,bodies:bodies.map(b=>({id:b.id,x:b.x,y:b.y,home:{...b.home}}))};}};
}
