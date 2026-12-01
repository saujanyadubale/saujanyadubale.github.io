import {json2satrec} from './vendor/satellite/dist/io.js';
import {propagate} from './vendor/satellite/dist/propagation/propagate.js';
let records=[];
import {parseCatalog} from './satellite-data.js';

const filterRecord=(r,filter)=>filter==='all'||filter==='stations'&&/ISS|CSS|TIANHE|TIANGONG|NAUKA/i.test(r.o.OBJECT_NAME)||filter==='starlink'&&/STARLINK/i.test(r.o.OBJECT_NAME)||filter==='science'&&/HUBBLE|NOAA|SENTINEL|TERRA|AQUA|LANDSAT|SWIFT|FERMI|CHANDRA|IXPE/i.test(r.o.OBJECT_NAME);
self.onmessage=e=>{const m=e.data;if(m.type==='init'){records=parseCatalog(m.csv).map(o=>{try{return{o,sat:json2satrec(o)};}catch{return null;}}).filter(Boolean);postMessage({type:'ready',count:records.length,options:records.filter(r=>[25544,20580,48274,25338,33591,40697,49260,27424,25994,42063].includes(r.o.NORAD_CAT_ID)).slice(0,20).map(r=>({name:r.o.OBJECT_NAME,id:r.o.NORAD_CAT_ID}))});}
 if(m.type==='tick'){const date=new Date(m.time),list=records.filter(r=>filterRecord(r,m.filter)),positions=[],ids=[];for(const r of list){const p=propagate(r.sat,date)?.position;if(!p||!Number.isFinite(p.x))continue;positions.push(p.x,p.y,p.z);ids.push(r.o.NORAD_CAT_ID);}const values=new Float32Array(positions);postMessage({type:'positions',positions:values,ids,time:m.time,count:ids.length},[values.buffer]);}
 if(m.type==='paths'){const list=records.filter(r=>filterRecord(r,m.filter)),paths=[];const stride=Math.max(1,Math.ceil(list.length/40));for(let j=0;j<list.length;j+=stride){const r=list[j],period=86400/r.o.MEAN_MOTION,path=[];for(let i=0;i<=72;i++){const p=propagate(r.sat,new Date(m.time+(i/72-.5)*period*1000))?.position;if(p&&Number.isFinite(p.x))path.push([p.x,p.y,p.z]);}paths.push(path);}postMessage({type:'paths',paths});}
 if(m.type==='select'){const r=records.find(r=>r.o.NORAD_CAT_ID===Number(m.id));if(!r)return;const period=86400/r.o.MEAN_MOTION,points=[];for(let i=0;i<=120;i++){const p=propagate(r.sat,new Date(m.time+(i/120-.5)*period*1000))?.position;if(p&&Number.isFinite(p.x))points.push([p.x,p.y,p.z]);}const p=propagate(r.sat,new Date(m.time))?.position;postMessage({type:'orbit',points,object:r.o,altitude:p?Math.hypot(p.x,p.y,p.z)-6371:null,period});}
};
