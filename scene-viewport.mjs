// The canvas and its HTML share one stage; aspect-ratio changes add breathing room.
export const SCENE_WIDTH=1363,SCENE_HEIGHT=936;
export const compactSceneQuery='(max-width:760px), (hover:none) and (pointer:coarse) and (max-width:1024px)';
export function sceneViewport(width,height){const scale=Math.min(width/SCENE_WIDTH,height/SCENE_HEIGHT);return{scale,width:SCENE_WIDTH*scale,height:SCENE_HEIGHT*scale};}
export function overlaps(a,b,gap=8){return a.x<b.x+b.width+gap&&a.x+a.width+gap>b.x&&a.y<b.y+b.height+gap&&a.y+a.height+gap>b.y;}
export function labelPosition(object,label,reserved,width,height,offset=.32){
 const candidates=[{x:object.x-label.width/2,y:object.y+object.size*offset},{x:object.x-label.width/2,y:object.y-object.size*.4-label.height-8},{x:object.x+object.size*.42+8,y:object.y-label.height/2},{x:object.x-object.size*.42-label.width-8,y:object.y-label.height/2}];
 for(const candidate of candidates){const box={x:Math.max(8,Math.min(width-label.width-8,candidate.x)),y:candidate.y,...label};if(box.y>=8&&box.y+box.height<=height-8&&!reserved.some(r=>overlaps(box,r)))return box;}
 // The persistent chapter navigation remains available if a supplementary label cannot fit.
 return null;
}
export function setupSceneViewport(container,stage){
 const update=()=>{if(matchMedia(compactSceneQuery).matches)return;const view=sceneViewport(container.clientWidth,container.clientHeight);stage.style.width=view.width+'px';stage.style.height=view.height+'px';stage.style.setProperty('--scene-scale',String(view.scale));};
 new ResizeObserver(update).observe(container);matchMedia(compactSceneQuery).addEventListener('change',update);update();
}
