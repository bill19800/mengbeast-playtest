(function(g){'use strict';let ctx;const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t,ease=x=>{x=clamp(x);return x*x*(3-2*x)},TAU=Math.PI*2;
const FRAMES=[{"rect": [0, 0, 316, 312], "bbox": [26, 33, 292, 280], "eyes": []}, {"rect": [316, 0, 315, 312], "bbox": [28, 77, 285, 280], "eyes": []}, {"rect": [631, 0, 315, 312], "bbox": [19, 14, 313, 280], "eyes": []}, {"rect": [946, 0, 316, 312], "bbox": [22, 32, 288, 280], "eyes": []}, {"rect": [0, 312, 316, 311], "bbox": [27, 24, 292, 271], "eyes": []}, {"rect": [316, 312, 315, 311], "bbox": [36, 22, 285, 271], "eyes": []}, {"rect": [631, 312, 315, 311], "bbox": [33, 22, 298, 271], "eyes": []}, {"rect": [946, 312, 316, 311], "bbox": [23, 23, 289, 271], "eyes": []}, {"rect": [0, 623, 316, 311], "bbox": [31, 17, 290, 267], "eyes": []}, {"rect": [316, 623, 315, 311], "bbox": [29, 17, 281, 266], "eyes": []}, {"rect": [631, 623, 315, 311], "bbox": [23, 18, 315, 267], "eyes": []}, {"rect": [946, 623, 316, 311], "bbox": [27, 17, 294, 267], "eyes": []}, {"rect": [0, 934, 316, 312], "bbox": [28, 19, 292, 269], "eyes": []}, {"rect": [316, 934, 315, 312], "bbox": [25, 18, 282, 269], "eyes": []}, {"rect": [631, 934, 315, 312], "bbox": [19, 16, 283, 270], "eyes": []}, {"rect": [946, 934, 316, 312], "bbox": [24, 19, 291, 269], "eyes": []}],WALK={"down":[{"image":"walk-front-rear","rect":[0,0,315,312],"bbox":[20,15,309,281],"scaleBase":276.8421052631579},{"image":"walk-front-rear","rect":[315,0,315,312],"bbox":[18,16,303,280],"scaleBase":276.8421052631579},{"image":"walk-front-rear","rect":[630,0,316,312],"bbox":[15,14,300,280],"scaleBase":276.8421052631579},{"image":"walk-front-rear","rect":[946,0,315,312],"bbox":[8,14,297,280],"scaleBase":276.8421052631579},{"image":"walk-front-rear","rect":[0,312,315,312],"bbox":[17,15,305,277],"scaleBase":276.8421052631579},{"image":"walk-front-rear","rect":[315,312,315,312],"bbox":[14,15,305,275],"scaleBase":276.8421052631579},{"image":"walk-front-rear","rect":[630,312,316,312],"bbox":[15,14,307,275],"scaleBase":276.8421052631579},{"image":"walk-front-rear","rect":[946,312,315,312],"bbox":[13,15,304,277],"scaleBase":276.8421052631579}],"up":[{"image":"walk-front-rear","rect":[0,624,315,311],"bbox":[30,13,307,274],"scaleBase":275.7894736842105},{"image":"walk-front-rear","rect":[315,624,315,311],"bbox":[25,14,304,274],"scaleBase":275.7894736842105},{"image":"walk-front-rear","rect":[630,624,316,311],"bbox":[24,13,305,274],"scaleBase":275.7894736842105},{"image":"walk-front-rear","rect":[946,624,315,311],"bbox":[23,13,301,274],"scaleBase":275.7894736842105},{"image":"walk-front-rear","rect":[0,935,315,312],"bbox":[31,12,312,276],"scaleBase":275.7894736842105},{"image":"walk-front-rear","rect":[315,935,315,312],"bbox":[29,12,308,276],"scaleBase":275.7894736842105},{"image":"walk-front-rear","rect":[630,935,316,312],"bbox":[26,13,309,276],"scaleBase":275.7894736842105},{"image":"walk-front-rear","rect":[946,935,315,312],"bbox":[24,13,303,276],"scaleBase":275.7894736842105}],"left":[{"image":"walk-side","rect":[0,0,444,222],"bbox":[88,9,360,217],"scaleBase":215.78947368421052},{"image":"walk-side","rect":[444,0,443,222],"bbox":[91,8,356,215],"scaleBase":215.78947368421052},{"image":"walk-side","rect":[887,0,443,222],"bbox":[93,8,357,214],"scaleBase":215.78947368421052},{"image":"walk-side","rect":[1330,0,444,222],"bbox":[94,8,355,213],"scaleBase":215.78947368421052},{"image":"walk-side","rect":[0,222,444,222],"bbox":[95,7,354,212],"scaleBase":215.78947368421052},{"image":"walk-side","rect":[444,222,443,222],"bbox":[89,8,355,212],"scaleBase":215.78947368421052},{"image":"walk-side","rect":[887,222,443,222],"bbox":[89,8,360,212],"scaleBase":215.78947368421052},{"image":"walk-side","rect":[1330,222,444,222],"bbox":[88,9,360,214],"scaleBase":215.78947368421052}],"right":[{"image":"walk-side","rect":[0,444,444,221],"bbox":[88,5,357,215],"scaleBase":216.8421052631579},{"image":"walk-side","rect":[444,444,443,221],"bbox":[90,4,358,213],"scaleBase":216.8421052631579},{"image":"walk-side","rect":[887,444,443,221],"bbox":[90,5,356,212],"scaleBase":216.8421052631579},{"image":"walk-side","rect":[1330,444,444,221],"bbox":[91,4,359,214],"scaleBase":216.8421052631579},{"image":"walk-side","rect":[0,665,444,222],"bbox":[93,6,357,211],"scaleBase":216.8421052631579},{"image":"walk-side","rect":[444,665,443,222],"bbox":[90,8,359,213],"scaleBase":216.8421052631579},{"image":"walk-side","rect":[887,665,443,222],"bbox":[86,8,359,213],"scaleBase":216.8421052631579},{"image":"walk-side","rect":[1330,665,444,222],"bbox":[87,9,360,213],"scaleBase":216.8421052631579}]};const images={},tiles=[],walkTiles={};let active=null,fieldWait=null;
const path='assets/mage25/';
const formImages={};function loadForm(key){return new Promise((ok,no)=>{const im=new Image();im.onload=()=>{formImages[key]=im;ok(im)};im.onerror=no;im.src='assets/forms/25/'+key+'.webp?v=85'})}
function paintForm(c,x,y,b,face='right',kind=null,t=0,impact=1){let jump=0,key='side-idle';if(kind&&kind!=='idle'){const p=clamp(t/impact);if(p<.52)key='side-crouch';else if(p<.96){key='side-cast';jump=Math.sin(Math.PI*(p-.52)/.44)*b*.29}else if(p<1)key='side-cast'}const im=formImages[key];if(!im)return false;const z=b*1.25/304*336;c.save();c.translate(x,y-jump);if(face==='left')c.scale(-1,1);c.drawImage(im,-z/2,-z*320/336,z,z);c.restore();return true}

function loadImg(key){return new Promise((res,rej)=>{const im=new Image();im.onload=()=>{images[key]=im;res(im)};im.onerror=rej;im.src=path+key+'.webp?v=56'})}
function seed(x,y,s,rot,alpha=1,glow=true){ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.globalAlpha=alpha;if(glow){ctx.shadowBlur=10;ctx.shadowColor='rgba(255,218,94,.65)'}
 const g=ctx.createLinearGradient(-s,-s,s,s);g.addColorStop(0,'#fff4a7');g.addColorStop(.45,'#ffd56a');g.addColorStop(1,'#c8842c');ctx.fillStyle=g;ctx.strokeStyle='#bb782b';ctx.lineWidth=Math.max(1,s*.105);
 ctx.beginPath();ctx.moveTo(0,-s);ctx.bezierCurveTo(s*.8,-s*.65,s*.82,s*.62,0,s);ctx.bezierCurveTo(-s*.82,s*.62,-s*.8,-s*.65,0,-s);ctx.fill();ctx.stroke();ctx.shadowBlur=0;
 ctx.strokeStyle='#ffec9b';ctx.lineWidth=Math.max(.8,s*.09);ctx.beginPath();ctx.moveTo(0,-s*.7);ctx.quadraticCurveTo(s*.24,0,0,s*.73);ctx.stroke();ctx.restore()}
function matte(canvas,generated=true){
 const w=canvas.width,h=canvas.height,q=canvas.getContext('2d',{willReadFrequently:true}),p=q.getImageData(0,0,w,h),src=new Uint8ClampedArray(p.data),d=p.data,N=w*h;
 const low=generated?148:22,hi=generated?232:224,solid=new Uint8Array(N),seen=new Uint8Array(N),keep=new Uint8Array(N);
 for(let i=0;i<N;i++)solid[i]=src[i*4+3]>=hi?1:0;
 // Keep only significant opaque components; remove independent flecks from generative alpha.
 for(let i=0;i<N;i++){if(!solid[i]||seen[i])continue;const list=[i];seen[i]=1;for(let j=0;j<list.length;j++){let k=list[j],x=k%w,y=(k/w)|0;for(let n of [x>0?k-1:-1,x<w-1?k+1:-1,y>0?k-w:-1,y<h-1?k+w:-1])if(n>=0&&solid[n]&&!seen[n]){seen[n]=1;list.push(n)}}if(list.length>=Math.max(12,N*.000045))for(let k of list)keep[k]=1;}
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){let i=y*w+x,k=i*4,a=src[k+3];if(a<=low){d[k+3]=0;continue}if(keep[i]&&a>=246&&x>0&&x<w-1&&y>0&&y<h-1&&keep[i-1]&&keep[i+1]&&keep[i-w]&&keep[i+w]){d[k+3]=255;continue}
  let count=0,total=0,closest=-1,dist=1000,interior=0;
  // nearest actual painted edge; never sample alpha-zero light background.
  for(let oy=-2;oy<=2;oy++)for(let ox=-2;ox<=2;ox++){let xx=x+ox,yy=y+oy;if(xx<0||xx>=w||yy<0||yy>=h)continue;let n=yy*w+xx,ds=ox*ox+oy*oy;if(keep[n]){if(ds<=2)count++;if(ds>0&&ds<dist){dist=ds;closest=n}}total++;if(ds<=2&&src[n*4+3]>=hi)interior++}
  if(!keep[i]&&closest<0){d[k+3]=0;continue}
  let A=clamp((a-low)/(hi-low))*255;
  if(generated){if(!keep[i])A*=clamp((count-1)/5);else if(count<4)A*=.82}
  else if(!keep[i]&&count===0)A*=.35;
  // Only near actual alpha edge: decontaminate pale/fringed pixels, preserve all interior colors.
  if(closest>=0&&(a<245||interior<7)){let n=closest*4,white=src[k]>214&&src[k+1]>203&&src[k+2]>183;
   let delta=(src[k]+src[k+1]+src[k+2])-(src[n]+src[n+1]+src[n+2]);
   if(white&&delta>30){let z=a<220?1:.84;for(let c=0;c<3;c++)d[k+c]=Math.round(mix(src[k+c],src[n+c],z));if(a<hi)A*=.80}
  }d[k+3]=Math.round(clamp(A,0,255));
 }
 q.putImageData(p,0,0);return canvas;
}
function makeTile(f,image){const r=f.rect,c=document.createElement('canvas');c.width=r[2];c.height=r[3];let q=c.getContext('2d',{willReadFrequently:true});q.drawImage(image,...r,0,0,r[2],r[3]);return matte(c,true)}
function eyeDraw(x,y,scale,gaze){
 ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
 const eyes=[{cx:143,cy:211,rx:18,ry:8.7,rot:-.43,px:153,py:203.5},{cx:203,cy:202,rx:15.1,ry:8.2,rot:.27,px:193,py:195}];
 eyes.forEach(e=>{ctx.save();ctx.beginPath();ctx.ellipse(e.cx,e.cy,e.rx,e.ry,e.rot,0,TAU);ctx.clip();ctx.fillStyle='#f5e6d9';ctx.beginPath();ctx.ellipse(e.px,e.py,4.8,4.8,0,0,TAU);ctx.fill();
 const gx=clamp(gaze.x,-1,1),gy=clamp(gaze.y,-1,1),px=e.cx+gx*8,py=e.cy+gy*3.4;ctx.fillStyle='#815237';ctx.beginPath();ctx.ellipse(px,py,3.7,3.6,0,0,TAU);ctx.fill();ctx.fillStyle='#f9e7c8';ctx.beginPath();ctx.arc(px-1.0,py-1.2,.8,0,TAU);ctx.fill();ctx.restore()});ctx.restore();
}
function leafy(x,y,sz,rot,color='#79974c'){ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(-sz,0);ctx.quadraticCurveTo(0,-sz*.75,sz,0);ctx.quadraticCurveTo(0,sz*.8,-sz,0);ctx.fill();ctx.strokeStyle='#d6e49b';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-sz*.7,0);ctx.lineTo(sz*.7,0);ctx.stroke();ctx.restore()}
function cubic(p0,p1,p2,p3,t){let u=1-t;return{x:u*u*u*p0[0]+3*u*u*t*p1[0]+3*u*t*t*p2[0]+t*t*t*p3[0],y:u*u*u*p0[1]+3*u*u*t*p1[1]+3*u*t*t*p2[1]+t*t*t*p3[1]}}
function curvePoints(curves,progress){let total=curves.length*24,steps=Math.max(1,Math.ceil(total*progress)),p=[];for(let j=0;j<=steps;j++){let z=Math.min(total,Math.min(j,total*progress)),i=Math.min(curves.length-1,Math.floor(z/24));p.push(cubic(...curves[i],(z-i*24)/24))}return p}
function organicRoot(points,base,tip,wood){if(points.length<2)return;const left=[],right=[];for(let i=0;i<points.length;i++){let a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)],dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)||1,q=i/(points.length-1),w=mix(base,tip,q)*(1+.11*Math.sin(i*.4));left.push([points[i].x-dy/len*w/2,points[i].y+dx/len*w/2]);right.push([points[i].x+dy/len*w/2,points[i].y-dx/len*w/2])}
 ctx.beginPath();ctx.moveTo(...left[0]);left.slice(1).forEach(p=>ctx.lineTo(...p));right.reverse().forEach(p=>ctx.lineTo(...p));ctx.closePath();ctx.fillStyle=wood?'#d2af7a':'#6e9848';ctx.fill();ctx.lineWidth=2;ctx.strokeStyle=wood?'#a7875a':'#466b36';ctx.stroke();
 ctx.beginPath();ctx.moveTo(points[0].x,points[0].y);points.slice(1).forEach(p=>ctx.lineTo(p.x,p.y));ctx.lineWidth=Math.max(1,base*.18);ctx.lineCap='round';ctx.strokeStyle=wood?'#f0d5a2':'#b5cf80';ctx.stroke();}

