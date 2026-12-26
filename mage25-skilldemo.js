(function(){
'use strict';
const can=document.querySelector('#arena'),ctx=can.getContext('2d'),W=900,H=600;
const status=document.querySelector('#status'),caption=document.querySelector('#caption'),detail=document.querySelector('#detail');
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t,ease=x=>{x=clamp(x);return x*x*(3-2*x)},TAU=Math.PI*2;
const M={x:230,y:510,size:250};
const PET_ACCOUNT=(()=>{try{return CityState.loadPersisted(localStorage,'mengbeast-city-v2-state')}catch{return CityState.fresh()}})();
const PET_KEY=new URLSearchParams(location.search).get('pet')??CityState.primaryIndividual(25);
const PET_VALID=CityState.validIndividual(PET_ACCOUNT,25,PET_KEY);
const PET_SAVE=PET_VALID?CityState.individualView(PET_ACCOUNT,25,PET_KEY):CityState.fresh();
const PET_FORM=PET_VALID&&!!CityState.activeForm(PET_SAVE,25),PET_BREAKTHROUGH=!!CityState.activeBreakthrough(PET_SAVE,25),PET_PROGRESS=CityState.creatureProgress(PET_SAVE,25);
const PET_BUILD=CityState.creatureBuild(PET_SAVE,25),PET_STAT=window.Battle?.configureUnit?.(Battle.roster.find(v=>v.id===25),0,PET_BUILD),PET_POWER=PET_VALID?window.CombatPower?.evaluate(PET_ACCOUNT,25,PET_KEY)?.score:null,PET_ATK=PET_STAT?.matk??23,DUMMY_HP=Math.max(110,Math.ceil(PET_ATK*3));
const RAW_BIND=window.StatsLab?.skillModifiers?.(25,PET_STAT)?.bindControl??1,BIND_MULT=Number.isFinite(RAW_BIND)&&RAW_BIND>=1?RAW_BIND:1,VINE_BIND=2.25*BIND_MULT;
const TREE_RADIUS=PET_BREAKTHROUGH?270:240,TREE_ROOT_BASE=PET_BREAKTHROUGH?3.4:3.0,TREE_ROOT_TIME=TREE_ROOT_BASE*BIND_MULT;

const ORIGIN={x:M.x,y:M.y};let walkFace='down'; 
const def={walk:{title:'四方向自然走路',detail:'小脚交替迈步，尾巴、叶片、法杖轻轻随步伐摇摆，三颗种子跟着身体。',duration:6.4},idle:{title:'待机 · 三颗金种环绕',detail:'种子围绕身体前后交错；眼睛追随可见种子，结束回到原画。',duration:6.2},
basic:{title:'① 尾巴弹种',detail:'卷叶尾巴蓄力并甩出一颗金种，命中目标后重新凝聚。',duration:1.85},
vine:{title:'② 藤蔓缠绕',detail:'木法杖指向敌人，藤蔓从脚下长出并锁住移动2.25秒，之后消失。',duration:3.25},
burst:{title:'③ 种子爆裂',detail:'法杖幻化金色种子，飞向敌群后爆裂，范围内敌人扣血。',duration:2.6},
tree:{title:'④ 古木降临',detail:'三颗金种在天空聚合成悬浮古树虚影，根须从空中垂落，只束缚范围内的敌人。',duration:5.65}};

const words={
zh:{name:'卷叶法师',wood:'🍃 森林系 · 木属性',role:'法师',strong:'🔮 克制：奇幻系',weak:'🔥 被克制：火岩系',tip:'点击技能查看动态 · 声音自动跟随',ready:'就绪',cast:'施法中',idle:'选择技能',idleDesc:'点击下方图标查看每个技能的动作、效果和声音。',skills:{basic:['种子弹击','卷叶尾巴蓄力弹飞一颗金种，命中敌人。','伤害 100%攻击','射程 70%','单体'],vine:['藤蔓缠绕','法杖召唤藤蔓从敌人脚下长出，束缚2.25秒。','伤害 72%攻击','冷却 7秒','束缚 2.25秒'],burst:['种子爆裂','法杖幻化金种飞向敌群，爆裂造成范围伤害。','主目标 140%攻击','冷却 8.5秒','范围伤害'],tree:['古木降临','三颗金种汇聚为古树虚影，根须只束缚范围内敌人。普通半径240，幻化结晶共鸣半径270（+12.5%），幻化基础束缚3.4秒（普通3秒）。下方为普通形态演示。','伤害 120%攻击','冷却 16秒','普通半径 240','幻化半径 270 (+12.5%)','普通基础束缚 3秒','幻化基础束缚 3.4秒']}},
en:{name:'Curlleaf Mage',wood:'🍃 Forest · Wood',role:'Mage',strong:'🔮 Strong vs Fantasy',weak:'🔥 Weak vs Fire & Rock',tip:'Tap a skill to preview animation and sound',ready:'Ready',cast:'Casting',idle:'Select a skill',idleDesc:'Choose an icon to see the action, effect and sound.',skills:{basic:['Seed Flick','The curled tail flicks a golden seed at an enemy.','100% ATK','70% range','Single target'],vine:['Vine Bind','The staff grows vines beneath a foe, binding it for 2.25 s.','72% ATK','7 s cooldown','2.25 s bind'],burst:['Seed Burst','The staff creates a seed that bursts in a group of foes.','140% primary ATK','8.5 s cooldown','Area damage'],tree:['Ancient Tree','Three seeds merge into a tree; roots bind enemies only. Normal radius 240, Crystal Resonance radius 270 (+12.5%); base bind 3.4s transformed (3s normal). Standard-form preview below.','120% ATK','16 s cooldown','Normal radius 240','Form radius 270 (+12.5%)','Normal base bind 3s','Form base bind 3.4s']}},
ja:{name:'巻葉の魔法使い',wood:'🍃 森族 · 木属性',role:'魔法使い',strong:'🔮 幻族に強い',weak:'🔥 火岩族に弱い',tip:'技をタップして動きと音を確認',ready:'準備',cast:'発動中',idle:'技を選ぶ',idleDesc:'下の技アイコンをタップ。',skills:{basic:['種飛ばし','尾で金色の種を飛ばし敵に当てる。','攻撃100%','射程70%','単体'],vine:['蔓の拘束','杖で敵の足元に蔓を生やす。','攻撃72%','待機7秒','拘束2.25秒'],burst:['種の爆発','種が敵の集団で爆発する。','主攻撃140%','待機8.5秒','範囲攻撃'],tree:['古樹降臨','三つの種が古樹となり、範囲内の敵のみを拘束。通常半径240、結晶共鳴時270（+12.5%）、幻化時基礎拘束3.4秒（通常3秒）。下は通常形態プレビュー。','攻撃120%','待機16秒','通常半径240','幻化半径270 (+12.5%)','通常基礎拘束3秒','幻化基礎拘束3.4秒']}},
ko:{name:'말린잎 마법사',wood:'🍃 숲 종족 · 나무 속성',role:'마법사',strong:'🔮 환상에 강함',weak:'🔥 불과 돌에 약함',tip:'스킬을 눌러 동작과 소리를 확인',ready:'준비',cast:'시전 중',idle:'스킬 선택',idleDesc:'아래의 기술 아이콘을 선택하세요.',skills:{basic:['씨앗 튕기기','꼬리로 황금 씨앗을 적에게 날린다.','공격100%','사거리70%','단일'],vine:['덩굴 속박','지팡이로 적의 발밑에 덩굴을 자라게 한다.','공격72%','재사용7초','속박2.25초'],burst:['씨앗 폭발','씨앗이 적 무리에서 폭발한다.','주 공격140%','재사용8.5초','범위 피해'],tree:['고목 강림','세 씨앗이 고목이 되어 범위 내 적만 속박한다. 일반 반경240, 결정 공명 반경270 (+12.5%), 변신 기본 속박3.4초 (일반 3초). 아래는 기본 형태 미리보기.','공격120%','재사용16초','일반 반경240','변신 반경270 (+12.5%)','일반 기본 속박3초','변신 기본 속박3.4초']}}};
let language='en';try{language=localStorage.getItem('city-lang')||'en'}catch(e){};const L=words[language]||words.en;const treeStrings={zh:['古木使用此个体当前实战技能。','半径 ','基础束缚 ','秒','圣级幻化','已永久突破','等级上限 ' ,'无上限','培养阶段 '],en:['The tree uses the current battle skill for this individual.','Radius ','Base bind ','s','Sacred Transcendence','Permanent breakthrough','Level cap ','No cap','Training stage '],ja:['古木はこの個体の現在の実戦スキルを使用。','半径 ','基礎拘束 ','秒','聖級幻化','永続突破済み','レベル上限 ','上限なし','育成段階 '],ko:['고목은 이 개체의 현재 실전 기술을 사용합니다.','반경 ','기본 속박 ','초','성급 환화','영구 돌파 완료','레벨 상한 ','상한 없음','육성 단계 ']};const tw=treeStrings[language]||treeStrings.en,tree=L.skills.tree;L.skills.tree=[tree[0],tw[0],tree[2],tree[3],tw[1]+TREE_RADIUS,tw[2]+TREE_ROOT_TIME+tw[3]];const info=document.createElement('span');info.id='mage25GrowthTier';info.className='pill';info.dataset.effectiveTier=PET_PROGRESS.effectiveTier;info.dataset.petKey=PET_VALID?PET_KEY:'';info.textContent=(PET_VALID?'#25 · '+({zh:'个体',en:'Pet',ja:'個体',ko:'개체'}[language]||'Pet')+' '+(CityState.individualKeys(PET_ACCOUNT,25).indexOf(PET_KEY)+1)+' · ':({zh:'未选中个体（基础演示）',en:'No individual selected (base preview)',ja:'個体未選択（基本プレビュー）',ko:'개체 미선택 (기본 미리보기)'}[language]||'Base preview')+' · ')+(PET_PROGRESS.transcended?tw[4]+' · '+tw[5]+' · ':PET_BREAKTHROUGH?tw[5]+' · ':'')+'Lv '+PET_PROGRESS.level+' · '+(Number.isFinite(PET_PROGRESS.cap)?tw[6]+PET_PROGRESS.cap:tw[7])+' · '+tw[8]+PET_PROGRESS.stage;document.querySelector('.pills').append(info);
const currentWords=({zh:['当前幻化：结晶共鸣','当前形态：原形','古木永久突破：生命+5%、法攻+8%、精神回复+8%。','当前使用基础技能数值。','法攻 ','战力 ','实际培养束缚 ','秒（受敌方抗控影响）'],en:['Current form: Crystal Resonance','Current form: original','Permanent breakthrough: HP +5%, magic ATK +8%, MP regen +8%.','Current base skill values.','Magic ATK ','Power ','Trained bind ','s (affected by enemy control resistance)'],ja:['現在の幻化：結晶共鳴','現在の形態：原形','永続突破：HP+5%、魔攻+8%、精神回復+8%。','現在の基本スキル値。','魔攻 ','戦力 ','育成拘束 ','秒（敵の耐性で変化）'],ko:['현재 환화: 결정 공명','현재 외형: 원형','영구 돌파: HP+5%, 마법 공격+8%, 정신 회복+8%.','현재 기본 기술 수치.','마법 공격 ','전투력 ','육성 속박 ','초(적 저항에 따라 변동)']})[language]||[];
const currentPill=document.createElement('span');currentPill.id='mage25CurrentForm';currentPill.className='pill mage';currentPill.dataset.form=PET_FORM?'crystal-resonance':'original';currentPill.textContent=currentWords[PET_FORM?0:1];document.querySelector('.pills').append(currentPill);
L.skills.tree[1]=currentWords[PET_BREAKTHROUGH?2:3];L.skills.tree[5]=tw[2]+TREE_ROOT_BASE+tw[3];L.skills.tree.push(currentWords[6]+Number(TREE_ROOT_TIME.toFixed(2))+currentWords[7]);L.skills.vine.push(currentWords[6]+Number(VINE_BIND.toFixed(2))+currentWords[7]);document.documentElement.lang=language;for(let id of ['name','wood','role','strong','weak','tip'])document.getElementById(id).textContent=L[id];document.querySelectorAll('button[data-skill]').forEach(b=>{let k=b.dataset.skill;b.querySelector('span').textContent=L.skills[k][0];b.setAttribute('aria-label',L.skills[k][0])});
function showInfo(k){let q=L.skills[k];if(q)document.getElementById('skillArt').src='assets/mage25/icons/'+k+'.webp';document.getElementById('stats').innerHTML=q?q.slice(2).concat(PET_VALID?[currentWords[4]+Number(PET_ATK.toFixed(1)),...(PET_POWER!=null?[currentWords[5]+PET_POWER]:[])]:[]).concat(k!=='basic'?[({zh:'射程 70%',en:'70% range',ja:'射程70%',ko:'사거리70%'}[language]||'70% range')]:[]).map(v=>'<span>'+v+'</span>').join(''):'';if(q){caption.textContent=q[0];detail.textContent=q[1]}else{caption.textContent=L.idle;detail.textContent=L.idleDesc}}
let images={},tiles=[],walkTiles={},ready=false,action=null,auto=false,autoSeq=['basic','vine','burst','tree'],autoAt=0,nextAuto=0,now=0,last=0;
let mobs=[],pops=[],vines=[],explosions=[],lastDamage='';
const initial=[{id:'target',x:645,y:513}];let selected='tree',tableau=true;
// The sound cues are edited CC0 recordings, not generated music.
const CUES={idle:[[0,'seed-orbit',.27,0]],walk:[[0,'seed-orbit',.20,0]],
 basic:[[.38,'tail-flick',.62,-.25],[.94,'seed-hit',.43,.25]],
 vine:[[.16,'staff-cast',.42,-.15],[.69,'vine-wrap',.52,.22]],
 burst:[[.23,'staff-cast',.43,-.15],[1.30,'seed-burst',.57,.22]],
 tree:[[.45,'tree-summon',.55,0],[1.55,'root-extend',.43,.12],[1.99,'root-tighten',.40,.20]]};
const SFX=(()=>{let ac=null,buf={},pending=null,epoch=0,sources=new Set();
 function init(){if(typeof SFX_DATA==='undefined')return;if(!ac){let AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;ac=new AC()}
 if(ac.state==='suspended')ac.resume().catch(()=>{});if(!pending)pending=Promise.all(Object.entries(SFX_DATA).map(async([k,d])=>{try{const raw=Uint8Array.from(atob(d.split(',')[1]),c=>c.charCodeAt(0));buf[k]=await ac.decodeAudioData(raw.buffer)}catch(e){console.warn('SFX decode',k,e)}}));return pending}
 function play(key,gain=.5,pan=0){let id=epoch;if(!ac||document.hidden||localStorage.getItem('city-sfx-enabled')==='0')return;const run=()=>{if(epoch!==id||!buf[key]||!ac||document.hidden||localStorage.getItem('city-sfx-enabled')==='0')return;let src=ac.createBufferSource();src.buffer=buf[key];let g=ac.createGain();g.gain.value=gain;src.connect(g);if(ac.createStereoPanner){let p=ac.createStereoPanner();p.pan.value=pan;g.connect(p);p.connect(ac.destination)}else g.connect(ac.destination);sources.add(src);src.onended=()=>sources.delete(src);src.start()};if(buf[key])run();else pending?.then(run)}
 function stop(){epoch++;sources.forEach(s=>{try{s.stop()}catch(e){}});sources.clear()}
 return {init,play,stop,stats:()=>({state:ac?.state??'not started',loaded:Object.keys(buf).length,playing:sources.size})}
})();
function reset(){SFX.stop();M.x=ORIGIN.x;M.y=ORIGIN.y;walkFace='down';mobs=initial.map((v,i)=>({...v,hp:DUMMY_HP,max:DUMMY_HP,phase:i*.9,rootUntil:0,hit:0}));pops=[];vines=[];explosions=[];action=null;auto=false;autoAt=0;status.textContent=L.ready;selected="tree";tableau=true;showInfo(selected);setButtons()}
function setButtons(){document.querySelectorAll('button[data-skill]').forEach(b=>{let k=b.dataset.skill;b.dataset.on=(k==='auto'?auto:selected===k)?'true':'false'});}
const living=()=>mobs.filter(v=>v.hp>0);
function nearest(x,y){return living().sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0]}
function hit(v,d){if(!v||v.hp<=0)return;d=Math.max(1,Math.round(d));v.hp=Math.max(0,v.hp-d);v.hit=now+.35;pops.push({x:v.x,y:v.y-75,txt:'−'+d,at:now});}
function bind(v,dur,tree=false){if(!v||v.hp<=0)return;v.rootUntil=Math.max(v.rootUntil,now+dur);vines.push({v,start:now,end:now+dur,tree});pops.push({x:v.x,y:v.y-93,txt:'束缚',at:now,color:'#e2f8b7'})}
function start(k,fromAuto=false){if(!ready||!def[k])return;selected=k;tableau=false;if(!fromAuto){auto=false;SFX.stop();mobs=initial.map((v,i)=>({...v,hp:DUMMY_HP,max:DUMMY_HP,phase:i*.9,rootUntil:0,hit:0}));if(k==='burst')mobs.push({id:'p38',x:755,y:535,hp:DUMMY_HP,max:DUMMY_HP,phase:2,rootUntil:0,hit:0},{id:'p42',x:535,y:530,hp:DUMMY_HP,max:DUMMY_HP,phase:3,rootUntil:0,hit:0});pops=[];vines=[];explosions=[]}
 if(k!=='walk'){M.x=ORIGIN.x;M.y=ORIGIN.y}
 if(!living().length&&k!=='idle')mobs=initial.map((v,i)=>({...v,hp:DUMMY_HP,max:DUMMY_HP,phase:i*.9,rootUntil:0,hit:0}));
 // one selected sample per action; central enemy gives nearby targets for AOE.
 const t=k==='burst'||k==='tree'?nearest(645,513):nearest(M.x,M.y);
 action={kind:k,at:now,target:t,tx:t?.x??650,ty:t?.y??513,fired:false,treeBound:false,sounded:new Set()};
 showInfo(k);status.textContent=L.cast;setButtons();
}
function tick(ts){let dt=last?Math.min(.05,(ts-last)/1000):0;last=ts;now+=dt;
 if(ready){update(dt);draw();let st=SFX.stats();status.dataset.audioState=st.state;status.dataset.audioLoaded=String(st.loaded);status.dataset.audioPlaying=String(st.playing)}requestAnimationFrame(tick)}
function update(dt){
 if(auto){mobs.forEach(v=>{if(v.hp>0&&v.rootUntil<=now){const px=initial.find(x=>x.id===v.id).x,py=initial.find(x=>x.id===v.id).y;v.x=mix(v.x,px+14*Math.sin(now*.74+v.phase),dt*1.1);v.y=mix(v.y,py+12*Math.cos(now*.62+v.phase),dt*1.1)}})}
 if(action){let a=action,t=now-a.at;
  const c=CUES[a.kind]||[];for(let i=0;i<c.length;i++){const [at,key,gain,pan]=c[i];if(t>=at&&!a.sounded.has(i)){a.sounded.add(i);SFX.play(key,gain,pan)}}
  if(a.kind==='walk'){const route=[{x:ORIGIN.x,y:ORIGIN.y},{x:ORIGIN.x+95,y:ORIGIN.y},{x:ORIGIN.x+95,y:ORIGIN.y-125},{x:ORIGIN.x-32,y:ORIGIN.y-125},{x:ORIGIN.x-32,y:ORIGIN.y},{x:ORIGIN.x,y:ORIGIN.y}],segments=['right','up','left','down','right'];let k=Math.min(4,Math.floor(t/1.28)),q=clamp((t-k*1.28)/1.28);walkFace=segments[k];M.x=mix(route[k].x,route[k+1].x,q);M.y=mix(route[k].y,route[k+1].y,q)}
  if(!a.fired){
   let impact={basic:.95,vine:.7,burst:1.30,tree:2.00}[a.kind];
   if(impact!=null&&t>=impact){
    a.fired=true;
    if(a.kind==='basic')hit(a.target,PET_VALID?PET_ATK:23);
    if(a.kind==='vine'){hit(a.target,PET_VALID?PET_ATK*.72:17);bind(a.target,VINE_BIND)}
    if(a.kind==='burst'){let victims=living().filter(v=>Math.hypot(v.x-a.tx,v.y-a.ty)<=180);victims.forEach(v=>hit(v,PET_VALID?PET_ATK*(v===a.target?1.4:.74):(v===a.target?32:17)));explosions.push({x:a.tx,y:a.ty-45,at:now})}
    if(a.kind==='tree'){let victims=living().filter(v=>Math.hypot(v.x-a.tx,v.y-a.ty)<=TREE_RADIUS);victims.forEach(v=>{hit(v,PET_VALID?PET_ATK*1.2:28);bind(v,TREE_ROOT_TIME,true)});a.victims=victims}
   }
  }
  if(t>=def[a.kind].duration){if(a.kind==='walk'){M.x=ORIGIN.x;M.y=ORIGIN.y}action=null;status.textContent=L.ready;setButtons();nextAuto=now+.45}
 }else if(auto&&now>=nextAuto){if(!living().length){mobs=initial.map((v,i)=>({...v,hp:DUMMY_HP,max:DUMMY_HP,phase:i*.9,rootUntil:0,hit:0}));}start(autoSeq[autoAt++%autoSeq.length],true)}
 pops=pops.filter(p=>now-p.at<1.25);vines=vines.filter(v=>now<v.end);explosions=explosions.filter(v=>now-v.at<1.12);
}
function shadow(x,y,rx,ry,alpha=.2){ctx.save();ctx.fillStyle='rgba(69,56,30,'+alpha+')';ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,TAU);ctx.fill();ctx.restore()}
function seed(x,y,s,rot,alpha=1,glow=true){ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.globalAlpha=alpha;if(glow){ctx.shadowBlur=10;ctx.shadowColor='rgba(255,218,94,.65)'}
 const g=ctx.createLinearGradient(-s,-s,s,s);g.addColorStop(0,'#fff4a7');g.addColorStop(.45,'#ffd56a');g.addColorStop(1,'#c8842c');ctx.fillStyle=g;ctx.strokeStyle='#bb782b';ctx.lineWidth=Math.max(1,s*.105);
 ctx.beginPath();ctx.moveTo(0,-s);ctx.bezierCurveTo(s*.8,-s*.65,s*.82,s*.62,0,s);ctx.bezierCurveTo(-s*.82,s*.62,-s*.8,-s*.65,0,-s);ctx.fill();ctx.stroke();ctx.shadowBlur=0;
 ctx.strokeStyle='#ffec9b';ctx.lineWidth=Math.max(.8,s*.09);ctx.beginPath();ctx.moveTo(0,-s*.7);ctx.quadraticCurveTo(s*.24,0,0,s*.73);ctx.stroke();ctx.restore()}
