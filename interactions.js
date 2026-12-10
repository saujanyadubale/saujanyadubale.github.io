export function createExhaust({cursor,dialogs,isEnabled,getAngle}){
 const canvas=document.createElement('canvas');canvas.className='exhaust-trail';canvas.setAttribute('aria-hidden','true');document.body.append(canvas);const ctx=canvas.getContext('2d');let particles=[],raf=0,previous=0,last=null;const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 function resize(){canvas.width=innerWidth;canvas.height=innerHeight;}
 function place(){const parent=dialogs.find(d=>d.open)||document.body;parent.append(canvas);parent.append(cursor);resize();}
 for(const d of dialogs)new MutationObserver(place).observe(d,{attributes:true,attributeFilter:['open']});
 window.addEventListener('resize',resize);resize();
 function frame(now){const dt=Math.min(.04,(now-(previous||now))/1000);previous=now;ctx.clearRect(0,0,canvas.width,canvas.height);particles=particles.filter(p=>p.life>0);for(const p of particles){p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=dt*6;ctx.globalAlpha=Math.max(0,p.life/p.max)*.28;ctx.fillStyle=p.warm?'#efba9e':'#c6c5e1';ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fill();}ctx.globalAlpha=1;if(particles.length)raf=requestAnimationFrame(frame);else{raf=0;previous=0;}canvas.dataset.particles=String(particles.length);}
 document.addEventListener('pointermove',e=>{if(!isEnabled()||reduced.matches||e.pointerType==='touch'){last=null;return;}const distance=last?Math.hypot(e.clientX-last.x,e.clientY-last.y):0;if(distance>2){const a=getAngle(),dx=-10*Math.cos(a)-10*Math.sin(a),dy=-10*Math.sin(a)+10*Math.cos(a);const steps=Math.min(5,Math.ceil(distance/9));for(let i=0;i<steps;i++){const f=(i+1)/steps,life=.35+Math.random()*.35;particles.push({x:last.x+(e.clientX-last.x)*f+dx,y:last.y+(e.clientY-last.y)*f+dy,vx:dx*1.6+(Math.random()-.5)*12,vy:dy*1.6+(Math.random()-.5)*12,r:1+Math.random()*2,life,max:life,warm:Math.random()>.5});}if(particles.length>90)particles.splice(0,particles.length-90);if(!raf)raf=requestAnimationFrame(frame);}last={x:e.clientX,y:e.clientY};},{passive:true});
 reduced.addEventListener('change',()=>{particles=[];ctx.clearRect(0,0,canvas.width,canvas.height);});return{place};
}
export function setupChapterMedia(root){
 // Keep only one research clip playing at a time.
 root.querySelectorAll('video').forEach(v=>v.addEventListener('play',()=>root.querySelectorAll('video').forEach(other=>{if(other!==v)other.pause();})));
}
