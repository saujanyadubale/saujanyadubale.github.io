import {test} from 'node:test';
import assert from 'node:assert/strict';
import {sceneViewport,labelPosition,overlaps,SCENE_WIDTH,SCENE_HEIGHT} from '../scene-viewport.mjs';
test('fits width and height without distorting the composition',()=>{
 for(const [w,h] of [[2560,1440],[1920,1080],[1536,864],[1366,768],[1280,720],[1024,768],[1024,640],[800,640],[800,1200]]){const s=sceneViewport(w,h);assert.ok(s.width<=w+.001&&s.height<=h+.001);assert.ok(Math.abs(s.width/s.height-SCENE_WIDTH/SCENE_HEIGHT)<1e-10);}
 assert.ok(sceneViewport(1366,640).scale<sceneViewport(1366,936).scale);
});
test('moves a label clear of the hero',()=>{const hero={x:320,y:250,width:250,height:130};const b=labelPosition({x:400,y:220,size:120},{width:110,height:25},[hero],800,600);assert.ok(b&&!overlaps(b,hero)&&b.y<220);});
test('resized and dragged labels avoid content, screen edges and one another',()=>{
 for(const w of [800,1024,1366,1920])for(const h of [640,720,936]){const reserved=[{x:0,y:0,width:w,height:65},{x:w*.3,y:h*.28,width:w*.4,height:h*.35},{x:0,y:h-70,width:w,height:70}];for(const x of [0,w*.12,w*.5,w*.9,w])for(const y of [0,h*.22,h*.7,h]){const b=labelPosition({x,y,size:130},{width:120,height:25},reserved,w,h);if(!b)continue;assert.ok(b.x>=8&&b.x+b.width<=w-8&&b.y>=8&&b.y+b.height<=h-8);assert.ok(reserved.every(r=>!overlaps(b,r)));reserved.push(b);}}
});
test('suppresses a supplementary label when there is no safe space',()=>{assert.equal(labelPosition({x:100,y:100,size:100},{width:100,height:25},[{x:0,y:0,width:300,height:300}],300,300),null);});