function makeTile(f,image){let r=f.rect,c=document.createElement('canvas');c.width=r[2];c.height=r[3];let q=c.getContext('2d',{willReadFrequently:true});q.drawImage(image,...r,0,0,r[2],r[3]);return matte(c,true)}
let core=null;function ensureCore(){if(!core)core=loadImg('mage-poses').then(im=>{FRAMES.forEach(f=>tiles.push(makeTile(f,im)));return true}).catch(()=>{core=null;return false});return core}
let battle=null;function prepareBattle(){if(!battle)battle=Promise.all([ensureCore(),loadImg('walk-front-rear'),loadImg('walk-side'),loadImg('ancient-tree'),...['side-idle','side-crouch','side-cast','spectral-tree'].map(loadForm)]).then(v=>{if(!v[0])return false;for(const [d,fs] of Object.entries(WALK)){walkTiles[d]=fs.map(f=>makeTile(f,images[f.image]))}return true}).catch(()=>false);return battle}
const names=['seed-orbit','tail-flick','seed-hit','staff-cast','seed-burst','tree-summon','vine-wrap','root-extend','root-tighten'];let ac=null,buffers={},pending=null,playing=new Set();
function unlock(){if(!ac){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ac=new A()}if(ac.state==='suspended')ac.resume().catch(()=>{});if(!pending)pending=Promise.all(names.map(async n=>{try{let r=await fetch(path+'sfx/'+n+'.mp3?v=37');if(r.ok)buffers[n]=await ac.decodeAudioData(await r.arrayBuffer())}catch(e){}}))}
const levels={'seed-orbit':.27,'tail-flick':.60,'seed-hit':.43,'staff-cast':.42,'seed-burst':.54,'tree-summon':.48,'vine-wrap':.45,'root-extend':.40,'root-tighten':.38};
let generation=0;function sound(n,rate=1){if(!ac||document.hidden||localStorage.getItem('city-sfx-enabled')==='0')return;let tag=generation;const run=()=>{if(generation!==tag||!buffers[n]||document.hidden||localStorage.getItem('city-sfx-enabled')==='0')return;let src=ac.createBufferSource(),vol=ac.createGain();src.buffer=buffers[n];src.playbackRate.value=clamp(rate,.65,1.6);vol.gain.value=levels[n]||.4;src.connect(vol);vol.connect(ac.destination);playing.add(src);src.onended=()=>playing.delete(src);src.start()};if(buffers[n])run();else pending?.then(run)}
function stopSounds(){generation++;for(let x of playing)try{x.stop()}catch(e){}playing.clear()}
function muteNow(){if(document.hidden||localStorage.getItem('city-sfx-enabled')==='0')stopSounds()}g.addEventListener('game-sfx-change',muteNow);g.addEventListener('storage',e=>{if(e.key==='city-sfx-enabled')muteNow()});document.addEventListener('visibilitychange',muteNow);let seenState=null,seen=new WeakSet();function sounds(state){if(state!==seenState){seenState=state;seen=new WeakSet()}if(state.phase!=='run')return;for(const e of state.mageSounds||[])if(!seen.has(e)){seen.add(e);sound(e.name,state.speed||1)}}
function orbit(x,y,b,t,i,active){const theta=i*TAU/3+(active?t*1.85:-.8),depth=Math.sin(theta);return{x:x+Math.cos(theta)*b*.65,y:y-b*.54+depth*b*.24,depth,scale:mix(.78,1.16,(depth+1)/2),angle:Math.cos(theta)*.8}}
function poseIndex(k,t){let base={basic:0,vine:4,burst:8,tree:12}[k];if(k==='basic')return base+(t<.18?0:t<.42?1:t<.78?2:3);if(k==='vine')return base+(t<.16?0:t<.43?1:t<.90?2:3);if(k==='burst')return base+(t<.25?0:t<.60?1:t<1.05?2:3);if(k==='tree')return base+(t<.35?0:t<.90?1:t<2.0?2:3);return 0}
function sideEye(x,y,scale,gaze,face){
 const e=face==='left'?{cx:169,cy:164,rx:13.2,ry:6.4,rot:.16,px:161.5,py:159.5}:{cx:279.5,cy:161,rx:13.6,ry:6.5,rot:-.25,px:287,py:156};ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);ctx.beginPath();ctx.ellipse(e.cx,e.cy,e.rx,e.ry,e.rot,0,TAU);ctx.clip();ctx.fillStyle='#f5e6d9';ctx.beginPath();ctx.ellipse(e.px,e.py,3.5,3.5,0,0,TAU);ctx.fill();let px=e.cx+clamp(gaze.x,-1,1)*6,py=e.cy+clamp(gaze.y,-1,1)*2.6;ctx.fillStyle='#815237';ctx.beginPath();ctx.ellipse(px,py,3.1,3,0,0,TAU);ctx.fill();ctx.fillStyle='#f9e7c8';ctx.beginPath();ctx.arc(px-.8,py-.9,.65,0,TAU);ctx.fill();ctx.restore()
}
function paintActor(c,x,y,b,t,kind,face='down',walking=false,step=0,hit=0){
 if(!tiles.length)return false;ctx=c;let f,im,scale,flip=kind&&kind!=='idle'&&face==='left';
 if(walking&&walkTiles[face]?.length){let i=Math.floor(step/17)%8;f=WALK[face][i];im=walkTiles[face][i];scale=b*1.18/(f.scaleBase*247/260)}
 else if((!kind||kind==='idle')&&face!=='down'&&walkTiles[face]?.length){f=WALK[face][0];im=walkTiles[face][0];scale=b*1.18/(f.scaleBase*247/260)}
 else{let i=poseIndex(kind,t);f=FRAMES[i];im=tiles[i];scale=b*1.18/247}
 const xx=-f.rect[2]*scale/2,yy=-f.bbox[3]*scale,active=!!kind||walking||t>0;
 const os=[0,1,2].map(i=>orbit(x,y,b,t,i,active)),hide=i=>kind==='basic'&&i===0&&t>=.42&&t<1.22||kind==='tree'&&t>.48&&t<4.7;
 os.forEach((p,i)=>{if(p.depth<0&&!hide(i))seed(p.x,p.y,b*.052*p.scale,p.angle,.89,false)});
 c.save();c.translate(x,y);if(flip)c.scale(-1,1);if(hit)c.rotate(hit*.045);c.drawImage(im,xx,yy,f.rect[2]*scale,f.rect[3]*scale);
 if(kind==='idle'){let z=os.reduce((a,b)=>b.depth>a.depth?b:a),gaze={x:(z.x-x)/(b*.65),y:(z.y-(y-b*.32))/(b*.36)};if(im===tiles[0])eyeDraw(xx,yy,scale,gaze);else if(face==='left'||face==='right')sideEye(xx,yy,scale,gaze,face)}c.restore();
 os.forEach((p,i)=>{if(p.depth>=0&&!hide(i))seed(p.x,p.y,b*.052*p.scale,p.angle,1,false)});return true
}
function beginWait(u){stopWait();if(!u)return;unlock();fieldWait={key:u.key,start:performance.now()};sound('seed-orbit')}
function stopWait(){if(fieldWait){fieldWait=null;stopSounds()}}
function drawActor(c,u,b,ts,state,press=1,idle=null){let a=u.mageAct;let waiting=state.phase==='deploy'&&fieldWait?.key===u.key,age=waiting?(ts-fieldWait.start)/1000:0;
 if(waiting&&age>=6.2){fieldWait=null;waiting=false}
 let kind=state.phase==='run'&&a?a.kind:idle?.active&&!idle.reduced?'idle':waiting?'idle':null,t=a?a.age:idle?.active&&!idle.reduced?idle.cycle:waiting?Math.max(0,age):state.phase==='run'?state.time:0;
 let face=waiting?(u.team===0?'right':'left'):a?a.face:u.face;let hit=u.anim?.name==='hit'?Math.sin(Math.PI*(1-u.anim.left/u.anim.total)):0;
 if(state.phase==='done'){kind=null;t=0;hit=state.winner===u.team?-.15:.8}
 if(!tiles.length)return false;c.save();if(u.form==="crystal-resonance"&&idle?.active&&!idle.reduced){c.translate(u.x,u.y-idle.dy);c.rotate(idle.angle);c.translate(-u.x,-u.y)}if(press!==1){c.translate(u.x,u.y);c.scale(1.08,press);c.translate(-u.x,-u.y)}
 let ok=u.form==='crystal-resonance'&&paintForm(c,u.x,u.y,b,face==='left'?'left':'right',kind,t,a?.impact||1)||paintActor(c,u.x,u.y,b,t,kind,face,u.moving&&!a,u.walkDistance||0,hit);c.restore();return ok
}
function card(c,sz,t,animate){c.clearRect(0,0,sz,sz);c.fillStyle='#faf2e6';c.fillRect(0,0,sz,sz);c.fillStyle='#75442e';c.font=window.GameTypography?.font(Math.round(sz*.075),760)||('bold '+Math.round(sz*.075)+'px system-ui');c.fillText('25',sz*.065,sz*.12);paintActor(c,sz*.5,sz*.92,sz*.70,t,animate?'idle':null,'down')}
function stopPreview(){let p=active;active=null;if(!p)return;cancelAnimationFrame(p.raf);if(p.child)p.child.remove();if(p.img)p.target.src=p.src;else p.target.style.cssText=p.style;p.target.removeAttribute('data-playing');p.target.closest('.card,.hero,.profileLarge')?.removeAttribute('data-playing');if(p.withSound)stopSounds()}
function playPreview(target,kind='card',withSound=true){stopPreview();if(!target)return;unlock();let p={target,img:target.tagName==='IMG',src:target.getAttribute('src'),style:target.style.cssText,withSound};active=p;
 ensureCore().then(ok=>{if(!ok||p!==active||!target.isConnected)return;let cv=document.createElement('canvas'),sz=kind==='card'?512:300;cv.width=cv.height=sz;cv.style.cssText='width:100%;height:100%;display:block;object-fit:contain;pointer-events:none;border-radius:inherit';let c=cv.getContext('2d');if(!p.img){target.style.backgroundImage='none';target.append(cv);p.child=cv}target.dataset.playing='true';target.closest('.card,.hero,.profileLarge')?.setAttribute('data-playing','true');if(withSound)sound('seed-orbit');let start=performance.now(),last=-1;
 function tick(now){if(active!==p||!target.isConnected){stopPreview();return}let t=(now-start)/1000;if(t>=6.2){stopPreview();return}let n=Math.floor(t*(p.img?15:24));if(n!==last){last=n;if(kind==='card')card(c,sz,t,true);else{c.clearRect(0,0,sz,sz);paintActor(c,sz/2,sz*.89,sz*.68,t,'idle','down')}if(p.img)target.src=cv.toDataURL('image/webp',.9)}p.raf=requestAnimationFrame(tick)}tick(start)})
}
function sky(a){return{x:clamp(a.tx,335,565),y:605}}

