export function stepBody(b,dt,time,limits,held=false,reduce=false){
 dt=Math.min(.025,Math.max(0,dt));
 if(held){const dx=b.target.x-b.x,dy=b.target.y-b.y;b.vx=dx*22;b.vy=dy*22;b.x+=b.vx*dt;b.y+=b.vy*dt;}
 else {const bob=reduce?0:Math.sin(time*.6+b.seed)*.055;const stiffness=b.resetting?24:1.55, damping=b.resetting?9:1.6;b.vx+=((b.home.x-b.x)*stiffness-b.vx*damping)*dt;b.vy+=((b.home.y+bob-b.y)*stiffness-b.vy*damping)*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.resetting&&Math.hypot(b.x-b.home.x,b.y-b.home.y)<.015)b.resetting=false;}
 const rx=Math.max(.2,limits.x-b.radius*.6),ry=Math.max(.2,limits.y-b.radius*.55);
 if(b.x>rx){b.x=rx;b.vx=-Math.abs(b.vx)*.35;}if(b.x<-rx){b.x=-rx;b.vx=Math.abs(b.vx)*.35;}
 if(b.y>ry){b.y=ry;b.vy=-Math.abs(b.vy)*.35;}if(b.y<-ry){b.y=-ry;b.vy=Math.abs(b.vy)*.35;}
}
export function collide(a,b){const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy),r=(a.radius+b.radius)*.64;if(d>=r||d<1e-6)return;const nx=dx/d,ny=dy/d,overlap=(r-d)*.5;a.x-=nx*overlap;a.y-=ny*overlap;b.x+=nx*overlap;b.y+=ny*overlap;const rv=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;if(rv>=0)return;const impulse=-rv*.6;a.vx-=impulse*nx;a.vy-=impulse*ny;b.vx+=impulse*nx;b.vy+=impulse*ny;}
export function dragDistance(start,end){return Math.hypot(start.x-end.x,start.y-end.y);}
export function releaseVelocity(dx,dy,dt){const d=Math.max(.008,dt);return {x:Math.max(-8,Math.min(8,dx/d)),y:Math.max(-8,Math.min(8,dy/d))};}
