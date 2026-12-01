// Keep the original avatar intact until a continuous animation asset is ready.
export const WAVE_DURATION=0;
export function greetingAngle(){return 0;}
export function drawWavingCharacter(ctx,image,w,h){
 ctx.drawImage(image,-w/2,-h/2,w,h);
}