function orbit(i,t,active){const theta=i*TAU/3+(active?t*1.85:-.8),depth=Math.sin(theta);return{x:M.x+Math.cos(theta)*149,y:M.y-124+depth*53,depth,z:mix(.78,1.16,(depth+1)/2),angle:Math.cos(theta)*.8}}
function arc(a,b,p,height=85){return{x:mix(a.x,b.x,p),y:mix(a.y,b.y,p)-Math.sin(p*Math.PI)*height}}
function poseIndex(k,t){if(!k||k==='idle')return 0;let base={basic:0,vine:4,burst:8,tree:12}[k];if(k==='basic')return base+(t<.18?0:t<.42?1:t<.78?2:3);if(k==='vine')return base+(t<.16?0:t<.43?1:t<.90?2:3);if(k==='burst')return base+(t<.25?0:t<.60?1:t<1.05?2:3);return base+(t<.35?0:t<.90?1:t<2.0?2:3)}
// Sprite pixels are unchanged on disk. Remove low-alpha generation speckling only at draw time,
// and use independent pupils over the exact original idle sprite.
// Render-time contour cleanup: reject disconnected transparent fragments, contract
// translucent matte by one pixel and pull edge RGB from interior paint. The raw
// approved art stays byte-for-byte intact; only the image's transparent edge changes.
function matte(canvas,generated=true){
 const w=canvas.width,h=canvas.height,q=canvas.getContext('2d',{willReadFrequently:true}),p=q.getImageData(0,0,w,h),src=new Uint8ClampedArray(p.data),d=p.data,N=w*h;
 const low=generated?148:22,hi=generated?232:224,solid=new Uint8Array(N),seen=new Uint8Array(N),keep=new Uint8Array(N);
 for(let i=0;i<N;i++)solid[i]=src[i*4+3]>=hi?1:0;
 // Keep only significant opaque components; remove independent flecks from generative alpha.
 for(let i=0;i<N;i++){if(!solid[i]||seen[i])continue;const list=[i];seen[i]=1;for(let j=0;j<list.length;j++){let k=list[j],x=k%w,y=(k/w)|0;for(let n of [x>0?k-1:-1,x<w-1?k+1:-1,y>0?k-w:-1,y<h-1?k+w:-1])if(n>=0&&solid[n]&&!seen[n]){seen[n]=1;list.push(n)}}if(list.length>=Math.max(12,N*.000045))for(let k of list)keep[k]=1;}
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){let i=y*w+x,k=i*4,a=src[k+3];if(a<=low){d[k+3]=0;continue}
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
function cleanEnemy(im){const c=document.createElement('canvas');c.width=im.width;c.height=im.height;c.getContext('2d',{willReadFrequently:true}).drawImage(im,0,0);return matte(c,false)}
function prepare(){tiles=FRAMES.map(f=>makeTile(f,images.mage));if(typeof WALKFRAMES!=='undefined'){for(const [dir,frames] of Object.entries(WALKFRAMES))walkTiles[dir]=frames.map(f=>makeTile(f,images[f.image]))}for(const k of ['target','p37','p38','p39','p40','p42'])if(images[k])images[k]=cleanEnemy(images[k])}

function eyeDraw(x,y,scale,gaze){
 ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
 const eyes=[{cx:143,cy:211,rx:18,ry:8.7,rot:-.43,px:153,py:203.5},{cx:203,cy:202,rx:15.1,ry:8.2,rot:.27,px:193,py:195}];
 eyes.forEach(e=>{ctx.save();ctx.beginPath();ctx.ellipse(e.cx,e.cy,e.rx,e.ry,e.rot,0,TAU);ctx.clip();ctx.fillStyle='#f5e6d9';ctx.beginPath();ctx.ellipse(e.px,e.py,4.8,4.8,0,0,TAU);ctx.fill();
 const gx=clamp(gaze.x,-1,1),gy=clamp(gaze.y,-1,1),px=e.cx+gx*8,py=e.cy+gy*3.4;ctx.fillStyle='#815237';ctx.beginPath();ctx.ellipse(px,py,3.7,3.6,0,0,TAU);ctx.fill();ctx.fillStyle='#f9e7c8';ctx.beginPath();ctx.arc(px-1.0,py-1.2,.8,0,TAU);ctx.fill();ctx.restore()});ctx.restore();
}
function drawMage(t,kind){
 if(PET_FORM&&window.Mage25?.paintForm){shadow(M.x,M.y+5,85,16,.2);if(Mage25.paintForm(ctx,M.x,M.y,M.size,'right',kind,t,({basic:.95,vine:.70,burst:1.30,tree:2.0})[kind]||1))return}
 const active=!!kind,walking=kind==='walk'&&walkTiles[walkFace]?.length,idx=walking?Math.floor(t*10)%8:poseIndex(kind,t),f=walking?WALKFRAMES[walkFace][idx]:FRAMES[idx],img=walking?walkTiles[walkFace][idx]:tiles[idx],sc=M.size/(walking?f.scaleBase||260:260),x=M.x-f.rect[2]*sc/2,y=M.y-f.bbox[3]*sc;
 shadow(M.x,M.y+5,85,16,.20);
 const os=[0,1,2].map(i=>orbit(i,t,active));
 let hidden=i=>kind==='basic'&&i===0&&t>=.42&&t<1.25||kind==='tree'&&t>.48&&t<4.7;
 os.filter((p,i)=>p.depth<0&&!hidden(i)).forEach(p=>seed(p.x,p.y,12*p.z,p.angle,.89));
 ctx.drawImage(img,x,y,f.rect[2]*sc,f.rect[3]*sc);
 if(kind==='idle'){let z=os.reduce((a,b)=>b.depth>a.depth?b:a);eyeDraw(x,y,sc,{x:(z.x-M.x)/149,y:(z.y-(M.y-70))/85});}
 os.forEach((p,i)=>{if(p.depth>=0&&!hidden(i))seed(p.x,p.y,12*p.z,p.angle,1)});
}
function bars(v){let w=96,x=v.x-w/2,y=v.y-96;ctx.fillStyle='#4d292d';ctx.fillRect(x,y,w,8);ctx.fillStyle='#cf8266';ctx.fillRect(x,y,w*v.hp/v.max,8);ctx.strokeStyle='#fff1d0';ctx.lineWidth=1.4;ctx.strokeRect(x,y,w,8)}
function mobDraw(v){if(v.hp<=0)return;const image=images[v.id];if(!image)return;let bounce=v.rootUntil>now?0:Math.sin(now*2.3+v.phase)*1.2;
 shadow(v.x,v.y+2,51,12,.17);ctx.save();ctx.translate(v.x,v.y+bounce);if(v.hit>now)ctx.globalAlpha=.75+.25*Math.abs(Math.sin((v.hit-now)*30));let h=v.id==='target'?145:99,w=h*image.width/image.height;ctx.drawImage(image,-w/2,-h,w,h);ctx.restore();}
function leafy(x,y,sz,rot,color='#79974c'){ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(-sz,0);ctx.quadraticCurveTo(0,-sz*.75,sz,0);ctx.quadraticCurveTo(0,sz*.8,-sz,0);ctx.fill();ctx.strokeStyle='#d6e49b';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-sz*.7,0);ctx.lineTo(sz*.7,0);ctx.stroke();ctx.restore()}
function cubic(p0,p1,p2,p3,t){let u=1-t;return{x:u*u*u*p0[0]+3*u*u*t*p1[0]+3*u*t*t*p2[0]+t*t*t*p3[0],y:u*u*u*p0[1]+3*u*u*t*p1[1]+3*u*t*t*p2[1]+t*t*t*p3[1]}}
function curvePoints(curves,progress){let total=curves.length*24,steps=Math.max(1,Math.ceil(total*progress)),p=[];for(let j=0;j<=steps;j++){let z=Math.min(total,Math.min(j,total*progress)),i=Math.min(curves.length-1,Math.floor(z/24));p.push(cubic(...curves[i],(z-i*24)/24))}return p}
function organicRoot(points,base,tip,wood){if(points.length<2)return;const left=[],right=[];for(let i=0;i<points.length;i++){let a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)],dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)||1,q=i/(points.length-1),w=mix(base,tip,q)*(1+.11*Math.sin(i*.4));left.push([points[i].x-dy/len*w/2,points[i].y+dx/len*w/2]);right.push([points[i].x+dy/len*w/2,points[i].y-dx/len*w/2])}
 ctx.beginPath();ctx.moveTo(...left[0]);left.slice(1).forEach(p=>ctx.lineTo(...p));right.reverse().forEach(p=>ctx.lineTo(...p));ctx.closePath();ctx.fillStyle=wood?'#d2af7a':'#6e9848';ctx.fill();ctx.lineWidth=2;ctx.strokeStyle=wood?'#a7875a':'#466b36';ctx.stroke();
 ctx.beginPath();ctx.moveTo(points[0].x,points[0].y);points.slice(1).forEach(p=>ctx.lineTo(p.x,p.y));ctx.lineWidth=Math.max(1,base*.18);ctx.lineCap='round';ctx.strokeStyle=wood?'#f0d5a2':'#b5cf80';ctx.stroke();}