// Crystal form only: actual alpha-filled root tips in the approved 640×640 tree artwork.
const crystalTips=[[190,518],[344,555],[355,580],[430,497],[455,532],[514,475],[570,487],[600,516]];

let crystalSamplePixels=null;
function sampleCrystal(anchor){
 const im=formImages['spectral-tree'];if(!im)return [116,190,80];
 if(!crystalSamplePixels){const cv=document.createElement('canvas');cv.width=im.width;cv.height=im.height;const q=cv.getContext('2d',{willReadFrequently:true});q.drawImage(im,0,0);crystalSamplePixels=q.getImageData(0,0,cv.width,cv.height).data}
 const pixels=crystalSamplePixels,w=im.width,xx=anchor[0],yy=anchor[1];let sum=[0,0,0],n=0;
 for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){const k=((yy+dy)*w+xx+dx)*4;if(pixels[k+3]>190){for(let j=0;j<3;j++)sum[j]+=pixels[k+j];n++}}
 return n?sum.map(v=>Math.round(v/n)):[116,190,80];
}
function crystalRibbon(points,base,tip,opacity=1,anchor=[344,555]){
 if(points.length<2)return;
 const color=sampleCrystal(anchor),p0=points[0],pn=points[points.length-1];
 const hue=(rgb,a)=>'rgba('+rgb.map(v=>Math.round(clamp(v,0,255))).join(',')+','+a+')';
 function ribbon(width,shift=0){
  const left=[],right=[];
  for(let i=0;i<points.length;i++){const p=points[i],a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)],dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)||1,t=i/(points.length-1),w=mix(base,tip,Math.pow(t,.78))*(1+.095*Math.sin(t*TAU*2.3+.7))*width;
   const nx=-dy/len,ny=dx/len,off=mix(base,tip,t)*shift;
   left.push([p.x+nx*(w/2+off),p.y+ny*(w/2+off)]);right.push([p.x+nx*(-w/2+off),p.y+ny*(-w/2+off)]);
  }
  const poly=left.concat(right.reverse());ctx.beginPath();const last=poly[poly.length-1],first=poly[0];ctx.moveTo((last[0]+first[0])/2,(last[1]+first[1])/2);
  for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length];ctx.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2)}ctx.closePath();
 }
 ctx.save();ctx.globalAlpha*=opacity;ctx.lineJoin='round';ctx.lineCap='round';
 const body=ctx.createLinearGradient(p0.x,p0.y,pn.x,pn.y);
 body.addColorStop(0,hue(color,.82));body.addColorStop(.16,'rgba(35,144,76,.84)');body.addColorStop(.47,'rgba(94,187,76,.86)');body.addColorStop(.76,'rgba(56,153,70,.82)');body.addColorStop(1,'rgba(148,213,93,.83)');
 // One soft translucent jade body, without an outline or parallel rigid stripes.
 ribbon(1);ctx.shadowColor='rgba(151,225,110,.27)';ctx.shadowBlur=3;ctx.fillStyle=body;ctx.fill();ctx.shadowBlur=0;
 const inner=ctx.createLinearGradient(p0.x,p0.y,pn.x,pn.y);
 inner.addColorStop(0,hue(color,.48));inner.addColorStop(.25,'rgba(197,232,113,.42)');inner.addColorStop(.53,'rgba(213,237,139,.56)');inner.addColorStop(.80,'rgba(175,220,99,.34)');inner.addColorStop(1,'rgba(222,242,154,.40)');
 // Soft single vein, varying its position slightly like the luminous veins in the source tree.
 ribbon(.40,-.10);ctx.filter='blur(1.6px)';ctx.fillStyle=inner;ctx.fill();ctx.filter='none';
 ctx.restore();
}
function crystalCoil(c,u,b,jump,state,back=false){
 const v=u.mageRoot;if(!v?.wood||!state?.units.some(a=>a.key===v.source&&a.breakthrough==='crystal-resonance'))return false;
 const gr=ease((v.total-v.left)/.65),alpha=clamp(v.left/.35)*.68;if(gr<=0)return true;
 const side=u.id%2?1:-1;ctx=c;c.save();c.globalAlpha=alpha;c.translate(u.x,u.y-jump);c.scale(side*b/105,b/105);
 // Branches are one irregular climbing helix: front segments are painted after the animal,
 // rear segments are painted before it so only their side tips remain visible.
 const coils=[
 {back:false,start:0,end:.30,width:14,tip:9,curve:[[[0,5],[-21,14],[-58,9],[-56,-13]]]},
 {back:true,start:.22,end:.53,width:10,tip:7,curve:[[[-56,-13],[-57,-31],[15,-39],[46,-26]]]},
 {back:false,start:.44,end:.79,width:9,tip:5,curve:[[[46,-26],[56,-10],[-14,-18],[-39,-36]]]},
 {back:true,start:.70,end:.93,width:6,tip:3.5,curve:[[[-39,-36],[-51,-48],[6,-50],[30,-44]]]},
 {back:false,start:.86,end:1,width:4.5,tip:1.4,curve:[[[30,-44],[44,-37],[17,-29],[6,-38]]]}
 ];
 for(const a of coils)if(a.back===back&&gr>a.start)crystalRibbon(curvePoints(a.curve,clamp((gr-a.start)/(a.end-a.start))),a.width,a.tip,1,[344,555]);
 c.restore();return true;
}
function crystalTree(c,state,u,a){
 const im=formImages['spectral-tree'];if(!im)return false;
 const t=a.age,growth=ease((t-1.12)/.88),fade=t>4.5?1-ease((t-4.5)/.65):1;
 const x=clamp(a.tx,325,575),baseY=790,w=620*(.18+.82*growth),h=w*im.height/im.width,ox=x-w/2,oy=baseY-h;
 const visible=fade*(.14+.50*growth);
 const grow=ease((t-1.62)/Math.max(.2,a.impact-1.62));
 if(grow>0){
  const targets=(a.victims?state.units.filter(v=>a.victims.includes(v.key)&&v.hp>0&&(v.mageRoot?.source===u.key||!a.hit)):state.units.filter(v=>v.team!==u.team&&v.hp>0&&Math.hypot(v.x-a.tx,v.y-a.ty)<=(g.Battle?.treeRadiusFor(u)??(u.breakthrough==="crystal-resonance"?270:240)))).sort((a,b)=>a.x-b.x);
  const unused=crystalTips.slice();
  for(const [i,v] of targets.entries()){
   const anchor=unused.reduce((a,b)=>!a||Math.abs(ox+b[0]*w/640-v.x)<Math.abs(ox+a[0]*w/640-v.x)?b:a,null)||crystalTips[i%crystalTips.length];
   unused.splice(unused.indexOf(anchor),1);
   const sx=ox+anchor[0]*w/640,sy=oy+anchor[1]*h/640,ex=v.x,ey=v.y+5;
   const dx=ex-sx,dy=ey-sy,amp=Math.min(93,46+Math.abs(dy)*.10),side=i%2?1:-1;
   const pathAt=q=>({x:mix(sx,ex,q)+side*amp*Math.sin(Math.PI*q)*(Math.sin(q*TAU-.48)*.83+.23),y:mix(sy,ey,q)+side*16*Math.sin(q*TAU)*Math.sin(Math.PI*q)});
   const points=Array.from({length:Math.max(3,Math.ceil(64*grow))+1},(_,j)=>pathAt(grow*j/Math.max(3,Math.ceil(64*grow))));
   crystalRibbon(points,30*(.45+.55*growth),9,visible*.98,anchor);
   // A modest single side branch tapers out from the trunk; continuous organic curve.
   if(grow>.48&&points.length>18){const j=Math.floor(points.length*.48),p=points[j],q=points[Math.min(points.length-1,j+5)],vx=q.x-p.x,vy=q.y-p.y,branch=[[[p.x,p.y],[p.x+vx*.42-side*13,p.y+vy*.60],[p.x+vx*.82-side*33,p.y+vy*1.38],[p.x+vx*.5-side*43,p.y+vy*2.1]]];crystalRibbon(curvePoints(branch,ease((grow-.48)/.52)),12,1.2,visible*.78,anchor)}
  }
 }
 // Paint the original tree last: its opaque root tips cover extension seams exactly.
 c.save();c.globalAlpha=visible;c.drawImage(im,ox,oy,w,h);c.restore();return true;
}

