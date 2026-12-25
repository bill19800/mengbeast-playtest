(function(g){'use strict';
const VERSION=2, ALL=Array.from({length:80},(_,i)=>i+25), GEMS=[{id:'ruby',price:30},{id:'jade',price:30},{id:'pearl',price:30},{id:'amber',price:50},{id:'amethyst',price:50}];
const isOrdinary=id=>Number.isInteger(id)&&id>=55&&id<=79,isElite=id=>Number.isInteger(id)&&id>=80&&id<=104,isTrainable=id=>isOrdinary(id)||isElite(id),isNative=id=>Number.isInteger(id)&&id>=25&&id<=54,tribeIndex=id=>isElite(id)?Math.floor((id-80)/5):isOrdinary(id)?Math.floor((id-55)/5):isNative(id)?Math.floor((id-25)/6):-1,combatReady=id=>id>=25&&id<=30||isTrainable(id),qualityMin=id=>isElite(id)?2:0,qualityMax=id=>isOrdinary(id)?2:3,canAscendBeyondLegend=id=>isNative(id);
function fresh(){return {v:VERSION,trialGift20261225:false,birth:null,coins:120,exchangePoints:0,specialPoints:0,xp:0,wins:0,owned:ALL.slice(0,6),appearance:25,qualities:{},builds:{},stageCleared:0,daily:{day:dayKey(),wins:0,search:0,hatch:0,idle:0,claimed:[]},questClaims:[],eggs:{normal:0,rare:0,legendary:0},incubation:{},gems:{},idleSince:0,searches:0,rareFound:0}}
function normalize(x){if(!x||x.v!==VERSION)return fresh();const d=fresh();d.trialGift20261225=x.trialGift20261225===true;for(const k of ['coins','exchangePoints','specialPoints','xp','wins','searches','rareFound','idleSince'])if(Number.isFinite(x[k])&&x[k]>=0)d[k]=Math.floor(x[k]);if(Array.isArray(x.owned))d.owned=[...new Set(x.owned.filter(n=>ALL.includes(n)))];for(const id of d.owned){const v=x.qualities?.[id];if(isElite(id))d.qualities[id]=v==='legendary'?'legendary':'elite';else if(['common','fine','elite','legendary'].includes(v))d.qualities[id]=isOrdinary(id)&&v==='legendary'?'elite':v}for(const id of d.owned){const b=x.builds?.[id];if(b&&typeof b==='object'){const xp=Math.max(0,Math.min(4900,Math.floor(Number(b.xp)||0))),q=qualityIndex(d,id),level=Math.min(50,1+Math.floor(xp/100)),a=validAlloc(b.alloc,20+q*2+2*(level-1));d.builds[id]={xp,alloc:a}}}d.appearance=d.owned.includes(x.appearance)?x.appearance:(d.owned[0]||null);d.stageCleared=Number.isFinite(x.stageCleared)?Math.max(0,Math.min(20,Math.floor(x.stageCleared))):0;for(const k of ['normal','rare','legendary'])if(Number.isFinite(x.eggs?.[k])&&x.eggs[k]>=0)d.eggs[k]=Math.floor(x.eggs[k]);for(const k of ['normal','rare','legendary'])if(Number.isFinite(x.incubation?.[k])&&x.incubation[k]>0)d.incubation[k]=Math.floor(x.incubation[k]);for(const gem of GEMS)if(Number.isFinite(x.gems?.[gem.id])&&x.gems[gem.id]>=0)d.gems[gem.id]=Math.floor(x.gems[gem.id]);if(x.daily?.day===dayKey()){for(const k of ['wins','search','hatch','idle'])if(Number.isFinite(x.daily[k])&&x.daily[k]>=0)d.daily[k]=Math.floor(x.daily[k]);if(Array.isArray(x.daily.claimed))d.daily.claimed=[...new Set(x.daily.claimed.filter(k=>QUESTS.some(q=>q.daily&&q.id===k)))]}
 if(x.birth&&x.birth.status==='pending')d.birth={status:'pending',mode:x.birth.mode==='welcome'?'welcome':'new'};
 else if(x.birth&&['revealed','complete'].includes(x.birth.status)&&Number.isInteger(x.birth.tribe)&&x.birth.tribe>=0&&x.birth.tribe<5){
  const b=x.birth,base=25+6*b.tribe,team=[b.legend,...(Array.isArray(b.companions)?b.companions:[])],mode=b.mode==='welcome'?'welcome':'new',size=mode==='welcome'?1:5;
  if(team.length===size&&new Set(team).size===size&&team.every(id=>Number.isInteger(id)&&id>=base&&id<base+6&&d.owned.includes(id))&&d.qualities[b.legend]==='legendary')d.birth={status:b.status,mode,tribe:b.tribe,legend:b.legend,companions:team.slice(1),extraEgg:b.extraEgg===true&&mode==='welcome'};
 }
 if(Array.isArray(x.questClaims))d.questClaims=[...new Set(x.questClaims.filter(k=>QUESTS.some(q=>!q.daily&&q.id===k)))];return d}
// Pending local saves receive exactly one birth or returning-player gift.
function grantBirth(d,tribe,rng=Math.random){
 if(d.birth?.status!=='pending'||!Number.isInteger(tribe)||tribe<0||tribe>=5)return null;
 const base=25+tribe*6,pool=Array.from({length:6},(_,i)=>base+i),mode=d.birth.mode==='welcome'?'welcome':'new';
 const index=list=>Math.max(0,Math.min(list.length-1,Math.floor(rng()*list.length)));
 if(mode==='welcome'){
  // Never replace a returning player's collection, level, points, team or appearance.
  // Prefer a new Legendary (new creature or upgrade); if this tribe is already
  // entirely Legendary, award one Legendary egg instead of downgrading or faking a new pet.
  const candidates=pool.filter(id=>!d.owned.includes(id)||d.qualities[id]!=='legendary');
  const extraEgg=candidates.length===0,choices=extraEgg?pool:candidates,legend=choices[index(choices)];
  if(extraEgg)d.eggs.legendary++;else{if(!d.owned.includes(legend))d.owned.push(legend);d.qualities[legend]='legendary'}
  d.birth={status:'revealed',mode,tribe,legend,companions:[],extraEgg};return d.birth;
 }
 function take(){return pool.splice(index(pool),1)[0]}
 const legend=take(),companions=Array.from({length:4},()=>take());
 d.owned=[legend,...companions];d.qualities={[legend]:'legendary'};for(const id of companions)d.qualities[id]='common';d.builds={};d.appearance=legend;
 d.birth={status:'revealed',mode,tribe,legend,companions,extraEgg:false};return d.birth;
}
function finishBirth(d){if(d.birth?.status!=='revealed')return false;d.birth.status='complete';return true}
function applyTrialGift(d){if(d.trialGift20261225)return false;d.exchangePoints+=10000;d.eggs.legendary+=1000;d.trialGift20261225=true;return true}
function qualityIndex(d,id){return Math.min(qualityMax(id),Math.max(qualityMin(id),['common','fine','elite','legendary'].indexOf(d.qualities?.[id])))}
function creatureLevel(d,id){return Math.min(50,1+Math.floor((d.builds?.[id]?.xp||0)/100))}
function validAlloc(a,budget){let left=budget;return Array.from({length:6},(_,i)=>{const n=Math.max(0,Math.min(left,Math.floor(Number(a?.[i])||0)));left-=n;return n})}
function creatureBuild(d,id){const q=qualityIndex(d,id),level=creatureLevel(d,id);return {quality:q,level,alloc:validAlloc(d.builds?.[id]?.alloc,20+q*2+2*(level-1)),xp:d.builds?.[id]?.xp||0}}
function assignPoints(d,id,a){if(!d.owned.includes(id)||!combatReady(id))return false;const b=creatureBuild(d,id);if(!Array.isArray(a)||a.length!==6||a.some(v=>!Number.isInteger(v)||v<0)||a.reduce((n,v)=>n+v,0)>20+b.quality*2+2*(b.level-1))return false;d.builds[id]={xp:b.xp,alloc:a.slice()};return true}
function grantBattleXP(d,ids,points){for(const id of new Set(ids)){if(!d.owned.includes(id)||!combatReady(id))continue;const b=creatureBuild(d,id);d.builds[id]={xp:Math.min(4900,b.xp+points),alloc:b.alloc}}}
function setAppearance(d,id){if(!ALL.includes(id)||!d.owned.includes(id))return false;d.appearance=id;return true}
function lv(d){return Math.floor(d.xp/100)+1}
function dayKey(now=Date.now()){const t=new Date(now);return t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0')}
function resetDaily(d,now=Date.now()){const today=dayKey(now);if(d.daily?.day!==today){d.daily={day:today,wins:0,search:0,hatch:0,idle:0,claimed:[]};return true}return false}
function recordDaily(d,k,n=1,now=Date.now()){resetDaily(d,now);if(['wins','search','hatch','idle'].includes(k))d.daily[k]=Math.max(0,d.daily[k]+Math.max(0,Math.floor(n)||0))}
const QUESTS=[
 {id:'dailyWin',daily:true,req:[['wins',1]],points:10},
 {id:'dailySearch',daily:true,req:[['search',3]],points:5},
 {id:'dailyHatch',daily:true,req:[['hatch',1]],points:8},
 {id:'dailyIdle',daily:true,req:[['idle',600]],points:10},
 {id:'dailyFull',daily:true,req:[['dailyDone',4]],points:12},
 {id:'chapterOne',daily:false,req:[['stage',5],['owned',10],['totalWins',5]],points:50},
 {id:'chapterTwo',daily:false,req:[['stage',10],['owned',18],['totalWins',10]],points:60,special:1},
 {id:'chapterThree',daily:false,req:[['stage',20],['owned',25],['totalWins',20]],points:100,special:3},
 {id:'collectionMaster',daily:false,req:[['owned',30],['legendary',3]],points:60,special:2}
];
function questValue(d,key){if(key==='stage')return d.stageCleared;if(key==='owned')return d.owned.length;if(key==='totalWins')return d.wins;if(key==='legendary')return d.owned.filter(id=>d.qualities[id]==='legendary').length;if(key==='dailyDone')return QUESTS.filter(q=>q.daily&&q.id!=='dailyFull'&&q.req.every(([k,t])=>questValue(d,k)>=t)).length;return d.daily[key]||0}
function questList(d,now=Date.now()){resetDaily(d,now);return QUESTS.map(q=>{const progress=q.req.map(([key,target])=>({key,target,value:questValue(d,key)})),claimed=(q.daily?d.daily.claimed:d.questClaims).includes(q.id);return {...q,progress,claimed,complete:progress.every(p=>p.value>=p.target)}})}
function claimQuest(d,id,now=Date.now()){const q=questList(d,now).find(v=>v.id===id);if(!q||!q.complete||q.claimed)return null;(q.daily?d.daily.claimed:d.questClaims).push(id);d.exchangePoints+=q.points||0;d.specialPoints+=q.special||0;return {points:q.points||0,special:q.special||0}}
function findEgg(d,rng=Math.random){const rare=rng()<.1;d.eggs[rare?'rare':'normal']++;d.searches++;recordDaily(d,'search');if(rare)d.rareFound++;return rare?'rare':'normal'}
const rarities=['common','fine','elite','legendary'];
function eggQuality(type,roll){if(type==='legendary')return 'legendary';if(type==='rare')return roll<.10?'legendary':'elite';return roll<.20?'fine':'common'}
function hatch(d,type,rng=Math.random){
 if(!['normal','rare','legendary'].includes(type)||!Number.isFinite(d.eggs[type])||d.eggs[type]<1)return null;
 d.eggs[type]--;return resolveHatch(d,type,rng);
}
function resolveHatch(d,type,rng=Math.random){const quality=eggQuality(type,rng()),pool=ALL.filter(id=>type==='legendary'?isNative(id):quality==='legendary'?!isOrdinary(id):quality==='elite'?true:!isElite(id)),choices=pool.filter(id=>!d.owned.includes(id)),promotions=pool.filter(id=>isElite(id)&&d.owned.includes(id)&&quality==='legendary'&&qualityIndex(d,id)<3),list=promotions.length&&type==='rare'?promotions:choices.length?choices:pool;
 const id=list[Math.min(list.length-1,Math.floor(rng()*list.length))],newly=!d.owned.includes(id),old=rarities[qualityIndex(d,id)],upgrade=rarities.indexOf(quality)>rarities.indexOf(old);
 if(newly)d.owned.push(id);if(newly||upgrade)d.qualities[id]=quality;recordDaily(d,'hatch');
 return {id,newly,type,quality,upgrade,retained:d.qualities[id]||'common'};
}
const INCUBATION_MS={normal:5*60000,rare:30*60000,legendary:120*60000};
function startIncubation(d,type,now=Date.now()){if(!Object.hasOwn(INCUBATION_MS,type)||d.incubation[type]||d.eggs[type]<1)return false;d.eggs[type]--;d.incubation[type]=now+INCUBATION_MS[type];return true}
function claimIncubation(d,type,now=Date.now(),rng=Math.random){if(!Object.hasOwn(INCUBATION_MS,type)||!d.incubation[type]||now<d.incubation[type])return null;delete d.incubation[type];return resolveHatch(d,type,rng)}
function accelerationCost(d,type,now=Date.now()){const at=d.incubation[type];return at>now?Math.ceil((at-now)/60000):0}
function accelerateIncubation(d,type,now=Date.now()){const cost=accelerationCost(d,type,now);if(cost<1||d.exchangePoints<cost)return false;d.exchangePoints-=cost;d.incubation[type]=now;return true}
function fight(d){d.xp+=20;d.coins+=12;d.wins++;recordDaily(d,'wins');return {xp:20,coins:12}}
function clearJourney(d,stage){if(!Number.isInteger(stage)||stage<1||stage>Math.min(20,d.stageCleared+1))return null;const first=stage===d.stageCleared+1;const r=fight(d);if(first)d.stageCleared=stage;const bonus=first&&stage%5===0?20:0;d.coins+=bonus;return {...r,coins:r.coins+bonus,first,boss:stage%5===0,stage}}
function startIdle(d,now=Date.now()){if(!d.idleSince)d.idleSince=now;return d.idleSince}
function settleIdle(d,now=Date.now()){if(!d.idleSince||now<=d.idleSince)return {xp:0,coins:0};const periods=Math.floor(Math.min(now-d.idleSince,8*3600000)/5000);if(!periods)return {xp:0,coins:0};const xp=periods*2,coins=periods;d.xp+=xp;d.coins+=coins;const midnight=new Date(now);midnight.setHours(0,0,0,0);recordDaily(d,'idle',Math.min(periods*5,Math.max(0,Math.floor((now-midnight.getTime())/1000))),now);d.idleSince=now-Math.max(0,(now-d.idleSince)%5000);return {xp,coins}}
function stopIdle(d,now=Date.now()){const r=settleIdle(d,now);d.idleSince=0;return r}
function buyGem(d,id){const gem=GEMS.find(g=>g.id===id);if(!gem||d.coins<gem.price)return false;d.coins-=gem.price;d.gems[id]=(d.gems[id]||0)+1;return true}
const api={VERSION,ALL,GEMS,isOrdinary,isElite,isTrainable,isNative,qualityMin,qualityMax,canAscendBeyondLegend,tribeIndex,combatReady,fresh,normalize,grantBirth,finishBirth,applyTrialGift,qualityIndex,creatureLevel,creatureBuild,assignPoints,grantBattleXP,setAppearance,lv,dayKey,resetDaily,recordDaily,questList,claimQuest,findEgg,eggQuality,hatch,INCUBATION_MS,startIncubation,claimIncubation,accelerationCost,accelerateIncubation,fight,clearJourney,startIdle,settleIdle,stopIdle,buyGem};if(typeof module!=='undefined')module.exports=api;else g.CityState=api;
})(typeof window==='undefined'?globalThis:window);
