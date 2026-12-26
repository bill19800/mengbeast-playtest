(function(g){
'use strict';
// The task reader is ambient only: no quest, prize, or save mutations.
const INTERVAL=300000,SPEECH_MS=3000,W=1402,H=1122,POS={w:72,h:72},BOARD=[824,365];
// Ground footprints were traced on the actual city image. Stay on the peach path
// between the sign's stone base, the small blue-roof house and the stream-side shrub.
const PATROL=[[782,374],[763,377],[754,391],[754,399],[762,406],[780,406],[789,392],[781,382],[782,374]];
const TO_BOARD=[[782,374],[800,366],BOARD],FROM_BOARD=TO_BOARD.slice().reverse();
const DIRS=['right','front-right','front','front-left','left','back-left','back','back-right'];
const WALK_LAYOUT={"cols":4,"rows":2,"idle":0,"stride":[0,1,0,2],"cells":{"front":[[0,0],[0,0],[0,0]],"front-right":[[1,0],[1,0],[1,0]],"right":[[2,0],[2,0],[2,0]],"back-right":[[3,0],[3,0],[3,0]],"back":[[0,1],[0,1],[0,1]],"back-left":[[1,1],[1,1],[1,1]],"left":[[2,1],[2,1],[2,1]],"front-left":[[3,1],[3,1],[3,1]]}};
function direction(a,b){
 const dx=b[0]-a[0],dy=b[1]-a[1];
 return DIRS[(Math.round(Math.atan2(dy,dx)/(Math.PI/4))+8)%8];
}
function samplePath(points,ms,total,pause=0){
 const lengths=points.slice(1).map((b,i)=>Math.hypot(b[0]-points[i][0],b[1]-points[i][1]));
 const length=lengths.reduce((a,b)=>a+b,0),movingTime=total-pause*lengths.length;
 let t=Math.max(0,ms);
 for(let i=0;i<lengths.length;i++){
  const a=points[i],b=points[i+1],dur=lengths[i]/length*movingTime,dir=direction(a,b);
  if(t<dur){const k=t/dur;return {x:a[0]+(b[0]-a[0])*k,y:a[1]+(b[1]-a[1])*k,direction:dir,walking:true,step:WALK_LAYOUT.stride[Math.floor(t/155)%WALK_LAYOUT.stride.length],motionTime:t}}
  t-=dur;
  if(t<pause)return {x:b[0],y:b[1],direction:dir,walking:false,step:WALK_LAYOUT.idle,motionTime:0};
  t-=pause;
 }
 const b=points.at(-1);return{x:b[0],y:b[1],direction:direction(points.at(-2),b),walking:false,step:WALK_LAYOUT.idle,motionTime:0};
}
function atBoard(dir){return {x:BOARD[0],y:BOARD[1],direction:dir,walking:false,step:WALK_LAYOUT.idle,motionTime:0}}
function schedule(elapsed,speaking,reduced=false){
 const phase=elapsed%INTERVAL,cycle=Math.floor(elapsed/INTERVAL);
 // Reduced motion keeps the same reader and timely speech text, without wandering or face motion.
 if(reduced)return {...atBoard('front-right'),kind:'face',frame:0,phase:speaking?'speak':'rest'};
 if(phase<SPEECH_MS){
  const frame=speaking?(Math.floor(phase/210)%2===0?1:0):(phase%2550>2330?2:0);
  return {...atBoard('front-right'),kind:'face',frame,phase:speaking?'speak':'rest'};
 }
 if(phase<8000)return {...samplePath(FROM_BOARD,phase-SPEECH_MS,5000),kind:'walk',phase:'leave-board'};
 if(phase<293000)return {...samplePath(PATROL,(phase-8000)%19000,19000,750),kind:'walk',phase:'patrol'};
 if(phase<297500)return {...samplePath(TO_BOARD,phase-293000,4500),kind:'walk',phase:'return-board'};
 if(phase<299250)return {...atBoard('back'),kind:'walk',phase:'read-board'};
 const turn=['back-right','right','front-right'][Math.min(2,Math.floor((phase-299250)/250))];
 return {...atBoard(turn),kind:'walk',phase:'turn-to-speak'};
}
function createTaskNpcClock(start=0){
 let last=start,elapsed=0,wasVisible=false,lastReduced=false,lastSpoken=-1,suppressed=-1,count=0;
 function snapshot(visible=wasVisible,reduced=lastReduced){
  const cycle=Math.floor(elapsed/INTERVAL),phase=elapsed%INTERVAL;
  const speaking=visible&&cycle>0&&phase<SPEECH_MS&&cycle!==suppressed;
  return {visible,speaking,elapsed,count,cycle,remaining:INTERVAL-phase,...schedule(elapsed,speaking,reduced)};
 }
 function tick(now,visible,reduced=false){
  now=Number.isFinite(now)?now:last;const dt=Math.max(0,now-last);last=now;lastReduced=reduced;
  if(!visible){const s=snapshot(wasVisible,reduced);if(s.speaking)suppressed=s.cycle;wasVisible=false;return snapshot(false,reduced)}
  if(wasVisible)elapsed+=dt;wasVisible=true;
  let s=snapshot(true,reduced);
  if(s.speaking&&s.cycle!==lastSpoken){lastSpoken=s.cycle;count++;s.count=count}
  return s;
 }
 return {tick,snapshot};
}
if(typeof module!=='undefined'&&module.exports){module.exports={createTaskNpcClock,INTERVAL,SPEECH_MS,POS,BOARD,PATROL,TO_BOARD,FROM_BOARD,DIRS,WALK_LAYOUT,direction,schedule,samplePath};return}
const world=document.getElementById('world'),view=document.getElementById('view'),shade=document.getElementById('nightShade');
if(!world||!view||!shade||document.getElementById('cityTaskNpc'))return;
const reduced=matchMedia('(prefers-reduced-motion: reduce)'),clock=createTaskNpcClock(performance.now());
const actor=document.createElement('div');actor.id='cityTaskNpc';actor.hidden=true;actor.setAttribute('aria-hidden','true');
const shadow=document.createElement('i');shadow.className='taskNpcShadow';const sprite=document.createElement('i');sprite.className='taskNpcSprite';actor.append(shadow,sprite);
actor.style.width=(POS.w/W*100)+'%';actor.style.height=(POS.h/H*100)+'%';world.insertBefore(actor,shade);
const chat=document.createElement('div');chat.id='cityTaskNpcSpeech';chat.hidden=true;chat.setAttribute('aria-hidden','true');world.append(chat);
const spriteAssets=['assets/city-task-npc.webp','assets/city-task-npc-stand.webp','assets/city-task-npc-walk-a.webp','assets/city-task-npc-walk-b.webp'].map(path=>{const i=new Image();i.src=path+'?v=96-task-reader-patrol';return i});
const phrases={zh:'任务呢？都被谁抢走了！',en:'Where are the quests? Who grabbed them all?!',ja:'クエストは？ 誰が全部取っちゃったの！',ko:'퀘스트는? 누가 다 가져간 거야!'};
function locale(){let l=document.getElementById('lang')?.value;try{l=l||localStorage.getItem('city-lang')}catch{}return phrases[l]||phrases.zh}
function active(){
 if(document.hidden||document.querySelector('dialog[open]'))return false;
 const drawer=document.getElementById('drawer');
 if(drawer&&!drawer.hidden)return false;
 const cityOpen=g.BattleNav?.isCityOpen?.();
 return cityOpen||(!g.Journey?.isFighting?.()&&document.body.dataset.journey!=='open'&&!g.BattleNav?.hasBattle?.());
}
let lastSnapshot=null,lastVisual='',lastPosition='',raf=0,lastPaint=0;
function position(s){
 const key=s.x.toFixed(3)+','+s.y.toFixed(3);if(key===lastPosition)return;lastPosition=key;
 // Same world coordinates, but translate the fixed-size sprite instead of forcing
 // layout with left/top at each patrol pose. The hidden speech has no layout work.
 actor.style.left='0%';actor.style.top='0%';
 actor.style.transform='translate('+(s.x/POS.w*100-50)+'%,'+(s.y/POS.h*100-88)+'%)';
}
function placeSpeech(s){
 const r=actor.getBoundingClientRect(),v=view.getBoundingClientRect(),w=chat.getBoundingClientRect().width;
 const center=r.left+r.width/2,gap=r.width*.20,side=center-gap-w>=v.left+2?'left':center+gap+w<=v.right-2?'right':(center-v.left>v.right-center?'left':'right');
 chat.dataset.placement=side;
 chat.style.left=((s.x+(side==='left'?-1:1)*POS.w*.20)/W*100)+'%';
 chat.style.top=((s.y-POS.h*.64)/H*100)+'%';
}

const cellPercent=(p,range)=>range<=1?'0%':(p/(range-1)*100)+'%';
function renderSprite(s){
 const k=s.kind==='face'?'face-'+s.frame:'walk-'+s.direction+'-'+s.step;if(k===lastVisual)return;lastVisual=k;
 actor.dataset.kind=s.kind;actor.dataset.direction=s.direction;actor.dataset.frame=String(s.kind==='face'?s.frame:s.step);
 if(s.kind==='face'){
  sprite.style.backgroundSize='300% 100%';sprite.style.backgroundPosition=cellPercent(s.frame,3)+' 0%';
 }else{
  const p=WALK_LAYOUT.cells[s.direction][s.step];
  sprite.style.backgroundSize=(WALK_LAYOUT.cols*100)+'% '+(WALK_LAYOUT.rows*100)+'%';
  sprite.style.backgroundPosition=cellPercent(p[0],WALK_LAYOUT.cols)+' '+cellPercent(p[1],WALK_LAYOUT.rows);
 }
}
function sync(){
 const s=clock.tick(performance.now(),!!active(),reduced.matches);lastSnapshot=s;
 if(actor.hidden===s.visible)actor.hidden=!s.visible;
 if(chat.hidden===s.speaking)chat.hidden=!s.speaking;
 if(actor.dataset.phase!==s.phase)actor.dataset.phase=s.phase;
 if(actor.dataset.walking!==String(s.walking))actor.dataset.walking=String(s.walking);
 if(s.visible){position(s);renderSprite(s)}
 if(s.speaking){const text=locale();if(chat.textContent!==text)chat.textContent=text;placeSpeech(s)}
 if(s.visible&&!reduced.matches){if(!raf)raf=requestAnimationFrame(paint)}else if(raf){cancelAnimationFrame(raf);raf=0}
}
function paint(now){raf=0;if(now-lastPaint>31){lastPaint=now;sync()}else raf=requestAnimationFrame(paint)}
new MutationObserver(sync).observe(document.body,{attributes:true,attributeFilter:['data-journey','data-battle-browse']});
const drawer=document.getElementById('drawer');if(drawer)new MutationObserver(sync).observe(drawer,{attributes:true,attributeFilter:['hidden']});
document.addEventListener('visibilitychange',sync);document.addEventListener('close',sync,true);g.addEventListener('battlecityvisibility',sync);
document.getElementById('lang')?.addEventListener('change',sync);reduced.addEventListener?.('change',sync);
setInterval(sync,140);sync();
g.CityTaskNpc={snapshot:()=>lastSnapshot&&{...lastSnapshot},position:{...POS}};
})(typeof window==='undefined'?globalThis:window);
