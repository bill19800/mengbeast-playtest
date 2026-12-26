(function(g){'use strict';
const VERSION=2, ALL=Array.from({length:80},(_,i)=>i+25), GEMS=[{id:'ruby',price:30},{id:'jade',price:30},{id:'pearl',price:30},{id:'amber',price:50},{id:'amethyst',price:50}];
const isOrdinary=id=>Number.isInteger(id)&&id>=55&&id<=79,isElite=id=>Number.isInteger(id)&&id>=80&&id<=104,isTrainable=id=>isOrdinary(id)||isElite(id),isNative=id=>Number.isInteger(id)&&id>=25&&id<=54,tribeIndex=id=>isElite(id)?Math.floor((id-80)/5):isOrdinary(id)?Math.floor((id-55)/5):isNative(id)?Math.floor((id-25)/6):-1,combatReady=id=>id>=25&&id<=30||isTrainable(id),qualityMin=id=>isElite(id)?2:0,qualityMax=id=>isOrdinary(id)?2:3,canAscendBeyondLegend=id=>isNative(id);

/* Five tribe-specific families; stable IDs are grade-tribe-role. No battle stats yet. */
const WEAPON_TRIBES=Object.freeze(['forest','water','fire','sky','fantasy']);
const WEAPON_ROLES=Object.freeze(['shield','melee','staff','bow']);
const WEAPON_GRADES=Object.freeze(['common','elite','legendary']);
const weaponPrice={shield:20,melee:25,staff:30,bow:35};
const weaponNames={
 zh:[['苔木盾','青叶刃','花枝法杖','藤枝弓'],['贝壳盾','海螺锤','珊瑚法杖','潮汐弓'],['熔岩盾','焰岩锤','火晶法杖','熔岩弓'],['云翼盾','风羽剑','旋云法杖','羽云弓'],['星月盾','幻晶剑','新月法杖','星月弓']],
 en:[['Mosswood Shield','Leafblade','Blossom Staff','Vine Bow'],['Shell Shield','Conch Mace','Coral Staff','Tidal Bow'],['Magma Shield','Flame Rock Hammer','Ember Staff','Magma Bow'],['Cloudwing Shield','Windfeather Sword','Whirling Cloud Staff','Feathercloud Bow'],['Moonstar Shield','Dream Crystal Sword','Crescent Staff','Star-Moon Bow']],
 ja:[['苔木の盾','青葉の刃','花枝の杖','藤枝の弓'],['貝殻の盾','法螺貝の槌','珊瑚の杖','潮の弓'],['溶岩の盾','炎岩の槌','火晶の杖','溶岩の弓'],['雲翼の盾','風羽の剣','旋雲の杖','羽雲の弓'],['星月の盾','幻晶の剣','新月の杖','星月の弓']],
 ko:[['이끼나무 방패','푸른잎 칼날','꽃가지 지팡이','덩굴 활'],['조개 방패','소라 망치','산호 지팡이','밀물 활'],['용암 방패','불꽃바위 망치','불꽃수정 지팡이','용암 활'],['구름날개 방패','바람깃털 검','회오리구름 지팡이','깃털구름 활'],['별달 방패','환상수정 검','초승달 지팡이','별달 활']]
};
const weaponGradeNames={zh:{common:'普通',elite:'精英',legendary:'传说'},en:{common:'Common',elite:'Elite',legendary:'Legendary'},ja:{common:'普通',elite:'精鋭',legendary:'伝説'},ko:{common:'일반',elite:'정예',legendary:'전설'}};
const WEAPONS=Object.freeze(WEAPON_GRADES.flatMap(grade=>WEAPON_TRIBES.flatMap((tribe,t)=>WEAPON_ROLES.map((role,r)=>Object.freeze({id:grade+'-'+tribe+'-'+role,grade,tribe,tribeIndex:t,role,price:weaponPrice[role]*(grade==='common'?1:grade==='elite'?3:9),name:Object.freeze(Object.fromEntries(Object.entries(weaponNames).map(([l,all])=>[l,(grade==='common'?'':weaponGradeNames[l][grade]+' · ')+all[t][r]])))})))));
const weaponRegistry=new Map(WEAPONS.map(w=>[w.id,w]));
const commonWeaponDrops=WEAPONS.filter(w=>w.grade==='common');
const weaponById=id=>weaponRegistry.get(id)||null;
function weaponName(id,lang='en'){const w=weaponById(id);return w?.name?.[lang]||w?.name?.en||''}
const weaponCount=(d,id)=>weaponById(id)?Math.min(99999,Number.isSafeInteger(d.weaponInventory?.[id])&&d.weaponInventory[id]>0?d.weaponInventory[id]:0):0;
function normalizeWeaponInventory(raw){
 const items={};for(const w of WEAPONS){const n=Number.isSafeInteger(raw?.[w.id])&&raw[w.id]>0?Math.min(99999,raw[w.id]):0;if(n)items[w.id]=n}return items;
}
function weaponCompatible(id,creatureId){const w=weaponById(id);return !!w&&ALL.includes(creatureId)&&tribeIndex(creatureId)===w.tribeIndex}
function grantWeapon(d,id,count=1){
 const w=weaponById(id);if(!w||!Number.isSafeInteger(count)||count<1)return false;
 const owned=weaponCount(d,id);if(count>99999-owned)return false;
 if(!d.weaponInventory||typeof d.weaponInventory!=='object')d.weaponInventory={};
 d.weaponInventory[id]=owned+count;return true;
}
function buyWeapon(d,id){
 const w=weaponById(id);if(!w||!WEAPON_GRADES.includes(w.grade)||!Number.isSafeInteger(w.price)||!Number.isFinite(d.coins)||d.coins<w.price||!grantWeapon(d,id,1))return null;
 d.coins-=w.price;return {id:w.id,price:w.price,count:weaponCount(d,id)};
}
/* Special tribe preview registry, separate from obtainability, eggs, combat and the five-way affinity cycle. */
const SPECIAL_SPECIES=Object.freeze([
 [105,'divine','starwheel-divine-beast','星轮神兽','Starwheel Divine Beast','星輪の神獣','별바퀴 신수'],
 [106,'divine','eclipse-divine-dragon','日蚀神龙','Eclipse Divine Dragon','日蝕の神竜','일식 신룡'],
 [107,'demon','netherflame-demon-beast','幽焰魔兽','Netherflame Demon Beast','幽焔の魔獣','유염 마수'],
 [108,'demon','dreamrift-demon-spirit','裂梦魔灵','Dreamrift Demon Spirit','裂夢の魔霊','꿈갈래 마령']
].map(([id,tribe,key,zh,en,ja,ko])=>Object.freeze({id,tribe,group:'sacred',key,name:Object.freeze({zh,en,ja,ko})})));
const specialSpecies=id=>SPECIAL_SPECIES.find(s=>s.id===id)||null;
const specialSpeciesName=(id,lang='en')=>specialSpecies(id)?.name[lang]||specialSpecies(id)?.name.en||'';
/* Ten separate local calendar login days; a single one-off Sacred Egg, never part of normal egg pools. */
const SACRED_LOGIN_TARGET=10;
function normalizeSacredActivity(raw){
 const days=Array.isArray(raw?.days)?[...new Set(raw.days.filter(x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)))].sort().slice(0,SACRED_LOGIN_TARGET):[];
 return {days,claimed:raw?.claimed===true};
}
function recordSacredLogin(d,now=Date.now()){
 if(!Number.isFinite(now))return false;const a=d.sacredActivity||(d.sacredActivity={days:[],claimed:false}),day=dayKey(now);
 if(a.days.length>=SACRED_LOGIN_TARGET||a.days.includes(day))return false;a.days.push(day);a.days.sort();return true;
}
function sacredActivityProgress(d){const a=d.sacredActivity||{days:[],claimed:false};return {days:Math.min(SACRED_LOGIN_TARGET,a.days.length),target:SACRED_LOGIN_TARGET,claimed:a.claimed===true,ready:a.days.length>=SACRED_LOGIN_TARGET&&!a.claimed,eggs:d.sacredEggs||0}}
function claimSacredEgg(d){
 const p=sacredActivityProgress(d);if(!p.ready||p.claimed||d.sacredEggs>0||d.specialOwned?.length)return false;
 d.sacredActivity.claimed=true;d.sacredEggs=1;return true;
}
function hatchSacredEgg(d,rng=Math.random){
 if(d.sacredEggs!==1||!d.sacredActivity?.claimed||d.specialOwned?.length)return null;
 const n=Number(rng());if(!Number.isFinite(n)||n<0||n>=1)return null;
 const item=SPECIAL_SPECIES[Math.floor(n*SPECIAL_SPECIES.length)];d.sacredEggs=0;d.specialOwned=[item.id];return {id:item.id,tribe:item.tribe,name:item.name};
}
const specialOwned=(d,id)=>!!specialSpecies(id)&&Array.isArray(d.specialOwned)&&d.specialOwned.includes(id);
const appearanceOwned=d=>[...d.owned,...(d.specialOwned||[])];
/* Small collectible companions. They do not enter the battle roster or change combat stats. */
const GUARDIANS=Object.freeze([
 ['forest-vine-dragon','forest','flight',220,'青藤灵龙','Jadevine Dragon','青蔓竜','푸른덩굴 용'],
 ['fire-phoenix-chick','fire','flight',210,'焰羽雏凰','Emberwing Chick','焔羽の雛鳳','불꽃깃 아기봉황'],
 ['sky-feather-dragon','sky','flight',240,'云羽小龙','Cloudfeather Dragon','雲羽の小竜','구름깃 아기용'],
 ['sky-cloud-crane','sky','flight',180,'绒云灵鹤','Fluffy Cloud Crane','ふわ雲の霊鶴','솜구름 학'],
 ['water-water-dragon','water','swim',230,'澜光灵龙','Rippleglow Dragon','波光の霊竜','물빛 영룡'],
 ['water-pearl-turtle','water','swim',160,'珍珠灵龟','Pearl Spirit Turtle','真珠の霊亀','진주 영거북'],
 ['water-koi-spirit','water','swim',180,'锦澜灵鲤','Brocade Koi Spirit','錦波の霊鯉','비단물결 잉어']
].map(([id,tribe,action,price,zh,en,ja,ko])=>Object.freeze({id,tribe,action,price,name:Object.freeze({zh,en,ja,ko})})));
const guardianById=id=>GUARDIANS.find(v=>v.id===id)||null;
const guardianName=(id,lang='en')=>guardianById(id)?.name[lang]||guardianById(id)?.name.en||id;
const guardianCount=(d,id)=>guardianById(id)&&Number.isSafeInteger(d.spiritInventory?.[id])&&d.spiritInventory[id]>0?d.spiritInventory[id]:0;
function buyGuardian(d,id){
 const def=guardianById(id);if(!def||guardianCount(d,id)>0||!Number.isFinite(d.coins)||d.coins<def.price)return null;
 if(!d.spiritInventory||typeof d.spiritInventory!=='object')d.spiritInventory={};
 d.coins-=def.price;d.spiritInventory[id]=1;return {id,price:def.price,count:1};
}
const IDLE_DROP_PERIODS=24,IDLE_DROP_CHANCE=.18,IDLE_DROP_PITY=5;
function settleIdleWeaponDrops(d,periods,rng=Math.random){
 // Every 24 credited periods = two minutes. Progress is carried over at stop/start.
 let ticks=(d.idleDropTicks||0)+periods,misses=d.idleDropMisses||0;
 while(ticks>=IDLE_DROP_PERIODS){
  ticks-=IDLE_DROP_PERIODS;
  if(misses>=IDLE_DROP_PITY-1||rng()<IDLE_DROP_CHANCE){
   const choice=Math.min(commonWeaponDrops.length-1,Math.max(0,Math.floor((Number(rng())||0)*commonWeaponDrops.length))),w=commonWeaponDrops[choice];
   if(grantWeapon(d,w.id,1)){recordIdleItem(d,{id:w.id,name:w.name},1);misses=0}else misses=IDLE_DROP_PITY-1;
  }else misses++;
 }
 d.idleDropTicks=ticks;d.idleDropMisses=misses;
}


/* Total bag extension. These buckets do not grant or synthesize any items. */
const BAG_CATEGORIES=Object.freeze(['weapons','gems','eggs','spirits','materials','quests']);
function normalizeBagCounts(raw){
 const items={};if(!raw||typeof raw!=='object'||Array.isArray(raw))return items;
 for(const [id,count] of Object.entries(raw)){if(/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,79}$/.test(id)&&Number.isSafeInteger(count)&&count>0)items[id]=Math.min(999999,count)}
 return items;
}
function itemCounts(raw){return Object.values(raw||{}).reduce((n,count)=>n+(Number.isSafeInteger(count)&&count>0?count:0),0)}
function bagSummary(d){
 return {balances:{coins:d.coins,exchangePoints:d.exchangePoints,specialPoints:d.specialPoints},
 counts:{weapons:itemCounts(d.weaponInventory),gems:itemCounts(d.gems),eggs:itemCounts(d.eggs)+(d.sacredEggs||0),spirits:itemCounts(d.spiritInventory),materials:itemCounts(d.materialInventory),quests:itemCounts(d.questInventory)}};
}


