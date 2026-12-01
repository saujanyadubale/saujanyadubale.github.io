// A short, finite wrist wave. The face, torso and notebook remain still.
export const WAVE_DURATION=3.2;
export function greetingAngle(elapsed){
 if(elapsed<=0||elapsed>=WAVE_DURATION)return 0;
 const p=elapsed/WAVE_DURATION;
 return .24*Math.sin(Math.PI*p)**2*Math.sin(6*Math.PI*p);
}
function handPath(ctx,w,h){
 const outline=[[.635,.17],[.85,.17],[.85,.29],[.745,.335],[.675,.321],[.635,.265]];
 ctx.moveTo(outline[0][0]*w,outline[0][1]*h);
 for(const [x,y] of outline.slice(1))ctx.lineTo(x*w,y*h);
 ctx.closePath();
}
export function drawWavingCharacter(ctx,image,w,h,angle=0){
 ctx.save();ctx.translate(-w/2,-h/2);
 if(Math.abs(angle)<.0001){ctx.drawImage(image,0,0,w,h);ctx.restore();return;}
 // Remove the original hand before drawing its moving layer, avoiding a ghost hand.
 ctx.save();ctx.beginPath();ctx.rect(0,0,w,h);handPath(ctx,w,h);
 ctx.clip('evenodd');ctx.drawImage(image,0,0,w,h);ctx.restore();
 // Rotate in display pixels, so the image aspect ratio cannot distort the hand.
 const wrist={x:w*.71,y:h*.318};
 ctx.save();ctx.translate(wrist.x,wrist.y);ctx.rotate(angle);ctx.translate(-wrist.x,-wrist.y);
 ctx.beginPath();handPath(ctx,w,h);ctx.clip();ctx.drawImage(image,0,0,w,h);ctx.restore();
 ctx.restore();
}
