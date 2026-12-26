(function(){
'use strict';
const W=1402,H=1122,land=document.getElementById('land'),world=document.getElementById('world'),before=document.getElementById('cityAmbient');
if(!land||!world||!before)return;
const art=document.createElement('canvas');art.id='cityStationPatch';art.width=W;art.height=H;art.setAttribute('aria-hidden','true');world.insertBefore(art,before);
const patches=[
 {src:'assets/city-motion/exploration-station-patch.png?v=94-station',x:920,y:62,w:482,h:376,blur:2.4,outline:[[30,211],[32,184],[45,166],[52,126],[65,103],[81,77],[88,50],[120,41],[163,37],[194,31],[224,33],[244,28],[248,13],[277,9],[300,24],[319,43],[351,39],[392,40],[424,42],[457,45],[466,77],[459,105],[465,138],[482,158],[482,245],[473,272],[452,293],[417,307],[382,318],[310,324],[150,324],[91,315],[58,303],[43,286],[29,269]]},
 {src:'assets/city-motion/task-board-patch.png?v=94-station',x:780,y:182,w:134,h:166,blur:1.5,outline:[[20,56],[27,45],[46,38],[52,34],[71,35],[79,45],[94,52],[98,81],[97,98],[90,105],[73,111],[73,141],[51,143],[49,111],[24,108],[18,91],[18,65]]}
];
const load=p=>new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=reject;im.src=p.src});
const landReady=()=>land.complete&&land.naturalWidth===W?Promise.resolve():new Promise((ok,bad)=>{land.addEventListener('load',ok,{once:true});land.addEventListener('error',bad,{once:true})});
function masked(im,p){const c=document.createElement('canvas');c.width=p.w;c.height=p.h;const x=c.getContext('2d');x.drawImage(im,0,0,p.w,p.h);const m=document.createElement('canvas');m.width=p.w;m.height=p.h;const g=m.getContext('2d');g.filter='blur('+p.blur+'px)';g.fillStyle='#fff';g.beginPath();for(const [i,pt] of p.outline.entries())i?g.lineTo(...pt):g.moveTo(...pt);g.closePath();g.fill();x.globalCompositeOperation='destination-in';x.drawImage(m,0,0);return c}
const api={sample:null,ready:false,patches:patches.map(({x,y,w,h})=>({x,y,w,h}))};window.CityStationArt=api;
Promise.all([landReady(),...patches.map(load)]).then(([, ...images])=>{
 const ctx=art.getContext('2d');for(let i=0;i<patches.length;i++){const p=patches[i];ctx.drawImage(masked(images[i],p),p.x,p.y)}
 const sample=document.createElement('canvas');sample.width=W;sample.height=H;const sc=sample.getContext('2d');sc.drawImage(land,0,0);sc.drawImage(art,0,0);api.sample=sample;api.ready=true;world.dataset.stationArt='ready';
}).catch(()=>{world.dataset.stationArt='unavailable'});
})();