function under(c,state){ctx=c;for(const u of state.units){const a=u.mageAct;if(u.id!==25||!a||a.kind!=='tree'||a.age<1.12||!images['ancient-tree'])continue;if(u.breakthrough==='crystal-resonance'&&crystalTree(c,state,u,a))continue;let t=a.age,center=sky(a),growth=ease((t-1.12)/.88),fade=t>4.5?1-ease((t-4.5)/.65):1,baseY=center.y-12*Math.sin(t*1.4),x=center.x,w=665*(.18+.82*growth),im=u.breakthrough==='crystal-resonance'&&formImages['spectral-tree']||images['ancient-tree'],h=w*im.height/im.width;
 let spread=ease((t-1.6)/.5);if(spread>0){let vs=a.victims?state.units.filter(v=>a.victims.includes(v.key)&&v.hp>0):state.units.filter(v=>v.team!==u.team&&v.hp>0&&Math.hypot(v.x-a.tx,v.y-a.ty)<=(g.Battle?.treeRadiusFor(u)??(u.breakthrough==="crystal-resonance"?270:240)));
 vs.forEach((v,i)=>{let sx=x+(i-(vs.length-1)/2)*45,sy=baseY-56,points=[];for(let n=0;n<=40;n++){let q=n/40*spread;points.push({x:mix(sx,v.x,q)+Math.sin(q*Math.PI*2.2+i*.65)*36*Math.sin(q*Math.PI),y:mix(sy,v.y-5,q)})}c.save();c.globalAlpha=fade*.64;organicRoot(points,20,7,true);c.restore()})}
 c.save();c.globalAlpha=fade*(.14+.50*growth);c.filter='saturate(.83) brightness(1.14)';c.drawImage(im,x-w/2,baseY-h,w,h);c.restore()
 }}
