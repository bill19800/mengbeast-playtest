(()=>{'use strict';
const policy=window.SceneWaterMotion,W=450,H=750,S=.5;
const cv=(w=W,h=H)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
const paths={
 water:[[0,590],[159,578],[235,558],[365,549],[394,536],[315,525],[286,503],[342,487],[471,483],[557,486],[650,476],[712,480],[738,499],[634,527],[571,542],[560,557],[671,562],[774,578],[900,590],[900,1038],[875,1082],[840,1100],[858,1128],[826,1170],[781,1200],[754,1230],[741,1280],[721,1329],[696,1360],[659,1389],[582,1392],[520,1390],[459,1394],[390,1396],[330,1390],[280,1362],[241,1354],[210,1333],[184,1305],[168,1276],[138,1242],[90,1226],[53,1211],[20,1190],[0,1120]],
 falls:[[[632,151],[650,144],[660,143],[657,223],[649,249],[632,254],[625,229]],[[722,267],[747,256],[790,256],[824,256],[828,283],[819,340],[803,377],[772,390],[737,394],[712,375],[712,334]],[[481,368],[512,359],[575,363],[578,377],[572,429],[565,457],[527,462],[487,459],[469,436],[474,400]],[[650,419],[671,411],[700,410],[720,418],[714,442],[704,465],[666,472],[638,469],[638,450]]]
};
function path(g,points){g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x*S,y*S):g.moveTo(x*S,y*S));g.closePath()}
function mask(points,blur){const c=cv(),g=c.getContext('2d');g.filter='blur('+blur+'px)';path(g,points);g.fillStyle='#fff';g.fill();return c}
let state=null,observer=null,baseNode=null,lastError=null,parentBound=false;
function opaqueCity(){try{return window.parent!==window&&window.parent.document.body?.dataset.battleBrowse==='city'}catch{return false}}
function visible(){return document.body?.dataset.region==='water'&&!document.hidden&&!opaqueCity()}
function parentVisibility(){if(visible()&&!state)setup();syncState()}
function bindParent(){if(parentBound)return;try{if(window.parent!==window){window.parent.addEventListener('battlecityvisibility',parentVisibility);parentBound=true}}catch{}}
function unbindParent(){if(!parentBound)return;try{window.parent.removeEventListener('battlecityvisibility',parentVisibility)}catch{}parentBound=false}
function clear(){state?.stop();state=null}
function syncState(){if(state?.mode==='css-fallback')state.sync(visible());else state?.sync()}
function assetPath(base){return String(base?.dataset.assetPath||base?.currentSrc||base?.src||'')}
function fallback(arena,base,error){clear();document.getElementById('waterBattleAmbient')?.remove();lastError=String(error?.message||error||'canvas unavailable');try{state=policy.fallback(arena,base,'battle',lastError);state.src=assetPath(base);syncState()}catch(e){lastError+='; '+String(e?.message||e)}}
function setup(){
 if(document.body?.dataset.region!=='water'){clear();return}
 const base=document.getElementById('ancientBase'),arena=document.getElementById('arena'),url=assetPath(base);if(!base||!arena||!base.complete)return;
 const width=base.naturalWidth,height=base.naturalHeight,original=width===900&&height===1500,mobile=width===360&&height===600;
 if(!(/(?:^|\/)assets\/(?:mobile-bootstrap\/)?bubble-marsh\/base-soft\.webp(?:[?#]|$)/.test(url)||/^bubble-marsh\/base-soft\.webp(?:[?#]|$)/.test(url))||!(original||mobile))return;
 if(state&&state.src===url&&state.out.isConnected){syncState();return}clear();
 if(!visible())return;
 try{setupCanvas(arena,base,url);lastError=null}catch(e){fallback(arena,base,e)}
}
function setupCanvas(arena,base,url){
 const out=cv(),g=out.getContext('2d',{alpha:true}),src=cv(),sg=src.getContext('2d'),surf=cv(),wg=surf.getContext('2d'),wm=mask(paths.water,5),fall=cv(),fg=fall.getContext('2d');
 if([g,sg,wg,fg].some(x=>!x))throw Error('2D canvas unavailable');out.id='waterBattleAmbient';out.dataset.mode='canvas';out.className='water-battle-ambient';out.setAttribute('aria-hidden','true');out.dataset.frame='0';out.dataset.ready='1';arena.insertBefore(out,document.getElementById('ancientAmbient')||arena.firstChild);
 sg.drawImage(base,0,0,W,H);

 const leafy=cv(),lg=leafy.getContext('2d'),leafMask=cv(),lmg=leafMask.getContext('2d');
 const leaves=[
 {p:[[49,2],[165,0],[286,0],[364,8],[406,40],[444,92],[467,137],[461,151],[432,159],[400,140],[357,117],[315,104],[266,100],[212,94],[170,112],[110,127],[67,145],[44,133],[39,101],[46,55]],anchor:[135,126],phase:0},
 {p:[[516,269],[530,245],[564,232],[597,249],[631,258],[665,254],[713,251],[754,240],[805,226],[839,232],[866,248],[856,254],[809,258],[750,271],[688,279],[635,290],[591,303],[552,317],[531,318],[518,306]],anchor:[525,315],phase:2.1},
 {p:[[195,270],[232,250],[271,250],[307,267],[336,275],[361,284],[385,309],[386,330],[375,335],[353,321],[325,316],[299,310],[274,329],[246,350],[224,376],[218,347],[216,321],[201,295]],anchor:[254,345],phase:4.4}
 ];lmg.filter='blur(3px)';for(const l of leaves){path(lmg,l.p);lmg.fillStyle='#fff';lmg.fill()}
 function sway(g,t){lg.clearRect(0,0,W,H);lg.globalCompositeOperation='source-over';for(const l of leaves){lg.save();path(lg,l.p);lg.clip();const [x,y]=l.anchor.map(v=>v*S);lg.translate(x,y);lg.rotate(Math.sin(t*.66+l.phase)*.011+Math.sin(t*.91+l.phase*2)*.0025);lg.translate(-x,-y);lg.drawImage(src,0,0);lg.restore()}lg.globalCompositeOperation='destination-in';lg.drawImage(leafMask,0,0);lg.globalCompositeOperation='source-over';g.globalAlpha=.90;g.drawImage(leafy,0,0);g.globalAlpha=1;}
 let frame=0,last=0,raf=0,origin=performance.now(),stopped=false;
 const falls=paths.falls.map((p,i)=>{const xs=p.map(x=>x[0]*S),ys=p.map(x=>x[1]*S);return {p,x:Math.min(...xs),y:Math.min(...ys),w:Math.max(...xs)-Math.min(...xs),h:Math.max(...ys)-Math.min(...ys),seed:i*1.713}});

function inside(x,y,p){let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c}return c}
const tracks=new Map(),ripples=[],droplets=[],crowns=[];let lastProbe=0,rippleCount=0,splashCount=0,dashCount=0,landCount=0,seed=241;
function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
function ripple(x,y,t,level=1){ripples.push({x,y,t,level});rippleCount++}
function splash(x,y,t,kind,dx,dy){
 const level=kind==='impact'?3:kind==='dash'?2:1,n=level===3?15:level===2?11:6,heading=Math.atan2(dy,dx);
 ripple(x,y,t,level);crowns.push({x,y,t,level,heading});splashCount++;if(level===2)dashCount++;
 for(let i=0;i<n;i++){
 const a=level===2?heading+Math.PI+(rand()-.5)*2.4:Math.PI*2*(i/n)+rand()*.35;
 const v=(level===3?32:level===2?30:15.5)*(0.55+rand()*.8),vz=(level===3?79:level===2?63:42)*(0.62+rand()*.65),life=2*vz/165;
 droplets.push({x:x+Math.cos(a)*3,y:y+Math.sin(a)*1.5,t,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.46,vz,life,r:1.05+rand()*(level===3?2.45:1.45)});
 }
 while(droplets.length>145)droplets.shift();while(crowns.length>22)crowns.shift();
}
function contacts(g,t){
 if(t-lastProbe>.07){lastProbe=t;let s;try{s=window.waterBattleRead?.()}catch{}
 if(s?.phase==='run')for(const u of s.units){
  const old=tracks.get(u.key);if(u.domain==='air'||u.airborne||!inside(u.x,u.y,paths.water)||(u.hp<=0&&(!old||old.hp<=0))){tracks.delete(u.key);continue}
  const dx=old?u.x-old.anchorX:0,dy=old?u.y-old.anchorY:0,travel=Math.hypot(dx,dy),hit=old&&u.hp<old.hp-.01,attack=old&&Number(u.cd)>Number(old.cd)+.25,vel=old?Math.hypot(u.x-old.px,u.y-old.py)/Math.max(.07,t-old.ts):0;
  if(old&&(hit||attack||travel>=18)&&t-old.emitted>(hit?.10:.16)){
   const kind=hit||attack?'impact':vel>210||travel>41?'dash':'step';splash(u.x*S,u.y*S,t,kind,dx,dy);
   tracks.set(u.key,{anchorX:u.x,anchorY:u.y,px:u.x,py:u.y,ts:t,hp:u.hp,cd:u.cd,emitted:t});
  }else tracks.set(u.key,{anchorX:old?.anchorX??u.x,anchorY:old?.anchorY??u.y,px:u.x,py:u.y,ts:t,hp:u.hp,cd:u.cd,emitted:old?.emitted??t});
 }else tracks.clear();
 }
 g.save();path(g,paths.water);g.clip();g.lineCap='round';
 for(let i=crowns.length-1;i>=0;i--){const r=crowns[i],age=t-r.t;if(age>.45){crowns.splice(i,1);continue}const f=age/.45,a=Math.sin(Math.min(1,f)*Math.PI)*(.34+r.level*.165),rad=3+f*(8.5+r.level*7.2),height=(1-f)*(3.6+r.level*3.6);
  // Broken fan of translucent raised water sheets; no solid white circle.
  for(let j=0;j<6;j++){const ang=j*Math.PI/3+(r.heading||0)*.12,xx=r.x+Math.cos(ang)*rad,yy=r.y+Math.sin(ang)*rad*.28,end=ang+.31;g.beginPath();g.moveTo(xx,yy);g.quadraticCurveTo(xx+Math.cos(ang+.14)*rad*.33,yy-height, r.x+Math.cos(end)*rad*1.36,r.y+Math.sin(end)*rad*.30-height*.3);g.lineWidth=1+r.level*.6;g.strokeStyle='rgba(138,216,215,'+(a*.65)+')';g.stroke();g.lineWidth=.55+r.level*.30;g.strokeStyle='rgba(239,255,251,'+a+')';g.stroke()}
 }
 for(let i=droplets.length-1;i>=0;i--){const d=droplets[i],age=t-d.t,groundX=d.x+d.vx*Math.min(age,d.life),groundY=d.y+d.vy*Math.min(age,d.life);
  if(age>=d.life){droplets.splice(i,1);if(inside(groundX/S,groundY/S,paths.water)&&rand()<.38){ripple(groundX,groundY,t,.32);landCount++}continue}
  const z=Math.max(0,d.vz*age-82.5*age*age),py=groundY-z,alpha=Math.min(1,age*16)*(.93-age/d.life*.26),rr=d.r*(1-age/d.life*.25);
  g.fillStyle='rgba(78,164,164,'+(alpha*.34)+')';g.beginPath();g.ellipse(groundX,groundY,rr*1.15,rr*.38,0,0,Math.PI*2);g.fill();
  g.save();g.translate(groundX,py);g.rotate(Math.atan2(d.vx,d.vz-165*age)*.55);g.fillStyle='rgba(142,220,224,'+alpha+')';g.strokeStyle='rgba(230,255,251,'+(alpha*.9)+')';g.lineWidth=.65;g.beginPath();g.ellipse(0,0,rr*.66,rr*1.4,0,0,Math.PI*2);g.fill();g.stroke();g.fillStyle='rgba(255,255,240,'+(alpha*.95)+')';g.beginPath();g.ellipse(-rr*.22,-rr*.53,rr*.23,rr*.42,0,0,Math.PI*2);g.fill();g.restore();
 }
 for(let i=ripples.length-1;i>=0;i--){const r=ripples[i],age=t-r.t,life=r.level<1?.75:1.65;if(age>life){ripples.splice(i,1);continue}const f=age/life,rad=(2+r.level*2)+f*(9.6+r.level*14.4),a=(1-f)*Math.min(1,age*14)*(.23+.16*r.level);for(let j=0;j<2;j++){const rr=rad-j*3;if(rr<2)continue;g.strokeStyle='rgba(76,164,161,'+(a*.56)+')';g.lineWidth=1.3+r.level*.23;g.beginPath();g.ellipse(r.x,r.y+1,rr,rr*.32,0,0,Math.PI*2);g.stroke();g.strokeStyle='rgba(229,255,246,'+(a*(j?.48:1))+')';g.lineWidth=j?.65:1+r.level*.23;g.beginPath();g.ellipse(r.x,r.y,rr,rr*.32,0,0,Math.PI*2);g.stroke()}}
 g.restore();while(ripples.length>55)ripples.shift();out.dataset.ripples=String(rippleCount);out.dataset.splashes=String(splashCount);out.dataset.dashSplashes=String(dashCount);out.dataset.landings=String(landCount);out.dataset.droplets=String(droplets.length);
}
function rising(g,t){
 const bubbles=[[346,257,5,0],[286,201,3,2],[576,460,5,1.5],[780,385,4,3.8],[671,152,3,1.3],[582,276,4,4],[163,404,4,5],[839,353,5,2.6],[465,156,3,2.2],[401,478,3,5.9],[703,465,4,3.1],[609,346,3,1.1]];
 for(const [x,y,r,seed] of bubbles){const f=((t*(.11+seed*.005)+seed)%1),a=Math.sin(f*Math.PI)*.55,xx=x+Math.sin(f*4+seed)*5,yy=y-f*(47+seed*7),rr=r*(.86+f*.25),rx=xx*S,ry=yy*S;g.strokeStyle='rgba(223,255,250,'+a+')';g.fillStyle='rgba(127,211,206,'+(a*.16)+')';g.lineWidth=.75;g.beginPath();g.arc(rx,ry,rr,0,Math.PI*2);g.fill();g.stroke();g.fillStyle='rgba(255,255,230,'+(a*.92)+')';g.beginPath();g.ellipse(rx-rr*.35,ry-rr*.35,rr*.24,rr*.13,-.5,0,Math.PI*2);g.fill()}
}
 function render(ms){try{renderFrame(ms)}catch(e){fallback(arena,base,e)}}
 function renderFrame(ms){
  raf=0;if(stopped||!visible()||!policy.enabled()||!out.isConnected){sync();return}raf=requestAnimationFrame(render);if(ms-last<policy.frameInterval(27))return;last=ms;
  const t=(ms-origin)/1000;
  wg.clearRect(0,0,W,H);wg.globalCompositeOperation='source-over';
  // Refract the existing painted water as small horizontal slices. Shoreline remains stationary.
  for(let y=233;y<705;y+=3){const depth=Math.max(.15,Math.min(1,(y-230)/380)),dx=(Math.sin(y*.066-t*2.15)*4.0+Math.sin(y*.026+t*1.44)*3.4)*depth,dy=Math.sin(y*.039-t*1.55)*2.9*depth;wg.drawImage(src,0,y+dy,W,4,dx,y,W,4);}
  wg.globalCompositeOperation='destination-in';wg.drawImage(wm,0,0);wg.globalCompositeOperation='source-over';
  g.clearRect(0,0,W,H);g.globalAlpha=.91;g.drawImage(surf,0,0);g.globalAlpha=1;
  // Thin, feathered caustic glints slide tangentially on the water plane, behind all creatures.
  g.save();path(g,paths.water);g.clip();g.lineCap='round';
  for(let i=0;i<28;i++){const y=285+(i*89%370)+Math.sin(t*.46+i*2)*5,x=(i*137.4+t*(8.5+i%3*2.7))%(W+54)-27,len=12+(i*17%34),a=(.103+.155*(.5+.5*Math.sin(t*.79+i*2.9)));g.strokeStyle='rgba(255,247,205,'+a+')';g.lineWidth=1.22+(i%3)*.43;g.beginPath();g.moveTo(x-len,y);g.quadraticCurveTo(x,y+2.2,x+len,y+.5);g.stroke()}
  g.restore();
  // Only water inside each original waterfall contour is displaced; softly moving downflow strands.
  fg.clearRect(0,0,W,H);
  for(const f of falls){fg.save();path(fg,f.p);fg.clip();
   fg.globalAlpha=.49;const shift=(t*15+f.seed*13)%18;
   for(let y=f.y;y<f.y+f.h;y+=5){const sy=f.y+((y-f.y-shift+f.h)%f.h),h=Math.min(5,f.y+f.h-sy);if(h>.2)fg.drawImage(src,f.x,sy,f.w,h,f.x,y,f.w,h)}
   fg.globalAlpha=1;
   for(let i=0;i<9;i++){const x=f.x+(i+.5)*f.w/9+Math.sin(t*.5+i)*.65,y=f.y+((t*(19+i%3*4)+i*19+f.seed*17)%(f.h+15))-15,len=9+i%4*4;const gr=fg.createLinearGradient(x,y,x,y+len);gr.addColorStop(0,'rgba(230,255,245,0)');gr.addColorStop(.45,'rgba(236,255,247,.32)');gr.addColorStop(1,'rgba(220,246,234,0)');fg.strokeStyle=gr;fg.lineWidth=.55+i%3*.25;fg.beginPath();fg.moveTo(x,y);fg.quadraticCurveTo(x-.8,y+len*.5,x-.25,y+len);fg.stroke()}
   fg.restore();
  }
  g.drawImage(fall,0,0); sway(g,t); rising(g,t); contacts(g,t);out.dataset.frame=String(++frame);
 }
 function sync(){if(stopped||!policy.enabled()||!visible()){if(raf)cancelAnimationFrame(raf);raf=0;out.hidden=true;}else{out.hidden=false;if(!raf)raf=requestAnimationFrame(render)}}
 state={out,src:url,mode:'canvas',sync,stop(){stopped=true;if(raf)cancelAnimationFrame(raf);out.remove();for(const c of [out,src,surf,wm,fall,leafy,leafMask]){c.width=0;c.height=0}}};sync();
}
function suspend(){observer?.disconnect();observer=null;unbindParent();clear()}
function init(){const base=document.getElementById('ancientBase');if(!base)return;bindParent();if(baseNode!==base){baseNode?.removeEventListener('load',setup);baseNode=base;base.addEventListener('load',setup)}if(!observer){observer=new MutationObserver(setup);observer.observe(document.body,{attributes:true,attributeFilter:['data-region']})}setup();syncState()}
window.WaterBattleAmbient={status:()=>({active:!!state&&!state.out.hidden&&policy.enabled()&&visible(),mode:state?.mode||'none',error:lastError,enabled:policy.enabled(),systemReduced:policy.systemReduced(),frames:+(state?.out.dataset.frame||0),width:W,height:H,ripples:+(state?.out.dataset.ripples||0),splashes:+(state?.out.dataset.splashes||0),dashSplashes:+(state?.out.dataset.dashSplashes||0),landings:+(state?.out.dataset.landings||0),droplets:+(state?.out.dataset.droplets||0)}),paths};
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!state)init();syncState()});window.addEventListener('watermotionchange',()=>{if(policy.enabled()&&!state&&visible())init();syncState()});window.addEventListener('pagehide',suspend);window.addEventListener('pageshow',init);
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
