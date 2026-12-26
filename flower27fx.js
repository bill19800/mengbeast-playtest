/* #27 花绒兽: visual-only blossom carpet and tossed orchard fruit.
   Existing damage, healing, cooldown and target rules remain untouched. */
(function(g){'use strict';
const clamp=v=>Math.max(0,Math.min(1,v)),smooth=v=>{v=clamp(v);return v*v*(3-2*v)};
function flowers(c,e,art,scale,front=false){
 if(!art)return;const t=e.age;if(t<0||t>=3)return;
 const grow=smooth(t/.66),fade=1-smooth((t-2.35)/.65),x=e.x,y=e.y,w=scale*(.65+.35*grow),h=w*.39;
 // The flowerbed rises naturally from the soil. Three overlapping rows,
 // no glow over the character, and never a jump or white light column.
 c.save();c.globalAlpha=fade;const sway=.012*Math.sin(t*4+e.x*.02);
 c.translate(x,y+4);c.rotate(sway);
 if(front){
   // Side blossoms and an unobtrusive shallow row in front of the ankles.
   c.globalAlpha=fade*.94;c.drawImage(art,-w*.55,-h*.30*grow,w*.37,h*.38*grow);
   c.drawImage(art,w*.19,-h*.30*grow,w*.37,h*.38*grow);
 }else{
   c.globalAlpha=fade*.98;c.drawImage(art,-w*.49,-h*.90*grow,w*.98,h*.88*grow);
   c.globalAlpha=fade;c.drawImage(art,-w*.34,-h*.42*grow,w*.78,h*.60*grow);
 }
 c.restore();
}
function under(c,s,assets){pollen(c,s,false);const im=assets['flower27-bed'];for(const e of s.flowerEffects||[]){if(e.kind!=='bloom')continue;flowers(c,e,im,s.preview?228:185)}}
function fruit(c,e,im,preview){if(!im)return;const t=e.age,p=clamp(t/.35),x=e.x+(e.tx-e.x)*p,y=e.y-42+(e.ty-e.y)*p-Math.sin(p*Math.PI)*82;
 if(t<.35){const w=(preview?50:42)*(1-p*.05),hh=w*im.height/im.width;c.save();c.translate(x,y);c.rotate(p*3.2);c.drawImage(im,-w/2,-hh/2,w,hh);c.restore();return;}
 const q=clamp((t-.35)/.42);
 if(q>=1)return;const al=(1-q)**1.1;
 c.save();for(let i=0;i<7;i++){let a=i*2.39996,r=6+q*(22+i%3*15);c.globalAlpha=al*.84;c.translate(0,0);c.fillStyle=i%3===0?'#839655':i%2?'#e8a273':'#f7cd91';c.beginPath();c.ellipse(e.tx+Math.cos(a)*r,e.ty-42+Math.sin(a)*r*.65+q*q*12,3.5+i%2,2.5,a+q*3,0,Math.PI*2);c.fill();}
 c.restore()
}
function above(c,s,assets){for(const e of s.flowerEffects||[]){if(e.kind==='bloom')flowers(c,e,assets['flower27-bed'],s.preview?228:185,true);else if(e.kind==='fruit')fruit(c,e,assets['flower27-fruit'],s.preview)}pollen(c,s,true)}
function pollen(c,s,front){
 for(const e of s.flowerEffects||[]){if(e.kind!=='pollen'||e.age>=3)continue;const u=s.units.find(v=>v.key===e.target);if(!u||!u.hp)continue;
  const alpha=smooth(e.age/.3)*(1-smooth((e.age-2.5)/.5));const rx=s.preview?70:48,ry=s.preview?44:31;
  for(let i=0;i<13;i++){const a=i*2.39996+e.age*(.95+i%3*.19),depth=Math.sin(a);if((depth>0)!==front)continue;
   const x=u.x+Math.cos(a)*rx*(.88+(i%3)*.12),y=u.y-42+depth*ry+Math.sin(e.age*2.3+i)*8;
   c.save();c.globalAlpha=alpha*(.36+i%3*.085);c.fillStyle=i%3===0?'#efd199':i%3===1?'#e9b190':'#f5d9a8';
   const r=2.4+(i%3)*.75;c.beginPath();c.ellipse(x,y,r*1.5,r,a,0,TAU);c.fill();c.restore();
  }
 }
}
const TAU=Math.PI*2;
function shakeDraw(c,s,u,im,x,y,w,h){
 const e=(s.flowerEffects||[]).find(f=>f.kind==='shake'&&f.target===u.key);if(!e||e.age>=3||!im)return false;
 const iw=im.width,ih=im.height,cut=Math.round(ih*.325),sx=w/iw,sy=h/ih,amp=1-smooth((e.age-2.75)/.25);
 // Original head artwork, with independent, anchored swaying blossom bands.
 // Preserve the body and leave all unanimated pixels exactly in place.
 const footTop=Math.round(ih*.77),footEnd=Math.round(ih*.955),bodyEnd=e.lower?footTop:ih;
 c.drawImage(im,0,cut,iw,bodyEnd-cut,x,y+cut*sy,w,(bodyEnd-cut)*sy);
 if(e.lower){c.drawImage(im,0,footEnd,iw,ih-footEnd,x,y+footEnd*sy,w,(ih-footEnd)*sy);}
 let cols=[0,Math.round(iw*.332),Math.round(iw*.678),iw];
 for(let j=0;j<3;j++)for(let row=0;row<cut;row+=2){const sh=Math.min(2,cut-row),off=Math.sin(e.age*(37+j*5)+j*1.9+row*.07)*4.1*amp*(1-row/cut)**1.25*sx;
  c.drawImage(im,cols[j],row,cols[j+1]-cols[j],sh,x+cols[j]*sx+off,y+row*sy,(cols[j+1]-cols[j])*sx,sh*sy+.12);
 }
 if(e.lower){const fcols=[0,Math.round(iw*.37),Math.round(iw*.65),iw];for(let j=0;j<3;j++)for(let row=footTop;row<footEnd;row+=2){const sh=Math.min(2,footEnd-row),p=(row-footTop)/(footEnd-footTop),off=Math.sin(e.age*(34+j*4)+j*2.1+row*.055)*4.4*amp*Math.sin(Math.PI*p)*sx;
    c.drawImage(im,fcols[j],row,fcols[j+1]-fcols[j],sh,x+fcols[j]*sx+off,y+row*sy,(fcols[j+1]-fcols[j])*sx,sh*sy+.12);}}
 blossomPollen(c,x,y,w,h,e.age,!!e.lower);return true;
}

const idleDuration=3.25;
function floatingHeight(s,u,h){const e=(s.flowerEffects||[]).find(f=>f.kind==='shake'&&f.target===u.key&&f.lower);return e?h*.5*smooth(e.age/.42)*(1-smooth((e.age-2.55)/.45)):0}
function blossomPollen(c,x,y,w,h,t,low=false){
 let at=low?[[.2,.19],[.50,.09],[.82,.19],[.17,.85],[.52,.86],[.83,.85]]:[[.20,.19],[.50,.09],[.82,.19]];
 const a=smooth(t/.2)*(1-smooth((t-2.75)/.25));
 for(let k=0;k<at.length;k++)for(let j=0;j<5;j++){
   let q=(t*.9+j*.2+k*.16)%1,dx=(k%2?1:-1)*q*w*.14+Math.sin(q*4+k)*w*.045,dy=-q*h*.17;
   c.save();c.globalAlpha=a*(1-q)*.52;c.fillStyle=j%2?'#eeba97':'#f4d18c';let r=1.1+w*.009;c.beginPath();c.ellipse(x+w*at[k][0]+dx,y+h*at[k][1]+dy,r,r*.65,q*6,0,TAU);c.fill();c.restore();
 }
}
function idleDraw(c,im,x,y,w,h,t){
 if(!im||t>=idleDuration||t<0)return false;
 let iw=im.width,ih=im.height,cut=Math.round(ih*.325),sx=w/iw,sy=h/ih,cols=[0,Math.round(iw*.332),Math.round(iw*.678),iw];
 c.drawImage(im,0,cut,iw,ih-cut,x,y+cut*sy,w,(ih-cut)*sy);
 for(let j=0;j<3;j++){let start=j===0?.15:j===2?1.6:100,age=t-start,envelope=age>=0&&age<.82?Math.min(1,age/.13, (.82-age)/.17):0;
  for(let row=0;row<cut;row+=2){const sh=Math.min(2,cut-row),off=Math.sin(age*39)*4.5*envelope*(1-row/cut)**1.3*sx;c.drawImage(im,cols[j],row,cols[j+1]-cols[j],sh,x+cols[j]*sx+off,y+row*sy,(cols[j+1]-cols[j])*sx,sh*sy+.12)}
  if(j!==1&&age>=.10&&age<1.29){for(let k=0;k<10;k++){const q=clamp((age-k*.045)/.83),a=(j===0?-1:1)*(.07+q*.17);if(q<=0||q>=1)continue;c.save();c.globalAlpha=(1-q)*.62;c.fillStyle=k%2?'#f0be88':'#e8ab92';let xx=x+w*(j===0?.19:.83)+w*a+Math.sin(k*2.4+q*3)*w*.04,yy=y+h*.21-q*h*.17+q*q*h*.3;let r=w*(.009+(k%3)*.0025);c.beginPath();c.ellipse(xx,yy,r,r*.65,q*4,0,TAU);c.fill();c.restore()}}
 }
 return true
}
function walkDraw(c,im,x,y,w,h,distance){
 if(!im)return false;const iw=im.width,ih=im.height,footTop=Math.round(ih*.77),footEnd=Math.round(ih*.955),sx=w/iw,sy=h/ih,cols=[0,Math.round(iw*.37),Math.round(iw*.65),iw];
 c.drawImage(im,0,0,iw,footTop,x,y,w,footTop*sy);c.drawImage(im,0,footEnd,iw,ih-footEnd,x,y+footEnd*sy,w,(ih-footEnd)*sy);
 for(let i=0;i<3;i++){let t=distance*.17+i*TAU/3,lift=Math.max(0,Math.sin(t)),swing=Math.cos(t)*3.9*sx;
  for(let row=footTop;row<footEnd;row+=2){let sh=Math.min(2,footEnd-row),f=(row-footTop)/(footEnd-footTop);c.drawImage(im,cols[i],row,cols[i+1]-cols[i],sh,x+cols[i]*sx+swing*f,y+row*sy-lift*f*7.6*sy,(cols[i+1]-cols[i])*sx,sh*sy+.2)}
 }
 return true
}
let ac=null,pending=null,clips={},live=new Set(),seen=new WeakMap(),lastSound=0;
const clipPaths=['flower-rustle','fruit-throw','fruit-hit','pollen','flower-grow'];
function prepareSound(){const AC=g.AudioContext||g.webkitAudioContext;if(!AC)return Promise.resolve();if(!ac)ac=new AC();if(ac.state==='suspended')ac.resume().catch(()=>{});if(!pending)pending=Promise.all(clipPaths.map(async k=>{try{const r=await fetch('assets/flower27-sfx/'+k+'.mp3');clips[k]=await ac.decodeAudioData(await r.arrayBuffer())}catch{}}));return pending}
function playSound(k,vol=.32,pan=0,speed=1){if(document.hidden||localStorage.getItem('city-sfx-enabled')==='0')return;const run=()=>{if(!clips[k]||!ac||ac.state!=='running'||document.hidden||localStorage.getItem('city-sfx-enabled')==='0')return;const b=ac.createBufferSource(),v=ac.createGain();b.buffer=clips[k];b.playbackRate.value=speed;v.gain.value=vol;if(ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.value=pan;b.connect(v).connect(p).connect(ac.destination)}else b.connect(v).connect(ac.destination);live.add(b);b.onended=()=>live.delete(b);b.start();document.body.dataset.flowerAudioLast=k;document.body.dataset.flowerAudioCount=String(++lastSound)};if(!pending)prepareSound().then(run);else pending.then(run)}
function soundTick(s){for(const e of s.flowerEffects||[]){let flags=seen.get(e)||0,rate=s.preview?1:s.speed||1;if(e.kind==='fruit'){if(!(flags&1)){playSound('fruit-throw',.30,-.15,rate);flags|=1}if(e.age>=.35&&!(flags&2)){playSound('fruit-hit',.45,.15,rate);flags|=2}}else if(e.kind==='shake'&&!(flags&1)){playSound('flower-rustle',.18,0,rate);playSound('pollen',.21,0,rate);if(e.lower)playSound('flower-grow',.25,0,rate);flags|=1}seen.set(e,flags)}}
let idleCard=null,portraitAsset=null,portraitPromise=null;
function stopIdle(){if(!idleCard)return;const p=idleCard;idleCard=null;cancelAnimationFrame(p.raf);p.canvas?.remove();p.target.style.cssText=p.style;p.target.removeAttribute('data-playing');p.target.closest('.card,.hero,.profileLarge')?.removeAttribute('data-playing')}
function playIdle(target){if(!target)return;stopIdle();prepareSound();const p={target,style:target.style.cssText,raf:0,flags:0};idleCard=p;
 if(!portraitPromise)portraitPromise=new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>{portraitAsset=im;resolve(im)};im.onerror=reject;im.src='assets/p27.png?v=56'});
 portraitPromise.then(im=>{
  if(idleCard!==p||!target.isConnected)return;const can=document.createElement('canvas');can.width=320;can.height=320;can.style.cssText='display:block;width:100%;height:100%;object-fit:contain;pointer-events:none';p.canvas=can;target.style.backgroundImage='none';target.style.position='relative';target.appendChild(can);target.dataset.playing='true';target.closest('.card,.hero,.profileLarge')?.setAttribute('data-playing','true');const c=can.getContext('2d'),start=performance.now(),w=258,h=w*im.height/im.width,x=(320-w)/2,y=(320-h)/2;
  function draw(ts){if(idleCard!==p||!target.isConnected){if(idleCard===p)stopIdle();return}const t=(ts-start)/1000;if(t>=idleDuration){stopIdle();return}c.clearRect(0,0,320,320);idleDraw(c,im,x,y,w,h,t);if(t>.15&&!(p.flags&1)){p.flags|=1;playSound('flower-rustle',.27,-.4);playSound('pollen',.075,-.4)}if(t>1.6&&!(p.flags&2)){p.flags|=2;playSound('flower-rustle',.27,.4);playSound('pollen',.075,.4)}p.raf=requestAnimationFrame(draw)}p.raf=requestAnimationFrame(draw)
 }).catch(()=>{if(idleCard===p)stopIdle()})
}
for(const event of ['pointerdown','touchend','keydown'])document.addEventListener(event,prepareSound,{capture:true,passive:true});

function stopMuted(){if(localStorage.getItem('city-sfx-enabled')==='0'||document.hidden)for(const s of live)try{s.stop()}catch{}}g.addEventListener('game-sfx-change',stopMuted);g.addEventListener('storage',e=>{if(e.key==='city-sfx-enabled')stopMuted()});document.addEventListener('visibilitychange',stopMuted);g.Flower27FX={under,above,shakeDraw,hover:floatingHeight,idleDraw,walkDraw,playIdle,stopIdle,soundTick,playSound,prepareSound,idleDuration};
})(globalThis);
