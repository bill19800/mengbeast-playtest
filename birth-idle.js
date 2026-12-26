/* Local, anchored idle motion for the five original birth representatives.
   The original RGBA portrait is redrawn at exactly the same pixel coordinates.
   Only the two eyelid patches and tiny highlights on existing ornament surfaces change. */
(function(g){'use strict';
const settings={
 25:{eyes:[[222,401,38,20,-23,231,373,32,22],[344,401,38,20,24,328,373,32,22]],glints:[[281,30,7],[195,66,5],[375,53,5]]},
 31:{eyes:[[143,306,28,13,-29,173,278,28,19],[267,310,31,15,26,286,278,30,20]],glints:[[136,185,5],[293,154,5],[341,96,5]]},
 40:{eyes:[[187,243,31,15,12,181,264,20,9],[314,233,30,16,-19,316,254,26,16]],glints:[[245,363,8],[310,78,6],[373,134,4]]},
 48:{eyes:[[181,250,29,14,-29,189,219,27,18],[292,249,31,15,27,289,223,28,18]],glints:[[168,144,5],[348,222,5],[245,147,4]]},
 52:{eyes:[[118,298,33,17,-20,130,270,29,18],[254,310,34,19,25,269,281,29,18]],glints:[[228,62,5],[212,104,5],[414,196,5]]}
};
const hero=document.getElementById('hero'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
let canvas,ctx,base=null,eyes=[],selected=null,generation=0,start=0,raf=0,last=-1,blink=1,expected='',baseSrc='';
const referenceSize=id=>id===25?[564,539]:[512,512];
const rad=Math.PI/180,clamp=x=>Math.max(0,Math.min(1,x));
function cropEye(image,e){
 const [cx,cy,rx,ry,angle,sx,sy,sw,sh]=e,w=Math.ceil((rx+6)*2),h=Math.ceil((ry+6)*2),x=w/2,y=h/2,theta=angle*rad;
 const original=document.createElement('canvas');original.width=w;original.height=h;let o=original.getContext('2d');o.translate(x,y);o.beginPath();o.ellipse(0,0,rx+2.5,ry+2.5,0,0,Math.PI*2);o.clip();o.rotate(-theta);o.drawImage(image,-cx,-cy);
 const skin=document.createElement('canvas');skin.width=w;skin.height=h;let k=skin.getContext('2d');k.drawImage(image,sx-sw/2,sy-sh/2,sw,sh,0,0,w,h);
 k.globalCompositeOperation='destination-in';const edge=k.createRadialGradient(x,y,0,x,y,1); // normalized feathered mask
 k.save();k.translate(x,y);k.scale(rx+5.5,ry+5.5);const mask=k.createRadialGradient(0,0,0,0,0,1);mask.addColorStop(0,'#fff');mask.addColorStop(.83,'#fff');mask.addColorStop(1,'#ffffff00');k.fillStyle=mask;k.fillRect(-1,-1,2,2);k.restore();k.globalCompositeOperation='source-over';
 return {cx,cy,rx,ry,theta,w,h,original,skin};
}
function draw(now,force=false){
 if(!base||!ctx||reduced.matches)return;
 const t=(now-start)/1000,f=Math.floor(t*24);if(f===last&&!force)return;last=f;
 ctx.clearRect(0,0,canvas.width,canvas.height);ctx.drawImage(base,0,0);
 // No transform on the body, no scale or vertical bob. A short blink and tiny local reflections.
 const phase=(t+.37)%3.9,b=Math.abs(phase-3.28);blink=b<.16?clamp(b/.16):1;
 if(blink<.997){
  const open=Math.max(.025,blink*blink);for(const e of eyes){ctx.save();ctx.translate(e.cx,e.cy);ctx.rotate(e.theta);ctx.globalCompositeOperation='source-atop';ctx.globalAlpha=Math.min(1,(1-blink)*3);ctx.drawImage(e.skin,-e.w/2,-e.h/2);
   ctx.globalAlpha=1;
   if(open>.11){ctx.save();ctx.scale(1,open);ctx.drawImage(e.original,-e.w/2,-e.h/2);ctx.restore()}
   else{ctx.lineWidth=2.3;ctx.strokeStyle='#86654e';ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-e.rx*.8,0);ctx.quadraticCurveTo(0,4,e.rx*.8,0);ctx.stroke()}
   ctx.restore();
  }
 }
 const gleam=(.5+.5*Math.sin(t*1.7))**2;
 for(const [x,y,r] of settings[selected].glints){const spec=ctx.createRadialGradient(x,y,0,x,y,r);spec.addColorStop(0,'rgba(255,248,223,'+(.12*gleam)+')');spec.addColorStop(1,'rgba(255,248,223,0)');ctx.save();ctx.globalCompositeOperation='source-atop';ctx.fillStyle=spec;ctx.fillRect(x-r,y-r,r*2,r*2);ctx.restore()}
 canvas.dataset.blink=blink.toFixed(3);canvas.dataset.frame=String(f);
}
function tick(now){raf=0;if(!base)return;if(reduced.matches||document.hidden||document.getElementById('app').inert){sync();return}draw(now);raf=requestAnimationFrame(tick)}
function stop(){if(raf)cancelAnimationFrame(raf);raf=0}
function sync(){stop();if(!canvas||!base)return;const paused=reduced.matches||document.hidden||document.getElementById('app').inert;canvas.hidden=paused;hero.style.opacity=paused?'1':'0';if(!paused){draw(performance.now(),true);raf=requestAnimationFrame(tick)}}
function set(id){
 id=Number(id);if(!settings[id])return;
 if(!canvas){canvas=document.createElement('canvas');canvas.id='birthIdlePreview';canvas.setAttribute('aria-hidden','true');canvas.hidden=true;hero.parentElement.append(canvas);ctx=canvas.getContext('2d')}
 const src=hero.src;if(selected===id&&base&&baseSrc===src){sync();return}
 stop();selected=id;base=null;baseSrc='';eyes=[];canvas.hidden=true;hero.style.opacity='1';expected=src;++generation;
 prepareHero();
}
function prepareHero(){
 if(!selected||!canvas||!hero.complete||!hero.naturalWidth||(hero.currentSrc||hero.src)!==expected||base&&baseSrc===expected)return;
 const [w,h]=referenceSize(selected),normalized=document.createElement('canvas');normalized.width=w;normalized.height=h;
 const n=normalized.getContext('2d');if(!n)return;n.imageSmoothingQuality='high';n.drawImage(hero,0,0,w,h);base=normalized;baseSrc=expected;
 canvas.width=w;canvas.height=h;canvas.dataset.creature=String(selected);eyes=settings[selected].eyes.map(e=>cropEye(base,e));start=performance.now();last=-1;sync();
}
hero.addEventListener('load',prepareHero);hero.addEventListener('error',()=>{stop();base=null;baseSrc='';if(canvas)canvas.hidden=true;hero.style.opacity='1'});
reduced.addEventListener?.('change',sync);document.addEventListener('visibilitychange',sync);
new MutationObserver(sync).observe(document.getElementById('app'),{attributes:true,attributeFilter:['inert']});
g.BirthIdle={set,snapshot:()=>({id:selected,ready:!!base,blink,reduced:reduced.matches,active:!!raf})};
})(window);