/* Egg loot always credits existing normal/rare balances; never legendary. */
const EGG_LOOT_NAMES={
 normal:{zh:'普通蛋',en:'Common egg',ja:'普通の卵',ko:'일반 알'},
 rare:{zh:'精英蛋',en:'Elite egg',ja:'精鋭の卵',ko:'정예 알'}
};
function grantEggLoot(d,kind){
 if(!Object.hasOwn(EGG_LOOT_NAMES,kind)||!Number.isSafeInteger(d.eggs?.[kind])||d.eggs[kind]>=Number.MAX_SAFE_INTEGER)return null;
 d.eggs[kind]++;return {id:'egg-'+kind,count:1,name:{...EGG_LOOT_NAMES[kind]}};
}
function rollEggLoot(d,normalChance,rareChance,rng=Math.random){
 const r=rng();if(!Number.isFinite(r)||r<0||r>=1)return null;
 return r<rareChance?grantEggLoot(d,'rare'):r<rareChance+normalChance?grantEggLoot(d,'normal'):null;
}
const IDLE_EGG_PERIODS=60;
function settleIdleEggDrops(d,periods,rng=Math.random){
 let ticks=(d.idleEggTicks||0)+periods;
 while(ticks>=IDLE_EGG_PERIODS){ticks-=IDLE_EGG_PERIODS;const loot=rollEggLoot(d,.18,.03,rng);if(loot)recordIdleItem(d,loot,loot.count)}
 d.idleEggTicks=ticks;
}