function wrap(c,u,b,jump=0,state=null){let v=u.mageRoot;if(!v)return false;ctx=c;const crystal=!!(v.wood&&state?.units.some(a=>a.key===v.source&&a.breakthrough==='crystal-resonance'));let gr=ease((v.total-v.left)/.52),alpha=clamp(v.left/.35)*(v.wood?.64:1);if(gr<=0)return true;let side=u.id%2?1:-1;
 c.save();c.globalAlpha=alpha;c.translate(u.x,u.y-jump);c.scale(side*b/105,b/105);
 const first=[[[0,8],[-15,13],[-67,12],[-60,-8]],[[-60,-8],[-52,-26],[7,-15],[42,-22]],[[42,-22],[56,-28],[41,-42],[25,-44]]],second=[[[3,8],[40,12],[65,2],[53,-15]],[[53,-15],[39,-35],[-34,-24],[-42,-40]],[[-42,-40],[-53,-51],[-25,-62],[-14,-53]]];
 if(crystal){c.restore();return crystalCoil(c,u,b,jump,state,false)}else{organicRoot(curvePoints([[[0,8],[-9,20],[-41,23],[-70,17]]],gr),v.wood?15:9,2,v.wood);organicRoot(curvePoints(first,gr),v.wood?16:11,2.5,v.wood);organicRoot(curvePoints(second,clamp((gr-.13)/.87)),v.wood?14:9,2,v.wood);}c.restore();return true
}
function arc(a,b,p,h=85){return{x:mix(a.x,b.x,p),y:mix(a.y,b.y,p)-Math.sin(p*Math.PI)*h}}
function above(c,state){ctx=c;for(const u of state.units){const a=u.mageAct;if(u.id!==25||!a)continue;let t=a.age,sign=a.face==='left'?-1:1,target=state.units.find(v=>v.key===a.target&&v.hp>0),dest={x:target?.x??a.tx,y:(target?.y??a.ty)-45};
 if(a.kind==='basic'&&t>=.42&&t<.95){let p=clamp((t-.42)/.53),q=arc({x:u.x+sign*35,y:u.y-102},dest,p,42);seed(q.x,q.y,9,p*9,1,false)}
 if(a.kind==='burst'&&t>=.66&&t<1.30){let p=clamp((t-.66)/.64),q=arc({x:u.x+sign*44,y:u.y-54},dest,p,50);seed(q.x,q.y,mix(10,15,p),p*8,1,false)}
 if(!u.breakthrough&&a.kind==='tree'&&t>=.48&&t<1.40){let z=sky(a);z.y-=80;let p=ease((t-.48)/.64);for(let i=0;i<3;i++){let st=orbit(u.x,u.y,110,.48,i,true),th=i*TAU/3+t*6,rr=75*(1-p),x=mix(st.x,z.x,p)+Math.cos(th)*rr*.18,y=mix(st.y,z.y,p)-Math.sin(p*Math.PI)*95+Math.sin(th)*rr*.17;seed(x,y,mix(9,6,p),th,1,false)}if(t>1.0)seed(z.x,z.y,18*ease((t-1)/.22),0,1,false)}
 }
 for(const e of state.mageEffects||[]){if(e.kind!=='burst')continue;let t=clamp(e.age/e.total),r=25+135*ease(t);c.save();c.globalAlpha=(1-t)*.7;c.strokeStyle='#dfbb58';c.lineWidth=5*(1-t)+1;c.beginPath();c.ellipse(e.x,e.y,r,r*.47,0,0,TAU);c.stroke();for(let i=0;i<10;i++){let th=i*TAU/10,rr=35+126*t;seed(e.x+Math.cos(th)*rr,e.y-35+Math.sin(th)*rr*.5,6*(1-t)+2,th+t*4,1-t,false)}c.restore()}
}
for(const ev of ['pointerdown','touchend','click','keydown'])document.addEventListener(ev,unlock,{capture:true,passive:true});
function staticIcon(){if(!tiles.length)return null;const cv=document.createElement('canvas');cv.width=cv.height=320;paintActor(cv.getContext('2d'),160,286,215,0,null,'down');return cv.toDataURL('image/webp',.95)}
g.Mage25={get ready(){return ensureCore()},staticIcon,prepareBattle,setBootstrapArt:(name,im)=>{if(!im?.naturalWidth)return false;if(name==='ancient-tree'&&!images[name])images[name]=im;else if(name==='spectral-tree'&&!formImages[name])formImages[name]=im;return true},drawActor,paintActor,paintForm,beginWait,stopWait,playPreview,stopPreview,under,above,wrap,backWrap:(c,u,b,jump,state)=>crystalCoil(c,u,b,jump,state,true),sounds,unlock,stats:()=>({loaded:Object.keys(buffers).length,running:ac?.state,playing:playing.size,walk:Object.keys(walkTiles).length})};
})(window);
