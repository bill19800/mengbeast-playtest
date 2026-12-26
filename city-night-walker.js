(function(g){'use strict';
const W=1402,H=1122,FACES=['front','right','back','left'],SPEED=11,TURN=.75;
const routes=Object.freeze([
 Object.freeze([[670,700],[589,700],[549,730],[555,765],[615,765],[675,752],[710,722],[670,700],[670,620],[635,579],[660,550],[710,565],[725,610],[705,647],[670,620],[710,555],[710,495],[735,455],[770,415],[735,455],[710,495],[710,555],[670,620]]),
 Object.freeze([[1040,426],[1120,426],[1195,426],[1205,445],[1160,455],[1100,450],[1050,437]])
]);
function direction(a,b){const dx=b[0]-a[0],dy=b[1]-a[1];return Math.abs(dx)>=Math.abs(dy)?dx>=0?'right':'left':dy>=0?'front':'back'}
function turnPlan(from,to){if(from===to)return [];const a=FACES.indexOf(from),b=FACES.indexOf(to),d=(b-a+4)%4;return d===2?[FACES[(a+1)%4],to]:[to]}
function createPatrol(route=routes[0],speed=SPEED){let x=route[0][0],y=route[0][1],index=1,face=direction(route[0],route[1]),mode='idle',remaining=1.6,to=null,queue=[],travel=0,turns=0,rests=1;
 function prepare(){const target=route[index],next=direction([x,y],target);queue=turnPlan(face,next);if(queue.length){mode='turn';to=queue.shift();remaining=TURN;turns++}else{mode='walk';to=null;remaining=0}}
 function step(dt){dt=Math.max(0,Math.min(.12,Number(dt)||0));if(mode==='idle'){remaining=Math.max(0,remaining-dt);if(!remaining)prepare();return}
  if(mode==='turn'){remaining=Math.max(0,remaining-dt);if(remaining)return;face=to;to=null;if(queue.length){to=queue.shift();remaining=TURN;turns++}else{mode='walk';remaining=0}return}
  const target=route[index],dx=target[0]-x,dy=target[1]-y,d=Math.hypot(dx,dy),move=Math.min(d,speed*dt);if(d>0){x+=dx*move/d;y+=dy*move/d;travel+=move}
  if(d-move<=.001){x=target[0];y=target[1];index=(index+1)%route.length;const isRest=index%5===0||index===0;if(isRest){mode='idle';remaining=1.65;rests++}else prepare()}
 }
 function upcoming(){const dest=route[index],after=route[(index+1)%route.length],next=direction(dest,after);return turnPlan(face,next)}
 return {step,snapshot:()=>({x,y,index,face,mode,to,remaining,travel,turns,rests}),upcoming,restartTurn(){if(mode==='turn')remaining=TURN}}
}
const api={W,H,SPEED,TURN,FACES,routes,direction,turnPlan,createPatrol};if(typeof module!=='undefined'&&module.exports){module.exports=api;return}
const world=document.getElementById('world'),view=document.getElementById('view'),shade=document.getElementById('nightShade');if(!world||!view||!shade)return;
const reduced=matchMedia('(prefers-reduced-motion: reduce)'),base='assets/city-night-walker/107/',idleBase='assets/special-tribes/107/';
const actor=document.createElement('div');actor.id='cityNightWalker';actor.setAttribute('aria-hidden','true');actor.hidden=true;const shadow=document.createElement('i');shadow.className='cityNightWalkerShadow';const img=document.createElement('img');img.alt='';img.draggable=false;actor.append(shadow,img);world.insertBefore(actor,shade);
let patrol=null,routeIndex=0,nights=0,wasNight=false,raf=0,last=0,active=false,currentKey='',clipReady=false,clipToken=0,blobURL=null;
const cache=new Map();
const staticPath=f=>idleBase+f+'.png?v=79-netherflame';
function clipPath(s){return s.mode==='idle'?idleBase+s.face+'-idle.webp?v=79-netherflame':s.mode==='turn'?base+'turns/'+s.face+'-to-'+s.to+'.webp?v=80-night-walk':base+s.face+'-walk-slow.webp?v=81-night-slow'}
function getBlob(path){if(!cache.has(path)){const p=fetch(path,{cache:'default'}).then(r=>{if(!r.ok)throw Error('walker asset '+r.status);return r.blob()}).catch(()=>null);cache.set(path,p)}return cache.get(path)}
function revoke(){if(blobURL){URL.revokeObjectURL(blobURL);blobURL=null}}
function clearClip(){clipToken++;currentKey='';clipReady=false;img.onload=null;img.onerror=null;img.removeAttribute('src');revoke()}
function staticFace(f){clearClip();img.src=staticPath(f);actor.dataset.clip='static-'+f;actor.dataset.ready='false'}
function setClip(s){const path=clipPath(s);if(path===currentKey)return;const token=++clipToken;currentKey=path;clipReady=false;actor.dataset.clip=path.split('/').pop().split('?')[0];actor.dataset.ready='false';img.onload=null;img.onerror=null;img.src=staticPath(s.face);revoke();
 getBlob(path).then(b=>{if(token!==clipToken||!active||!b)return;const u=URL.createObjectURL(b);blobURL=u;img.onload=()=>{if(token!==clipToken)return;clipReady=true;last=0;actor.dataset.ready='true'};img.onerror=()=>{if(token!==clipToken)return;clipReady=false;actor.dataset.ready='false';img.onerror=null;img.onload=null;img.src=staticPath(s.face)};img.src=u});
 if(s.mode==='walk'){const plan=patrol.upcoming();if(plan.length){let from=s.face;for(const to of plan){getBlob(base+'turns/'+from+'-to-'+to+'.webp?v=80-night-walk');from=to}getBlob(base+plan[plan.length-1]+'-walk-slow.webp?v=81-night-slow')}}
}
function paint(s){actor.style.left=(s.x/W*100)+'%';actor.style.top=(s.y/H*100)+'%';actor.dataset.x=s.x.toFixed(2);actor.dataset.y=s.y.toFixed(2);actor.dataset.mode=s.mode;actor.dataset.face=s.face;actor.dataset.to=s.to||'';actor.dataset.travel=s.travel.toFixed(2);actor.dataset.turns=String(s.turns);actor.dataset.rests=String(s.rests);actor.dataset.remaining=s.remaining.toFixed(3)}
function blocked(){return document.hidden||view.hidden||document.getElementById('app').inert||(window.Journey?.isOpen()&&!window.BattleNav?.isCityOpen())||!document.getElementById('drawer').hidden||!!document.querySelector('dialog[open]')}
function cancelFrame(){if(raf){cancelAnimationFrame(raf);raf=0}last=0}
function pause(hide=true){const was=active;active=false;cancelFrame();if(was){patrol?.restartTurn();clearClip()}if(hide){actor.hidden=true;if(img.hasAttribute('src'))clearClip()}else if(patrol){actor.hidden=false;paint(patrol.snapshot());if(!img.hasAttribute('src')||was)staticFace(patrol.snapshot().face)}}
function tick(now){raf=0;if(!world.classList.contains('night')||blocked()||reduced.matches){sync();return}if(!patrol)return;active=true;let s=patrol.snapshot();paint(s);setClip(s);const dt=last?Math.min(.1,(now-last)/1000):0;last=now;if(clipReady){patrol.step(dt);s=patrol.snapshot();paint(s);setClip(s)}raf=requestAnimationFrame(tick)}
function sync(){const night=world.classList.contains('night');if(night&&!wasNight){routeIndex=nights++%routes.length;patrol=createPatrol(routes[routeIndex]);actor.dataset.route=String(routeIndex);currentKey='';paint(patrol.snapshot())}wasNight=night;
 if(!night){pause(true);patrol=null;actor.dataset.mode='off';return}
 if(blocked()){pause(true);return}if(reduced.matches){pause(false);return}
 if(!patrol)return;actor.hidden=false;if(!active){active=true;last=0;setClip(patrol.snapshot())}if(!raf)raf=requestAnimationFrame(tick)
}
const mo=new MutationObserver(sync);mo.observe(world,{attributes:true,attributeFilter:['class']});
for(const id of ['drawer','journeyPage','view','app']){const n=document.getElementById(id);if(n)mo.observe(n,{attributes:true,attributeFilter:['hidden','inert','style']})}
window.addEventListener('battlecityvisibility',sync);document.addEventListener('visibilitychange',sync);document.addEventListener('close',()=>setTimeout(sync,0),true);reduced.addEventListener?.('change',sync);
g.CityNightWalker={...api,snapshot:()=>patrol?{...patrol.snapshot(),routeIndex,active,clip:actor.dataset.clip,ready:clipReady}:null};sync();
})(typeof window==='undefined'?globalThis:window);