const FORMS=Object.freeze({25:Object.freeze({id:"crystal-resonance",hp:1.05,matk:1.08,regen:1.08,treeRoot:3.4})});
function activeForm(d,id){return d.owned?.includes(id)&&d.forms?.[id]===FORMS[id]?.id?FORMS[id]:null}
function setForm(d,id,on){if(!d.owned?.includes(id)||!FORMS[id])return false;d.forms ||= {};if(on)d.forms[id]=FORMS[id].id;else delete d.forms[id];return true}
function formStats(b,f){return f?{...b,hp:Math.round(b.hp*f.hp),matk:b.matk*f.matk,regen:b.regen*f.regen}:b}
function fresh(){return {v:VERSION,trialGift20261225:false,birth:null,coins:120,exchangePoints:0,specialPoints:0,xp:0,wins:0,owned:ALL.slice(0,6),appearance:25,qualities:{},builds:{},forms:{},stageCleared:0,journeyClearedTotal:0,daily:{day:dayKey(),wins:0,search:0,hatch:0,idle:0,claimed:[]},questClaims:[],eggs:{normal:0,rare:0,legendary:0},sacredActivity:{days:[],claimed:false},sacredEggs:0,specialOwned:[],incubation:{},gems:{},weaponInventory:{},spiritInventory:{},materialInventory:{},questInventory:{},idleEggTicks:0,idleDropTicks:0,idleDropMisses:0,idleSince:0,idleHarvest:null,searches:0,rareFound:0}}
function normalize(x){if(!x||x.v!==VERSION)return fresh();const d=fresh();d.trialGift20261225=x.trialGift20261225===true;for(const k of ['coins','exchangePoints','specialPoints','xp','wins','searches','rareFound','idleSince'])if(Number.isFinite(x[k])&&x[k]>=0)d[k]=Math.floor(x[k]);if(Array.isArray(x.owned))d.owned=[...new Set(x.owned.filter(n=>ALL.includes(n)))];for(const id of d.owned){const v=x.qualities?.[id];if(isElite(id))d.qualities[id]=v==='legendary'?'legendary':'elite';else if(['common','fine','elite','legendary'].includes(v))d.qualities[id]=isOrdinary(id)&&v==='legendary'?'elite':v}for(const id of d.owned){const b=x.builds?.[id];if(b&&typeof b==='object'){const xp=Math.max(0,Math.min(4900,Math.floor(Number(b.xp)||0))),q=qualityIndex(d,id),level=Math.min(50,1+Math.floor(xp/100)),a=validAlloc(b.alloc,20+q*2+2*(level-1));d.builds[id]={xp,alloc:a}}}d.sacredActivity=normalizeSacredActivity(x.sacredActivity);d.specialOwned=Array.isArray(x.specialOwned)?[...new Set(x.specialOwned.filter(id=>!!specialSpecies(id)))].slice(0,1):[];d.sacredEggs=x.sacredEggs===1&&!d.specialOwned.length?1:0;if(d.sacredEggs||d.specialOwned.length)d.sacredActivity.claimed=true;d.appearance=appearanceOwned(d).includes(x.appearance)?x.appearance:(d.owned[0]||null);d.journeyClearedTotal=journeyTotal(x);d.stageCleared=d.journeyClearedTotal%20;for(const k of ['normal','rare','legendary'])if(Number.isFinite(x.eggs?.[k])&&x.eggs[k]>=0)d.eggs[k]=Math.floor(x.eggs[k]);for(const k of ['normal','rare','legendary'])if(Number.isFinite(x.incubation?.[k])&&x.incubation[k]>0)d.incubation[k]=Math.floor(x.incubation[k]);for(const gem of GEMS)if(Number.isFinite(x.gems?.[gem.id])&&x.gems[gem.id]>=0)d.gems[gem.id]=Math.floor(x.gems[gem.id]);if(x.daily?.day===dayKey()){for(const k of ['wins','search','hatch','idle'])if(Number.isFinite(x.daily[k])&&x.daily[k]>=0)d.daily[k]=Math.floor(x.daily[k]);if(Array.isArray(x.daily.claimed))d.daily.claimed=[...new Set(x.daily.claimed.filter(k=>QUESTS.some(q=>q.daily&&q.id===k)))]}
 if(x.birth&&x.birth.status==='pending')d.birth={status:'pending',mode:x.birth.mode==='welcome'?'welcome':'new'};
 else if(x.birth&&['revealed','complete'].includes(x.birth.status)&&Number.isInteger(x.birth.tribe)&&x.birth.tribe>=0&&x.birth.tribe<5){
  const b=x.birth,base=25+6*b.tribe,team=[b.legend,...(Array.isArray(b.companions)?b.companions:[])],mode=b.mode==='welcome'?'welcome':'new',size=mode==='welcome'?1:5;
  if(team.length===size&&new Set(team).size===size&&team.every(id=>Number.isInteger(id)&&id>=base&&id<base+6&&d.owned.includes(id))&&d.qualities[b.legend]==='legendary')d.birth={status:b.status,mode,tribe:b.tribe,legend:b.legend,companions:team.slice(1),extraEgg:b.extraEgg===true&&mode==='welcome'};
 }
 for(const id of d.owned)if(x.forms?.[id]===FORMS[id]?.id&&FORMS[id])setForm(d,id,true);d.idleHarvest=normalizeIdleHarvest(x.idleHarvest,d.idleSince);d.weaponInventory=normalizeWeaponInventory(x.weaponInventory);d.spiritInventory=normalizeBagCounts(x.spiritInventory);d.materialInventory=normalizeBagCounts(x.materialInventory);d.questInventory=normalizeBagCounts(x.questInventory);d.idleEggTicks=Math.max(0,Math.min(IDLE_EGG_PERIODS-1,idleInt(x.idleEggTicks)));d.idleDropTicks=Math.max(0,Math.min(IDLE_DROP_PERIODS-1,idleInt(x.idleDropTicks)));d.idleDropMisses=Math.max(0,Math.min(IDLE_DROP_PITY-1,idleInt(x.idleDropMisses)));if(Array.isArray(x.questClaims))d.questClaims=[...new Set(x.questClaims.filter(k=>QUESTS.some(q=>!q.daily&&q.id===k)))];return d}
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
function creatureBuild(d,id){const q=qualityIndex(d,id),level=creatureLevel(d,id);return {form:activeForm(d,id)?.id||null,quality:q,level,alloc:validAlloc(d.builds?.[id]?.alloc,20+q*2+2*(level-1)),xp:d.builds?.[id]?.xp||0}}
function assignPoints(d,id,a){if(!d.owned.includes(id)||!combatReady(id))return false;const b=creatureBuild(d,id);if(!Array.isArray(a)||a.length!==6||a.some(v=>!Number.isInteger(v)||v<0)||a.reduce((n,v)=>n+v,0)>20+b.quality*2+2*(b.level-1))return false;d.builds[id]={xp:b.xp,alloc:a.slice()};return true}
function grantBattleXP(d,ids,points){for(const id of new Set(ids)){if(!d.owned.includes(id)||!combatReady(id))continue;const b=creatureBuild(d,id);d.builds[id]={xp:Math.min(4900,b.xp+points),alloc:b.alloc}}}
function setAppearance(d,id){if(!appearanceOwned(d).includes(id))return false;d.appearance=id;return true}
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
function questValue(d,key){if(key==='stage')return journeyTotal(d);if(key==='owned')return d.owned.length;if(key==='totalWins')return d.wins;if(key==='legendary')return d.owned.filter(id=>d.qualities[id]==='legendary').length;if(key==='dailyDone')return QUESTS.filter(q=>q.daily&&q.id!=='dailyFull'&&q.req.every(([k,t])=>questValue(d,k)>=t)).length;return d.daily[key]||0}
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
// Journey progress is cumulative; legacy saves only had stageCleared (0–20).
function journeyTotal(d){const legacy=Number.isFinite(d?.stageCleared)?Math.max(0,Math.min(20,Math.floor(d.stageCleared))):0;return Number.isSafeInteger(d?.journeyClearedTotal)&&d.journeyClearedTotal>=0?Math.max(legacy,d.journeyClearedTotal):legacy}
function journeyRound(d){return Math.floor(journeyTotal(d)/20)+1}
// Fixed seeded Fisher-Yates pools make each draw random-looking but repeatable on reload.
// Windows of 16/4 shift by 16/4, so adjacent rounds have the maximum number of new IDs.
// The offset also guarantees a different ID at every same-category stage position.
function journeyShuffle(start,seed){const a=Array.from({length:25},(_,i)=>i+start);let x=seed>>>0;for(let i=a.length-1;i>0;i--){x^=x<<13;x^=x>>>17;x^=x<<5;const j=(x>>>0)%(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
const journeyOrdinaryPool=journeyShuffle(55,0x6a09e667),journeyElitePool=journeyShuffle(80,0xbb67ae85);
function journeyPortraits(round){const offset=(Math.max(1,Math.floor(Number(round)||1))-1)%25;let a=offset*16,b=offset*4;return Array.from({length:20},(_,i)=>(i+1)%5===0?journeyElitePool[b++%25]:journeyOrdinaryPool[a++%25])}

const journeyKinds=['tank','fighter','heal','mage','support','mage','tank','heal','support','fighter','support','tank','fighter','mage','heal','tank','fighter','heal','support','mage','fighter','heal','tank','support','mage'],journeyEliteKinds=['tank','fighter','heal','mage','support'];
function journeyKind(id){return isElite(id)?journeyEliteKinds[(id-80)%5]:journeyKinds[id-55]}
function journeyAverage(d,party){const ids=Array.isArray(party)&&party.length===5?party:d.owned.slice(0,5);return ids.length?ids.reduce((n,id)=>n+creatureLevel(d,id),0)/ids.length:1}
function journeyReward(d,stage,round,party){const average=journeyAverage(d,party),elite=stage%5===0,segment=Math.floor((stage-1)/5),rise=Math.min(5,Math.max(0,round-1));return {xp:Math.min(elite?65:45,(elite?35+segment*3+Math.floor((average-1)/10)*3:20+segment*2+Math.floor((average-1)/8)*2)+rise),coins:elite?32:12}}
function journeyEncounter(d,party,stage,round=journeyRound(d)){if(!Number.isInteger(stage)||stage<1||stage>20||!Number.isSafeInteger(round)||round<1)return null;
 const leader=journeyPortraits(round)[stage-1],elite=stage%5===0,roles=['mage','heal','tank','fighter','support'],kind=journeyKind(leader),team=new Map([[kind,leader]]),seed=(Math.imul(round,2654435761)^Math.imul(stage,2246822519))>>>0;
 const choose=(pool,k)=>{let a=pool.filter(id=>journeyKind(id)===k&&![...team.values()].includes(id));return a[(seed+Math.imul(roles.indexOf(k)+1,2654435761)>>>0)%a.length]};
 if(elite&&stage>=15){let extra=['tank','fighter','mage'].filter(k=>k!==kind)[seed%(['tank','fighter','mage'].filter(k=>k!==kind).length)];team.set(extra,choose(journeyElitePool,extra))}
 for(const k of roles)if(!team.has(k))team.set(k,choose(journeyOrdinaryPool,k));
 const average=journeyAverage(d,party),seg=Math.floor((stage-1)/5),rise=Math.min(3,Math.max(0,round-1)),level=Math.max(1,Math.min(50,Math.round(average)+(elite&&stage===20?1:seg===3?0:seg===2?-1:-2)));
 const ease=Math.min(0.11,seg*.026+rise*.013);
 const members=roles.map(k=>{let id=team.get(k),isBoss=id===leader&&elite,rare=isElite(id);return {id,profile:{level,quality:rare?2:0,alloc:[0,0,0,0,0,0],encounter:true,hpScale:.76+ease+(isBoss?.08:rare?.035:0),atkScale:.70+ease+(isBoss?.07:rare?.03:0),healScale:.62+ease,defScale:.84,resourceScale:.86}}});
 return {leader,stage,round,average,level,members,reward:journeyReward(d,stage,round,party)}
}
function clearJourney(d,stage,round=journeyRound(d),party=null,rng=Math.random){const total=journeyTotal(d);if(!Number.isInteger(stage)||round!==journeyRound(d)||stage!==total%20+1||total>=Number.MAX_SAFE_INTEGER)return null;const r=journeyReward(d,stage,round,party);d.xp+=r.xp;d.coins+=r.coins;d.wins++;recordDaily(d,'wins');d.journeyClearedTotal=total+1;d.stageCleared=d.journeyClearedTotal%20;const elite=stage%5===0,loot=rollEggLoot(d,elite?.22:.12,elite?.08:.02,rng);return {...r,items:loot?[loot]:[],first:true,boss:elite,stage,round,total:d.journeyClearedTotal,nextRound:stage===20}}


/* Idle harvest is an accounting snapshot, never a second reward grant. */
const idleInt=n=>Number.isSafeInteger(n)&&n>=0?n:0;
function idleEntry(raw){
 if(!raw||typeof raw!=='object')return null;
 const id=typeof raw.id==='string'||typeof raw.id==='number'?String(raw.id).trim().slice(0,80):'',count=idleInt(raw.count);
 if(!id||!count)return null;
 const name={};if(typeof raw.name==='string'&&raw.name.trim())name.en=raw.name.trim().slice(0,100);
 else if(raw.name&&typeof raw.name==='object')for(const l of ['en','zh','ja','ko'])if(typeof raw.name[l]==='string'&&raw.name[l].trim())name[l]=raw.name[l].trim().slice(0,100);
 return {id,count,name};
}
function blankIdleHarvest(startedAt){return {startedAt,endedAt:0,xp:0,coins:0,items:[]}}
function normalizeIdleHarvest(raw,idleSince){
 if(!raw||typeof raw!=='object'||!idleInt(raw.startedAt)||(idleSince?raw.startedAt>idleSince||raw.endedAt:!idleInt(raw.endedAt)||raw.endedAt<raw.startedAt))return idleSince?blankIdleHarvest(idleSince):null;
 const h={startedAt:idleInt(raw.startedAt),endedAt:idleSince?0:idleInt(raw.endedAt),xp:idleInt(raw.xp),coins:idleInt(raw.coins),items:[]};
 if(Array.isArray(raw.items))for(const item of raw.items){const q=idleEntry(item);if(!q)continue;const old=h.items.find(x=>x.id===q.id);if(old)old.count=Math.min(Number.MAX_SAFE_INTEGER,old.count+q.count);else if(h.items.length<300)h.items.push(q)}
 return h;
}
function idleHarvestReport(d){return normalizeIdleHarvest(d.idleHarvest,d.idleSince)}
function ensureIdleHarvest(d){
 if(!d.idleSince)return null;
 if(!d.idleHarvest||d.idleHarvest.endedAt||!idleInt(d.idleHarvest.startedAt)||d.idleHarvest.startedAt>d.idleSince)d.idleHarvest=blankIdleHarvest(d.idleSince);
 return d.idleHarvest;
}
// Future weapon logic calls this only after a real item enters the inventory.
function recordIdleItem(d,item,count=1){
 const h=ensureIdleHarvest(d),q=idleEntry({...item,count});if(!h||!q)return false;
 const old=h.items.find(x=>x.id===q.id);
 if(old){old.count=Math.min(Number.MAX_SAFE_INTEGER,old.count+q.count);Object.assign(old.name,q.name)}
 else{if(h.items.length>=300)return false;h.items.push(q)}
 return true;
}
function startIdle(d,now=Date.now()){
 if(!d.idleSince){d.idleSince=Math.max(1,Math.floor(now));d.idleHarvest=blankIdleHarvest(d.idleSince)}else ensureIdleHarvest(d);
 return d.idleSince;
}
function settleIdle(d,now=Date.now(),rng=Math.random){
 if(!d.idleSince||now<=d.idleSince)return {xp:0,coins:0};
 const h=ensureIdleHarvest(d),periods=Math.floor(Math.min(now-d.idleSince,8*3600000)/5000);if(!periods)return {xp:0,coins:0};
 const xp=periods*2,coins=periods;d.xp+=xp;d.coins+=coins;h.xp+=xp;h.coins+=coins;
 const midnight=new Date(now);midnight.setHours(0,0,0,0);recordDaily(d,'idle',Math.min(periods*5,Math.max(0,Math.floor((now-midnight.getTime())/1000))),now);
 settleIdleWeaponDrops(d,periods,rng);settleIdleEggDrops(d,periods,rng);d.idleSince=now-Math.max(0,(now-d.idleSince)%5000);return {xp,coins};
}
function stopIdle(d,now=Date.now()){
 if(!d.idleSince)return idleHarvestReport(d);
 const h=ensureIdleHarvest(d);settleIdle(d,now);h.endedAt=Math.max(h.startedAt,d.idleSince,Math.floor(now));d.idleSince=0;
 return idleHarvestReport(d);
}
function buyGem(d,id){const gem=GEMS.find(g=>g.id===id);if(!gem||d.coins<gem.price)return false;d.coins-=gem.price;d.gems[id]=(d.gems[id]||0)+1;return true}
const api={VERSION,FORMS,activeForm,setForm,formStats,ALL,GEMS,isOrdinary,isElite,isTrainable,isNative,qualityMin,qualityMax,canAscendBeyondLegend,tribeIndex,combatReady,fresh,normalize,grantBirth,finishBirth,applyTrialGift,qualityIndex,creatureLevel,creatureBuild,assignPoints,grantBattleXP,setAppearance,lv,dayKey,resetDaily,recordDaily,questList,claimQuest,findEgg,eggQuality,hatch,INCUBATION_MS,startIncubation,claimIncubation,accelerationCost,accelerateIncubation,fight,journeyTotal,journeyRound,journeyPortraits,journeyKind,journeyAverage,journeyReward,journeyEncounter,clearJourney,startIdle,settleIdle,stopIdle,idleHarvestReport,recordIdleItem,buyGem,WEAPON_TRIBES,WEAPON_ROLES,WEAPON_GRADES,WEAPONS,weaponById,weaponName,weaponCount,weaponCompatible,grantWeapon,buyWeapon,BAG_CATEGORIES,bagSummary,GUARDIANS,guardianById,guardianName,guardianCount,buyGuardian,SPECIAL_SPECIES,specialSpecies,specialSpeciesName,SACRED_LOGIN_TARGET,recordSacredLogin,sacredActivityProgress,claimSacredEgg,hatchSacredEgg,specialOwned,appearanceOwned};if(typeof module!=='undefined')module.exports=api;else g.CityState=api;
})(typeof window==='undefined'?globalThis:window);