function vineDraw(v){if(PET_BREAKTHROUGH&&v.tree&&window.Mage25?.wrap){const m=v.v,u={id:37,x:m.x,y:m.y,mageRoot:{wood:true,total:v.end-v.start,left:v.end-now,source:'demo-caster'}};Mage25.wrap(ctx,u,105,0,{units:[{key:'demo-caster',breakthrough:'crystal-resonance'}]});return}
 let a=now-v.start,rem=v.end-now,gr=ease(a/.52),alpha=clamp(rem/.38);if(gr<=0||alpha<=0)return;
 const m=v.v,wood=v.tree,side=(Math.round(m.phase*10)%2?1:-1);
 ctx.save();ctx.globalAlpha=alpha*(wood?.64:1);ctx.translate(m.x,m.y);ctx.scale(side,1);
 // Short, irregular roots clasp the base and flank, with flowing bends rather than a spring cage.
 const first=[[[0,8],[-15,13],[-67,12],[-60,-8]],[[-60,-8],[-52,-26],[7,-15],[42,-22]],[[42,-22],[56,-28],[41,-42],[25,-44]]];
 const second=[[[3,8],[40,12],[65,2],[53,-15]],[[53,-15],[39,-35],[-34,-24],[-42,-40]],[[-42,-40],[-53,-51],[-25,-62],[-14,-53]]];
 const ground=[[[0,8],[-9,20],[-41,23],[-70,17]]];
 organicRoot(curvePoints(ground,gr),wood?15:9,2,wood);organicRoot(curvePoints(first,gr),wood?16:11,2.5,wood);organicRoot(curvePoints(second,clamp((gr-.13)/.87)),wood?14:9,2,wood);
 if(gr>.62){let e=curvePoints(second,clamp((gr-.13)/.87)).at(-1);if(e)leafy(e.x+4,e.y-1,wood?9:12,1.5,wood?'#9a9c55':'#91b660')}
 ctx.restore()
}
function treeCenter(a){return {x:clamp(a.tx-105,330,W-330),y:360}}
function treeDraw(a,t){
 if(PET_BREAKTHROUGH&&window.Mage25?.under&&t>=1.12&&t<=5.5){
  const scale=.72,dx=100,dy=-45,targets=a.victims||living().filter(v=>Math.hypot(v.x-a.tx,v.y-a.ty)<=TREE_RADIUS),caster={id:25,team:0,key:'demo-caster',breakthrough:'crystal-resonance'},ids=targets.map(v=>v.id),units=targets.map(v=>({id:37,key:v.id,team:1,hp:v.hp,x:(v.x-dx)/scale,y:(v.y-dy)/scale,mageRoot:{source:caster.key}}));
  caster.mageAct={kind:'tree',age:t,impact:2,tx:(a.tx-dx)/scale,ty:(a.ty-dy)/scale,victims:ids,hit:false};
  ctx.save();ctx.translate(dx,dy);ctx.scale(scale,scale);Mage25.under(ctx,{units:[caster,...units]});ctx.restore();return
 }
 if(t<1.12||t>5.5)return;
 const growth=ease((t-1.12)/.88),fade=t>4.85?1-ease((t-4.85)/.65):1,center=treeCenter(a);
 const im=images.tree,w=590*(.18+.82*growth),h=w*im.height/im.width,baseY=center.y-14*Math.sin(t*1.4),x=center.x;
 // Spectral ancient tree remains detached from the ground throughout the effect.
 
 let spread=ease((t-1.6)/.5);
 if(spread>0){
  // Tendrils descend from the floating roots, fork and reach only the selected in-range foes.
  const victims=a.victims||living().filter(v=>Math.hypot(v.x-a.tx,v.y-a.ty)<=TREE_RADIUS);
  for(let i=0;i<victims.length;i++){
   const v=victims[i],sx=x+(i-(victims.length-1)/2)*45,sy=baseY-56,tx=v.x,ty=v.y-6;
   ctx.save();ctx.globalAlpha=fade*.64;ctx.lineCap='round';ctx.lineJoin='round';
   let points=[];for(let n=0;n<=40;n++){let q=n/40*spread,xx=mix(sx,tx,q)+Math.sin(q*Math.PI*2.2+i*.65)*36*Math.sin(q*Math.PI),yy=mix(sy,ty,q);points.push([xx,yy])}
   organicRoot(points.map(p=>({x:p[0],y:p[1]})),20,7,true)
   // small naturally forked tendril tips; no straight light beams
   for(let j=1;j<4;j++){let k=Math.floor((points.length-1)*j/4);if(k<2)continue;let [px,py]=points[k],side=(i+j)%2?-1:1;ctx.strokeStyle='#d2af7a';ctx.lineWidth=4.4;ctx.beginPath();ctx.moveTo(px,py);ctx.quadraticCurveTo(px+side*20,py+4,px+side*26,py+24);ctx.stroke();leafy(px+side*24,py+23,9,side*.72,'#b1c97b')}
   ctx.restore()
  }
 }
 ctx.save();ctx.globalAlpha=fade*(.20+.47*growth);ctx.filter='saturate(.68) brightness(1.32)';ctx.drawImage(im,x-w/2,baseY-h,w,h);ctx.filter='none';ctx.restore();
 if(t>=1.7&&t<4.9){for(let i=0;i<8;i++){const p=(t*.24+i/8)%1,th=i*2.4;ctx.save();ctx.globalAlpha=fade*.48;leafy(x+Math.cos(th)*205*(.65+p*.45),baseY-300+Math.sin(th)*42+p*190,8+i%3,th+t*.7,'#e0ce75');ctx.restore()}}
}
function abilityEffects(a,t){if(!a)return;const target={x:a.tx,y:a.ty-40};
 if(a.kind==='basic'&&t>=.42&&t<.95){let p=clamp((t-.42)/.53);let from={x:M.x+65,y:M.y-220};let pos=arc(from,target,p,40);seed(pos.x,pos.y,15,p*9,1)}
 if(a.kind==='burst'&&t>=.66&&t<1.3){let p=clamp((t-.66)/.64),pos=arc({x:M.x+115,y:M.y-117},target,p,50);seed(pos.x,pos.y,mix(17,27,p),p*8,1)}
 if(!PET_BREAKTHROUGH&&a.kind==='tree'&&t>=.48&&t<1.4){let center=treeCenter(a),p=ease((t-.48)/.64);center.y-=80;
  for(let i=0;i<3;i++){let start=orbit(i,.48,true),th=i*TAU/3+t*6,rr=80*(1-p),x=mix(start.x,center.x,p)+Math.cos(th)*rr*.18,y=mix(start.y,center.y,p)-Math.sin(p*Math.PI)*125+Math.sin(th)*rr*.17;seed(x,y,mix(14,8,p),th,1)}
  if(t>1.0){let f=ease((t-1)/.22);seed(center.x,center.y,26*f,0,1)}
 }
}
function burstFX(e){let t=(now-e.at)/1.12;if(t<0||t>1)return;ctx.save();let r=25+190*ease(t);if(t<.38){let rr=105*ease(t/.12);let g=ctx.createRadialGradient(e.x,e.y,0,e.x,e.y,Math.max(1,rr));g.addColorStop(0,'rgba(255,232,145,'+(.75*(1-t/.38))+')');g.addColorStop(.42,'rgba(247,195,85,'+(.4*(1-t/.38))+')');g.addColorStop(1,'rgba(255,222,120,0)');ctx.fillStyle=g;ctx.fillRect(e.x-rr,e.y-rr,2*rr,2*rr)}ctx.globalAlpha=(1-t)*.75;ctx.strokeStyle='#debe57';ctx.lineWidth=6*(1-t)+1;ctx.beginPath();ctx.ellipse(e.x,e.y+27,r,r*.47,0,0,TAU);ctx.stroke();for(let i=0;i<12;i++){let th=i*TAU/12,rr=(65+130*t);seed(e.x+Math.cos(th)*rr,e.y+Math.sin(th)*rr*.5-32*Math.sin(t*Math.PI),7*(1-t)+2,th+t*4,(1-t),false)}ctx.restore()}
function draw(){ctx.clearRect(0,0,W,H);ctx.drawImage(images.bg,0,0,W,H);let t=action?now-action.at:0;
 if(action?.kind==='tree')treeDraw(action,t);else if(tableau&&selected==='tree'){let v=mobs[0];treeDraw({tx:v.x,ty:v.y,victims:[v]},2.8);}
 mobs.slice().sort((a,b)=>a.y-b.y).forEach(mobDraw);
 drawMage(t,action?.kind);abilityEffects(action,t);vines.forEach(vineDraw);if(tableau&&selected==='tree'){let v=mobs[0];vineDraw({v,start:now-1,end:now+3,tree:true})}explosions.forEach(burstFX);
 for(const p of pops){let t=(now-p.at)/1.25;ctx.save();ctx.globalAlpha=1-t;ctx.font=window.GameTypography?.font(26,760)||'bold 26px system-ui';ctx.textAlign='center';ctx.lineWidth=5;ctx.strokeStyle='#65422a';ctx.strokeText(p.txt,p.x,p.y-t*38);ctx.fillStyle=p.color||'#fff3ce';ctx.fillText(p.txt,p.x,p.y-t*38);ctx.restore()}
}
function remoteTest(){return {ready,action:action?.kind??null,auto,rooted:mobs.filter(m=>m.rootUntil>now).map(m=>({id:m.id,seconds:+(m.rootUntil-now).toFixed(2)})),mobs:mobs.map(m=>({id:m.id,hp:m.hp})),caption:caption.textContent,sfx:SFX.stats()}}
if(PET_FORM&&PET_STAT?.evolution>1){const el=document.createElement('p');el.className='note';el.textContent=({zh:'永久幻化：基础有效属性+10%',en:'Permanent evolution: effective base attributes +10%',ja:'永久進化：基本有効能力値+10%',ko:'영구 진화: 기본 유효 능력치 +10%'})[language];document.querySelector('.shell')?.append(el)}
 window.mageDemoSnapshot=()=>({...remoteTest(),petKey:PET_VALID?PET_KEY:null,form:PET_FORM?"crystal-resonance":"original",breakthrough:PET_BREAKTHROUGH,treeRadius:TREE_RADIUS,treeRoot:TREE_ROOT_TIME,treeRootBase:TREE_ROOT_BASE,vineBind:VINE_BIND,magicAtk:PET_ATK,power:PET_POWER});
document.querySelectorAll('button[data-skill]').forEach(b=>b.addEventListener('click',()=>{SFX.init();const k=b.dataset.skill;if(k==='reset'){reset();return}if(k==='auto'){SFX.stop();auto=!auto;if(auto){action=null;autoAt=0;nextAuto=now;status.textContent='自动战斗'}else{action=null;status.textContent='准备'}setButtons();return}start(k)}));
const loaded=Object.entries(ASSETS).map(([k,url])=>new Promise((resolve,reject)=>{let im=new Image();im.onload=()=>{images[k]=im;resolve()};im.onerror=reject;im.src=url}));
Promise.all([...loaded,...(PET_FORM||PET_BREAKTHROUGH?[Mage25.prepareBattle().then(ok=>{if(!ok)throw Error("Current form assets failed")})]:[])]).then(()=>{prepare();ready=true;reset();requestAnimationFrame(tick)}).catch(()=>{status.textContent='素材未载入';detail.textContent='请重新打开完整HTML文件。'});
})();
