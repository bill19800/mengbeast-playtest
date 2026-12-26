
;/* city-state.js */
(function(g){'use strict';
const VERSION=2, ALL=Array.from({length:80},(_,i)=>i+25), GEMS=[{id:'ruby',price:30},{id:'jade',price:30},{id:'pearl',price:30},{id:'amber',price:50},{id:'amethyst',price:50}];
const isOrdinary=id=>Number.isInteger(id)&&id>=55&&id<=79,isFixedLegendary=id=>id===90,isElite=id=>Number.isInteger(id)&&id>=80&&id<=104&&!isFixedLegendary(id),isTrainable=id=>isOrdinary(id)||isElite(id)||isFixedLegendary(id),isNative=id=>Number.isInteger(id)&&id>=25&&id<=54,isLegendarySpecies=id=>isNative(id)||isFixedLegendary(id),tribeIndex=id=>isFixedLegendary(id)?2:isElite(id)?Math.floor((id-80)/5):isOrdinary(id)?Math.floor((id-55)/5):isNative(id)?Math.floor((id-25)/6):-1,combatReady=id=>id>=25&&id<=30||id===32||id===47||isTrainable(id),qualityMin=id=>isFixedLegendary(id)?3:isElite(id)?2:0,qualityMax=id=>isOrdinary(id)?2:3,canAscendBeyondLegend=id=>isNative(id);

/* Five tribe-specific families; stable IDs are grade-tribe-role. No battle stats yet. */
const FEATURES=Object.freeze({guardians:false,weapons:false,sacred:false});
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
 if(!FEATURES.weapons)return false;
 const w=weaponById(id);if(!w||!Number.isSafeInteger(count)||count<1)return false;
 const owned=weaponCount(d,id);if(count>99999-owned)return false;
 if(!d.weaponInventory||typeof d.weaponInventory!=='object')d.weaponInventory={};
 d.weaponInventory[id]=owned+count;return true;
}
function buyWeapon(d,id){
 if(!FEATURES.weapons)return null;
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
 if(!FEATURES.sacred)return false;
 if(!Number.isFinite(now))return false;const a=d.sacredActivity||(d.sacredActivity={days:[],claimed:false}),day=dayKey(now);
 if(a.days.length>=SACRED_LOGIN_TARGET||a.days.includes(day))return false;a.days.push(day);a.days.sort();return true;
}
function sacredActivityProgress(d){const a=d.sacredActivity||{days:[],claimed:false};return {days:Math.min(SACRED_LOGIN_TARGET,a.days.length),target:SACRED_LOGIN_TARGET,claimed:a.claimed===true,ready:FEATURES.sacred&&a.days.length>=SACRED_LOGIN_TARGET&&!a.claimed,eggs:d.sacredEggs||0}}
function claimSacredEgg(d){
 if(!FEATURES.sacred)return false;
 const p=sacredActivityProgress(d);if(!p.ready||p.claimed||d.sacredEggs>0||d.specialOwned?.length)return false;
 d.sacredActivity.claimed=true;d.sacredEggs=1;return true;
}
function hatchSacredEgg(d,rng=Math.random){
 if(!FEATURES.sacred)return null;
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
 if(!FEATURES.guardians)return null;
 const def=guardianById(id);if(!def||guardianCount(d,id)>0||!Number.isFinite(d.coins)||d.coins<def.price)return null;
 if(!d.spiritInventory||typeof d.spiritInventory!=='object')d.spiritInventory={};
 d.coins-=def.price;d.spiritInventory[id]=1;return {id,price:def.price,count:1};
}
const IDLE_DROP_PERIODS=24,IDLE_DROP_CHANCE=.18,IDLE_DROP_PITY=5;
function settleIdleWeaponDrops(d,periods,rng=Math.random){
 if(!FEATURES.weapons)return;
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

const FORMS=Object.freeze({25:Object.freeze({id:"crystal-resonance",hp:1.05,matk:1.08,regen:1.08,treeRoot:3.4,treeRadius:270})});
function activeForm(d,id){const f=FORMS[id];return f&&d.owned?.includes(id)&&(d.forms?.[id]===f.id||d.formBreakthroughs?.[id]===f.id)?f:null}
function setForm(d,id,on){return on===true&&!!activeForm(d,id)}
function activeBreakthrough(d,id){return d.owned?.includes(id)&&d.formBreakthroughs?.[id]===FORMS[id]?.id?FORMS[id]:null}
function canBreakthrough(d,id){return !!(FORMS[id]&&d.owned?.includes(id)&&qualityIndex(d,id)===3&&activeForm(d,id)&&!activeBreakthrough(d,id))}
function breakthroughForm(d,id){if(!canBreakthrough(d,id))return false;d.formBreakthroughs ||= {};d.formBreakthroughs[id]=FORMS[id].id;return true}
function formStats(b,f){return f?{...b,hp:Math.round(b.hp*f.hp),matk:b.matk*f.matk,regen:b.regen*f.regen}:b}
function fresh(){return {v:VERSION,formQuestRevision:0,formQuests:{},formUnlocks:{},petVersion:1,petIndividuals:{},appearanceInstance:"p-25",trialGift20261225:false,wechatCoinGiftL114:false,birth:null,coins:120,exchangePoints:0,specialPoints:0,xp:0,wins:0,owned:ALL.slice(0,6),appearance:25,qualities:{},builds:{},forms:{},formBreakthroughs:{},stageCleared:0,journeyClearedTotal:0,daily:{day:dayKey(),wins:0,search:0,hatch:0,idle:0,claimed:[]},questClaims:[],eggs:{normal:0,rare:0,legendary:0},sacredActivity:{days:[],claimed:false},sacredEggs:0,specialOwned:[],incubation:{},gems:{},weaponInventory:{},spiritInventory:{},materialInventory:{},questInventory:{},idleEggTicks:0,idleDropTicks:0,idleDropMisses:0,idleSince:0,idlePet:null,idleRevision:0,idleHarvest:null,searches:0,rareFound:0}}
function normalize(x){if(!x||x.v!==VERSION)return fresh();const d=fresh();const standard=standardMarker(x.standardRoster);if(standard)d.standardRoster=standard;if(x.levelCorrectionL128===true)d.levelCorrectionL128=true;const reset=resetMarker(x.ownedLevelReset);if(reset)d.ownedLevelReset=reset;d.trialGift20261225=x.trialGift20261225===true;d.wechatCoinGiftL114=x.wechatCoinGiftL114===true;for(const k of ['coins','exchangePoints','specialPoints','xp','wins','searches','rareFound','idleSince'])if(Number.isFinite(x[k])&&x[k]>=0)d[k]=Math.floor(x[k]);if(Array.isArray(x.owned))d.owned=[...new Set(x.owned.filter(n=>ALL.includes(n)))];for(const id of d.owned){const v=x.qualities?.[id];if(isFixedLegendary(id))d.qualities[id]='legendary';else if(isElite(id))d.qualities[id]=v==='legendary'?'legendary':'elite';else if(['common','fine','elite','legendary'].includes(v))d.qualities[id]=isOrdinary(id)&&v==='legendary'?'elite':v}d.sacredActivity=normalizeSacredActivity(x.sacredActivity);d.specialOwned=Array.isArray(x.specialOwned)?[...new Set(x.specialOwned.filter(id=>!!specialSpecies(id)))].slice(0,1):[];normalizeCreatureBuilds(d,x.builds);d.sacredEggs=x.sacredEggs===1&&!d.specialOwned.length?1:0;if(d.sacredEggs||d.specialOwned.length)d.sacredActivity.claimed=true;d.appearance=appearanceOwned(d).includes(x.appearance)?x.appearance:(d.owned[0]||null);d.journeyClearedTotal=journeyTotal(x);normalizeJourneyModes(d,x);for(const k of ['normal','rare','legendary'])if(Number.isFinite(x.eggs?.[k])&&x.eggs[k]>=0)d.eggs[k]=Math.floor(x.eggs[k]);for(const k of ['normal','rare','legendary'])if(Number.isFinite(x.incubation?.[k])&&x.incubation[k]>0)d.incubation[k]=Math.floor(x.incubation[k]);for(const gem of GEMS)if(Number.isFinite(x.gems?.[gem.id])&&x.gems[gem.id]>=0)d.gems[gem.id]=Math.floor(x.gems[gem.id]);if(x.daily?.day===dayKey()){for(const k of ['wins','search','hatch','idle'])if(Number.isFinite(x.daily[k])&&x.daily[k]>=0)d.daily[k]=Math.floor(x.daily[k]);if(Array.isArray(x.daily.claimed))d.daily.claimed=[...new Set(x.daily.claimed.filter(k=>QUESTS.some(q=>q.daily&&q.id===k)))]}
 if(x.birth&&x.birth.status==='pending')d.birth={status:'pending',mode:x.birth.mode==='welcome'?'welcome':'new'};
 else if(x.birth&&['revealed','complete'].includes(x.birth.status)&&Number.isInteger(x.birth.tribe)&&x.birth.tribe>=0&&x.birth.tribe<5){
  const b=x.birth,base=25+6*b.tribe,team=[b.legend,...(Array.isArray(b.companions)?b.companions:[])],mode=b.mode==='welcome'?'welcome':'new',size=mode==='welcome'?1:5;
  if(team.length===size&&new Set(team).size===size&&team.every((id,i)=>Number.isInteger(id)&&((id>=base&&id<base+6)||(i===0&&isFixedLegendary(id)&&tribeIndex(id)===b.tribe))&&(d.owned.includes(id)||standard&&b.status==='complete'))&&(d.qualities[b.legend]==='legendary'||standard&&b.status==='complete'))d.birth={status:b.status,mode,tribe:b.tribe,legend:b.legend,companions:team.slice(1),extraEgg:b.extraEgg===true&&mode==='welcome'};
 }
 for(const id of d.owned){if(!FORMS[id])continue;if(x.forms?.[id]===FORMS[id].id)d.forms[id]=FORMS[id].id;const legacy=!Object.prototype.hasOwnProperty.call(x,"formBreakthroughs");if((legacy?x.forms?.[id]:x.formBreakthroughs?.[id])===FORMS[id].id){d.formBreakthroughs[id]=FORMS[id].id;d.forms[id]=FORMS[id].id;}}d.idleHarvest=normalizeIdleHarvest(x.idleHarvest,d.idleSince);d.idleRevision=idleInt(x.idleRevision);d.weaponInventory=normalizeWeaponInventory(x.weaponInventory);d.spiritInventory=normalizeBagCounts(x.spiritInventory);d.materialInventory=normalizeBagCounts(x.materialInventory);d.questInventory=normalizeBagCounts(x.questInventory);d.idleEggTicks=Math.max(0,Math.min(IDLE_EGG_PERIODS-1,idleInt(x.idleEggTicks)));d.idleDropTicks=Math.max(0,Math.min(IDLE_DROP_PERIODS-1,idleInt(x.idleDropTicks)));d.idleDropMisses=Math.max(0,Math.min(IDLE_DROP_PITY-1,idleInt(x.idleDropMisses)));if(Array.isArray(x.questClaims))d.questClaims=[...new Set(x.questClaims.filter(k=>QUESTS.some(q=>!q.daily&&q.id===k)))];normalizeIndividuals(d,x);normalizeFormProgress(d,x);d.idlePet=normalizeIdlePet(x.idlePet,d);return d}
// Pending local saves receive exactly one birth or returning-player gift.
function grantBirth(d,tribe,rng=Math.random){
 if(d.birth?.status!=='pending'||!Number.isInteger(tribe)||tribe<0||tribe>=5)return null;
 const base=25+tribe*6,pool=Array.from({length:6},(_,i)=>base+i),legendPool=[...pool,...ALL.filter(id=>isFixedLegendary(id)&&tribeIndex(id)===tribe)],mode=d.birth.mode==='welcome'?'welcome':'new';
 const index=list=>Math.max(0,Math.min(list.length-1,Math.floor(rng()*list.length)));
 if(mode==='welcome'){
  // Never replace a returning player's collection, level, points, team or appearance.
  // Prefer a new Legendary (new creature or upgrade); if this tribe is already
  // entirely Legendary, award one Legendary egg instead of downgrading or faking a new pet.
  const candidates=legendPool.filter(id=>!d.owned.includes(id)||qualityIndex(d,id)!==3);
  const extraEgg=candidates.length===0,choices=extraEgg?legendPool:candidates,legend=choices[index(choices)];
  if(extraEgg)d.eggs.legendary++;else{if(!d.owned.includes(legend))d.owned.push(legend);d.qualities[legend]='legendary'}
  d.birth={status:'revealed',mode,tribe,legend,companions:[],extraEgg};return d.birth;
 }
 function take(){return pool.splice(index(pool),1)[0]}
 const legend=legendPool[index(legendPool)],slot=pool.indexOf(legend);if(slot>=0)pool.splice(slot,1);const companions=Array.from({length:4},()=>take());
 d.owned=[legend,...companions];d.qualities={[legend]:'legendary'};for(const id of companions)d.qualities[id]='common';d.builds={};d.appearance=legend;d.appearanceInstance=primaryIndividual(legend);
 d.birth={status:'revealed',mode,tribe,legend,companions,extraEgg:false};return d.birth;
}
function finishBirth(d){if(d.birth?.status!=='revealed')return false;d.birth.status='complete';return true}
function applyTrialGift(d){if(d.trialGift20261225)return false;d.exchangePoints+=10000;d.eggs.legendary+=1000;d.trialGift20261225=true;return true}
function qualityIndex(d,id){return specialSpecies(id)?3:Math.min(qualityMax(id),Math.max(qualityMin(id),['common','fine','elite','legendary'].indexOf(d.qualities?.[id])))}
const QUALITY_LEVEL_LIMITS=Object.freeze([80,90,100,Infinity]);
const SAFE_PET_XP=Number.MAX_SAFE_INTEGER;
const cleanPetXP=x=>Number.isFinite(Number(x))?Math.max(0,Math.min(SAFE_PET_XP,Math.floor(Number(x)))):0;
function qualityLevelCap(q){return QUALITY_LEVEL_LIMITS[Math.max(0,Math.min(3,Math.floor(Number(q)||0)))]}
function xpForLevel(level){const L=Math.max(1,Math.floor(Number(level)||1));if(L<=100)return (L-1)*100;const k=L-100;return 9900+100*k+5*k*(k+1)}
function levelFromXP(value){const xp=cleanPetXP(value);if(xp<9900)return 1+Math.floor(xp/100);let k=Math.max(0,Math.floor((Math.sqrt(11025+20*(xp-9900))-105)/10));while(k>0&&xpForLevel(100+k)>xp)k--;while(xpForLevel(101+k)<=xp)k++;return 100+k}
function levelForQuality(q,level){return Math.max(1,Math.min(qualityLevelCap(q),levelFromXP(SAFE_PET_XP),Math.floor(Number(level)||1)))}
function levelGrowth(level){const L=Math.max(1,Math.floor(Number(level)||1));return L<=100?L-1:99+60*Math.log1p((L-100)/60)}
function freePointBudget(q,level){return 20+Math.max(0,Math.min(3,Math.floor(Number(q)||0)))*2+Math.floor(2*levelGrowth(levelForQuality(q,level))+1e-8)}
function effectiveTier(d,id){if(specialSpecies(id))return 'sacred';const q=qualityIndex(d,id);return q===3&&activeBreakthrough(d,id)?'sacred-transcendence':['common','fine','elite','legendary'][q]}
function isSacredTranscended(d,id){return effectiveTier(d,id)==='sacred-transcendence'}
function creatureLevelCap(d,id){const tier=effectiveTier(d,id);return tier==='sacred'||tier==='sacred-transcendence'?Infinity:qualityLevelCap(qualityIndex(d,id))}
function creatureXP(d,id,value=d.builds?.[id]?.xp){const cap=creatureLevelCap(d,id);return Math.min(cleanPetXP(value),Number.isFinite(cap)?xpForLevel(cap):SAFE_PET_XP)}
function creatureLevel(d,id){return Math.min(creatureLevelCap(d,id),levelFromXP(creatureXP(d,id)))}
function levelStage(level){return Math.max(1,Math.ceil(level/20))}
function creatureProgress(d,id){const level=creatureLevel(d,id),cap=creatureLevelCap(d,id),xp=creatureXP(d,id),capped=Number.isFinite(cap)&&level>=cap;return {level,cap,xp,capped,effectiveTier:effectiveTier(d,id),transcended:isSacredTranscended(d,id),stage:levelStage(level),xpIntoLevel:capped?0:xp-xpForLevel(level),xpNeeded:capped?0:xpForLevel(level+1)-xpForLevel(level)}}
function validAlloc(a,budget){let left=budget;return Array.from({length:6},(_,i)=>{const n=Math.max(0,Math.min(left,Math.floor(Number(a?.[i])||0)));left-=n;return n})}
/* L123 one-off owned five-tribe level reset; a small checkpoint protects stale tabs. */
const OWNED_LEVEL_RESET_CAMPAIGN='L123-owned-level-reset-v1',OWNER_LEVEL_RESET_AUTOMATIC=true,OWNED_LEVEL_RESET_KEY='mengbeast-owned-level-reset-L123-v1';
function resetKeySpecies(key){if(typeof key!=='string')return 0;const m=/^(?:p-|i-)(\d+)(?:-[a-z0-9-]+)?$/i.exec(key);if(!m)return 0;const id=+m[1];return ALL.includes(id)&&(key==='p-'+id||key.startsWith('i-'+id+'-'))?id:0}
function resetMarker(raw){if(!raw||raw.campaign!==OWNED_LEVEL_RESET_CAMPAIGN||typeof raw.epoch!=='string'||!/^[a-z0-9-]{8,100}$/i.test(raw.epoch)||!Number.isSafeInteger(raw.seq)||raw.seq<0||!Array.isArray(raw.targets)||raw.targets.some(k=>!resetKeySpecies(k)))return null;return {campaign:OWNED_LEVEL_RESET_CAMPAIGN,epoch:raw.epoch,seq:raw.seq,targets:[...new Set(raw.targets)]}}
function resetTarget(d,key){return !!(d.standardRoster?.targets?.includes(key)||d.ownedLevelReset?.targets?.includes(key))}
function rawResetAlloc(a){return Array.from({length:6},(_,i)=>Math.max(0,Math.min(Number.MAX_SAFE_INTEGER,Math.floor(Number(a?.[i])||0))))}
function getResetCheckpoint(storage){let raw;try{raw=storage.getItem(OWNED_LEVEL_RESET_KEY);if(raw==null)return {present:false,cp:null};const x=JSON.parse(raw),m=resetMarker({campaign:x.campaign,epoch:x.epoch,seq:x.seq,targets:Object.keys(x.targets||{})});if(!m||!x.targets||Array.isArray(x.targets))return {present:true,cp:null};const targets={};for(const k of m.targets){const t=x.targets[k],id=resetKeySpecies(k);if(!t||t.id!==id||!Number.isSafeInteger(t.xp)||t.xp<0||!Number.isSafeInteger(t.oldXP)||t.oldXP<0||!Number.isSafeInteger(t.oldLevel)||t.oldLevel<1)return {present:true,cp:null};targets[k]={id,oldXP:t.oldXP,oldLevel:t.oldLevel,xp:t.xp}}return {present:true,cp:{campaign:m.campaign,epoch:m.epoch,seq:m.seq,targets}}}catch{return {present:raw!=null,cp:null}}}
function checkpointMarker(cp){return {campaign:cp.campaign,epoch:cp.epoch,seq:cp.seq,targets:Object.keys(cp.targets)}}
function resetJSON(storage,key){try{return JSON.parse(storage.getItem(key)||'null')}catch{return null}}
function resetRawRecord(x,archive,key){const id=resetKeySpecies(key);return key==='p-'+id?x?.builds?.[id]:(x?.petIndividuals?.[key]||archive?.[key])}
function resetRecord(d,key){const id=resetKeySpecies(key);return key==='p-'+id?d.builds?.[id]:d.petIndividuals?.[key]}
function resetCurrentXP(d,key){const id=resetKeySpecies(key),r=resetRecord(d,key);return key==='p-'+id?creatureXP(d,id,r?.xp):cleanPetXP(r?.xp)}
function setResetXP(d,key,xp,raw=null,bump=false){const id=resetKeySpecies(key);if(!id||!validIndividual(d,id,key))return false;const rec=resetRecord(d,key);if(key==='p-'+id){if(!rec&&!raw&&!xp)return true;d.builds||={};d.builds[id]={...(rec||{}),xp:creatureXP(d,id,xp),alloc:rawResetAlloc(raw?.alloc??rec?.alloc)}}
 else if(rec){const next={...rec,xp:cleanPetXP(xp),alloc:rawResetAlloc(raw?.alloc??rec.alloc)};if(bump)next.rev=Math.max(Date.now(),(rec.rev||0)+1);d.petIndividuals[key]=next}return true}
function resetTargets(d){const out=[];for(const id of [...new Set(d.owned||[])])if(ALL.includes(id))for(const key of individualKeys(d,id)){if(!validIndividual(d,id,key))continue;const v=individualView(d,id,key),p=creatureProgress(v,id);out.push({id,key,level:p.level,xp:p.xp})}return out}
function resetSummary(cp,applied=false,reason=null){const targets=cp?Object.entries(cp.targets).map(([key,t])=>({id:t.id,key,level:t.oldLevel,xp:t.oldXP})):[];return {eligible:!cp&&!reason,applied:!!applied,alreadyApplied:!!cp&&!applied,epoch:cp?.epoch||null,targets,count:targets.length,changedCount:targets.filter(t=>t.xp>0||t.level>1).length,reason}}
function checkpointFromMarker(d,m,x,archive){const targets={};for(const key of m.targets){const id=resetKeySpecies(key);if(!validIndividual(d,id,key))continue;const raw=resetRawRecord(x,archive,key),xp=key==='p-'+id?creatureXP(d,id,raw?.xp):cleanPetXP(raw?.xp);targets[key]={id,oldLevel:levelFromXP(xp),oldXP:xp,xp}}return {campaign:m.campaign,epoch:m.epoch,seq:m.seq,targets}}
function syncResetRaw(storage,key,x,d,cp){
 const archive=resetJSON(storage,PET_ARCHIVE),before=JSON.stringify(x),oldArchive=JSON.stringify(archive);
 x.ownedLevelReset=checkpointMarker(cp);
 for(const [k,t] of Object.entries(cp.targets)){if(!validIndividual(d,t.id,k))continue;const r=resetRecord(d,k);if(k==='p-'+t.id){if(x.builds?.[t.id])x.builds[t.id].xp=t.xp}else{
   if(x.petIndividuals?.[k]){x.petIndividuals[k].xp=t.xp;if(Number.isFinite(r?.rev))x.petIndividuals[k].rev=Math.max(x.petIndividuals[k].rev||0,r.rev)}
   if(archive?.[k]){archive[k].xp=t.xp;if(Number.isFinite(r?.rev))archive[k].rev=Math.max(archive[k].rev||0,r.rev)}
 }}
 if(JSON.stringify(x)!==before)storage.setItem(key,JSON.stringify(x));
 if(archive&&JSON.stringify(archive)!==oldArchive)storage.setItem(PET_ARCHIVE,JSON.stringify(archive));
}
function refreshResetBaseline(d){Object.defineProperty(d,'_petBaseline',{value:JSON.stringify([d.qualities,d.builds,d.forms,d.formBreakthroughs,d.appearance,d.appearanceInstance]),writable:true,configurable:true,enumerable:false});return d}
function startOwnedReset(storage,key,d,x,empty=false){const latestRaw=resetJSON(storage,key),existing=getResetCheckpoint(storage),latestMarker=resetMarker(latestRaw?.ownedLevelReset);if(existing.cp||latestMarker){reconcileOwnedReset(storage,key,d,latestRaw);return {cp:getResetCheckpoint(storage).cp||checkpointFromMarker(d,latestMarker,latestRaw,resetJSON(storage,PET_ARCHIVE)),applied:false}}if((existing.present&&!existing.cp)||(latestRaw?.ownedLevelReset&&!latestMarker))throw Object.assign(Error('Invalid level-reset marker'),{code:'LEVEL_RESET_STALE'});const archive=resetJSON(storage,PET_ARCHIVE),targets={};for(const t of empty?[]:resetTargets(d)){targets[t.key]={id:t.id,oldXP:t.xp,oldLevel:t.level,xp:0}}
 const cp={campaign:OWNED_LEVEL_RESET_CAMPAIGN,epoch:OWNED_LEVEL_RESET_CAMPAIGN+'-epoch',seq:0,targets};
 // Checkpoint first: interruption before main/side archive update is recoverable.
 storage.setItem(OWNED_LEVEL_RESET_KEY,JSON.stringify(cp));d.ownedLevelReset=checkpointMarker(cp);
 for(const k of Object.keys(targets))setResetXP(d,k,0,resetRawRecord(x,archive,k),true);
 syncResetRaw(storage,key,x,d,cp);refreshResetBaseline(d);return {cp,applied:true}}
function reconcileOwnedReset(storage,key,d,x,skipWrites=false){
 if(!x||x.v!==VERSION)return d;
 let record=getResetCheckpoint(storage),marker=resetMarker(x.ownedLevelReset),cp=record.cp,archive=resetJSON(storage,PET_ARCHIVE),dirty=false;
 if((record.present&&!cp)||(x.ownedLevelReset&&!marker&&!cp))return d; // fail closed: no repeat on damaged marker
 if(!cp&&marker){cp=checkpointFromMarker(d,marker,x,archive);dirty=true}
 if(!cp){if(OWNER_LEVEL_RESET_AUTOMATIC&&!skipWrites){const newBirth=x.birth?.mode==='new'&&['pending','revealed'].includes(x.birth?.status);if(newBirth||Array.isArray(x.owned))startOwnedReset(storage,key,d,x,newBirth)}return d}
 if(marker?.epoch===cp.epoch&&marker.seq>cp.seq){cp.seq=marker.seq;for(const [k,t] of Object.entries(cp.targets)){if(!validIndividual(d,t.id,k))continue;const r=resetRawRecord(x,null,k);if(r)t.xp=k==='p-'+t.id?creatureXP(d,t.id,r.xp):cleanPetXP(r.xp)}dirty=true}
 d.ownedLevelReset=checkpointMarker(cp);
 for(const [k,t] of Object.entries(cp.targets))if(validIndividual(d,t.id,k))setResetXP(d,k,t.xp,resetRawRecord(x,archive,k));
 if(!skipWrites){if(dirty)storage.setItem(OWNED_LEVEL_RESET_KEY,JSON.stringify(cp));syncResetRaw(storage,key,x,d,cp)}
 return refreshResetBaseline(d)
}
function previewOwnedLevelReset(storage,key='mengbeast-city-v2-state'){const x=resetJSON(storage,key),r=getResetCheckpoint(storage),m=resetMarker(x?.ownedLevelReset);if(!x||x.v!==VERSION||!Array.isArray(x.owned))return resetSummary(null,false,'No existing player save');if((r.present&&!r.cp)||(x.ownedLevelReset&&!m&&!r.cp))return resetSummary(null,false,'Invalid level-reset marker');if(r.cp)return resetSummary(r.cp,false);const d=loadPersisted(storage,key,true);if(m)return resetSummary(checkpointFromMarker(d,m,x,resetJSON(storage,PET_ARCHIVE)),false);const targets=resetTargets(d);return {eligible:targets.length>0,applied:false,alreadyApplied:false,epoch:null,targets,count:targets.length,changedCount:targets.filter(t=>t.xp>0||t.level>1).length,reason:targets.length?null:'No active five-tribe pets'}}
function applyOwnedLevelResetOnce(storage,key='mengbeast-city-v2-state'){const before=previewOwnedLevelReset(storage,key);if(!before.eligible||before.alreadyApplied)return before;const x=resetJSON(storage,key),d=loadPersisted(storage,key,true),result=startOwnedReset(storage,key,d,x);return resetSummary(result.cp,result.applied)}
function guardOwnedResetWrite(d,latest){const m=latest.ownedLevelReset;if(m&&d.ownedLevelReset?.epoch!==m.epoch)throw Object.assign(Error('Pet level reset completed in another tab; reload'),{code:'LEVEL_RESET_STALE'});}
function prepareOwnedResetCommit(storage,d,latest){const m=latest.ownedLevelReset;if(!m)return null;const cp=getResetCheckpoint(storage).cp;if(!cp||cp.epoch!==m.epoch)throw Object.assign(Error('Level reset checkpoint unavailable; reload'),{code:'LEVEL_RESET_STALE'});for(const [k,t] of Object.entries(cp.targets))if(validIndividual(d,t.id,k)){const xp=Math.max(t.xp,resetCurrentXP(d,k));t.xp=xp;setResetXP(d,k,xp)}cp.seq=Math.max(cp.seq,m.seq)+1;d.ownedLevelReset=checkpointMarker(cp);return cp}
function finishOwnedResetCommit(storage,cp){if(cp)storage.setItem(OWNED_LEVEL_RESET_KEY,JSON.stringify(cp))}

function normalizeCreatureBuilds(d,builds){for(const id of appearanceOwned(d)){const b=builds?.[id];if(!b||typeof b!=='object')continue;const xp=creatureXP(d,id,b.xp),q=qualityIndex(d,id),level=Math.min(creatureLevelCap(d,id),levelFromXP(xp)),a=resetTarget(d,primaryIndividual(id))?rawResetAlloc(b.alloc):validAlloc(b.alloc,specialSpecies(id)?0:freePointBudget(q,level));d.builds[id]={xp,alloc:a}}}
function creatureBuild(d,id){const q=qualityIndex(d,id),p=creatureProgress(d,id);return {visualForm:activePureForm(d,id,d._pureViewKeys?.[id]||primaryIndividual(id))?.id||null,form:activeForm(d,id)?.id||null,breakthrough:activeBreakthrough(d,id)?.id||null,quality:q,...p,alloc:validAlloc(d.builds?.[id]?.alloc,specialSpecies(id)?0:freePointBudget(q,p.level))}}
function assignPoints(d,id,a){if(!d.owned.includes(id)||!combatReady(id))return false;const b=creatureBuild(d,id);if(!Array.isArray(a)||a.length!==6||a.some(v=>!Number.isInteger(v)||v<0)||a.reduce((n,v)=>n+v,0)>freePointBudget(b.quality,b.level))return false;d.builds[id]={xp:b.xp,alloc:a.slice()};return true}
function grantCreatureXP(d,id,points){if(!FEATURES.sacred&&specialSpecies(id))return 0;if(!appearanceOwned(d).includes(id)||!Number.isFinite(points)||points<=0)return 0;const b=creatureBuild(d,id),xp=creatureXP(d,id,Math.min(SAFE_PET_XP,b.xp+Math.floor(points)));if(xp<=b.xp)return 0;d.builds[id]={xp,alloc:resetTarget(d,d._pureViewKeys?.[id]||primaryIndividual(id))?rawResetAlloc(d.builds?.[id]?.alloc):b.alloc};return xp-b.xp}
function battleXPRecipients(d,ids){const valid=[...new Set((Array.isArray(ids)?ids:[]).filter(id=>d.owned.includes(id)&&combatReady(id)))];if(FEATURES.sacred&&valid.length&&specialOwned(d,d.appearance))valid.push(d.appearance);return [...new Set(valid)]}
function grantBattleXP(d,ids,points,instances=null){const recipients=instances?Array.from(new Set([...(ids||[]).filter(id=>d.owned.includes(id)&&combatReady(id)),...Object.keys(instances).map(Number).filter(id=>FEATURES.sacred&&specialOwned(d,id))])):battleXPRecipients(d,ids);return recipients.flatMap(id=>{if(instances&&Object.hasOwn(instances,id)&&!validIndividual(d,id,instances[id]))return [];const key=instances?.[id]||primaryIndividual(id),xp=editIndividual(d,id,key,v=>grantCreatureXP(v,id,points))||0;return xp?[instances?{id,instance:key,xp}:{id,xp}]:[]})}
function setAppearance(d,id,key=primaryIndividual(id)){if(!FEATURES.sacred&&specialSpecies(id))return false;if(!validIndividual(d,id,key))return false;d.appearance=id;d.appearanceInstance=key;return true}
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
function questValue(d,key){if(key==='stage')return journeyTotal(d);if(key==='owned')return d.owned.length;if(key==='totalWins')return d.wins;if(key==='legendary')return d.owned.filter(id=>individualKeys(d,id).some(key=>qualityIndex(individualView(d,id,key),id)===3)).length;if(key==='dailyDone')return QUESTS.filter(q=>q.daily&&q.id!=='dailyFull'&&q.req.every(([k,t])=>questValue(d,k)>=t)).length;return d.daily[key]||0}
function questList(d,now=Date.now()){resetDaily(d,now);return QUESTS.map(q=>{const progress=q.req.map(([key,target])=>({key,target,value:questValue(d,key)})),claimed=(q.daily?d.daily.claimed:d.questClaims).includes(q.id);return {...q,progress,claimed,complete:progress.every(p=>p.value>=p.target)}})}
function claimQuest(d,id,now=Date.now()){const q=questList(d,now).find(v=>v.id===id);if(!q||!q.complete||q.claimed)return null;(q.daily?d.daily.claimed:d.questClaims).push(id);d.exchangePoints+=q.points||0;d.specialPoints+=q.special||0;return {points:q.points||0,special:q.special||0}}
function findEgg(d,rng=Math.random){const rare=rng()<.1;d.eggs[rare?'rare':'normal']++;d.searches++;recordDaily(d,'search');if(rare)d.rareFound++;return rare?'rare':'normal'}
const rarities=['common','fine','elite','legendary'];
function eggQuality(type,roll){if(type==='legendary')return 'legendary';if(type==='rare')return roll<.10?'legendary':'elite';return roll<.20?'fine':'common'}
function hatch(d,type,rng=Math.random){
 if(!['normal','rare','legendary'].includes(type)||!Number.isFinite(d.eggs[type])||d.eggs[type]<1)return null;
 d.eggs[type]--;return resolveHatch(d,type,rng);
}
function resolveHatch(d,type,rng=Math.random,minimum=null){const natural=eggQuality(type,rng()),guaranteed=!!minimum&&rarities.indexOf(natural)<rarities.indexOf(minimum),quality=guaranteed?minimum:natural,pool=ALL.filter(id=>isFixedLegendary(id)?quality==='legendary':type==='legendary'?isLegendarySpecies(id):quality==='legendary'?!isOrdinary(id):quality==='elite'?(type==='normal'?!isElite(id):true):!isElite(id)),choices=pool.filter(id=>!d.owned.includes(id)),promotions=pool.filter(id=>isElite(id)&&d.owned.includes(id)&&quality==='legendary'&&!individualKeys(d,id).some(key=>qualityIndex(individualView(d,id,key),id)===3)),list=promotions.length&&type==='rare'?promotions:choices.length?choices:pool;
 const id=list[Math.min(list.length-1,Math.floor(rng()*list.length))],newly=!d.owned.includes(id),old=rarities[qualityIndex(d,id)],upgrade=rarities.indexOf(quality)>rarities.indexOf(old);
 if(quality==="legendary"&&!newly){const instance=addIndividual(d,id);if(instance){recordDaily(d,"hatch");return {id,instance,newly:true,newSpecies:false,type,quality,upgrade:false,retained:quality,guaranteed}}}
 if(newly)d.owned.push(id);if(newly||upgrade)d.qualities[id]=quality;recordDaily(d,'hatch');
 return {id,instance:primaryIndividual(id),newly,newSpecies:newly,type,quality,upgrade,retained:d.qualities[id]||'common',guaranteed};
}
const SACRED_TEN_CHANCE=.008;
function canGetSacredBonus(d){return FEATURES.sacred&&!(d.sacredEggs>0||d.specialOwned?.length||d.sacredActivity?.claimed)}
function hatchTen(d,type,rng=Math.random){
 if(!['normal','rare','legendary'].includes(type)||!Number.isFinite(d.eggs[type])||d.eggs[type]<10)return null;
 // Existing incubation has already deducted its own egg. Ten-open uses only remaining stock.
 d.eggs[type]-=10;const results=[],minimum=type==='normal'?'elite':type==='rare'?'legendary':null;
 for(let i=0;i<10;i++){const force=i===9&&minimum&&!results.some(v=>rarities.indexOf(v.quality)>=rarities.indexOf(minimum))?minimum:null;results.push(resolveHatch(d,type,rng,force))}
 let sacredBonus=false,sacredEligible=null;
 if(type==='legendary'){sacredEligible=canGetSacredBonus(d);const rolled=FEATURES.sacred&&rng()<SACRED_TEN_CHANCE;if(rolled&&sacredEligible){d.sacredEggs=1;d.sacredActivity ||= {days:[],claimed:false};d.sacredActivity.claimed=true;sacredBonus=true}}
 return {type,results,sacredBonus,sacredEligible};
}
const INCUBATION_MS={normal:5*60000,rare:30*60000,legendary:120*60000};
function startIncubation(d,type,now=Date.now()){if(!Object.hasOwn(INCUBATION_MS,type)||d.incubation[type]||d.eggs[type]<1)return false;d.eggs[type]--;d.incubation[type]=now+INCUBATION_MS[type];return true}
function claimIncubation(d,type,now=Date.now(),rng=Math.random){if(!Object.hasOwn(INCUBATION_MS,type)||!d.incubation[type]||now<d.incubation[type])return null;delete d.incubation[type];return resolveHatch(d,type,rng)}
function accelerationCost(d,type,now=Date.now()){const at=d.incubation[type];return at>now?Math.ceil((at-now)/60000):0}
function accelerateIncubation(d,type,now=Date.now()){const cost=accelerationCost(d,type,now);if(cost<1||d.exchangePoints<cost)return false;d.exchangePoints-=cost;d.incubation[type]=now;return true}
function fight(d){d.xp+=20;d.coins+=12;d.wins++;recordDaily(d,'wins');return {xp:20,coins:12}}
// Journey progress is cumulative; legacy saves only had stageCleared (0–20).
function journeyTotal(d){const legacy=Number.isFinite(d?.stageCleared)?Math.max(0,Math.min(20,Math.floor(d.stageCleared))):0;return Number.isSafeInteger(d?.journeyClearedTotal)&&d.journeyClearedTotal>=0?Math.max(legacy,d.journeyClearedTotal):legacy}
const JOURNEY_REGIONS=['water','forest'],JOURNEY_DIFFICULTIES=['easy','hard','hell'],JOURNEY_MODE_ARCHIVE='mengbeast-journey-modes-v2',LEGACY_JOURNEY_MODE_ARCHIVE='mengbeast-journey-modes-v1';
const modeInt=(n,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(n)&&n>=0?Math.min(max,n):0;
function normalizeJourneyModes(d,x){
 const total=journeyTotal(d),raw=x?.journeyModes,progress={forest:{easy:0,hard:0,hell:0},water:{easy:0,hard:0,hell:0}};
 let revision=0,historicalEasyPractice=0,active,restart=raw?.easyRestartL130===true,prior=restart?raw?.restartUnlocks||{}:{};
 if(raw?.version===1||raw?.version===2){
  // v1 stored old theme names; preserve each chapter slot, including all difficulties.
  const oldOrder=raw.version===1,oldKey=r=>oldOrder?(r==='water'?'forest':'water'):r;
  revision=Math.min(Number.MAX_SAFE_INTEGER,modeInt(raw.revision)+(oldOrder?1:0));historicalEasyPractice=modeInt(raw.historicalEasyPractice);
  for(const r of JOURNEY_REGIONS)for(const k of JOURNEY_DIFFICULTIES)progress[r][k]=modeInt(raw.progress?.[oldKey(r)]?.[k],200);
  if(!restart)for(const r of JOURNEY_REGIONS){if(progress[r].easy<200)progress[r].hard=0;if(progress[r].hard<200)progress[r].hell=0}
  if(!restart&&progress.water.easy<200)for(const k of JOURNEY_DIFFICULTIES)progress.forest[k]=0;
  active=raw.active&&{region:!JOURNEY_REGIONS.includes(raw.active.region)?null:oldKey(raw.active.region),difficulty:raw.active.difficulty};
 }else{
  progress.water.easy=Math.min(200,total);progress.forest.easy=Math.max(0,Math.min(200,total-200));historicalEasyPractice=Math.max(0,total-400);
 }
 const unlocked=(r,k)=>JOURNEY_REGIONS.includes(r)&&JOURNEY_DIFFICULTIES.includes(k)&&(r==='water'||progress.water.easy===200||prior.forest===true)&&(k==='easy'||(k==='hard'?progress[r].easy===200||(r==='water'&&prior.waterHard===true):progress[r].hard===200||(r==='water'&&prior.waterHell===true)));
 if(!unlocked(active?.region,active?.difficulty))active={region:progress.water.easy===200?'forest':'water',difficulty:'easy'};
 const sum=JOURNEY_REGIONS.reduce((n,r)=>n+JOURNEY_DIFFICULTIES.reduce((m,k)=>m+progress[r][k],0),0);
 d.journeyClearedTotal=Math.max(total,Math.min(Number.MAX_SAFE_INTEGER,sum+historicalEasyPractice));
 d.journeyModes={version:2,revision,active:{region:active.region,difficulty:active.difficulty},progress,historicalEasyPractice,...(restart?{easyRestartL130:true,restartUnlocks:{forest:prior.forest===true,waterHard:prior.waterHard===true,waterHell:prior.waterHell===true}}:{})};
 d.stageCleared=progress[active.region][active.difficulty]%20;return d.journeyModes
}
function journeyModeState(d){return d.journeyModes?.version===2?d.journeyModes:normalizeJourneyModes(d,d)}
function journeyMode(d){return {...journeyModeState(d).active}}
function journeyProgress(d,region,difficulty){return journeyModeState(d).progress?.[region]?.[difficulty]??0}
function journeyModeUnlocked(d,region,difficulty){
 const m=journeyModeState(d);return JOURNEY_REGIONS.includes(region)&&JOURNEY_DIFFICULTIES.includes(difficulty)&&(region==='water'||m.progress.water.easy===200||m.restartUnlocks?.forest===true)&&(difficulty==='easy'||(difficulty==='hard'?m.progress[region].easy===200||(region==='water'&&m.restartUnlocks?.waterHard===true):m.progress[region].hard===200||(region==='water'&&m.restartUnlocks?.waterHell===true)))
}
function selectJourneyMode(d,region,difficulty){
 if(!journeyModeUnlocked(d,region,difficulty))return false;const m=journeyModeState(d);
 if(m.active.region===region&&m.active.difficulty===difficulty)return true;
 m.active={region,difficulty};m.revision++;d.stageCleared=journeyProgress(d,region,difficulty)%20;formBump(d);return true
}
function journeyRound(d){const m=journeyMode(d),p=journeyProgress(d,m.region,m.difficulty);return (m.region==='forest'?10:0)+Math.min(10,Math.floor(p/20)+1)}
function journeyContext(d,stage){
 const m=journeyModeState(d),{region,difficulty}=m.active,progress=journeyProgress(d,region,difficulty),practice=progress>=200,actual=practice?Math.max(1,Math.min(20,Math.floor(Number(stage)||1))):progress%20+1;
 return {region,difficulty,progress,round:journeyRound(d),stage:actual,total:journeyTotal(d),revision:m.revision,practice}
}
function sameJourneyContext(d,context){
 if(!context||context.practice)return false;const now=journeyContext(d);
 return ['region','difficulty','progress','round','stage','total','revision','practice'].every(k=>now[k]===context[k])
}
const JOURNEY_SECTION_WINS=20,JOURNEY_CHAPTER_SECTIONS=10,JOURNEY_CHAPTER_WINS=JOURNEY_SECTION_WINS*JOURNEY_CHAPTER_SECTIONS;
function journeyRoundLocation(round){const r=Math.max(1,Math.floor(Number(round)||1)),chapter=Math.floor((r-1)/JOURNEY_CHAPTER_SECTIONS)+1,section=(r-1)%JOURNEY_CHAPTER_SECTIONS+1;return {chapter,section,round:r,region:chapter===1?'water':'forest',pending:chapter>2}}
function journeyLocation(d){const c=journeyContext(d),r=journeyRoundLocation(c.round);return {...r,...c,pending:false,chapterWins:c.progress,chapterMax:JOURNEY_CHAPTER_WINS,sectionWins:c.practice?20:c.progress%JOURNEY_SECTION_WINS,sectionMax:JOURNEY_SECTION_WINS,explored:journeyModeUnlocked(d,"forest","easy")?["water","forest"]:["water"]}}
// Realm-specific fixed difficulty, calibrated on the real natural XP curve.
// A section plan never re-scales enemy stats to the player's current level.
const forestOrdinaryPool=Object.freeze([55,58,56,57,59]),forestElitePool=Object.freeze([81,84,80,83,82]);
const waterOrdinaryPool=Object.freeze([62,60,64,61,63]),waterElitePool=Object.freeze([88,85,89,86,87]);
const journeyKinds=['tank','fighter','heal','mage','support','mage','tank','heal','support','fighter','support','tank','fighter','mage','heal','tank','fighter','heal','support','mage','fighter','heal','tank','support','mage'],journeyEliteKinds=['tank','fighter','heal','mage','support'];
const JOURNEY_ROLES=Object.freeze(['mage','heal','tank','fighter','support']);
const journeyNativeKinds={25:'mage',26:'fighter',27:'heal',28:'mage',29:'tank',30:'support',31:'heal',32:'mage',33:'tank',34:'mage',35:'support',36:'fighter'};
function journeyKind(id){return journeyNativeKinds[id]||(isElite(id)?journeyEliteKinds[(id-80)%5]:journeyKinds[id-55])}
const forestNativeByRole=Object.freeze({mage:[25,28],heal:[27],tank:[29],fighter:[26],support:[30]});
const waterNativeByRole=Object.freeze({mage:[32,34],heal:[31],tank:[33],fighter:[36],support:[35]});
const JOURNEY_LEVEL_ENDS=Object.freeze([[1,5,10,16,22,29,37,46,54,63,72],[72,80,87,94,100,105,110,115,120,125,130]]);
// Each row is: ordinary stages first/second half, gate5/10/15 Legendary counts, final boss Legendary count.
const JOURNEY_LEGEND_SLOTS=Object.freeze([
 [[0,0,[0,0,1],1],[0,1,[1,1,1],1],[1,1,[1,1,1],2],[1,1,[2,2,2],2],[1,2,[2,2,2],2],[1,2,[2,2,2],2],[2,2,[2,2,2],2],[2,2,[2,2,2],3],[2,2,[3,3,3],3],[2,2,[3,3,3],3]],
 [[2,2,[3,3,3],3],[2,2,[3,3,3],3],[2,3,[3,3,3],3],[2,3,[3,3,3],3],[2,3,[3,3,3],3],[3,3,[3,3,3],4],[3,3,[3,3,3],4],[3,4,[4,4,4],4],[3,4,[4,4,4],4],[3,4,[4,4,4],4]]
]);
// Each difficulty is a separate 200-win progression. The prior tier's
// final enemy level anchors the next tier; actual quality caps remain in force.
// These conservative multipliers were calibrated on same-seed real-engine
// battles with unspent and role-trained teams, not score-based opponent scaling.
const JOURNEY_DIFFICULTY_RULES=Object.freeze({
 hard:Object.freeze({legendExtra:1,enemyScale:1.08,rewardScale:1.25,water:Object.freeze([72,108]),forest:Object.freeze([130,163])}),
 hell:Object.freeze({legendExtra:2,enemyScale:1.12,rewardScale:1.50,water:Object.freeze([108,140]),forest:Object.freeze([163,200])})
});
function journeyPlan(round,stage,difficulty='easy'){
 if(!Number.isSafeInteger(round)||round<1||!Number.isInteger(stage)||stage<1||stage>20||!['easy','hard','hell'].includes(difficulty))return null;
 const loc=journeyRoundLocation(round),water=loc.region==='water',chapter=loc.chapter===1?0:1,section=loc.pending?10:loc.section,rule=JOURNEY_DIFFICULTY_RULES[difficulty];if(rule&&loc.pending)return null;
 // Unreleased chapters remain the explicitly labelled water practice area, using the final water section cap.
 const row=JOURNEY_LEGEND_SLOTS[chapter][section-1];let legend=stage===20?row[3]:stage%5===0?row[2][stage/5-1]:stage<=10?row[0]:row[1];
 const eliteBase=stage===20?3:stage%5===0?2:0;let elite=Math.min(eliteBase,5-legend);const idx=(round*3+stage*2)%5,tiers=Array(5).fill(0);
 for(let i=0;i<legend;i++)tiers[(idx+i)%5]=3;
 for(let i=legend;i<legend+elite;i++)tiers[(idx+i)%5]=2;
 if(rule){const goal=Math.min(section===10?5:4,legend+rule.legendExtra),priority=tiers.map((_,i)=>i).sort((a,b)=>tiers[b]-tiers[a]||((a+round+stage)%5)-((b+round+stage)%5));for(const i of priority){if(legend>=goal)break;if(tiers[i]===3)continue;tiers[i]=3;legend++;}elite=tiers.filter(q=>q===2).length;}
 const end=JOURNEY_LEVEL_ENDS[chapter],range=rule?.[loc.region],level=range?Math.round(range[0]+(range[1]-range[0])*((section-1)*20+stage-1)/199):Math.round(end[section-1]+(end[section]-end[section-1])*(stage-1)/19),highest=Math.max(...tiers),first=(idx+Math.floor((stage-1)/5))%5,leaderIndex=rule?tiers.indexOf(highest):stage%5===0?tiers.indexOf(highest):Array.from({length:5},(_,i)=>(first+i)%5).find(i=>tiers[i]===highest);
 const roster=JOURNEY_ROLES.map((role,i)=>{const q=tiers[i],pool=q===3?(water?waterNativeByRole:forestNativeByRole)[role]:q===2?(water?waterElitePool:forestElitePool).filter(id=>journeyKind(id)===role):(water?waterOrdinaryPool:forestOrdinaryPool).filter(id=>journeyKind(id)===role);
  const id=pool[pool.length===2?(round+stage)%2===1?0:1:0];return {id,quality:q,role,level:Math.min(level+(stage===20?1:0),qualityLevelCap(q))};
 });
 return {...loc,...(rule?{difficulty}:{}),stage,level:level+(stage===20?1:0),legend,elite,leaderIndex,leader:roster[leaderIndex].id,roster};
}
function journeyPortraits(round,difficulty='easy'){return Array.from({length:20},(_,i)=>journeyPlan(round,i+1,difficulty)?.leader)}
function journeyAverage(d,party,instances){if(instances)d=partyView(d,instances);const ids=Array.isArray(party)&&party.length===5?party:d.owned.slice(0,5);return ids.length?ids.reduce((n,id)=>n+creatureLevel(d,id),0)/ids.length:1}
function journeyReward(d,stage,round,party,instances,difficulty='easy'){const average=journeyAverage(d,party,instances),elite=stage%5===0,segment=Math.floor((stage-1)/5),rise=Math.min(5,Math.max(0,round-1));const base={xp:Math.min(elite?65:45,(elite?35+segment*3+Math.floor((average-1)/10)*3:20+segment*2+Math.floor((average-1)/8)*2)+rise),coins:elite?32:12},mult=JOURNEY_DIFFICULTY_RULES[difficulty]?.rewardScale||1;return mult===1?base:{xp:Math.round(base.xp*mult),coins:Math.round(base.coins*mult)}}
function journeyEncounter(d,party,stage,round=journeyRound(d),instances,context=null){
 const difficulty=context?.difficulty||journeyMode(d).difficulty||'easy';if(instances)d=partyView(d,instances);const plan=journeyPlan(round,stage,difficulty);if(!plan||context?.region&&context.region!==plan.region||context?.round!=null&&context.round!==round||context?.stage!=null&&context.stage!==stage)return null;const scale=JOURNEY_DIFFICULTY_RULES[difficulty]?.enemyScale||1;
 const average=journeyAverage(d,party),seg=Math.floor((stage-1)/5),rise=Math.min(3,Math.max(0,round-1)),ease=Math.min(.11,seg*.026+rise*.013);
 const members=plan.roster.map((m,i)=>{const rare=m.quality>=2,isBoss=stage%5===0&&plan.leaderIndex===i;
  return {id:m.id,profile:{level:m.level,quality:m.quality,alloc:[0,0,0,0,0,0],encounter:true,hpScale:(.76+ease+(isBoss?.08:rare?.035:0))*scale,atkScale:(.70+ease+(isBoss?.07:rare?.03:0))*scale,healScale:(.62+ease)*scale,defScale:.84*scale,resourceScale:.86}};
 });
 return {leader:plan.leader,stage,round,region:plan.region,chapter:plan.chapter,section:plan.section,pending:plan.pending,average,level:plan.level,legend:plan.legend,elite:plan.elite,members,reward:context?.practice?{xp:0,coins:0}:journeyReward(d,stage,round,party,undefined,difficulty)};
}
function clearJourney(d,stage,round=journeyRound(d),party=null,rng=Math.random,instances,context=null){
 const current=journeyContext(d),c=context||((current.difficulty==='easy')?current:null),total=journeyTotal(d);
 if(!c||!sameJourneyContext(d,c)||!journeyModeUnlocked(d,c.region,c.difficulty)||!Number.isInteger(stage)||stage!==c.stage||round!==c.round||total>=Number.MAX_SAFE_INTEGER)return null;
 const r=journeyReward(d,stage,round,party,instances,c.difficulty);d.xp+=r.xp;d.coins+=r.coins;d.wins++;recordDaily(d,'wins');
 const m=journeyModeState(d),progress=++m.progress[c.region][c.difficulty];m.revision++;d.journeyClearedTotal=total+1;
 if(progress===JOURNEY_CHAPTER_WINS&&c.region==='water'&&c.difficulty==='easy')m.active={region:'forest',difficulty:'easy'};
 d.stageCleared=journeyProgress(d,m.active.region,m.active.difficulty)%20;formBump(d);
 recordFormQuestWin(d,party,instances,stage,d.journeyClearedTotal);const elite=stage%5===0,loot=rollEggLoot(d,elite?.22:.12,elite?.08:.02,rng);
 return {...r,items:loot?[loot]:[],first:true,boss:elite,stage,round,total:d.journeyClearedTotal,nextRound:stage===20,sectionComplete:stage===20,chapterComplete:progress===JOURNEY_CHAPTER_WINS,region:c.region,difficulty:c.difficulty,progress,nextLocation:journeyLocation(d)}
}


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
function blankIdleHarvest(startedAt){return {startedAt,endedAt:0,xp:0,coins:0,petId:null,petKey:null,petXP:0,petLevelStart:null,petLevel:null,items:[]}}
function normalizeIdleHarvest(raw,idleSince){
 if(!raw||typeof raw!=='object'||!idleInt(raw.startedAt)||(idleSince?raw.startedAt>idleSince||raw.endedAt:!idleInt(raw.endedAt)||raw.endedAt<raw.startedAt))return idleSince?blankIdleHarvest(idleSince):null;
  const id=Number.isInteger(raw.petId)&&(ALL.includes(raw.petId)||specialSpecies(raw.petId))?raw.petId:null,key=id&&typeof raw.petKey==='string'&&(raw.petKey===primaryIndividual(id)||raw.petKey.startsWith('i-'+id+'-')&&/^i-\d+-[a-z0-9-]+$/i.test(raw.petKey))?raw.petKey:null;
 const h={startedAt:idleInt(raw.startedAt),endedAt:idleSince?0:idleInt(raw.endedAt),xp:idleInt(raw.xp),coins:idleInt(raw.coins),petId:key?id:null,petKey:key,petXP:key?idleInt(raw.petXP):0,petLevelStart:key&&idleInt(raw.petLevelStart)?raw.petLevelStart:null,petLevel:key&&idleInt(raw.petLevel)?raw.petLevel:null,items:[]};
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
 if((!FEATURES.weapons&&weaponById(item?.id))||(!FEATURES.guardians&&guardianById(item?.id)))return false;
 const h=ensureIdleHarvest(d),q=idleEntry({...item,count});if(!h||!q)return false;
 const old=h.items.find(x=>x.id===q.id);
 if(old){old.count=Math.min(Number.MAX_SAFE_INTEGER,old.count+q.count);Object.assign(old.name,q.name)}
 else{if(h.items.length>=300)return false;h.items.push(q)}
 return true;
}
function bumpIdleRevision(d){d.idleRevision=Math.min(Number.MAX_SAFE_INTEGER,idleInt(d.idleRevision)+1)}
function normalizeIdlePet(raw,d){
 if(!d.idleSince||!raw||typeof raw!=='object'||!Number.isInteger(raw.id)||!validIndividual(d,raw.id,raw.key))return null;
 const startedAt=idleInt(raw.startedAt),eligibleFrom=idleInt(raw.eligibleFrom);
 if(!startedAt||startedAt!==d.idleHarvest?.startedAt||startedAt>d.idleSince||eligibleFrom<startedAt)return null;
 return {id:raw.id,key:raw.key,startedAt,eligibleFrom};
}
function captureIdlePet(d,now){
 const h=ensureIdleHarvest(d);if(!h)return null;
 // Once a session had a concrete target, never attribute its earlier XP to a different individual.
 const id=h.petId||d.appearance,key=h.petKey||appearanceKey(d);
 if(!FEATURES.sacred&&specialSpecies(id))return null;
 if(!validIndividual(d,id,key))return null;
 const view=individualView(d,id,key),level=creatureLevel(view,id);
 const locked={id,key,startedAt:h.startedAt,eligibleFrom:Math.max(h.startedAt,Math.floor(now))};
 d.idlePet=locked;h.petId=id;h.petKey=key;h.petLevelStart=h.petLevelStart||level;h.petLevel=level;h.petXP=idleInt(h.petXP);return locked;
}
function startIdle(d,now=Date.now()){
 if(!d.idleSince){d.idleSince=Math.max(1,Math.floor(now));d.idleHarvest=blankIdleHarvest(d.idleSince);d.idlePet=null;captureIdlePet(d,d.idleSince);bumpIdleRevision(d)}
 else ensureIdleHarvest(d);
 return d.idleSince;
}
function settleIdle(d,now=Date.now(),rng=Math.random){
 const empty={xp:0,coins:0,petXP:0};if(!d.idleSince||!Number.isFinite(now)||now<=d.idleSince)return empty;
 const h=ensureIdleHarvest(d),cursor=d.idleSince,periods=Math.floor(Math.min(now-cursor,8*3600000)/5000),legacy=!d.idlePet;
 if(!periods){if(legacy&&captureIdlePet(d,now))bumpIdleRevision(d);return empty}
 const xp=periods*2,coins=periods;d.xp+=xp;d.coins+=coins;h.xp+=xp;h.coins+=coins;
 const midnight=new Date(now);midnight.setHours(0,0,0,0);recordDaily(d,'idle',Math.min(periods*5,Math.max(0,Math.floor((now-midnight.getTime())/1000))),now);
 // Exactly the same credited five-second periods and eight-hour cap as the original
 // idle settlement. A legacy session earns only after its new eligibility timestamp.
 let petXP=0;const locked=d.idlePet;
 if(locked&&validIndividual(d,locked.id,locked.key)){
  const eligible=Math.max(0,Math.min(periods,Math.floor((cursor+periods*5000-Math.max(cursor,locked.eligibleFrom))/5000)));
  if(eligible){petXP=editIndividual(d,locked.id,locked.key,v=>grantCreatureXP(v,locked.id,eligible))||0;h.petXP=idleInt(h.petXP)+petXP;h.petLevel=creatureLevel(individualView(d,locked.id,locked.key),locked.id)}
 }
 if(FEATURES.weapons)settleIdleWeaponDrops(d,periods,rng);settleIdleEggDrops(d,periods,rng);d.idleSince=now-Math.max(0,(now-cursor)%5000);
 if(legacy)captureIdlePet(d,now); // never back-credit pet XP from the pre-feature session
 bumpIdleRevision(d);return {xp,coins,petXP};
}
function stopIdle(d,now=Date.now()){
 if(!d.idleSince)return idleHarvestReport(d);
 const h=ensureIdleHarvest(d);settleIdle(d,now);h.endedAt=Math.max(h.startedAt,d.idleSince,Math.floor(now));d.idleSince=0;d.idlePet=null;bumpIdleRevision(d);
 return idleHarvestReport(d);
}
function buyGem(d,id){const gem=GEMS.find(g=>g.id===id);if(!gem||d.coins<gem.price)return false;d.coins-=gem.price;d.gems[id]=(d.gems[id]||0)+1;return true}

// Species IDs remain the art/combat IDs; every actual owned pet has an immutable instance key.
// The primary record preserves the v2 save fields, new Legendary duplicates have isolated records.
const primaryIndividual=id=>'p-'+id;
const individualKeys=(d,id)=>appearanceOwned(d).includes(id)?[primaryIndividual(id),...Object.keys(d.petIndividuals||{}).filter(k=>d.petIndividuals[k].species===id).sort((a,b)=>(d.petIndividuals[a].created-d.petIndividuals[b].created)||a.localeCompare(b))]:[];
const validIndividual=(d,id,key)=>appearanceOwned(d).includes(id)&&typeof key==='string'&&(key===primaryIndividual(id)||d.petIndividuals?.[key]?.species===id);
const appearanceKey=d=>validIndividual(d,d.appearance,d.appearanceInstance)?d.appearanceInstance:primaryIndividual(d.appearance);
function individualView(d,id,key=primaryIndividual(id)){
 if(!validIndividual(d,id,key))return null;
 if(key===primaryIndividual(id))return d;
 const a=d.petIndividuals[key];const q={...d,qualities:{...d.qualities,[id]:a.quality},builds:{...d.builds,[id]:{xp:a.xp,alloc:a.alloc.slice()}},forms:{...d.forms},formBreakthroughs:{...d.formBreakthroughs}};
 delete q.forms[id];delete q.formBreakthroughs[id];if(a.form)q.forms[id]=a.form;if(a.breakthrough)q.formBreakthroughs[id]=a.breakthrough;Object.defineProperty(q,"_pureViewKeys",{value:{...(d._pureViewKeys||{}),[id]:key},enumerable:false});return q;
}
function partyView(d,instances){let q={...d,qualities:{...d.qualities},builds:{...d.builds},forms:{...d.forms},formBreakthroughs:{...d.formBreakthroughs}};for(const [raw,key] of Object.entries(instances||{})){const id=Number(raw),v=individualView(d,id,key);if(!v)continue;if(!q._pureViewKeys)Object.defineProperty(q,"_pureViewKeys",{value:{},enumerable:false});q._pureViewKeys[id]=key;for(const k of ['qualities','builds','forms','formBreakthroughs']){if(Object.hasOwn(v[k],id))q[k][id]=v[k][id];else delete q[k][id]}}return q}
function editIndividual(d,id,key,fn){
 const v=individualView(d,id,key);if(!v)return false;
 const result=fn(v);
 if(v!==d&&result){const a=d.petIndividuals[key],b=creatureBuild(v,id);d.petIndividuals[key]={...a,xp:b.xp,alloc:resetTarget(d,key)?rawResetAlloc(v.builds?.[id]?.alloc):b.alloc,form:b.form,breakthrough:b.breakthrough,rev:Math.max(Date.now(),a.rev+1)}}
 return result;
}
function addIndividual(d,id){
 if(!d.owned.includes(id)||qualityMax(id)!==3)return null;
 d.petVersion=1;d.petIndividuals ||= {};
 let key;do{key='i-'+id+'-'+(g.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2))}while(d.petIndividuals[key]);
 const now=Date.now();d.petIndividuals[key]={species:id,quality:'legendary',xp:0,alloc:[0,0,0,0,0,0],form:null,breakthrough:null,created:now,rev:now};return key;
}
function normalizeIndividuals(d,x){
 d.petVersion=1;d.petIndividuals={};
 for(const [key,a] of Object.entries(x?.petIndividuals||{})){
  if(!a||!/^i-\d+-[a-z0-9-]+$/i.test(key)||!ALL.includes(a.species)||!key.startsWith('i-'+a.species+'-')||qualityMax(a.species)!==3||(!isFixedLegendary(a.species)?a.quality!=='legendary':!['common','fine','elite','legendary'].includes(a.quality)))continue;
  if(!d.owned.includes(a.species))d.owned.push(a.species);
  if(isFixedLegendary(a.species))d.qualities[a.species]='legendary';const xp=cleanPetXP(a.xp),level=levelFromXP(xp),form=FORMS[a.species]&&(a.form===FORMS[a.species].id||a.breakthrough===FORMS[a.species].id)?FORMS[a.species].id:null,breakthrough=a.breakthrough===FORMS[a.species]?.id?a.breakthrough:null;
  d.petIndividuals[key]={species:a.species,quality:'legendary',xp,alloc:resetTarget(d,key)?rawResetAlloc(a.alloc):validAlloc(a.alloc,freePointBudget(3,level)),form,breakthrough,created:Math.max(0,Number(a.created)||0),rev:Math.max(0,Number(a.rev)||0)};
 }
 d.appearanceInstance=validIndividual(d,d.appearance,x?.appearanceInstance)?x.appearanceInstance:primaryIndividual(d.appearance);
 // Baseline distinguishes genuinely edited primary fields from stale tabs.
 Object.defineProperty(d,'_petBaseline',{value:JSON.stringify([d.qualities,d.builds,d.forms,d.formBreakthroughs,d.appearance,d.appearanceInstance]),writable:true,configurable:true,enumerable:false});
}
// Idle settlement is serialized by the browser bridge. A non-enumerable baseline
// also prevents unrelated stale tab saves from regressing a newer settled cursor.
const IDLE_FIELDS=['idleSince','idlePet','idleRevision','idleHarvest','idleEggTicks','idleDropTicks','idleDropMisses'];
function idlePetXPMap(d){
 const x={};for(const id of appearanceOwned(d)){x[primaryIndividual(id)]=creatureXP(d,id)}
 for(const [k,a] of Object.entries(d.petIndividuals||{}))x[k]=cleanPetXP(a.xp);return x;
}
function rememberIdleBaseline(d){
 const value={revision:idleInt(d.idleRevision),xp:idleInt(d.xp),coins:idleInt(d.coins),eggs:{...d.eggs},weapons:{...d.weaponInventory},petXP:idlePetXPMap(d)};
 Object.defineProperty(d,'_idleBaseline',{value,writable:true,configurable:true,enumerable:false});return d;
}
function idleStaleError(){const e=new Error('Idle settlement changed in another tab');e.code='IDLE_STALE';return e}
const mergeIdleDelta=(current,base,latest,cap=Number.MAX_SAFE_INTEGER)=>Math.max(0,Math.min(cap,idleInt(latest)+idleInt(current)-idleInt(base)));
function preserveNewerIdle(d,latest){
 const b=d._idleBaseline,actual=idleInt(latest.idleRevision),local=idleInt(d.idleRevision);
 if(!b){if(local<actual)throw idleStaleError();return null}
 if(actual<=b.revision)return null;
 // A stale session action cannot be safely replayed here. Let the lock bridge reload
 // and retry once rather than committing an overlapping settlement.
 if(local!==b.revision)throw idleStaleError();
 const localPetXP=idlePetXPMap(d),latestPetXP=idlePetXPMap(latest);
 const merged={};for(const [k,xp] of Object.entries(latestPetXP)){
  if(!Object.hasOwn(b.petXP,k)||xp<=b.petXP[k])continue;
  merged[k]=Math.min(SAFE_PET_XP,xp+Math.max(0,(localPetXP[k]||0)-b.petXP[k]));
 }
 // Merge only when a newer idle settlement is known. Preserve rewards credited by
 // that settlement alongside real purchases/hatches or other local balance deltas.
 d.xp=mergeIdleDelta(d.xp,b.xp,latest.xp);d.coins=mergeIdleDelta(d.coins,b.coins,latest.coins);
 for(const key of ['normal','rare','legendary'])d.eggs[key]=mergeIdleDelta(d.eggs?.[key],b.eggs?.[key],latest.eggs?.[key]);
 const weapons={};for(const key of new Set([...Object.keys(d.weaponInventory||{}),...Object.keys(b.weapons||{}),...Object.keys(latest.weaponInventory||{})])){
  const count=mergeIdleDelta(d.weaponInventory?.[key],b.weapons?.[key],latest.weaponInventory?.[key],99999);
  if(count&&weaponById(key))weapons[key]=count
 }
 d.weaponInventory=weapons;
 if(d.daily?.day===latest.daily?.day)d.daily.idle=latest.daily.idle;
 for(const k of IDLE_FIELDS)d[k]=latest[k]&&typeof latest[k]==='object'?JSON.parse(JSON.stringify(latest[k])):latest[k];
 return merged;
}
function applyMergedIdlePetXP(d,merged,latest){
 if(!merged)return;
 for(const [key,value] of Object.entries(merged)){
  if(key.startsWith('p-')){
   const id=Number(key.slice(2));if(!validIndividual(d,id,key))continue;
   const view=creatureBuild(d,id),xp=Math.max(view.xp,creatureXP(d,id,value));
   if(xp>view.xp)d.builds[id]={xp,alloc:resetTarget(d,key)?rawResetAlloc(d.builds?.[id]?.alloc):view.alloc};
  }else{
   const a=d.petIndividuals?.[key];if(!a||!validIndividual(d,a.species,key))continue;
   const xp=Math.max(cleanPetXP(a.xp),cleanPetXP(value));
   if(xp>a.xp)d.petIndividuals[key]={...a,xp,rev:Math.max(Date.now(),(a.rev||0)+1,(latest.petIndividuals?.[key]?.rev||0)+1)};
  }
 }
}

// New pure-appearance progression is deliberately separate from the legacy #25
// crystal-resonance breakthrough rules.
const FORM_HEART_ID='form-heart',FORM_HEART_PRICE=12000;
const PURE_FORMS=Object.freeze({32:Object.freeze({id:'wave-dragon',species:32})});
const FORM_EVOLUTIONS=Object.freeze({...Object.fromEntries(Object.entries(FORMS).map(([id,f])=>[id,Object.freeze({id:f.id,species:Number(id)})])),...PURE_FORMS});
const FORM_QUEST_TARGET=Object.freeze({wins:60,elite:10,guardian:3});
const formNumber=(n,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(n)&&n>=0?Math.min(n,max):0;
const formHeartCount=d=>formNumber(d.materialInventory?.[FORM_HEART_ID],999999);
function formBump(d){d.formQuestRevision=formNumber(d.formQuestRevision)+1}
function formQuestEligible(d,id,key){
 const f=FORM_EVOLUTIONS[id],v=validIndividual(d,id,key)?individualView(d,id,key):null;
 const aptitude=!!f&&isNative(id)&&!!v&&qualityIndex(v,id)===3;
 const level=v?creatureLevel(v,id):0;
 return {aptitude,level,levelOK:level>=50,heart:formHeartCount(d),combat:!!(aptitude&&combatReady(id)),form:f?.id||null};
}
function formQuestStatus(d,id,key){
 const p=formQuestEligible(d,id,key),q=d.formQuests?.[key],u=d.formUnlocks?.[key];
 const unlocked=!!((p.form&&u&&u.species===id&&u.form===p.form)|| (FORMS[id]&&validIndividual(d,id,key)&&activeForm(individualView(d,id,key),id)));
 return {...p,unlocked,active:unlocked,quest:q&&q.species===id&&q.form===p.form?{...q,complete:q.wins>=60&&q.elite>=10&&q.guardian>=3}:null};
}
function normalizeFormProgress(d,x){
 d.formQuestRevision=formNumber(x?.formQuestRevision);d.formQuests={};d.formUnlocks={};
 for(const [key,q] of Object.entries(x?.formQuests||{})){
  const id=q?.species,f=FORM_EVOLUTIONS[id];if(!f||q.form!==f.id||!validIndividual(d,id,key))continue;
  const wins=formNumber(q.wins,60),elite=Math.min(wins,formNumber(q.elite,10)),guardian=Math.min(elite,formNumber(q.guardian,3));
  const start=formNumber(q.start),last=Math.max(start,formNumber(q.last));
  d.formQuests[key]={species:id,form:f.id,wins,elite,guardian,start,last,claimed:q.claimed===true&&wins===60&&elite===10&&guardian===3};
 }
 for(const [key,u] of Object.entries(x?.formUnlocks||{})){
  const id=u?.species,f=FORM_EVOLUTIONS[id];if(!f||u.form!==f.id||!validIndividual(d,id,key))continue;
  d.formUnlocks[key]={species:id,form:f.id,active:true};if(FORMS[id])markLegacyEvolution(d,id,key);
 }
}
function startFormQuest(d,id,key){
 const s=formQuestStatus(d,id,key);if(!s.aptitude||!s.levelOK||!s.combat||s.quest||s.unlocked)return null;
 d.formQuests ||= {};const start=journeyTotal(d);d.formQuests[key]={species:id,form:s.form,wins:0,elite:0,guardian:0,start,last:start,claimed:false};formBump(d);return formQuestStatus(d,id,key);
}
function recordFormQuestWin(d,party,instances,stage,total){
 if(!instances||!Array.isArray(party)||!Number.isInteger(stage)||stage<1||stage>20||total!==journeyTotal(d))return false;
 let changed=false;for(const id of new Set(party)){
  const key=instances[id],q=d.formQuests?.[key];if(!q||q.claimed||q.species!==id||!validIndividual(d,id,key)||!combatReady(id)||total<=q.start||total<=q.last)continue;
  if(q.wins>=60&&q.elite>=10&&q.guardian>=3)continue;
  q.wins=Math.min(60,q.wins+1);if(stage%5===0)q.elite=Math.min(10,q.elite+1);if(stage===20)q.guardian=Math.min(3,q.guardian+1);q.last=total;changed=true;
 }
 if(changed)formBump(d);return changed;
}
function claimFormQuest(d,id,key){
 const s=formQuestStatus(d,id,key);if(!s.aptitude||!s.quest?.complete||s.quest.claimed||formHeartCount(d)>=999999)return null;
 d.materialInventory ||= {};d.materialInventory[FORM_HEART_ID]=formHeartCount(d)+1;d.formQuests[key].claimed=true;formBump(d);return {id:FORM_HEART_ID,count:1};
}
function buyFormHeart(d){
 if(!Number.isSafeInteger(d.coins)||d.coins<FORM_HEART_PRICE||formHeartCount(d)>=999999)return null;
 d.materialInventory ||= {};d.coins-=FORM_HEART_PRICE;d.materialInventory[FORM_HEART_ID]=formHeartCount(d)+1;formBump(d);return {id:FORM_HEART_ID,count:1,price:FORM_HEART_PRICE};
}
function markLegacyEvolution(d,id,key){const f=FORMS[id];if(!f||!validIndividual(d,id,key))return false;if(key===primaryIndividual(id)){d.forms ||= {};d.forms[id]=f.id}else{const a=d.petIndividuals[key];if(a.form!==f.id){a.form=f.id;a.rev=Math.max(Date.now(),a.rev+1)}}return true}
function unlockPureForm(d,id,key){
 const s=formQuestStatus(d,id,key);if(!s.aptitude||!s.levelOK||s.unlocked||s.heart<1)return null;
 d.formUnlocks ||= {};d.formUnlocks[key]={species:id,form:s.form,active:true};if(FORMS[id])markLegacyEvolution(d,id,key);d.materialInventory[FORM_HEART_ID]=s.heart-1;if(!d.materialInventory[FORM_HEART_ID])delete d.materialInventory[FORM_HEART_ID];formBump(d);return formQuestStatus(d,id,key);
}
function setPureForm(d,id,key,on){
 const s=formQuestStatus(d,id,key);return s.unlocked&&on===true;
}
function activePureForm(d,id,key=primaryIndividual(id)){const f=PURE_FORMS[id],u=d.formUnlocks?.[key];return f&&u?.species===id&&u.form===f.id&&validIndividual(d,id,key)?f:null}
function rememberFormBaseline(d){Object.defineProperty(d,'_formBaseline',{value:{revision:formNumber(d.formQuestRevision),coins:formNumber(d.coins),xp:formNumber(d.xp),wins:formNumber(d.wins),total:journeyTotal(d),eggs:{...d.eggs},daily:{day:d.daily?.day,wins:formNumber(d.daily?.wins)}},writable:true,configurable:true,enumerable:false});return d;}
function preserveNewerForms(d,latest,idleMerged){
 const b=d._formBaseline,actual=formNumber(latest.formQuestRevision),local=formNumber(d.formQuestRevision);
 if(!b){if(local<actual)throw Object.assign(Error('Newer form transaction'),{code:'FORM_STALE'});return;}
 if(actual<=b.revision)return;
 if(local!==b.revision)throw Object.assign(Error('Newer form transaction'),{code:'FORM_STALE'});
 d.formQuestRevision=actual;d.formQuests=latest.formQuests;d.formUnlocks=latest.formUnlocks;d.journeyModes=latest.journeyModes;d.stageCleared=journeyProgress(d,d.journeyModes.active.region,d.journeyModes.active.difficulty)%20;d.materialInventory||={};
 const n=formHeartCount(latest);if(n)d.materialInventory[FORM_HEART_ID]=n;else delete d.materialInventory[FORM_HEART_ID];
  if(!idleMerged)d.coins=mergeIdleDelta(d.coins,b.coins,latest.coins);
 // A stale open page must never roll back a newer task-linked victory or
 // its accounted reward. The idle merge has already merged XP/coins/eggs when present.
 const newerTotal=journeyTotal(latest);
 if(newerTotal>formNumber(b.total)&&journeyTotal(d)<=newerTotal){
  d.journeyClearedTotal=newerTotal;
  d.wins=mergeIdleDelta(d.wins,b.wins,latest.wins);
  if(!idleMerged){d.xp=mergeIdleDelta(d.xp,b.xp,latest.xp);for(const k of ['normal','rare','legendary'])d.eggs[k]=mergeIdleDelta(d.eggs[k],b.eggs?.[k],latest.eggs?.[k]);}
  if(d.daily?.day===latest.daily?.day&&b.daily?.day===d.daily.day)d.daily.wins=mergeIdleDelta(d.daily.wins,b.daily.wins,latest.daily.wins);
 }
}

// WeChat fallback release only: one coin gift per local browser save.
const WECHAT_COIN_GIFT_KEY='mengbeast-wechat-coins-100000-L114-v1';
function applyWeChatCoinGift(d){if(d.wechatCoinGiftL114||d.birth?.status!=='complete'||!Number.isSafeInteger(d.coins)||d.coins>Number.MAX_SAFE_INTEGER-100000)return false;d.coins+=100000;d.wechatCoinGiftL114=true;formBump(d);return true}
/* L127 user-approved, one-time standardized five-tribe roster. Template contains only game data, no owner keys. */
const STANDARD_TEMPLATE=/* STANDARD_TEMPLATE_PAYLOAD */{"v":3,"total":165,"coins":110853,"accountXP":49191,"eggs":{"normal":91,"rare":952,"legendary":1766},"journey":{"total":348,"progress":{"water":{"easy":200,"hard":4,"hell":0},"forest":{"easy":144,"hard":0,"hell":0}},"active":{"region":"forest","difficulty":"easy"},"historicalEasyPractice":0},"roster":[[25,3,"crystal-resonance","crystal-resonance",0,[0,0,0,0,0,0],1],[25,3,null,null,0,[0,0,0,0,0,0],2],[26,3,null,null,0,[0,0,0,0,0,0],1],[26,3,null,null,0,[0,0,0,0,0,0],3],[27,3,null,null,0,[0,0,0,0,0,0],1],[27,3,null,null,0,[0,0,0,0,0,0],3],[28,3,null,null,0,[0,0,0,0,0,0],1],[28,3,null,null,0,[0,0,0,0,0,0],2],[29,3,null,null,0,[0,0,0,0,0,0],1],[29,3,null,null,0,[0,0,0,0,0,0],2],[30,3,null,null,0,[0,0,0,0,0,0],5],[30,3,null,null,0,[0,0,0,0,0,0],1],[31,3,null,null,0,[0,0,0,0,0,0],3],[32,3,null,null,0,[0,0,0,0,0,0],3],[32,3,"wave-dragon",null,0,[0,0,0,0,0,0],1],[33,3,null,null,0,[0,0,0,0,0,0],6],[34,3,null,null,0,[0,0,0,0,0,0],4],[35,3,null,null,0,[0,0,0,0,0,0],7],[36,3,null,null,0,[0,0,0,0,0,0],2],[37,3,null,null,0,[0,0,0,0,0,0],3],[38,3,null,null,0,[0,0,0,0,0,0],4],[39,3,null,null,0,[0,0,0,0,0,0],4],[40,3,null,null,0,[0,0,0,0,0,0],6],[41,3,null,null,0,[0,0,0,0,0,0],1],[42,3,null,null,0,[0,0,0,0,0,0],6],[43,3,null,null,0,[0,0,0,0,0,0],5],[44,3,null,null,0,[0,0,0,0,0,0],2],[45,3,null,null,0,[0,0,0,0,0,0],2],[46,3,null,null,0,[0,0,0,0,0,0],3],[47,3,null,null,0,[0,0,0,0,0,0],1],[47,3,null,null,0,[0,0,0,0,0,0],1],[48,3,null,null,0,[0,0,0,0,0,0],1],[49,3,null,null,0,[0,0,0,0,0,0],3],[50,3,null,null,0,[0,0,0,0,0,0],4],[51,3,null,null,0,[0,0,0,0,0,0],4],[52,3,null,null,0,[0,0,0,0,0,0],2],[53,3,null,null,0,[0,0,0,0,0,0],5],[54,3,null,null,0,[0,0,0,0,0,0],3],[55,2,null,null,0,[0,0,0,0,0,0],1],[56,2,null,null,0,[0,0,0,0,0,0],1],[57,0,null,null,0,[0,0,0,0,0,0],1],[58,0,null,null,0,[0,0,0,0,0,0],1],[59,2,null,null,0,[0,0,0,0,0,0],1],[60,2,null,null,0,[0,0,0,0,0,0],1],[61,2,null,null,0,[0,0,0,0,0,0],1],[62,2,null,null,0,[0,0,0,0,0,0],1],[63,2,null,null,0,[0,0,0,0,0,0],1],[64,2,null,null,0,[0,0,0,0,0,0],1],[65,2,null,null,0,[0,0,0,0,0,0],1],[66,2,null,null,0,[0,0,0,0,0,0],1],[67,2,null,null,0,[0,0,0,0,0,0],1],[68,2,null,null,0,[0,0,0,0,0,0],1],[69,0,null,null,0,[0,0,0,0,0,0],1],[70,2,null,null,0,[0,0,0,0,0,0],1],[71,2,null,null,0,[0,0,0,0,0,0],1],[72,2,null,null,0,[0,0,0,0,0,0],1],[73,2,null,null,0,[0,0,0,0,0,0],1],[74,2,null,null,0,[0,0,0,0,0,0],1],[75,2,null,null,0,[0,0,0,0,0,0],1],[76,2,null,null,0,[0,0,0,0,0,0],1],[77,2,null,null,0,[0,0,0,0,0,0],1],[78,0,null,null,0,[0,0,0,0,0,0],1],[79,1,null,null,0,[0,0,0,0,0,0],1],[80,2,null,null,0,[0,0,0,0,0,0],1],[81,2,null,null,0,[0,0,0,0,0,0],1],[82,2,null,null,0,[0,0,0,0,0,0],1],[83,3,null,null,0,[0,0,0,0,0,0],1],[84,3,null,null,0,[0,0,0,0,0,0],1],[85,2,null,null,0,[0,0,0,0,0,0],1],[86,2,null,null,0,[0,0,0,0,0,0],1],[86,3,null,null,0,[0,0,0,0,0,0],1],[87,2,null,null,0,[0,0,0,0,0,0],1],[88,3,null,null,0,[0,0,0,0,0,0],1],[89,2,null,null,0,[0,0,0,0,0,0],1],[90,3,null,null,0,[0,0,0,0,0,0],1],[91,2,null,null,0,[0,0,0,0,0,0],1],[92,3,null,null,0,[0,0,0,0,0,0],1],[93,2,null,null,0,[0,0,0,0,0,0],1],[93,3,null,null,0,[0,0,0,0,0,0],1],[94,2,null,null,0,[0,0,0,0,0,0],1],[94,3,null,null,0,[0,0,0,0,0,0],1],[95,2,null,null,0,[0,0,0,0,0,0],1],[96,2,null,null,0,[0,0,0,0,0,0],1],[97,2,null,null,0,[0,0,0,0,0,0],1],[97,3,null,null,0,[0,0,0,0,0,0],1],[98,2,null,null,0,[0,0,0,0,0,0],1],[99,2,null,null,0,[0,0,0,0,0,0],1],[100,2,null,null,0,[0,0,0,0,0,0],1],[101,3,null,null,0,[0,0,0,0,0,0],1],[102,2,null,null,0,[0,0,0,0,0,0],1],[102,3,null,null,0,[0,0,0,0,0,0],1],[103,2,null,null,0,[0,0,0,0,0,0],1],[103,3,null,null,0,[0,0,0,0,0,0],1],[104,3,null,null,0,[0,0,0,0,0,0],1]]};
const STANDARD_CAMPAIGN='L127-standard-roster-v2',STANDARD_KEY='mengbeast-standard-roster-L127-v2',STANDARD_BACKUP='mengbeast-standard-roster-L127-v2-before';
const LEVEL_CORRECTION_L128_KEY='mengbeast-pet-level-correction-L128-v1',LEVEL_CORRECTION_L128_BACKUP=LEVEL_CORRECTION_L128_KEY+'-before';
const STANDARD_FIELDS=['owned','qualities','builds','forms','formBreakthroughs','petIndividuals','formQuests','formUnlocks','formQuestRevision','appearance','appearanceInstance','birth','coins','xp','wins','journeyClearedTotal','journeyModes','stageCleared','idleSince','idlePet','idleHarvest','idleRevision','idleEggTicks','idleDropTicks','idleDropMisses','ownedLevelReset','wechatCoinGiftL114','trialGift20261225','eggs','levelCorrectionL128'];
const STANDARD_TEAM_KEYS=['mengbeast-party-formation-v1','mengbeast-trial-party-formation-v1','mengbeast-lineup-v24','mengbeast-lineup-instances-v1'];
const standardClone=x=>JSON.parse(JSON.stringify(x));
const standardInt=n=>Number.isSafeInteger(n)&&n>=0;
function standardMarker(x){return x&&x.campaign===STANDARD_CAMPAIGN&&standardInt(x.seq)&&Array.isArray(x.targets)&&x.targets.every(resetKeySpecies)?{campaign:STANDARD_CAMPAIGN,seq:x.seq,targets:[...new Set(x.targets)]}:null}
function standardSnapshot(d){return Object.fromEntries(STANDARD_FIELDS.filter(k=>Object.hasOwn(d,k)).map(k=>[k,standardClone(d[k])]))}
function standardCheckpoint(storage){
 const correction=storage.getItem(LEVEL_CORRECTION_L128_KEY),raw=correction??storage.getItem(STANDARD_KEY);if(raw===null)return null;const cp=JSON.parse(raw),m=standardMarker(cp?.marker);if(correction!==null&&cp?.latest?.levelCorrectionL128!==true)throw standardError('Invalid L128 level correction checkpoint');
 if(!m||!cp.latest||!Array.isArray(cp.latest.owned)||!standardInt(cp.latest.coins)||!standardInt(cp.latest.xp)||!cp.latest.journeyModes)throw standardError('Invalid standard roster checkpoint');
 return {marker:m,latest:cp.latest};
}
function standardError(message='Standard roster changed in another tab; reload'){return Object.assign(Error(message),{code:'STANDARD_ROSTER_STALE'})}
function standardPayload(){
 const t=STANDARD_TEMPLATE;if(!t)return null;
 if(t.v!==3||!['normal','rare','legendary'].every(k=>standardInt(t.eggs?.[k]))||!standardInt(t.total)||t.total<1||!standardInt(t.coins)||!standardInt(t.accountXP)||!Array.isArray(t.roster)||!t.journey||!standardInt(t.journey.total)||!standardInt(t.journey.historicalEasyPractice))throw standardError('Invalid standard roster template');
 const rows=[],groups=new Map();let sum=0;
 for(const row of t.roster){
  if(!Array.isArray(row)||row.length!==7)throw standardError('Invalid standard roster row');
  let [id,q,form,breakthrough,xp,alloc,count]=row;
  if(typeof q==='string')q=['common','fine','elite','legendary'].indexOf(q);
  if(!ALL.includes(id)||!Number.isInteger(q)||q<qualityMin(id)||q>qualityMax(id)||!standardInt(xp)||xp>SAFE_PET_XP||!standardInt(count)||!count||!Array.isArray(alloc)||alloc.length!==6||!alloc.every(standardInt)||!(form===null||form===FORM_EVOLUTIONS[id]?.id)||!(breakthrough===null||breakthrough===FORMS[id]?.id&&form===breakthrough))throw standardError('Invalid standard roster pet');
  const cap=qualityLevelCap(q);if(Number.isFinite(cap)&&xp>xpForLevel(cap)&&!breakthrough)throw standardError('Invalid standard roster level');
  const item={id,quality:['common','fine','elite','legendary'][q],xp,alloc:alloc.slice(),form,breakthrough,count};rows.push(item);if(!groups.has(id))groups.set(id,[]);groups.get(id).push(item);sum+=count;
 }
 if(sum!==t.total||sum>5000)throw standardError('Invalid standard roster total');
 for(const list of groups.values())if(list.reduce((n,r)=>n+(r.quality==='legendary'?0:r.count),0)>1)throw standardError('Invalid standard roster duplicate');
 const p=t.journey.progress,a=t.journey.active;
 if(!JOURNEY_REGIONS.includes(a?.region)||!JOURNEY_DIFFICULTIES.includes(a?.difficulty)||!JOURNEY_REGIONS.every(r=>JOURNEY_DIFFICULTIES.every(k=>standardInt(p?.[r]?.[k])&&p[r][k]<=200)))throw standardError('Invalid standard journey');
 const j={journeyClearedTotal:t.journey.total,stageCleared:0},raw={journeyModes:{version:2,revision:0,active:standardClone(a),progress:standardClone(p),historicalEasyPractice:t.journey.historicalEasyPractice}};
 normalizeJourneyModes(j,raw);
 if(j.journeyClearedTotal!==t.journey.total||JSON.stringify(j.journeyModes.active)!==JSON.stringify(a)||!JOURNEY_REGIONS.every(r=>JOURNEY_DIFFICULTIES.every(k=>j.journeyModes.progress[r][k]===p[r][k])))throw standardError('Inconsistent standard journey');
 return {t,groups,j};
}
function standardShape(d,id,key){
 const v=individualView(d,id,key);if(!v)return null;const b=creatureBuild(v,id);return [ ['common','fine','elite','legendary'][b.quality],b.xp,rawResetAlloc(v.builds?.[id]?.alloc),activePureForm(d,id,key)?.id||b.form||null,b.breakthrough||null ];
}
function standardDesired(r){return [r.quality,r.xp,r.alloc,r.form,r.breakthrough]}
function standardTeamCleanup(storage,d){
 for(const key of STANDARD_TEAM_KEYS){const raw=resetJSON(storage,key);if(!raw)continue;
  if(key==='mengbeast-lineup-v24'){if(Array.isArray(raw)){const ids=[...new Set(raw.filter(id=>d.owned.includes(id)&&combatReady(id)))];if(JSON.stringify(ids)!==JSON.stringify(raw))storage.setItem(key,JSON.stringify(ids))}else storage.removeItem(key);continue}
  if(key==='mengbeast-lineup-instances-v1'){const v={};for(const [n,k] of Object.entries(raw)){const id=+n;if(d.owned.includes(id)&&combatReady(id))v[id]=validIndividual(d,id,k)?k:primaryIndividual(id)}if(JSON.stringify(v)!==JSON.stringify(raw))storage.setItem(key,JSON.stringify(v));continue}
  if(!Array.isArray(raw.ids)||raw.ids.length!==5||new Set(raw.ids).size!==5||!raw.ids.every(id=>d.owned.includes(id)&&combatReady(id))){storage.removeItem(key);continue}
  raw.instances=Object.fromEntries(raw.ids.map(id=>[id,validIndividual(d,id,raw.instances?.[id])?raw.instances[id]:primaryIndividual(id)]));storage.setItem(key,JSON.stringify(raw));
 }
}
function standardApply(d,payload){
 const {t,groups,j}=payload,old=standardClone(d),retained=new Set(),used=new Set(),oldKeys=new Set(Object.keys(old.petIndividuals||{})),oldAppearance=appearanceKey(d);
 const shapes=new Map();for(const id of old.owned)for(const key of individualKeys(d,id))shapes.set(key,JSON.stringify(standardShape(d,id,key)));
 d.owned=[...groups.keys()];d.qualities={};d.builds=Object.fromEntries(Object.entries(old.builds||{}).filter(([id])=>specialSpecies(+id)));d.forms={};d.formBreakthroughs={};d.petIndividuals={};d.formUnlocks={};d.formQuests={};
 for(const [id,gr] of groups){const rows=gr.flatMap(r=>Array.from({length:r.count},()=>r)),primary=primaryIndividual(id),primaryShape=shapes.get(primary);let i=rows.findIndex(r=>r.quality!=='legendary');if(i<0)i=rows.findIndex(r=>JSON.stringify(standardDesired(r))===primaryShape);if(i<0)i=0;
  const primaryRow=rows.splice(i,1)[0],available=individualKeys(old,id).filter(k=>k!==primary),chosen=[];
  function install(r,key){used.add(key);retained.add(key);const legacy=FORMS[id]?.id===r.form?r.form:null,br=r.breakthrough||null;
   if(key===primary){d.qualities[id]=r.quality;d.builds[id]={xp:r.xp,alloc:r.alloc.slice()};if(legacy)d.forms[id]=legacy;if(br)d.formBreakthroughs[id]=br;}
   else {const prev=old.petIndividuals?.[key];d.petIndividuals[key]={species:id,quality:r.quality,xp:r.xp,alloc:r.alloc.slice(),form:legacy,breakthrough:br,created:prev?.created??chosen.length,rev:Math.max(prev?.rev||0,Date.now())+1}}
   if(r.form&&FORM_EVOLUTIONS[id]?.id===r.form)d.formUnlocks[key]={species:id,form:r.form,active:true};
   const q=old.formQuests?.[key];if(q&&q.species===id&&q.form===FORM_EVOLUTIONS[id]?.id)d.formQuests[key]={...q,start:t.journey.total,last:t.journey.total};
  }
  install(primaryRow,primary);let serial=0;
  for(const r of rows){let n=available.findIndex(k=>shapes.get(k)===JSON.stringify(standardDesired(r)));if(n<0&&available.length)n=0;let key=n>=0?available.splice(n,1)[0]:null;
   if(!key){do{key='i-'+id+'-l127-standard-'+(++serial)}while(used.has(key)||oldKeys.has(key))}
   chosen.push(key);install(r,key)
  }
 }
 if(!d.owned.includes(old.appearance)||!validIndividual(d,old.appearance,oldAppearance)){d.appearance= d.owned.includes(old.appearance)?old.appearance:(d.owned.find(combatReady)||d.owned[0]);d.appearanceInstance=primaryIndividual(d.appearance)}else{d.appearance=old.appearance;d.appearanceInstance=oldAppearance}
 d.coins=t.coins;d.xp=t.accountXP;d.eggs=standardClone(t.eggs);d.trialGift20261225=true;d.journeyClearedTotal=t.journey.total;d.journeyModes=standardClone(j.journeyModes);d.journeyModes.revision=Math.min(Number.MAX_SAFE_INTEGER,journeyModeState(old).revision+1);d.stageCleared=j.stageCleared;d.formQuestRevision=Math.min(Number.MAX_SAFE_INTEGER,formNumber(old.formQuestRevision)+1);
 // A pending idle session belongs to pre-rollout roster/balances; close without retroactive reward.
 if(d.idleSince){const h=idleHarvestReport(d);if(h){h.endedAt=Math.max(Date.now(),h.startedAt,d.idleSince);d.idleHarvest=h}d.idleSince=0;d.idlePet=null;d.idleRevision=Math.min(Number.MAX_SAFE_INTEGER,idleInt(d.idleRevision)+1)}
 d.wechatCoinGiftL114=true;d.ownedLevelReset={campaign:OWNED_LEVEL_RESET_CAMPAIGN,epoch:OWNED_LEVEL_RESET_CAMPAIGN+'-epoch',seq:0,targets:[]};
 d.standardRoster={campaign:STANDARD_CAMPAIGN,seq:0,targets:[...retained]};return d
}
function standardRestore(storage,key,x,cp,skipWrites){
 if(!cp||!x||x.v!==VERSION)return x;
 const next={...x,...standardClone(cp.latest),standardRoster:standardClone(cp.marker)};
 if(!skipWrites){if(cp.latest.levelCorrectionL128===true&&storage.getItem(STANDARD_KEY)!==JSON.stringify(cp))storage.setItem(STANDARD_KEY,JSON.stringify(cp));if(JSON.stringify(x)!==JSON.stringify(next))storage.setItem(key,JSON.stringify(next));const archive=resetJSON(storage,PET_ARCHIVE);if(JSON.stringify(archive)!==JSON.stringify(next.petIndividuals||{}))storage.setItem(PET_ARCHIVE,JSON.stringify(next.petIndividuals||{}));const j=resetJSON(storage,JOURNEY_MODE_ARCHIVE);if(JSON.stringify(j)!==JSON.stringify(next.journeyModes))storage.setItem(JOURNEY_MODE_ARCHIVE,JSON.stringify(next.journeyModes))}
 return next;
}
function startStandardRoster(storage,key,d,x,payload){
 const existing=standardCheckpoint(storage);if(existing)return normalize(standardRestore(storage,key,x,existing,false));
 if(!payload||d.birth?.status!=='complete')return d;
 if(storage.getItem(STANDARD_BACKUP)===null){const teams={};for(const k of STANDARD_TEAM_KEYS){const v=resetJSON(storage,k);if(v!==null)teams[k]=v}storage.setItem(STANDARD_BACKUP,JSON.stringify({campaign:STANDARD_CAMPAIGN,affected:standardSnapshot(d),teams}))}
 const staged=standardApply(d,payload),cp={marker:standardClone(staged.standardRoster),latest:standardSnapshot(staged)};
 // Checkpoint first; a partial main or archive write is repaired on the next load.
 const concurrent=standardCheckpoint(storage);if(concurrent)return normalize(standardRestore(storage,key,x,concurrent,false));
 storage.setItem(STANDARD_KEY,JSON.stringify(cp));storage.setItem(OWNED_LEVEL_RESET_KEY,JSON.stringify({...staged.ownedLevelReset,targets:{}}));storage.setItem(WECHAT_COIN_GIFT_KEY,'1');storage.setItem('mengbeast-holiday-gift-20261225-v1','1');
 storage.setItem(key,JSON.stringify(staged));storage.setItem(PET_ARCHIVE,JSON.stringify(staged.petIndividuals));storage.setItem(JOURNEY_MODE_ARCHIVE,JSON.stringify(staged.journeyModes));standardTeamCleanup(storage,staged);
 return refreshResetBaseline(staged)
}

function commitL128Checkpoint(storage,cp){storage.setItem(LEVEL_CORRECTION_L128_KEY,JSON.stringify(cp));storage.setItem(STANDARD_KEY,JSON.stringify(cp))}
function applyL128Correction(storage,key,d){
 if(!d.standardRoster||d.birth?.status!=='complete')return d;
 const existing=storage.getItem(LEVEL_CORRECTION_L128_KEY);if(existing!==null)return d;
 // Do not reset a second time on an incomplete or manipulated marker.
 if(d.levelCorrectionL128===true)throw standardError('L128 level correction checkpoint unavailable');
 const targets=resetTargets(d),backup={campaign:'L128-pet-level-correction-v1',targets:targets.map(({id,key,level,xp})=>({id,key,level,xp}))};
 if(storage.getItem(LEVEL_CORRECTION_L128_BACKUP)===null)storage.setItem(LEVEL_CORRECTION_L128_BACKUP,JSON.stringify(backup));
 for(const t of targets)setResetXP(d,t.key,0,null,true);
 d.levelCorrectionL128=true;d.standardRoster={campaign:STANDARD_CAMPAIGN,seq:d.standardRoster.seq+1,targets:targets.map(t=>t.key)};
 const cp={marker:standardClone(d.standardRoster),latest:standardSnapshot(d)};
 if(storage.getItem(LEVEL_CORRECTION_L128_KEY)!==null){const concurrent=standardCheckpoint(storage);return normalize(standardRestore(storage,key,resetJSON(storage,key),concurrent,false))}
 commitL128Checkpoint(storage,cp);storage.setItem(key,JSON.stringify(d));storage.setItem(PET_ARCHIVE,JSON.stringify(d.petIndividuals||{}));return refreshResetBaseline(d)
}

function standardGuard(d,latest){const m=standardMarker(latest.standardRoster);if(!m)return;if(!standardMarker(d.standardRoster)||d.standardRoster.seq!==m.seq)throw standardError();}
function standardCommit(storage,d,latest){const m=standardMarker(latest.standardRoster);if(!m)return;
 const current=standardCheckpoint(storage);if(!current||current.marker.seq!==m.seq)throw standardError();
 const targets=d.owned.flatMap(id=>individualKeys(d,id));d.standardRoster={campaign:STANDARD_CAMPAIGN,seq:m.seq+1,targets};
 const cp={marker:d.standardRoster,latest:standardSnapshot(d)};if(d.levelCorrectionL128===true)commitL128Checkpoint(storage,cp);else storage.setItem(STANDARD_KEY,JSON.stringify(cp))
}

const PET_ARCHIVE='mengbeast-pet-individuals-v1';
// One-time owner-approved chapter 1 Easy restart; preserve all other slots and lifetime wins.
const EASY_RESTART_KEY='mengbeast-water-easy-restart-L130-v1';
function easyRestartRecord(storage,d){storage.setItem(EASY_RESTART_KEY,JSON.stringify({m:d.journeyModes,total:journeyTotal(d),formRevision:formNumber(d.formQuestRevision)}))}
function easyRestartOnLoad(storage,key,d,x,skip){
 if(skip||!x||x.v!==VERSION||d.birth?.status!=='complete')return d;
 let saved;try{saved=JSON.parse(storage.getItem(EASY_RESTART_KEY)||"null")}catch{}const m=journeyModeState(d);
 if(saved?.m?.easyRestartL130===true){
  if(!m.easyRestartL130||m.revision<saved.m.revision||(!x.journeyModes?.easyRestartL130)){
   d.journeyModes=JSON.parse(JSON.stringify(saved.m));d.journeyClearedTotal=Math.max(journeyTotal(d),saved.total);d.formQuestRevision=Math.max(formNumber(d.formQuestRevision),saved.formRevision);d.stageCleared=journeyProgress(d,d.journeyModes.active.region,d.journeyModes.active.difficulty)%20;
  }else return d;
 }else if(!m.easyRestartL130){
  m.restartUnlocks={forest:journeyModeUnlocked(d,'forest','easy'),waterHard:journeyModeUnlocked(d,'water','hard'),waterHell:journeyModeUnlocked(d,'water','hell')};
  m.easyRestartL130=true;m.progress.water.easy=0;m.active={region:'water',difficulty:'easy'};m.revision++;d.stageCleared=0;formBump(d);easyRestartRecord(storage,d);
 }else {easyRestartRecord(storage,d);return d}
 if(d.standardRoster)standardCommit(storage,d,d);
 storage.setItem(key,JSON.stringify(d));storage.setItem(JOURNEY_MODE_ARCHIVE,JSON.stringify(d.journeyModes));return d
}
function loadPersisted(storage,key='mengbeast-city-v2-state',skipLevelReset=false){
 let x;try{x=JSON.parse(storage.getItem(key)||'null')}catch{}
 const cp=standardCheckpoint(storage);if(cp&&x?.v===VERSION)x=standardRestore(storage,key,x,cp,skipLevelReset);
 let d=normalize(x);try{const side=JSON.parse(storage.getItem(PET_ARCHIVE)||'null');if(!cp&&side&&x&&x.v===VERSION){const merged={...(d.petIndividuals||{})};for(const [k,a] of Object.entries(side))if(!(resetTarget(d,k)&&merged[k])&&(!merged[k]||(a.rev||0)>(merged[k].rev||0)))merged[k]=a;normalizeIndividuals(d,{...d,petIndividuals:merged})}}catch{}try{const a=JSON.parse(storage.getItem(JOURNEY_MODE_ARCHIVE)||"null"),legacy=JSON.parse(storage.getItem(LEGACY_JOURNEY_MODE_ARCHIVE)||"null");if(!cp&&x&&x.v===VERSION){if(a?.version===2&&Number.isSafeInteger(a.revision)&&(x.journeyModes?.version!==2||a.revision>journeyModeState(d).revision))normalizeJourneyModes(d,{journeyModes:a});else if(!a&&x.journeyModes?.version!==2&&legacy?.version===1&&Number.isSafeInteger(legacy.revision)&&legacy.revision+1>journeyModeState(d).revision)normalizeJourneyModes(d,{journeyModes:legacy})}}catch{}try{if(x&&x.v===VERSION&&storage.getItem(WECHAT_COIN_GIFT_KEY)==="1")d.wechatCoinGiftL114=true}catch{}if(!cp&&!d.standardRoster&&STANDARD_TEMPLATE&&!skipLevelReset&&x?.v===VERSION&&d.birth?.status==='complete')d=startStandardRoster(storage,key,d,x,standardPayload());
 if(!d.standardRoster)d=reconcileOwnedReset(storage,key,d,x,skipLevelReset);else if(!skipLevelReset){d=applyL128Correction(storage,key,d);storage.setItem(WECHAT_COIN_GIFT_KEY,'1');storage.setItem('mengbeast-holiday-gift-20261225-v1','1');standardTeamCleanup(storage,d)}d=easyRestartOnLoad(storage,key,d,x,typeof skipLevelReset!=="undefined"&&skipLevelReset);return rememberFormBaseline(rememberIdleBaseline(d));
}
function persist(storage,key,d){
 const latest=loadPersisted(storage,key);if(latest.journeyModes?.easyRestartL130&&!d.journeyModes?.easyRestartL130)throw Object.assign(Error("Chapter restart applied; reload"),{code:"JOURNEY_STALE"});standardGuard(d,latest);guardOwnedResetWrite(d,latest);const hasSave=!!storage.getItem(key),idleMerged=hasSave?preserveNewerIdle(d,latest):null;
 if(hasSave){
  preserveNewerForms(d,latest,idleMerged);
  if(!(latest.birth?.status==="pending"&&d.birth?.status==="revealed"&&d.birth?.mode==="new"))d.owned=[...new Set([...d.owned,...latest.owned])];d.petIndividuals ||= {};
  for(const [k,a] of Object.entries(latest.petIndividuals||{}))if(!d.petIndividuals[k]||(a.rev||0)>(d.petIndividuals[k].rev||0))d.petIndividuals[k]=a;
  for(const a of Object.values(d.petIndividuals))if(!d.owned.includes(a.species))d.owned.push(a.species); if(d._petBaseline){const base=JSON.parse(d._petBaseline);for(const [i,k] of ['qualities','builds','forms','formBreakthroughs'].entries()){
   const fields=d[k]||(d[k]={}),prev=base[i]||{},fresh=latest[k]||{};for(const id of new Set([...Object.keys(prev),...Object.keys(fresh),...Object.keys(fields)]))if(JSON.stringify(fields[id])===JSON.stringify(prev[id])){if(Object.hasOwn(fresh,id))fields[id]=fresh[id];else delete fields[id]}
  }
  if(d.appearance===base[4]&&d.appearanceInstance===base[5]){d.appearance=latest.appearance;d.appearanceInstance=latest.appearanceInstance}}
 }
 // A previously evidenced legacy evolution cannot be removed by an older tab.
 for(const id of d.owned||[]){const f=FORMS[id];if(f&&(activeForm(d,id)||activeForm(latest,id))){d.forms ||= {};d.forms[id]=f.id}if(f&&activeBreakthrough(latest,id)){d.formBreakthroughs ||= {};d.formBreakthroughs[id]=f.id}}
 for(const [key,a] of Object.entries(d.petIndividuals||{})){const f=FORMS[a.species],prior=latest.petIndividuals?.[key];if(f&&(a.form===f.id||a.breakthrough===f.id||prior?.form===f.id||prior?.breakthrough===f.id))a.form=f.id;if(f&&prior?.breakthrough===f.id)a.breakthrough=f.id;}
 for(const id of d.owned||[])if(isFixedLegendary(id))d.qualities[id]='legendary';for(const a of Object.values(d.petIndividuals||{}))if(isFixedLegendary(a.species))a.quality='legendary';
 applyMergedIdlePetXP(d,idleMerged,latest);d.petVersion=1;d.appearanceInstance=appearanceKey(d);
 d.wechatCoinGiftL114=d.wechatCoinGiftL114===true||latest.wechatCoinGiftL114===true;
 const levelResetCommit=d.standardRoster?null:prepareOwnedResetCommit(storage,d,latest);journeyModeState(d);standardCommit(storage,d,latest);storage.setItem(key,JSON.stringify(d));if(d.wechatCoinGiftL114)storage.setItem(WECHAT_COIN_GIFT_KEY,"1");storage.setItem(PET_ARCHIVE,JSON.stringify(d.petIndividuals||{}));storage.setItem(JOURNEY_MODE_ARCHIVE,JSON.stringify(d.journeyModes));if(d.journeyModes?.easyRestartL130)easyRestartRecord(storage,d);(storage,levelResetCommit);
 Object.defineProperty(d,'_petBaseline',{value:JSON.stringify([d.qualities,d.builds,d.forms,d.formBreakthroughs,d.appearance,d.appearanceInstance]),writable:true,configurable:true,enumerable:false});rememberIdleBaseline(d);rememberFormBaseline(d);
}

const api={FEATURES,STANDARD_CAMPAIGN,OWNED_LEVEL_RESET_CAMPAIGN,OWNER_LEVEL_RESET_AUTOMATIC,previewOwnedLevelReset,applyOwnedLevelResetOnce,FORM_HEART_ID,FORM_HEART_PRICE,PURE_FORMS,FORM_EVOLUTIONS,FORM_QUEST_TARGET,formHeartCount,formQuestStatus,startFormQuest,claimFormQuest,buyFormHeart,unlockPureForm,setPureForm,activePureForm,primaryIndividual,individualKeys,validIndividual,appearanceKey,individualView,partyView,editIndividual,loadPersisted,persist,VERSION,FORMS,activeForm,setForm,activeBreakthrough,canBreakthrough,breakthroughForm,formStats,ALL,GEMS,isOrdinary,isElite,isTrainable,isNative,isFixedLegendary,isLegendarySpecies,qualityMin,qualityMax,canAscendBeyondLegend,tribeIndex,combatReady,fresh,normalize,grantBirth,finishBirth,applyTrialGift,applyWeChatCoinGift,qualityIndex,effectiveTier,isSacredTranscended,qualityLevelCap,creatureLevelCap,xpForLevel,levelFromXP,levelForQuality,levelGrowth,freePointBudget,levelStage,creatureProgress,creatureLevel,creatureBuild,assignPoints,grantCreatureXP,battleXPRecipients,grantBattleXP,setAppearance,lv,dayKey,resetDaily,recordDaily,questList,claimQuest,findEgg,eggQuality,hatch,hatchTen,canGetSacredBonus,SACRED_TEN_CHANCE,INCUBATION_MS,startIncubation,claimIncubation,accelerationCost,accelerateIncubation,fight,journeyTotal,journeyMode,journeyProgress,journeyModeUnlocked,selectJourneyMode,journeyContext,sameJourneyContext,journeyRound,journeyLocation,journeyRoundLocation,JOURNEY_SECTION_WINS,JOURNEY_CHAPTER_SECTIONS,JOURNEY_CHAPTER_WINS,JOURNEY_DIFFICULTY_RULES,journeyPlan,journeyPortraits,journeyKind,journeyAverage,journeyReward,journeyEncounter,clearJourney,startIdle,settleIdle,stopIdle,idleHarvestReport,recordIdleItem,buyGem,WEAPON_TRIBES,WEAPON_ROLES,WEAPON_GRADES,WEAPONS,weaponById,weaponName,weaponCount,weaponCompatible,grantWeapon,buyWeapon,BAG_CATEGORIES,bagSummary,GUARDIANS,guardianById,guardianName,guardianCount,buyGuardian,SPECIAL_SPECIES,specialSpecies,specialSpeciesName,SACRED_LOGIN_TARGET,recordSacredLogin,sacredActivityProgress,claimSacredEgg,hatchSacredEgg,specialOwned,appearanceOwned};if(typeof module!=='undefined')module.exports=api;else g.CityState=api;
})(typeof window==='undefined'?globalThis:window);

;

;/* new-notices.js */
/* Local unread content ledger v1. Independent of the gameplay save and all RNG/rewards.
   Baseline existing save silently. Real public inventory/individual/quest changes produce
   independent deterministic event tokens; per-token ACKs never overwrite newer arrivals.
   A list/category view does not acknowledge a specific entry. */
(function(g){'use strict';
const C=g.CityState||(typeof module!=='undefined'?require('./city-state.js'):null);
const KEY='mengbeast-city-v2-state',PREFIX='mengbeast-new-notices-v1:';
const knownKinds=['pet','item','task'];
const sortedEntries=o=>Object.entries(o||{}).sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0);
const safeCount=n=>Number.isSafeInteger(n)&&n>0?n:0;
function snapshot(d,now){
 // Snapshot is fully detached; questList resets a day on this private copy only.
 const qd={...d,daily:{...(d.daily||{}),claimed:[...(d.daily?.claimed||[])]}};
 const pet={},item={},task={};
 for(const id of C.appearanceOwned(d))for(const k of C.individualKeys(d,id))pet[k]=id;
 const items=(category,map)=>{for(const [id,n] of sortedEntries(map))if(safeCount(n))item[category+':'+id]=n};
 items('weapons',d.weaponInventory);items('gems',d.gems);
 items('eggs',{normal:d.eggs?.normal,rare:d.eggs?.rare,legendary:d.eggs?.legendary,sacred:d.sacredEggs});
 items('spirits',d.spiritInventory);items('materials',d.materialInventory);items('quests',d.questInventory);
 for(const q of C.questList(qd,now))task[q.id]={generation:q.daily?qd.daily.day:'once',ready:!!q.complete&&!q.claimed};
 for(const [key,q] of Object.entries(d.formQuests||{}))task['form:'+key]={generation:String(q.start),ready:q.wins>=60&&q.elite>=10&&q.guardian>=3&&!q.claimed};
 const p=C.sacredActivityProgress(d);
 task.sacredLogin={generation:'once',ready:!!p.ready&&!d.sacredEggs&&!(d.specialOwned||[]).length};
 return {pet:Object.fromEntries(sortedEntries(pet)),item:Object.fromEntries(sortedEntries(item)),task:Object.fromEntries(sortedEntries(task))};
}
function transitions(a,b){
 const changes=[];
 for(const [id,species] of sortedEntries(b.pet))if(!Object.hasOwn(a.pet||{},id))changes.push({kind:'pet',id,species});
 for(const [id,n] of sortedEntries(b.item)){
  const previous=safeCount(a.item?.[id]);if(n>previous)changes.push({kind:'item',id,category:id.split(':')[0],delta:n-previous});
 }
 for(const [id,t] of sortedEntries(b.task)){
  const old=a.task?.[id];
  if(!old||old.generation!==t.generation||(!old.ready&&t.ready))changes.push({kind:'task',id,generation:t.generation,ready:t.ready});
 }
 return changes;
}
// Small deterministic dual fingerprint for transition deduplication, not a security hash.
// Actual source snapshots are also compared byte-for-byte before committing their baseline.
function fingerprint(s){
 let x=2166136261,y=0x9e3779b9;
 for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);x=Math.imul(x^c,16777619);y=Math.imul(y^c,2246822519);y^=y>>>13}
 return (x>>>0).toString(36)+'-'+(y>>>0).toString(36);
}
function create({storage,key=KEY,clock=()=>Date.now(),autoHook=false,eventTarget=null}={}){
 if(!storage)throw new TypeError('Storage required');
 // An explicit alternate gameplay key has its own ledger (useful for isolated tests).
 const prefix=key===KEY?PREFIX:PREFIX+encodeURIComponent(key)+':';
 const baselineKey=prefix+'baseline',stampKey=prefix+'stamp',eventPrefix=prefix+'event:',ackPrefix=prefix+'ack:';
 let active=null,cache=null,cacheStamp=null,dirty=true,syncing=false,queued=false,seq=0,hooked=false,storageTimer=null;const origins=new WeakMap(),rawLoad=C.loadPersisted;
 const subscribers=new Set();
 const parse=k=>{try{return JSON.parse(storage.getItem(k)||'null')}catch{return null}};
 const get=k=>{try{return storage.getItem(k)}catch{return null}};
 const set=(k,v)=>{storage.setItem(k,typeof v==='string'?v:JSON.stringify(v))};
 const keys=()=>{const out=[];for(let i=0;i<storage.length;i++){const k=storage.key(i);if(typeof k==='string')out.push(k)}return out};
 const validBaseline=v=>v?.version===1&&Number.isSafeInteger(v.revision)&&v.revision>=0&&v.snapshot&&v.snapshot.pet&&v.snapshot.item&&v.snapshot.task;
 function fire(){
  dirty=true;
  if(queued)return;queued=true;
  const run=()=>{queued=false;for(const cb of [...subscribers])try{cb()}catch{}};
  if(typeof queueMicrotask==='function')queueMicrotask(run);else setTimeout(run,0);
 }
 function changed(detail){
  // Stamp is for inexpensive cache invalidation, NEVER a game RNG or reward seed.
  try{set(stampKey,clock()+':'+(++seq)+':'+detail)}catch{}
  fire();
 }
 function capture(now){return snapshot(rawLoad.call(C,storage,key),now)}
 function sync(authored=null){
  if(syncing)return false;syncing=true;let didChange=false;
  try{
   // Never trust a page's possibly stale data object. Always observe the actual saved
   // state; if another tab saves while we operate, verify and retry its newest state.
   for(let attempt=0;attempt<3;attempt++){
    const now=clock(),current=capture(now),curText=JSON.stringify(current);active=current;
    const old=parse(baselineKey);
    if(!validBaseline(old)){
     if(JSON.stringify(capture(now))!==curText)continue;
     set(baselineKey,{version:1,revision:0,snapshot:current});
     didChange=true;break;
    }
    const beforeText=JSON.stringify(old.snapshot);
    if(beforeText===curText)break;
    const revision=old.revision+1,tag=revision.toString(36)+'-'+fingerprint(beforeText+'\n'+curText);
    const delta=transitions(old.snapshot,current).filter(e=>!authored||authored.has(e.kind+":"+e.id));
    // Check latest state before recording actual changes. The per-transition/token
    // records survive independent writes in other tabs; same transition is idempotent.
    if(JSON.stringify(capture(now))!==curText)continue;
    for(const e of delta){
     const token=tag+':'+encodeURIComponent(e.kind+':'+e.id);
     if(get(eventPrefix+token)===null&&get(ackPrefix+token)===null){const original=authored?.get(e.kind+":"+e.id);set(eventPrefix+token,{...e,...(e.kind==="item"&&original?{delta:Math.min(e.delta,original.delta)}:{}),token,at:now})}
    }
    didChange=true;
    if(JSON.stringify(capture(now))!==curText)continue;
    // Avoid regressing the shared baseline after another context has advanced it.
    const latest=parse(baselineKey);
    if(validBaseline(latest)&&latest.revision>old.revision&&JSON.stringify(latest.snapshot)!==curText)continue;
    if(!validBaseline(latest)||JSON.stringify(latest.snapshot)!==curText)set(baselineKey,{version:1,revision,snapshot:current});
    break;
   }
  }catch{/* An unread UI failure must never prevent gameplay from saving. */}
  finally{syncing=false;if(didChange)changed('sync')}
  return didChange;
 }
 function visible(e,s){
  const s0=s?.[e.kind];
  // Unavailable zero-stock/removed entities cannot produce a ghost entrance badge;
  // their unread event is kept and will reappear if the item/individual returns.
  return !!s0&&Object.hasOwn(s0,e.id);
 }
 function rebuild(){
  const base=parse(baselineKey);
  if(validBaseline(base))active=base.snapshot;
  const events=[];
  for(const k of keys()){
   if(!k.startsWith(eventPrefix))continue;
   const e=parse(k);
   if(!e||!knownKinds.includes(e.kind)||typeof e.id!=='string'||typeof e.token!=='string'||get(ackPrefix+e.token)!==null)continue;
   if(visible(e,active))events.push(e);
  }
  const byKind={pet:new Map(),item:new Map(),task:new Map()};
  for(const e of events){const m=byKind[e.kind];if(!m.has(e.id))m.set(e.id,[]);m.get(e.id).push(e)}
  cache=byKind;cacheStamp=get(stampKey);dirty=false;return cache;
 }
 function index(force=false){return force||dirty||!cache||cacheStamp!==get(stampKey)?rebuild():cache}
 function list(kind,category){
  if(!knownKinds.includes(kind))return [];
  return [...index()[kind].keys()].filter(id=>!category||kind!=='item'||id.startsWith(category+':')).sort();
 }
 function has(kind,id){return knownKinds.includes(kind)&&index()[kind].has(String(id))}
 function count(kind,category){
  if(kind==null)return knownKinds.reduce((n,k)=>n+index()[k].size,0);
  return list(kind,category).length;
 }
 function tokens(kind,id){if(!knownKinds.includes(kind))return [];return (index(true)[kind].get(String(id))||[]).map(e=>e.token)}
 function read(kind,id,onlyTokens=null){
  if(!knownKinds.includes(kind))return false;
  const events=index(true)[kind].get(String(id))||[],allow=Array.isArray(onlyTokens)?new Set(onlyTokens):null;
  let wrote=false;
  try{
   for(const e of events){
    if(allow&&!allow.has(e.token))continue;
    // Acknowledge this exact event only, never a mutable aggregate. New arrivals
    // racing this read use new tokens and remain unread.
    if(get(ackPrefix+e.token)===null){set(ackPrefix+e.token,clock());wrote=true}
   }
  }catch{}
  if(wrote)changed(kind+':'+id);
  return wrote;
 }
 function subscribe(fn){if(typeof fn!=='function')return ()=>{};subscribers.add(fn);return ()=>subscribers.delete(fn)}
 function clean(){
  // Old acknowledged tokens are redundant once the baseline has advanced for weeks.
  // Keep still-unread entries regardless of age; no automatic acknowledgement.
  const cutoff=clock()-30*86400000;try{
   for(const k of keys())if(k.startsWith(ackPrefix)&&Number(get(k))<cutoff){
    const token=k.slice(ackPrefix.length);storage.removeItem(eventPrefix+token);storage.removeItem(k);
   }
  }catch{}
 }
 function install(){
  if(hooked)return;hooked=true;sync();clean();
  const original=C.persist,originalLoad=C.loadPersisted;
  C.loadPersisted=function(target,targetKey=KEY){
   const d=originalLoad.apply(this,arguments);
   if(target===storage&&targetKey===key&&d&&typeof d==='object')try{origins.set(d,snapshot(d,clock()))}catch{}
   return d;
  };
  C.persist=function(target,targetKey,data){
   const relevant=target===storage&&targetKey===key;
   let authored=null;
   if(relevant){
    sync();
    // A stale tab may overwrite an inventory count it never actually acquired.
    // Compare the caller's loaded/last-written state to its intended change, then
    // intersect with the real persisted transition. Never rewrite the game save.
    try{const origin=origins.get(data);if(origin)authored=new Map(transitions(origin,snapshot(data,clock())).map(e=>[e.kind+':'+e.id,e]))}catch{}
   }
   const result=original.apply(this,arguments);
   if(relevant){sync(authored);try{origins.set(data,snapshot(data,clock()))}catch{}}
   return result;
  };
  if(eventTarget?.addEventListener){
   eventTarget.addEventListener('storage',e=>{
    if(e.storageArea&&e.storageArea!==storage)return;
    if(e.key===key||e.key===null||e.key==='mengbeast-pet-individuals-v1'){clearTimeout(storageTimer);storageTimer=setTimeout(()=>sync(),40)}
    else if(e.key?.startsWith(prefix)){dirty=true;fire()}
   });
   eventTarget.addEventListener('focus',()=>{sync();fire()});
   eventTarget.document?.addEventListener('visibilitychange',()=>{if(!eventTarget.document.hidden){sync();fire()}});
   // A game left open across midnight notices the five genuinely refreshed daily tasks.
   let observedDay=C.dayKey(clock());eventTarget.setInterval?.(()=>{const day=C.dayKey(clock());if(day!==observedDay){observedDay=day;sync()}},30000);
  }
 }
 const api=Object.freeze({sync,has,count,list,tokens,read,subscribe,install,version:1});
 if(autoHook)install();else sync();
 return api;
}
if(typeof module!=='undefined')module.exports={create,snapshot,transitions};
else {try{g.NewNotices=create({storage:g.localStorage,autoHook:true,eventTarget:g})}catch{g.NewNotices=null}}
})(globalThis);
;

;/* root-sfx.js */
(function(g){
'use strict';
// Recorded, CC0 wood-on-dirt impacts. No synthesized audio.
const paths={tap1:'root-tap1.wav',tap2:'root-tap2.wav',hit:'root-hit.wav',slam:'root-slam.wav'},buffers={};
let context=null,loading=null,counter=0,active=new Set();
function muted(){try{return localStorage.getItem('city-sfx-enabled')==='0'}catch{return false}}
function prepare(){
 if(!context){const AC=g.AudioContext||g.webkitAudioContext;if(!AC)return Promise.resolve(false);try{context=new AC()}catch{return Promise.resolve(false)}}
 if(!loading)loading=Promise.all(Object.entries(paths).map(async([k,path])=>{try{const r=await fetch('assets/'+path+'?v=34');if(!r.ok)return;buffers[k]=await context.decodeAudioData(await r.arrayBuffer())}catch{}})).then(()=>{document.body.dataset.rootSfxReady=String(Object.keys(buffers).length);return !!buffers.hit});
 return loading
}
function unlock(){prepare();if(context&&context.state==='suspended')context.resume().catch(()=>{})}
function play(k,volume=.65){
 if(document.hidden||muted()||!context||context.state!=='running'||!buffers[k])return false;
 const s=context.createBufferSource(),gain=context.createGain();s.buffer=buffers[k];gain.gain.value=Math.max(0,Math.min(1,volume));s.connect(gain).connect(context.destination);active.add(s);s.onended=()=>{active.delete(s);s.disconnect();gain.disconnect()};s.start();document.body.dataset.rootSfxLast=k;document.body.dataset.rootSfxCount=String(++counter);return true
}
for(const event of ['pointerdown','touchend','click','keydown'])document.addEventListener(event,unlock,{capture:true,passive:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden){for(const s of active)try{s.stop()}catch{}}else unlock()});
function stopIfMuted(){if(muted())for(const s of active)try{s.stop()}catch{}}g.addEventListener('game-sfx-change',stopIfMuted);g.addEventListener('storage',e=>{if(e.key==='city-sfx-enabled')stopIfMuted()});if(!document.getElementById('land')||!(/iPhone|iPad|iPod|Android|MicroMessenger/i.test(navigator.userAgent||'')||innerWidth<700))prepare();g.RootSFX={prepare,unlock,play};
})(window);

;

;/* root-eyes.js */
(function(g){
"use strict";
const EYES={"card":[[{"x":255.29,"y":296.49,"rx":6.35,"ry":6.35,"color":[249,239,230],"base":[255.0,296.0],"targets":[[247.0,295.0],[269.0,296.0],[263.0,307.0],[255.0,293.0]]}],[{"x":256.8,"y":296.01,"rx":6.35,"ry":6.35,"color":[247,234,222],"base":[257.0,296.0],"targets":[[247.0,293.0],[271.0,296.0],[264.0,306.0],[257.0,292.0]]}],[{"x":255.59,"y":296.25,"rx":6.35,"ry":5.85,"color":[248,240,232],"base":[256.0,296.0],"targets":[[246.0,293.0],[270.0,296.0],[263.0,306.0],[255.0,292.0]]}],[{"x":255.59,"y":296.74,"rx":6.35,"ry":6.35,"color":[248,237,225],"base":[256.0,297.0],"targets":[[246.0,293.0],[270.0,297.0],[264.0,307.0],[253.0,292.0]]}],[{"x":255.56,"y":296.23,"rx":6.35,"ry":5.85,"color":[248,237,227],"base":[256.0,296.0],"targets":[[246.0,293.0],[270.0,296.0],[262.0,306.0],[256.0,292.0]]}],[{"x":255.76,"y":296.38,"rx":6.85,"ry":6.35,"color":[248,235,223],"base":[256.0,296.0],"targets":[[247.0,294.0],[270.0,296.0],[262.0,306.0],[256.0,293.0]]}],[{"x":257.19,"y":296.48,"rx":6.85,"ry":6.35,"color":[248,237,226],"base":[257.0,296.0],"targets":[[248.0,293.0],[271.0,296.0],[265.0,306.0],[257.0,293.0]]}],[{"x":256.47,"y":296.22,"rx":6.35,"ry":5.85,"color":[247,234,219],"base":[256.0,296.0],"targets":[[247.0,293.0],[271.0,296.0],[265.0,307.0],[256.0,292.0]]}],[{"x":255.45,"y":297.38,"rx":6.35,"ry":5.85,"color":[249,241,232],"base":[255.0,297.0],"targets":[[246.0,293.0],[269.0,297.0],[263.0,307.0],[255.0,293.0]]}],[{"x":255.57,"y":297.9,"rx":6.35,"ry":6.35,"color":[248,239,231],"base":[256.0,298.0],"targets":[[247.0,295.0],[269.0,298.0],[262.0,307.0],[256.0,294.0]]}],[{"x":257.9,"y":297.9,"rx":6.85,"ry":6.35,"color":[249,239,230],"base":[258.0,298.0],"targets":[[250.0,295.0],[272.0,298.0],[265.0,306.0],[258.0,295.0]]},{"x":178.81,"y":297.68,"rx":6.35,"ry":5.85,"color":[247,237,227],"base":[179.0,298.0],"targets":[[167.0,298.0],[186.0,296.0],[179.0,302.0],[179.0,295.0]]}],[{"x":255.53,"y":297.82,"rx":6.35,"ry":6.35,"color":[249,239,230],"base":[256.0,298.0],"targets":[[247.0,295.0],[269.0,298.0],[262.0,307.0],[253.0,293.0]]}]],"down":[[{"x":194.46,"y":215.04,"rx":3.35,"ry":3.85,"color":[249,238,229],"base":[194.0,215.0],"targets":[[191.0,215.0],[202.0,215.0],[198.0,220.0],[194.0,214.0]]}],[{"x":194.38,"y":214.56,"rx":3.85,"ry":3.35,"color":[248,234,221],"base":[194.0,215.0],"targets":[[190.0,214.0],[202.0,215.0],[198.0,220.0],[193.0,212.0]]}],[{"x":194.67,"y":215.0,"rx":3.35,"ry":3.35,"color":[249,238,229],"base":[195.0,215.0],"targets":[[189.0,213.0],[202.0,215.0],[200.0,221.0],[195.0,213.0]]}],[{"x":205.93,"y":201.21,"rx":3.85,"ry":3.85,"color":[250,236,224],"base":[206.0,201.0],"targets":[[202.0,200.0],[215.0,201.0],[212.0,207.0],[203.0,199.0]]}],[{"x":200.72,"y":213.94,"rx":3.35,"ry":3.85,"color":[249,237,227],"base":[201.0,214.0],"targets":[[197.0,214.0],[208.0,214.0],[204.0,219.0],[201.0,213.0]]}],[{"x":206.06,"y":200.91,"rx":3.85,"ry":3.85,"color":[249,234,222],"base":[206.0,201.0],"targets":[[202.0,200.0],[213.0,201.0],[212.0,207.0],[204.0,199.0]]}],[{"x":195.42,"y":214.32,"rx":3.35,"ry":3.85,"color":[249,237,226],"base":[195.0,214.0],"targets":[[192.0,214.0],[203.0,214.0],[199.0,219.0],[195.0,213.0]]}],[{"x":194.03,"y":214.03,"rx":3.85,"ry":3.85,"color":[250,234,220],"base":[194.0,214.0],"targets":[[190.0,213.0],[201.0,214.0],[197.0,219.0],[194.0,213.0]]}],[{"x":194.52,"y":215.52,"rx":3.35,"ry":3.35,"color":[250,240,231],"base":[195.0,216.0],"targets":[[190.0,214.0],[202.0,216.0],[199.0,221.0],[195.0,213.0]]}],[{"x":199.62,"y":215.62,"rx":3.35,"ry":3.35,"color":[250,238,228],"base":[200.0,216.0],"targets":[[195.0,215.0],[207.0,216.0],[203.0,221.0],[200.0,213.0]]}],[{"x":201.57,"y":215.6,"rx":3.35,"ry":3.35,"color":[249,239,229],"base":[202.0,216.0],"targets":[[197.0,214.0],[211.0,216.0],[210.0,222.0],[209.0,204.0]]},{"x":159.74,"y":215.52,"rx":3.35,"ry":3.35,"color":[248,237,227],"base":[160.0,216.0],"targets":[[153.0,216.0],[164.0,215.0],[160.0,218.0],[160.0,214.0]]}],[{"x":193.57,"y":215.6,"rx":3.35,"ry":3.35,"color":[250,237,227],"base":[194.0,216.0],"targets":[[189.0,214.0],[201.0,216.0],[198.0,221.0],[194.0,213.0]]}]],"left":[[{"x":194.75,"y":210.25,"rx":3.5,"ry":3.5,"color":[249,239,230],"base":[194.75,210.25],"targets":[[191.75,211.25],[200.75,212.25],[197.75,214.25],[194.75,208.25]]}],[{"x":194.09,"y":210.09,"rx":2.85,"ry":2.85,"color":[251,238,227],"base":[194.0,210.0],"targets":[[191.0,209.0],[199.0,210.0],[198.0,215.0],[194.0,208.0]]}],[{"x":193.5,"y":210.25,"rx":3.5,"ry":3.5,"color":[249,239,230],"base":[193.5,210.25],"targets":[[190.5,211.25],[199.5,212.25],[196.5,214.25],[193.5,208.25]]}],[{"x":199.25,"y":203.25,"rx":3.5,"ry":3.5,"color":[249,239,230],"base":[199.25,203.25],"targets":[[196.25,204.25],[205.25,205.25],[202.25,207.25],[199.25,201.25]]}],[{"x":197.0,"y":211.29,"rx":2.85,"ry":3.35,"color":[248,236,225],"base":[197.0,211.0],"targets":[[195.0,211.0],[204.0,211.0],[201.0,216.0],[197.0,210.0]]}],[{"x":200,"y":202.25,"rx":3.5,"ry":3.5,"color":[249,239,230],"base":[200,202.25],"targets":[[197,203.25],[206,204.25],[203,206.25],[200,200.25]]}],[{"x":193.52,"y":211.04,"rx":3.35,"ry":2.85,"color":[248,236,224],"base":[194.0,211.0],"targets":[[191.0,210.0],[200.0,211.0],[198.0,216.0],[191.0,209.0]]}],[{"x":193.0,"y":212.17,"rx":2.85,"ry":2.85,"color":[249,236,225],"base":[193.0,212.0],"targets":[[190.0,211.0],[199.0,212.0],[198.0,218.0],[193.0,211.0]]}],[{"x":193.67,"y":210.12,"rx":3.35,"ry":2.85,"color":[251,243,236],"base":[194.0,210.0],"targets":[[191.0,208.0],[200.0,210.0],[197.0,214.0],[194.0,208.0]]}],[{"x":198.6,"y":210.04,"rx":3.35,"ry":2.85,"color":[251,243,235],"base":[199.0,210.0],"targets":[[196.0,208.0],[205.0,210.0],[202.0,214.0],[199.0,208.0]]}],[{"x":197.4,"y":210.04,"rx":3.35,"ry":2.85,"color":[251,245,237],"base":[197.0,210.0],"targets":[[195.0,208.0],[204.0,210.0],[202.0,215.0],[197.0,208.0]]}],[{"x":193.67,"y":210.12,"rx":3.35,"ry":2.85,"color":[251,243,234],"base":[194.0,210.0],"targets":[[191.0,208.0],[200.0,210.0],[197.0,214.0],[194.0,208.0]]}]],"right":[[{"x":201.24,"y":215.72,"rx":3.35,"ry":3.35,"color":[251,239,227],"base":[201.0,216.0],"targets":[[194.0,216.0],[206.0,214.0],[201.0,219.0],[201.0,214.0]]}],[{"x":203.52,"y":215.93,"rx":3.35,"ry":3.35,"color":[251,236,222],"base":[204.0,216.0],"targets":[[194.0,216.0],[208.0,215.0],[203.0,220.0],[204.0,211.0]]}],[{"x":202.46,"y":215.88,"rx":3.35,"ry":3.35,"color":[250,238,224],"base":[202.0,216.0],"targets":[[194.0,216.0],[206.0,215.0],[202.0,219.0],[202.0,214.0]]}],[{"x":201.56,"y":202.52,"rx":3.35,"ry":3.35,"color":[250,237,221],"base":[202.0,203.0],"targets":[[194.0,203.0],[206.0,201.0],[200.0,207.0],[202.0,201.0]]}],[{"x":202.61,"y":216.43,"rx":3.35,"ry":3.35,"color":[250,237,224],"base":[203.0,216.0],"targets":[[196.0,216.0],[207.0,215.0],[202.0,220.0],[206.0,213.0]]}],[{"x":202.54,"y":207.27,"rx":3.35,"ry":3.35,"color":[249,232,215],"base":[203.0,207.0],"targets":[[196.0,207.0],[207.0,206.0],[202.0,211.0],[203.0,202.0]]}],[{"x":201.57,"y":215.89,"rx":3.35,"ry":3.35,"color":[250,235,220],"base":[202.0,216.0],"targets":[[195.0,216.0],[206.0,215.0],[202.0,219.0],[198.0,211.0]]}],[{"x":201.75,"y":216.5,"rx":3.5,"ry":3.5,"color":[249,239,230],"base":[201.75,216.5],"targets":[[193.75,218.5],[204.75,216.5],[198.75,220.5],[201.75,214.5]]}],[{"x":201.75,"y":215.71,"rx":3.35,"ry":3.35,"color":[251,239,226],"base":[202.0,216.0],"targets":[[191.0,216.0],[206.0,214.0],[200.0,220.0],[202.0,214.0]]}],[{"x":203.16,"y":215.74,"rx":3.85,"ry":3.35,"color":[251,239,227],"base":[203.0,216.0],"targets":[[196.0,216.0],[206.0,216.0],[204.0,218.0],[202.0,214.0]]}],[{"x":238.44,"y":215.12,"rx":3.35,"ry":2.85,"color":[249,239,225],"base":[238.0,215.0],"targets":[[234.0,214.0],[245.0,215.0],[243.0,220.0],[238.0,211.0]]}],[{"x":202.15,"y":216.58,"rx":3.35,"ry":3.35,"color":[249,237,223],"base":[202.0,217.0],"targets":[[195.0,217.0],[206.0,216.0],[202.0,220.0],[205.0,214.0]]}]],"up":[[],[],[],[],[],[],[],[],[],[],[],[]]};

const holds=[9,13,14,4,6,4,16,13,26,13,16,17],total=151/24;
const timeline=[[0,-1],[.38,1],[.92,0],[1.3,2],[1.86,2],[2.14,2],[2.72,1],[3.5,0],[4.15,3],[4.85,3],[5.35,1],[5.85,0],[6.15,-1],[total,-1]];
const smooth=x=>x*x*(3-2*x);
function frame(t){let n=Math.min(150,Math.max(0,Math.floor(t*24)));for(let i=0;i<holds.length;i++){if(n<holds[i])return i;n-=holds[i]}return 11}
function gaze(t){let i=1;while(i<timeline.length-1&&t>timeline[i][0])i++;const a=timeline[i-1],b=timeline[i],f=smooth(Math.max(0,Math.min(1,(t-a[0])/(b[0]-a[0]))));return [a[1],b[1],f]}
function draw(ctx,face,idx,t,dx,dy,w,h){
 const eyes=EYES[face]?.[idx];if(!eyes?.length)return;
 const cell=face==='card'?512:400,[a,b,f]=gaze(t);
 ctx.save();ctx.translate(dx,dy);ctx.scale(w/cell,h/cell);
 for(const e of eyes){
  const get=k=>k===-1?[e.x,e.y]:e.targets[face==='right'&&k<2?1-k:k];
  const p=get(a),q=get(b),x=p[0]+(q[0]-p[0])*f,y=p[1]+(q[1]-p[1])*f;
  // Hide only the original pupil at paint time; preserve eye edge and character pixels.
  ctx.fillStyle='rgb('+e.color.join(',')+')';ctx.beginPath();ctx.ellipse(e.x,e.y,e.rx+.45,e.ry+.45,0,0,2*Math.PI);ctx.fill();
  ctx.fillStyle='#74452f';ctx.beginPath();ctx.ellipse(x,y,e.rx-.3,e.ry-.3,0,0,2*Math.PI);ctx.fill();
  ctx.fillStyle='#f2dcc3';ctx.beginPath();ctx.ellipse(x-e.rx*.28,y-e.ry*.28,Math.max(.42,e.rx*.18),Math.max(.42,e.ry*.18),0,0,2*Math.PI);ctx.fill();
 }ctx.restore()
}
function paint(ctx,image,face,t,dx,dy,w,h){const s=face==='card'?512:400,i=frame(t);ctx.drawImage(image,(i%4)*s,Math.floor(i/4)*s,s,s,dx,dy,w,h);draw(ctx,face,i,t,dx,dy,w,h);return i}
g.RootEyes={frame,draw,paint,total};
})(window);

;

;/* root-idle-preview.js */
(function(g){
'use strict';
// Only the clicked creature animates; canvas pupil layer follows the same timed sprite.
let active=null;const images=new Map();
const files={card:'root-wait-card-atlas.webp',icon:'root-wait-down.webp',right:'root-wait-right.webp'};
function stop(){const p=active;active=null;if(!p)return;cancelAnimationFrame(p.raf);for(const t of p.sounds||[])clearTimeout(t);if(p.child)p.child.remove();if(p.img)p.target.src=p.originalSrc;else p.target.style.cssText=p.originalStyle;p.target.removeAttribute('data-playing');p.target.removeAttribute('data-eye-frame');p.target.closest('.card,.hero,.profileLarge')?.removeAttribute('data-playing')}
function load(key){if(!images.has(key))images.set(key,new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=reject;im.src='assets/'+files[key]+'?v=56'}).catch(e=>{images.delete(key);throw e}));return images.get(key)}
function play(target,kind='card',sound=true){
 stop();if(!target||!files[kind]||!g.RootEyes)return;g.RootSFX?.unlock();
 const p={target,img:target.tagName==='IMG',originalSrc:target.getAttribute('src'),originalStyle:target.style.cssText};active=p;
 load(kind).then(im=>{
  if(active!==p||!target.isConnected)return;
  const canvas=document.createElement('canvas'),s=kind==='card'?512:400;canvas.width=canvas.height=s;canvas.setAttribute('aria-hidden','true');canvas.style.cssText='display:block;width:100%;height:100%;object-fit:contain;border-radius:inherit;pointer-events:none';
  const c=canvas.getContext('2d'),face=kind==='icon'?'down':kind;
  if(!p.img){target.style.backgroundImage='none';target.append(canvas);p.child=canvas}
  target.dataset.playing='true';target.closest('.card,.hero,.profileLarge')?.setAttribute('data-playing','true');
  if(sound)p.sounds=[setTimeout(()=>{if(active===p)g.RootSFX?.play('tap1',.58)},1500),setTimeout(()=>{if(active===p)g.RootSFX?.play('tap2',.58)},1917)];
  const start=performance.now();let last=-1;
  function tick(now){if(active!==p)return;if(!target.isConnected){stop();return}
   let t=Math.max(0,(now-start)/1000);if(t>=g.RootEyes.total){stop();return}
   // 24fps for card canvas, 18fps for IMG targets to keep mobile cost low.
   let n=Math.floor(t*(p.img?18:24));if(n!==last){last=n;c.clearRect(0,0,s,s);const i=g.RootEyes.paint(c,im,face,t,0,0,s,s);if(p.img)target.src=canvas.toDataURL('image/webp',.95);target.dataset.eyeFrame=String(i)}
   p.raf=requestAnimationFrame(tick)
  }tick(start)
 }).catch(()=>{if(active===p)stop()})
}
g.RootIdlePreview={play,stop};
})(window);

;

;/* mage25fx.js */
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

;

;/* flower27fx.js */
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

;

;/* creature-names.js */
(function(g){'use strict';const names=[["卷叶法师", "Curlleaf Mage", "巻葉の魔法使い", "말린잎 마법사"], ["树根战士", "Root Warrior", "根っこ戦士", "뿌리 전사"], ["花绒兽", "Fluffbloom", "花もふ獣", "꽃솜 짐승"], ["千叶兽", "Thousandleaf", "千葉獣", "천엽수"], ["树皮守护者", "Bark Guardian", "樹皮の守護者", "나무껍질 수호자"], ["花叶守护灵", "Petal Guardian", "花葉の守護霊", "꽃잎 수호령"], ["荷滴兽", "Lotusdrop", "蓮しずく獣", "연방울수"], ["浪卷兽", "Wavecurl", "波巻き獣", "물결말이"], ["螺壳兽", "Snailwhorl", "巻貝獣", "달팽이껍질수"], ["波伞灵", "Wavecap", "波傘の精", "물결우산령"], ["贝绒兽", "Shellfluff", "貝もふ獣", "조개솜수"], ["水珠团", "Bubbleblob", "水玉団", "물방울몽"], ["暖焰术士", "Ember Mage", "暖焔の術士", "온기불꽃 마법사"], ["晶甲兽", "Crystalhide", "晶甲獣", "수정갑옷수"], ["烟云治疗兽", "Cloudsmoke Healer", "煙雲の癒し獣", "연기구름 치유수"], ["熔火战士", "Molten Warrior", "溶火の戦士", "용암 전사"], ["熔壳兽", "Meltwhorl", "溶殻獣", "용암껍질수"], ["焰花兽", "Flamebloom", "焔花獣", "불꽃꽃수"], ["羽铃兽", "Featherbell", "羽鈴獣", "깃털방울수"], ["卷云兽", "Curlcloud", "巻雲獣", "말린구름수"], ["云翅兽", "Cloudwing", "雲翼獣", "구름날개수"], ["弯月团", "Crescentblob", "三日月団", "초승달몽"], ["风芽兽", "Breezebud", "風芽獣", "바람싹수"], ["星尾兽", "Startail", "星尾獣", "별꼬리수"], ["卷帽幻灵", "Curlcap Sprite", "巻帽の精", "말린모자령"], ["梦叠兽", "Dreamstack", "夢重ね獣", "꿈쌓기수"], ["紫旋兽", "Violetwhorl", "紫巻き獣", "보라소용돌이수"], ["月芽兽", "Moonbud", "月芽獣", "달싹수"], ["梦翼兽", "Dreamwing", "夢翼獣", "꿈날개수"], ["褶花兽", "Frillbloom", "襞花獣", "주름꽃수"]];const ordinaryData=[["栗壳兽","Chestnut Shell","栗殻獣","밤껍질 야수","tank"],["卷豆兽","Curlbean","巻豆獣","말린콩 야수","fighter"],["小菇灵","Mushling","小きのこ霊","작은버섯 정령","heal"],["松果团","Pinecone Puff","松ぼっくり団","솔방울 몽이","mage"],["芽萝兽","Sproutroot","芽根獣","새싹뿌리 야수","support"],["露滴灵","Dewdrop","露しずく霊","이슬방울 정령","mage"],["荷耳石兽","Lotusear Pebble","蓮耳石獣","연잎돌 야수","tank"],["水晶团","Ripple Jelly","水晶団","물결 젤리","heal"],["涡泡灵","Bubble Swirl","渦泡霊","소용돌이 정령","support"],["青壳兽","Tealshell","青殻獣","푸른껍질 야수","fighter"],["小炽团","Ember Puff","小炎団","불씨 몽이","support"],["熔孔石","Lava Pebble","溶孔石","용암 구멍돌","tank"],["炭球兽","Charcoal Puff","炭球獣","숯몽이 야수","fighter"],["炎滴兽","Lavadrop","炎しずく獣","용암방울 야수","mage"],["暖纹兽","Warmstripe","暖紋獣","따뜻한줄무늬 야수","heal"],["卷云角","Curlhorn Cloud","巻雲角","구름뿔 야수","tank"],["羽叶团","Feather Puff","羽葉団","깃잎 몽이","fighter"],["绒风球","Fluffwind","綿風球","솜바람 몽이","heal"],["踏云雀","Cloudstep","雲踏み鳥","구름걸음 새","support"],["浮露灵","Sky Dew","浮露霊","하늘이슬 정령","mage"],["折纸灵","Paper Fold","折紙霊","종이접기 정령","fighter"],["糖耳兽","Candy Ear","飴耳獣","사탕귀 야수","heal"],["幻豆团","Dreambean","幻豆団","꿈콩 몽이","tank"],["双梦兽","Twin Dream","双夢獣","쌍꿈 야수","support"],["梦菇灵","Dreamcap","夢きのこ霊","꿈버섯 정령","mage"]];names.push(...ordinaryData.map(a=>a.slice(0,4)));const ordinary=Object.freeze(ordinaryData.map((a,i)=>Object.freeze({id:55+i,name:Object.freeze(a.slice(0,4)),tribe:Math.floor(i/5),kind:a[4],role:a[4]==="support"?"mage":a[4],ref:({fighter:26,tank:29,mage:25,heal:27,support:30})[a[4]]})));const eliteData=[["苔甲兽","Mossplate","苔甲獣","이끼갑옷수","tank"],["藤刃兽","Vineblade","蔓刃獣","덩굴날수","fighter"],["露冠灵","Dewcrown","露冠霊","이슬왕관령","heal"],["笛菇法师","Pipecap Mage","笛茸魔法使い","피리버섯 마법사","mage"],["古根灵","Oldroot Sprite","古根霊","옛뿌리 정령","support"],["潮贝守卫","Tideshell Guard","潮貝の守衛","물결조개 수호자","tank"],["涡鳍兽","Swirlfin","渦鰭獣","소용돌이지느러미수","fighter"],["莲珠灵","Lotus Pearl","蓮珠霊","연꽃구슬령","heal"],["卷潮术士","Tidecurl Mage","巻潮術士","물결마법사","mage"],["泡珊灵","Bubble Coral","泡珊瑚霊","거품산호령","support"],["熔甲兽","Lava Armor","溶甲獣","용암갑옷수","tank"],["焰尾兽","Embertail","焔尾獣","불꽃꼬리수","fighter"],["烛花灵","Candlebloom","燭花霊","촛불꽃령","heal"],["炉心法师","Hearth Mage","炉心魔法使い","화로마법사","mage"],["窑甲灵","Kiln Sprite","窯甲霊","가마정령","support"],["云铃守卫","Cloudbell Guard","雲鈴守衛","구름방울 수호자","tank"],["风翼兽","Windray","風翼獣","바람날개수","fighter"],["羽露灵","Featherdew","羽露霊","깃털이슬령","heal"],["旋风术士","Whirlwind Mage","旋風術士","회오리마법사","mage"],["扇云雀","Fancloud Bird","扇雲雀","부채구름새","support"],["星甲兽","Starplate","星甲獣","별갑옷수","tank"],["缎角兽","Ribbonhorn","絹角獣","리본뿔수","fighter"],["铃花灵","Bellbloom","鈴花霊","방울꽃령","heal"],["月晶法师","Mooncrystal Mage","月晶魔法使い","달수정마법사","mage"],["梦灯兽","Dream Lantern","夢灯獣","꿈등불수","support"]];names.push(...eliteData.map(a=>a.slice(0,4)));const elite=Object.freeze(eliteData.map((a,i)=>Object.freeze({id:80+i,name:Object.freeze(a.slice(0,4)),tribe:Math.floor(i/5),kind:a[4],role:a[4]==="support"?"mage":a[4],ref:({fighter:26,tank:29,mage:25,heal:27,support:30})[a[4]],eliteSpecies:true})));const trainable=Object.freeze([...ordinary,...elite]);const list=Object.freeze(names.map((a,i)=>Object.freeze({id:i+25,name:Object.freeze(a),working:i>=6&&i<30&&![12,13,14,15,17].includes(i)})));function name(id,lang='en'){const n=list.find(x=>x.id===Number(id));return n?n.name[({zh:0,en:1,ja:2,ko:3})[lang]??1]:'#'+id}g.CreatureNames={list,name,ordinary,elite,trainable};if(typeof module!=="undefined")module.exports=g.CreatureNames;})(globalThis);

;

;/* legend-egg-fx.js */
(function(g){'use strict';
const CRACK_AT=1.38,REVEAL_AT=3.34,paths={crack:'assets/legend-egg-crack.wav?v=80-legend-sfx',crystal:'assets/legend-egg-crystal.wav?v=80-legend-sfx'},levels={crack:.60,crystal:.62};
let audioContext=null,audioLoading=null,audioBuffers={},audioEvents=[],activeSources=new Set();
function isMuted(){try{return localStorage.getItem('city-sfx-enabled')==='0'}catch{return false}}
function unlockSfx(){
 if(isMuted()||document.hidden)return;
 if(!audioContext){const AC=g.AudioContext||g.webkitAudioContext;if(!AC)return;try{audioContext=new AC()}catch{return}}
 if(audioContext.state==='suspended')audioContext.resume().catch(()=>{});
 if(!audioLoading)audioLoading=Promise.all(Object.entries(paths).map(async([key,url])=>{try{const r=await fetch(url);if(r.ok)audioBuffers[key]=await audioContext.decodeAudioData(await r.arrayBuffer())}catch{}}));
}
function stopSfx(source){if(!source)return;try{source.stop()}catch{}}
function stopAllSfx(){for(const source of activeSources)stopSfx(source)}
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopAllSfx()});
document.addEventListener('click',e=>{if(e.target?.closest?.('#gameSfxToggle')&&isMuted())stopAllSfx()});
window.addEventListener('game-sfx-change',()=>{if(isMuted())stopAllSfx()});window.addEventListener('storage',e=>{if(['city-sfx-enabled'].includes(e.key)&&isMuted())stopAllSfx()});
function cueSfx(key,elapsed){
 if(document.hidden||isMuted()||!audioContext||audioContext.state!=='running'||!audioBuffers[key])return null;
 // This short dry cue can never stack with a previous one.
 stopAllSfx();const source=audioContext.createBufferSource(),gain=audioContext.createGain();source.buffer=audioBuffers[key];gain.gain.value=levels[key];source.connect(gain);gain.connect(audioContext.destination);activeSources.add(source);
 source.onended=()=>{activeSources.delete(source);source.disconnect();gain.disconnect()};source.start();
 audioEvents.push({key,elapsed,started:performance.now(),duration:source.buffer.duration});if(audioEvents.length>20)audioEvents.shift();return source;
}
function sfxSnapshot(){return {ready:Object.keys(audioBuffers).sort(),state:audioContext?.state||'unavailable',events:audioEvents.slice()}}
function play(canvas,src,labels,done,valid){const W=720,H=1280,TAU=Math.PI*2;canvas.width=W;canvas.height=H;const ctx=canvas.getContext('2d');let beast=new Image(),ready=false,ended=false;beast.src=src;beast.onload=()=>ready=true;beast.onerror=()=>ready=false;
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));const ease=x=>{x=clamp(x);return x*x*(3-2*x)};const out=x=>1-Math.pow(1-clamp(x),3);
function rand(seed){let a=Math.sin(seed*127.1+31.7)*43758.5453;return a-Math.floor(a)}
function radial(x,y,r,stops){let g=ctx.createRadialGradient(x,y,0,x,y,r);for(let [a,b] of stops)g.addColorStop(a,b);return g}
function ellipse(x,y,rx,ry,fill,stroke,w=1){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,TAU);if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.stroke()}}
function star(x,y,size,alpha=1,color='#fff3a3'){ctx.save();ctx.translate(x,y);ctx.globalAlpha=alpha;ctx.fillStyle=color;ctx.shadowColor='#ffc13b';ctx.shadowBlur=size*1.6;ctx.beginPath();ctx.moveTo(0,-size);ctx.quadraticCurveTo(size*.12,-size*.12,size*.65,0);ctx.quadraticCurveTo(size*.12,size*.13,0,size);ctx.quadraticCurveTo(-size*.12,size*.13,-size*.65,0);ctx.quadraticCurveTo(-size*.12,-size*.12,0,-size);ctx.fill();ctx.restore()}
const egg=new Path2D();egg.moveTo(0,-195);egg.bezierCurveTo(-75,-195,-148,-80,-161,33);egg.bezierCurveTo(-177,145,-95,195,0,195);egg.bezierCurveTo(105,195,177,143,161,33);egg.bezierCurveTo(146,-80,75,-195,0,-195);egg.closePath();
const cracks=[[[0,-190],[-12,-128],[18,-88],[-8,-35],[27,15],[5,60],[23,117],[-9,195]],[[-155,-8],[-92,8],[-58,-11],[-8,-35]],[[18,-88],[79,-104],[124,-61],[152,-58]],[[5,60],[-52,80],[-75,128],[-144,143]],[[23,117],[80,99],[109,122],[156,105]],[[27,15],[85,28],[112,10],[164,35]]];
let texture=document.createElement("canvas");texture.width=400;texture.height=440;let q=texture.getContext("2d");q.translate(200,220);
let g=q.createLinearGradient(-147,-175,155,190);for(let [i,color] of [[0,'#6e3109'],[.10,'#e6a12a'],[.25,'#fff4b6'],[.37,'#ffe178'],[.52,'#b77614'],[.64,'#fff1a2'],[.81,'#d09121'],[.92,'#77400d'],[1,'#edb647']])g.addColorStop(i,color);q.fillStyle=g;q.fill(egg);q.save();q.clip(egg);
let gloss=q.createRadialGradient(-62,-82,3,-62,-82,216);gloss.addColorStop(0,'#ffffe9e8');gloss.addColorStop(.20,'#fff6b9a0');gloss.addColorStop(.48,'#ffde5870');gloss.addColorStop(.88,'#db8a2310');gloss.addColorStop(1,'#693b0840');q.fillStyle=gloss;q.fillRect(-180,-200,360,400);
for(let j=0;j<12000;j++){let x=(rand(j+10)-.5)*355,y=(rand(j+17220)-.5)*410,r=rand(j+9123)*1.7+.3;q.fillStyle=j%3?'rgba(255,238,165,.10)':'rgba(113,63,11,.09)';q.beginPath();q.arc(x,y,r,0,TAU);q.fill()}
for(let i=0;i<11;i++){let a=rand(i+131)*TAU,x=Math.cos(a)*(45+rand(i+50)*90),y=Math.sin(a)*(70+rand(i+951)*100);q.save();q.translate(x,y);q.rotate(rand(500+i)*3);let h=q.createLinearGradient(-15,-25,15,25);h.addColorStop(0,'#fff1a7');h.addColorStop(.5,'#c2861e');h.addColorStop(1,'#ffe6a1');q.fillStyle=h;q.globalAlpha=.52;q.beginPath();q.ellipse(0,0,8+rand(i+75)*15,13+rand(i+84)*21,0,0,TAU);q.fill();q.restore()}
q.strokeStyle='#fff4b9b5';q.lineWidth=5;q.stroke(egg);q.restore();
function metallicLeaf(x,y,angle){ctx.save();ctx.translate(x,y);ctx.rotate(angle);let grad=ctx.createLinearGradient(-56,-26,45,23);grad.addColorStop(0,'#986019');grad.addColorStop(.35,'#fff0a0');grad.addColorStop(.66,'#e3a430');grad.addColorStop(1,'#9b6319');ctx.fillStyle=grad;ctx.strokeStyle='#ffe1a0';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(-55,-53,-81,-29,-100,-7);ctx.bezierCurveTo(-48,-18,-45,20,0,0);ctx.fill();ctx.stroke();ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(-49,-25,-90,-8);ctx.strokeStyle='#8d621f';ctx.stroke();ctx.restore()}
function sprout(){ctx.save();ctx.strokeStyle='#dba541';ctx.lineWidth=8;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-4,-185);ctx.quadraticCurveTo(-7,-232,19,-251);ctx.stroke();metallicLeaf(-6,-228,-.2);metallicLeaf(13,-239,2.6);ctx.restore()}
const particles=Array.from({length:310},(_,i)=>({a:rand(i+13)*TAU,v:100+rand(i+517)*690,k:rand(i+231),s:1.4+rand(i+71)*5.2,d:rand(i+56)*.48}));
const fragmentPolys=[
 [[-205,-245],[0,-245],[0,-190],[-12,-128],[18,-88],[-8,-35],[-58,-11],[-92,8],[-205,-8]],
 [[0,-245],[205,-245],[205,-60],[152,-58],[124,-61],[79,-104],[18,-88],[-12,-128],[0,-190]],
 [[18,-88],[79,-104],[124,-61],[152,-58],[205,-60],[205,35],[164,35],[112,10],[85,28],[27,15],[-8,-35]],
 [[-205,-8],[-92,8],[-58,-11],[-8,-35],[27,15],[5,60],[-52,80],[-75,128],[-144,143],[-205,150]],
 [[27,15],[85,28],[112,10],[164,35],[205,35],[205,105],[156,105],[109,122],[80,99],[23,117],[5,60]],
 [[-205,150],[-144,143],[-75,128],[-52,80],[5,60],[23,117],[-9,195],[-9,245],[-205,245]],
 [[23,117],[80,99],[109,122],[156,105],[205,105],[205,245],[-9,245],[-9,195]]
];
function ray(x,y,a,len,width,alpha){ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.globalAlpha=alpha;const g=ctx.createLinearGradient(0,0,len,0);g.addColorStop(0,'#fffdf2');g.addColorStop(.12,'#fff5a9');g.addColorStop(.35,'#ffd444bb');g.addColorStop(1,'#d48a0700');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(-5,-3);ctx.lineTo(len,-width);ctx.lineTo(len,width);ctx.closePath();ctx.fill();ctx.restore()}
function crackLines(p){ctx.save();ctx.lineCap='round';ctx.lineJoin='round';for(let i=0;i<cracks.length;i++){let progress=clamp(p*1.7-i*.1),line=cracks[i],n=progress*(line.length-1),k=Math.floor(n);if(progress<=0)continue;let cp=new Path2D();cp.moveTo(...line[0]);for(let j=1;j<=k;j++)cp.lineTo(...line[j]);if(k<line.length-1){let a=line[k],b=line[k+1],f=n-k;cp.lineTo(a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f)}ctx.shadowBlur=22;ctx.shadowColor='#ffb400';ctx.strokeStyle='#7c3b06';ctx.lineWidth=7;ctx.stroke(cp);ctx.strokeStyle='#ffd432';ctx.lineWidth=5;ctx.stroke(cp);ctx.shadowBlur=12;ctx.strokeStyle='#fffdeb';ctx.lineWidth=2;ctx.stroke(cp)}ctx.restore()}
function title(text,y,size,alpha){ctx.save();ctx.globalAlpha=alpha;ctx.textAlign='center';ctx.font=window.GameTypography?.font(size,780)||('bold '+size+'px serif');ctx.lineWidth=3;ctx.strokeStyle='#6a360e';ctx.shadowColor='#ec9e13';ctx.shadowBlur=15;ctx.strokeText(text,W/2,y);let g=ctx.createLinearGradient(0,y-size,0,y+4);g.addColorStop(0,'#fffad6');g.addColorStop(.38,'#ffec93');g.addColorStop(.65,'#e4a622');g.addColorStop(1,'#fff2a4');ctx.fillStyle=g;ctx.fillText(text,W/2,y);ctx.restore()}

function render(t){let burst=2.92,delta=t-burst,pre=ease((t-1.12)/1.7),shine=t<burst?pre:.95*Math.exp(-Math.max(0,delta)*.68),cy=620-25*ease(t/.8);ctx.clearRect(0,0,W,H);
let dark=ctx.createRadialGradient(360,600,20,360,600,790);dark.addColorStop(0,'#344126');dark.addColorStop(.36,'#1e3028');dark.addColorStop(.7,'#112020');dark.addColorStop(1,'#080c12');ctx.fillStyle=dark;ctx.fillRect(0,0,W,H);
ctx.save();ctx.globalCompositeOperation='screen';ctx.fillStyle=radial(360,cy,390+shine*180,[[0,'rgba(255,173,18,'+(.12+shine*.58)+')'],[.34,'rgba(255,154,0,'+(.08+shine*.20)+')'],[1,'rgba(78,43,0,0)']]);ctx.fillRect(0,0,W,H);ctx.restore();
for(let i=0;i<90;i++){let x=rand(i+851)*W,y=(rand(i+413)*H-t*(8+rand(i+8)*23)+H)%H,alpha=(.18+rand(i+99)*.4)*(.4+.6*Math.sin(t*2+i)**2);ellipse(x,y,rand(i+17)*1.9+.5,rand(i+17)*1.9+.5,'rgba(255,215,100,'+alpha+')')}
ctx.save();ctx.translate(360,905);ctx.scale(1,.32);for(let k=0;k<3;k++)ellipse(0,0,150+k*39,150+k*39,null,'rgba(244,183,74,'+(.25+shine*.33)+')',2+k*.3);for(let j=0;j<24;j++){let a=j*TAU/24+t*.19;ctx.save();ctx.rotate(a);ctx.strokeStyle='rgba(255,220,122,.45)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(227,0);ctx.lineTo(243,0);ctx.stroke();ctx.restore()}ctx.restore();
ctx.fillStyle=radial(360,900,234,[[0,'#b5792170'],[.45,'#e8bb4120'],[1,'#e8bb4100']]);ctx.fillRect(80,740,560,330);
const shock=delta>=0?Math.exp(-delta*4):0;
if(t<burst){let shaking=t>=1.15&&t<2.72?Math.pow(pre,.6):0;let x=360+Math.sin(t*115)*15*shaking+Math.sin(t*61)*8*shaking,y=cy+Math.cos(t*136)*9*shaking+Math.sin(t*19)*3*shaking;let rot=Math.sin(t*88)*.095*shaking;
ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.scale(.91+pre*.055,.91-pre*.021);ctx.drawImage(texture,-200,-220);sprout();if(t>1.36)crackLines(ease((t-1.36)/1.05));ctx.restore();
if(t>1.45){ctx.save();ctx.globalCompositeOperation='screen';for(let i=0;i<16;i++){let a=i*TAU/16+.11,len=(180+rand(i+24)*400)*pre;let offX=Math.cos(a)*65,offY=Math.sin(a)*82;ray(x+offX,y+offY,a,len,(6+rand(i+3)*25)*pre,pre*(.22+.5*Math.sin(i*3+t*11)**2));}ctx.restore()}
} else {
let k=delta;ctx.save();ctx.globalCompositeOperation='screen';for(let i=0;i<37;i++){let a=i*TAU/37+t*.08,len=540+rand(i+80)*420;let alpha=(.18+rand(i+26)*.54)*Math.exp(-k*.48);ray(360,cy,a,len,18+rand(i+85)*58,alpha)}ctx.restore();
for(let j=0;j<fragmentPolys.length;j++){let poly=fragmentPolys[j],cx=poly.reduce((a,p)=>a+p[0],0)/poly.length,fy=poly.reduce((a,p)=>a+p[1],0)/poly.length,a=Math.atan2(fy,cx);let fly=out(k/.8);let px=Math.cos(a)*(120+rand(j+71)*200)*fly,py=Math.sin(a)*(95+rand(j+27)*170)*fly+95*k*k;ctx.save();ctx.globalAlpha=clamp(1-(k-1.0)/.8);ctx.translate(360+px+cx,cy+py+fy);ctx.rotate((j%2?1:-1)*(1.3+rand(j+9)*3)*k);ctx.translate(-cx,-fy);const mask=new Path2D();poly.forEach((p,i)=>i?mask.lineTo(...p):mask.moveTo(...p));mask.closePath();ctx.clip(mask);ctx.clip(egg);ctx.drawImage(texture,-200,-220);ctx.strokeStyle='#fff3a0';ctx.lineWidth=4;ctx.stroke(mask);ctx.restore()}
for(const p of particles){let age=k-p.d;if(age<0)continue;let distance=p.v*age*(.95-.15*clamp(age/2)),x=360+Math.cos(p.a)*distance,y=cy+Math.sin(p.a)*distance+60*age*age;let alpha=clamp(1-age/(1.4+p.k*1.8));if(p.k>.72)star(x,y,p.s*2.2,alpha);else{ctx.save();ctx.globalAlpha=alpha;ctx.strokeStyle=p.k>.34?'#ffdd61':'#fffbcc';ctx.lineWidth=p.s*.65;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-Math.cos(p.a)*p.s*6,y-Math.sin(p.a)*p.s*6);ctx.stroke();ctx.restore()}}
for(let i=0;i<3;i++){let z=k-i*.12;if(z>=0){let r=30+z*(640+i*70),a=clamp(1-z*.95)*.8;ellipse(360,cy,r,r,null,'rgba(255,217,95,'+a+')',Math.max(1,10-z*5));}}
let reveal=ease((k-.42)/.63),scale=.5+.7*out((k-.42)/.58)-.2*ease((k-1)/.4);if(reveal>0){let size=452*scale,yy=cy+20+Math.sin(t*2.7)*5;ctx.save();ctx.globalAlpha=reveal;ctx.shadowColor='#ffc641';ctx.shadowBlur=48;if(ready)ctx.drawImage(beast,360-size/2,yy-size/2,size,size);ctx.restore();for(let j=0;j<20;j++){const a=rand(j+204)*TAU+t*.3,r=140+rand(j+314)*92,x=360+Math.cos(a)*r,y=yy+Math.sin(a)*r;star(x,y,5+rand(j+13)*9,reveal*(.25+.75*Math.sin(t*4+j)**2))}title(labels.heading,225,54,ease((k-.9)/.55));title(labels.name,1015,43,ease((k-1.1)/.55))}
}
if(shock){ctx.fillStyle=radial(360,cy,650,[[0,'rgba(255,255,239,'+Math.min(.97,shock)+')'],[.28,'rgba(255,241,164,'+shock*.75+')'],[1,'rgba(255,196,38,0)']]);ctx.fillRect(0,0,W,H)}
if(t<burst){for(let i=0;i<14;i++){let a=rand(i+19)*TAU+t*.29,r=180+rand(i+333)*80,x=360+Math.cos(a)*r,y=cy+Math.sin(a)*r;star(x,y,4+rand(i+62)*7,(.15+pre*.8)*Math.sin(t*2+i)**2)}}
}
const useSfx=labels.actual===true;if(useSfx)unlockSfx();let crackHandled=false,revealHandled=false,playingCue=null;let start=performance.now(),last=-1;function tick(now){if(!valid()||ended){if(playingCue)stopSfx(playingCue);return}const t=Math.min(6.8,(now-start)/1000);if(useSfx){if(!crackHandled&&t>=CRACK_AT){crackHandled=true;if(t<CRACK_AT+.3)playingCue=cueSfx('crack',t)}if(!revealHandled&&t>=REVEAL_AT){revealHandled=true;if(t<REVEAL_AT+.3)playingCue=cueSfx('crystal',t)}}let f=Math.floor(t*30);if(f!==last){last=f;render(t)}if(t>=6.8){ended=true;done();return}requestAnimationFrame(tick)}requestAnimationFrame(tick);}
let batchSerial=0;
function playBatch(valid){
 if(!valid()||isMuted()||document.hidden||g.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return;
 const token=++batchSerial;unlockSfx();let playing=null,phase=0,start=performance.now();
 function tick(now){
  if(token!==batchSerial||!valid()||isMuted()||document.hidden){if(playing)stopSfx(playing);return}
  let elapsed=(now-start)/1000;
  if(phase===0&&elapsed>=.08&&audioBuffers.crack&&audioContext?.state==='running'){playing=cueSfx('crack',elapsed);phase=1;start=now;elapsed=0}
  if(phase===1&&elapsed>=Math.max(.43,audioBuffers.crack?.duration||0)){playing=cueSfx('crystal',elapsed);phase=2;start=now;elapsed=0}
  if(phase===2&&elapsed>=Math.max(.78,audioBuffers.crystal?.duration||0))return;
  if(phase===0&&elapsed>1.1)return;
  requestAnimationFrame(tick)
 }
 requestAnimationFrame(tick);
}
g.LegendEggFX={play,playBatch,sfxSnapshot};})(window);
;

;/* realm-stones.js */
(function(g){'use strict';const realms=[{"id":52,"key":"fantasy","name":"奇幻系","beast":"月芽兽","owner":"梦境旅人","c":"#c68bf1","light":"#fbd4ff","x":99,"y":133,"shape":"M94 126 C84 118 90 111 101 113 C116 114 117 130 105 136 C117 140 106 153 96 153 C101 145 102 141 95 140 C86 140 76 135 78 129 C84 137 96 137 103 129 C110 121 99 118 96 124"},{"id":40,"key":"fire","name":"火岩系","beast":"熔火战士","owner":"炎焰之心","c":"#ff7137","light":"#ffe4ae","x":188,"y":96,"shape":"M191 70 C191 85 180 85 174 94 C161 116 187 124 201 111 C210 103 203 93 198 86 C199 100 187 100 188 91 C182 96 178 101 181 105 C184 109 191 110 195 103"},{"id":48,"key":"sky","name":"天空系","beast":"星尾兽","owner":"云间拾梦","c":"#ffffff","light":"#ffffff","x":277,"y":130,"shape":"M265 123 C265 108 283 106 288 120 C306 117 308 138 291 142 C281 146 276 138 271 141 C251 148 245 127 259 124 C267 120 272 126 269 131 M285 128 C290 129 291 134 285 135 C280 134 280 130 285 128"},{"id":25,"key":"forest","name":"森林系·木","beast":"卷叶法师","owner":"森林守望","c":"#92d559","light":"#efffb3","x":105,"y":219,"shape":"M83 249 C90 229 83 222 97 210 C105 202 116 204 124 198 C126 218 121 236 101 237 C93 239 90 244 83 249 M90 237 L114 212"},{"id":31,"key":"water","name":"水泽系","beast":"荷滴兽","owner":"沧海星光","c":"#25c9e3","light":"#c7ffff","x":307,"y":218,"shape":"M308 196 C303 209 289 221 295 232 C300 241 316 240 321 230 C325 220 315 210 308 196 M309 213 C306 224 300 229 309 233"}],markup="<div class=\"aura\" ></div><svg class=\"goldDisk\"  viewBox=\"0 0 400 325\" preserveAspectRatio=\"none\" aria-hidden=\"true\"><defs><radialGradient id=\"diskAura\"><stop offset=\"0\" stop-color=\"#fffce4\" stop-opacity=\".95\"/><stop offset=\".35\" stop-color=\"#ffe979\" stop-opacity=\".8\"/><stop offset=\".75\" stop-color=\"#ffc02b\" stop-opacity=\".3\"/><stop offset=\"1\" stop-color=\"#ffa500\" stop-opacity=\"0\"/></radialGradient><radialGradient id=\"goldRay\"><stop stop-color=\"#fff8be\"/><stop offset=\".4\" stop-color=\"#ffdd58\" stop-opacity=\".9\"/><stop offset=\"1\" stop-color=\"#ffbc2a\" stop-opacity=\".04\"/></radialGradient><linearGradient id=\"goldBeam\" x1=\"0\" y1=\"1\" x2=\"0\" y2=\"0\"><stop stop-color=\"#fff0a2\" stop-opacity=\".75\"/><stop offset=\".55\" stop-color=\"#ffcf43\" stop-opacity=\".24\"/><stop offset=\"1\" stop-color=\"#ffdf6c\" stop-opacity=\"0\"/></linearGradient></defs><g class=\"goldColumn\"><path d=\"M154 213 L177 64 L217 64 L240 213Z\" fill=\"url(#goldBeam)\"/><path d=\"M187 214 L190 64 L206 64 L208 214Z\" fill=\"url(#goldBeam)\"/></g><g class=\"goldFloor\"><ellipse cx=\"197\" cy=\"214\" rx=\"110\" ry=\"43\" fill=\"url(#diskAura)\"/><path d=\"M197 214 L302.0 214.0\" stroke=\"url(#goldRay)\" stroke-width=\"2.4\" stroke-linecap=\"round\"/><path d=\"M197 214 L295.7 226.7\" stroke=\"url(#goldRay)\" stroke-width=\"1.1\" stroke-linecap=\"round\"/><path d=\"M197 214 L277.4 237.8\" stroke=\"url(#goldRay)\" stroke-width=\"1.1\" stroke-linecap=\"round\"/><path d=\"M197 214 L249.5 246.0\" stroke=\"url(#goldRay)\" stroke-width=\"2.4\" stroke-linecap=\"round\"/><path d=\"M197 214 L215.2 250.4\" stroke=\"url(#goldRay)\" stroke-width=\"1.1\" stroke-linecap=\"round\"/><path d=\"M197 214 L178.8 250.4\" stroke=\"url(#goldRay)\" stroke-width=\"1.1\" stroke-linecap=\"round\"/><path d=\"M197 214 L144.5 246.0\" stroke=\"url(#goldRay)\" stroke-width=\"2.4\" stroke-linecap=\"round\"/><path d=\"M197 214 L116.6 237.8\" stroke=\"url(#goldRay)\" stroke-width=\"1.1\" stroke-linecap=\"round\"/><path d=\"M197 214 L98.3 226.7\" stroke=\"url(#goldRay)\" stroke-width=\"1.1\" stroke-linecap=\"round\"/><path d=\"M197 214 L92.0 214.0\" stroke=\"url(#goldRay)\" stroke-width=\"2.4\" stroke-linecap=\"round\"/><path d=\"M197 214 L98.3 201.3\" stroke=\"url(#goldRay)\" stroke-width=\"1.1\" stroke-linecap=\"round\"/><path d=\"M197 214 L116.6 190.2\" stroke=\"url(#goldRay)\" stroke-width=\"1.1\" stroke-linecap=\"round\"/><path d=\"M197 214 L144.5 182.0\" stroke=\"url(#goldRay)\" stroke-width=\"2.4\" stroke-linecap=\"round\"/><path d=\"M197 214 L178.8 177.6\" stroke=\"url(#goldRay)\" stroke-width=\"1.1\" stroke-linecap=\"round\"/><path d=\"M197 214 L215.2 177.6\" stroke=\"url(#goldRay)\" stroke-width=\"1.1\" stroke-linecap=\"round\"/><path d=\"M197 214 L249.5 182.0\" stroke=\"url(#goldRay)\" stroke-width=\"2.4\" stroke-linecap=\"round\"/><path d=\"M197 214 L277.4 190.2\" stroke=\"url(#goldRay)\" stroke-width=\"1.1\" stroke-linecap=\"round\"/><path d=\"M197 214 L295.7 201.3\" stroke=\"url(#goldRay)\" stroke-width=\"1.1\" stroke-linecap=\"round\"/><ellipse cx=\"197\" cy=\"214\" rx=\"45\" ry=\"13\" fill=\"none\" stroke=\"#fff0a0\" stroke-width=\"3\"/><ellipse cx=\"197\" cy=\"214\" rx=\"60\" ry=\"18\" fill=\"none\" stroke=\"#ffd346\" stroke-width=\"1.4\"/><ellipse cx=\"197\" cy=\"214\" rx=\"29\" ry=\"8\" fill=\"#fff4b0\" opacity=\".6\"/></g></svg><div class=\"ring\" ></div><svg viewBox=\"0 0 400 325\" preserveAspectRatio=\"none\"><defs><filter id=\"glow\" x=\"-100%\" y=\"-100%\" width=\"300%\" height=\"300%\"><feGaussianBlur stdDeviation=\"4\"/></filter><filter id=\"strongGlow\" x=\"-180%\" y=\"-180%\" width=\"460%\" height=\"460%\"><feGaussianBlur stdDeviation=\"7\"/></filter></defs><g class=\"rune\" data-i=\"0\"><path class=\"halo\" d=\"M94 126 C84 118 90 111 101 113 C116 114 117 130 105 136 C117 140 106 153 96 153 C101 145 102 141 95 140 C86 140 76 135 78 129 C84 137 96 137 103 129 C110 121 99 118 96 124\" fill=\"none\" stroke=\"#c68bf1\" stroke-width=\"11\" filter=\"url(#glow)\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M94 126 C84 118 90 111 101 113 C116 114 117 130 105 136 C117 140 106 153 96 153 C101 145 102 141 95 140 C86 140 76 135 78 129 C84 137 96 137 103 129 C110 121 99 118 96 124\" fill=\"none\" stroke=\"#c68bf1\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M94 126 C84 118 90 111 101 113 C116 114 117 130 105 136 C117 140 106 153 96 153 C101 145 102 141 95 140 C86 140 76 135 78 129 C84 137 96 137 103 129 C110 121 99 118 96 124\" fill=\"none\" stroke=\"#fbd4ff\" stroke-width=\".85\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></g><g class=\"rune\" data-i=\"1\"><path class=\"halo\" d=\"M191 70 C191 85 180 85 174 94 C161 116 187 124 201 111 C210 103 203 93 198 86 C199 100 187 100 188 91 C182 96 178 101 181 105 C184 109 191 110 195 103\" fill=\"none\" stroke=\"#ff7137\" stroke-width=\"11\" filter=\"url(#glow)\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M191 70 C191 85 180 85 174 94 C161 116 187 124 201 111 C210 103 203 93 198 86 C199 100 187 100 188 91 C182 96 178 101 181 105 C184 109 191 110 195 103\" fill=\"none\" stroke=\"#ff7137\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M191 70 C191 85 180 85 174 94 C161 116 187 124 201 111 C210 103 203 93 198 86 C199 100 187 100 188 91 C182 96 178 101 181 105 C184 109 191 110 195 103\" fill=\"none\" stroke=\"#ffe4ae\" stroke-width=\".85\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></g><g class=\"rune\" data-i=\"2\"><path class=\"halo\" d=\"M265 123 C265 108 283 106 288 120 C306 117 308 138 291 142 C281 146 276 138 271 141 C251 148 245 127 259 124 C267 120 272 126 269 131 M285 128 C290 129 291 134 285 135 C280 134 280 130 285 128\" fill=\"none\" stroke=\"#ffffff\" stroke-width=\"11\" filter=\"url(#glow)\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M265 123 C265 108 283 106 288 120 C306 117 308 138 291 142 C281 146 276 138 271 141 C251 148 245 127 259 124 C267 120 272 126 269 131 M285 128 C290 129 291 134 285 135 C280 134 280 130 285 128\" fill=\"none\" stroke=\"#ffffff\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M265 123 C265 108 283 106 288 120 C306 117 308 138 291 142 C281 146 276 138 271 141 C251 148 245 127 259 124 C267 120 272 126 269 131 M285 128 C290 129 291 134 285 135 C280 134 280 130 285 128\" fill=\"none\" stroke=\"#ffffff\" stroke-width=\".85\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></g><g class=\"rune\" data-i=\"3\"><path class=\"halo\" d=\"M83 249 C90 229 83 222 97 210 C105 202 116 204 124 198 C126 218 121 236 101 237 C93 239 90 244 83 249 M90 237 L114 212\" fill=\"none\" stroke=\"#92d559\" stroke-width=\"11\" filter=\"url(#glow)\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M83 249 C90 229 83 222 97 210 C105 202 116 204 124 198 C126 218 121 236 101 237 C93 239 90 244 83 249 M90 237 L114 212\" fill=\"none\" stroke=\"#92d559\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M83 249 C90 229 83 222 97 210 C105 202 116 204 124 198 C126 218 121 236 101 237 C93 239 90 244 83 249 M90 237 L114 212\" fill=\"none\" stroke=\"#efffb3\" stroke-width=\".85\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></g><g class=\"rune\" data-i=\"4\"><path class=\"halo\" d=\"M308 196 C303 209 289 221 295 232 C300 241 316 240 321 230 C325 220 315 210 308 196 M309 213 C306 224 300 229 309 233\" fill=\"none\" stroke=\"#25c9e3\" stroke-width=\"11\" filter=\"url(#glow)\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M308 196 C303 209 289 221 295 232 C300 241 316 240 321 230 C325 220 315 210 308 196 M309 213 C306 224 300 229 309 233\" fill=\"none\" stroke=\"#25c9e3\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M308 196 C303 209 289 221 295 232 C300 241 316 240 321 230 C325 220 315 210 308 196 M309 213 C306 224 300 229 309 233\" fill=\"none\" stroke=\"#c7ffff\" stroke-width=\".85\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></g></svg><img class=\"beast\"  alt=\"\"><div class=\"ownerBadge\" ><span></span><small></small></div><div ><i class=\"spark\" style=\"--x:50px;--y:-110px;--d:0s\"></i><i class=\"spark\" style=\"--x:43px;--y:-133px;--d:0.16s\"></i><i class=\"spark\" style=\"--x:25px;--y:-156px;--d:0.32s\"></i><i class=\"spark\" style=\"--x:0px;--y:-179px;--d:0.48s\"></i><i class=\"spark\" style=\"--x:-25px;--y:-202px;--d:0.64s\"></i><i class=\"spark\" style=\"--x:-43px;--y:-110px;--d:0.8s\"></i><i class=\"spark\" style=\"--x:-50px;--y:-133px;--d:0.96s\"></i><i class=\"spark\" style=\"--x:-43px;--y:-156px;--d:1.12s\"></i><i class=\"spark\" style=\"--x:-25px;--y:-179px;--d:1.28s\"></i><i class=\"spark\" style=\"--x:0px;--y:-202px;--d:1.44s\"></i><i class=\"spark\" style=\"--x:25px;--y:-110px;--d:1.6s\"></i><i class=\"spark\" style=\"--x:43px;--y:-133px;--d:1.76s\"></i></div><button type=\"button\" class=\"realmHit\" data-realm=\"fantasy\" style=\"left:24.75%;top:40.92307692307692%\" aria-pressed=\"false\"></button><button type=\"button\" class=\"realmHit\" data-realm=\"fire\" style=\"left:47%;top:29.53846153846154%\" aria-pressed=\"false\"></button><button type=\"button\" class=\"realmHit\" data-realm=\"sky\" style=\"left:69.25%;top:40%\" aria-pressed=\"false\"></button><button type=\"button\" class=\"realmHit\" data-realm=\"forest\" style=\"left:26.25%;top:67.38461538461539%\" aria-pressed=\"false\"></button><button type=\"button\" class=\"realmHit\" data-realm=\"water\" style=\"left:76.75%;top:67.07692307692308%\" aria-pressed=\"false\"></button>",names={"zh":["森林系·木","水泽系","火岩系","天空系","奇幻系","本机榜首","演示榜首","示例玩家","主人昵称","保存昵称"],"en":["Forest · Wood","Water","Fire & Rock","Sky","Fantasy","Local leader","Demo leader","Demo Player","Player nickname","Save name"],"ja":["森林・木","水沢","火岩","天空","幻想","端末内首位","デモ首位","デモプレイヤー","プレイヤー名","名前を保存"],"ko":["숲·나무","수역","화암","하늘","환상","기기 내 1위","예시 1위","예시 플레이어","플레이어 이름","이름 저장"]},order=['forest','water','fire','sky','fantasy'];let host,opt,selected=null,seq=0,cycleTimer=null;const CYCLE_MS=4200;
const word=i=>(names[opt?.lang?.()]||names.en)[i];
function best(state,k){const j=order.indexOf(k),ids=(state.owned||[]).filter(id=>CityState.tribeIndex(id)===j);
const score=id=>{const b=CityState.creatureBuild(state,id);return (b.level-1)*5+b.quality*10+b.alloc.reduce((n,v)=>n+v,0)};
ids.sort((a,b)=>score(b)-score(a)||CityState.qualityIndex(state,b)-CityState.qualityIndex(state,a)||a-b);return ids[0]||null}
function entry(k){const r=realms.find(v=>v.key===k),id=best(opt.state(),k);return {id:id||r.id,owner:id?opt.player():word(7),mode:id?word(5):word(6),local:!!id,name:opt.name(id||r.id)}}
function entryThumb(id){return (/iPhone|iPad|iPod|Android|MicroMessenger/i.test(navigator.userAgent||'')||innerWidth<700)&&Number(id)>=25&&Number(id)<=104?'assets/mobile-bootstrap/portraits/'+id+'.webp?v=118-bootstrap-v1':'assets/portraits/'+id+'.png?v=56'}
function init(o){opt=o;host=document.createElement('div');host.id='realmStones';host.innerHTML=markup;document.getElementById('world').insertBefore(host,document.getElementById('places'));host.querySelectorAll('[data-realm]').forEach(b=>b.addEventListener('click',()=>{if(opt.canClick()){opt.close();select(b.dataset.realm)}}));labels();if(!(/iPhone|iPad|iPod|Android|MicroMessenger/i.test(navigator.userAgent||'')||innerWidth<700))for(const k of order){const im=new Image();im.src=entryThumb(entry(k).id)}select(order[0])}
function labels(){if(!host)return;host.querySelectorAll('[data-realm]').forEach(b=>{b.setAttribute('aria-label',word(order.indexOf(b.dataset.realm)));b.title=b.getAttribute('aria-label')});if(selected)update(false)}
function update(restart){if(!host||!selected)return;const r=realms.find(v=>v.key===selected),e=entry(selected),img=host.querySelector('.beast'),owner=host.querySelector('.ownerBadge'),n=++seq;
host.style.setProperty('--c',r.c);host.style.setProperty('--light',r.light);host.querySelectorAll('.rune').forEach((el,i)=>el.classList.toggle('active',realms[i].key===selected));host.querySelectorAll('[data-realm]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.realm===selected)));
if(restart){img.classList.remove('show');owner.classList.remove('show');void img.offsetWidth}
img.src=entryThumb(e.id);img.alt=e.name;owner.querySelector('span').textContent=e.owner;let note=owner.querySelector('small');if(!note){note=document.createElement('small');owner.append(note)}note.textContent=e.mode;host.querySelectorAll('.aura,.ring,.spark,.goldDisk').forEach(el=>el.classList.add('show'));requestAnimationFrame(()=>{if(n!==seq)return;img.classList.add('show');owner.classList.add('show')})}
function select(k){if(!order.includes(k)||!host)return;clearTimeout(cycleTimer);selected=k;host.dataset.currentRealm=k;update(true);cycleTimer=setTimeout(()=>select(order[(order.indexOf(selected)+1)%order.length]),CYCLE_MS)}
g.RealmStones={init,select,labels,refresh:()=>{if(selected)update(false)},entry,word,selected:()=>selected};})(window);
;

;/* orb-profile.js */
(function(g){'use strict';const A='assets/',S=192,TAU=Math.PI*2,dir=['down','right','up','left'];let activeFormId=null,activeId=null,canvas=null,ctx=null,start=0,images=[],fallback=null,serial=0,raf=0,last=-1;
const imageCache=new Map(),orbPending=new Map();const orbLite=()=>/iPhone|iPad|iPod|Android|MicroMessenger/i.test(navigator.userAgent||'')||innerWidth<700||!!navigator.connection?.saveData||/2g|3g/.test(navigator.connection?.effectiveType||'');const motionPreference=matchMedia('(prefers-reduced-motion: reduce)');let demonOrb=null,demonView='',orbSavedSrc='',pendingOrb=null,orbReleaseTimer=0,orbReload=false;
const orbApp=document.getElementById('app'),orbView=document.getElementById('view');
const orbVisible=()=>!document.hidden&&orbApp?.style.visibility!=='hidden'&&!orbView?.hidden&&(window.BattleNav?.isCityOpen()||(!window.Journey?.isFighting()&&document.body.dataset.journey!=='open'));
const needsOrbRAF=()=>!!activeId&&!demonOrb;
function releaseOrbCache(){orbReleaseTimer=0;if(orbVisible())return;serial++;imageCache.clear();images=[];fallback=null;orbReload=!!activeId&&!demonOrb;}
function syncOrb(){if(!orbVisible()){if(orbLite()&&orbPending.size){for(const [k,cancel] of orbPending){cancel();imageCache.delete(k)}releaseOrbCache()}if(raf)cancelAnimationFrame(raf);raf=0;if(demonOrb?.getAttribute('src')){orbSavedSrc=demonOrb.getAttribute('src');demonOrb.removeAttribute('src')}if(!orbReleaseTimer&&!orbReload)orbReleaseTimer=setTimeout(releaseOrbCache,15000);return}
 if(orbReleaseTimer)clearTimeout(orbReleaseTimer);orbReleaseTimer=0;if(pendingOrb){const p=pendingOrb;pendingOrb=null;update(p.id,p.form)}else if(orbReload){const id=activeId,form=activeFormId;orbReload=false;activeId=null;update(id,form)}
 if(demonOrb&&orbSavedSrc&&!demonOrb.getAttribute('src'))demonOrb.src=orbSavedSrc;orbSavedSrc='';
 if(activeId===47&&demonOrb)syncWindOrb();if(activeFormId==='wave-dragon'&&demonOrb)syncWaveOrb();
 if(!raf&&needsOrbRAF())raf=requestAnimationFrame(tick);
}

function load(path){if(!imageCache.has(path))imageCache.set(path,new Promise((ok,no)=>{const im=new Image();let finished=false;const finish=(value)=>{if(finished)return;finished=true;orbPending.delete(path);im.onload=im.onerror=null;ok(value)};im.onload=()=>finish(im);im.onerror=()=>finish(null);orbPending.set(path,()=>{finish(null);im.removeAttribute('src')});if(orbLite())im.fetchPriority='low';im.src=A+path+(path.startsWith('mobile-bootstrap/')?'?v=118-bootstrap-v1':path.startsWith('orb25-compact/')?'?v=134-orb':'?v=56')}));return imageCache.get(path)}
async function frame(path,rect=null){const img=await load(path);if(!img)return null;if(rect)return {img,x:rect[0],y:rect[1],w:rect[2],h:rect[3]};let w=img.naturalWidth,h=img.naturalHeight,c=document.createElement('canvas');c.width=w;c.height=h;let q=c.getContext('2d',{willReadFrequently:true});q.drawImage(img,0,0);let d=q.getImageData(0,0,w,h).data,minX=w,minY=h,maxX=-1,maxY=-1;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]>90){minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y)}return maxX>=minX?{img,x:minX,y:minY,w:maxX-minX+1,h:maxY-minY+1}:{img,x:0,y:0,w,h}}
async function poses(id){if(id===25&&orbLite())return Promise.all([frame('orb25-compact/down.png',[0,0,160,149]),frame('orb25-compact/right.png',[0,0,160,125]),frame('orb25-compact/up.png',[0,0,160,151]),frame('orb25-compact/left.png',[0,0,160,122])]);if(id===25)return Promise.all([frame('mage25/mage-poses.webp',[26,33,266,247]),frame('mage25/walk-side.webp',[88,449,269,210]),frame('mage25/walk-front-rear.webp',[30,637,277,261]),frame('mage25/walk-side.webp',[88,9,272,208])]);
if(id===26)return Promise.all(dir.map(d=>frame('root-idle-'+d+'.webp')));
if(id===29)return Promise.all(dir.map(d=>frame('bark-idle-'+d+'.webp')));
if(id===28)return Promise.all([frame('p28.png'),frame('leaf-wait-right.webp'),frame('leaf-walk-up-1.webp'),frame('leaf-wait-left.webp')]);
if(id===27)return Promise.all([frame('p27.png'),frame('p27-facing-right.webp'),frame('p27.png'),frame('p27-facing-left.webp')]);
return []}
function oval(x,y,rx,ry,color){ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,TAU);ctx.fill()}
function seed(t,k,front){let a=t*2.0+k*TAU/3,z=Math.sin(a);if((z>=0)!==front)return;ctx.save();ctx.translate(S/2+Math.cos(a)*48,46+z*8);ctx.rotate(a+.3);ctx.globalAlpha=.86+.1*z;let c=ctx.createLinearGradient(-6,-3,6,3);c.addColorStop(0,'#fff4ac');c.addColorStop(.45,'#eec453');c.addColorStop(1,'#a97024');ctx.shadowColor='#ffd260';ctx.shadowBlur=3;oval(0,0,5,2.7,c);ctx.restore()}
function paintPose(v,a,t,squeeze=1,yaw=0){if(!v||a<=.01)return;let scale=138/Math.max(v.w,v.h),w=v.w*scale*squeeze,h=v.h*scale;ctx.save();ctx.globalAlpha=a;ctx.translate(S/2,160+Math.sin(t*2.1)*1.5);ctx.rotate(yaw);ctx.drawImage(v.img,v.x,v.y,v.w,v.h,-w/2,-h,w,h);ctx.restore()}
function tick(now){raf=0;if(!orbVisible()||!needsOrbRAF()||!canvas||!ctx||!activeId){syncOrb();return}raf=requestAnimationFrame(tick);let t=(now-start)/1000;if(activeId===47&&demonOrb){syncWindOrb();return}if(activeFormId==="wave-dragon"&&demonOrb){syncWaveOrb();return}if(activeFormId&&demonOrb)return;let n=Math.floor(t*30);if(n===last)return;last=n;ctx.clearRect(0,0,S,S);oval(S/2,155,45,6,'#22716426');
const has=images.length===4&&images.every(Boolean),period=2.3,p=(t/period)%4,i=Math.floor(p),part=p-i;let u=Math.max(0,Math.min(1,(part-.54)/.46)),mix=u*u*(3-2*u),squeeze=1-.065*Math.sin(mix*Math.PI);
if(activeId===25&&has)for(let j=0;j<3;j++)seed(t,j,false);
if(has){paintPose(images[i],1-mix,t,squeeze);paintPose(images[(i+1)%4],mix,t,squeeze)}
else if(fallback){const yaw=.025*Math.sin(t*1.25);paintPose(fallback,1,t,.97+.03*Math.cos(t*.9),yaw)}
if(activeId===25&&has)for(let j=0;j<3;j++)seed(t,j,true);
for(let j=0;j<10;j++){let a=t*.55+j*2.4,r=56+j%3*11;ctx.globalAlpha=.15+.25*Math.sin(t*1.5+j)**2;oval(S/2+Math.cos(a)*r,S/2+Math.sin(a)*r,1+j%2*.4,1+j%2*.4,'#fff4c1')}ctx.globalAlpha=1;
}
function syncWaveOrb(){if(!orbVisible()||activeId!==32||activeFormId!=='wave-dragon'||!demonOrb)return;const key=motionPreference.matches?'form-front-423.webp':'form-front-423-lively.webp';if(demonView!==key){demonView=key;demonOrb.src=A+'wave32/'+key+'?v=97';demonOrb.dataset.waveIdle=motionPreference.matches?'still':'lively'}}
function syncWindOrb(){if(!orbVisible()||activeId!==47||!demonOrb)return;const key=motionPreference.matches?'front-434.webp':'front-434-idle.webp';if(demonView!==key){demonView=key;demonOrb.src=A+'wind47/'+key+'?v=101-front434';demonOrb.dataset.windIdle=motionPreference.matches?'still':'lively'}}
motionPreference.addEventListener?.('change',()=>{syncWaveOrb();syncWindOrb()});
function update(id,form=null){if(g.CityState?.specialSpecies(id)){const rep=displayRepresentative(typeof data==='undefined'?null:data);id=rep.id;form=id?(g.CityState.activePureForm(data,id,rep.key)?.id||g.CityState.activeForm(g.CityState.individualView(data,id,rep.key)||data,id)?.id||null):null}if(!orbVisible()){pendingOrb={id,form};syncOrb();return}const host=document.getElementById('headAvatar');if(!host)return;if(!canvas){host.style.cssText='';canvas=document.createElement('canvas');canvas.className='orbCreature';canvas.width=canvas.height=S;canvas.setAttribute('aria-hidden','true');host.replaceChildren(canvas);ctx=canvas.getContext('2d')}if(id===activeId&&form===activeFormId&&!orbReload){if(!raf&&needsOrbRAF())raf=requestAnimationFrame(tick);return}if(raf)cancelAnimationFrame(raf);raf=0;orbSavedSrc='';orbReload=false;activeFormId=form;if(demonOrb){demonOrb.remove();demonOrb=null;demonView=''}canvas.hidden=false;activeId=id||null;start=performance.now();last=-1;images=[];fallback=null;ctx.clearRect(0,0,S,S);if(!id)return;let tag=++serial;if(id===47){canvas.hidden=true;demonOrb=document.createElement('img');demonOrb.className='orbCreature';demonOrb.alt='';demonOrb.draggable=false;demonOrb.style.cssText='object-fit:contain;inset:8%;width:84%;height:84%';demonView='';host.append(demonOrb);syncWindOrb();return}if(form==='wave-dragon'&&id===32){canvas.hidden=true;demonOrb=document.createElement('img');demonOrb.className='orbCreature';demonOrb.alt='';demonOrb.draggable=false;demonOrb.style.cssText='object-fit:contain;inset:8%;width:84%;height:84%';demonView='';host.append(demonOrb);syncWaveOrb();return}if(form==='crystal-resonance'&&id===25){canvas.hidden=true;demonOrb=document.createElement('img');demonOrb.className='orbCreature';demonOrb.alt='';demonOrb.style.cssText='object-fit:contain;inset:8%;width:84%;height:84%';demonOrb.src=A+'forms/25/'+(motionPreference.matches?'front.webp':'front-idle.webp')+'?v=85';host.append(demonOrb);return}raf=requestAnimationFrame(tick);frame(orbLite()&&id>=25&&id<=104?'mobile-bootstrap/portraits/'+id+'.webp':'portraits/'+id+'.png').then(v=>{if(tag===serial)fallback=v});poses(id).then(v=>{if(tag===serial)images=v})}

// Safety net for real taps landing on the map through the visible profile orb.
// A capture listener wins before any map button's click handler; normal orb clicks are untouched.
let orbPointer=null;
function visible(el){return !!el&&!el.hidden&&el.getClientRects().length>0&&getComputedStyle(el).visibility!=='hidden'&&getComputedStyle(el).display!=='none'}
function orbHit(x,y,button){const avatar=document.getElementById('headAvatar');const el=visible(avatar)?avatar:button,r=el.getBoundingClientRect();if(!r.width||!r.height)return false;return ((x-r.left-r.width/2)/(r.width/2))**2+((y-r.top-r.height/2)/(r.height/2))**2<=1}
function mapAvailable(){const view=document.getElementById('view');return visible(view)&&!window.Journey?.isOpen()&&!window.Journey?.isFighting()&&![...document.querySelectorAll('dialog[open],[aria-modal="true"],#drawer,#journeyPage')].some(visible)}
window.addEventListener('pointerdown',e=>{if(e.isTrusted&&e.isPrimary!==false){orbPointer={id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now(),moved:false}}},{capture:true,passive:true});
window.addEventListener('pointermove',e=>{if(orbPointer&&orbPointer.id===e.pointerId&&Math.hypot(e.clientX-orbPointer.x,e.clientY-orbPointer.y)>10)orbPointer.moved=true},{capture:true,passive:true});
window.addEventListener('pointerup',e=>{if(orbPointer&&orbPointer.id===e.pointerId&&Math.hypot(e.clientX-orbPointer.x,e.clientY-orbPointer.y)>10)orbPointer.moved=true},{capture:true,passive:true});
window.addEventListener('pointercancel',e=>{if(orbPointer&&orbPointer.id===e.pointerId)orbPointer.moved=true},{capture:true,passive:true});
window.addEventListener('click',e=>{if(!e.isTrusted||e.button!==0)return;const pointer=orbPointer;orbPointer=null;const button=document.getElementById('profileButton'),view=document.getElementById('view');if(!visible(button)||button.disabled||button.contains(e.target)||!view?.contains(e.target)||!mapAvailable()||!orbHit(e.clientX,e.clientY,button))return;
if(pointer&&performance.now()-pointer.t<1800&&(pointer.moved||!orbHit(pointer.x,pointer.y,button)))return;
e.preventDefault();e.stopImmediatePropagation();button.click()
},{capture:true});

const orbObs=new MutationObserver(syncOrb);orbObs.observe(document.body,{attributes:true,attributeFilter:['data-journey','data-battle-browse']});if(orbApp)orbObs.observe(orbApp,{attributes:true,attributeFilter:['style','inert']});if(orbView)orbObs.observe(orbView,{attributes:true,attributeFilter:['hidden']});document.addEventListener('visibilitychange',syncOrb);g.addEventListener('battlecityvisibility',syncOrb);g.addEventListener('pagehide',()=>{if(raf)cancelAnimationFrame(raf);raf=0});g.addEventListener('pageshow',syncOrb);function displayRepresentative(d){const C=g.CityState;if(!C||!d)return {id:null,key:null};const valid=(id,key)=>!C.specialSpecies(id)&&C.validIndividual(d,id,key);const current=Number(d.appearance),key=C.appearanceKey(d);if(valid(current,key))return {id:current,key};for(const id of d.owned||[]){if(C.specialSpecies(id)||!C.combatReady(id))continue;const k=(C.individualKeys(d,id)||[]).find(v=>valid(id,v));if(k)return {id,key:k}}return {id:null,key:null}}
g.OrbProfile={update,displayRepresentative};})(window);

;

;/* forest-nav.js */
(function(g){'use strict';
const DATA={
  "scene": "古树森林·原视频场景",
  "worldSize": [
    900,
    1500
  ],
  "groundPolygon": [
    [
      8,
      632
    ],
    [
      892,
      632
    ],
    [
      892,
      1171
    ],
    [
      837,
      1174
    ],
    [
      793,
      1195
    ],
    [
      762,
      1225
    ],
    [
      744,
      1265
    ],
    [
      713,
      1293
    ],
    [
      682,
      1313
    ],
    [
      648,
      1337
    ],
    [
      607,
      1344
    ],
    [
      570,
      1346
    ],
    [
      538,
      1344
    ],
    [
      510,
      1335
    ],
    [
      483,
      1324
    ],
    [
      474,
      1328
    ],
    [
      485,
      1342
    ],
    [
      506,
      1349
    ],
    [
      469,
      1364
    ],
    [
      439,
      1382
    ],
    [
      402,
      1391
    ],
    [
      369,
      1407
    ],
    [
      330,
      1405
    ],
    [
      291,
      1412
    ],
    [
      266,
      1400
    ],
    [
      230,
      1378
    ],
    [
      201,
      1357
    ],
    [
      163,
      1345
    ],
    [
      121,
      1337
    ],
    [
      89,
      1329
    ],
    [
      43,
      1322
    ],
    [
      8,
      1311
    ]
  ],
  "roots": [
    {
      "id": "left-top",
      "polygon": [
        [
          0,
          687
        ],
        [
          42,
          693
        ],
        [
          67,
          700
        ],
        [
          82,
          715
        ],
        [
          106,
          720
        ],
        [
          135,
          717
        ],
        [
          168,
          720
        ],
        [
          164,
          728
        ],
        [
          142,
          731
        ],
        [
          168,
          733
        ],
        [
          206,
          736
        ],
        [
          260,
          738
        ],
        [
          270,
          745
        ],
        [
          226,
          746
        ],
        [
          183,
          742
        ],
        [
          158,
          743
        ],
        [
          124,
          740
        ],
        [
          101,
          746
        ],
        [
          81,
          739
        ],
        [
          62,
          731
        ],
        [
          55,
          742
        ],
        [
          42,
          749
        ],
        [
          31,
          745
        ],
        [
          33,
          735
        ],
        [
          20,
          737
        ],
        [
          0,
          746
        ]
      ],
      "depth": 749
    },
    {
      "id": "right-top",
      "polygon": [
        [
          900,
          653
        ],
        [
          861,
          658
        ],
        [
          835,
          662
        ],
        [
          813,
          664
        ],
        [
          793,
          671
        ],
        [
          762,
          674
        ],
        [
          746,
          679
        ],
        [
          724,
          689
        ],
        [
          708,
          696
        ],
        [
          699,
          703
        ],
        [
          704,
          707
        ],
        [
          734,
          707
        ],
        [
          747,
          715
        ],
        [
          763,
          717
        ],
        [
          768,
          710
        ],
        [
          741,
          702
        ],
        [
          736,
          698
        ],
        [
          769,
          690
        ],
        [
          799,
          685
        ],
        [
          829,
          680
        ],
        [
          854,
          678
        ],
        [
          884,
          677
        ],
        [
          900,
          686
        ],
        [
          900,
          717
        ],
        [
          866,
          717
        ],
        [
          842,
          720
        ],
        [
          827,
          724
        ],
        [
          850,
          727
        ],
        [
          877,
          721
        ],
        [
          900,
          722
        ]
      ],
      "depth": 727
    },
    {
      "id": "left-mid",
      "polygon": [
        [
          0,
          918
        ],
        [
          24,
          921
        ],
        [
          41,
          916
        ],
        [
          52,
          922
        ],
        [
          74,
          924
        ],
        [
          97,
          931
        ],
        [
          128,
          936
        ],
        [
          125,
          941
        ],
        [
          94,
          938
        ],
        [
          73,
          935
        ],
        [
          34,
          934
        ],
        [
          15,
          938
        ],
        [
          0,
          938
        ]
      ],
      "depth": 941
    },
    {
      "id": "right-mid-a",
      "polygon": [
        [
          900,
          894
        ],
        [
          881,
          890
        ],
        [
          863,
          886
        ],
        [
          841,
          886
        ],
        [
          814,
          885
        ],
        [
          793,
          878
        ],
        [
          786,
          883
        ],
        [
          810,
          893
        ],
        [
          828,
          896
        ],
        [
          799,
          900
        ],
        [
          800,
          905
        ],
        [
          842,
          903
        ],
        [
          861,
          906
        ],
        [
          883,
          920
        ],
        [
          900,
          924
        ]
      ],
      "depth": 924
    },
    {
      "id": "right-mid-b",
      "polygon": [
        [
          900,
          941
        ],
        [
          878,
          941
        ],
        [
          849,
          937
        ],
        [
          813,
          934
        ],
        [
          791,
          939
        ],
        [
          770,
          939
        ],
        [
          747,
          946
        ],
        [
          720,
          947
        ],
        [
          716,
          953
        ],
        [
          741,
          958
        ],
        [
          764,
          955
        ],
        [
          791,
          950
        ],
        [
          811,
          955
        ],
        [
          836,
          957
        ],
        [
          867,
          961
        ],
        [
          900,
          963
        ]
      ],
      "depth": 963
    },
    {
      "id": "left-lower-a",
      "polygon": [
        [
          0,
          1102
        ],
        [
          30,
          1098
        ],
        [
          50,
          1094
        ],
        [
          76,
          1093
        ],
        [
          94,
          1094
        ],
        [
          123,
          1086
        ],
        [
          150,
          1085
        ],
        [
          159,
          1090
        ],
        [
          147,
          1095
        ],
        [
          121,
          1098
        ],
        [
          98,
          1107
        ],
        [
          74,
          1112
        ],
        [
          49,
          1112
        ],
        [
          24,
          1123
        ],
        [
          0,
          1130
        ]
      ],
      "depth": 1130
    },
    {
      "id": "left-lower-b",
      "polygon": [
        [
          0,
          1149
        ],
        [
          23,
          1154
        ],
        [
          50,
          1167
        ],
        [
          69,
          1166
        ],
        [
          87,
          1173
        ],
        [
          113,
          1173
        ],
        [
          131,
          1176
        ],
        [
          146,
          1182
        ],
        [
          170,
          1183
        ],
        [
          206,
          1190
        ],
        [
          236,
          1193
        ],
        [
          237,
          1199
        ],
        [
          209,
          1200
        ],
        [
          181,
          1194
        ],
        [
          151,
          1194
        ],
        [
          140,
          1202
        ],
        [
          133,
          1198
        ],
        [
          138,
          1190
        ],
        [
          106,
          1185
        ],
        [
          86,
          1182
        ],
        [
          58,
          1176
        ],
        [
          37,
          1172
        ],
        [
          15,
          1170
        ],
        [
          0,
          1168
        ]
      ],
      "depth": 1202
    },
    {
      "id": "right-lower",
      "polygon": [
        [
          900,
          1033
        ],
        [
          883,
          1035
        ],
        [
          858,
          1047
        ],
        [
          836,
          1049
        ],
        [
          813,
          1051
        ],
        [
          788,
          1051
        ],
        [
          765,
          1055
        ],
        [
          745,
          1066
        ],
        [
          723,
          1068
        ],
        [
          708,
          1071
        ],
        [
          675,
          1077
        ],
        [
          673,
          1083
        ],
        [
          702,
          1081
        ],
        [
          733,
          1077
        ],
        [
          757,
          1074
        ],
        [
          754,
          1085
        ],
        [
          760,
          1087
        ],
        [
          782,
          1072
        ],
        [
          801,
          1069
        ],
        [
          828,
          1068
        ],
        [
          851,
          1064
        ],
        [
          878,
          1062
        ],
        [
          900,
          1053
        ]
      ],
      "depth": 1087
    }
  ],
  "footRadius": 24,
  "formationExample": {
    "allied": [
      [
        150,
        820
      ],
      [
        150,
        1040
      ],
      [
        150,
        1300
      ],
      [
        287,
        960
      ],
      [
        287,
        1160
      ]
    ],
    "enemy": [
      [
        750,
        820
      ],
      [
        749,
        1036
      ],
      [
        717,
        1258
      ],
      [
        613,
        960
      ],
      [
        613,
        1160
      ]
    ]
  },
  "walkMask": "372_古树森林_可行走区域.png",
  "source": "original 941x1672 forest-battlefield.png, whole image scaled to standard world, no repaint and no cropping",
  "layers": {
    "base": "369_古树森林_统一900x1500原画.png",
    "light": "371_古树森林_独立动态阳光贴片.webp",
    "foreground": "372_古树森林_前景遮挡层.png"
  },
  "notes": "Upper canopy not collidable. Ground root polygons and bottom planted root boundary prevent feet crossing."
};
const W=900,H=1500,R=DATA.footRadius,STEP=12,WCOL=Math.floor(W/STEP)+1,HROW=Math.floor(H/STEP)+1,ground=DATA.groundPolygon,roots=DATA.roots.map(r=>r.polygon);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function inside(x,y,p){let v=false;for(let i=0,j=p.length-1;i<p.length;j=i++){let a=p[i],b=p[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])v=!v}return v}
function d2(x,y,a,b){let dx=b[0]-a[0],dy=b[1]-a[1],t=clamp(((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1),0,1);return (x-a[0]-dx*t)**2+(y-a[1]-dy*t)**2}
const bounds=p=>{let xs=p.map(a=>a[0]),ys=p.map(a=>a[1]);return [Math.min(...xs)-R,Math.min(...ys)-R,Math.max(...xs)+R,Math.max(...ys)+R]};
const obstacles=roots.map(p=>({p,b:bounds(p)}));
function nearBoundary(x,y,p){for(let i=0,j=p.length-1;i<p.length;j=i++)if(d2(x,y,p[i],p[j])<R*R-1e-6)return true;return false}
function walkable(p){const x=p.x,y=p.y;if(!Number.isFinite(x)||!Number.isFinite(y)||!inside(x,y,ground)||nearBoundary(x,y,ground))return false;for(const o of obstacles){const b=o.b;if(x<b[0]||x>b[2]||y<b[1]||y>b[3])continue;if(inside(x,y,o.p)||nearBoundary(x,y,o.p))return false}return true}
function segment(a,b){const n=Math.max(1,Math.ceil(dist(a,b)/4));for(let k=0;k<=n;k++){const t=k/n;if(!walkable({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t}))return false}return true}
const grid=new Uint8Array(WCOL*HROW),pt=i=>({x:(i%WCOL)*STEP,y:Math.floor(i/WCOL)*STEP});let built=false;
function build(){if(built)return;for(let i=0;i<grid.length;i++){const p=pt(i);if(p.x>=72&&p.x<=828&&p.y>=700&&p.y<=1368&&walkable(p))grid[i]=1}built=true}
function closest(p,zone=null,used=[]){const z=zone||{x0:72,x1:828,y0:700,y1:1368};const good=q=>q.x>=z.x0&&q.x<=z.x1&&q.y>=z.y0&&q.y<=z.y1&&walkable(q)&&used.every(v=>dist(q,v)>=72-1e-6);if(good(p))return {x:p.x,y:p.y};let best=null,score=Infinity;for(let y=z.y0;y<=z.y1;y+=6)for(let x=z.x0;x<=z.x1;x+=6){let q={x,y},d=(x-p.x)**2+(y-p.y)**2;if(d<score&&good(q)){best=q;score=d}}return best}
function nodeNear(p){build();const cx=Math.round(p.x/STEP),cy=Math.round(p.y/STEP);let best=-1,score=Infinity;for(let r=0;r<8;r++){for(let y=cy-r;y<=cy+r;y++)for(let x=cx-r;x<=cx+r;x++){if(x<0||x>=WCOL||y<0||y>=HROW)continue;let i=y*WCOL+x;if(!grid[i])continue;let q=pt(i),d=dist(p,q);if(d<score&&segment(p,q)){best=i;score=d}}if(best>=0)return best}return best}
function path(a,b){b=closest(b);if(!b||!walkable(a))return [];if(segment(a,b))return [b];const start=nodeNear(a),end=nodeNear(b);if(start<0||end<0)return [];const cost=new Float64Array(grid.length).fill(Infinity),prev=new Int32Array(grid.length).fill(-1),closed=new Uint8Array(grid.length),heap=[];cost[start]=0;
 function push(i,f){let k=heap.length;heap.push({i,f});while(k){const p=(k-1)>>1;if(heap[p].f<=f)break;heap[k]=heap[p];k=p}heap[k]={i,f}}
 function pop(){let out=heap[0],v=heap.pop();if(heap.length){let k=0;while(k*2+1<heap.length){let j=k*2+1;if(j+1<heap.length&&heap[j+1].f<heap[j].f)j++;if(heap[j].f>=v.f)break;heap[k]=heap[j];k=j}heap[k]=v}return out}
 push(start,dist(pt(start),pt(end)));while(heap.length){let {i}=pop();if(closed[i])continue;closed[i]=1;if(i===end)break;let x=i%WCOL,y=Math.floor(i/WCOL),a0=pt(i);for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;let nx=x+dx,ny=y+dy;if(nx<0||nx>=WCOL||ny<0||ny>=HROW)continue;let j=ny*WCOL+nx;if(!grid[j]||closed[j])continue;let b0=pt(j);if(!segment(a0,b0))continue;let c=cost[i]+STEP*Math.hypot(dx,dy);if(c<cost[j]){cost[j]=c;prev[j]=i;push(j,c+dist(b0,pt(end)))}}}
 if(!closed[end])return [];let raw=[b];for(let i=end;i!==-1;i=prev[i]){raw.push(pt(i));if(i===start)break}raw.reverse();let out=[],cur=a;for(let i=0;i<raw.length;){let j=raw.length-1;while(j>i&&!segment(cur,raw[j]))j--;if(!segment(cur,raw[j]))return [];if(dist(cur,raw[j])>.1)out.push(raw[j]);cur=raw[j];i=j+1}return out}
function force(u,x,y){const a={x:u.x,y:u.y},b={x:clamp(x,72,828),y:clamp(y,700,1368)};if(!walkable(a)){const p=closest(a);if(p)Object.assign(u,p);return 0}let n=Math.max(1,Math.ceil(dist(a,b)/3)),last=a;for(let k=1;k<=n;k++){const t=k/n,q={x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t};if(!walkable(q))break;last=q}u.x=last.x;u.y=last.y;return dist(a,last)}
function walk(u,x,y,amount){const goal={x:clamp(x,72,828),y:clamp(y,700,1368)};let cache=u._forestPath;if(!cache||dist(cache.goal,goal)>32||!cache.points.length){cache=u._forestPath={goal,points:path(u,goal)}}let p=cache.points[0];while(p&&dist(u,p)<5){cache.points.shift();p=cache.points[0]}if(!p)return null;const d=dist(u,p),n=Math.min(amount,d),x0=u.x,y0=u.y;force(u,u.x+(p.x-u.x)*n/d,u.y+(p.y-u.y)*n/d);if(dist({x:x0,y:y0},u)<.01){u._forestPath=null;return null}return {x:p.x,y:p.y,distance:dist({x:x0,y:y0},u)}}
const zone=team=>team===0?{x0:42,x1:304,y0:700,y1:1368}:{x0:596,x1:858,y0:700,y1:1368};
function remap(ids,positions,team=0){let out={},used=[];for(const id of ids){const p=closest(positions[id],zone(team),used);if(!p)return null;out[id]=p;used.push(p)}return out}
const formation=team=>DATA.formationExample[team===0?'allied':'enemy'];
const api={DATA,walkable,segment,path,force,walk,closest,remap,zone,formation};if(typeof module!=='undefined')module.exports=api;else g.ForestNav=api;
})(globalThis);
;

;/* city-party.js */

(function(g){'use strict';
const KEY='mengbeast-party-formation-v1',STATE='mengbeast-city-v2-state',OLD='mengbeast-lineup-v24',ZONE={x0:42,x1:304,y0:700,y1:1368,gap:72},SLOTS=(g.ForestNav||(typeof module!=='undefined'?require('./forest-nav.js'):null))?.formation(0)||[[140,830],[140,1050],[190,1270],[274,945],[274,1170]];const NAV=g.ForestNav||(typeof module!=='undefined'?require('./forest-nav.js'):null);
const clash=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)<ZONE.gap-1e-7;
function validPoint(p){return p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.x>=ZONE.x0&&p.x<=ZONE.x1&&p.y>=ZONE.y0&&p.y<=ZONE.y1}
function validate(v,owned,ready,validInstance=null){if(!v||!Array.isArray(v.ids)||v.ids.length!==5||new Set(v.ids).size!==5||!v.ids.every(id=>Number.isInteger(id)&&owned.includes(id)&&ready(id)))return null;const pos={};for(const id of v.ids){const p=v.positions?.[id];if(!validPoint(p)||Object.values(pos).some(q=>clash(p,q)))return null;pos[id]={x:Math.round(p.x),y:Math.round(p.y)}}const mapped=NAV?NAV.remap(v.ids,pos,0):pos;if(!mapped)return null;const instances={};for(const id of v.ids){const key=v.instances?.[id]??("p-"+id);if(typeof key!=="string"||(validInstance&&!validInstance(id,key)))return null;instances[id]=key}return {ids:v.ids.slice(),positions:mapped,instances}}
function layout(ids,role){const front=ids.filter(id=>['fighter','tank','assassin'].includes(role(id))).slice(0,2);for(const id of ids)if(front.length<Math.max(0,ids.length-3)&&!front.includes(id))front.push(id);const rear=ids.filter(id=>!front.includes(id));const p={};front.forEach((id,i)=>p[id]={x:SLOTS[i+3][0],y:SLOTS[i+3][1]});rear.forEach((id,i)=>p[id]={x:SLOTS[i][0],y:SLOTS[i][1]});return p}
if(typeof module!=='undefined'&&module.exports){module.exports={validate,validPoint,layout,ZONE,SLOTS,KEY};return}
const C=g.CityState,CN=g.CreatureNames;if(!C||!CN)return;
const $=s=>document.querySelector(s),lang=()=>$('#lang')?.value||localStorage.getItem('city-lang')||'zh';
const word={
 zh:{title:'队伍组合',summary:'选择出场萌兽 · 调整站位',saved:'已保存',notSaved:'未配置',select:'选择5只已拥有的实战萌兽',rear:'后排',front:'前排',enemy:'敌方',drag:'拖动萌兽调整站位；点击阵中队员，再点下方萌兽可替换。',auto:'自动布阵',save:'保存队伍',close:'关闭',roster:'已拥有可实战萌兽',less:'尚未拥有足够5只可实战萌兽，暂不能保存。',full:'队伍已满，请先点阵中一只队员再替换。',overlap:'这里太拥挤，换一个站位。',done:'队伍已保存，游离将自动使用。',missing:'请选满5只不同的已拥有萌兽。',locked:'另有 {n} 只萌兽战斗动作尚未开放，暂不能编队。',remove:'再次点击下方已出场萌兽可撤下。',no:'暂无可实战萌兽',search:'搜索萌兽',level:'等级',error:'存档不可用，未保存。',role:{mage:'法师',fighter:'战士',heal:'治疗',tank:'肉盾',support:'辅助',assassin:'突袭刺客'},q:['普通','优秀','精英','传说']},
 en:{title:'Team Formation',summary:'Select creatures · arrange positions',saved:'Saved',notSaved:'Not set',select:'Choose 5 owned battle-ready creatures',rear:'Rear',front:'Front',enemy:'Enemy',drag:'Drag to reposition. Tap a team member, then a creature below to swap.',auto:'Auto position',save:'Save team',close:'Close',roster:'Owned battle-ready creatures',less:'You need 5 battle-ready creatures to save a team.',full:'Team is full. Select a member to swap.',overlap:'Too close to another member.',done:'Saved. Wandering battles will use this formation.',missing:'Select 5 different owned creatures.',locked:'{n} other creatures have not unlocked combat yet.',remove:'Tap an active creature below to remove it.',no:'No battle-ready creatures',search:'Find a creature',level:'Lv.',error:'Unable to save on this device.',role:{mage:'Mage',fighter:'Warrior',heal:'Healer',tank:'Tank',support:'Support',assassin:'Assassin'},q:['Common','Fine','Elite','Legendary']},
 ja:{title:'部隊編成',summary:'出撃獣・配置を設定',saved:'保存済み',notSaved:'未設定',select:'所持戦闘獣を5体選択',rear:'後列',front:'前列',enemy:'敵',drag:'ドラッグで配置、味方と下の獣を押して交代。',auto:'自動配置',save:'編成保存',close:'閉じる',roster:'所持戦闘獣',less:'戦闘獣5体が必要です。',full:'交代する味方を選択。',overlap:'位置が近すぎます。',done:'保存済み。遊離で使用。',missing:'異なる所持獣5体を選択。',locked:'他の{n}体は戦闘準備中。',remove:'下の出撃獣を押して外す。',no:'戦闘獣なし',search:'検索',level:'Lv.',error:'保存できません。',role:{mage:'術師',fighter:'戦士',heal:'回復',tank:'盾',support:'補助',assassin:'暗殺者'},q:['普通','優秀','精鋭','伝説']},
 ko:{title:'팀 편성',summary:'출전과 위치 설정',saved:'저장됨',notSaved:'미설정',select:'보유 전투 몬스터 5마리 선택',rear:'후열',front:'전열',enemy:'적',drag:'끌어서 배치하고 팀원과 아래 몬스터를 눌러 교체합니다.',auto:'자동 배치',save:'팀 저장',close:'닫기',roster:'보유 전투 몬스터',less:'전투 몬스터 5마리가 필요합니다.',full:'교체할 팀원을 선택하세요.',overlap:'다른 팀원과 너무 가깝습니다.',done:'저장됨. 여정 전투에 적용됩니다.',missing:'서로 다른 보유 몬스터 5마리를 선택하세요.',locked:'다른 {n}마리는 전투 준비 중입니다.',remove:'아래 출전 몬스터를 다시 눌러 제외하세요.',no:'전투 몬스터 없음',search:'검색',level:'Lv.',error:'저장할 수 없습니다.',role:{mage:'마법사',fighter:'전사',heal:'치유',tank:'탱커',support:'지원',assassin:'암살자'},q:['일반','우수','정예','전설']}
};
const text=()=>word[lang()]||word.zh;
const roles={25:'mage',26:'fighter',27:'heal',28:'mage',29:'tank',30:'support',32:'assassin'};
const role=id=>roles[id]||CN.trainable.find(v=>v.id===id)?.kind||'mage',name=id=>CN.name(id,lang()),read=()=>{try{return C.loadPersisted(localStorage,STATE)}catch{return C.fresh()}};
const saved=(data)=>{try{return validate(JSON.parse(localStorage.getItem(KEY)||'null'),data.owned,C.combatReady,(id,key)=>C.validIndividual(data,id,key))}catch{return null}};
function mount(container){if(!container||container.querySelector('#partyEntry'))return;const w=text(),d=read(),s=saved(d),entry=document.createElement('button');entry.id='partyEntry';entry.type='button';entry.className='party-entry action secondary';entry.innerHTML='<span class="party-entry-emblem" aria-hidden="true">⚔</span><span><b></b><small></small></span><span class="party-entry-count"></span>';entry.querySelector('b').textContent=w.title;entry.querySelector('small').textContent=w.summary;entry.querySelector('.party-entry-count').textContent=s?'5/5 · '+w.saved:w.notSaved;entry.onclick=open;container.insertBefore(entry,container.querySelector('.profilePreview')||container.firstChild)}
let dialog=null,draft=null,selected=null,state=null,available=[],query='',drag=null;
function ensure(){if(dialog)return;dialog=document.createElement('dialog');dialog.id='partyDialog';dialog.setAttribute('aria-labelledby','partyTitle');dialog.innerHTML='<header class="party-head"><h2 id="partyTitle"></h2><button id="partyClose" type="button" aria-label="Close">×</button></header><div class="party-scroll"><div class="party-overview"><strong id="partySelectTitle"></strong><span id="partyCount"></span></div><div class="party-field" id="partyField"><span class="party-side party-ally" id="partyAlly"></span><span class="party-side party-forbidden" id="partyForbidden"></span><span class="party-side party-opponent" id="partyOpponent"></span><span class="party-zone rear" id="partyRear"></span><span class="party-zone front" id="partyFront"></span><span class="party-enemy" id="partyEnemy"></span><div class="party-plane" id="partyPlane"></div></div><p id="partyInstructions" class="party-hint"></p><div class="party-actions"><button type="button" id="partyAuto"></button><span id="partyNotice" role="status"></span></div><h3 id="partyRosterTitle"></h3><input type="search" id="partySearch"><div id="partyRoster"></div><p id="partyUnavailable" class="party-hint"></p></div><footer class="party-footer"><button type="button" id="partySave"></button></footer>';document.body.append(dialog);
 $('#partyClose').onclick=()=>dialog.close();$('#partyAuto').onclick=()=>{draft.positions=layout(draft.ids,role);selected=null;notice('');render()};$('#partySearch').oninput=e=>{query=e.target.value;renderRoster()};$('#partySave').onclick=save;dialog.addEventListener('close',()=>{drag=null;const ent=$('#partyEntry');if(ent){const d=read();ent.querySelector('.party-entry-count').textContent=saved(d)?'5/5 · '+text().saved:text().notSaved}});
}
function open(){ensure();state=read();available=state.owned.filter(C.combatReady).sort((a,b)=>C.qualityIndex(state,b)-C.qualityIndex(state,a)||C.creatureLevel(state,b)-C.creatureLevel(state,a)||a-b);
 const p=saved(state);if(p)draft=p;else{let old=[];try{old=JSON.parse(localStorage.getItem(OLD)||'[]')}catch{};let ids=Array.isArray(old)?old.filter(id=>available.includes(id)):[];ids=[...new Set(ids)];for(const k of ['tank','fighter','heal','mage','support']){if(ids.length>=5)break;if(!ids.some(id=>role(id)===k)){let a=available.find(id=>role(id)===k&&!ids.includes(id));if(a!==undefined)ids.push(a)}}for(const id of available){if(ids.length>=5)break;if(!ids.includes(id))ids.push(id)};draft={ids:ids.slice(0,5),positions:layout(ids.slice(0,5),role),instances:Object.fromEntries(ids.slice(0,5).map(id=>[id,C.primaryIndividual(id)]))}}
 selected=null;query='';$('#partySearch').value='';const w=text();$('#partyTitle').textContent=w.title;$('#partySelectTitle').textContent=w.select;$('#partyRear').textContent=w.rear;$('#partyFront').textContent=w.front;const sides=({zh:['我方战地','敌方战地','禁止布阵'],en:['Our field','Enemy field','No deployment'],ja:['味方陣地','敵陣地','配置不可'],ko:['아군 진영','적군 진영','배치 금지']})[lang()]||['Our field','Enemy field','No deployment'];$('#partyAlly').textContent=sides[0];$('#partyOpponent').textContent=sides[1];$('#partyForbidden').textContent=sides[2];$('#partyEnemy').textContent=w.enemy+' →';$('#partyInstructions').textContent=w.drag+' '+w.remove;$('#partyAuto').textContent=w.auto;$('#partyRosterTitle').textContent=w.roster;$('#partySearch').placeholder=w.search;$('#partySave').textContent=w.save;$('#partyUnavailable').textContent=state.owned.length>available.length?w.locked.replace('{n}',state.owned.length-available.length):'';notice(available.length<5?w.less:'');render();if(!dialog.open)dialog.showModal()
}
function notice(t){$('#partyNotice').textContent=t||''}
function render(){const w=text();$('#partyCount').textContent=draft.ids.length+'/5';$('#partySave').disabled=draft.ids.length!==5;renderField();renderRoster()}
const petKey=id=>draft.instances[id]||C.primaryIndividual(id),petView=(id,key=petKey(id))=>C.individualView(state,id,key)||state,petLabel=(id,key)=>{const keys=C.individualKeys(state,id);return keys.length>1?name(id)+" #"+id+"·"+(keys.indexOf(key)+1):name(id)};
function cardImg(id,key=petKey(id)){const im=document.createElement('img');im.src=C.activePureForm(state,id,key)?'assets/wave32/form-front.webp?v=96':C.activeForm(petView(id,key),id)?'assets/forms/25/side-idle.webp?v=85':'assets/portraits/'+id+'.png';im.alt='';im.draggable=false;return im}
function posCSS(el,p){el.style.left=((p.x-ZONE.x0)/(ZONE.x1-ZONE.x0)*100)+'%';el.style.top=((p.y-ZONE.y0)/(ZONE.y1-ZONE.y0)*100)+'%'}
function renderField(){const plane=$('#partyPlane'),w=text();plane.replaceChildren();
 // Subtle empty location marks are only for draft slots, not restriction zones.
 for(const pt of SLOTS){const dot=document.createElement('i');dot.className='party-slot';posCSS(dot,{x:pt[0],y:pt[1]});plane.append(dot)}
 for(const id of draft.ids){const p=draft.positions[id];if(!p)continue;const b=document.createElement('button');b.type='button';b.className='party-unit q-'+C.qualityIndex(petView(id),id)+(id===selected?' selected':'');b.dataset.id=id;b.dataset.petKey=petKey(id);b.setAttribute('aria-label',petLabel(id,petKey(id))+' · '+w.role[role(id)]);b.append(cardImg(id));const lab=document.createElement('small');lab.textContent=C.individualKeys(state,id).length>1?'#'+(C.individualKeys(state,id).indexOf(petKey(id))+1)+' '+w.role[role(id)]:w.role[role(id)];b.append(lab);posCSS(b,p);plane.append(b);
 b.addEventListener('pointerdown',e=>{if(e.button!==0&&e.pointerType==='mouse')return;drag={id,pid:e.pointerId,x:e.clientX,y:e.clientY,old:{...draft.positions[id]},moved:false,p:{...draft.positions[id]}};try{b.setPointerCapture(e.pointerId)}catch{}});
 b.addEventListener('pointermove',e=>{if(!drag||drag.pid!==e.pointerId||drag.id!==id)return;if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<4&&!drag.moved)return;drag.moved=true;const r=plane.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom){notice(({zh:'只能在左侧我方布阵区域安置。',en:'Place only in your own deployment zone.',ja:'味方陣地にのみ配置できます。',ko:'아군 진영에만 배치할 수 있습니다.'})[lang()]||'Own deployment zone only.');return}const p={x:Math.round(ZONE.x0+Math.max(0,Math.min(1,(e.clientX-r.left)/r.width))*(ZONE.x1-ZONE.x0)),y:Math.round(ZONE.y0+Math.max(0,Math.min(1,(e.clientY-r.top)/r.height))*(ZONE.y1-ZONE.y0))};if((NAV&&!NAV.walkable(p))||Object.entries(draft.positions).some(([k,q])=>Number(k)!==id&&clash(p,q))){notice(w.overlap);return}drag.p=p;posCSS(b,p);notice('')});
 b.addEventListener('pointerup',e=>{if(!drag||drag.pid!==e.pointerId)return;const d=drag;drag=null;if(d.moved){const r=plane.getBoundingClientRect();const inside=e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom;draft.positions[id]=inside?d.p:d.old;selected=id}else{selected=selected===id?null:id}render()});
 b.addEventListener('pointercancel',()=>{drag=null;renderField()});
 b.addEventListener('keydown',e=>{const d={ArrowLeft:[-36,0],ArrowRight:[36,0],ArrowUp:[0,-36],ArrowDown:[0,36]}[e.key];if(d){e.preventDefault();const p={x:Math.max(ZONE.x0,Math.min(ZONE.x1,draft.positions[id].x+d[0])),y:Math.max(ZONE.y0,Math.min(ZONE.y1,draft.positions[id].y+d[1]))};if((!NAV||NAV.walkable(p))&&!Object.entries(draft.positions).some(([k,q])=>Number(k)!==id&&clash(p,q))){draft.positions[id]=p;posCSS(b,p)}else notice(w.overlap)}else if(e.key==='Enter'||e.key===' '){e.preventDefault();selected=selected===id?null:id;renderField()}});
 }}
function renderRoster(){const box=$('#partyRoster'),w=text(),needle=query.trim().toLowerCase();box.replaceChildren();const list=available.filter(id=>!needle||name(id).toLowerCase().includes(needle)||String(id).includes(needle)||w.role[role(id)].toLowerCase().includes(needle));if(!list.length){const p=document.createElement('p');p.textContent=w.no;box.append(p)}
 for(const id of list)for(const key of C.individualKeys(state,id)){const selectedPet=draft.ids.includes(id)&&petKey(id)===key,view=petView(id,key),b=document.createElement('button');b.type='button';b.className='party-candidate q-'+C.qualityIndex(view,id)+(selectedPet?' chosen':'');b.dataset.creature=id;b.dataset.petKey=key;b.setAttribute('aria-pressed',String(selectedPet));b.append(cardImg(id,key));const label=document.createElement('b');label.textContent=petLabel(id,key);b.append(label);const meta=document.createElement('small');meta.textContent=w.role[role(id)]+' · Lv '+C.creatureLevel(view,id);b.append(meta);b.onclick=()=>choose(id,key);box.append(b)}
}
function nextPosition(id){const front=['fighter','tank','assassin'].includes(role(id));const list=(front?SLOTS.slice(3).concat(SLOTS.slice(0,3)):SLOTS.slice());for(const s of list){const p={x:s[0],y:s[1]};if((!NAV||NAV.walkable(p))&&!Object.values(draft.positions).some(q=>clash(p,q)))return p}for(let y=ZONE.y0+30;y<ZONE.y1;y+=84)for(let x=ZONE.x0+30;x<ZONE.x1;x+=84){const p={x,y};if((!NAV||NAV.walkable(p))&&!Object.values(draft.positions).some(q=>clash(p,q)))return p}return null}
function choose(id,key){const w=text();if(!C.validIndividual(state,id,key))return;if(draft.ids.includes(id)&&petKey(id)!==key){draft.instances[id]=key;selected=null;notice('');render();return}if(draft.ids.includes(id)){draft.ids=draft.ids.filter(x=>x!==id);delete draft.positions[id];delete draft.instances[id];if(selected===id)selected=null;notice('');render();return}
 if(selected&&draft.ids.includes(selected)){const old=selected,p=draft.positions[old];draft.ids=draft.ids.map(x=>x===old?id:x);delete draft.positions[old];delete draft.instances[old];draft.positions[id]=p;draft.instances[id]=key;selected=null;notice('');render();return}
 if(draft.ids.length>=5){notice(w.full);return}const p=nextPosition(id);if(!p){notice(w.overlap);return};draft.ids.push(id);draft.positions[id]=p;draft.instances[id]=key;notice('');render()}
function save(){const w=text(),d=read(),v=validate(draft,d.owned,C.combatReady,(id,key)=>C.validIndividual(d,id,key));if(!v){notice(w.missing);return}try{localStorage.setItem(KEY,JSON.stringify(v));notice(w.done);$('#partySave').textContent=w.saved+' ✓';setTimeout(()=>{if(dialog.open)dialog.close()},350)}catch{notice(w.error)}}
g.CityParty={mount,open};
})(typeof window==='undefined'?globalThis:window);

;

;/* stats-model.js */
/* 呆萌大陆 · 核心数值设计模型 V1。独立于实战；尚未启用资源门槛。 */
(function(g){'use strict';
const attrs=[
 {id:'str',name:['力量','Strength','力','힘'],icon:'⚒',desc:['物理伤害、近战攻击','Physical damage and melee attacks','物理ダメージ・近接攻撃','물리 피해·근접 공격']},
 {id:'agi',name:['敏捷','Agility','敏捷','민첩'],icon:'➶',desc:['移动速度、普通攻击间隔、闪避','Movement, basic attack interval, evasion','移動速度・通常攻撃間隔・回避','이동 속도·기본 공격 간격·회피']},
 {id:'def',name:['防御','Defense','防御','방어'],icon:'◈',desc:['物理伤害减免','Physical damage reduction','物理ダメージ軽減','물리 피해 감소']},
 {id:'spi',name:['精神','Spirit','精神','정신'],icon:'✧',desc:['法术威力、治疗强度、精神上限','Magic, healing, spirit capacity','魔法・回復・精神上限','마법·치유·정신 최대치']},
 {id:'vit',name:['体质','Vitality','体質','체력'],icon:'♥',desc:['生命值上限','Maximum health','最大HP','최대 체력']},
 {id:'wil',name:['意志','Will','意志','의지'],icon:'✦',desc:['法术减伤、抗控制、精神恢复','Magic resistance, CC resistance, spirit recovery','魔法耐性・妨害耐性・精神回復','마법 저항·제어 저항·정신 회복']}
];
const qualities=[
 {id:0,name:['普通','Common','普通','일반'],fixed:80,free:20,egg:0,col:'#65734b'},
 {id:1,name:['优秀','Fine','優秀','우수'],fixed:88,free:22,egg:0,col:'#428e85'},
 {id:2,name:['精英','Elite','精鋭','정예'],fixed:96,free:24,egg:1,col:'#7866a3'},
 {id:3,name:['传说','Legendary','伝説','전설'],fixed:104,free:26,egg:2,col:'#c39742'}
];
const roles=[
 {id:25,name:['卷叶法师','Curlleaf Mage','巻葉の魔法使い','말린잎 마법사'],role:['法师','Mage','魔法使い','마법사'],points:[5,12,7,32,12,12],recommend:[0,1,1,12,3,3],hp0:65,energy:'spirit',primary:'spi',skills:[['种子弹击','Seed Flick','種飛ばし','씨앗 튕기기',0,0],['藤蔓缠绕','Vine Bind','蔓の拘束','덩굴 속박',18,7],['种子爆裂','Seed Burst','種子爆裂','씨앗 폭발',22,8.5],['古木降临','Ancient Grove','古木降臨','고목 강림',58,16]],idea:['群伤、控制，怕贴身','Area damage and control; vulnerable up close','範囲攻撃・制御、近接に弱い','광역 피해·제어, 근접에 약함']},
 {id:26,name:['树根战士','Root Warrior','根っこ戦士','뿌리 전사'],role:['战士','Warrior','戦士','전사'],points:[30,15,12,4,15,4],recommend:[10,4,2,0,3,1],hp0:120,energy:'rage',primary:'str',skills:[['巨木连击','Timber Combo','巨木連撃','거목 연타',0,0],['树根突进','Root Rush','根の突進','뿌리 돌진',14,8],['横扫落叶','Leaf Sweep','落葉薙ぎ','낙엽 휩쓸기',18,6],['巨木震地','Timber Quake','巨木震地','거목 지진',58,13]],idea:['前排冲锋、近战爆发','Frontline charge and melee burst','前線突進・近接火力','전열 돌진·근접 폭발']},
 {id:27,name:['花绒兽','Fluffbloom','花もふ獣','꽃솜 짐승'],role:['治疗','Healer','治療','치유'],points:[4,10,8,28,14,16],recommend:[0,1,1,9,4,5],hp0:60,energy:'spirit',primary:'spi',skills:[['花粉轻击','Fruit Toss','果実投げ','열매 던지기',0,0],['花绒治疗','Bloom Heal','花の回復','꽃솜 치유',10,1.23],['强化花绒治疗','Greater Bloom','強化花回復','강화 꽃솜 치유',36,6]],idea:['治疗队友，普攻投掷果实','Single-target recovery; fruit basic attack','仲間を回復、果実で通常攻撃','아군 치유·열매 기본 공격']},
 {id:28,name:['千叶兽','Thousandleaf','千葉獣','천엽수'],role:['念力师','Telekinetic','念力使い','염력사'],points:[4,24,5,32,7,8],recommend:[0,5,0,12,2,1],hp0:54,energy:'spirit',primary:'spi',skills:[['飞叶轻击','Flying Leaf','飛葉攻撃','잎 공격',0,0],['落叶突袭','Leaf Dive','落葉急襲','낙엽 급습',18,5.6],['折叶护身','Folded Leaf Guard','折葉防御','접은 잎 방어',16,8],['叶手压顶','Leaf Palm Slam','葉の掌撃','잎 손바닥 강타',55,11.2]],idea:['高敏高精神，本体脆弱，叶手敌我不分','Fast, fragile, high spirit; palm has friendly fire','俊敏・脆弱・高精神。掌撃は味方も巻き込む','기민·취약·높은 정신, 손바닥 강타는 아군도 피해']},
 {id:29,name:['树皮守护者','Bark Guardian','樹皮の守護者','나무껍질 수호자'],role:['肉盾','Tank','盾役','탱커'],points:[14,6,27,3,24,6],recommend:[0,0,10,0,8,2],hp0:125,energy:'rage',primary:'def',skills:[['树皮撞击','Bark Bash','樹皮体当たり','나무껍질 강타',0,0],['护林之丝','Forest Silk','守林の糸','숲 수호 실',25,12],['缩身成盾','Bark Bulwark','樹皮の盾','나무껍질 방패',18,8.5],['滚木冲锋','Rolling Log','丸太突進','통나무 돌진',16,7.5]],idea:['吸引攻击、护住后排、承担伤害','Taunt, protect allies, absorb damage','挑発・後衛保護・ダメージ肩代わり','도발·후열 보호·피해 흡수']},
 {id:30,name:['花叶守护灵','Petal Guardian','花葉の守護霊','꽃잎 수호령'],role:['辅助','Support','補助','지원'],points:[4,10,12,23,15,16],recommend:[0,1,3,7,3,6],hp0:45,energy:'spirit',primary:'wil',skills:[['花粉攻击','Pollen Orb','花粉攻撃','꽃가루 공격',0,0],['金叶庇护','Golden Leaf Guard','金葉の加護','황금 잎 보호',14,8],['净露花粉','Cleansing Dew','清露花粉','정화 이슬',22,10],['花叶同心','Petal Communion','花葉同心','꽃잎의 마음',52,18]],idea:['护盾、净化、持续治疗','Shield, cleanse, heal over time','盾・浄化・継続回復','보호막·정화·지속 치유']}
];
const CN=g.CreatureNames||(typeof module!=='undefined'?require('./creature-names.js'):null);
// Wavecurl: native Water assassin, agility/spirit specialization. No transformation stats.
roles.push({id:32,name:['浪卷兽','Wavecurl','浪巻獣','물결말이'],role:['突袭刺客','Assassin','奇襲暗殺者','기습 암살자'],roleKey:'assassin',kind:'assassin',
 points:[9,26,4,29,6,6],fixedWeights:[12,34,5,38,8,7],recommend:[0,8,0,10,1,1],hp0:48,energy:'spirit',primary:'spi',
 skills:[
 ['水刃普攻','Water Blade','水刃攻撃','물칼날 공격',0,0],
 ['水梭突袭','Wave Dash','水梭突襲','물살 습격',16,5.8],
 ['浪尾锁喉','Tail Lock','波尾拘束','파도 꼬리 속박',24,8.5],
 ['水影折返','Ebb Retreat','水影折返','물그림자 후퇴',16,10.5],
 ['九曲穿潮','Ninefold Tide','九曲穿潮','아홉 굽이 파도',58,16.5]],
 skillRules:Object.freeze({
 basic:Object.freeze({damage:1.12,windup:.24,cd:.70,energy:0,attack:'magic'}),
 dash:Object.freeze({cd:5.8,cost:16,damage:1.65,windup:.22,speed:4.2,movement:true,attack:'magic'}),
 tail:Object.freeze({cd:8.5,cost:24,damage:1.95,root:1,rootType:'movement',attack:'magic'}),
 retreat:Object.freeze({cd:10.5,cost:16,damage:0,speed:3.5,movement:true,invulnerable:false}),
 ultimate:Object.freeze({cd:16.5,cost:58,windup:1,targets:3,damage:1.55,speed:4.4,movement:true,repeatTargets:false,invulnerable:false,teleport:false,attack:'magic'})}),
 idea:['高速贴身法伤刺客，卷尾限制移动，退潮真实撤离，九曲穿潮蓄力1秒后依次袭击最多3个不同目标，每次155%法攻。幻化只改变外观。','Fast magic-damage assassin: root movement with the tail, retreat by moving, then charge for 1 second and strike up to three distinct enemies for 155% magic ATK each. Appearance changes no combat stats.','高速魔法刺客。尾で移動を制限し、実際に後退する。1秒溜めて異なる最大3体へ魔法攻撃力155%ずつ。外見変化は戦闘能力に影響しない。','빠른 마법 암살자. 꼬리로 이동을 제한하고 직접 후퇴하며, 1초 충전 후 서로 다른 최대 3명에게 각각 마법 공격력 155% 피해. 외형은 전투 능력에 영향을 주지 않습니다.']});
// Native Sky wind support. Its stat budget is the normal native rarity budget.
roles.push({id:47,name:['风芽兽','Breezebud','風芽獣','바람싹수'],role:['辅助','Support','補助','지원'],roleKey:'wind-support',kind:'support',
 points:[7,26,6,25,8,8],fixedWeights:[9,34,8,32,10,11],recommend:[0,7,1,8,1,3],hp0:56,energy:'spirit',primary:'spi',
 skills:[
 ['轻羽风弹','Feather Gust','羽風弾','깃털 바람탄',0,0],
 ['顺风羽','Tailwind Feather','追い風の羽','순풍 깃털',18,8],
 ['旋风推流','Whirlwind Push','旋風の流れ','회오리 밀기',22,10],
 ['回流风盾','Returning Wind Shield','還流の風盾','회류 바람 방패',24,11],
 ['天旋之息','Breath of the Turning Sky','天旋の息吹','천회 숨결',60,18]],
 skillRules:Object.freeze({
 basic:Object.freeze({damage:.45,cd:1.45,cost:0,attack:'magic',crossDomainDamage:.30}),
 tailwind:Object.freeze({cd:8,cost:18,duration:3,speedBoost:.12,targets:2}),
 gust:Object.freeze({cd:10,cost:22,damage:.75,range:300,targets:2,pushDistance:85,slow:.20,slowDuration:5}),
 guard:Object.freeze({cd:11,cost:24,duration:3,reduction:.18}),
 field:Object.freeze({cd:18,cost:60,duration:5,radius:175,damage:.15,ticks:5,pushDistance:30,windup:.65})}),
 idea:['高速风系辅助，给队友顺风增益，用旋风调整敌方站位，回流风盾保护队友，天旋之息支援队伍。','Fast wind support: tailwind for allies, a whirlwind to reposition enemies, returning-wind shields and a team-supporting ultimate.','高速の風属性補助。味方に追い風、旋風で敵を移動させ、風盾と奥義で味方を支援。','빠른 바람 지원형. 아군 순풍 강화, 회오리로 적 위치 조정, 바람 방패와 궁극기로 팀을 지원합니다.']});
const coreRoles=roles.slice();
const shared={
fighter:{role:['战士','Warrior','戦士','전사'],skills:[['轻撞','Light bump','軽い体当たり','가벼운 충돌',0,0],['蓄力撞击','Charged bump','溜め体当たり','충전 충돌',18,7]]},
tank:{role:['肉盾','Tank','盾役','탱커'],skills:[['守卫撞击','Guard bump','守りの体当たり','수호 충돌',0,0],['小型护盾','Small shield','小さな盾','작은 보호막',18,9]]},
mage:{role:['法师','Mage','魔法使い','마법사'],skills:[['元素轻击','Element shot','属性弾','속성 탄',0,0],['小型元素爆裂','Lesser burst','小さな属性爆発','작은 속성 폭발',18,8.5]]},
heal:{role:['治疗','Healer','治療','치유'],skills:[['治愈微光','Lesser heal','小さな回復','가벼운 치유',10,1.23],['集中疗愈','Focused heal','集中回復','집중 회복',36,8]]},
support:{role:['辅助','Support','補助','지원'],skills:[['念力轻击','Spirit shot','念力弾','염력 탄',0,0],['微光守护','Lesser ward','小さな加護','작은 수호',18,8.5]]}};
const eliteSkills={"fighter":[["元素重击","Element strike","属性強打","속성 강타",0,0],["蓄势冲击","Charged strike","溜め強打","충전 강타",18,6.5]],"tank":[["守卫撞击","Guard bump","守りの体当たり","수호 충돌",0,0],["坚韧护盾","Stalwart shield","堅牢な盾","굳센 보호막",18,8.4]],"mage":[["元素法弹","Element bolt","属性弾","속성 마탄",0,0],["元素聚爆","Element burst","属性爆裂","속성 폭발",18,7.9]],"heal":[["治愈灵光","Restoring light","癒しの光","치유의 빛",10,1.23],["聚灵疗愈","Greater recovery","集中回復","집중 회복",36,7.4]],"support":[["念力法弹","Spirit bolt","念力弾","염력 탄",0,0],["元素守护","Element ward","属性の加護","속성 수호",18,7.9]]};
if(CN)for(const d of CN.trainable){const base=coreRoles.find(r=>r.id===d.ref),spec=shared[d.kind];roles.push({...base,id:d.id,name:d.name,role:spec.role,skills:d.eliteSpecies?eliteSkills[d.kind]:spec.skills,ordinary:true,eliteSpecies:!!d.eliteSpecies,ordinaryKind:d.kind,idea:d.eliteSpecies?['精英怪：初始精英，最高传说；战力介于普通怪与同职业原生传说之间。','Elite species: Elite minimum, Legendary maximum; stronger than ordinary species but below native Legendary.','精鋭種：精鋭から伝説まで。普通種より強く、原生伝説より控えめ。','정예종: 정예에서 전설까지. 일반종보다 강하고 태생 전설보다 낮습니다.'] : ['普通怪：最高精英，基础能力和技能低于同级传说；可通过阵容配合发挥作用。','Ordinary creature: Elite cap, weaker than equal-level Legendary; useful in team roles.','普通怪は精鋭上限。伝説より弱いが連携を活用。','일반 몬스터는 정예 상한. 전설보다 약하지만 조합으로 활용.']})}
// Fixed-Legendary species use the existing class kit: no new combat effects or rarity upgrades.
const fixedLegendary=id=>!!(g.CityState||(typeof module!=='undefined'?require('./city-state.js'):null))?.isFixedLegendary?.(id);
const fixedLegendaryIdea=['固定传说品种，继续使用原有职业战斗技能，不再降级为精英。','Fixed Legendary species; retains its existing class combat skills and cannot downgrade to Elite.','伝説固定種。既存の職業戦闘スキルを維持し、精鋭への降格はない。','전설 고정 종족. 기존 직업 전투 기술을 유지하며 정예로 내려가지 않습니다.'];
for(const r of roles){if(!r.ordinary)continue;const oldIdea=r.idea;Object.defineProperty(r,'idea',{enumerable:true,configurable:true,get:()=>fixedLegendary(r.id)?fixedLegendaryIdea:oldIdea});Object.defineProperty(r,'fixedLegendary',{get:()=>fixedLegendary(r.id),configurable:true});}
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
function apportion(weights,total){
 const sum=weights.reduce((a,b)=>a+b,0);const exact=weights.map(w=>w*total/sum),out=exact.map(Math.floor);let left=total-out.reduce((a,b)=>a+b,0);const order=exact.map((v,i)=>[i,v-out[i],weights[i]]).sort((a,b)=>b[1]-a[1]||b[2]-a[2]||a[0]-b[0]);for(let i=0;i<left;i++)out[order[i][0]]++;return out
}
function fixedAllocation(role,total){
 const out=role.points.slice(),sum=out.reduce((a,b)=>a+b,0),weights=role.fixedWeights||role.points,weightSum=weights.reduce((a,b)=>a+b,0);
 for(let t=sum+1;t<=total;t++){let best=0;
  for(let i=1;i<out.length;i++){const diff=weights[i]*t/weightSum-out[i],prev=weights[best]*t/weightSum-out[best];if(diff>prev+1e-9||(Math.abs(diff-prev)<1e-9&&weights[i]>weights[best]))best=i;}
  out[best]++;
 }return out;
}
function budget(quality,level){const rules=g.CityState||(typeof module!=='undefined'?require('./city-state.js'):null),qi=clamp(Math.floor(quality)||0,0,3),q=qualities[qi],L=rules.levelForQuality(qi,level),growth=rules.levelGrowth(L),fixed=q.fixed+Math.floor(3*growth+1e-8),free=rules.freePointBudget(qi,L);return {fixed,free,total:fixed+free,level:L,growthLevel:growth+1}}
function effective(x,budget){const a=.35*budget,b=.15*budget;return Math.min(x,a)+.70*Math.min(Math.max(0,x-a),b)+.35*Math.max(0,x-a-b)}
// Permanent evolution grants exactly +10% to the six post-diminishing-return
// effective attributes, not allocated points or level budget. Recompute from
// persisted form identity every time. Future forms register in CityState.
const EVOLUTION_MULTIPLIER=1.10;
function evolutionMultiplier(id,profile){
 const rules=g.CityState||(typeof module!=='undefined'?require('./city-state.js'):null),legacy=rules?.FORMS?.[id],pure=rules?.PURE_FORMS?.[id];
 return (legacy&&(profile?.form===legacy.id||profile?.breakthrough===legacy.id)||pure&&profile?.visualForm===pure.id)?EVOLUTION_MULTIPLIER:1;
}
function derive(role,quality,level,assigned=[0,0,0,0,0,0],profile=null){
 quality=fixedLegendary(role.id)?3:role.eliteSpecies?clamp(quality,2,3):role.ordinary?Math.min(2,quality):quality;const bd=budget(quality,level),fix=fixedAllocation(role,bd.fixed),alloc=assigned.map(x=>Math.max(0,Math.floor(x)||0)),used=alloc.reduce((a,b)=>a+b,0);
 if(used>bd.free)throw new RangeError('points exceed budget');
 const raw=fix.map((v,i)=>v+alloc[i]),trainingEff=raw.map(x=>effective(x,bd.total)),evolution=evolutionMultiplier(role.id,profile),eff=trainingEff.map(x=>x*evolution),[str,agi,def,spi,vit,wil]=eff,L=bd.growthLevel;
 const result={...bd,fix,raw,alloc,eff,trainingEff,evolution,used,remaining:bd.free-used,hp:Math.round(role.hp0+4*vit+1.6*(L-1)),
 patk:+(9+.44*str+.30*(L-1)).toFixed(1),matk:+(8+.47*spi+.30*(L-1)).toFixed(1),heal:+(8+.43*spi+.26*(L-1)).toFixed(1),
 pdr:Math.min(.60,def/(def+65+1.2*(L-1))),mdr:Math.min(.55,wil/(wil+90+1.3*(L-1))),
 cc:Math.min(.45,wil/(wil+110+1.5*(L-1))),evade:Math.min(.14,.025+.0015*agi),
 movement:clamp(1+(agi-12)/(100+2*L),.88,1.25),attackSpeed:1/Math.max(.80,1-.0028*agi),
 spirit:Math.round(75+.8*spi+.25*wil),regen:+(4+.035*wil).toFixed(2),
 resourceMax:role.energy==='rage'?100:Math.round(75+.8*spi+.25*wil),resourceStart:role.energy==='rage'?20:Math.round(.7*(75+.8*spi+.25*wil))};
 if(role.ordinary){const e=role.eliteSpecies;result.hp=Math.round(result.hp*(e?.96:.90));for(const k of ['patk','matk','heal'])result[k]=+(result[k]*(e?.94:.88)).toFixed(1);for(const k of ['pdr','mdr','cc','evade'])result[k]*=e?.95:.90;result.movement*=e?.985:.97;result.attackSpeed*=e?.985:.97;result.regen=+(result.regen*(e?.94:.88)).toFixed(2);for(const k of ['spirit','resourceMax','resourceStart'])result[k]=Math.max(1,Math.round(result[k]*(e?.98:.95)));}
 return result
}
// Special techniques use only the extra effective attribute investment above
// this same creature's fixed allocation. Unspent, quality and level alone never
// change an approved skill's base duration/speed.
function skillAffinity(block,index,limit){if(!block||!Array.isArray(block.fix)||!Array.isArray(block.eff)||!Number.isFinite(block.total)||!Number.isFinite(block.eff[index])||!Number.isFinite(block.fix[index]))return 1;const base=effective(block.fix[index],block.total),delta=Math.max(0,(block.trainingEff||block.eff)[index]-base)/Math.max(12,base);return 1+limit*(1-Math.exp(-delta/.5))}
function skillModifiers(id,block){
 const common={tailControl:1,dashSpeed:1,retreatSpeed:1};
 switch(Number(id)){
  case 25:return {...common,bindControl:skillAffinity(block,3,.25)};
  case 26:return {...common,stunControl:skillAffinity(block,0,.25)};
  case 28:return {...common,palmControl:skillAffinity(block,3,.25)};
  case 29:return {...common,guardDuration:skillAffinity(block,2,.25)};
  case 47:return {...common,windControl:skillAffinity(block,3,.25)};
  case 32:return {tailControl:skillAffinity(block,3,.25),dashSpeed:skillAffinity(block,1,.15),retreatSpeed:skillAffinity(block,1,.15)};
  default:return common;
 }
}
const api={attrs,qualities,roles,apportion,fixedAllocation,budget,effective,derive,evolutionMultiplier,EVOLUTION_MULTIPLIER,skillAffinity,skillModifiers};if(typeof module!=='undefined')module.exports=api;else g.StatsLab=api;
})(globalThis);

;

;/* water-nav.js */
(function(g){'use strict';
const DATA={
  "scene": "泡泡水泽 · 浅水砂底",
  "worldSize": [
    900,
    1500
  ],
  "groundPolygon": [
    [
      25,
      620
    ],
    [
      875,
      620
    ],
    [
      875,
      1038
    ],
    [
      858,
      1078
    ],
    [
      824,
      1100
    ],
    [
      844,
      1128
    ],
    [
      815,
      1160
    ],
    [
      770,
      1188
    ],
    [
      744,
      1220
    ],
    [
      730,
      1270
    ],
    [
      709,
      1318
    ],
    [
      686,
      1352
    ],
    [
      650,
      1378
    ],
    [
      580,
      1378
    ],
    [
      521,
      1376
    ],
    [
      459,
      1380
    ],
    [
      390,
      1382
    ],
    [
      330,
      1378
    ],
    [
      285,
      1350
    ],
    [
      248,
      1342
    ],
    [
      216,
      1320
    ],
    [
      193,
      1294
    ],
    [
      178,
      1266
    ],
    [
      149,
      1230
    ],
    [
      100,
      1214
    ],
    [
      65,
      1199
    ],
    [
      34,
      1180
    ],
    [
      25,
      1120
    ]
  ],
  "footRadius": 24,
  "roots": [],
  "formationExample": {
    "allied": [
      [
        150,
        820
      ],
      [
        150,
        1040
      ],
      [
        240,
        1290
      ],
      [
        287,
        960
      ],
      [
        287,
        1160
      ]
    ],
    "enemy": [
      [
        750,
        820
      ],
      [
        749,
        1036
      ],
      [
        675,
        1260
      ],
      [
        613,
        960
      ],
      [
        613,
        1160
      ]
    ]
  },
  "source": "Approved 900x1500 bubble-marsh scene; lower left/right plants and deep foreground enclosed by independent conservative foot polygon."
};
const W=900,H=1500,R=DATA.footRadius,STEP=12,WCOL=Math.floor(W/STEP)+1,HROW=Math.floor(H/STEP)+1,ground=DATA.groundPolygon,roots=DATA.roots.map(r=>r.polygon);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function inside(x,y,p){let v=false;for(let i=0,j=p.length-1;i<p.length;j=i++){let a=p[i],b=p[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])v=!v}return v}
function d2(x,y,a,b){let dx=b[0]-a[0],dy=b[1]-a[1],t=clamp(((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1),0,1);return (x-a[0]-dx*t)**2+(y-a[1]-dy*t)**2}
const bounds=p=>{let xs=p.map(a=>a[0]),ys=p.map(a=>a[1]);return [Math.min(...xs)-R,Math.min(...ys)-R,Math.max(...xs)+R,Math.max(...ys)+R]};
const obstacles=roots.map(p=>({p,b:bounds(p)}));
function nearBoundary(x,y,p){for(let i=0,j=p.length-1;i<p.length;j=i++)if(d2(x,y,p[i],p[j])<R*R-1e-6)return true;return false}
function walkable(p){const x=p.x,y=p.y;if(!Number.isFinite(x)||!Number.isFinite(y)||!inside(x,y,ground)||nearBoundary(x,y,ground))return false;for(const o of obstacles){const b=o.b;if(x<b[0]||x>b[2]||y<b[1]||y>b[3])continue;if(inside(x,y,o.p)||nearBoundary(x,y,o.p))return false}return true}
function segment(a,b){const n=Math.max(1,Math.ceil(dist(a,b)/4));for(let k=0;k<=n;k++){const t=k/n;if(!walkable({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t}))return false}return true}
const grid=new Uint8Array(WCOL*HROW),pt=i=>({x:(i%WCOL)*STEP,y:Math.floor(i/WCOL)*STEP});let built=false;
function build(){if(built)return;for(let i=0;i<grid.length;i++){const p=pt(i);if(p.x>=72&&p.x<=828&&p.y>=700&&p.y<=1368&&walkable(p))grid[i]=1}built=true}
function closest(p,zone=null,used=[]){const z=zone||{x0:72,x1:828,y0:700,y1:1368};const good=q=>q.x>=z.x0&&q.x<=z.x1&&q.y>=z.y0&&q.y<=z.y1&&walkable(q)&&used.every(v=>dist(q,v)>=72-1e-6);if(good(p))return {x:p.x,y:p.y};let best=null,score=Infinity;for(let y=z.y0;y<=z.y1;y+=6)for(let x=z.x0;x<=z.x1;x+=6){let q={x,y},d=(x-p.x)**2+(y-p.y)**2;if(d<score&&good(q)){best=q;score=d}}return best}
function nodeNear(p){build();const cx=Math.round(p.x/STEP),cy=Math.round(p.y/STEP);let best=-1,score=Infinity;for(let r=0;r<8;r++){for(let y=cy-r;y<=cy+r;y++)for(let x=cx-r;x<=cx+r;x++){if(x<0||x>=WCOL||y<0||y>=HROW)continue;let i=y*WCOL+x;if(!grid[i])continue;let q=pt(i),d=dist(p,q);if(d<score&&segment(p,q)){best=i;score=d}}if(best>=0)return best}return best}
function path(a,b){b=closest(b);if(!b||!walkable(a))return [];if(segment(a,b))return [b];const start=nodeNear(a),end=nodeNear(b);if(start<0||end<0)return [];const cost=new Float64Array(grid.length).fill(Infinity),prev=new Int32Array(grid.length).fill(-1),closed=new Uint8Array(grid.length),heap=[];cost[start]=0;
 function push(i,f){let k=heap.length;heap.push({i,f});while(k){const p=(k-1)>>1;if(heap[p].f<=f)break;heap[k]=heap[p];k=p}heap[k]={i,f}}
 function pop(){let out=heap[0],v=heap.pop();if(heap.length){let k=0;while(k*2+1<heap.length){let j=k*2+1;if(j+1<heap.length&&heap[j+1].f<heap[j].f)j++;if(heap[j].f>=v.f)break;heap[k]=heap[j];k=j}heap[k]=v}return out}
 push(start,dist(pt(start),pt(end)));while(heap.length){let {i}=pop();if(closed[i])continue;closed[i]=1;if(i===end)break;let x=i%WCOL,y=Math.floor(i/WCOL),a0=pt(i);for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;let nx=x+dx,ny=y+dy;if(nx<0||nx>=WCOL||ny<0||ny>=HROW)continue;let j=ny*WCOL+nx;if(!grid[j]||closed[j])continue;let b0=pt(j);if(!segment(a0,b0))continue;let c=cost[i]+STEP*Math.hypot(dx,dy);if(c<cost[j]){cost[j]=c;prev[j]=i;push(j,c+dist(b0,pt(end)))}}}
 if(!closed[end])return [];let raw=[b];for(let i=end;i!==-1;i=prev[i]){raw.push(pt(i));if(i===start)break}raw.reverse();let out=[],cur=a;for(let i=0;i<raw.length;){let j=raw.length-1;while(j>i&&!segment(cur,raw[j]))j--;if(!segment(cur,raw[j]))return [];if(dist(cur,raw[j])>.1)out.push(raw[j]);cur=raw[j];i=j+1}return out}
function force(u,x,y){const a={x:u.x,y:u.y},b={x:clamp(x,72,828),y:clamp(y,700,1368)};if(!walkable(a)){const p=closest(a);if(p)Object.assign(u,p);return 0}let n=Math.max(1,Math.ceil(dist(a,b)/3)),last=a;for(let k=1;k<=n;k++){const t=k/n,q={x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t};if(!walkable(q))break;last=q}u.x=last.x;u.y=last.y;return dist(a,last)}
function walk(u,x,y,amount){const goal={x:clamp(x,72,828),y:clamp(y,700,1368)};let cache=u._forestPath;if(!cache||dist(cache.goal,goal)>32||!cache.points.length){cache=u._forestPath={goal,points:path(u,goal)}}let p=cache.points[0];while(p&&dist(u,p)<5){cache.points.shift();p=cache.points[0]}if(!p)return null;const d=dist(u,p),n=Math.min(amount,d),x0=u.x,y0=u.y;force(u,u.x+(p.x-u.x)*n/d,u.y+(p.y-u.y)*n/d);if(dist({x:x0,y:y0},u)<.01){u._forestPath=null;return null}return {x:p.x,y:p.y,distance:dist({x:x0,y:y0},u)}}
const zone=team=>team===0?{x0:42,x1:304,y0:700,y1:1368}:{x0:596,x1:858,y0:700,y1:1368};
function remap(ids,positions,team=0){let out={},used=[];for(const id of ids){const p=closest(positions[id],zone(team),used);if(!p)return null;out[id]=p;used.push(p)}return out}
const formation=team=>DATA.formationExample[team===0?'allied':'enemy'];
const api={DATA,walkable,segment,path,force,walk,closest,remap,zone,formation};if(typeof module!=='undefined')module.exports=api;else g.WaterNav=api;
})(globalThis);
;

;/* engine.js */
(function(g){
'use strict';
const M=g.StatsLab||(typeof module!=='undefined'?require('./stats-model.js'):null);const CN=g.CreatureNames||(typeof module!=='undefined'?require('./creature-names.js'):null);
const W=900,H=1500,BOUND={x0:72,x1:828,y0:700,y1:1368};
const FOREST_NAV=g.ForestNav||(typeof module!=='undefined'?require('./forest-nav.js'):null);
let WATER_NAV=g.WaterNav||null;if(!WATER_NAV&&typeof module!=='undefined'){try{WATER_NAV=require('./water-nav.js')}catch{}}
const regionFor=r=>r==='water'?'water':'forest';
const navForRegion=r=>regionFor(r)==='water'?WATER_NAV:FOREST_NAV;
const navForUnit=u=>u._forestNav?navForRegion(u._navRegion):null;
const slotCache=new Map();
function slotsFor(region){const n=navForRegion(region);if(!n)return null;if(!slotCache.has(n)){const slots=[0,1].map(team=>{const raw=n.formation(team),ids=[0,1,2,3,4];return n.remap(ids,Object.fromEntries(ids.map(i=>[i,{x:raw[i][0],y:raw[i][1]}])),team)});slotCache.set(n,slots)}return slotCache.get(n)}
function forceGround(u,x,y){const nav=navForUnit(u);if(nav)return nav.force(u,x,y);let a=u.x,b=u.y;u.x=clamp(x,BOUND.x0,BOUND.x1);u.y=clamp(y,BOUND.y0,BOUND.y1);return Math.hypot(u.x-a,u.y-b)}
const FIELD_DIAGONAL=Math.hypot(BOUND.x1-BOUND.x0,BOUND.y1-BOUND.y0);
const RANGED_RANGES=Object.freeze({mage:Math.round(FIELD_DIAGONAL*.7),heal:Math.round(FIELD_DIAGONAL*.5),telekinetic:Math.round(FIELD_DIAGONAL*.5)});
const rangeFor=d=>d.ordinaryKind==='support'||d.id===28?RANGED_RANGES.telekinetic:RANGED_RANGES[d.role]??d.range;
const THIRD=(BOUND.x1-BOUND.x0)/3, ZONES={allyEnd:BOUND.x0+THIRD,enemyStart:BOUND.x1-THIRD}, DEPLOY_MARGIN=20, DEPLOY_GAP=72;
// Provisional per-role skill rules, replace with the designer's character-specific rules later.
const SKILLS={mage:{cooldown:7},fighter:{cooldown:5.5},tank:{cooldown:8},heal:{cooldown:6,woundedBelow:.62,basicDamageScale:.5,basicCooldown:1.55,basicRangeScale:1}};
const MAX_BATTLE_TIME=180;
// #25 initial-form skill design. Durations are simulation seconds, scale with all three gears.
const MAGE_RULES={basicImpact:.95,basicTime:1.40,vineImpact:.70,vineTime:1.25,vineCooldown:7,vineRoot:2.25,burstImpact:1.30,burstTime:2.05,burstCooldown:8.5,burstRadius:180,treeImpact:2.0,treeTime:5.15,treeCooldown:16,treeRadius:240,formTreeRadius:270,treeRoot:3.0};
const treeRadiusFor=u=>u.id===25&&u.breakthrough==="crystal-resonance"?MAGE_RULES.formTreeRadius:MAGE_RULES.treeRadius;
const ROOT_RULES={chargeCooldown:8,sweepCooldown:6,slamCooldown:13,slamWindup:1,slowScale:.3,slamRadius:178,crackLifetime:2};
const BARK_RULES={silkCooldown:12,silkWindup:.30,pullDuration:.45,tauntDuration:2.5,silkReduction:.35,guardCooldown:8.5,guardDuration:1.55,guardReduction:.43,rollCooldown:7.5,rollRange:300,rollHitRadius:120,armorHits:4,armorPerStack:.06,maxArmor:3};
const defs=[
 {id:25,name:'卷叶法师',role:'mage',hp:110,atk:23,range:300,spd:170},
 {id:27,name:'花绒兽',role:'heal',hp:106,atk:20,range:340,spd:185},
 {id:28,name:'千叶兽',role:'mage',hp:82,atk:23,range:385,spd:178},
 {id:26,name:'树根战士',role:'fighter',hp:180,atk:22,range:86,spd:225},
 {id:29,name:'树皮守护者',role:'tank',hp:220,atk:14,range:88,spd:148},
 {id:30,name:'花叶守护灵',role:'heal',hp:100,atk:18,range:310,spd:164}
];
const baseDefs=defs.slice();if(CN)for(const m of CN.trainable){const b=baseDefs.find(d=>d.id===m.ref);defs.push({...b,id:m.id,name:m.name[0],role:m.role,ordinary:true,eliteSpecies:!!m.eliteSpecies,ordinaryKind:m.kind,tribe:m.tribe,hp:Math.round(b.hp*(m.eliteSpecies?.96:.9)),atk:b.atk*(m.eliteSpecies?.94:.88),spd:b.spd})}
for(const x of [{"id":31,"name":"Lotusdrop","role":"heal","profileRef":27},{"id":32,"name":"Wavecurl","role":"assassin","profileRef":32,"hp":80,"atk":26,"range":112,"spd":225},{"id":33,"name":"Snailwhorl","role":"tank","profileRef":29},{"id":34,"name":"Wavecap","role":"mage","profileRef":25},{"id":35,"name":"Shellfluff","role":"mage","ordinaryKind":"support","profileRef":30},{"id":36,"name":"Bubbleblob","role":"fighter","profileRef":26}]){const base=baseDefs.find(d=>d.id===x.profileRef);defs.push({...base,...x,name:CN?.name(x.id,"zh")||x.name,enemyOnly:x.id!==32})}
const tribeOf=id=>id>=80&&id<=104?Math.floor((id-80)/5):id>=55&&id<=79?Math.floor((id-55)/5):Math.floor((id-25)/6);
const ordinaryCooldown={fighter:7,tank:9,mage:8.5,heal:8,support:8.5};
const eliteCooldown={fighter:6.5,tank:8.4,mage:7.9,heal:7.4,support:7.9};
const skillScale=u=>u.eliteSpecies?1.57:u.ordinary?1.48:1.65;
const splashScale=u=>u.eliteSpecies?.37:u.ordinary?.30:.45;
const splashRadius=u=>u.eliteSpecies?110:u.ordinary?100:120;
{const id=47;defs.push({id,name:CN?.name(id,'zh')||'Breezebud',role:'support',profileRef:id,hp:90,atk:20,range:390,spd:185,domain:'air',airborne:true})}
const defaultParty=[25,27,28,26,29],rosterDefs=defs.filter(d=>!d.enemyOnly).sort((a,b)=>a.id-b.id);
const enemies=[
 {id:37,name:'暖焰术士',role:'mage',hp:111,atk:22,range:300,spd:160},
 {id:39,name:'烟云治疗兽',role:'heal',hp:108,atk:17,range:300,spd:172},
 {id:38,name:'晶甲兽',role:'tank',hp:175,atk:15,range:80,spd:156},
 {id:40,name:'熔火战士',role:'fighter',hp:140,atk:24,range:80,spd:230},
 {id:42,name:'焰花兽',role:'mage',hp:108,atk:20,range:280,spd:174}
];
const roleCN={support:'风旋策应师',assassin:'刺客',mage:'法师',fighter:'战士',tank:'坦克',heal:'治疗'};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const alive=u=>u.hp>0;
const roleSkillCosts={25:{vine:18,burst:22,tree:58},26:{charge:14,sweep:18,slam:58},27:{heal:10,greater:36},28:{dive:18,guard:16,palm:55},29:{silk:25,guard:18,roll:16},30:{guard:14,cleanse:22,ultimate:52},32:{dash:16,tail:24,retreat:16,ultimate:58},47:{tailwind:18,gust:22,guard:24,field:60}};
function canSpend(u,kind){return !u.statBlock||u.energy+1e-8>=(roleSkillCosts[u.id]?.[kind]??({generic:18,heal:10,greater:36}[kind]||0))}
function spendResource(u,kind){if(!canSpend(u,kind))return false;if(u.statBlock)u.energy=Math.max(0,u.energy-(roleSkillCosts[u.id]?.[kind]??({generic:18,heal:10,greater:36}[kind]||0)));return true}
function addEnergy(u,n){if(u.statBlock)u.energy=clamp(u.energy+n,0,u.statBlock.resourceMax)}
function basicRecovery(u,skill){if(!u.statBlock||skill)return;const a=u.assassinAct||u.rootAct||u.barkAct||u.mageAct||u.supportAct||(u.leaf?.kind!=='hover'?u.leaf:null);const kind=a?.kind;if(kind&&!['double','bash','basic','pollen'].includes(kind))return;if(a&&a===u.lastBasicGain)return;if(a)u.lastBasicGain=a;addEnergy(u,u.statBlock.energy==='rage'?(u.role==='tank'?7:8):4)}
function ccDuration(s,v,kind,sec){if(!v.statBlock)return sec;const prev=v.ccHistory?.[kind],n=prev&&s.time-prev.at<6?Math.min(2,prev.n+1):0;v.ccHistory||(v.ccHistory={});v.ccHistory[kind]={at:s.time,n};return sec*(1-v.statBlock.cc)*[1,.65,.35][n]}
function configureUnit(d,team,profile){if(!M||!profile)return null;const role=M.roles.find(r=>r.id===(d.profileRef||d.id))||M.roles.find(r=>r.id===({mage:25,heal:27,fighter:26,tank:29})[d.role]);if(!role)return null;
 let b=M.derive(role,clamp(Math.floor(profile.quality)||0,d.id===90?3:d.eliteSpecies?2:0,d.ordinary&&!d.eliteSpecies?2:3),profile.level||1,profile.alloc||[0,0,0,0,0,0],team===0?profile:null);if(team===1&&profile.encounter){for(const k of ['pdr','mdr','cc','evade'])b[k]*=profile.defScale;b.regen*=profile.resourceScale;b.resourceStart=Math.round(b.resourceStart*profile.resourceScale)}
 if(team===0&&d.id===25&&profile.breakthrough==="crystal-resonance")b={...b,hp:Math.round(b.hp*1.05),matk:b.matk*1.08,regen:b.regen*1.08};
 return {...b,energy:role.energy,quality:clamp(Math.floor(profile.quality)||0,d.id===90?3:d.eliteSpecies?2:0,d.ordinary&&!d.eliteSpecies?2:3),roleId:role.id};
}
function unit(d,team,i,profile=null,region="forest"){
 region=regionFor(region);const nav=navForRegion(region),safeSlots=slotsFor(region);
 const xs=[140,140,190,274,274], ys=[830,1050,1270,945,1170];
 const ex=[760,760,626,626,760],ey=[830,1050,945,1170,1290];
 const b=configureUnit(d,team,profile),scaled=team===1&&profile?.encounter,melee=d.role==='fighter'||d.role==='tank',baseline=team===1&&b&&!profile?.encounter?configureUnit(d,team,{quality:0,level:1}):null,hp=b?(baseline?Math.round(d.hp*b.hp/baseline.hp):b.hp):d.hp,atk=b?(baseline?d.atk*(melee?b.patk/baseline.patk:b.matk/baseline.matk):(melee?b.patk:b.matk)):d.atk;
 return {...d,form:team===0?(d.id===25&&profile?.form==="crystal-resonance"?profile.form:d.id===32&&(profile?.visualForm==="wave-dragon"||profile?.form==="wave-dragon")?"wave-dragon":null):null,breakthrough:team===0&&d.id===25&&profile?.breakthrough==="crystal-resonance"?profile.breakthrough:null,effectiveTier:team===0?profile?.effectiveTier||null:null,range:rangeFor(d),team,key:team+'-'+d.id,hp:scaled?Math.max(1,Math.round(hp*profile.hpScale)):hp,maxhp:scaled?Math.max(1,Math.round(hp*profile.hpScale)):hp,atk:scaled?atk*profile.atkScale:atk,healPower:(b?(baseline?d.atk*b.heal/baseline.heal:b.heal):d.atk)*(scaled?profile.healScale:1),spd:b?d.spd*b.movement:d.spd,statBlock:b,energy:b?b.resourceStart:0,x:safeSlots?.[team]?.[i]?.x??(team===0?xs[i]:ex[i]),y:safeSlots?.[team]?.[i]?.y??(team===0?ys[i]:ey[i]),_forestNav:!!nav,_navRegion:region,face:team===0?'right':'left',cd:0,shield:0,order:null,anim:null,moving:false};
}
function validParty(ids){return Array.isArray(ids)&&ids.length===5&&new Set(ids).size===5&&ids.every(id=>defs.some(d=>d.id===id&&!d.enemyOnly))}
// Persistent party preset validation is independent of the active battle.
function validatePartyFormation(preset,owned,region="forest"){const nav=navForRegion(region);if(regionFor(region)==="water"&&!nav)return null;if(!preset||!validParty(preset.ids)||!Array.isArray(owned)||!preset.ids.every(id=>owned.includes(id))||!preset.positions||typeof preset.positions!=='object'||Array.isArray(preset.positions))return null;
 const positions={};for(const id of preset.ids){if(!Object.prototype.hasOwnProperty.call(preset.positions,id))return null;const p=preset.positions[id];if(!p||!Number.isFinite(p.x)||!Number.isFinite(p.y)||p.x<42||p.x>ZONES.allyEnd-DEPLOY_MARGIN||p.y<BOUND.y0||p.y>BOUND.y1)return null;positions[id]={x:p.x,y:p.y}}
 const ps=Object.values(positions);for(let i=0;i<ps.length;i++)for(let j=i+1;j<ps.length;j++)if(dist(ps[i],ps[j])<DEPLOY_GAP)return null;
 const mapped=nav?nav.remap(preset.ids,positions,0):positions;return mapped?{ids:preset.ids.slice(),positions:mapped}:null
}
function applyPartyFormation(s,preset,owned){if(!s||s.phase!=='deploy')return false;const p=validatePartyFormation(preset,owned,s.region);if(!p)return false;const team=s.units.filter(u=>u.team===0);if(team.length!==5||!team.every(u=>p.ids.includes(u.id)))return false;
 // Apply simultaneously: individually moving units could collide with their old positions.
 for(const u of team){Object.assign(u,p.positions[u.id]);u.face='right';u.moving=false}return true
}

function encounterUnits(enc,region="forest"){
 const wanted=region==='water'?1:0;
 if(!enc||!Array.isArray(enc.members)||enc.members.length!==5||enc.members.some(m=>!m||!Number.isInteger(m.id)||!m.profile)||new Set(enc.members.map(m=>m.id)).size!==5||enc.region&&enc.region!==region||enc.leader!=null&&!enc.members.some(m=>m.id===enc.leader))return null;
 const registry=enc.members.map(m=>defs.find(d=>d.id===m.id));
 if(registry.some((d,i)=>{const m=enc.members[i];if(!d||tribeOf(m.id)!==wanted||m.profile.encounter!==true||!Number.isFinite(m.profile.level)||m.profile.level<1)return true;const q=d.ordinary?(d.eliteSpecies?2:0):3;return m.profile.quality!==q||![m.profile.hpScale,m.profile.atkScale,m.profile.healScale,m.profile.defScale,m.profile.resourceScale].every(x=>Number.isFinite(x)&&x>0)}))return null;
 return enc.members.map((m,i)=>unit(registry[i],1,i,m.profile,region))
}
function updateJourneyEnemies(s,enc){if(s.phase!=='deploy')return false;if(enc?.region&&regionFor(enc.region)!==s.region)return false;const next=encounterUnits(enc,s.region);if(!next)return false;const old=s.units.filter(u=>u.team===1);for(const u of next){const a=old.find(v=>v.id===u.id);if(a){u.x=a.x;u.y=a.y;u.face=a.face}}s.units=s.units.filter(u=>u.team===0).concat(next);s.profiles.journeyEncounter=enc;return true}
function create(seed=(Math.random()*4294967295)>>>0,party=defaultParty,profiles=null){if(!validParty(party))party=defaultParty;const region=regionFor(profiles?.region||profiles?.journeyEncounter?.region);if(region==="water"&&!WATER_NAV)throw Error("Water terrain unavailable");const journeyFoes=profiles?.journeyEncounter?encounterUnits(profiles.journeyEncounter,region):null;if(profiles?.journeyEncounter&&!journeyFoes)throw Error("Invalid chapter enemy encounter");return {profiles,region,rng:seed||29,silkLinks:[],barkEffects:[],leafEffects:[],leafDrops:[],supportEffects:[],flowerEffects:[],mageEffects:[],mageSounds:[],assassinEffects:[],assassinLog:[],breezeEffects:[],breezeLog:[],units:party.map((id,i)=>unit(defs.find(d=>d.id===id),0,i,profiles?(profiles[id]||{quality:0,level:1}):null,region)).concat(journeyFoes||enemies.map((d,i)=>unit(d,1,i,profiles?{quality:0,level:Math.max(1,Math.min(80,profiles.enemyLevel||1))}:null,region))),phase:'deploy',time:0,realTime:0,timeScale:1,speed:1,simCarry:0,ultimate:null,cracks:[],frame:0,selected:'0-'+party[0],retired:[],events:[],fx:[],log:['战前布阵：敌我双方可在各自三分之一区域自由排位。中央禁止放置。'],winner:null,stats:{damage:0,healed:0,retreats:0,intercepts:0,guarded:0,stationaryHeals:0,remoteMicroSteps:0,remoteMicroDistance:0,healerAttacks:0,healerDamage:0,enemyHealerAttacks:0,meleeHits:0,meleeMisses:0,vineRoots:0,mageBasicHits:0,mageVineHits:0,mageBurstHits:0,mageTreeCasts:0,mageTreeHits:0,rootDoubleHits:0,rootSweeps:0,rootCharges:0,rootSlams:0,rootEmpowers:0,barkPulls:0,barkPulled:0,barkTauntHits:0,barkBlocks:0,barkRolls:0,barkRollHits:0,barkBashes:0,barkStacks:0,barkMitigated:0,leafBlades:0,leafBladesHit:0,palmCasts:0,palmEnemyHits:0,palmFriendlyHits:0,palmFriendlyDamage:0,palmEnemyDamage:0,palmMisses:0,leafDives:0,leafDivesHit:0,leafGuards:0,leafBlocks:0,leafUltimates:0,leafUltimateHits:0,leafHits:0,leafMisses:0,leafInterrupted:0,leafDrops:0,supportGuards:0,supportCleanse:0,supportUltimates:0,supportAbsorbed:0,supportPollen:0,assassinBasicHits:0,assassinDashCasts:0,assassinDashHits:0,assassinTailCasts:0,assassinTailHits:0,assassinTailLocks:0,assassinRetreatCasts:0,assassinRetreatCompleted:0,assassinUltimateCasts:0,assassinUltimateHits:0,assassinInterrupted:0,assassinMisses:0,assassinTravelDistance:0,slowSeconds:0,autoSkills:0,skillsByRole:{mage:0,fighter:0,tank:0,heal:0,assassin:0,support:0}}}}
function teamStats(s,u){if(u?.team!==1)return s.stats;if(!s.enemyStats){s.enemyStats=Object.fromEntries(Object.entries(s.stats).map(([k,v])=>[k,typeof v==="number"?0:Object.fromEntries(Object.keys(v).map(q=>[q,0]))]))}return s.enemyStats}
function log(s,m){s.log.unshift(m);s.log=s.log.slice(0,7)}
function evt(s,e){s.events.push({...e,age:0});if(s.events.length>30)s.events.shift()}
function nearest(u,list){return list.reduce((a,b)=>!a||dist(u,b)<dist(u,a)?b:a,null)}
function direction(u,x,y){const dx=x-u.x,dy=y-u.y;if(Math.abs(dx)+Math.abs(dy)<.1)return;u.face=Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy>0?'down':'up'}
function breezeMoveScale(u){return (u.breezeBuff?.speed>0?1+WIND_SUPPORT_RULES.speedBoost:1)*((u.breezeBuff?.slow>0||u.breezeBuff?.fieldSlow>0)?1-WIND_SUPPORT_RULES.slow:1)}
function basicAttackSpeed(u){return (u.statBlock?.attackSpeed||1)*(u.breezeBuff?.speed>0?1+WIND_SUPPORT_RULES.speedBoost:1)}
function move(u,x,y,dt,speed=1){if((u.root||0)>0||(u.palmPress||0)>0){u.moving=false;return false}const dx=x-u.x,dy=y-u.y,d=Math.hypot(dx,dy);if(d<8)return false;const step=Math.min(d,u.spd*dt*speed*breezeMoveScale(u));
 const nav=navForUnit(u);if(nav){const a=nav.walk(u,x,y,step);if(!a){u.moving=false;return false}direction(u,a.x,a.y);u.walkDistance=(u.walkDistance||0)+a.distance;u.moving=true;return true}
 direction(u,x,y);u.walkDistance=(u.walkDistance||0)+step;forceGround(u,u.x+dx/d*step,u.y+dy/d*step);u.moving=true;return true;}
function damageDomainMultiplier(u,v){const a=u?.domain==='air'||u?.airborne?'air':'ground',b=v?.domain==='air'||v?.airborne?'air':'ground';if(a===b)return 1;return (b==='air'&&u?.antiAir===true||b==='ground'&&u?.antiGround===true)?1:.30}

// Match telemetry is deliberately out-of-band: no RNG, AI, rewards, state
// serialization, positions, cooldowns or combat values depend on these records.
const matchTelemetry=new WeakMap();
const matchFields=['damageDealt','damageReceived','friendlyDamage','friendlyDamageReceived','healing','healingReceived','shieldAbsorbed','shieldProvidedAbsorbed','damagePrevented','damagePreventedReceived','controlSeconds','controlReceivedSeconds','friendlyControlSeconds','aidUptimeSeconds','damageRedirected','kills','friendlyKills','aliveSeconds','unattributedDamageReceived','unattributedHealingReceived','unattributedShieldAbsorbed'];
function matchNewRow(u){const r={key:u.key,id:u.id,team:u.team,enemyOnly:!!u.enemyOnly,aid:new Set()};for(const k of matchFields)r[k]=0;return r}
function matchBook(s){let m=matchTelemetry.get(s);if(!m){m={rows:new Map(),timers:new Map(),shields:new Map(),hots:new Map(),burns:new Map(),teamControl:[0,0],teamAid:[new Set(),new Set()]};matchTelemetry.set(s,m)}for(const u of s.units||[])if(!m.rows.has(u.key))m.rows.set(u.key,matchNewRow(u));return m}
function matchRow(s,u){if(!u)return null;const key=typeof u==='string'?u:u.key;return matchBook(s).rows.get(key)||null}
function matchAid(s,source,target){const a=matchRow(s,source),b=matchRow(s,target);if(!a||!b||a.team!==b.team||a.key===b.key)return;a.aid.add(b.key);matchBook(s).teamAid[a.team]?.add(b.key)}
function matchHP(s,source,target,hp,killed){if(!(hp>0))return;const t=matchRow(s,target),a=matchRow(s,source);if(!t)return;t.damageReceived+=hp;if(!a){t.unattributedDamageReceived+=hp;return}if(a.team===t.team){a.friendlyDamage+=hp;t.friendlyDamageReceived+=hp;if(killed)a.friendlyKills++}else{a.damageDealt+=hp;if(killed)a.kills++}}
function matchHeal(s,source,target,hp){if(!(hp>0))return;const t=matchRow(s,target),a=matchRow(s,source);if(!t)return;t.healingReceived+=hp;if(a){a.healing+=hp;matchAid(s,source,target)}else t.unattributedHealingReceived+=hp}
function matchPrevent(s,source,target,before,after){const capacity=Math.max(0,target.hp)+Math.max(0,target.shield||0)+Math.max(0,target.supportShield||0),saved=Math.max(0,Math.min(capacity,before)-Math.min(capacity,after));if(!saved)return;const t=matchRow(s,target),a=matchRow(s,source);if(t)t.damagePreventedReceived+=saved;if(a){a.damagePrevented+=saved;matchAid(s,source,target)}}
function matchRedirect(s,guard,protectedUnit,hp){if(hp>0){const r=matchRow(s,guard);if(r)r.damageRedirected+=hp;matchAid(s,guard,protectedUnit)}}
function matchShieldQueue(s,v,kind,before){const m=matchBook(s),id=v.key+'|'+kind;let arr=m.shields.get(id)||[];m.shields.set(id,arr);let total=arr.reduce((n,a)=>n+a.amount,0),trim=Math.max(0,total-before);while(trim>1e-9&&arr.length){const n=Math.min(trim,arr[0].amount);arr[0].amount-=n;trim-=n;if(arr[0].amount<1e-9)arr.shift()}if(total<before)arr.push({source:null,amount:before-total});return arr}
function matchShieldGrant(s,source,v,kind,before,after){const q=matchShieldQueue(s,v,kind,Math.max(0,before||0)),added=Math.max(0,(after||0)-(before||0));if(added>0){const a=matchRow(s,source);q.push({source:a?.key||null,amount:added})}}
function matchShieldAbsorb(s,v,kind,before,amount){if(!(amount>0))return;const t=matchRow(s,v);if(!t)return;t.shieldAbsorbed+=amount;const q=matchShieldQueue(s,v,kind,Math.max(0,before||0));let left=amount;while(left>1e-9&&q.length){const n=Math.min(left,q[0].amount),a=matchRow(s,q[0].source);if(a){a.shieldProvidedAbsorbed+=n;matchAid(s,a.key,v)}else t.unattributedShieldAbsorbed+=n;q[0].amount-=n;left-=n;if(q[0].amount<1e-9)q.shift()}if(left>0)t.unattributedShieldAbsorbed+=left}
// Status ownership is an observation window bounded by the actual engine timer.
// Same-source/target concurrent effects union (max duration within each tick),
// distinct targets sum to target-seconds. Team union also removes source overlap.
function matchTimer(s,source,v,kind,duration,replace=false){if(!source||!(duration>0)||!v)return;const a=matchRow(s,source),t=matchRow(s,v);if(!a||!t)return;const m=matchBook(s),id=v.key+'|'+kind;let bucket=m.timers.get(id);if(!bucket||replace){bucket={target:v.key,kind,sources:new Map()};m.timers.set(id,bucket)}bucket.sources.set(a.key,Math.max(bucket.sources.get(a.key)||0,duration))}
function matchTimerValue(v,kind){if(kind==='taunt')return v.taunt?.left||0;if(kind==='slow'||kind==='fieldSlow'||kind==='speed'||kind==='guard')return v.breezeBuff?.[kind]||0;return v[kind]||0}
function matchTimerSource(s,v,kind){const b=matchBook(s).timers.get(v.key+'|'+kind);if(!b||!(matchTimerValue(v,kind)>0))return null;let best=null,remaining=0;for(const [k,r] of b.sources)if(r>remaining){best=k;remaining=r}return best}
function matchTick(s,dt){if(!(dt>0))return;const m=matchBook(s),units=new Map(s.units.map(u=>[u.key,u])),control=new Map(),aid=new Map(),incoming=new Map(),team=new Map();const put=(map,key,d)=>map.set(key,Math.max(map.get(key)||0,d));
 for(const u of s.units)if(alive(u))m.rows.get(u.key).aliveSeconds+=dt;
 for(const [k,b] of m.timers){const v=units.get(b.target),t=m.rows.get(b.target),actual=v&&alive(v)?matchTimerValue(v,b.kind):0;if(!(actual>0)){m.timers.delete(k);continue}
  const helpful=b.kind==='speed'||b.kind==='guard';
  for(const [source,remaining] of b.sources){const a=m.rows.get(source),d=Math.min(dt,actual,remaining);if(a&&t&&d>0&&(b.kind!=='taunt'||v.taunt?.key===source)){const same=a.team===t.team;if(helpful){if(same&&a.key!==t.key){put(aid,source+'|'+t.key,d);matchAid(s,source,t.key)}}else if(!same){put(control,source+'|'+t.key,d);put(incoming,t.key,d);put(team,a.team+'|'+t.key,d)}else if(a.key!==t.key)put(control,'friendly:'+source+'|'+t.key,d)}
   const left=remaining-dt;if(left>1e-9)b.sources.set(source,left);else b.sources.delete(source)
  }if(!b.sources.size)m.timers.delete(k)
 }
 for(const [k,d] of control){const source=k.split('|')[0];if(source.startsWith('friendly:'))m.rows.get(source.slice(9)).friendlyControlSeconds+=d;else m.rows.get(source).controlSeconds+=d}
 for(const [k,d] of incoming)m.rows.get(k).controlReceivedSeconds+=d;
 for(const [k,d] of aid)m.rows.get(k.split('|')[0]).aidUptimeSeconds+=d;
 for(const [k,d] of team){const side=Number(k.split('|')[0]);m.teamControl[side]+=d}
}
function matchStatistics(s,lockedInstances={}){
 const m=matchBook(s),round=x=>Math.round(x*1000)/1000,units=[...m.rows.values()].map(r=>{const u=s.units.find(v=>v.key===r.key),instance=r.team===0?(lockedInstances?.[r.key]??lockedInstances?.[r.id]??null):null,out={key:r.key,id:r.id,speciesId:r.id,team:r.team,enemyOnly:r.enemyOnly,instance,name:u?.name??null,quality:u?.statBlock?.quality??null,level:u?.statBlock?.level??null,form:u?.form??null,alive:!!u&&alive(u),hp:u?.hp??null,maxhp:u?.maxhp??null,aidTargets:r.aid.size,aidTargetKeys:[...r.aid].sort()};for(const k of matchFields)out[k]=round(r[k]);return out});
 const teams=[0,1].map(team=>{const rows=units.filter(r=>r.team===team),out={team,aidTargets:m.teamAid[team].size,aidTargetKeys:[...m.teamAid[team]].sort(),units:rows.length};for(const k of matchFields)out[k]=round(rows.reduce((n,r)=>n+r[k],0));out.controlSeconds=round(m.teamControl[team]);return out});
 return {duration:round(Math.max(0,s.time||0)),winner:s.winner??null,phase:s.phase,units,teams,definitions:{damageDealt:'Effective enemy HP only, excluding overkill and barriers',damageReceived:'Effective HP lost (includes friendly damage); barriers separate',damagePrevented:'Effective HP/barrier capacity protected by observed skill reduction; excludes ordinary defence and barrier absorption',shieldProvidedAbsorbed:'Actual barrier consumption attributed FIFO to real granted capacity',controlSeconds:'Actual active hostile timed control target-seconds, union per source/target; teams union across sources',aidTargets:'Distinct allies with actual effective healing/absorbed shield/reduction/redirect/cleanse or attributable active benefit',aidUptimeSeconds:'Actual attributed speed/guard buff target-seconds, union per source/target',aliveSeconds:'Alive simulation time, not wall-clock'}};
}

function takeDamage(s,v,dmg,type='physical',source=null){
 if(v.statBlock)dmg=Math.max(0,Math.round(dmg*(1-(type==='magic'?v.statBlock.mdr:v.statBlock.pdr))));
 if(v.breezeBuff?.guard>0){const before=dmg;dmg=Math.round(dmg*(1-WIND_SUPPORT_RULES.guardReduction));matchPrevent(s,matchTimerSource(s,v,"guard"),v,before,dmg)}
 if(v.id===28&&dmg>0&&v.leaf?.kind==='guard'&&v.leaf.age>=LEAF_RULES.guardReady&&!v.leafBlocked){v.leafBlocked=true;matchPrevent(s,v,v,dmg,0);teamStats(s,v).leafBlocks++;leafFx(s,'block',v.leaf.x,v.leaf.y);evt(s,{kind:'shield',x:v.x,y:v.y,text:'折叶格挡'});return 0;}

 if(v.id===29&&dmg>0){
  const base=dmg,armor=(v.armorStacks||0)*BARK_RULES.armorPerStack;
  const active=Math.max(v.silkArmor>0?BARK_RULES.silkReduction:0,v.barkGuard>0?BARK_RULES.guardReduction:0);
  dmg=Math.max(1,Math.round(dmg*(1-armor)*(1-active)));matchPrevent(s,v,v,base,dmg);teamStats(s,v).barkMitigated+=Math.max(0,base-dmg);
 }
 const helperAbsorbed=Math.min(v.supportShield||0,dmg);matchShieldAbsorb(s,v,"support",v.supportShield||0,helperAbsorbed);v.supportShield=Math.max(0,(v.supportShield||0)-helperAbsorbed);dmg-=helperAbsorbed;if(v.team===0)teamStats(s,v).supportAbsorbed+=helperAbsorbed;
 const absorbed=Math.min(v.shield,dmg);matchShieldAbsorb(s,v,"plain",v.shield,absorbed);v.shield-=absorbed;
 const actual=Math.min(v.hp,Math.max(0,dmg-absorbed));v.hp-=actual;matchHP(s,source,v,actual,v.hp<=0);if(actual>0&&v.statBlock?.energy==='rage'){const second=Math.floor(s.time);if(v.rageSecond!==second){v.rageSecond=second;v.rageTaken=0}const gain=Math.min(18-(v.rageTaken||0),10,2+18*actual/v.maxhp);if(gain>0){v.rageTaken=(v.rageTaken||0)+gain;addEnergy(v,gain)}}
 if(v.id===29&&actual>0&&v.hp>0){
  v.armorHits=(v.armorHits||0)+1;
  if(v.armorHits>=BARK_RULES.armorHits&&(v.armorStacks||0)<BARK_RULES.maxArmor){
    v.armorHits=0;v.armorStacks=(v.armorStacks||0)+1;v.barkGrow=.60;teamStats(s,v).barkStacks++;
    barkVisual(s,'grow',v,v.armorStacks);log(s,'树皮守护者 · 层层生甲 '+v.armorStacks+'/3');
  }
 }
 v.anim={name:'hit',left:.44,total:.44};
 if(!alive(v)){if(v.id===32&&v.assassinAct)assassinEnd(s,v,'death');if(v.id===28)cancelLeaf(s,v,true);v.hp=0;if(!s.retired.includes(v.key)){s.retired.push(v.key);v.retiredAge=0;}log(s,v.name+'退出本轮战斗');evt(s,{kind:'faint',x:v.x,y:v.y,text:'退场'})}
 return actual;
}
function flowerEffect(s,e){s.flowerEffects||(s.flowerEffects=[]);if(e.kind==='pollen'||e.kind==='shake')s.flowerEffects=s.flowerEffects.filter(f=>f.kind!==e.kind||f.target!==e.target);s.flowerEffects.push({...e,age:0});if(s.flowerEffects.length>32)s.flowerEffects.shift()}
function ageFlowers(s,dt){s.flowerEffects=(s.flowerEffects||[]).filter(e=>(e.age+=dt)<(e.kind==='fruit'?.77:3))}
function flowerFacing(s,u){const fallback=u.team===0?'right':'left';if(s.phase==='deploy')return fallback;const look=u.flowerLook;let target=look&&look.until>s.time?s.units.find(v=>v.key===look.key&&alive(v)&&v!==u):null;if(!target)target=nearest(u,s.units.filter(v=>v.team!==u.team&&alive(v)));if(!target||Math.abs(target.x-u.x)<8)return fallback;return target.x>u.x?'right':'left'}
function damage(s,u,v,amount,skill=false,reach=null){
 if(!alive(v))return false;
 if(u.id===27)u.flowerLook={key:v.key,until:s.time+.65};
 const melee=u.role==='fighter'||u.role==='tank';
 if(melee&&dist(u,v)>(reach??u.range+10)){if(u.team===0)s.stats.meleeMisses++;evt(s,{kind:'miss',x:v.x,y:v.y,text:'扑空'});return false}
 const kind=u.rootAct?.kind||u.barkAct?.kind||u.mageAct?.kind||u.supportAct?.kind||u.leaf?.kind;
 const area=['slam','sweep','roll','tree','burst','palm','ultimate'].includes(kind)||skill;
 if(v.statBlock&&!area&&random(s)<v.statBlock.evade){teamStats(s,v).evades=(teamStats(s,v).evades||0)+1;evt(s,{kind:'miss',x:v.x,y:v.y,text:'闪避'});return false}
 const type=melee?'physical':'magic';
 const a=tribeOf(u.id),b=tribeOf(v.id),counter=[4,2,0,1,3];let affinity=1;
 if(u.statBlock&&u.team!==v.team){if(u.ordinary||v.ordinary)affinity=counter[a]===b?1.12:counter[b]===a?.92:1;else if(a===2&&b===0)affinity=1.12;}
 const rawDamage=amount*affinity*(v.statBlock?1:v.role==='tank'?.86:1),domain=damageDomainMultiplier(u,v),dmg=Math.round(rawDamage*domain);
 // Nearby tank absorbs part of damage instead of letting support units take full hits.
 let guard=null,split=0;
 if(v.role!=='tank')guard=nearest(v,s.units.filter(t=>t.team===v.team&&t.role==='tank'&&t.id!==29&&alive(t)&&dist(t,v)<=210));
 if(guard){split=Math.max(1,Math.round(dmg*(guard.eliteSpecies?.34:guard.ordinary?.30:.38)));const protect=takeDamage(s,guard,domain===1&&damageDomainMultiplier(u,guard)===1?split:Math.round(rawDamage*(guard.eliteSpecies?.34:guard.ordinary?.30:.38)*damageDomainMultiplier(u,guard)),type,u);matchRedirect(s,guard,v,protect);if(guard.team===0)s.stats.guarded+=protect;evt(s,{kind:'shield',x:guard.x,y:guard.y,text:'分担 '+split});}
 const actual=takeDamage(s,v,dmg-split,type,u);
 if(actual>0)basicRecovery(u,skill);
 if(u.id===27&&(!s.preview||!s.previewStarted))flowerEffect(s,{kind:'fruit',source:u.key,target:v.key,x:u.x,y:u.y,tx:v.x,ty:v.y});
 if(alive(v)&&melee&&(v.role==='mage'||v.role==='heal'))v.remoteThreat={key:u.key,left:1.15};
 if(u.taunt?.left>0&&u.taunt.key===v.key)teamStats(s,u).barkTauntHits++;
 u.anim={name:(u.role==='mage'||u.role==='heal')?'cast':'attack',left:.65,total:.65};
 if(u.team===0){s.stats.damage+=actual;if(melee)s.stats.meleeHits++;if(u.role==='heal'){s.stats.healerAttacks++;s.stats.healerDamage+=actual}}else if(u.role==='heal')s.stats.enemyHealerAttacks++;
 evt(s,{kind:u.id===28||u.id===30?'strike':u.role==='mage'?'magic':u.role==='heal'?'supportMagic':'strike',team:u.team,sourceId:u.id,rootKind:u.id===26?u.rootAct?.kind:null,x:u.x,y:u.y,tx:v.x,ty:v.y,text:actual?'-'+actual:'护盾'});
 if(melee&&alive(v)&&!v.root){
  const d=dist(u,v)||1;forceGround(v,v.x+(v.x-u.x)/d*16,v.y+(v.y-u.y)/d*16)
 }
 // Fire-rock mages apply a light recurring scorch; forest healers have restorative affinity.
 if(u.team===1&&u.role==='mage'&&alive(v)&&actual>0){v.burn={ticks:2,timer:1,domain};matchBook(s).burns.set(v.key,u.key);evt(s,{kind:'burn',x:v.x,y:v.y,text:'灼烧'})}
 if(skill&&u.id===25&&u.team===0&&alive(v)&&!u.mageAct){
   v.root=ccDuration(s,v,'root',2.25*(skillModifiers(u.id,u.statBlock).bindControl||1));v.rootTotal=v.root;matchTimer(s,u,v,"root",v.root,true);v.moving=false;s.stats.vineRoots++;evt(s,{kind:'vine',x:u.x,y:u.y,tx:v.x,ty:v.y,text:'藤蔓缠绕'});log(s,'卷叶法师用藤蔓缠住 '+v.name);
 }else if(skill)log(s,u.name+'施展技能！');
 return true;
}
function heal(s,u,v,amt,skill=false){const h=Math.min(v.maxhp-v.hp,Math.round(amt*(u.team===0?1.10:1)));if(h<=0)return false;v.hp+=h;matchHeal(s,u,v,h);v.healGlow=1;if(u.id===27){u.flowerLook={key:v.key,until:s.time+3};const teammates=s.units.filter(w=>w.team===u.team&&alive(w));if(skill){flowerEffect(s,{kind:'shake',target:u.key,x:u.x,y:u.y,lower:true});for(const ally of teammates)flowerEffect(s,{kind:'bloom',target:ally.key,x:ally.x,y:ally.y});}else{flowerEffect(s,{kind:'shake',target:u.key,x:u.x,y:u.y});for(const ally of teammates)flowerEffect(s,{kind:'pollen',target:ally.key,x:ally.x,y:ally.y});}}u.anim={name:'cast',left:.65,total:.65};if(u.team===0){s.stats.healed+=h;if(!u.moving)s.stats.stationaryHeals++}evt(s,{kind:'heal',x:u.x,y:u.y,tx:v.x,ty:v.y,target:v.key,text:'+'+h});if(skill)log(s,u.name+'治疗了 '+v.name);return true}
function deploymentCheck(s,key,pos,team=0){
 if(s.phase!=='deploy')return {ok:false,reason:'布阵已结束'};
 const u=s.units.find(v=>v.key===key&&v.team===team&&alive(v));if(!u)return {ok:false,reason:'只能布置己方成员'};
 if(!pos||!Number.isFinite(pos.x)||!Number.isFinite(pos.y))return {ok:false,reason:'请选择有效位置'};
 const minX=team===0?42:ZONES.enemyStart+DEPLOY_MARGIN;
 const maxX=team===0?ZONES.allyEnd-DEPLOY_MARGIN:W-42;
 if(pos.x<minX||pos.x>maxX||pos.y<BOUND.y0||pos.y>BOUND.y1)return {ok:false,reason:'只能在己方三分之一区域布阵'};
 const nav=navForUnit(u);if(nav&&!nav.walkable(pos))return {ok:false,reason:u._navRegion==='water'?'Deep water / unsafe ground':'Tree root / unsafe ground'};if(s.units.some(v=>v!==u&&v.team===team&&alive(v)&&dist(v,pos)<DEPLOY_GAP))return {ok:false,reason:'与队友太近，请留出空隙'};
 return {ok:true};
}
function deploy(s,key,pos,team=0){
 const result=deploymentCheck(s,key,pos,team);if(!result.ok)return result;
 const u=s.units.find(v=>v.key===key);u.x=pos.x;u.y=pos.y;u.face=team===0?'right':'left';u.moving=false;
 return result;
}
function replaceMember(s,key,id){
 if(s.phase!=='deploy')return {ok:false,reason:'布阵已结束'};
 const i=s.units.findIndex(v=>v.key===key&&v.team===0),d=defs.find(v=>v.id===id&&!v.enemyOnly);
 if(i<0||!d)return {ok:false,reason:'请选择场上成员'};
 if(s.units.some(v=>v.team===0&&v.id===id))return {ok:false,reason:'该成员已上阵'};
 const old=s.units[i],nu=unit(d,0,i,s.profiles?(s.profiles[id]||{quality:0,level:1}):null,s.region);nu.x=old.x;nu.y=old.y;nu.face=old.face;s.units[i]=nu; s.selected=nu.key;
 log(s,nu.name+' · 替换成功');return {ok:true,key:nu.key};
}
function resetFormation(s,team=0){
 if(s.phase!=='deploy')return false;
 const members=s.units.filter(v=>v.team===team);
 members.forEach((u,i)=>{const a=unit((team===0?defs:[...enemies,...defs]).find(d=>d.id===u.id),team,i,null,s.region);u.x=a.x;u.y=a.y;u.face=a.face;u.moving=false;});
 return true;
}
function start(s){
 if(s.phase!=='deploy'||s.units.some(u=>!deploymentCheck(s,u.key,u,u.team).ok))return false;
 matchTelemetry.delete(s);matchBook(s);s.phase='run';s.units.forEach(u=>{if(u.id===47)breezeInit(u);u.cd=0;u.skillReady=0;u.remoteAnchor={x:u.x,y:u.y};u.microNext=.95+(u.id%5)*.14;u.microTarget=null;u.microCount=0;u.retreating=false;u.intercepting=false;u.pendingHit=null;u.safeTarget=null;u.order=null;if(u.id===32)assassinInit(u);if(u.id===28)leafInit(u);if(u.id===30){u.supportAct=null;u.guardReady=0;u.cleanseReady=0;u.flowerReady=0;}if(u.id===29){u.barkAct=null;u.silkCd=0;u.guardCd=0;u.rollCd=0;u.armorStacks=0;u.armorHits=0;u.barkGuard=0;u.silkArmor=0;u.barkGrow=0;}if(u.id===25){u.mageAct=null;u.mageVineCd=0;u.mageBurstCd=2.5;u.mageTreeCd=4.0;u.mageSeedReturn=0;u.mageTreeUsed=false}if(u.id===26){u.rootAct=null;u.chargeCd=0;u.sweepCd=0;u.slamCd=0;u.forestPower=0;u.didSlam=false}});s.log=[];log(s,'自动战斗开始');return true
}
function spendSkill(s,u,target=u){u.skillReady=u.eliteSpecies?eliteCooldown[u.ordinaryKind]:u.ordinary?ordinaryCooldown[u.ordinaryKind]:SKILLS[u.role].cooldown;s.fx.push({role:u.role,team:u.team,id:u.id,name:u.name,source:u.key,target:target.key,x:u.x,y:u.y,tx:target.x,ty:target.y,age:0});if(s.fx.length>10)s.fx.shift();{const stats=teamStats(s,u);stats.autoSkills++;stats.skillsByRole[u.role]++}}
function rootSkillFx(s,u,v,name,fx=true){teamStats(s,u).autoSkills++;teamStats(s,u).skillsByRole.fighter++;if(fx&&v){s.fx.push({role:'fighter',team:u.team,id:u.id,name,source:u.key,target:v.key,x:u.x,y:u.y,tx:v.x,ty:v.y,age:0});if(s.fx.length>10)s.fx.shift()}log(s,u.name+' · '+name)}
function rootHit(s,u,v,amount,reach){
 if(!v||!alive(v)||dist(u,v)>reach){teamStats(s,u).meleeMisses++;return false;}
 let empowered=(u.forestPower||0)>=4;
 if(empowered){amount*=1.25;u.forestPower=0;teamStats(s,u).rootEmpowers++;evt(s,{kind:'move',x:u.x,y:u.y,text:'森林力量'})}
 if(damage(s,u,v,amount,false,reach)){u.forestPower=Math.min(4,(u.forestPower||0)+1);return true}return false;
}
function beginRootAct(s,u,kind,target,total){
 direction(u,target.x,target.y);const facing=target.x>=u.x?'right':'left';
 u.rootAct={kind,age:0,total,target:target.key,face:facing,hit1:false,hit2:false};
 u.moving=false;u.anim=null;
}
function beginSlam(s,u,target){
 if(s.ultimate||!spendResource(u,'slam'))return false;
 beginRootAct(s,u,'slam',target,ROOT_RULES.slamWindup+.42);
 u.didSlam=true;u.slamCd=ROOT_RULES.slamCooldown;u.cd=0;
 s.ultimate={key:u.key,age:0,impact:false,face:u.rootAct.face};s.timeScale=ROOT_RULES.slowScale;
 log(s,'树根战士 · 巨木震地蓄力');return true;
}
function advanceUltimate(s,realDt){
 const z=s.ultimate;if(!z)return;
 const u=s.units.find(v=>v.key===z.key);
 if(!u||!alive(u)){s.ultimate=null;s.timeScale=1;if(u)u.rootAct=null;return}
 z.age+=realDt;
 if(u.rootAct?.kind==='slam')u.rootAct.age=z.age;
 if(!z.impact&&z.age>=ROOT_RULES.slamWindup){
  z.impact=true;s.timeScale=1;
  const side=z.face==='right'?1:-1;
  const center={x:clamp(u.x+side*67,BOUND.x0,BOUND.x1),y:clamp(u.y+5,BOUND.y0,BOUND.y1)};
  s.cracks.push({...center,age:0,seed:Math.floor(s.realTime*1000)+26});teamStats(s,u).rootSlams++;rootSkillFx(s,u,null,'巨木震地',false);
  const victims=s.units.filter(v=>v.team!==u.team&&alive(v)&&dist(center,v)<=ROOT_RULES.slamRadius);
  for(const v of victims){rootHit(s,u,v,u.atk*1.85,ROOT_RULES.slamRadius+85);if(alive(v)){const stun=ccDuration(s,v,'stun',.7*(skillModifiers(u.id,u.statBlock).stunControl||1));v.stun=Math.max(v.stun||0,stun);matchTimer(s,u,v,'stun',stun);evt(s,{kind:'move',x:v.x,y:v.y,text:'眩晕'})}}
 }
 if(z.age>=ROOT_RULES.slamWindup+.42){s.ultimate=null;u.rootAct=null;u.cd=.5;s.timeScale=1}
}
function resolveRoot(s,u,dt,near,enemies){
 u.chargeCd=Math.max(0,(u.chargeCd||0)-dt);u.sweepCd=Math.max(0,(u.sweepCd||0)-dt);u.slamCd=Math.max(0,(u.slamCd||0)-dt);
 if(u.rootAct?.kind==='slam'){u.moving=false;return;}
 if(u.rootAct){
  const a=u.rootAct;a.age+=dt;const v=s.units.find(x=>x.key===a.target);
  if(a.kind==='charge'){
   if(a.age<.37&&v&&alive(v)){const d=dist(u,v);if(d>66)move(u,v.x+(u.x-v.x)/(d||1)*54,v.y+(u.y-v.y)/(d||1)*54,dt,2.25)}
   else u.moving=false;
   if(a.age>=.43&&!a.hit1){a.hit1=true;if(rootHit(s,u,v,u.atk*1.22,102)){teamStats(s,u).rootCharges++;rootSkillFx(s,u,v,'树根突进');if(alive(v)){const stun=ccDuration(s,v,'stun',.38*(skillModifiers(u.id,u.statBlock).stunControl||1));v.stun=Math.max(v.stun||0,stun);matchTimer(s,u,v,'stun',stun);v.air=.35;}}}
  }else if(a.kind==='sweep'){
   if(a.age>=.30&&!a.hit1){a.hit1=true;teamStats(s,u).rootSweeps++;rootSkillFx(s,u,v||u,'横扫落叶');for(const w of enemies.filter(w=>dist(u,w)<=132))rootHit(s,u,w,u.atk*1.1,132);}
  }else if(a.kind==='double'){
   if(a.age>=.22&&!a.hit1){a.hit1=true;if(rootHit(s,u,v,u.atk*.63,u.range+12))teamStats(s,u).rootDoubleHits++}
   if(a.age>=.57&&!a.hit2){a.hit2=true;if(rootHit(s,u,v,u.atk*.78,u.range+22))teamStats(s,u).rootDoubleHits++}
  }
  if(a.age>=a.total){u.rootAct=null;u.cd=a.kind==='double'?.26/basicAttackSpeed(u):.26;u.anim=null}
  return;
 }
 if(u.stun>0)return;
 const d=dist(u,near),nearby=enemies.filter(v=>dist(u,v)<=142).length;
 if(u.cd===0&&u.slamCd<=0&&d<=116&&(!u.didSlam||nearby>=2||(u.forestPower||0)>=3)&&beginSlam(s,u,near))return;
 if(u.cd===0&&u.chargeCd<=0&&d>112&&d<=220&&!u.root&&spendResource(u,'charge')){u.chargeCd=ROOT_RULES.chargeCooldown;beginRootAct(s,u,'charge',near,.78);return}
 if(d>u.range-6){const stop=68;move(u,near.x+(u.x-near.x)/(d||1)*stop,near.y+(u.y-near.y)/(d||1)*stop,dt,1.03);return}
 if(u.cd===0){if(u.sweepCd<=0&&nearby>=2&&spendResource(u,'sweep')){u.sweepCd=ROOT_RULES.sweepCooldown;beginRootAct(s,u,'sweep',near,.84)}
 else beginRootAct(s,u,'double',near,.87);}
}
// 29 · bark-armored caterpillar. Pull is displacement only, never root/stun.
function random(s){let x=s.rng|0;x^=x<<13;x^=x>>>17;x^=x<<5;s.rng=x>>>0;return s.rng/4294967296}
function barkVisual(s,kind,u,level=0){s.barkEffects.push({kind,source:u.key,x:u.x,y:u.y,level,age:0});if(s.barkEffects.length>16)s.barkEffects.shift()}
function barkCount(s,u,name){teamStats(s,u).autoSkills++;teamStats(s,u).skillsByRole.tank++;log(s,'树皮守护者 · '+name)}
function barkPose(u,kind,to,total){
 direction(u,to.x,to.y);
 const face=to.x>=u.x?'right':'left';
 u.barkAct={kind,age:0,total,face,target:to.key||null,startX:u.x,startY:u.y,hit:false};
 u.moving=false;u.anim=null;
}
function landingSlots(u,targets){
 const used=[];return targets.map(v=>{
  const angle=Math.atan2(v.y-u.y,v.x-u.x);let best=null,bestScore=-Infinity;
  for(const radius of [100,132,162]){
   for(let i=0;i<16;i++){const a=angle+(i%2?1:-1)*Math.ceil(i/2)*Math.PI/8;
    const p={x:clamp(u.x+Math.cos(a)*radius,BOUND.x0+3,BOUND.x1-3),y:clamp(u.y+Math.sin(a)*radius,BOUND.y0+3,BOUND.y1-3)};
    const d=dist(u,p),sep=used.length?Math.min(...used.map(w=>dist(p,w))):999;
    if(d<77||sep<65||(navForUnit(v)&&!navForUnit(v).walkable(p)))continue;
    const score=-dist(v,p)*.015-Math.abs(d-100)*.08-Math.abs(i)*.6;
    if(score>bestScore){bestScore=score;best=p}
   }
  }
  if(!best){let a=used.length*2*Math.PI/3;best={x:clamp(u.x+Math.cos(a)*145,BOUND.x0,BOUND.x1),y:clamp(u.y+Math.sin(a)*145,BOUND.y0,BOUND.y1)}}
  const nav=navForUnit(v);if(nav&&!nav.walkable(best))best=nav.closest(best)||{x:v.x,y:v.y};used.push(best);return best
 })
}
function castSilk(s,u,enemies){
 const pool=enemies.filter(alive).slice(),targets=[];
 while(pool.length&&targets.length<3)targets.push(pool.splice(Math.floor(random(s)*pool.length),1)[0]);
 if(!targets.length)return;
 const lands=landingSlots(u,targets);
 for(let i=0;i<targets.length;i++){
  const v=targets[i],p=lands[i];
  s.silkLinks.push({source:u.key,target:v.key,x0:v.x,y0:v.y,x1:p.x,y1:p.y,age:0,duration:BARK_RULES.pullDuration});
 }
 teamStats(s,u).barkPulls++;teamStats(s,u).barkPulled+=targets.length;barkCount(s,u,'护林之丝 · 拉近'+targets.length+'敌');
 u.silkArmor=BARK_RULES.pullDuration+BARK_RULES.tauntDuration;
}
function advanceSilk(s,dt){
 s.silkLinks=s.silkLinks.filter(link=>{
  const u=s.units.find(v=>v.key===link.source),v=s.units.find(w=>w.key===link.target);
  if(!u||!v||!alive(u)||!alive(v))return false;
  link.age+=dt;
  const p=clamp(link.age/link.duration,0,1),q=p*p*(3-2*p);
  forceGround(v,link.x0+(link.x1-link.x0)*q,link.y0+(link.y1-link.y0)*q);
  // End of silk: only targeting preference remains, no movement debuff.
  if(p>=1){
   v.taunt={key:u.key,left:ccDuration(s,v,'taunt',BARK_RULES.tauntDuration)};matchTimer(s,u,v,'taunt',v.taunt.left,true);
   if(v.pendingHit&&v.pendingHit.target!==u.key){v.pendingHit=null;v.cd=Math.min(.20,v.cd||0)}
   v.safeTarget=null;return false
  }
  return true
 })
}
function resolveBark(s,u,dt,near,enemies,allies){
 u.silkCd=Math.max(0,(u.silkCd||0)-dt);u.guardCd=Math.max(0,(u.guardCd||0)-dt);u.rollCd=Math.max(0,(u.rollCd||0)-dt);
 if(u.barkAct){
  const a=u.barkAct;a.age+=dt;const v=s.units.find(v=>v.key===a.target);
  if(a.kind==='silk'&&a.age>=BARK_RULES.silkWindup&&!a.hit){a.hit=true;castSilk(s,u,enemies)}
  if(a.kind==='bash'&&a.age>=.30&&!a.hit){a.hit=true;if(v&&alive(v)&&damage(s,u,v,u.atk,false,u.range+13))teamStats(s,u).barkBashes++}
  if(a.kind==='roll'){
   if(a.age>.17&&a.age<.59){const p=clamp((a.age-.17)/.42,0,1),q=p*p*(3-2*p);const nx=a.startX+(a.destX-a.startX)*q,ny=a.startY+(a.destY-a.startY)*q;
    u.walkDistance=(u.walkDistance||0)+forceGround(u,nx,ny);}
   if(a.age>=.59&&!a.hit){a.hit=true;barkVisual(s,'roll',u);for(const w of enemies.filter(w=>dist(u,w)<=BARK_RULES.rollHitRadius)){
     if(damage(s,u,w,u.atk*.75,false,BARK_RULES.rollHitRadius)){teamStats(s,u).barkRollHits++;
      const d=dist(u,w)||1;forceGround(w,w.x+(w.x-u.x)/d*58,w.y+(w.y-u.y)/d*58);}
    }}
  }
  if(a.age>=a.total){u.barkAct=null;u.anim=null;u.cd=a.kind==='bash'?.24/basicAttackSpeed(u):.24}
  return
 }
 if(u.stun>0)return;
 const d=dist(u,near),nearby=enemies.filter(v=>dist(u,v)<142).length;
 // Ready opening pull in real combat range, not from behind the player's spawn.
 if(u.cd===0&&u.silkCd<=0&&d<=265&&spendResource(u,'silk')){u.silkCd=BARK_RULES.silkCooldown;barkPose(u,'silk',near,1.02);return}
 if(u.cd===0&&u.guardCd<=0&&(nearby>=2||u.hp/u.maxhp<.52)&&d<150&&spendResource(u,'guard')){u.guardCd=BARK_RULES.guardCooldown;u.barkGuard=BARK_RULES.guardDuration*(skillModifiers(u.id,u.statBlock).guardDuration||1);barkPose(u,'guard',near,1.10);barkVisual(s,'guard',u);teamStats(s,u).barkBlocks++;barkCount(s,u,'缩身成盾');return}
 // Roll toward an actual approaching foe or a threatened ally; remains contact-based.
 const support=allies.filter(v=>v.role==='mage'||v.role==='heal').map(v=>({v,e:nearest(v,enemies)})).filter(o=>o.e&&dist(o.v,o.e)<180&&dist(u,o.e)>105&&dist(u,o.e)<BARK_RULES.rollRange).sort((a,b)=>dist(a.v,a.e)-dist(b.v,b.e))[0];
 const rollTarget=support?.e||near,rd=dist(u,rollTarget);
 if(u.cd===0&&u.rollCd<=0&&!u.root&&rd>115&&rd<=BARK_RULES.rollRange&&spendResource(u,'roll')){
  u.rollCd=BARK_RULES.rollCooldown;barkPose(u,'roll',rollTarget,.90);
  const q=dist(u,rollTarget)||1;
  u.barkAct.destX=clamp(rollTarget.x+(u.x-rollTarget.x)/q*65,BOUND.x0,BOUND.x1);
  u.barkAct.destY=clamp(rollTarget.y+(u.y-rollTarget.y)/q*65,BOUND.y0,BOUND.y1);
  teamStats(s,u).barkRolls++;barkCount(s,u,'滚木冲锋');return
 }
 // Passive has a short visible growth posture when already braced; never blocks movement.
 if(d>u.range-7){const stop=70;move(u,near.x+(u.x-near.x)/(d||1)*stop,near.y+(u.y-near.y)/(d||1)*stop,dt,1.03);return}
 if(u.cd===0)barkPose(u,'bash',near,.76)
}
// Remote classes hold their deployment position while they have an in-range target.
function remoteDodge(s,u,dt){
 u.remoteDodgeCd=Math.max(0,(u.remoteDodgeCd||0)-dt);
 if(u.remoteThreat){u.remoteThreat.left-=dt;if(u.remoteThreat.left<=0)u.remoteThreat=null}
 if(u.stun>0||u.root>0||u.palmPress>0){u.remoteSafe=null;return false}
 if(u.remoteSafe){
  if(dist(u,u.remoteSafe)>9&&u.remoteSafe.left>0){u.remoteSafe.left-=dt;move(u,u.remoteSafe.x,u.remoteSafe.y,dt,.96);u.remoteAnchor={x:u.x,y:u.y};return true}
  u.remoteSafe=null;
 }
 if(!u.remoteThreat||u.remoteDodgeCd>0)return false;
 const e=s.units.find(v=>v.key===u.remoteThreat.key&&alive(v));
 if(!e||dist(u,e)>155){u.remoteThreat=null;return false}
 const d=dist(u,e)||1,dx=(u.x-e.x)/d,dy=(u.y-e.y)/d;
 let x=clamp(u.x+dx*91,BOUND.x0,BOUND.x1),y=clamp(u.y+dy*91,BOUND.y0,BOUND.y1);
 // Near a boundary, a sidestep is better than repeatedly attempting to run off it.
 if(Math.hypot(x-u.x,y-u.y)<42){
  const choices=[{x:clamp(u.x-dy*86,BOUND.x0,BOUND.x1),y:clamp(u.y+dx*86,BOUND.y0,BOUND.y1)},{x:clamp(u.x+dy*86,BOUND.x0,BOUND.x1),y:clamp(u.y-dx*86,BOUND.y0,BOUND.y1)}];
  const best=choices.sort((a,b)=>dist(b,e)-dist(a,e))[0];x=best.x;y=best.y;
 }
 u.remoteThreat=null;u.remoteDodgeCd=2.8;u.microTarget=null;u.microNext=s.time+1.2;
 if(Math.hypot(x-u.x,y-u.y)<12)return false;
 u.remoteSafe={x,y,left:.70};if(u.team===0){s.stats.retreats++;log(s,u.name+' 短距躲避，保持随队');}evt(s,{kind:'move',x:u.x,y:u.y,text:'躲避'});
 move(u,x,y,dt,.96);u.remoteAnchor={x:u.x,y:u.y};return true;
}
function approachRemote(u,v,dt){
 const d=dist(u,v);if(d<=u.range)return false;
 const stop=u.range-26,ok=move(u,v.x+(u.x-v.x)/(d||1)*stop,v.y+(u.y-v.y)/(d||1)*stop,dt,.7);u.microTarget=null;u.remoteAnchor={x:u.x,y:u.y};return ok;
}
// Small deliberate footwork between actions, never a full-field patrol.
// The focus can be a teammate or an enemy; all candidate positions remain in range.
function remoteMicroStep(s,u,dt,focus){
 if(!focus||!alive(focus)||u.cd<.14||u.anim||u.stun>0||u.root>0||u.palmPress>0||u.remoteSafe)return false;
 if(dist(u,focus)>u.range)return false;
 let anchor=u.remoteAnchor;
 if(!anchor||dist(u,anchor)>77){anchor=u.remoteAnchor={x:u.x,y:u.y};u.microTarget=null}
 const crowd=p=>s.units.some(v=>v!==u&&alive(v)&&dist(v,p)<60);
 if(u.microTarget){
  const p=u.microTarget;
  if(dist(p,focus)>u.range||crowd(p)||dist(u,p)<8){u.microTarget=null;u.microNext=s.time+1.2+(u.id%4)*.22;return false;}
  const x=u.x,y=u.y,ok=move(u,p.x,p.y,dt,.42);if(ok&&u.team===0)s.stats.remoteMicroDistance+=Math.hypot(u.x-x,u.y-y);return ok;
 }
 if(s.time<(u.microNext||.9))return false;
 u.microNext=s.time+1.25+(u.id%4)*.21;u.microCount=(u.microCount||0)+1;
 const phase=u.id*1.723+u.microCount*2.39996;
 for(let i=0;i<6;i++){
  const a=phase+i*Math.PI/3,r=26+(u.id+u.microCount)%3*7;
  const p={x:clamp(anchor.x+Math.cos(a)*r,BOUND.x0,BOUND.x1),y:clamp(anchor.y+Math.sin(a)*r,BOUND.y0,BOUND.y1)};
  if(dist(u,p)<14||dist(p,focus)>u.range||crowd(p))continue;
  u.microTarget=p;if(u.team===0)s.stats.remoteMicroSteps++;const x=u.x,y=u.y,ok=move(u,p.x,p.y,dt,.42);if(ok&&u.team===0)s.stats.remoteMicroDistance+=Math.hypot(u.x-x,u.y-y);return ok;
 }
 return false;
}
function resolveTaunt(s,u,t,dt,enemies){
 const d=dist(u,t),melee=u.role==='fighter'||u.role==='tank',skill=u.skillReady<=0&&u.role!=='heal'&&u.role!=='tank'&&canSpend(u,'generic');
 const reach=u.range;
 // Existing independent immobilization still applies; taunt itself never roots or stuns.
 if(!melee&&d>reach){approachRemote(u,t,dt);return;}
 if(melee&&d>reach-8){
  const stop=Math.max(49,reach*.83),dd=d||1;
  move(u,t.x+(u.x-t.x)/dd*stop,t.y+(u.y-t.y)/dd*stop,dt,1.02);return
 }
 if(u.cd!==0){if(!melee)remoteMicroStep(s,u,dt,t);return;}
 direction(u,t.x,t.y);if(skill)spendResource(u,'generic');
 if(melee){u.pendingHit={time:.15,target:t.key,skill};u.anim={name:'attack',left:.5,total:.5};u.cd=skill?1.75:1.05/basicAttackSpeed(u);return}
 const amount=u.atk*(u.role==='heal'?SKILLS.heal.basicDamageScale:skill?skillScale(u):1);
 damage(s,u,t,amount,skill);
 if(skill)spendSkill(s,u,t);
 if(skill&&u.role==='mage')for(const v of enemies.filter(v=>v!==t&&dist(v,t)<splashRadius(u)))damage(s,u,v,Math.round(u.atk*splashScale(u)),false);
 u.cd=u.role==='heal'?SKILLS.heal.basicCooldown/basicAttackSpeed(u):skill?1.9:1.45/basicAttackSpeed(u)
}
// 28 · telekinetic leaf. The only flight is the independent leaf object.
const LEAF_RULES={palmTime:3.16,palmLock:1.12,palmDrop:1.44,palmImpact:1.66,palmHold:2.34,palmRecover:2.52,palmCd:.55,palmCooldown:11.2,palmRadiusX:137,palmRadiusY:84,palmPress:.84,palmDamage:1.65,basicTime:1.12,basicImpact:.58,basicCd:.55,diveTime:1.95,diveImpact:1.18,diveCd:5.6,guardTime:1.45,guardCd:8.0,guardReady:.28,range:RANGED_RANGES.telekinetic,softRange:RANGED_RANGES.telekinetic};
const smoothLeaf=p=>{p=clamp(p,0,1);return p*p*(3-2*p)};
function leafHome(u){return {x:u.x+(u.face==='left'?-30:30),y:u.y,z:145}}
function leafInit(u){u.leaf={kind:'hover',age:0,x:u.x,y:u.y,z:115,shape:'flight-1',width:100,angle:0,tilt:1,trace:[]};u.leafDiveCd=0;u.leafPalmCd=3.3;u.leafGuardCd=0;u.leafBlocked=false;}
function leafFx(s,kind,x,y){s.leafEffects.push({kind,x,y,age:0});if(s.leafEffects.length>12)s.leafEffects.shift()}
function beginLeaf(s,u,kind,v){
 u.microTarget=null;
 const l=u.leaf;if(!l||l.kind!=='hover')return;
 direction(u,v.x,v.y);l.kind=kind;l.age=0;l.hit=false;u.lastBasicGain=null;l.target=v.key;l.from={x:l.x,y:l.y,z:l.z};l.trace=[];l.returnFrom=null;l.guardReturnAt=null;l.sign=v.x>=u.x?1:-1;l.lastTarget={x:v.x,y:v.y};
 u.leafBlocked=false;u.moving=false;
 if(kind==='palm'){l.total=LEAF_RULES.palmTime;l.palmProgress=0;l.palmCenter=null;l.width=112;l.shape='palm';u.leafPalmCd=LEAF_RULES.palmCooldown;teamStats(s,u).palmCasts++;teamStats(s,u).leafUltimates++;evt(s,{kind:'move',x:u.x,y:u.y,text:'叶手压顶'});}
 if(kind==='dive'){l.total=LEAF_RULES.diveTime;u.leafDiveCd=LEAF_RULES.diveCd}
 if(kind==='basic'){l.total=LEAF_RULES.basicTime;}
 if(kind==='guard'){l.total=LEAF_RULES.guardTime;u.leafGuardCd=LEAF_RULES.guardCd}
 if(kind!=='basic'){teamStats(s,u).autoSkills++;teamStats(s,u).skillsByRole.mage++;log(s,u.name+' · '+({palm:'叶手压顶',dive:'乘风 · 落叶突袭',guard:'折叶护身'})[kind]);}
}
function leafSample(l,a,b,p){p=smoothLeaf(p);l.x=a.x+(b.x-a.x)*p;l.y=a.y+(b.y-a.y)*p;l.z=a.z+(b.z-a.z)*p}
function leafReturn(u,l,p){if(!l.returnFrom)l.returnFrom={x:l.x,y:l.y,z:l.z};leafSample(l,l.returnFrom,leafHome(u),p)}
function finishLeaf(u,l){l.kind='hover';l.age=0;l.hit=false;l.shape='flight-1';l.width=100;l.angle=0;l.tilt=1;l.returnFrom=null;l.trace=[];l.palmProgress=0;l.palmCenter=null;u.leafBlocked=false;}
function cancelLeaf(s,u,dead=false){
 const l=u.leaf;if(!l)return;
 if(dead){s.leafDrops.push({x:l.x,y:l.y,z:l.z,angle:l.angle,shape:l.shape,width:l.width,age:0});teamStats(s,u).leafDrops++;u.leaf=null;return;}
 if(l.kind!=='drop'){l.kind='drop';l.age=0;l.total=.72;l.from={x:l.x,y:l.y,z:l.z};l.returnFrom=null;l.trace=[];u.leafBlocked=false;teamStats(s,u).leafInterrupted++;log(s,u.name+' · 念力中断');}
}
function leafStrike(s,u,v,l,amount,kind){
 if(!v||!alive(v)||dist({x:l.x,y:l.y},v)>100){teamStats(s,u).leafMisses++;return false;}
 const ok=damage(s,u,v,amount,false);if(ok){teamStats(s,u).leafHits++;teamStats(s,u)[kind==='dive'?'leafDivesHit':'leafBladesHit']++;leafFx(s,'impact',v.x,v.y);}
 return ok;
}
function palmDamage(s,u,l,p){
 const R=LEAF_RULES,amount=Math.round(u.atk*R.palmDamage),victims=s.units.filter(v=>alive(v)&&((v.x-p.x)/R.palmRadiusX)**2+((v.y-p.y)/R.palmRadiusY)**2<=1);
 leafFx(s,'palm',p.x,p.y);if(!victims.length)teamStats(s,u).palmMisses++;
 for(const v of victims){
  const isFriend=v.team===u.team;
  // One damage event at actual contact; pressing holds bodies on the ground.
  // Existing shields/armor reduce damage normally, but no friendly immunity.
  const actual=takeDamage(s,v,Math.round(amount*(v.statBlock?1:v.role==='tank'?.86:1)*damageDomainMultiplier(u,v)),'magic',u);
  if(isFriend){teamStats(s,u).palmFriendlyHits++;teamStats(s,u).palmFriendlyDamage+=actual;}
  else{teamStats(s,u).palmEnemyHits++;teamStats(s,u).palmEnemyDamage+=actual;teamStats(s,u).damage+=actual;}
  teamStats(s,u).leafHits++;
  evt(s,{kind:'palmHit',team:v.team,x:v.x,y:v.y,text:actual?'-'+actual:'护盾'});
  if(alive(v)){v.palmPress=ccDuration(s,v,'press',R.palmPress*(skillModifiers(u.id,u.statBlock).palmControl||1));v.palmPressTotal=v.palmPress;matchTimer(s,u,v,"palmPress",v.palmPress,true);v.air=0;v.moving=false;}
 }
}
function resolveLeaf(s,u,dt,near,enemies,allies,dodging=false){
 const R=LEAF_RULES;if(!u.leaf)leafInit(u);
 const l=u.leaf;u.leafDiveCd=Math.max(0,(u.leafDiveCd||0)-dt);u.leafPalmCd=Math.max(0,(u.leafPalmCd||0)-dt);u.leafGuardCd=Math.max(0,(u.leafGuardCd||0)-dt);
 if(u.stun>0&&l.kind!=='drop')cancelLeaf(s,u);
 if(l.kind==='drop'){
  l.age+=dt;leafSample(l,l.from,{x:l.from.x,y:l.from.y,z:12},l.age/.42);l.shape='flight-1';l.angle=l.age*2.5;l.width=95;l.tilt=.75;
  if(l.age>=.72&&u.stun<=0){l.kind='recover';l.age=0;l.from={x:l.x,y:l.y,z:l.z};l.total=.52;}return;
 }
 if(l.kind==='recover'){l.age+=dt;leafSample(l,l.from,leafHome(u),l.age/l.total);l.angle=0;l.tilt=1;if(l.age>=l.total)finishLeaf(u,l);return;}
 if(l.kind!=='hover'){
  l.age+=dt;const t=l.age,kind=l.kind;
  const v=s.units.find(x=>x.key===l.target&&alive(x));
  if(v)l.lastTarget={x:v.x,y:v.y};
  const q=l.lastTarget||{x:near.x,y:near.y},target={x:q.x,y:q.y,z:40},high={x:clamp(q.x-54*l.sign,60,W-60),y:q.y,z:Math.min(430,q.y-235)},side={x:clamp(q.x+52*l.sign,60,W-60),y:q.y,z:162};
  if(!dodging)u.moving=false;
  if(v&&!dodging)direction(u,v.x,v.y);
  if(kind==='guard'){
   const face=l.sign;
   leafSample(l,l.from,{x:clamp(u.x+face*79,45,W-45),y:u.y,z:64},t/.32);
   l.shape=t<.12?'guard-1':t<.26?'guard-3':'guard-4';l.width=118;l.angle=face*.1;l.tilt=1;
   if(t>1.0||u.leafBlocked){if(!l.guardReturnAt){l.guardReturnAt=t;l.returnFrom={x:l.x,y:l.y,z:l.z};}
    leafReturn(u,l,(t-l.guardReturnAt)/.38);l.shape='flight-1';l.width=100;if(t-l.guardReturnAt>.38){finishLeaf(u,l);u.cd=.25;return;}}
  }else if(kind==='palm'){
   // Original fold expands continuously, turns horizontal, accelerates and holds.
   // After wind-up the center is locked; everyone inside this footprint is hit,
   // regardless of allegiance. Moving out during the wind-up avoids it.
   if(!l.palmCenter&&t>=R.palmLock)l.palmCenter={x:q.x,y:q.y};
   const p=l.palmCenter||{x:q.x,y:q.y},top={x:p.x,y:p.y,z:Math.min(395,p.y-218)},ct={x:p.x,y:p.y,z:139},pressed={x:p.x,y:p.y,z:104};
   l.shape='palm';l.angle=0;l.tilt=1;l.trace=[];
   if(t<R.palmDrop){
    leafSample(l,l.from,top,t/R.palmLock);
    l.palmProgress=t<R.palmLock?.636*smoothLeaf(t/R.palmLock):.636+.364*smoothLeaf((t-R.palmLock)/(R.palmDrop-R.palmLock));
    l.width=112+(337-112)*smoothLeaf(t/R.palmLock);
   }else if(t<R.palmImpact){
    const a=clamp((t-R.palmDrop)/(R.palmImpact-R.palmDrop),0,1);
    l.x=p.x;l.y=p.y;l.z=top.z+(ct.z-top.z)*a*a*a;l.width=337;l.palmProgress=1;
   }else if(t<R.palmHold){
    l.x=p.x;l.y=p.y;l.z=ct.z+(pressed.z-ct.z)*smoothLeaf((t-R.palmImpact)/.18);l.width=337;l.palmProgress=1;
    if(!l.hit){l.hit=true;palmDamage(s,u,l,p);if(!alive(u))return;}
   }else if(t<R.palmRecover){
    leafSample(l,pressed,{x:p.x,y:p.y,z:180},(t-R.palmHold)/(R.palmRecover-R.palmHold));l.width=337;l.palmProgress=1;
   }else{
    const a=clamp((t-R.palmRecover)/(R.palmTime-R.palmRecover),0,1);
    leafReturn(u,l,a);l.palmProgress=1-smoothLeaf(a);l.width=337+(112-337)*smoothLeaf(a);
   }
  }else if(kind==='dive'){
   if(t<.62){leafSample(l,l.from,high,t/.62);l.shape=t<.16?'flight-2':t<.32?'flight-4':'flight-5';l.width=155;l.angle=l.sign*.15*Math.sin(t*7)}
   else if(t<R.diveImpact){leafSample(l,high,target,(t-.62)/(R.diveImpact-.62));l.shape=t<.79?'flight-6':t<.94?'flight-7':'flight-8';l.width=t<.94?115:108;l.angle=0;l.tilt=1}
   else if(!l.hit){l.hit=true;l.x=target.x;l.y=target.y;l.z=target.z;l.returnFrom={x:l.x,y:l.y,z:l.z};leafStrike(s,u,v,l,u.atk*1.65,'dive');teamStats(s,u).leafDives++;if(v&&alive(v))leafFx(s,'wave',v.x,v.y);}
   else{leafReturn(u,l,(t-R.diveImpact)/(R.diveTime-R.diveImpact));l.shape=t<1.5?'flight-6':t<1.71?'flight-4':'flight-1';l.width=140;l.angle=l.sign*-.25}
  }else if(kind==='basic'){
   // Ordinary flying-leaf tap: the original folded leaf, not a named special
   // ability and never the discarded blade/giant wing ultimate.
   if(t<R.basicImpact){leafSample(l,l.from,target,t/R.basicImpact);l.z+=28*Math.sin(Math.PI*clamp(t/R.basicImpact,0,1));l.shape='flight-1';l.width=100;l.angle=l.sign*.15*Math.sin(t*9);}
   else if(!l.hit){l.hit=true;l.x=target.x;l.y=target.y;l.z=target.z;l.returnFrom={x:l.x,y:l.y,z:l.z};if(v&&alive(v)&&dist(l,v)<=100){damage(s,u,v,u.atk*.72,false);teamStats(s,u).leafHits++;leafFx(s,'impact',v.x,v.y);}else teamStats(s,u).leafMisses++;}
   else{leafReturn(u,l,(t-R.basicImpact)/(R.basicTime-R.basicImpact));l.shape='flight-1';l.width=100;l.angle=0;}

  }
  if(kind!=='guard'&&kind!=='palm'&&s.frame%3===0){l.trace.push({x:l.x,y:l.y-l.z});if(l.trace.length>8)l.trace.shift()}
  if(t>=l.total){finishLeaf(u,l);u.cd=kind==='palm'?R.palmCd:kind==='basic'?R.basicCd/basicAttackSpeed(u):.25;}
  return;
 }
 // Hover by the grounded caster, reposition naturally, never use the leaf as transport.
 const home=leafHome(u),q=Math.min(1,dt*8);
 l.x+=(home.x-l.x)*q;l.y+=(home.y-l.y)*q;l.z+=(home.z+Math.sin(s.time*4)*6-l.z)*q;l.shape='flight-1';l.width=96;l.angle=.06*Math.sin(s.time*3);l.tilt=1;
 const threat=nearest(u,enemies.filter(v=>v.role==='tank'||v.role==='fighter'));
 const td=threat?dist(u,threat):999;
 if(dodging)return;
 if(u.cd===0&&u.leafGuardCd<=0&&(td<120||u.hp/u.maxhp<.48)&&dist(u,near)<=u.range&&spendResource(u,'guard')){beginLeaf(s,u,'guard',threat||near);teamStats(s,u).leafGuards++;return;}
 const forced=u.taunt?.left>0?enemies.find(v=>v.key===u.taunt.key):null;
 const soft=forced||nearest(u,enemies.filter(v=>(v.role==='mage'||v.role==='heal')&&dist(u,v)<=R.softRange))||near;
 if(u.cd===0&&u.leafPalmCd<=0&&dist(u,near)<=R.range&&spendResource(u,'palm')){beginLeaf(s,u,'palm',near);return;}
 if(u.cd===0&&u.leafDiveCd<=0&&dist(u,soft)<=R.softRange&&spendResource(u,'dive')){beginLeaf(s,u,'dive',soft);return;}
 const target=forced||near,d=dist(u,target);
 if(d>R.range){approachRemote(u,target,dt);return;}
 if(u.cd===0)beginLeaf(s,u,'basic',target);else remoteMicroStep(s,u,dt,target);
}

// 30 · Flowerleaf guardian. Support effects have their own simulation-time clocks.
const SUPPORT_RULES={guardCd:8,cleanseCd:10,ultimateCd:18,castTime:.95,impact:.72,guardDuration:2.5,glowDuration:1,petalLifetime:1.9};
function supportShield(v,ratio,s,source){const before=v.supportShield||0;v.supportShield=Math.max(v.supportShield||0,Math.round(v.maxhp*ratio));matchShieldGrant(s,source,v,"support",before,v.supportShield);v.supportShieldTime=SUPPORT_RULES.guardDuration;v.supportGlow=1}
function supportHeal(s,v,ratio,glow=true,source=null){
 const h=Math.min(v.maxhp-v.hp,Math.max(1,Math.round(v.maxhp*ratio)));
 if(h<=0)return;v.hp+=h;matchHeal(s,source,v,h);teamStats(s,v).healed+=h;if(glow)v.healGlow=1;
 evt(s,{kind:'heal',x:v.x,y:v.y,tx:v.x,ty:v.y,target:v.key,text:'+'+h});
}
function supportFx(s,kind,u,v){
 s.supportEffects.push({kind,source:u.key,target:v?.key||null,x:u.x,y:u.y,tx:v?.x??u.x,ty:v?.y??u.y,age:0,seed:(s.time*10000|0)+u.id});if(s.supportEffects.length>24)s.supportEffects.shift();
}
function supportCast(s,u,kind,targets){
 u.microTarget=null;
 const v=targets[0]||u;direction(u,v.x,v.y);u.supportAct={kind,age:0,total:SUPPORT_RULES.castTime,targets:targets.map(v=>v.key),face:v.x>=u.x?'right':'left',launched:false,hit:false};u.moving=false;
 if(kind!=='pollen'){teamStats(s,u).autoSkills++;teamStats(s,u).skillsByRole.heal++;const name=kind==='guard'?'金叶庇护':kind==='cleanse'?'净露花粉':'花叶同心';log(s,u.name+' · '+name)}
}
function resolveSupport(s,u,dt,near,enemies,allies,dodging=false){
 const R=SUPPORT_RULES;for(const k of ['guardReady','cleanseReady','flowerReady'])u[k]=Math.max(0,(u[k]||0)-dt);
 if(u.stun>0){u.supportAct=null;return}
 if(u.supportAct){
  const a=u.supportAct;a.age+=dt;const targets=a.targets.map(k=>s.units.find(v=>v.key===k&&alive(v))).filter(Boolean);
  if(a.age>=.14&&!a.launched){a.launched=true;if(a.kind==='ultimate')supportFx(s,'petals',u);else for(const v of targets)supportFx(s,a.kind,u,v);}
  if(a.age>=R.impact&&!a.hit){a.hit=true;
   if(a.kind==='guard'){for(const v of targets)supportShield(v,.12*(u.statBlock?u.healPower/17.9:1),s,u);if(targets.length)teamStats(s,u).supportGuards++}
   else if(a.kind==='cleanse'){for(const v of targets){if(v.stun>0||v.root>0||v.burn)matchAid(s,u,v);if(v.stun>0)v.stun=0;else if(v.root>0)v.root=0;else if(v.burn)v.burn=null;supportHeal(s,v,.06*(u.statBlock?u.healPower/17.9:1),true,u);teamStats(s,u).supportCleanse++}}
   else if(a.kind==='ultimate'){teamStats(s,u).supportUltimates++;for(const v of targets){supportShield(v,.10*(u.statBlock?u.healPower/17.9:1),s,u);matchBook(s).hots.set(v.key,u.key);v.supportHots={left:4,timer:.5,ratio:.015*(u.statBlock?u.healPower/17.9:1)};v.healGlow=1}}
   else if(targets[0]){damage(s,u,targets[0],u.atk*.5,false);teamStats(s,u).supportPollen++}
  }
  if(a.age>=a.total){u.supportAct=null;u.cd=a.kind==='pollen'?.37/basicAttackSpeed(u):.37}return;
 }
 if(dodging)return;
 const team=allies.concat(u),range=team.filter(v=>dist(u,v)<=u.range),bad=v=>v.root>0||v.stun>0||!!v.burn,ratio=v=>v.hp/v.maxhp;
 const threatened=v=>enemies.filter(e=>dist(e,v)<145&&(e.role==='fighter'||e.role==='tank')).length;
 const forced=u.taunt?.left>0?enemies.find(v=>v.key===u.taunt.key):null;
 if(forced){if(u.cd===0&&dist(u,forced)<=u.range)supportCast(s,u,'pollen',[forced]);else if(dist(u,forced)>u.range)approachRemote(u,forced,dt);return}
 if(u.cd===0){
  const wounded=range.filter(v=>ratio(v)<.45);
  if(u.flowerReady===0&&(wounded.length>=2||range.some(v=>threatened(v)>=2&&ratio(v)<.65))&&spendResource(u,'ultimate')){u.flowerReady=R.ultimateCd;supportCast(s,u,'ultimate',range);return}
  const afflicted=range.filter(bad).sort((a,b)=>ratio(a)-ratio(b)).slice(0,2);
  if(u.cleanseReady===0&&afflicted.length&&spendResource(u,'cleanse')){u.cleanseReady=R.cleanseCd;supportCast(s,u,'cleanse',afflicted);return}
  const protecting=range.filter(v=>v!==u&&(ratio(v)<.78||threatened(v)>=2)&&(v.supportShield||0)<=1).sort((a,b)=>ratio(a)-ratio(b)-.08*(threatened(a)-threatened(b)))[0];
  if(u.guardReady===0&&protecting&&spendResource(u,'guard')){u.guardReady=R.guardCd;supportCast(s,u,'guard',[protecting]);return}
 }
 const needy=team.filter(v=>v!==u&&(bad(v)||ratio(v)<.7)).sort((a,b)=>ratio(a)-ratio(b))[0];
 if(needy&&dist(u,needy)>u.range){approachRemote(u,needy,dt);return}
 if(u.cd===0&&dist(u,near)<=u.range)supportCast(s,u,'pollen',[near]);
 else if(!needy&&dist(u,near)>u.range)approachRemote(u,near,dt);else remoteMicroStep(s,u,dt,needy||near);

}
function ageSupport(s,dt){
 s.supportEffects=s.supportEffects.filter(e=>(e.age+=dt)<(e.kind==='petals'?SUPPORT_RULES.petalLifetime:.59));
 for(const v of s.units){
  v.supportGlow=Math.max(0,(v.supportGlow||0)-dt);
  v.supportShieldTime=Math.max(0,(v.supportShieldTime||0)-dt);if(v.supportShieldTime<=0)v.supportShield=0;
  if(v.supportHots&&alive(v)){const h=v.supportHots;h.timer-=dt;if(h.timer<=0){supportHeal(s,v,h.ratio||.015,false,matchBook(s).hots.get(v.key));h.timer+=.5;if(--h.left<=0)v.supportHots=null}}
 }
}

function mageSound(s,name,u){s.mageSounds.push({name,source:u.key,age:0});if(s.mageSounds.length>28)s.mageSounds.shift()}
function mageBind(s,u,v,seconds,wood){if(!alive(v))return;seconds=ccDuration(s,v,'root',seconds*(skillModifiers(u.id,u.statBlock).bindControl||1));v.root=Math.max(v.root||0,seconds);matchTimer(s,u,v,"root",seconds);v.rootTotal=Math.max(v.rootTotal||0,seconds);v.moving=false;v.mageRoot={left:v.root,total:v.root,wood,source:u.key};teamStats(s,u).vineRoots++}
function mageTarget(u,enemies,radius){return enemies.filter(v=>dist(u,v)<=u.range).sort((a,b)=>enemies.filter(v=>dist(v,b)<=radius).length-enemies.filter(v=>dist(v,a)<=radius).length||dist(u,a)-dist(u,b))[0]}
function beginMage(s,u,kind,v){direction(u,v.x,v.y);let total=MAGE_RULES[kind+'Time'],impact=MAGE_RULES[kind+'Impact'];
 const a={kind,age:0,total,impact,target:v.key,tx:v.x,ty:v.y,face:v.x<u.x?'left':'right',hit:false,cues:[]};u.mageAct=a;u.moving=false;u.anim=null;u.microTarget=null;
 if(kind==='vine')u.mageVineCd=MAGE_RULES.vineCooldown;
 if(kind==='burst')u.mageBurstCd=MAGE_RULES.burstCooldown;
 if(kind==='tree'){u.mageTreeCd=MAGE_RULES.treeCooldown;u.mageTreeUsed=true;teamStats(s,u).mageTreeCasts++}
 if(kind!=='basic'){teamStats(s,u).autoSkills++;teamStats(s,u).skillsByRole.mage++;log(s,u.name+' · '+({vine:'藤蔓缠绕',burst:'种子爆裂',tree:'古木降临'}[kind]));}
}
function resolveMage(s,u,dt,near,enemies,dodging){
 u.mageVineCd=Math.max(0,(u.mageVineCd||0)-dt);u.mageBurstCd=Math.max(0,(u.mageBurstCd||0)-dt);u.mageTreeCd=Math.max(0,(u.mageTreeCd||0)-dt);
 if(u.mageAct){
  const a=u.mageAct;u.moving=false;
  if(u.stun>0||u.palmPress>0||dodging){if(!a.hit)u.cd=.30;u.mageAct=null;return}
  const before=a.age;a.age+=dt;const target=s.units.find(v=>v.key===a.target&&alive(v));
  const cue=(at,name)=>{if(before<at&&a.age>=at)mageSound(s,name,u)};
  if(a.kind==='basic')cue(.38,'tail-flick');if(a.kind==='vine'||a.kind==='burst')cue(.15,'staff-cast');if(a.kind==='tree'){cue(.45,'tree-summon');cue(1.55,'root-extend');}
  if(!a.hit&&a.age>=a.impact){
   a.hit=true;
   if(a.kind==='basic'&&target&&dist(u,target)<=u.range+25){damage(s,u,target,u.atk,false);teamStats(s,u).mageBasicHits++;mageSound(s,'seed-hit',u)}
   if(a.kind==='vine'&&target&&dist(u,target)<=u.range+25){if(damage(s,u,target,u.atk*.72,false))mageBind(s,u,target,MAGE_RULES.vineRoot,false);teamStats(s,u).mageVineHits++;mageSound(s,'vine-wrap',u)}
   if(a.kind==='burst'){
    const point={x:a.tx,y:a.ty};if(target){point.x=target.x;point.y=target.y}a.tx=point.x;a.ty=point.y;
    for(const v of enemies.filter(v=>dist(v,point)<=MAGE_RULES.burstRadius)){damage(s,u,v,u.atk*(v===target?1.40:.74),false);teamStats(s,u).mageBurstHits++}
    mageSound(s,'seed-burst',u);s.mageEffects.push({kind:'burst',x:point.x,y:point.y,age:0,total:1.05})
   }
   if(a.kind==='tree'){
    const point={x:a.tx,y:a.ty};const victims=enemies.filter(v=>dist(v,point)<=treeRadiusFor(u)&&alive(v));a.victims=victims.map(v=>v.key);
    for(const v of victims){damage(s,u,v,u.atk*1.2,false);if(alive(v))mageBind(s,u,v,u.breakthrough==="crystal-resonance"?3.4:MAGE_RULES.treeRoot,true);teamStats(s,u).mageTreeHits++}mageSound(s,'root-tighten',u)
   }
   u.anim=null
  }
  if(a.age>=a.total){u.mageAct=null;u.cd=a.kind==='basic'?.28/basicAttackSpeed(u):.40}return;
 }
 if(u.stun>0||dodging){if(!dodging)u.moving=false;return}
 // Taunted ranged caster may only choose the taunting enemy.
 let forced=u.taunt?.left>0?enemies.find(v=>v.key===u.taunt.key):null,target=forced||near;
 if(!target)return;
 if(dist(u,target)>u.range){approachRemote(u,target,dt);return}
 if(u.cd>0){remoteMicroStep(s,u,dt,target);return}
 const tree=forced||mageTarget(u,enemies,treeRadiusFor(u));
 const burst=forced||mageTarget(u,enemies,MAGE_RULES.burstRadius);
 if(tree&&u.mageTreeCd<=0&&enemies.filter(v=>dist(v,tree)<=treeRadiusFor(u)).length>=2&&spendResource(u,'tree')){beginMage(s,u,'tree',tree);return}
 if(burst&&u.mageBurstCd<=0&&enemies.filter(v=>dist(v,burst)<=MAGE_RULES.burstRadius).length>=2&&spendResource(u,'burst')){beginMage(s,u,'burst',burst);return}
 if(u.mageVineCd<=0&&(!target.root||target.root<.3)&&spendResource(u,'vine')){beginMage(s,u,'vine',target);return}
 beginMage(s,u,'basic',target);
}
function resolveOrdinarySupport(s,u,dt,near,allies){
 const forced=u.taunt?.left>0?s.units.find(v=>v.key===u.taunt.key&&alive(v)):null;if(forced){resolveTaunt(s,u,forced,dt,[]);return}
 const needy=allies.filter(v=>v.hp/v.maxhp<.85).sort((a,b)=>a.hp/a.maxhp-b.hp/b.maxhp)[0];
 if(needy&&u.skillReady<=0&&canSpend(u,'generic')){
  if(dist(u,needy)>u.range){approachRemote(u,needy,dt);return}
  if(u.cd===0&&spendResource(u,'generic')){direction(u,needy.x,needy.y);const amt=Math.round((u.eliteSpecies?11:9)+(u.healPower||u.atk)*(u.eliteSpecies?.55:.48));const before=needy.shield;needy.shield=Math.min(u.eliteSpecies?38:32,needy.shield+amt);matchShieldGrant(s,u,needy,"plain",before,needy.shield);u.anim={name:'cast',left:.65,total:.65};spendSkill(s,u,needy);evt(s,{kind:'shield',x:needy.x,y:needy.y,text:'护盾 +'+amt});u.cd=1.65;return}
 }
 if(dist(u,near)>u.range){approachRemote(u,near,dt);return}
 if(u.cd===0){direction(u,near.x,near.y);damage(s,u,near,u.atk*.75,false);u.cd=1.45/basicAttackSpeed(u)}else remoteMicroStep(s,u,dt,near)
}
// Wavecurl #32 — fragile Spirit-powered water assassin. All movement follows
// the same realm navigation and collision path as other units. No invulnerability.
const ASSASSIN_RULES=Object.freeze({basicDamage:1.12,basicWindup:.24,basicCd:.70,basicReach:112,
 dashCd:5.8,dashCost:16,dashDamage:1.65,dashWindup:.22,dashSpeed:4.2,dashTravel:1.35,
 tailCd:8.5,tailCost:24,tailDamage:1.95,tailRoot:1,tailReach:130,tailWindup:.30,tailReturn:.22,
 retreatCd:10.5,retreatCost:16,retreatWindup:.12,retreatSpeed:3.5,retreatTravel:1.30,retreatHP:.40,retreatThreatRadius:155,
 ultimateCd:16.5,ultimateCost:58,ultimateWindup:1,ultimateTargets:3,ultimateDamage:1.55,ultimateSpeed:4.4,ultimateTravel:1.35,impactReach:116,impactPause:.13,reformTime:.22});
const ASSASSIN_KEYS=['dash','tail','retreat','ultimate'];
function assassinInit(u){
 u.assassinAct=null;u.assassinCds={dash:0,tail:0,retreat:0,ultimate:4};u.assassinFacing=u.team===0?"right":"left";
}
function assassinFace(u,x,y){direction(u,x,y);if(Math.abs(x-u.x)>2)u.assassinFacing=x>u.x?'right':'left';else if(!u.assassinFacing)u.assassinFacing=u.team===0?'right':'left'}
function assassinMove(u,x,y,dt,speed=1){const ox=u.x,ok=move(u,x,y,dt,speed),dx=u.x-ox;if(Math.abs(dx)>.04)u.assassinFacing=dx>0?'right':'left';return ok}
function assassinLog(s,u,skill,event,target=null,extra={}){
 s.assassinLog||(s.assassinLog=[]);s.assassinLog.push({time:+s.time.toFixed(3),source:u.key,team:u.team,skill,event,target:target?.key||null,x:u.x,y:u.y,face:u.assassinFacing||u.face,...extra});
 if(s.assassinLog.length>120)s.assassinLog.shift();
}
function assassinFx(s,u,kind,skill,target=null,extra={}){
 s.assassinEffects||(s.assassinEffects=[]);s.assassinEffects.push({kind,skill,source:u.key,team:u.team,target:target?.key||null,x:u.x,y:u.y,tx:target?.x??u.x,ty:target?.y??u.y,age:0,duration:.48,...extra});
 if(s.assassinEffects.length>80)s.assassinEffects.shift();
}
function ageAssassinEffects(s,dt){s.assassinEffects=(s.assassinEffects||[]).filter(e=>(e.age+=dt)<e.duration)}
function assassinPriority(u,v){
 const back=['heal','mage'].includes(v.role)||v.id===30||v.ordinaryKind==='support';
 return back?0:v.role==='assassin'?1:2;
}
function assassinTargets(u,enemies,excluded=[]){
 return enemies.filter(v=>alive(v)&&!excluded.includes(v.key)).sort((a,b)=>assassinPriority(u,a)-assassinPriority(u,b)||(u.team===0?b.x-a.x:a.x-b.x)||dist(u,a)-dist(u,b)||a.key.localeCompare(b.key));
}
// Reach a walkable position within strike range, not the target's centre.
// Try the approach side first and then other nearby points if the terrain blocks it.
function assassinApproach(u,v,reach=ASSASSIN_RULES.impactReach){
 const nav=navForUnit(u),angle=Math.atan2(u.y-v.y,u.x-v.x),r=Math.max(59,reach*.64);
 if(dist(u,v)<=reach&&(!nav||nav.segment(u,v)))return {x:u.x,y:u.y};
 for(const off of [0,Math.PI/4,-Math.PI/4,Math.PI/2,-Math.PI/2,3*Math.PI/4,-3*Math.PI/4,Math.PI]){
  const raw={x:clamp(v.x+Math.cos(angle+off)*r,BOUND.x0,BOUND.x1),y:clamp(v.y+Math.sin(angle+off)*r,BOUND.y0,BOUND.y1)};
  const p=nav?nav.closest(raw):raw;if(!p||dist(p,v)>reach||nav&&!nav.segment(p,v))continue;
  if(dist(u,p)<8||!nav||nav.path(u,p).length)return p;
 }
 return null;
}
function assassinFindTarget(u,enemies,exclude=[]){
 for(const v of assassinTargets(u,enemies,exclude)){const p=assassinApproach(u,v);if(p)return {target:v,point:p}}return null;
}
function assassinRetreatPoint(u,enemies,allies){
 // The retreat is a return to the caster's own faction, not an arbitrary
 // evasive sidestep. Targets sit inside the same legal allied/enemy third,
 // inset so that the normal <9 arrival threshold cannot stop outside it.
 if(!enemies.length)return null;const nav=navForUnit(u),left=u.team===0,side=nav?.zone(u.team)||(left?{x0:42,x1:ZONES.allyEnd-DEPLOY_MARGIN,y0:BOUND.y0,y1:BOUND.y1}:{x0:ZONES.enemyStart+DEPLOY_MARGIN,x1:W-42,y0:BOUND.y0,y1:BOUND.y1});
 const zone={x0:Math.max(BOUND.x0,side.x0)+12,x1:Math.min(BOUND.x1,side.x1)-12,y0:Math.max(BOUND.y0,side.y0),y1:Math.min(BOUND.y1,side.y1)},home=left?u.x<=side.x1:u.x>=side.x0;
 const gapAt=q=>Math.min(...enemies.map(v=>dist(q,v))),nowGap=gapAt(u),raw=[],ownX=left?zone.x0+36:zone.x1-36,front=left?Math.max(ownX,...allies.map(v=>v.x)):Math.min(ownX,...allies.map(v=>v.x));
 const xs=[ownX,(zone.x0+zone.x1)/2,left?zone.x1-8:zone.x0+8,left?front-75:front+75],ys=[u.y,u.y-150,u.y+150,u.y-300,u.y+300,(zone.y0+zone.y1)/2,...allies.map(v=>v.y)];
 const seen=new Set(),candidates=[];
 for(const x of xs)for(const y of ys){const q={x:clamp(x,zone.x0,zone.x1),y:clamp(y,zone.y0,zone.y1)},p=nav?nav.closest(q,zone):q;if(!p||dist(u,p)<70)continue;const key=p.x+','+p.y;if(seen.has(key))continue;seen.add(key);const gap=gapAt(p);if(home&&gap<nowGap+25)continue;
  const allyGap=allies.length?Math.min(...allies.map(v=>dist(p,v))):300,behind=left?front-p.x:p.x-front,depth=left?zone.x1-p.x:p.x-zone.x0;
  const score=gap+.22*depth+.16*clamp(behind,-150,250)-.24*Math.max(0,72-allyGap)-.08*Math.min(300,allyGap)-.04*dist(u,p);candidates.push({p,score});
 }
 candidates.sort((a,b)=>b.score-a.score);const speed=u.spd*ASSASSIN_RULES.retreatSpeed*(skillModifiers(u.id,u.statBlock).retreatSpeed||1),budget=speed*ASSASSIN_RULES.retreatTravel*.93;
 for(const c of candidates){const route=nav?nav.path(u,c.p):[c.p];if(!route.length)continue;let prev=u,length=0;for(const point of route){length+=dist(prev,point);prev=point}if(length<=budget)return c.p}
 return null;
}
function assassinLeg(s,u,a,v,p){
 a.target=v?.key||null;a.from={x:u.x,y:u.y};a.to={x:p.x,y:p.y};a.targetPos=v?{x:v.x,y:v.y}:null;a.phase='travel';a.phaseAge=0;a.repathAge=0;a.trace=[{x:u.x,y:u.y}];a.trailAt=0;u._forestPath=null;u.moving=true;
}
function assassinEnd(s,u,reason='complete'){
 const a=u.assassinAct;if(!a)return;
 if(reason!=='complete'&&a.kind!=='basic'){teamStats(s,u).assassinInterrupted++;assassinLog(s,u,a.kind,'interrupted',null,{reason});}
 else if(a.kind!=='basic')assassinLog(s,u,a.kind,'end',null,{attempted:a.attemptedKeys.slice(),hits:a.hitKeys.slice()});
 if(a.kind==='tail'&&reason!=='complete')s.assassinEffects=(s.assassinEffects||[]).filter(e=>!(e.source===u.key&&e.kind==='tail-tether'));
 if(a.kind!=='basic')assassinFx(s,u,'reform',a.kind,null,{duration:.32});
 u.assassinAct=null;u._forestPath=null;u.moving=false;u.cd=Math.max(u.cd||0,reason==='complete'?(a.kind==='retreat'?.65:.28):.30);
}
function skillModifiers(id,block){return M?.skillModifiers?.(id,block)||{tailControl:1,dashSpeed:1,retreatSpeed:1}}
function assassinBegin(s,u,kind,target=null,point=null){
 const R=ASSASSIN_RULES;if(u.assassinAct||!alive(u)||u.stun>0||u.palmPress>0)return false;
 if(kind==='basic'){
  if(!target||!alive(target)||target.team===u.team||dist(u,target)>R.basicReach)return false;
 }else{
  if(!ASSASSIN_KEYS.includes(kind)||u.taunt?.left>0||(u.assassinCds?.[kind]||0)>0)return false;
  if(['dash','retreat','ultimate'].includes(kind)&&u.root>0)return false;
  if(kind==='tail'&&(!target||target.team===u.team||dist(u,target)>R.tailReach||navForUnit(u)&&!navForUnit(u).segment(u,target)))return false;
  if(kind!=='tail'&&!point)return false;
  if(!spendResource(u,kind))return false;
  u.assassinCds ||= {dash:0,tail:0,retreat:0,ultimate:0};u.assassinCds[kind]=R[kind+'Cd'];
  const stats=teamStats(s,u);stats.autoSkills++;stats.skillsByRole.assassin=(stats.skillsByRole.assassin||0)+1;stats['assassin'+kind[0].toUpperCase()+kind.slice(1)+'Casts']++;
  log(s,u.name+' · '+({dash:'水梭突袭',tail:'浪尾锁喉',retreat:'水影折返',ultimate:'九曲穿潮'}[kind]));
 }
 if(target)assassinFace(u,target.x,target.y);else if(point)assassinFace(u,point.x,point.y);
 u.assassinAct={kind,skillScale:skillModifiers(u.id,u.statBlock),phase:'windup',age:0,phaseAge:0,target:target?.key||null,from:{x:u.x,y:u.y},to:point?{x:point.x,y:point.y}:target?{x:target.x,y:target.y}:{x:u.x,y:u.y},targetPos:target?{x:target.x,y:target.y}:null,hitKeys:[],attemptedKeys:[],legs:0,trace:[],travelDistance:0};
 u.moving=false;u.anim=null;u.microTarget=null;u.lastBasicGain=null;u._forestPath=null;
 assassinLog(s,u,kind,'cast',target,{energy:u.energy});
 return true;
}
function assassinHit(s,u,a,v,mult,reach){
 // Every attempted leg is unique, even if the hit is evaded or the target dies.
 if(!v||v.team===u.team||!alive(v)||a.attemptedKeys.includes(v.key))return false;
 a.attemptedKeys.push(v.key);a.legs++;
 if(dist(u,v)>reach||navForUnit(u)&&!navForUnit(u).segment(u,v)){teamStats(s,u).assassinMisses++;assassinLog(s,u,a.kind,'miss',v,{reason:'range'});return false}
 const before=v.hp,ok=damage(s,u,v,u.atk*mult,false);
 if(!ok){teamStats(s,u).assassinMisses++;assassinLog(s,u,a.kind,'miss',v,{reason:'evade'});return false}
 a.hitKeys.push(v.key);
 const stats=teamStats(s,u);stats['assassin'+a.kind[0].toUpperCase()+a.kind.slice(1)+'Hits']++;assassinLog(s,u,a.kind,'hit',v,{damage:Math.max(0,before-v.hp),leg:a.legs});
 if(a.kind!=='basic')assassinFx(s,u,'splash',a.kind,v,{x:v.x,y:v.y,duration:.56});
 return true;
}
function assassinAdvanceLeg(s,u,a,enemies){
 if(a.kind==='ultimate'&&a.legs<ASSASSIN_RULES.ultimateTargets){
  const t=assassinFindTarget(u,enemies,a.attemptedKeys);if(t){assassinLeg(s,u,a,t.target,t.point);return}
 }
 a.phase='return';a.phaseAge=0;u.moving=false;u._forestPath=null;
}
function assassinResolveAct(s,u,dt,enemies){
 const R=ASSASSIN_RULES,a=u.assassinAct;if(!a)return;
 const target=enemies.find(v=>v.key===a.target&&alive(v)),mobility=['dash','retreat','ultimate'].includes(a.kind);
 if(u.stun>0||u.palmPress>0||mobility&&u.root>0||(u.taunt?.left>0&&(a.kind!=='basic'||u.taunt.key!==a.target))){assassinEnd(s,u,u.stun>0?'stun':u.palmPress>0?'suppression':u.root>0?'root':'taunt');return}
 a.age+=dt;a.phaseAge+=dt;u.moving=false;if(target&&a.phase!=='travel')assassinFace(u,target.x,target.y);
 if(a.phase==='windup'){
  if(a.phaseAge+1e-8<R[a.kind+'Windup'])return;
  if(a.kind==='basic'){
   if(target)assassinHit(s,u,a,target,R.basicDamage,R.basicReach);u.assassinAct=null;u.cd=R.basicCd/basicAttackSpeed(u);return;
  }
  if(a.kind==='tail'){
   const hit=target&&assassinHit(s,u,a,target,R.tailDamage,R.tailReach);
   if(hit&&alive(target)){
    const duration=ccDuration(s,target,'root',R.tailRoot*(a.skillScale?.tailControl||1));target.root=Math.max(target.root||0,duration);matchTimer(s,u,target,"root",duration);target.rootTotal=Math.max(target.rootTotal||0,target.root);target.moving=false;
    a.holdFor=duration;a.phase='hold';a.phaseAge=0;teamStats(s,u).assassinTailLocks++;
    assassinFx(s,u,'tail-tether','tail',target,{duration:duration+R.tailReturn,control:duration});
    assassinLog(s,u,'tail','control',target,{duration});
   }else{a.phase='return';a.phaseAge=0}
   return;
  }
  if(a.kind==='retreat'){assassinLeg(s,u,a,null,a.to);return}
  if(target){const p=assassinApproach(u,target);if(p){assassinLeg(s,u,a,target,p);return}}
  assassinEnd(s,u,'lost-target');return;
 }
 if(a.phase==='hold'){
  if(!target||a.phaseAge>=a.holdFor){a.phase='return';a.phaseAge=0}return;
 }
 if(a.phase==='impact'){
  if(a.phaseAge>=R.impactPause)assassinAdvanceLeg(s,u,a,enemies);return;
 }
 if(a.phase==='return'){
  if(a.phaseAge>=(a.kind==='tail'?R.tailReturn:R.reformTime))assassinEnd(s,u);return;
 }
 if(a.phase!=='travel')return;
 const retreat=a.kind==='retreat',maxTravel=R[a.kind+'Travel'],speed=R[a.kind+'Speed']*(a.kind==='dash'?a.skillScale?.dashSpeed||1:a.kind==='retreat'?a.skillScale?.retreatSpeed||1:1);
 if(!retreat&&!target){
  if(a.target&&!a.attemptedKeys.includes(a.target)){a.attemptedKeys.push(a.target);a.legs++;teamStats(s,u).assassinMisses++;assassinLog(s,u,a.kind,'miss',null,{reason:'target-lost',targetKey:a.target})}
  assassinAdvanceLeg(s,u,a,enemies);return;
 }
 if(!retreat&&target&&dist(u,target)<=R.impactReach&&(!navForUnit(u)||navForUnit(u).segment(u,target))){
  assassinHit(s,u,a,target,R[a.kind+'Damage'],R.impactReach);a.phase='impact';a.phaseAge=0;u.moving=false;return;
 }
 if(retreat&&dist(u,a.to)<9){teamStats(s,u).assassinRetreatCompleted++;assassinLog(s,u,'retreat','arrived',null,{distance:a.travelDistance});a.phase='return';a.phaseAge=0;return}
 if(a.phaseAge>=maxTravel){
  if(!retreat&&target&&!a.attemptedKeys.includes(target.key)){a.attemptedKeys.push(target.key);a.legs++;teamStats(s,u).assassinMisses++;assassinLog(s,u,a.kind,'miss',target,{reason:'travel-time'})}
  if(retreat){assassinEnd(s,u,'travel-time');return}assassinAdvanceLeg(s,u,a,enemies);return;
 }
 // Replan after a moving enemy changes its location; all steps remain NAV.walk.
 if(!retreat&&target&&(!a.targetPos||dist(a.targetPos,target)>42||dist(u,a.to)<9)&&a.phaseAge>=a.repathAge){
  const p=assassinApproach(u,target);a.repathAge=a.phaseAge+.15;
  if(p){a.to={x:p.x,y:p.y};a.targetPos={x:target.x,y:target.y};u._forestPath=null}
 }
 const ox=u.x,oy=u.y;
 assassinMove(u,a.to.x,a.to.y,dt,speed);
 const moved=Math.hypot(u.x-ox,u.y-oy);a.travelDistance+=moved;teamStats(s,u).assassinTravelDistance+=moved;
 if(moved>0&&(a.phaseAge>=a.trailAt||!a.trace.length)){
  a.trailAt=a.phaseAge+.055;const old=a.trace.at(-1)||{x:ox,y:oy};a.trace.push({x:u.x,y:u.y});if(a.trace.length>28)a.trace.shift();
  assassinFx(s,u,'water-trail',a.kind,target,{x:old.x,y:old.y,tx:u.x,ty:u.y,duration:.42});
 }
}
function resolveAssassin(s,u,dt,near,enemies,allies){
 const R=ASSASSIN_RULES;if(!u.assassinCds)assassinInit(u);
 for(const k of ASSASSIN_KEYS)u.assassinCds[k]=Math.max(0,(u.assassinCds[k]||0)-dt);
 if(u.assassinAct){assassinResolveAct(s,u,dt,enemies);return}
 if(u.stun>0||u.palmPress>0)return;
 const forced=u.taunt?.left>0?enemies.find(v=>v.key===u.taunt.key):null;
 if(forced){if(dist(u,forced)<=R.basicReach){if(u.cd===0)assassinBegin(s,u,'basic',forced)}else assassinMove(u,forced.x+(u.x-forced.x)/(dist(u,forced)||1)*76,forced.y+(u.y-forced.y)/(dist(u,forced)||1)*76,dt);return}
 if(u.cd===0){
  const threats=enemies.filter(v=>dist(u,v)<R.retreatThreatRadius).length;
  if(u.root<=0&&u.assassinCds.retreat<=0&&canSpend(u,'retreat')&&(u.hp/u.maxhp<=R.retreatHP||threats>=2)){
   const p=assassinRetreatPoint(u,enemies,allies);if(p&&assassinBegin(s,u,'retreat',null,p))return;
  }
  if(u.root<=0&&u.assassinCds.ultimate<=0&&canSpend(u,'ultimate')&&(enemies.length>=2||u.energy>=(u.statBlock?.resourceMax||100)*.85)){
   const t=assassinFindTarget(u,enemies);if(t&&assassinBegin(s,u,'ultimate',t.target,t.point))return;
  }
  const close=assassinTargets(u,enemies).filter(v=>dist(u,v)<=R.tailReach&&(!navForUnit(u)||navForUnit(u).segment(u,v)))[0];
  if(close&&u.assassinCds.tail<=0&&canSpend(u,'tail')&&assassinBegin(s,u,'tail',close))return;
  if(u.root<=0&&u.assassinCds.dash<=0&&canSpend(u,'dash')){
   const t=assassinFindTarget(u,enemies);if(t&&dist(u,t.target)>R.basicReach&&assassinBegin(s,u,'dash',t.target,t.point))return;
  }
  const basic=assassinTargets(u,enemies).find(v=>dist(u,v)<=R.basicReach&&(!navForUnit(u)||navForUnit(u).segment(u,v)));
  if(basic&&assassinBegin(s,u,'basic',basic))return;
 }
 if(u.root>0)return;
 const target=assassinTargets(u,enemies)[0]||near;if(target)assassinFace(u,target.x,target.y);if(target&&dist(u,target)>R.basicReach){
  const dd=dist(u,target)||1;assassinMove(u,target.x+(u.x-target.x)/dd*78,target.y+(u.y-target.y)/dd*78,dt);
 }
}

// #47 permanently airborne support-control. NAV position remains grounded
// for targeting/formation; domain affects damage only, never control or healing.
const WIND_SUPPORT_RULES=Object.freeze({basicDamage:.45,basicCd:1.45,tailwindCd:8,tailwindCost:18,tailwindDuration:3,speedBoost:.12,tailwindTargets:2,gustCd:10,gustCost:22,gustDamage:.75,gustRange:300,gustTargets:2,pushDistance:85,pushDuration:.35,gustVisualDuration:2,slow:.20,slowDuration:5,guardCd:11,guardCost:24,guardDuration:3,guardReduction:.18,fieldCd:18,fieldCost:60,fieldDuration:5,fieldRadius:175,fieldDamage:.15,fieldTicks:5,fieldPushDistance:30,fieldPushDuration:.35,controlWindup:.65});
const BREEZE_KEYS=['tailwind','gust','guard','field'];
function breezeInit(u){u.breezeAct=null;u.breezeCds={tailwind:0,gust:0,guard:0,field:4};u.breezeBuff={speed:0,slow:0,guard:0};}
function breezeLog(s,u,kind,event,v=null,extra={}){s.breezeLog||(s.breezeLog=[]);s.breezeLog.push({time:s.time,source:u.key,kind,event,target:v?.key||null,...extra});if(s.breezeLog.length>400)s.breezeLog.shift()}
function breezeFx(s,u,kind,v,total,extra={}){s.breezeEffects||(s.breezeEffects=[]);const e={kind,source:u.key,target:v?.key||null,x:u.x,y:u.y,tx:v?.x??u.x,ty:v?.y??u.y,age:0,total,...extra};s.breezeEffects.push(e);return e}
function breezeBuff(v,k,duration,s=null,source=null){v.breezeBuff||(v.breezeBuff={speed:0,slow:0,guard:0});v.breezeBuff[k]=Math.max(v.breezeBuff[k]||0,duration);if(s&&source)matchTimer(s,source,v,k,duration)}
function breezeBegin(s,u,kind,targets=[],point=null){
 const R=WIND_SUPPORT_RULES;if(!alive(u)||u.breezeAct||u.stun>0||u.palmPress>0)return false;
 if(kind!=='basic'){if(!BREEZE_KEYS.includes(kind)||(u.breezeCds?.[kind]||0)>0||u.taunt?.left>0||!canSpend(u,kind))return false;spendResource(u,kind);u.breezeCds[kind]=R[kind+'Cd'];const stat=teamStats(s,u);stat.autoSkills++;stat.skillsByRole.support=(stat.skillsByRole.support||0)+1;}
 const t=targets[0],p=point||t||u;direction(u,p.x,p.y);u.moving=false;u.breezeAct={kind,phase:'windup',age:0,total:kind==='gust'||kind==='field'?1.1:.65,impact:kind==='gust'||kind==='field'?R.controlWindup:.35,target:t?.key||null,targets:targets.map(v=>v.key),x:u.x,y:u.y,tx:p.x,ty:p.y,applied:false};
 u.anim={name:'cast',left:u.breezeAct.total,total:u.breezeAct.total};breezeLog(s,u,kind,'cast',t,{targets:u.breezeAct.targets,energy:u.energy});return true
}
function breezeSlow(s,u,v,duration,fieldOnly=false){const mult=skillModifiers(u.id,u.statBlock).windControl||1,raw=ccDuration(s,v,'breeze-slow',duration*mult),sec=fieldOnly?Math.min(duration,raw):raw;if(!fieldOnly)breezeBuff(v,'slow',sec,s,u);breezeLog(s,u,'slow','control',v,{duration:sec,sourceSkill:fieldOnly?'field':'gust'});return fieldOnly?{duration:sec,factor:clamp(raw/(duration*mult),0,1)}:sec}
function breezeHit(s,u,v,kind,mult,area){if(!alive(v)||v.team===u.team)return false;const prev=v.hp,ok=damage(s,u,v,u.atk*mult,area);if(ok)breezeLog(s,u,kind,'hit',v,{damage:prev-v.hp,domain:damageDomainMultiplier(u,v)});return ok}
function breezeRelease(s,u,a){breezeLog(s,u,a.kind,'release',s.units.find(v=>v.key===a.target));if(a.kind==='gust'||a.kind==='field')u.breezeVisualRecovery={kind:a.kind,target:a.target,tx:a.tx,ty:a.ty,age:0,total:a.kind==='gust'?WIND_SUPPORT_RULES.gustVisualDuration:WIND_SUPPORT_RULES.fieldDuration};
 const R=WIND_SUPPORT_RULES,targets=a.targets.map(k=>s.units.find(v=>v.key===k&&alive(v))).filter(Boolean);
 if(a.kind==='basic'){if(targets[0]&&dist(u,targets[0])<=u.range)breezeHit(s,u,targets[0],'basic',R.basicDamage,false);return}
 if(a.kind==='tailwind'){for(const v of targets.filter(v=>v.team===u.team&&dist(u,v)<=u.range).slice(0,R.tailwindTargets)){breezeBuff(v,'speed',R.tailwindDuration,s,u);breezeFx(s,u,'tailwind',v,R.tailwindDuration);breezeLog(s,u,a.kind,'buff',v,{duration:R.tailwindDuration})}return}
 if(a.kind==='guard'){const v=targets[0];if(v&&v.team===u.team&&dist(u,v)<=u.range){breezeBuff(v,'guard',R.guardDuration,s,u);breezeFx(s,u,'guard',v,R.guardDuration);breezeLog(s,u,a.kind,'buff',v,{duration:R.guardDuration})}return}
 if(a.kind==='gust'){const axis=Math.atan2(a.ty-u.y,a.tx-u.x),inCone=v=>Math.cos(Math.atan2(v.y-u.y,v.x-u.x)-axis)>=Math.cos(Math.PI*55/180);for(const v of targets.filter(v=>v.team!==u.team&&!v.airborne&&dist(u,v)<=R.gustRange&&inCone(v)).slice(0,R.gustTargets)){const x=v.x,y=v.y;const d=dist(u,v)||1;if(!breezeHit(s,u,v,a.kind,R.gustDamage,true))continue;let sec=0;if(alive(v)){sec=breezeSlow(s,u,v,R.slowDuration);const push=Math.min(R.pushDistance,R.pushDistance*sec/(R.slowDuration*(skillModifiers(u.id,u.statBlock).windControl||1)));v.breezePush={source:u.key,x,y,dx:(v.x-u.x)/d*push,dy:(v.y-u.y)/d*push,age:0,total:R.pushDuration};v._forestPath=null;}breezeFx(s,u,'gust',v,R.gustVisualDuration,{tx:x,ty:y,toX:v.breezePush?x+v.breezePush.dx:x,toY:v.breezePush?y+v.breezePush.dy:y})}return}
 if(a.kind==='field'){const d=Math.hypot(a.tx-u.x,a.ty-u.y)||1,travel=Math.min(170,d);breezeFx(s,u,'field',null,R.fieldDuration,{x:u.x,y:u.y,tx:u.x,ty:u.y,dx:(a.tx-u.x)/d*travel,dy:(a.ty-u.y)/d*travel,radius:R.fieldRadius,nextTick:0,ticks:0,seen:[],pushSeen:[],slowFactors:{},slowUntil:{}});return}
}
function breezeResolveAct(s,u,dt){
 const a=u.breezeAct;if(!a)return;u.moving=false;if(u.stun>0||u.palmPress>0||(u.taunt?.left>0&&a.kind!=='basic')){breezeLog(s,u,a.kind,'interrupted');u.breezeAct=null;u.cd=.25;return}
 a.age+=dt;if(!a.applied&&a.age>=a.impact){a.applied=true;a.phase='release';breezeRelease(s,u,a)}if(a.applied&&a.age>a.impact+.24)a.phase='recover';
 if(a.age>=a.total){breezeLog(s,u,a.kind,'end');u.breezeAct=null;u.cd=a.kind==='basic'?WIND_SUPPORT_RULES.basicCd/basicAttackSpeed(u):.28}
}
function ageBreeze(s,dt){
 const R=WIND_SUPPORT_RULES;
 for(const v of s.units){if(v.breezeVisualRecovery){v.breezeVisualRecovery.age+=dt;if(v.breezeVisualRecovery.age>=v.breezeVisualRecovery.total)v.breezeVisualRecovery=null;}if(v.breezeBuff)for(const k of ['speed','slow','fieldSlow','guard'])v.breezeBuff[k]=Math.max(0,(v.breezeBuff[k]||0)-dt);const a=v.breezePush;if(!a)continue;if(!alive(v)){v.breezePush=null;continue}const prev=a.age;a.age=Math.min(a.total,a.age+dt);const f=(a.age-prev)/a.total,moved=forceGround(v,v.x+a.dx*f,v.y+a.dy*f);v._forestPath=null;v.moving=false;if(a.age>=a.total||moved<.01){const caster=s.units.find(u=>u.key===a.source);if(caster)breezeLog(s,caster,a.kind||'gust','push',v,{distance:Math.hypot(v.x-a.x,v.y-a.y),from:{x:a.x,y:a.y},to:{x:v.x,y:v.y}});v.breezePush=null;}}
 for(const e of s.breezeEffects||[]){e.age+=dt;if(e.kind!=='field')continue;const u=s.units.find(v=>v.key===e.source&&alive(v));if(!u){e.age=e.total;continue}
 const t=Math.min(1,e.age/e.total);e.tx=e.x+e.dx*t;e.ty=e.y+e.dy*t;
 const inside=s.units.filter(v=>alive(v)&&dist(v,{x:e.tx,y:e.ty})<=e.radius);
 for(const v of inside){if(v.team===u.team)breezeBuff(v,'speed',.2,s,u);else{if(!e.seen.includes(v.key)){e.seen.push(v.key);const base=Math.max(.05,e.total-e.age),effect=breezeSlow(s,u,v,base,true);e.slowFactors[v.key]=effect.factor;e.slowUntil[v.key]=e.age+effect.duration;}const left=Math.min(e.total,e.slowUntil[v.key]||0)-e.age;if(left>0)breezeBuff(v,'fieldSlow',Math.min(.05,left),s,u);}}
 while(e.ticks<R.fieldTicks&&e.age+1e-6>=e.nextTick){e.ticks++;e.nextTick+=1;for(const v of inside)if(v.team!==u.team){
  const hit=breezeHit(s,u,v,'field',R.fieldDamage,true);
  // One small initial pressure displacement per ground enemy and cast.
  // Use the resistance/DR already applied to this field's slow; never apply
  // a second control multiplier or displace friends/airborne targets.
  if(hit&&alive(v)&&!v.airborne&&v.domain!=='air'&&!e.pushSeen.includes(v.key)){
   e.pushSeen.push(v.key);
   if(!v.breezePush){const dist0=dist(u,v)||1,amount=R.fieldPushDistance*(e.slowFactors[v.key]??0);if(amount>0){v.breezePush={source:u.key,kind:'field',x:v.x,y:v.y,dx:(v.x-u.x)/dist0*amount,dy:(v.y-u.y)/dist0*amount,age:0,total:R.fieldPushDuration};v._forestPath=null;}}
  }
 }}
 }
 s.breezeEffects=(s.breezeEffects||[]).filter(e=>e.age<e.total)
}
function resolveBreeze(s,u,dt,near,enemies,allies){
 const R=WIND_SUPPORT_RULES;if(!u.breezeCds)breezeInit(u);for(const k of BREEZE_KEYS)u.breezeCds[k]=Math.max(0,u.breezeCds[k]-dt);
 if(u.breezeAct){breezeResolveAct(s,u,dt);return}if(u.stun>0||u.palmPress>0)return;
 const forced=u.taunt?.left>0&&enemies.find(v=>v.key===u.taunt.key);
 if(forced){if(dist(u,forced)>u.range)approachRemote(u,forced,dt);else if(!u.cd)breezeBegin(s,u,'basic',[forced]);return}
 const inRange=allies.filter(v=>dist(u,v)<=u.range),ratio=v=>v.hp/v.maxhp,
 threats=enemies.filter(v=>!v.airborne&&dist(u,v)<=R.gustRange&&allies.concat(u).some(a=>['support','heal','mage'].includes(a.role)&&dist(v,a)<180)).sort((a,b)=>dist(u,a)-dist(u,b));
 if(!u.cd){
  if(!u.breezeCds.guard){const target=inRange.filter(v=>ratio(v)<.85&&!(v.breezeBuff?.guard>0)).sort((a,b)=>ratio(a)-ratio(b))[0]||(!inRange.length&&ratio(u)<.5?u:null);if(target&&breezeBegin(s,u,'guard',[target]))return}
  if(!u.breezeCds.gust&&threats.length&&breezeBegin(s,u,'gust',threats.slice(0,R.gustTargets)))return;
  if(!u.breezeCds.field){const points=enemies.filter(v=>dist(u,v)<=R.fieldRadius+170).sort((a,b)=>enemies.filter(v=>dist(v,b)<=R.fieldRadius).length-enemies.filter(v=>dist(v,a)<=R.fieldRadius).length);if(points.length&&breezeBegin(s,u,'field',[],points[0]))return}
  if(!u.breezeCds.tailwind){const targets=inRange.filter(v=>!(v.breezeBuff?.speed>0)).sort((a,b)=>a.spd-b.spd||a.key.localeCompare(b.key)).slice(0,R.tailwindTargets);if(targets.length&&breezeBegin(s,u,'tailwind',targets))return}
  if(dist(u,near)<=u.range&&breezeBegin(s,u,'basic',[near]))return;
 }
 if(dist(u,near)>u.range*.82)approachRemote(u,near,dt);else remoteMicroStep(s,u,dt,near)
}
function breezePreviewCreate(kind,profile={quality:3,level:1},region='forest'){
 if(!BREEZE_KEYS.includes(kind)&&kind!=='basic')throw Error('unknown Breeze skill');
 region=regionFor(region);const nav=navForRegion(region),s=create(20261226,defaultParty,{region}),d=defs.find(v=>v.id===47),u=unit(d,0,0,profile,region),used=[];
 const place=(v,x,y)=>{const p=nav.closest({x,y},null,used);if(!p)throw Error('preview position');Object.assign(v,p);used.push(p);return v};
 place(u,340,1070);const q={quality:0,level:profile.level||1},allies=[place(unit(defs.find(v=>v.id===27),0,1,q,region),240,965),place(unit(defs.find(v=>v.id===29),0,2,q,region),250,1210)],enemies=[place(unit(defs.find(v=>v.id===(region==='water'?60:55)),1,0,q,region),455,1040),place(unit(defs.find(v=>v.id===(region==='water'?61:56)),1,1,q,region),470,1160),place(unit(defs.find(v=>v.id===(region==='water'?62:57)),1,2,q,region),560,1050)];
 s.units=[u,...allies,...enemies];s.phase='run';s.preview=true;s.previewId=47;s.previewKind=kind;s.previewActor=u;s.previewAllies=allies;s.previewEnemies=enemies;s.breezeEffects=[];s.breezeLog=[];breezeInit(u);u.breezeCds.field=0;u.energy=u.statBlock.resourceMax;allies[0].hp=Math.round(allies[0].maxhp*.4);return s
}
function breezePreviewStart(s){if(!s?.preview||s.previewId!==47||s.previewStarted)return false;const u=s.previewActor,k=s.previewKind,a=s.previewAllies,e=s.previewEnemies;s.previewStarted=breezeBegin(s,u,k,k==='guard'?[a[0]]:k==='tailwind'?a:k==='gust'?e.slice(0,2):k==='basic'?[e[0]]:[],k==='field'?e[0]:null);return !!s.previewStarted}
function breezePreviewDomainHit(s,source,target,amount){if(!s?.preview||s.previewId!==47||!s.units.includes(source)||!s.units.includes(target)||source.team===target.team)return null;const hp=target.hp;damage(s,source,target,amount,true,1000);return hp-target.hp}
function breezePreviewStep(s,dt){if(!s?.preview||s.previewId!==47||!s.previewStarted)return false;dt=clamp(dt,0,.05);matchTick(s,dt);s.time+=dt;ageBreeze(s,dt);if(s.previewActor.breezeAct)breezeResolveAct(s,s.previewActor,dt);return !!s.previewActor.breezeAct||s.breezeEffects.length>0}
function resolve(s,u,dt){
 const enemies=s.units.filter(v=>v.team!==u.team&&alive(v)),allies=s.units.filter(v=>v.team===u.team&&alive(v)&&v!==u);if(!enemies.length)return;
 const near=nearest(u,enemies),da=dist(u,near);u.moving=false;if(u.breezePush)return;
 if(u.cd>0)u.cd=Math.max(0,u.cd-dt);u.skillReady=Math.max(0,(u.skillReady||0)-dt);
 if(u.anim){u.anim.left-=dt;if(u.anim.left<=0)u.anim=null}
 if(u.id===32){resolveAssassin(s,u,dt,near,enemies,allies);return}
 if(u.id===47){resolveBreeze(s,u,dt,near,enemies,allies);return}
 if(u.palmPress>0&&!(u.id===28&&u.leaf?.kind==='palm')){u.moving=false;return}
 if(u.id===26){resolveRoot(s,u,dt,near,enemies);return}
 if(u.id===29){resolveBark(s,u,dt,near,enemies,allies);return}
 const dodging=(u.role==='mage'||u.role==='heal')?remoteDodge(s,u,dt):false;
 if(u.id===25){resolveMage(s,u,dt,near,enemies,dodging);return}
 if(u.id===28){resolveLeaf(s,u,dt,near,enemies,allies,dodging);return}
 if(u.id===30){resolveSupport(s,u,dt,near,enemies,allies,dodging);return}
 if(u.stun>0||dodging){if(!dodging)u.moving=false;return}
 if(u.ordinaryKind==='support'){resolveOrdinarySupport(s,u,dt,near,allies);return}
 let skill=u.skillReady<=0&&canSpend(u,'generic');
 // Wait for a melee strike contact frame; a target that moves away may evade.
 if(u.pendingHit){u.pendingHit.time-=dt;if(u.pendingHit.time>0)return;const v=s.units.find(x=>x.key===u.pendingHit.target),p=u.pendingHit;u.pendingHit=null;
  if(v&&alive(v)&&dist(u,v)<=u.range+10){damage(s,u,v,u.atk*(p.skill?skillScale(u):1),p.skill);if(p.skill)spendSkill(s,u,v);}
  else{if(u.team===0)s.stats.meleeMisses++;evt(s,{kind:'miss',x:u.x,y:u.y,text:'扑空'})}
  return;
 }
 const forced=u.taunt?.left>0?s.units.find(v=>v.key===u.taunt.key&&alive(v)):null;
 if(forced){resolveTaunt(s,u,forced,dt,enemies);return}
 if(u.role==='heal'){
  // First use an available heal on the most hurt in-range teammate; no movement during casting.
  const wounded=allies.concat(u).filter(v=>v.hp<v.maxhp-2).sort((a,b)=>a.hp/a.maxhp-b.hp/b.maxhp);
  const inRange=wounded.find(v=>dist(u,v)<=u.range);
  if(inRange&&u.cd===0){
   skill=u.skillReady<=0&&inRange.hp/inRange.maxhp<=SKILLS.heal.woundedBelow;
   const greater=skill&&canSpend(u,'greater'),normal=canSpend(u,'heal');
   if(greater||normal){skill=greater;const cost=skill?'greater':'heal';if(u.ordinary)direction(u,inRange.x,inRange.y);if(heal(s,u,inRange,(u.healPower||u.atk)*(skill?(u.eliteSpecies?1.92:u.ordinary?1.75:2.1):1),skill)){spendResource(u,cost);u.cd=skill?2.2:1.23;if(skill)spendSkill(s,u,inRange);}}else if(da<=u.range){direction(u,near.x,near.y);damage(s,u,near,u.atk*SKILLS.heal.basicDamageScale,false);u.cd=SKILLS.heal.basicCooldown/basicAttackSpeed(u);}
   return;
  }
  if(inRange){remoteMicroStep(s,u,dt,inRange);return;}
  const needy=wounded[0];if(needy&&dist(u,needy)>u.range){approachRemote(u,needy,dt);return}
  // No wounded ally: ordinary ranged attack, without chasing if already reachable.
  if(!wounded.length&&u.cd===0&&da<=u.range){
   direction(u,near.x,near.y);damage(s,u,near,u.atk*SKILLS.heal.basicDamageScale,false);u.cd=SKILLS.heal.basicCooldown/basicAttackSpeed(u);
   log(s,u.name+' 普通法术攻击 '+near.name);
  }else if(!wounded.length&&da>u.range)approachRemote(u,near,dt);else if(!wounded.length)remoteMicroStep(s,u,dt,near);
  return;
 }

 let target=near;
 if(u.role==='fighter'){
  // flank and chase support/casters when close enough; if blocked, deal with tank.
  let soft=nearest(u,enemies.filter(v=>v.role==='mage'||v.role==='heal'));if(soft&&dist(u,soft)<da+235)target=soft;
 }
 if(u.role==='tank'){
  const squishy=allies.filter(v=>v.role==='mage'||v.role==='heal');
  const danger=squishy.map(a=>({a,e:nearest(a,enemies)})).filter(z=>z.e&&dist(z.a,z.e)<430).sort((a,b)=>dist(a.a,a.e)-dist(b.a,b.e))[0];
  const protect=danger?.a||nearest(u,squishy);
  if(danger){target=danger.e;if(!u.intercepting){u.intercepting=true;if(u.team===0){s.stats.intercepts++;log(s,u.name+' 拦截并保护 '+danger.a.name)}evt(s,{kind:'shield',x:u.x,y:u.y,text:'保护'})}}
  else u.intercepting=false;
  if(skill&&u.cd===0&&danger&&protect&&dist(u,protect)<260&&dist(u,danger.e)<240&&spendResource(u,'generic')){const before=u.shield,other=protect.shield;u.shield=Math.min(u.eliteSpecies?53:u.ordinary?45:60,u.shield+(u.eliteSpecies?37:u.ordinary?32:42));matchShieldGrant(s,u,u,"plain",before,u.shield);protect.shield=Math.min(u.eliteSpecies?38:u.ordinary?32:44,protect.shield+(u.eliteSpecies?16:u.ordinary?14:19));matchShieldGrant(s,u,protect,"plain",other,protect.shield);spendSkill(s,u,protect);evt(s,{kind:'shield',x:u.x,y:u.y,text:'护盾'});u.cd=.95;log(s,u.name+' 保护队友');return;}skill=false;
  // Interpose toward threat, but don't chase across the field away from support.
  if(protect&&dist(u,protect)>195){let e=danger?.e||near,dd=dist(protect,e)||1;move(u,protect.x+(e.x-protect.x)/dd*115,protect.y+(e.y-protect.y)/dd*115,dt,1.14);return;}
 }
 const d=dist(u,target),melee=u.role==='fighter'||u.role==='tank',reach=u.range;
 if(!melee&&d>reach){approachRemote(u,target,dt);return}
 if(melee&&d>reach-8){const ux=(target.x-u.x)/(d||1),uy=(target.y-u.y)/(d||1);const stop=Math.max(42,reach*.83);move(u,target.x-ux*stop,target.y-uy*stop,dt,u.role==='fighter'?1.13:1);return}
 if(u.cd===0){u.microTarget=null;direction(u,target.x,target.y);if(skill)spendResource(u,'generic');
  if(melee){u.pendingHit={time:.15,target:target.key,skill};u.anim={name:'attack',left:.5,total:.5};u.cd=skill?1.75:1.05/basicAttackSpeed(u);return;}
  damage(s,u,target,u.atk*(skill?skillScale(u):1),skill);if(skill)spendSkill(s,u,target);
  if(skill&&u.role==='mage')for(const v of enemies.filter(v=>v!==target&&dist(v,target)<splashRadius(u)))damage(s,u,v,Math.round(u.atk*splashScale(u)),false);
  u.cd=skill?1.9:(u.role==='fighter'?1.05:1.45)/basicAttackSpeed(u);
 }else if(!melee)remoteMicroStep(s,u,dt,target);
}
function step(s,dt){const realDt=clamp(dt,0,.1),gear=clamp(s.speed||1,.65,1.6),skillDt=realDt*gear;ageFlowers(s,skillDt);for(const u of s.units){u.healGlow=Math.max(0,(u.healGlow||0)-skillDt);if(u.retiredAge!=null)u.retiredAge+=realDt;}if(s.phase==='done')s.finishAge=(s.finishAge||0)+realDt;s.cracks=s.cracks.filter(c=>(c.age+=skillDt)<ROOT_RULES.crackLifetime);s.leafDrops=s.leafDrops.filter(c=>(c.age+=skillDt)<1.5);if(s.phase!=='run'){ageAssassinEffects(s,skillDt);s.mageEffects=(s.mageEffects||[]).filter(e=>(e.age+=skillDt)<e.total);s.mageSounds=[];s.supportEffects=s.supportEffects.filter(e=>(e.age+=skillDt)<(e.kind==='petals'?1.9:.59));for(const u of s.units)u.supportGlow=Math.max(0,(u.supportGlow||0)-skillDt);s.barkEffects=s.barkEffects.filter(e=>(e.age+=skillDt)<1.2);s.leafEffects=s.leafEffects.filter(e=>(e.age+=skillDt)<.8);s.events=s.events.filter(e=>(e.age+=skillDt)<1.15);s.fx=s.fx.filter(f=>(f.age+=skillDt)<1.7);return;}
 s.realTime+=realDt;advanceUltimate(s,skillDt);
 if(s.timeScale<1)teamStats(s,s.units.find(v=>v.key===s.ultimate?.key)).slowSeconds+=realDt;
 // Fixed simulation cadence prevents gear changes from changing hit/dodge
 // resolution. Skill time and cinematic duration scale with the selected gear.
 const rate=s.timeScale*gear;
 const quantum=1/60;
 s.simCarry=(s.simCarry||0)+realDt*rate;
 while(s.simCarry+1e-10>=quantum&&s.phase==='run'){
  s.simCarry=Math.max(0,s.simCarry-quantum);const prior=s.timeScale;
  simulate(s,quantum);
  if(s.timeScale!==prior){s.simCarry=0;break;}
 }
}
function simulate(s,dt){
 matchTick(s,dt);ageAssassinEffects(s,dt);ageSupport(s,dt);ageBreeze(s,dt);
 s.events=s.events.filter(e=>(e.age+=dt)<1.15);s.fx=s.fx.filter(f=>(f.age+=dt)<1.7);
 s.barkEffects=s.barkEffects.filter(e=>(e.age+=dt)<1.2);s.leafEffects=s.leafEffects.filter(e=>(e.age+=dt)<.8);
 s.mageEffects=(s.mageEffects||[]).filter(e=>(e.age+=dt)<e.total);s.mageSounds=(s.mageSounds||[]).filter(e=>(e.age+=dt)<2);s.time+=dt;s.frame++;
 // Continuous simulation, alternating traversal each frame to avoid team priority.
 const orderUnits=s.frame%2?s.units:[...s.units].reverse();
 for(const u of orderUnits)if(alive(u)){if(u.statBlock)addEnergy(u,dt*(u.statBlock.energy==='rage'?2:u.statBlock.regen));u.palmPress=Math.max(0,(u.palmPress||0)-dt);u.root=Math.max(0,(u.root||0)-dt);if(u.mageRoot){u.mageRoot.left=Math.max(0,u.mageRoot.left-dt);if(u.mageRoot.left<=0||u.root<=0)u.mageRoot=null;}u.stun=Math.max(0,(u.stun||0)-dt);u.air=Math.max(0,(u.air||0)-dt);if(u.taunt){u.taunt.left-=dt;if(u.taunt.left<=0||!s.units.some(v=>v.key===u.taunt.key&&alive(v)))u.taunt=null;}if(u.id===29){u.silkArmor=Math.max(0,(u.silkArmor||0)-dt);u.barkGuard=Math.max(0,(u.barkGuard||0)-dt);u.barkGrow=Math.max(0,(u.barkGrow||0)-dt);}if(u.burn){u.burn.timer-=dt;if(u.burn.timer<=0){const scorch=takeDamage(s,u,Math.round(3*(u.burn.domain??1)),'magic',matchBook(s).burns.get(u.key));evt(s,{kind:'burn',x:u.x,y:u.y,text:'灼烧 -'+scorch});u.burn.ticks--;u.burn.timer=1;if(u.burn.ticks<=0)u.burn=null;}}if(alive(u))resolve(s,u,dt);}
 advanceSilk(s,dt);
 // prevent overlapping sprites while preserving free movement
 const us=s.units.filter(alive);for(let i=0;i<us.length;i++)for(let j=i+1;j<us.length;j++){const a=us[i],b=us[j],d=dist(a,b),min=58;if(d<min&&d>0.1){const v=(min-d)/2;const x=(a.x-b.x)/d,y=(a.y-b.y)/d;if(!a.root&&!a.palmPress&&a.rootAct?.kind!=='slam'){forceGround(a,a.x+x*v*(b.root?2:1),a.y+y*v*(b.root?2:1))}if(!b.root&&!b.palmPress&&b.rootAct?.kind!=='slam'){forceGround(b,b.x-x*v*(a.root?2:1),b.y-y*v*(a.root?2:1))}}}
 const A=s.units.some(u=>u.team===0&&alive(u)),B=s.units.some(u=>u.team===1&&alive(u));
 if(!A||!B||s.time>=MAX_BATTLE_TIME){s.phase='done';s.finishAge=0;s.timeScale=1;s.ultimate=null;s.winner=!B&&A?0:!A&&B?1:2;s.units.forEach(u=>{u.moving=false;u.anim=null;u.air=0;u.root=0;u.stun=0;u.shield=0;u.burn=null;u.rootAct=null;u.barkAct=null;u.assassinAct=null;u.supportAct=null;u.breezeAct=null;u.breezeBuff=null;u.breezePush=null;u.breezeVisualRecovery=null;u.supportHots=null;u.supportShield=0;u.supportGlow=0;u.palmPress=0;if(u.id===28&&u.leaf)finishLeaf(u,u.leaf);u.taunt=null});s.silkLinks=[];s.breezeEffects=[];log(s,s.winner===0?'战斗胜利！':s.winner===1?'挑战结束':'战斗僵持，平局');return}

}
// Isolated skill showcase: exact combat rules with hand-placed practice targets.
// Does not enter live game state or modify the combat AI.
// Isolated skill demonstration calls the exact live skill state machine. It never
// reads/writes player saves, grants rewards or exposes a live battle command.
function assassinPreviewCreate(kind,profile={quality:3,level:1},region='water'){
 if(!['basic',...ASSASSIN_KEYS].includes(kind))throw Error('unknown Wavecurl skill');
 region=regionFor(region);const nav=navForRegion(region);if(!nav)throw Error('preview terrain unavailable');
 const s=create(20261226,defaultParty,{region}),d=defs.find(v=>v.id===32),u=unit(d,0,0,profile,region);
 const ids=region==='water'?[62,60,63,61,64]:[57,58,59,55,56],nearKind=kind==='tail'||kind==='basic',retreat=kind==='retreat';
 const raw=retreat?{x:630,y:1110}:nearKind?{x:420,y:1100}:{x:220,y:1080},home=nav.closest(raw);Object.assign(u,home);
 const used=[home],enemiesHere=[];
 for(let i=0;i<ids.length;i++){
  const def=defs.find(x=>x.id===ids[i]),v=unit(def,1,i,{quality:0,level:Math.max(1,profile.level||1)},region);
  const suggested=nearKind&&i===0?{x:home.x+95,y:home.y}:retreat&&i<2?{x:home.x+(i===0?88:-40),y:home.y+(i===0?0:110)}:{x:760-(i%2)*105,y:855+i*103};
  let p;
  if(nearKind&&i===0){for(const off of [0,Math.PI/4,-Math.PI/4,Math.PI/2,-Math.PI/2,Math.PI]){const q=nav.closest({x:home.x+94*Math.cos(off),y:home.y+94*Math.sin(off)},null,used);if(q&&dist(q,u)<=ASSASSIN_RULES.basicReach&&nav.segment(u,q)){p=q;break}}}
  p=p||nav.closest(suggested,null,used);if(!p)throw Error('preview target unavailable');Object.assign(v,p);used.push(p);enemiesHere.push(v);
 }
 s.units=[u,...enemiesHere];s.phase='run';s.preview=true;s.previewId=32;s.previewKind=kind;s.previewActor=u;s.previewEnemies=enemiesHere;s.previewAllies=[];s.previewAge=0;s.previewStarted=false;s.time=0;s.realTime=0;s.frame=0;
 assassinInit(u);u.assassinCds.ultimate=0;u.energy=u.statBlock?.resourceMax||100;u.root=0;u.stun=0;u.palmPress=0;u.face='right';if(retreat)u.hp=Math.round(u.maxhp*.36);
 return s;
}
function assassinPreviewStart(s){
 if(!s?.preview||s.previewId!==32||s.previewStarted)return false;
 const u=s.previewActor,k=s.previewKind,enemies=s.previewEnemies;
 let ok=false;
 if(k==='tail'||k==='basic'){const v=nearest(u,enemies);ok=assassinBegin(s,u,k,v)}
 else if(k==='retreat'){const p=assassinRetreatPoint(u,enemies,[]);ok=!!p&&assassinBegin(s,u,k,null,p)}
 else{const t=assassinFindTarget(u,enemies);ok=!!t&&assassinBegin(s,u,k,t.target,t.point)}
 s.previewStarted=ok;return ok;
}
function assassinPreviewStep(s,dt){
 if(!s?.preview||s.previewId!==32||!s.previewStarted)return false;
 dt=clamp(dt,0,.05);s.previewAge+=dt;s.time+=dt;s.realTime+=dt;
 for(const v of s.units){v.root=Math.max(0,(v.root||0)-dt);v.palmPress=Math.max(0,(v.palmPress||0)-dt);v.stun=Math.max(0,(v.stun||0)-dt);if(v.taunt){v.taunt.left-=dt;if(v.taunt.left<=0)v.taunt=null}if(v.anim){v.anim.left-=dt;if(v.anim.left<=0)v.anim=null}}
 ageAssassinEffects(s,dt);s.events=s.events.filter(e=>(e.age+=dt)<1.15);const a=s.previewActor;if(a.assassinAct)assassinResolveAct(s,a,dt,s.previewEnemies.filter(alive));
 return !!a.assassinAct;
}
function assassinPreviewHit(s,amount,type='magic'){
 if(!s?.preview||s.previewId!==32||!alive(s.previewActor))return 0;
 return takeDamage(s,s.previewActor,Math.max(0,Number(amount)||0),type);
}
function previewCreate(id,kind){
 const s=create(20261225,[25,26,27,28,29]); start(s);const d=defs.find(v=>v.id===id&&!v.enemyOnly);if(!d)throw Error('unknown preview');
 const u=unit(d,0,0);u.x=230;u.y=1190;u.face='right';const foe=(n,x,y)=>{const e=unit(enemies[n%enemies.length],1,n%5);e.x=x;e.y=y;e.face='left';return e};
 const ally=(i,x,y)=>{const a=unit(defs.find(v=>v.id===[26,29,25,28][i]),0,i+1);a.x=x;a.y=y;a.hp=Math.round(a.maxhp*.43);return a};
 let es=[foe(0,645,1190)],as=[];
 if(id===26){u.x=kind==='charge'?290:470;es=[foe(0,kind==='charge'?495:560,1190)];if(['sweep','slam'].includes(kind))es.push(foe(4,520,1260),foe(2,615,1130))}
 if(id===27&&kind!=='basic'){as=[ally(0,625,1190)];es=[];if(kind==='greater'||kind==='heal'){u.x=155;u.y=1185;as=[ally(0,380,1155),ally(1,585,1210),ally(2,735,1135),ally(3,365,1260)];as.slice(1).forEach(v=>v.hp=v.maxhp)}}
 if(id===28){leafInit(u);u.leaf.x=u.x+30;u.leaf.y=u.y;u.leaf.z=145;if(kind==='guard')es=[foe(2,370,1190)];if(kind==='palm'){as=[ally(0,635,1245)];es.push(foe(4,695,1150))}}
 if(id===29){u.armorStacks=0;u.armorHits=0;u.x=kind==='bash'||kind==='guard'?450:kind==='silk'?295:250;es=[foe(0,kind==='bash'||kind==='guard'?530:kind==='silk'?530:500,1190)];if(kind==='silk')es.push(foe(4,640,1120),foe(2,640,1260));if(kind==='roll')es.push(foe(4,550,1250))}
 if(id===30&&kind!=='pollen'){as=[ally(0,610,1190)];if(kind==='cleanse'||kind==='ultimate')as.push(ally(1,690,1265));if(kind==='cleanse')as.forEach(v=>v.root=2.25);es=[]}
 s.units=[u,...as,...es];s.units.forEach(v=>v._forestNav=false);s.phase='run';s.time=0;s.realTime=0;s.preview=true;s.previewOffset=680;s.previewId=id;s.previewKind=kind;s.previewAge=0;s.previewActor=u;s.previewEnemies=es;s.previewAllies=as;s.previewTriggered=false;
 return s;
}
function previewStart(s){const u=s.previewActor,k=s.previewKind,v=s.previewEnemies[0]||s.previewAllies[0]||u,e=s.previewEnemies;
 if(s.previewId===26){if(k==='slam')beginSlam(s,u,v);else beginRootAct(s,u,k,v,{double:.87,charge:.78,sweep:.84}[k]);}
 if(s.previewId===28)beginLeaf(s,u,k,v);
 if(s.previewId===29){barkPose(u,k,v,{silk:1.02,bash:.76,guard:1.10,roll:.90}[k]);if(k==='guard'){u.barkGuard=BARK_RULES.guardDuration*(skillModifiers(u.id,u.statBlock).guardDuration||1);barkVisual(s,'guard',u)}if(k==='roll'){u.barkAct.destX=v.x-65;u.barkAct.destY=v.y;}}
 if(s.previewId===30)supportCast(s,u,k,k==='ultimate'?[...s.previewAllies,u]:k==='pollen'?[v]:s.previewAllies);
 if(s.previewId===27&&k==='basic')flowerEffect(s,{kind:'fruit',source:u.key,target:v.key,x:u.x,y:u.y,tx:v.x,ty:v.y});s.previewStarted=true;return s
}
function previewStep(s,dt){
 const u=s.previewActor,k=s.previewKind,e=s.previewEnemies,a=s.previewAllies,v=e[0]||a[0]||u;dt=clamp(dt,0,.04);s.previewAge+=dt;ageFlowers(s,dt);s.time+=dt;s.realTime+=dt;s.frame++;
 for(const w of s.units){w.healGlow=Math.max(0,(w.healGlow||0)-dt);w.palmPress=Math.max(0,(w.palmPress||0)-dt);w.root=Math.max(0,(w.root||0)-dt);w.stun=Math.max(0,(w.stun||0)-dt);w.air=Math.max(0,(w.air||0)-dt);if(w.anim){w.anim.left-=dt;if(w.anim.left<=0)w.anim=null}}
 s.cracks=s.cracks.filter(c=>(c.age+=dt)<ROOT_RULES.crackLifetime);s.events=s.events.filter(f=>(f.age+=dt)<1.15);s.fx=s.fx.filter(f=>(f.age+=dt)<1.7);s.barkEffects=s.barkEffects.filter(f=>(f.age+=dt)<1.2);s.leafEffects=s.leafEffects.filter(f=>(f.age+=dt)<.8);ageSupport(s,dt);
 if(s.previewId===26){if(s.ultimate)advanceUltimate(s,dt);else if(u.rootAct)resolveRoot(s,u,dt,v,e);}
 if(s.previewId===28&&u.leaf&&u.leaf.kind!=='hover'){resolveLeaf(s,u,dt,v,e,a);if(k==='guard'&&s.previewAge>.48&&!s.previewTriggered){s.previewTriggered=true;takeDamage(s,u,20)}}
 if(s.previewId===29){if(u.barkAct)resolveBark(s,u,dt,v,e,a);advanceSilk(s,dt);if(k==='guard'&&s.previewAge>.48&&!s.previewTriggered){s.previewTriggered=true;damage(s,v,u,v.atk,false,200)}}
 if(s.previewId===30&&u.supportAct)resolveSupport(s,u,dt,v,e,a);
 if(s.previewId===27){if(s.previewAge>.35&&!s.previewTriggered){s.previewTriggered=true;if(k==='basic')damage(s,u,v,u.atk*SKILLS.heal.basicDamageScale,false);else heal(s,u,v,u.atk*(k==='greater'?2.1:1),k==='greater')}}
}

// Read-only resource display, based on the live signature-skill cooldown.
// No resource gating or altered attack/healing decisions.
function resourceGauge(s,u){
 const type=(u.role==='fighter'||u.role==='tank')?'rage':'spirit';
 if(u.statBlock)return {type,value:Math.round(100*u.energy/u.statBlock.resourceMax),current:Math.floor(u.energy),max:u.statBlock.resourceMax};
 const unique={25:[u.mageTreeCd,MAGE_RULES.treeCooldown],26:[u.slamCd,ROOT_RULES.slamCooldown],28:[u.leafPalmCd,LEAF_RULES.palmCooldown],29:[u.silkCd,BARK_RULES.silkCooldown],30:[u.flowerReady,SUPPORT_RULES.ultimateCd],32:[u.assassinCds?.ultimate,ASSASSIN_RULES.ultimateCd]};
 const pair=unique[u.id]||[u.skillReady,SKILLS[u.role]?.cooldown||1];
 const value=s.phase==='deploy'?100:Math.round(100*clamp(1-(pair[0]||0)/Math.max(.01,pair[1]),0,1));
 return {type,value};
}
const api={matchStatistics,WIND_SUPPORT_RULES,damageDomainMultiplier,breezeMoveScale,basicAttackSpeed,breezePreviewCreate,breezePreviewStart,breezePreviewStep,breezePreviewDomainHit,configureUnit,skillModifiers,canSpend,spendResource,ccDuration,resourceGauge,flowerFacing,assassinPreviewCreate,assassinPreviewStart,assassinPreviewStep,assassinPreviewHit,previewCreate,previewStart,previewStep,W,H,BOUND,RANGED_RANGES,rangeFor,SKILLS,MAGE_RULES,treeRadiusFor,ROOT_RULES,BARK_RULES,LEAF_RULES,MAX_BATTLE_TIME,SUPPORT_RULES,ASSASSIN_RULES,roster:rosterDefs,defaultParty,validParty,validatePartyFormation,applyPartyFormation,replaceMember,updateJourneyEnemies,ZONES,DEPLOY_MARGIN,DEPLOY_GAP,create,start,step,deploy,deploymentCheck,resetFormation,dist,roleCN,alive};if(typeof module!=='undefined')module.exports=api;else g.Battle=api;
})(globalThis);

;

;/* combat-power.js */
/* Combat power, v1. Read-only, deterministic role-relative rating (not battle win probability).
   Standard = native role's Common Lv1, fixed attributes, zero unspent allocation: 1000.
   Engine attributes come from Battle.configureUnit, the exact allied-unit battle entry.
   Static utility estimates use standardized engagement geometry/conditions; no matchup,
   inventory-only equipment, cosmetic form or opponent bonuses. Never modifies gameplay. */
(function(g){'use strict';
const C=g.CityState||(typeof module!=='undefined'?require('./city-state.js'):null);
const B=g.Battle||(typeof module!=='undefined'?require('./engine.js'):null);
const WEIGHTS=Object.freeze({
 fighter:Object.freeze({ability:40,survival:35,tempo:15,skill:10}),
 mage:Object.freeze({ability:40,survival:20,tempo:15,skill:25}),
 tank:Object.freeze({ability:15,survival:50,tempo:10,skill:25}),
 heal:Object.freeze({ability:40,survival:25,tempo:15,skill:20}),
 telekinetic:Object.freeze({ability:25,survival:20,tempo:15,skill:40}),
 support:Object.freeze({ability:25,survival:25,tempo:15,skill:35}),
 assassin:Object.freeze({ability:45,survival:15,tempo:25,skill:15}),
 'wind-support':Object.freeze({ability:25,survival:25,tempo:15,skill:35})
});
const REF={mage:25,fighter:26,heal:27,telekinetic:28,tank:29,support:30};
const ZERO={quality:0,level:1,alloc:[0,0,0,0,0,0]};
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const safe=(a,b)=>Number.isFinite(a)&&Number.isFinite(b)&&b>0?a/b:0;
const def=id=>B.roster.find(d=>d.id===id);
const role=d=>d.id===28?'telekinetic':d.id===30?'support':d.id===47?'wind-support':d.ordinaryKind||d.role;
const bases=Object.fromEntries(Object.keys(REF).map(k=>[k,{d:def(REF[k]),b:B.configureUnit(def(REF[k]),0,ZERO)}]));
const targetHP=Object.values(bases).reduce((s,x)=>s+x.b.hp,0)/6;
function reference(k){if(k!=='assassin'&&k!=='wind-support')return bases[k];const id=k==='assassin'?32:47,d=def(id),rules=k==='assassin'?B.ASSASSIN_RULES:B.WIND_SUPPORT_RULES;if(!d||d.role!==(id===32?'assassin':'support')||!rules)return null;try{const b=B.configureUnit(d,0,ZERO);return b&&b.roleId===id?{d,b}:null}catch{return null}}
// Standardized area estimate: one primary plus up to four additional local targets.
// No claim that these target counts occur in any given real battle.
const aoe=r=>1+Math.min(4,1.25*(r/240)**2);
const aoeEllipse=(rx,ry)=>1+Math.min(4,1.25*rx*ry/(240**2));
const skillCD=d=>({fighter:d.eliteSpecies?6.5:7,tank:d.eliteSpecies?8.4:9,mage:d.eliteSpecies?7.9:8.5,heal:d.eliteSpecies?7.4:8,support:d.eliteSpecies?7.9:8.5})[d.ordinaryKind];
const ability=(k,b,reference)=>{
 // Actual power of the role's core job; skill mechanics evaluated independently below.
 if(k==='fighter'||k==='tank')return safe(b.patk,reference.patk);
 if(k==='heal')return .90*safe(b.heal,reference.heal)+.10*safe(b.matk,reference.matk);
 if(k==='support')return .75*safe(b.heal,reference.heal)+.25*safe(b.matk,reference.matk);
 // Wind support's actual damage scales with magic, not heal; buffs/mitigation are evaluated in kit.
 if(k==='wind-support')return safe(b.matk,reference.matk);
 return safe(b.matk,reference.matk);
};
// Mixed neutral damage (50% physical/magic, 65% avoidable non-area hits).
// CC resistance reduces a standard 25% potential control burden. Active shielding and
// mitigation are deliberately kept in skill, not double-counted as effective health.
function survival(b){return b.hp/Math.max(.05,1-.5*(b.pdr+b.mdr))/Math.max(.05,1-.65*b.evade)/Math.max(.05,1-.25*b.cc)}
function cycle(d,b){
 const a=Math.max(.01,b.attackSpeed);
 if(d.id===25)return B.MAGE_RULES.basicTime+.28/a;
 if(d.id===26)return .87+.26/a;
 if(d.id===27||d.ordinaryKind==='heal')return .65*1.23+.35*B.SKILLS.heal.basicCooldown/a;
 if(d.id===28)return B.LEAF_RULES.basicTime+B.LEAF_RULES.basicCd/a;
 if(d.id===29)return .76+.24/a;
 if(d.id===30)return B.SUPPORT_RULES.castTime+.37/a;
 if(d.id===47)return B.WIND_SUPPORT_RULES.basicCd/a;
 if(d.role==='assassin'){const q=B.ASSASSIN_RULES;return q.basicWindup+q.basicCd/a}
 return (d.role==='fighter'||d.role==='tank'?1.05:1.45)/a;
}
function tempo(d,b,rd,rb){
 // Attack speed is applied only to scalable cooldown, not fixed animation/skill times.
 // Rage passive is actually 2/sec, constant; spirit uses the real regen/max values.
 const movement=safe(d.spd*b.movement,rd.spd*rb.movement);
 const cadence=safe(cycle(rd,rb),cycle(d,b));
 const regen=b.energy==='rage'?2:b.regen,baseRegen=rb.energy==='rage'?2:rb.regen;
 const resources=.75*safe(regen,baseRegen)+.25*safe(b.resourceMax,rb.resourceMax);
 return .35*movement+.35*cadence+.30*resources;
}
// Skill dimension is normalized per role. Actual damage/heal coefficients, cooldowns,
// AOE radius, control duration, shield and mitigation are converted to dimensionless
// utility per second; stats-driven magnitude is in ability, not counted twice here.
// Relative conversion factors below encode the rating's explicit neutral design weights,
// not new engine effects or hidden rarity multipliers.
function kit(d,b,profile){
 const m=B.MAGE_RULES,r=B.ROOT_RULES,t=B.BARK_RULES,l=B.LEAF_RULES,s=B.SUPPORT_RULES,mods=B.skillModifiers(d.id,b);
 if(d.id===25){
  const boosted=profile.breakthrough==='crystal-resonance';
  const radius=B.treeRadiusFor({id:25,breakthrough:profile.breakthrough}),duration=boosted?C.FORMS[25].treeRoot:m.treeRoot;
  return (.72+.35*m.vineRoot*mods.bindControl)/m.vineCooldown+(1.4+.74*(aoe(m.burstRadius)-1))/m.burstCooldown+
   aoe(radius)*(1.2+.35*duration*mods.bindControl)/m.treeCooldown;
 }
 if(d.id===26)return (1.22+.35*.38*mods.stunControl)/r.chargeCooldown+1.10*aoe(132)/r.sweepCooldown+
  aoe(r.slamRadius)*(1.85+.35*.70*mods.stunControl)/r.slamCooldown+.25/4;
 if(d.id===27)return (2.1-1)/B.SKILLS.heal.cooldown;
 if(d.id===28){
  // Palm can also damage allies; use a neutral 25% friendly-fire utility discount,
  // not a fictitious enemy-only skill. Guard blocks one actual hit.
  return 1.65/l.diveCd+.7/l.guardCd+.75*aoeEllipse(l.palmRadiusX,l.palmRadiusY)*(l.palmDamage+.35*l.palmPress*mods.palmControl)/l.palmCooldown;
 }
 if(d.id===29)return .35*3*t.tauntDuration/t.silkCooldown+t.silkReduction*(t.pullDuration+t.tauntDuration)/t.silkCooldown+
  t.guardReduction*t.guardDuration*mods.guardDuration/t.guardCooldown+.5*t.armorPerStack*t.maxArmor+.25*.75*aoe(t.rollHitRadius)/t.rollCooldown+.30*.38;
 if(d.id===30)return .12/s.guardCd+2*(.06+.08)/s.cleanseCd+3*(.10+4*.015)/s.ultimateCd;
 if(d.id===47){
  const w=B.WIND_SUPPORT_RULES;
  // Neutral scoring utility: speed/time, movement displacement and movement slow, reduction duration,
  // area ticks. No second damage/HP scaling here; no heal, immunity or foe-type bonus invented.
  return w.basicDamage/w.basicCd+
   w.tailwindTargets*w.speedBoost*w.tailwindDuration/w.tailwindCd+
   w.gustTargets*(w.gustDamage+.25*w.pushDistance/100+.35*w.slow*w.slowDuration*(mods.windControl||1))/(w.gustCd+w.controlWindup)+
   w.guardReduction*w.guardDuration/w.guardCd+
   aoe(w.fieldRadius)*(w.fieldDamage*w.fieldTicks+.25*w.fieldPushDistance/100+.35*w.slow*w.fieldDuration*(mods.windControl||1)+w.speedBoost*w.fieldDuration)/(w.fieldCd+w.controlWindup);
 }
 if(d.role==='assassin'){
  const a=B.ASSASSIN_RULES;
  // Damage is normalized separately in ability. Root is movement-only; retreat is positioning utility
  // without immunity or damage. Ultimate counts at most three distinct live enemies and its real windup.
  const mod=B.skillModifiers(d.id,b);return a.dashDamage*(.8+.2*mod.dashSpeed)/(a.dashCd+a.dashWindup)+(a.tailDamage+.20*a.tailRoot*mod.tailControl)/a.tailCd+
   .25*mod.retreatSpeed/a.retreatCd+a.ultimateTargets*a.ultimateDamage/(a.ultimateCd+a.ultimateWindup);
 }
 const e=d.eliteSpecies,cd=skillCD(d),scale=e?1.57:1.48;
 if(d.ordinaryKind==='fighter')return scale/cd;
 if(d.ordinaryKind==='mage')return (scale+(e?.37:.30)*(aoe(e?110:100)-1))/cd;
 if(d.ordinaryKind==='heal')return ((e?1.92:1.75)-1)/cd;
 if(d.ordinaryKind==='tank')return ((e?37+16:32+14)/targetHP)/cd+.30*(e?.34:.30);
 if(d.ordinaryKind==='support'){
  // Existing direct ward is capped, whereas native healer scaling is in ability.
  // Normalize its capacity back to common healer power to avoid double-counting.
  const amount=Math.min(e?38:32,Math.round((e?11:9)+b.heal*(e?.55:.48)));
  return (amount/targetHP)/cd/Math.max(.01,safe(b.heal,bases.support.b.heal));
 }
 return null;
}
function fromProfile(rawId,profile={}){
 const id=Number(rawId);if(!C.combatReady(id)||!Number.isInteger(id))return null;
 const d=def(id);if(!d)return null;const k=role(d),ref=reference(k),weights=WEIGHTS[k];if(!ref||!weights)return null;
 // Whitelist actual allied stat fields; persistent permanent form is validated by shared StatsLab.
 const p={quality:clamp(Math.floor(profile.quality)||0,C.qualityMin(id),C.qualityMax(id)),level:profile.level||1,alloc:profile.alloc||ZERO.alloc,form:profile.form,visualForm:profile.visualForm,breakthrough:profile.breakthrough==='crystal-resonance'&&id===25?'crystal-resonance':null};
 let b;
 try{b=B.configureUnit(d,0,p)}catch{return null}
 if(!b)return null;
 const baseKit=kit(ref.d,ref.b,ZERO),currentKit=kit(d,b,p);if(!Number.isFinite(baseKit)||!Number.isFinite(currentKit)||baseKit<=0)return null;
 const ratios={ability:ability(k,b,ref.b),survival:safe(survival(b),survival(ref.b)),tempo:tempo(d,b,ref.d,ref.b),skill:safe(currentKit,baseKit)};
 if(Object.values(ratios).some(x=>!Number.isFinite(x)||x<0))return null;
 const parts=Object.fromEntries(Object.keys(weights).map(n=>[n,Math.round(10*weights[n]*ratios[n])]));
 const score=Object.values(parts).reduce((a,b)=>a+b,0);
 const effectiveTier=p.quality===3&&p.breakthrough?'sacred-transcendence':['common','fine','elite','legendary'][p.quality];
 return {score,parts,weights,role:k,quality:b.quality,level:b.level,effectiveTier,ratios};
}
function evaluate(data,id,key=C.primaryIndividual(id)){
 if(!C.combatReady(id)||!C.validIndividual(data,id,key))return null;
 const v=C.individualView(data,id,key);if(!v)return null;
 return fromProfile(id,C.creatureBuild(v,id));
}
const api=Object.freeze({evaluate,fromProfile,weights:WEIGHTS,version:1});
if(typeof module!=='undefined')module.exports=api;else g.CombatPower=api;
})(globalThis);
;

;/* idle-settlement.js */
/* Same-origin idle settlement: a cross-document mutex, synchronous save while held. */
(function(g){'use strict';
 const KEY='mengbeast-city-v2-state',LOCK='mengbeast-idle-settlement-v1',DB='mengbeast-idle-lock-v1',STORE='mutex';
 let opening=null;
 function getDB(){
  if(opening)return opening;
  opening=new Promise((resolve,reject)=>{
   if(!g.indexedDB){reject(Error('Idle settlement lock unavailable'));return}
   const req=indexedDB.open(DB,1);
   req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains(STORE))req.result.createObjectStore(STORE)};
   req.onsuccess=()=>{const db=req.result;db.onversionchange=()=>{db.close();opening=null};resolve(db)};
   req.onerror=()=>reject(req.error||Error('Idle settlement lock unavailable'));
   req.onblocked=()=>reject(Error('Idle settlement lock blocked'));
  }).catch(e=>{opening=null;throw e});
  return opening;
 }
 async function idbExclusive(fn){
  const db=await getDB();
  return new Promise((resolve,reject)=>{
   let tx,result,executed=false,error;
   try{
    tx=db.transaction(STORE,'readwrite');const req=tx.objectStore(STORE).get(LOCK);
    req.onsuccess=()=>{try{result=fn();executed=true}catch(e){error=e;try{tx.abort()}catch{}}};
    tx.oncomplete=()=>executed?resolve(result):reject(Error('Idle settlement lock not acquired'));
    tx.onabort=()=>reject(error||tx.error||Error('Idle settlement lock aborted'));
    tx.onerror=()=>{error ||= tx.error||Error('Idle settlement lock failed')};
   }catch(e){reject(e)}
  });
 }
 function exclusive(fn){
  // Never retry after a lock request or its callback fails: settlement may already be durable.
  return g.navigator?.locks?.request?g.navigator.locks.request(LOCK,{mode:'exclusive'},fn):idbExclusive(fn);
 }
 function run(action='settle',now=null,options={}){
  if(!['start','stop','settle'].includes(action))return Promise.reject(Error('Invalid idle action'));
  return exclusive(()=>{
   const C=g.CityState,storage=g.localStorage;
   if(!storage.getItem(KEY))throw Error('No existing player save');
   for(let attempt=0;attempt<3;attempt++){const data=C.loadPersisted(storage,KEY),before=JSON.stringify(data),previousRevision=data.idleRevision;
   const stamp=now==null?Date.now():now;
   let result=null,performed=false,session=data.idlePet?.startedAt||C.idleHarvestReport(data)?.startedAt||data.idleSince;
   if(action==='start'){
    if(!data.idleSince){result=C.startIdle(data,stamp);performed=true}
   }else if(action==='stop'){
    if(data.idleSince&&(options.expectedSession==null||session===options.expectedSession)){result=C.stopIdle(data,stamp);performed=true}
   }else if(data.idleSince){result=C.settleIdle(data,stamp);performed=true}
   // Legacy-session initialization may mutate only lock/revision, not rewards.
   const changed=data.idleRevision!==previousRevision||JSON.stringify(data)!==before;
   if(changed){try{C.persist(storage,KEY,data)}catch(e){if(e.code==="IDLE_STALE"&&attempt<2)continue;throw e}}
   const packet={action,data,result,performed,changed};
   // React synchronously while held; do not let delayed IDB completion replace fresh UI state.
   if(typeof options.onCommit==='function')options.onCommit(packet);
   return packet;} throw Error("Idle settlement retry exhausted");
  });
 }
 g.IdleSettlement=Object.freeze({run,exclusive});
})(window);

;

;/* form-quest.js */
(function(){
'use strict';
const C=window.CityState, HEART='assets/materials/form-heart.webp?v=96',FORM='assets/wave32/form-front-423.webp?v=97';
const W={
 zh:{heart:'幻化之心',form:'幻化',title:'旋涡水龙',apt:'原生传说幻化资质',level:'等级达到50',count:'幻化之心',unlock:'消耗 1 心永久幻化',pure:'永久成为旋涡水龙，不可恢复原形。基础有效属性+10%，品质与技能机制不变。',locked:'尚未满足条件',quest:'专属试炼',task:'去任务牌',shop:'去星石商店',begin:'领取专属任务',claim:'领取幻化之心',claimed:'已领取',wins:'同一个体出战胜利',elite:'精英关胜利',guard:'第20关守关胜利',rule:'领取后才计数；挂机、练习、失败不计。第20关同时计入精英关。',preview:'战斗尚未开放，正式开放后可以领取试炼。',purchase:'兑换 1 颗',price:'游戏金币',poor:'金币不足',done:'已幻化',need:'仅有资质且达到50级的独立个体可解锁。',noQuest:'尚无专属试炼',goto:'去萌兽详情领取',status:'状态',new:'新的幻化之心',failed:'操作未完成，请重试。'},
 en:{heart:'Heart of Transformation',form:'Transformation',title:'Vortex Water Dragon',apt:'Native Legendary aptitude',level:'Reach Lv 50',count:'Heart of Transformation',unlock:'Transform permanently · 1 Heart',pure:'Permanently becomes Vortex Water Dragon. Cannot revert. Effective base attributes +10%; quality and skill mechanics unchanged.',locked:'Requirements not met',quest:'Personal Trial',task:'Task board',shop:'Starstone shop',begin:'Accept personal trial',claim:'Claim Heart',claimed:'Claimed',wins:'Wins with this individual',elite:'Elite-stage wins',guard:'Stage 20 victories',rule:'Only counted after accepting. Idle, practice and defeats do not count. Stage 20 also counts as elite.',preview:'Combat not unlocked; trial opens when combat is available.',purchase:'Exchange 1 Heart',price:'game coins',poor:'Insufficient coins',done:'Transformed',need:'Only eligible individual Legendary pets at Lv 50 can unlock.',noQuest:'No personal trial yet',goto:'Accept in beast details',status:'Status',new:'New Heart',failed:'Operation incomplete. Retry.'},
 ja:{heart:'幻化の心',form:'幻化',title:'渦巻水竜',apt:'原生伝説の幻化適性',level:'Lv50に到達',count:'幻化の心',unlock:'心1個で永久幻化',pure:'渦巻水竜へ永久進化。元に戻せません。基本有効能力値+10%、品質とスキルの仕組みは同じ。',locked:'条件未達成',quest:'個体専用試練',task:'任務掲示板',shop:'星石店へ',begin:'専用任務を受注',claim:'幻化の心を受取',claimed:'受取済み',wins:'同一個体の勝利',elite:'精鋭ステージ勝利',guard:'第20ステージ勝利',rule:'受注後のみ集計。放置・練習・敗北は対象外。第20戦は精鋭にも加算。',preview:'戦闘未開放。開放後に試練を受注できます。',purchase:'1個交換',price:'ゲーム金貨',poor:'金貨不足',done:'幻化済み',need:'適性のあるLv50伝説個体のみ解放できます。',noQuest:'専用試練なし',goto:'萌獣詳細で受注',status:'状態',new:'新しい幻化の心',failed:'操作未完了。再試行してください。'},
 ko:{heart:'환화의 심장',form:'환화',title:'소용돌이 수룡',apt:'원생 전설 환화 자격',level:'Lv50 달성',count:'환화의 심장',unlock:'심장 1개로 영구 환화',pure:'소용돌이 수룡으로 영구 진화. 원복 불가. 기본 유효 능력치 +10%, 품질과 스킬 구조 동일.',locked:'조건 미충족',quest:'개체 전용 시련',task:'임무 게시판',shop:'성석 상점',begin:'전용 임무 받기',claim:'환화의 심장 받기',claimed:'수령 완료',wins:'동일 개체 출전 승리',elite:'정예 관문 승리',guard:'20번 관문 승리',rule:'수락 이후만 집계. 방치·연습·패배 제외. 20번 관문은 정예에도 포함.',preview:'전투 미개방. 전투 개방 후 시련 수락 가능.',purchase:'심장 1개 교환',price:'게임 골드',poor:'골드 부족',done:'환화 완료',need:'자격 있는 Lv50 전설 개체만 해금 가능.',noQuest:'전용 시련 없음',goto:'몬스터 상세에서 수락',status:'상태',new:'새 환화의 심장',failed:'작업 미완료. 다시 시도하세요.'}
};
const words=()=>W[document.documentElement.lang.split('-')[0]]||W.en;
const h=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e};
const heart=()=>{const im=h('img','formHeartArt');im.src=HEART;im.alt='';im.draggable=false;return im};
function btn(label,fn,disabled=false){const b=h('button','formQuestAction',label);b.type='button';b.disabled=disabled;b.onclick=async e=>{e.stopPropagation();if(b.disabled)return;b.disabled=true;try{await fn()}finally{if(b.isConnected)b.disabled=disabled}};return b}
function doAction(op,after){
 return window.IdleSettlement.exclusive(()=>{
  const d=C.loadPersisted(localStorage);const r=op(d);if(!r)return null;C.persist(localStorage,'mengbeast-city-v2-state',d);
  data=d;header();return r;
 }).then(r=>{if(r)after?.(r);else notify(words().failed);return r},()=>{notify(words().failed);return null})
}
function goto(panel,card){
 const dialog=card.closest('dialog');if(dialog?.open)dialog.close();show(panel);if(panel==='tasks')document.querySelector('.formQuestSection')?.scrollIntoView({block:'start',behavior:'smooth'});
}
function detail(card,id,key,refresh,compact=false){
 if(compact||!card.classList.contains('petDetailCard')||!C.FORM_EVOLUTIONS[id]||!C.validIndividual(data,id,key))return;
 const w=words(),s=C.formQuestStatus(data,id,key),legacy=!!C.FORMS[id],name=legacy?({zh:"结晶共鸣",en:"Crystal Resonance",ja:"結晶共鳴",ko:"결정 공명"})[document.documentElement.lang.split("-")[0]]||"Crystal Resonance":w.title;
 // A completed permanent transformation has no further requirements or purchase controls.
 if(s.unlocked)return;
 
 const box=h('section','formQuestDetail'),head=h('header','formQuestHeading');head.append(heart(),h('strong','',w.form+' · '+name));box.append(head);
 const art=h('img','formQuestPreview');art.src=legacy?"assets/forms/"+id+"/front.webp?v=85":FORM;art.alt=name;art.draggable=false;box.append(art);
 for(const [label,value,ok] of (s.unlocked?[]:[[w.apt,s.aptitude?'✓':'✗',s.aptitude],[w.level,'Lv '+s.level+' / 50',s.levelOK],[w.count,s.heart+' / 1',s.heart>=1]])){
  const row=h('div','formQuestCondition');row.dataset.ok=String(ok);row.append(h('span','',label),h('b','',value));box.append(row);
 }
 const actions=h('div','formQuestActions');
 if(s.unlocked){box.append(h('strong','formQuestDone',w.done));actions.classList.add('formQuestCompleteActions')}
 else actions.append(btn(w.unlock,()=>doAction(d=>C.unlockPureForm(d,id,key),refresh),!s.aptitude||!s.levelOK||s.heart<1));
 actions.append(btn(w.task,()=>goto('tasks',card)),btn(w.shop,()=>goto('shop',card)));box.append(actions);
 if(!s.combat&&!s.unlocked)box.append(h('small','formQuestHint',w.preview));
 box.append(h('small','formQuestHint',legacy?({zh:'永久幻化，不能恢复原形；基础有效属性+10%。原有突破仍需独立完成。',en:'Permanent evolution; cannot revert. Effective base attributes +10%. Breakthrough remains separate.',ja:'永久幻化、元に戻せません。有効基礎属性+10%。突破は別途。',ko:'영구 환화, 원상 복귀 불가. 유효 기본 속성 +10%. 돌파는 별도입니다.'})[document.documentElement.lang.split('-')[0]]||'Permanent evolution: +10% base attributes. Breakthrough remains separate.':w.pure));card.append(box)
}
function shop(root){
 const w=words(),box=h('section','formQuestShop'),title=h('header','formQuestHeading');title.append(heart(),h('strong','',w.heart));box.append(title);
 box.append(h('p','',w.need),h('p','',w.count+' '+C.formHeartCount(data)),h('strong','formQuestPrice','12,000 '+w.price));
 box.append(btn(w.purchase,()=>doAction(d=>C.buyFormHeart(d),()=>shopPanel()),data.coins<C.FORM_HEART_PRICE));
 if(data.coins<C.FORM_HEART_PRICE)box.append(h('small','formQuestHint',w.poor));root.prepend(box)
}
function tasks(root){
 const w=words(),box=h('section','formQuestSection'),head=h('header','formQuestHeading');head.append(heart(),h('strong','',w.quest));box.append(head,h('small','formQuestHint',w.rule));let count=0;
 for(const id of Object.keys(C.FORM_EVOLUTIONS).map(Number))for(const key of C.individualKeys(data,id)){
  const s=C.formQuestStatus(data,id,key);if(!s.aptitude)continue;count++;
  const q=s.quest,item=h('article','formQuestTask');item.dataset.noticeTask='form:'+key;item.tabIndex=0;
  const title=h('strong','',creatureName(id)+petMark(id,key));item.append(title);
  for(const [label,n,max] of [[w.wins,q?.wins||0,60],[w.elite,q?.elite||0,10],[w.guard,q?.guardian||0,3]]){
   const row=h('div','formQuestCondition');row.append(h('span','',label),h('b','',n+' / '+max));item.append(row);const track=h('div','formQuestTrack'),bar=h('i');bar.style.width=(100*n/max)+'%';track.append(bar);item.append(track);
  }
  const action=!q?btn(w.begin,()=>doAction(d=>C.startFormQuest(d,id,key),()=>taskPanel()),!s.levelOK||!s.combat||s.unlocked):btn(q.claimed?w.claimed:w.claim,()=>doAction(d=>C.claimFormQuest(d,id,key),()=>taskPanel()),!q.complete||q.claimed);
  item.append(action);if(!q&&!s.combat)item.append(h('small','formQuestHint',w.preview));box.append(item);
 }
 if(!count)box.append(h('small','formQuestHint',w.noQuest+' · '+w.goto));root.prepend(box);
}
function name(){return words().heart}
window.FormQuestUI={detail,shop,tasks,name,heartPath:HEART,formPath:FORM};
})();
;

;/* city.js */
'use strict';
const $=id=>document.getElementById(id),view=$('view'),drawer=$('drawer'),body=$('panelBody'),C=CityState;
const lsKey='mengbeast-city-v2-state';const nicknameKey='mengbeast-player-name-v1';let playerNickname='';try{playerNickname=(localStorage.getItem(nicknameKey)||'').trim().slice(0,18)}catch(e){}let data=C.fresh(),lang='en',opened=null,filter='all',qualityFilter=null,ownedOnly=false,codexEntry='tribes',questTab='daily',rankTab=0,drag=null,swipe=false,toastTimer=0,battling=false;
try{data=C.loadPersisted(localStorage,lsKey);const val=localStorage.getItem('city-lang');if(['en','zh','ja','ko'].includes(val))lang=val}catch(e){}
// One-time holiday playtest pack: available to existing and new local saves.
const giftKey='mengbeast-holiday-gift-20261225-v1';let receivedTrialGift=false;
try{const already=localStorage.getItem(giftKey)==='1';if(already&&!data.trialGift20261225){data.trialGift20261225=true;C.persist(localStorage,lsKey,data)}else if(!already){receivedTrialGift=C.applyTrialGift(data);C.persist(localStorage,lsKey,data);localStorage.setItem(giftKey,'1')}}catch(e){if(!data.trialGift20261225)receivedTrialGift=C.applyTrialGift(data)}
const texts={
en:{title:'Starseed City',left:'West',center:'Center',right:'East',hint:'Swipe to explore',language:'Language',mini:'Mini map',close:'Close',prototype:'CITY PROTOTYPE · LOCAL SAVE',level:'Lv.',coins:'Leaves',rank:'Five Realm Stones',egg:'Egg House',roam:'Wandering',shop:'Starstone Shop',codex:'Five Tribes',rankDesc:'Rankings will connect to the live multiplayer server. The current screen shows your local trial data only.',power:'Power',levels:'Level',collection:'Collection',rankNone:'Online ranks are not connected',you:'Your trial record',eggDesc:'Explore the egg house for rare creature eggs. Free demo search, 10% exceptional egg chance. No purchases or real currency.',search:'Search for an egg',normal:'Ordinary egg',rare:'Exceptional egg',hatch:'Hatch',found:'Found',new:'New creature unlocked',dup:'Already collected',noEgg:'No egg of this kind',roamDesc:'Challenge a sample monster to level up, or start idle exploration. The trial saves on this device.',fight:'Challenge monster',fighting:'Fighting…',idleStart:'Start idle exploration',idleStop:'Stop idle exploration',idleOn:'Idle exploration running',idleOff:'Idle exploration off',idleRate:'+2 XP and +1 leaf every 5s; capped at 8h per offline period.',xp:'Experience',wins:'Wins',reward:'Victory! +20 XP and +12 leaves',shopDesc:'Buy gems with earned trial leaves. Current gems are inventory items only; skill and equipment links come later.',buy:'Buy',owned:'Owned',insufficient:'Not enough leaves',purchased:'Gem purchased',codexDesc:'All 80 creatures in three species classes. Owned are in color; others remain gray.',all:'All',forest:'Forest · Wood',water:'Water',fire:'Fire & Rock',sky:'Sky',fantasy:'Fantasy',unowned:'Not owned',ruby:'Ember ruby',jade:'Forest jade',pearl:'Bubble pearl',amber:'Sun amber',amethyst:'Dream amethyst',no:'No.',notConnected:'Local prototype; no online battle or actual transactions.',profile:'Trial progress'},
zh:{title:'星种城',left:'西城',center:'中央',right:'东城',hint:'左右滑动探索主城',language:'语言',mini:'小地图',close:'关闭',prototype:'主城样品 · 本机存档',level:'等级',coins:'星叶',rank:'五界碑',egg:'蛋屋',roam:'游离',shop:'星石店铺',codex:'五族',rankDesc:'五界碑用于查看排行榜。正式联网后可显示全服玩家排名，目前只展示本机试玩成绩。',power:'战力',levels:'等级',collection:'收藏',rankNone:'全服排行榜尚未联网',you:'我的试玩记录',eggDesc:'免费探索蛋屋，有机会找到极品蛋。样品设定为10%极品概率，无真实付费。',search:'探索蛋屋',normal:'普通蛋',rare:'极品蛋',hatch:'孵化',found:'发现',new:'新萌兽已解锁',dup:'已经收录',noEgg:'没有这种蛋',roamDesc:'这里可以挑战样品小怪、获取经验升级，也可以开启挂机探索。本机保存试玩进度。',fight:'挑战小怪',fighting:'战斗中…',idleStart:'开始挂机',idleStop:'结束挂机',idleOn:'挂机探索中',idleOff:'挂机未开启',idleRate:'每5秒获得2经验、1星叶；离线单次最多累计8小时。',xp:'经验',wins:'胜场',reward:'战斗胜利！+20经验、+12星叶',shopDesc:'使用通过游离获得的试玩星叶购买宝石。目前只记录宝石库存，装备镶嵌后续开发。',buy:'购买',owned:'已拥有',insufficient:'星叶不足',purchased:'已购买宝石',codexDesc:'五族共80只萌兽：原生传说系、普通怪、精英怪。已拥有显示彩色，未拥有显示灰色。',all:'全部',forest:'森林系·木',water:'水泽系',fire:'火岩系',sky:'天空系',fantasy:'奇幻系',unowned:'未拥有',ruby:'暖焰红宝石',jade:'森林绿宝石',pearl:'泡泡珍珠',amber:'暖阳琥珀',amethyst:'梦境紫晶',no:'编号',notConnected:'本机样品，未连接线上战斗或真实交易。',profile:'试玩进度'},
ja:{title:'星種の街',left:'西側',center:'中央',right:'東側',hint:'左右にスワイプして探索',language:'言語',mini:'ミニマップ',close:'閉じる',prototype:'街の試作 · ローカル保存',level:'Lv.',coins:'星葉',rank:'五界の石碑',egg:'卵の家',roam:'放浪',shop:'星石店',codex:'五種族',rankDesc:'オンラインランキングは今後接続予定。現在は端末の試遊記録のみです。',power:'戦力',levels:'レベル',collection:'収集',rankNone:'オンライン未接続',you:'自分の試遊記録',eggDesc:'無料探索で卵を発見。試作では特別な卵の確率10%。実際の購入はありません。',search:'卵を探す',normal:'普通の卵',rare:'特別な卵',hatch:'孵化',found:'発見',new:'新しい仲間を獲得',dup:'登録済み',noEgg:'卵がありません',roamDesc:'試作の敵を倒して経験値を獲得。放置探索も利用できます。',fight:'敵に挑戦',fighting:'戦闘中…',idleStart:'放置探索を開始',idleStop:'放置探索を停止',idleOn:'放置探索中',idleOff:'放置探索停止中',idleRate:'5秒ごとに経験値2・星葉1。オフライン1回最大8時間。',xp:'経験値',wins:'勝利数',reward:'勝利！経験値+20・星葉+12',shopDesc:'試遊中に得た星葉で宝石を購入。装備機能は今後追加。',buy:'購入',owned:'所持',insufficient:'星葉不足',purchased:'宝石を購入',codexDesc:'全80種。所持はカラー、未所持はグレー。',all:'すべて',forest:'森・木',water:'水',fire:'火岩',sky:'空',fantasy:'幻',unowned:'未所持',ruby:'炎のルビー',jade:'森の翡翠',pearl:'泡の真珠',amber:'太陽の琥珀',amethyst:'夢の紫水晶',no:'No.',notConnected:'ローカル試作。オンライン戦闘・実際の取引なし。',profile:'試遊進行'},
ko:{title:'별씨앗 도시',left:'서쪽',center:'중앙',right:'동쪽',hint:'좌우로 밀어 탐험',language:'언어',mini:'미니맵',close:'닫기',prototype:'도시 시제품 · 기기 저장',level:'Lv.',coins:'별잎',rank:'오계 비석',egg:'알의 집',roam:'방랑',shop:'별보석 상점',codex:'다섯 종족',rankDesc:'온라인 순위는 추후 연결됩니다. 현재 기기의 체험 기록입니다.',power:'전투력',levels:'레벨',collection:'수집',rankNone:'온라인 순위 미연결',you:'내 체험 기록',eggDesc:'무료 탐험으로 알을 찾습니다. 시제품의 특별한 알 확률 10%. 실제 결제 없음.',search:'알 찾기',normal:'일반 알',rare:'특별한 알',hatch:'부화',found:'발견',new:'새 캐릭터 해제',dup:'이미 등록됨',noEgg:'알이 없습니다',roamDesc:'체험 몬스터를 상대하고 경험치를 얻거나 자동 탐험을 시작합니다.',fight:'몬스터 도전',fighting:'전투 중…',idleStart:'자동 탐험 시작',idleStop:'자동 탐험 중지',idleOn:'자동 탐험 중',idleOff:'자동 탐험 꺼짐',idleRate:'5초마다 경험치2·별잎1. 오프라인 1회 최대 8시간.',xp:'경험치',wins:'승리',reward:'승리! 경험치+20·별잎+12',shopDesc:'획득한 체험 별잎으로 보석을 구매합니다. 장비 기능은 추후 추가.',buy:'구매',owned:'보유',insufficient:'별잎 부족',purchased:'보석 구매 완료',codexDesc:'총 80종. 보유는 컬러, 미보유는 회색.',all:'전체',forest:'숲·나무',water:'물',fire:'불과 돌',sky:'하늘',fantasy:'환상',unowned:'미보유',ruby:'불꽃 루비',jade:'숲의 비취',pearl:'거품 진주',amber:'태양 호박',amethyst:'꿈의 자수정',no:'No.',notConnected:'로컬 시제품. 온라인 전투 및 실제 거래 없음.',profile:'체험 진행'}
};
const profileText={
 en:{player:'Player',profileTitle:'Player profile',appearance:'Appearance',appearanceDesc:'Choose any creature you own. Your selected appearance is saved on this device.',current:'Current',use:'Use',selectedAppearance:'Appearance updated',noOwned:'No owned creatures yet.'},
 zh:{player:'玩家',profileTitle:'个人资料',appearance:'我的外形',appearanceDesc:'只可以使用自己已拥有的萌兽。点击选择后即保存外形。',current:'当前',use:'使用',selectedAppearance:'外形已更换',noOwned:'暂时没有已拥有的萌兽。'},
 ja:{player:'プレイヤー',profileTitle:'プロフィール',appearance:'外見',appearanceDesc:'所持している仲間のみ選べます。選択は端末に保存されます。',current:'使用中',use:'使う',selectedAppearance:'外見を変更しました',noOwned:'所持している仲間がいません。'},
 ko:{player:'플레이어',profileTitle:'플레이어 프로필',appearance:'외형',appearanceDesc:'보유한 캐릭터만 선택할 수 있습니다. 선택은 기기에 저장됩니다.',current:'사용 중',use:'사용',selectedAppearance:'외형 변경 완료',noOwned:'보유 캐릭터가 없습니다.'}
};
const sceneWords={en:{day:'Day',night:'Night'},zh:{day:'白天',night:'夜晚'},ja:{day:'昼',night:'夜'},ko:{day:'낮',night:'밤'}};
const counterWords={
 en:{attributeGuide:'Classes & attributes',counter:'Affinity chart',skills:'Skills',backCodex:'Back to Five Tribes',counterNote:'Arrows point from the stronger tribe to the tribe it counters. Damage modifiers will be tuned separately.',woodType:'Wood'},
 zh:{attributeGuide:'职业与属性系统',counter:'相克图谱',skills:'技能',backCodex:'返回五族',counterNote:'箭头由克制方指向被克制方。伤害倍率另行平衡。',woodType:'木属性'},
 ja:{attributeGuide:'職業と属性システム',counter:'属性相克図',skills:'技',backCodex:'五種族へ戻る',counterNote:'矢印は有利な種族から不利な種族へ。倍率は別途調整します。',woodType:'木属性'},
 ko:{attributeGuide:'직업과 능력치 시스템',counter:'속성 상성도',skills:'스킬',backCodex:'다섯 종족으로 돌아가기',counterNote:'화살표는 강한 종족에서 약한 종족으로 향합니다. 피해 배율은 추후 조정합니다.',woodType:'나무 속성'}};
const qualityNames={en:['Common','Fine','Elite','Legendary'],zh:['普通','优秀','精英','传说'],ja:['普通','優秀','精鋭','伝説'],ko:['일반','우수','정예','전설']},qualityKeys=['common','fine','elite','legendary'];
function petView(id,key=C.primaryIndividual(id)){return C.individualView(data,id,key)||data}
function petNumber(id,key){const keys=C.individualKeys(data,id),n=keys.indexOf(key);return n<0?1:n+1}
function petMark(id,key){return C.individualKeys(data,id).length>1?' · '+({zh:'个体',en:'Pet',ja:'個体',ko:'개체'}[lang]||'Pet')+' '+petNumber(id,key):''}
function qualityOf(id,key){return qualityKeys[C.qualityIndex(petView(id,key),id)]}
function qualityName(q){return qualityNames[lang][qualityKeys.indexOf(q)]}
function codexGlyph(key){
 const frame=(inside)=>'<svg viewBox="0 0 36 36" aria-hidden="true" focusable="false" class="codexGlyph" xmlns="http://www.w3.org/2000/svg">'+inside+'</svg>';
 const gem='<path d="M18 3 29 12 28 24 18 33 8 24 7 12Z" fill="var(--gem-tone)" stroke="var(--gem-edge)" stroke-width="1.6" stroke-linejoin="round"/><path d="m18 3 5.5 9L18 21l-5.5-9Z" fill="#fff5ce" opacity=".56"/><path d="m7 12 5.5 0L18 21 8 24Z" fill="#fff" opacity=".24"/><path d="m29 12-5.5 0L18 21 28 24Z" fill="var(--gem-edge)" opacity=".25"/><path d="m18 21-10 3 10 9 10-9Z" fill="var(--gem-edge)" opacity=".17"/><path d="m10 12 3-2M16 7l2-1" fill="none" stroke="#fffdf4" stroke-width="1.5" stroke-linecap="round" opacity=".9"/>';
 if(['common','fine','elite','legendary'].includes(key))return frame(gem);
 const shapes={
 forest:'<path d="M29 7C13 7 5 15 8 24c7 7 19 2 21-17Z" fill="#8dae60" stroke="#536b40" stroke-width="1.6"/><path d="M8 29 24 12M13 22l1-6m4 1 6-1" stroke="#f3ebbd" stroke-width="1.7" fill="none" stroke-linecap="round"/>',
 water:'<path d="M18 4C14 11 8 16 8 22a10 10 0 0 0 20 0C28 16 22 11 18 4Z" fill="#7bc7d4" stroke="#427c91" stroke-width="1.6"/><path d="M13 20c-2 4 1 6 4 7M22 14l3 4" stroke="#ecfbf4" stroke-width="2" stroke-linecap="round" fill="none"/>',
 fire:'<path d="M19 3c2 9 10 11 10 20a11 11 0 0 1-22 0c0-6 5-9 6-15 1 4 3 5 4 6 2-3 3-7 2-11Z" fill="#e68e55" stroke="#a65e3e" stroke-width="1.6"/><path d="M18 17c4 5 5 8 2 11-5 2-8-3-2-11Z" fill="#ffe09a"/>',
 sky:'<path d="M10 27C2 27 3 16 10 16c1-8 12-11 16-2 8 0 10 13 1 13Z" fill="#d7dff2" stroke="#778eb7" stroke-width="1.6"/><path d="M10 18c2-5 8-6 11-3" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>',
 fantasy:'<path d="M22 5a13 13 0 1 0 9 22A13 13 0 0 1 22 5Z" fill="#b695cf" stroke="#876baf" stroke-width="1.6"/><path d="m25 10 2 4 4 1-4 2-2 4-1-4-4-2 4-1Z" fill="#f8df96" stroke="#c5a566" stroke-width=".7"/>',
 sacred:'<circle cx="18" cy="18" r="13" fill="#faf0d5" stroke="#a68c57" stroke-width="1.6"/><path d="M18 5a13 13 0 0 1 0 26z" fill="#4b465b"/><path d="m18 8 2.6 7.4 7.4 2.6-7.4 2.6L18 28l-2.6-7.4L8 18l7.4-2.6Z" fill="#fff7dc" stroke="#b8a373" stroke-width=".9"/><path d="M18 8v20l-2.6-7.4L8 18l7.4-2.6Z" fill="#a995c5" opacity=".55"/>',
 divine:'<circle cx="18" cy="18" r="12" fill="#fff9db" stroke="#c1a36a" stroke-width="1.6"/><path d="m18 5 3 10 10 3-10 3-3 10-3-10-10-3 10-3Z" fill="#fffef0" stroke="#d9bc74" stroke-width="1.1"/>',
 demon:'<circle cx="18" cy="18" r="12" fill="#40384d" stroke="#8d78aa" stroke-width="1.6"/><path d="m18 5 3 10 10 3-10 3-3 10-3-10-10-3 10-3Z" fill="#9d7fc8" stroke="#d9c0e5" stroke-width="1.1"/>',
 all:'<rect x="5" y="5" width="11" height="11" rx="3" fill="#b5c88d" stroke="#73855d"/><rect x="20" y="5" width="11" height="11" rx="3" fill="#92c5d0" stroke="#7094a0"/><rect x="5" y="20" width="11" height="11" rx="3" fill="#e3be80" stroke="#a88955"/><rect x="20" y="20" width="11" height="11" rx="3" fill="#c4a5d7" stroke="#967ca8"/><path d="M8 9h4m11 0h4M8 24h4m11 0h4" stroke="#fff6d9" stroke-linecap="round" stroke-width="1.6"/>',
 owned:'<path d="M13 10V8a5 5 0 0 1 10 0v2" fill="none" stroke="#7a5f3d" stroke-width="2"/><rect x="6" y="10" width="24" height="22" rx="6" fill="#d5b97d" stroke="#91764d" stroke-width="1.6"/><path d="M10 14h16v7H10z" fill="#ebd3a1" stroke="#9e8254"/><rect x="14" y="19" width="8" height="6" rx="2" fill="#80955a" stroke="#627641"/><path d="m16 22 1.5 1.5 3-4" stroke="#fffae3" stroke-width="1.8" fill="none" stroke-linecap="round"/>',
 counter:'<circle cx="18" cy="18" r="11" fill="#f2e5bb" stroke="#997c4c" stroke-width="1.5"/><path d="M18 5 30 14 25 28 11 28 6 14Z" fill="none" stroke="#bca269" stroke-width="1.5" stroke-linejoin="round"/><circle cx="18" cy="5" r="4" fill="#91b06d" stroke="#71894e"/><circle cx="30" cy="14" r="4" fill="#7ec3d0" stroke="#538b99"/><circle cx="25" cy="28" r="4" fill="#e59559" stroke="#b27944"/><circle cx="11" cy="28" r="4" fill="#b79ad7" stroke="#9073ad"/><circle cx="6" cy="14" r="4" fill="#c1d4e7" stroke="#879db9"/><path d="m18 11 2 5 5 2-5 2-2 5-2-5-5-2 5-2Z" fill="#d4ae65"/>',
 attributes:'<path d="m18 3 8 10-8 15-8-15Z" fill="#94c5c7" stroke="#628d91" stroke-width="1.4"/><path d="m18 3 3 10-3 15-3-15Z" fill="#e9f3db"/><path d="M6 18h5v12H6zm20 3h5v9h-5z" fill="#d8b87c" stroke="#a88a57"/><path d="M5 32h27" stroke="#907855" stroke-width="1.5" stroke-linecap="round"/>'
 };
 return frame(shapes[key]||shapes.all)
}
function codexIconContent(key,label){return '<span class="codexIconArt">'+codexGlyph(key)+'</span><small class="codexIconLabel">'+label+'</small>'}
function iconFilterAttrs(label){return ' title="'+label+'" aria-label="'+label+'"'}
function qualityLegend(){return '<div class="qualityLegend codexQualityIcons" role="group" aria-label="'+({zh:'品质筛选',en:'Quality filter',ja:'品質フィルター',ko:'품질 필터'})[lang]+'">'+qualityKeys.map(q=>'<button type="button" class="qualityChip codexIconBtn q-'+q+'" data-quality-filter="'+q+'" aria-pressed="'+(qualityFilter===q)+'"'+iconFilterAttrs(qualityName(q))+'>'+codexIconContent(q,qualityName(q))+'</button>').join('')+'</div>'}
function legendaryCardFx(){const points=[[13,15,12],[84,12,10],[5,37,9],[92,32,13],[9,63,14],[86,59,9],[17,77,11],[91,79,12],[43,10,7],[65,81,8],[7,90,7],[95,51,7]];return '<span class="legendCardFx" aria-hidden="true"><i class="legendCardSweep"></i>'+points.map(([x,y,size],i)=>'<i class="legendCardStar" style="--x:'+x+'%;--y:'+y+'%;--sz:'+size+'px;--delay:'+(-i*.37).toFixed(2)+'s;--duration:'+(2.1+(i%4)*.26).toFixed(2)+'s"></i>').join('')+'</span>'}
const qualityFilterText={zh:['仅显示已拥有的','该品质没有已拥有萌兽'],en:['Owned quality','No owned creatures of this quality'],ja:['所持品質','この品質の所持キャラなし'],ko:['보유 품질','이 품질에 보유 몬스터 없음']};

const questWords={"zh": {"title": "任务委托", "daily": "每日任务", "journey": "历程任务", "left": "每日", "right": "历程", "claim": "领取", "claimed": "已领取", "incomplete": "未完成", "done": "可领取", "points": "普通积分", "special": "特殊积分", "reset": "每日当地时间0点重置。历程任务永久保存。", "note": "奖励为试玩数值，正式经济后续平衡。", "reward": "任务奖励", "dailyWin": "森林试炼", "dailySearch": "探寻蛋屋", "dailyHatch": "新生伙伴", "dailyIdle": "悠闲游离", "dailyFull": "今日圆满", "chapterOne": "初探星种城", "chapterTwo": "守护五族", "chapterThree": "跨越山谷", "collectionMaster": "万物图鉴", "wins": "赢得挑战", "search": "探索蛋屋", "hatch": "完成开蛋", "idle": "挂机探索（分钟）", "dailyDone": "完成四项每日任务", "stage": "通关进度", "owned": "收藏萌兽", "totalWins": "累计挑战胜利", "legendary": "收藏传说"}, "en": {"title": "Quest Journal", "daily": "Daily quests", "journey": "Adventure quests", "left": "Daily", "right": "Saga", "claim": "Claim", "claimed": "Claimed", "incomplete": "In progress", "done": "Ready", "points": "Exchange points", "special": "Special points", "reset": "Daily quests reset at local midnight. Adventure quests remain.", "note": "Trial rewards; final economy will be balanced later.", "reward": "Reward", "dailyWin": "Forest trial", "dailySearch": "Search the Egg House", "dailyHatch": "New companion", "dailyIdle": "Wandering time", "dailyFull": "Daily harmony", "chapterOne": "First adventure", "chapterTwo": "Five Tribes guardian", "chapterThree": "Beyond the valley", "collectionMaster": "Master collector", "wins": "Win challenges", "search": "Explore Egg House", "hatch": "Hatch eggs", "idle": "Idle exploration (min)", "dailyDone": "Complete daily tasks", "stage": "Stage cleared", "owned": "Creatures owned", "totalWins": "Total wins", "legendary": "Legendary creatures"}, "ja": {"title": "依頼帳", "daily": "毎日の依頼", "journey": "旅の依頼", "left": "日課", "right": "旅路", "claim": "受取", "claimed": "受取済", "incomplete": "進行中", "done": "受取可", "points": "通常点", "special": "特別点", "reset": "日課は現地0時更新。旅の依頼は保持。", "note": "試遊報酬・正式経済は調整予定。", "reward": "報酬", "dailyWin": "森の試練", "dailySearch": "卵の家探索", "dailyHatch": "新しい仲間", "dailyIdle": "のんびり探索", "dailyFull": "日課達成", "chapterOne": "星種街の旅", "chapterTwo": "五種族の守護", "chapterThree": "谷を越えて", "collectionMaster": "図鑑の達人", "wins": "挑戦勝利", "search": "卵の家探索", "hatch": "孵化完了", "idle": "放置探索（分）", "dailyDone": "日課達成数", "stage": "クリア段階", "owned": "所持獣", "totalWins": "累計勝利", "legendary": "伝説獣"}, "ko": {"title": "임무 일지", "daily": "일일 임무", "journey": "여정 임무", "left": "일일", "right": "여정", "claim": "받기", "claimed": "수령 완료", "incomplete": "진행 중", "done": "수령 가능", "points": "일반 점수", "special": "특별 점수", "reset": "일일 임무는 현지 자정에 초기화. 여정 임무 유지.", "note": "체험 보상 · 정식 경제는 추후 조정.", "reward": "보상", "dailyWin": "숲의 시련", "dailySearch": "알의 집 탐험", "dailyHatch": "새 친구", "dailyIdle": "여유로운 탐험", "dailyFull": "일일 완료", "chapterOne": "별씨앗 첫 여행", "chapterTwo": "다섯 종족 수호", "chapterThree": "계곡 너머", "collectionMaster": "도감의 달인", "wins": "도전 승리", "search": "알의 집 탐험", "hatch": "알 부화", "idle": "자동 탐험 (분)", "dailyDone": "일일 임무 완료", "stage": "스테이지 클리어", "owned": "보유 몬스터", "totalWins": "누적 승리", "legendary": "전설 몬스터"}};
const T=k=>(k==='tasks'?questWords[lang].title:null)||counterWords[lang][k]||sceneWords[lang][k]||profileText[lang][k]||texts[lang][k]||k;
let isNight=false;try{isNight=localStorage.getItem('city-night')==='1'}catch(e){}
function updateScene(){ $('world').classList.toggle('night',isNight);$('dayToggle').setAttribute('aria-pressed',String(isNight));$('dayToggle').textContent=isNight?'☾':'☀';$('dayToggle').title=T(isNight?'night':'day');$('dayToggle').setAttribute('aria-label',T(isNight?'night':'day'));document.body.dataset.scene=isNight?'night':'day';try{localStorage.setItem('city-night',isNight?'1':'0')}catch(e){} }
$('dayToggle').onclick=()=>{isNight=!isNight;updateScene()};
const places=[{key:'rank',x:17,y:33},{key:'roam',x:53.5,y:33},{key:'explore',x:84,y:34},{key:'egg',x:17,y:88},{key:'shop',x:84,y:88}],tribes=['forest','water','fire','sky','fantasy'];
const gemColors={ruby:'#c86648',jade:'#789b5d',pearl:'#8dbfc9',amber:'#cb9a42',amethyst:'#9679ac'};
function save(){try{C.persist(localStorage,lsKey,data)}catch(e){}}
const sacredFeature=()=>C.FEATURES?.sacred===true,activeAppearanceOwned=d=>C.appearanceOwned(d).filter(id=>sacredFeature()||!C.specialSpecies(id)),visibleSpeciesTotal=()=>C.ALL.length+(sacredFeature()?C.SPECIAL_SPECIES.length:0);
function displayRepresentative(){const rep=window.OrbProfile?.displayRepresentative?.(data);if(rep)return rep;const ids=activeAppearanceOwned(data),id=ids.includes(data.appearance)?data.appearance:ids.find(C.combatReady)||ids[0]||null;return {id,key:id===data.appearance?C.appearanceKey(data):id==null?null:C.primaryIndividual(id)}}
function playerName(){const id=displayRepresentative().id;return playerNickname||T('player')+(id?' #'+id:'')}
function header(){refreshTaskBadge();if(window.Journey)window.Journey.refreshStats(); $('level').textContent=T('level')+' '+C.lv(data);$('coins').textContent=data.coins;const rep=displayRepresentative(),id=rep.id,key=rep.key;if(window.OrbProfile)OrbProfile.update(id,id&&(C.activePureForm(data,id,key)?.id||C.activeForm(petView(id,key),id)?.id));else{const a=$('headAvatar');a.style.cssText=id?portraitStyle(id,key):'';}$('title').textContent=playerName();$('profileButton').setAttribute('aria-label',T('profileTitle'))}
function notify(message){$('toast').textContent=message;$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,2300)}
function row(label,value){return '<div class="row"><strong>'+label+'</strong><span>'+value+'</span></div>'}
function stat(label,value){return '<div class="stat"><b>'+value+'</b>'+label+'</div>'}
function action(id,label,secondary=false,disabled=false){return '<button class="action'+(secondary?' secondary':'')+'" id="'+id+'" '+(disabled?'disabled':'')+'>'+label+'</button>'}
function portraitStyle(id,key,still=false){if(id===47)return "background-image:url(assets/wind47/front-434.webp?v=101-front434);background-position:center;background-size:contain";if(C.activePureForm(data,id,key||C.primaryIndividual(id)))return 'background-image:url('+window.FormQuestUI.formPath+');background-position:center;background-size:contain';return 'background-image:url('+(C.activeForm(petView(id,key),id)?'assets/forms/25/'+(still||matchMedia('(prefers-reduced-motion: reduce)').matches?'front.webp':'front-idle.webp')+'?v=85':sacredStaticViews(id)?specialIdleArt(id,'front'):'assets/portraits/'+id+'.png?v=56')+');background-position:center;background-size:contain'}
const creatureName=id=>C.specialSpecies(id)?C.specialSpeciesName(id,lang):CreatureNames.name(id,lang);
function portrait(id,key,still=false){return '<div class="portrait" style="'+portraitStyle(id,key,still)+'"></div>'}
function profilePanel(){stopCodex26();const owned=activeAppearanceOwned(data).sort((a,b)=>a-b),rep=displayRepresentative(),id=rep.id,repKey=rep.key,instances=owned.flatMap(n=>C.individualKeys(data,n).map(key=>({n,key})));body.innerHTML='<div class="profilePreview">'+(id?'<div class="profileLarge" data-id="'+id+'" data-pet-key="'+repKey+'">'+portrait(id,repKey)+'</div>':'')+'<div class="profileInfo"><strong>'+T('appearance')+(id?' · '+creatureName(id)+' #'+id:'')+'</strong><p>'+T('level')+' '+C.lv(data)+' · '+T('coins')+' '+data.coins+'</p><small>'+T('collection')+' '+owned.length+'/'+visibleSpeciesTotal()+'</small></div></div><p>'+T('appearanceDesc')+'</p><div class="roster appearanceRoster">'+(owned.length?instances.map(({n,key})=>'<article tabindex="0" class="card unlocked appearanceCard q-'+(C.specialSpecies(n)?'sacred':qualityOf(n,key))+' '+(n===id&&key===repKey?'chosen':'')+'" data-appearance="'+n+'" data-pet-key="'+key+'" aria-selected="'+(n===id&&key===repKey)+'" aria-label="'+T('use')+' '+creatureName(n)+' #'+n+'">'+portrait(n,key)+(qualityOf(n,key)==='legendary'?legendaryCardFx():'')+'<span class="qualityBadge">'+(C.specialSpecies(n)?specialWords()[C.specialSpecies(n).tribe]:visibleQualityName(n,key))+'</span>'+(n===id&&key===repKey?'<span class="ownedBadge">✓ '+T('current')+'</span>':'')+'<div class="cardBottom"><b class="creatureName">'+creatureName(n)+'</b><small>#'+n+petMark(n,key)+' · '+(C.specialSpecies(n)?specialWords()[C.specialSpecies(n).tribe]:T(tribes[C.tribeIndex(n)]))+'</small></div></article>').join(''):'<p>'+T('noOwned')+'</p>')+'</div>';body.querySelectorAll('[data-appearance]').forEach(b=>{b.onclick=()=>{const n=Number(b.dataset.appearance);if(C.setAppearance(data,n,b.dataset.petKey)){save();header();profilePanel();notify(T('selectedAppearance')+' · #'+n);if(n===25||n===26||n===27)playCodex26(body.querySelector('[data-appearance="'+n+'"]'))}};b.onkeydown=e=>{if(e.target===b&&(e.key==="Enter"||e.key===" ")){e.preventDefault();b.click()}};appendPetActions(b,Number(b.dataset.appearance))});const big=body.querySelector('.profileLarge[data-id="25"],.profileLarge[data-id="26"],.profileLarge[data-id="27"]');if(big){big.style.cursor='pointer';big.tabIndex=0;big.onclick=()=>playCodex26(big);big.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();playCodex26(big)}}};const sacredLook=sacredStaticViews(id)?body.querySelector('.profileLarge'):null;if(sacredLook){sacredLook.style.cursor='pointer';sacredLook.tabIndex=0;sacredLook.setAttribute('role','button');sacredLook.onclick=()=>openSpecialPreview(id);sacredLook.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();sacredLook.click()}}};if(window.RealmStones){const row=document.createElement('div');row.className='nicknameRow';row.innerHTML='<label for="playerNickname"></label><input id="playerNickname" maxlength="18"><button type="button" class="action secondary"></button>';row.querySelector('label').textContent=RealmStones.word(8);row.querySelector('input').value=playerNickname;row.querySelector('input').placeholder=playerName();row.querySelector('button').textContent=RealmStones.word(9);row.querySelector('button').onclick=()=>{playerNickname=row.querySelector('input').value.trim().slice(0,18);try{localStorage.setItem(nicknameKey,playerNickname)}catch(e){}header();RealmStones.refresh();notify(RealmStones.word(9)+' ✓')};body.prepend(row)}window.CityParty?.mount(body)}

function rankPanel(){let vals=[data.owned.length*100+C.lv(data)*50,C.lv(data),data.owned.length+'/'+visibleSpeciesTotal()];
 body.innerHTML='<p>'+T('rankDesc')+'</p><div class="tabs">'+['power','levels','collection'].map((k,i)=>'<button class="tab" data-rank="'+i+'" aria-pressed="'+(rankTab===i)+'">'+T(k)+'</button>').join('')+'</div><div class="row"><strong>— · '+T('you')+'</strong><b>'+vals[rankTab]+'</b></div><p class="note">'+T('rankNone')+'</p>';
 body.querySelectorAll('[data-rank]').forEach(b=>b.onclick=()=>{rankTab=Number(b.dataset.rank);rankPanel()});
 if(window.RealmStones){
  const section=document.createElement('section'),tabs=document.createElement('div');tabs.className='realmRankTabs';section.append(tabs);const rec=document.createElement('div');rec.className='realmRankRecord';section.append(rec);
  function display(k){const v=RealmStones.entry(k);rec.replaceChildren();const im=document.createElement('img');im.src='assets/portraits/'+v.id+'.png?v=56';im.alt=v.name;const info=document.createElement('div'),nm=document.createElement('b'),desc=document.createElement('small');nm.textContent=v.owner;desc.textContent=v.mode+' · '+v.name;info.append(nm,desc);rec.append(im,info);const btn=document.createElement('button');btn.className='action secondary';btn.textContent=RealmStones.word(tribes.indexOf(k))+' ›';btn.onclick=()=>{close();pan(0,true);setTimeout(()=>RealmStones.select(k),330)};rec.append(btn)}
  for(const k of tribes){const b=document.createElement('button');b.className='tab';b.textContent=RealmStones.word(tribes.indexOf(k));b.onclick=()=>{tabs.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed','false'));b.setAttribute('aria-pressed','true');display(k)};tabs.append(b)}
  const initial=RealmStones.selected()||'forest';tabs.children[tribes.indexOf(initial)]?.click();body.prepend(section);
 }

}
const eggWords={"en": {"normal": "Common egg", "rare": "Elite egg", "legendary": "Legendary egg", "p1": "80% Common · 20% Fine", "p2": "90% Elite · 10% Legendary", "p3": "100% Legendary", "special": "Special exchange points only · Coming later", "demo": "Free hatch test · Exchange prices not set", "open": "Hatch", "opening": "Hatching…", "obtained": "Hatched!", "return": "Back to Egg House", "upgraded": "Higher quality recorded", "duplicate": "Duplicate · best quality retained", "new": "New creature"}, "zh": {"normal": "普通蛋", "rare": "极品蛋（精英）", "legendary": "传说蛋", "p1": "80% 普通 · 20% 优秀", "p2": "90% 精英 · 10% 传说", "p3": "100% 传说", "special": "仅特殊积分兑换 · 尚未开放", "demo": "免费孵化测试 · 兑换价格暂未设定", "open": "孵化", "opening": "正在孵化…", "obtained": "孵化成功！", "return": "返回蛋屋", "upgraded": "记录更高品质", "duplicate": "重复获得 · 保留最高品质", "new": "新萌兽"}, "ja": {"normal": "普通の卵", "rare": "精鋭の卵", "legendary": "伝説の卵", "p1": "普通80%・優秀20%", "p2": "精鋭90%・伝説10%", "p3": "伝説100%", "special": "特別点のみ・後日解放", "demo": "無料孵化テスト・価格未定", "open": "孵化", "opening": "孵化中…", "obtained": "孵化成功！", "return": "卵の家へ", "upgraded": "品質を更新", "duplicate": "重複・最高品質を保持", "new": "新しい仲間"}, "ko": {"normal": "일반 알", "rare": "정예 알", "legendary": "전설 알", "p1": "일반 80% · 우수 20%", "p2": "정예 90% · 전설 10%", "p3": "전설 100%", "special": "특별 점수 전용 · 추후 개방", "demo": "무료 부화 테스트 · 가격 미정", "open": "부화", "opening": "부화 중…", "obtained": "부화 성공!", "return": "알의 집으로", "upgraded": "높은 품질 기록", "duplicate": "중복 · 최고 품질 유지", "new": "새로운 몬스터"}};

const timingWords={"en": ["Incubate", "Open egg", "Incubating", "Ready", "5 min", "30 min", "2 hours", "Speed up", "Preview legendary effect", "Legendary awakened!", "Effect preview only · no reward", "Timer continues offline. One incubation slot per egg tier."], "zh": ["开始孵化", "开蛋", "孵化中", "孵化完成", "5分钟", "30分钟", "2小时", "积分加速", "预览传说特效", "传说降临！", "仅特效预览 · 不获得角色", "离线继续计时，每档蛋有一个独立孵化位。"], "ja": ["孵化開始", "卵を開く", "孵化中", "準備完了", "5分", "30分", "2時間", "点数で短縮", "伝説演出プレビュー", "伝説降臨！", "演出のみ・報酬なし", "オフラインでも進行。各等級1枠。"], "ko": ["부화 시작", "알 열기", "부화 중", "완료", "5분", "30분", "2시간", "점수 가속", "전설 효과 미리보기", "전설 강림!", "효과 미리보기 · 보상 없음", "오프라인에도 진행되며 등급별 한 슬롯."]},OWNER_EGG_TEST=false;

const pointsWords={en:['Exchange points','Special points',' point(s)','1 exchange point per remaining minute; round up.','Earn points from quests.'],zh:['普通兑换积分','特殊积分','点','每剩余1分钟消耗1普通积分，不足1分钟按1点。','完成任务可获得积分。'],ja:['通常交換点','特別点','点','残り1分につき1点、切り上げ。','依頼で点数を獲得。'],ko:['일반 교환 점수','특별 점수','점','남은 1분당 1점, 올림.','임무로 점수 획득.']};
let hatchSeq=0;
const timeLabel=(ms)=>{let n=Math.max(0,Math.ceil(ms/1000));return Math.floor(n/3600).toString().padStart(2,'0')+':'+Math.floor(n%3600/60).toString().padStart(2,'0')+':'+(n%60).toString().padStart(2,'0')};
function oddsBar(k){return '<div class="oddsBar" aria-hidden="true">'+(k==='normal'?'<i class="o-common" style="width:80%"></i><i class="o-fine" style="width:20%"></i>':k==='rare'?'<i class="o-elite" style="width:90%"></i><i class="o-legend" style="width:10%"></i>':'<i class="o-legend" style="width:100%"></i>')+'</div>'}
const sacredEggWords={
 zh:{activity:'累计登录活动',egg:'圣蛋',desc:'累计登录10个不同自然日（无需连续），免费领取1枚圣蛋，仅限一次。',odds:'神族两只、魔族两只，各25%概率。',days:'已登录',claim:'免费领取圣蛋',claimed:'已领取',hatch:'孵化圣蛋',got:'获得圣族萌兽',owned:'已拥有',back:'返回蛋屋',noCombat:'圣族暂不参加实战，可选择为个人形象。',preview:'尚未实战开放'},
 en:{activity:'Cumulative login event',egg:'Sacred Egg',desc:'Log in on 10 different calendar days (not necessarily consecutive) to claim one free Sacred Egg, once only.',odds:'Two Divine and two Demon creatures, 25% each.',days:'Login days',claim:'Claim free Sacred Egg',claimed:'Claimed',hatch:'Hatch Sacred Egg',got:'Sacred creature obtained',owned:'Owned',back:'Back to Egg House',noCombat:'Sacred creatures are collectible appearances, not combatants yet.',preview:'Combat locked'},
 ja:{activity:'累計ログインイベント',egg:'聖なる卵',desc:'異なる10日間（連続不要）ログインすると聖なる卵を1個、1回限り無料で受け取れます。',odds:'神族2体・魔族2体、各25%。',days:'ログイン日数',claim:'聖なる卵を無料受取',claimed:'受取済み',hatch:'聖なる卵を孵化',got:'聖族の仲間を入手',owned:'所有済み',back:'卵の館へ戻る',noCombat:'聖族は現在、外見として使えますが戦闘には参加しません。',preview:'戦闘未解放'},
 ko:{activity:'누적 로그인 이벤트',egg:'성스러운 알',desc:'서로 다른 날짜에 10일 로그인하면(연속일 필요 없음) 성스러운 알 1개를 한 번 무료로 받습니다.',odds:'신족 2종·마족 2종, 각각 25%.',days:'로그인 일수',claim:'성스러운 알 무료 받기',claimed:'수령 완료',hatch:'성스러운 알 부화',got:'성족 친구 획득',owned:'보유 중',back:'알의 집으로 돌아가기',noCombat:'성족은 현재 외형으로 사용하고, 전투에는 참가하지 않습니다.',preview:'전투 잠금'}
};
const sew=()=>sacredEggWords[lang]||sacredEggWords.zh;
function sacredEventCard(){if(!sacredFeature())return '';
 const p=C.sacredActivityProgress(data),w=sew();
 return '<article class="sacredEventCard" data-notice-task="sacredLogin" tabindex="0"><div class="sacredEventEgg"><img src="assets/nav/egg.webp" alt=""></div><div><h3>'+w.activity+'</h3><p>'+w.desc+'</p><div class="sacredLoginBar"><i style="width:'+p.days*10+'%"></i></div><b>'+w.days+' '+p.days+' / '+p.target+'</b><p>'+w.odds+'</p><button type="button" class="action" id="claimSacredEgg" '+(!p.ready?'disabled':'')+'>'+ (p.claimed?w.claimed:w.claim)+'</button></div></article>';
}
function sacredEggRow(){if(!sacredFeature())return '';
 const p=C.sacredActivityProgress(data),w=sew();return '<section class="sacredEggRow"><div class="sacredEventEgg"><img src="assets/nav/egg.webp" alt=""></div><div><b>'+w.egg+' ×'+p.eggs+'</b><p>'+w.odds+'</p><small>'+w.noCombat+'</small><button type="button" class="action secondary" id="hatchSacredEgg" '+(!p.eggs?'disabled':'')+'>'+w.hatch+'</button><button type="button" class="action secondary" id="sacredEggEvent">'+w.activity+' '+p.days+'/'+p.target+'</button></div></section>';
}
function bindSacredEvent(){if(!sacredFeature())return;const b=$('claimSacredEgg');if(b)b.onclick=()=>{if(!C.claimSacredEgg(data))return;save();header();notify(sew().egg+' +1');if(opened==='tasks')taskPanel();else eggPanel()}}
function bindSacredEgg(){if(!sacredFeature())return;
 const b=$('hatchSacredEgg'),e=$('sacredEggEvent');if(e)e.onclick=()=>{const activity=body.querySelector('.sacredEventCard');if(activity)activity.scrollIntoView({block:'center',behavior:'instant'});else show('tasks')};
 if(b)b.onclick=()=>{const r=C.hatchSacredEgg(data);if(!r)return;save();header();showRoomSingleResult({...r,quality:'sacred',type:'sacred',newly:true},sew().noCombat)};
}
function checkSacredLogin(){if(!sacredFeature()||document.hidden)return;if(C.recordSacredLogin(data)){save();header();if(opened==='tasks')taskPanel();else if(opened==='egg'&&!drawer.dataset.hatching)(eggHouseView==='room'?eggRoomPanel():eggPanel())}}
const tenEggWords={
 zh:{open:'十连开 ×10',intro:'十连开直接消耗10枚库存蛋；独立于单开孵化，单开概率不变。',normal:'普通蛋十连必出至少1个精英品质',rare:'极品蛋十连必出至少1个传说品质',legendary:'传说蛋十连全为传说；每十连独立有0.8%概率额外获得1枚免费圣蛋（非125次保底）。',blocked:'已有圣蛋或圣族，不再重复获得圣蛋。',need:'至少需要10枚库存蛋',title:'十连开收获',guaranteed:'保底',bonus:'额外获得圣蛋 ×1',noBonus:'本次未获得额外圣蛋',return:'返回蛋屋'},
 en:{open:'Open 10 ×10',intro:'Instantly uses 10 eggs in stock, independently of single incubation. Single-egg odds do not change.',normal:'Normal 10-open guarantees at least one Elite-quality creature.',rare:'Exceptional 10-open guarantees at least one Legendary-quality creature.',legendary:'10 Legendary eggs produce 10 Legendary creatures; independently, each 10-open has a 0.8% chance of one extra free Sacred Egg (not a 125-batch guarantee).',blocked:'A Sacred Egg or Sacred creature is already held; no duplicates are awarded.',need:'At least 10 eggs in stock required',title:'10-open rewards',guaranteed:'Guaranteed',bonus:'Extra Sacred Egg ×1',noBonus:'No extra Sacred Egg this time',return:'Back to Egg House'},
 ja:{open:'10連開封 ×10',intro:'在庫10個を即時使用。単独孵化とは別で、単独の確率は変わりません。',normal:'通常卵10連は精鋭品質が最低1体保証。',rare:'上級卵10連は伝説品質が最低1体保証。',legendary:'伝説卵10連は全て伝説、各10連で独立0.8%の確率で無料の聖なる卵1個（125回保証ではありません）。',blocked:'聖なる卵または聖族を所持済みの場合、重複入手不可。',need:'在庫10個以上が必要',title:'10連開封の報酬',guaranteed:'保証',bonus:'追加の聖なる卵 ×1',noBonus:'今回は聖なる卵なし',return:'卵の館へ戻る'},
 ko:{open:'10연속 열기 ×10',intro:'보유 알 10개를 즉시 사용하며 단일 부화와 별개입니다. 단일 확률은 그대로입니다.',normal:'일반 알 10연속은 정예 품질 1마리 이상 보장.',rare:'특급 알 10연속은 전설 품질 1마리 이상 보장.',legendary:'전설 알 10개 모두 전설, 매 10연속마다 독립 0.8% 확률로 무료 성스러운 알 1개 추가 (125회 보장 아님).',blocked:'성스러운 알 또는 성족을 이미 보유하여 중복 획득할 수 없습니다.',need:'보유 알 10개 이상 필요',title:'10연속 보상',guaranteed:'보장',bonus:'추가 성스러운 알 ×1',noBonus:'이번에는 추가 성스러운 알 없음',return:'알의 집으로 돌아가기'}
};
const tew=()=>{const t=tenEggWords[lang]||tenEggWords.en;return sacredFeature()?t:{...t,legendary:({zh:'传说蛋十连全部为传说品质。',en:'10 Legendary eggs produce 10 Legendary creatures.',ja:'伝説卵10連は全て伝説品質。',ko:'전설 알 10개는 모두 전설 품질입니다.'})[lang]||'10 Legendary eggs produce 10 Legendary creatures.'}};
function rewardBubble(r,i,ten=false,msg=null){
 const w=tew(),ew=eggWords[lang],sacred=r.quality==='sacred',name=sacred?C.specialSpeciesName(r.id,lang):creatureName(r.id)+(r.instance&&C.individualKeys(data,r.id).length>1?' #'+petNumber(r.id,r.instance):''),quality=sacred?specialWords().sacred:qualityName(r.quality),statusFull=msg??(r.newly?ew.new:r.upgrade?ew.upgraded:ew.duplicate),sw=({zh:['新萌兽','品质提升','重复·保留品级','圣族代表','特效预览'],en:['New','Upgraded','Duplicate · best kept','Sacred representative','Effect preview'],ja:['新しい萌獣','品質上昇','重複・最高品質維持','聖族代表','演出プレビュー'],ko:['새로운 몬스터','품질 상승','중복·최고 품질 유지','신성족 대표','효과 미리보기']})[lang]||['New','Upgraded','Duplicate · best kept','Sacred representative','Effect preview'],status=r.preview?sw[4]:sacred?sw[3]:r.newly?sw[0]:r.upgrade?sw[1]:sw[2],statusTitle=String(statusFull).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;'),src=sacred&&sacredStaticViews(r.id)?specialIdleArt(r.id,'front'):'assets/portraits/'+r.id+'.png?v=56';
 return '<article class="tenEggResult q-'+r.quality+'" data-creature="'+r.id+'" '+(r.instance?'data-pet-key="'+r.instance+'" ':'')+(ten?'data-ten-result="'+i+'"':'data-single-result')+' style="--tenDelay:'+(i*.18).toFixed(2)+'s;--floatPhase:'+(-i*.51).toFixed(2)+'s;--floatPeriod:'+(4.2+(i%4)*.39).toFixed(2)+'s"><div class="tenBubble"><span class="tenBubbleLens" aria-hidden="true"></span><img src="'+src+'" alt=""><span class="tenBubbleGlass" aria-hidden="true"></span>'+(['legendary','sacred'].includes(r.quality)?'<span class="tenBubbleStars" aria-hidden="true"><i></i><i></i><i></i><i></i></span>':'')+'</div><div class="tenBubbleLabels"><b>'+name+'</b><small class="tenBubbleRarity">'+quality+(r.guaranteed?' · <strong>'+w.guaranteed+'</strong>':'')+'</small><small class="tenBubbleStatus" title="'+statusTitle+'" aria-label="'+statusTitle+'">'+status+'</small></div></article>';
}
function fitTenRewardGrid(frame,picture,width,height){
 const grid=picture.querySelector('.eggRewardOverlay.many');if(!grid)return;
 const z=frame.getBoundingClientRect(),slack=Math.max(0,(z.height-height)/2),wide=z.width>=500&&width>=445,compact=width<285,layout=wide?'wide':compact?'compact':'mobile',rows=wide?3:compact?5:4,gapY=wide?9:5;
 const top=Math.max(9,58-slack),bottom=Math.max(10,73-slack),side=Math.max(3,width*.012);
 grid.dataset.rewardLayout=layout;grid.dataset.rewardScroll='false';
 grid.style.top=top+'px';grid.style.bottom=bottom+'px';grid.style.left=side+'px';grid.style.right=side+'px';grid.style.setProperty('--reward-gap',gapY+'px');
 const items=Array.from(grid.querySelectorAll('[data-ten-result]'));
 for(const item of items){const label=item.querySelector('.tenBubbleStatus'),name=item.querySelector('.tenBubbleLabels b'),rarity=item.querySelector('.tenBubbleRarity');if(label?.title){item.title=label.title;item.setAttribute('aria-label',[name?.textContent,rarity?.textContent,label.title].filter(Boolean).join(' · '))}}
 const labelHeight=Math.max(36,...items.map(item=>item.querySelector('.tenBubbleLabels')?.offsetHeight||0)),usableH=grid.clientHeight-10-gapY*(rows-1),rowHeight=usableH/rows,usableW=grid.clientWidth-8;
 const outerColumns=wide?3:compact?2:3,innerColumns=wide?4:outerColumns;
 const outerLimit=Math.floor(usableW/outerColumns-8),innerLimit=Math.floor(usableW/innerColumns-8);
 let bubble=Math.floor(Math.min(132,outerLimit,rowHeight-labelHeight-7)),narrow=Math.floor(Math.min(132,innerLimit,rowHeight-labelHeight-7));
 const scroll=bubble<89||narrow<89;
 if(scroll){bubble=Math.max(74,Math.min(132,outerLimit,104));narrow=Math.max(74,Math.min(132,innerLimit,104));grid.dataset.rewardScroll='true';grid.tabIndex=0;grid.style.setProperty('--reward-row',Math.ceil(Math.max(bubble,narrow)+labelHeight+8)+'px')}
 else{grid.removeAttribute('tabindex');grid.scrollTop=0}
 grid.style.setProperty('--reward-bubble',bubble+'px');grid.style.setProperty('--reward-bubble-narrow',narrow+'px');
 const room=grid.closest('.eggRewardRoom');if(room){room.dataset.rewardScroll=String(scroll);room.dataset.scrollHint=({zh:'↑ 滑动查看全部10只',en:'↑ Scroll to see all 10',ja:'↑ スクロールして全10体を見る',ko:'↑ 스크롤하여 10개 모두 보기'})[lang]||'↑ Scroll to see all 10'}
}

function roomRewardView({title,cards,ten=false,type,bonus='',singleId='eggReturn',withSfx=false}){
 stopEggRoomResize();const seq=++hatchSeq;drawer.dataset.hatching='room-result';drawer.dataset.eggView='result';
 const continueId=ten?'tenEggReturn':singleId,roomId=ten?'tenEggRoomReturn':'singleEggRoomReturn';
 body.innerHTML='<section class="tenBubbleScene eggRewardRoom"><div class="eggRewardHeading"><h3>'+title+'</h3>'+bonus+'</div><div class="eggRewardFrame"><div class="eggRewardPicture"><img class="eggRewardBackground" src="assets/egg-house/interior.webp?v=90-egg-shell-room" alt="'+erw().alt+'" draggable="false"><div class="tenEggResults eggRewardOverlay '+(ten?'many':'one')+'">'+cards+'</div></div></div><div class="tenBubbleReturn eggRewardActions"><button type="button" class="rewardRoomAction" id="'+continueId+'">'+eggOpenIcon()+'<span>'+erw().continue+'</span></button><button type="button" class="rewardRoomAction" id="'+roomId+'"><span class="roomReturnLeaf" aria-hidden="true">❧</span><span>'+erw().back+'</span></button></div></section>';body.scrollTop=0;
 const frame=body.querySelector('.eggRewardFrame'),picture=body.querySelector('.eggRewardPicture'),fit=()=>{if(!frame.isConnected)return;const z=frame.getBoundingClientRect(),width=Math.min(z.width,z.height*820/1457),height=width*1457/820;picture.style.width=width+'px';picture.style.height=height+'px';if(ten)fitTenRewardGrid(frame,picture,width,height)};
 fit();if(typeof ResizeObserver==='function'){eggRoomResize=new ResizeObserver(fit);eggRoomResize.observe(frame)}
 $(continueId).onclick=()=>eggPanel(type);$(roomId).onclick=eggRoomPanel;
 if(withSfx)window.LegendEggFX?.playBatch?.(()=>opened==='egg'&&drawer.dataset.hatching==='room-result'&&hatchSeq===seq);
}
function showTenResults(batch){
 const w=tew(),cards=batch.results.map((r,i)=>rewardBubble(r,i,true)).join('');
 const bonus=sacredFeature()&&batch.type==='legendary'?'<p class="tenEggBonus'+(batch.sacredBonus?' is-won':'')+'" data-sacred-bonus="'+batch.sacredBonus+'">'+(batch.sacredBonus?'<span class="tenSacredEmblem" aria-hidden="true"><img src="assets/nav/egg.webp" alt=""><i>✧</i></span><span>'+w.bonus+'</span>':batch.sacredEligible?w.noBonus:w.blocked)+'</p>':'';
 roomRewardView({title:w.title+' · 10/10',cards,ten:true,type:batch.type,bonus,withSfx:batch.results.some(r=>r.quality==='legendary')});
}
function showRoomSingleResult(r,msg){
 const title=r.quality==='sacred'?sew().got:r.quality==='legendary'?timingWords[lang][9]:eggWords[lang].obtained;
 roomRewardView({title,cards:rewardBubble(r,0,false,msg),type:r.preview?(eggSelection||r.type):r.type,singleId:r.quality==='sacred'?'sacredEggBack':'eggReturn'});
}
let eggHouseView='room',eggSelection=null,eggRoomResize=null;
const eggRoomWords={
 zh:{enter:'点击蛋进入孵化与库存',back:'返回蛋屋内景',continue:'继续开蛋',sacred:'圣蛋',search:'探索蛋篮',alt:'木架、暖窗和孵化台的蛋屋室内'},
 en:{enter:'Tap an egg to hatch or view stock',back:'Back to the Egg House room',continue:'Continue hatching',sacred:'Sacred Egg',search:'Explore the egg basket',alt:'Inside the Egg House, wooden shelves, warm windows and incubation table'},
 ja:{enter:'卵をタップして孵化・在庫へ',back:'卵の館の室内へ戻る',continue:'続けて孵化',sacred:'聖なる卵',search:'卵かごを探索',alt:'木の棚と暖かな窓、孵化台がある卵の館の室内'},
 ko:{enter:'알을 눌러 부화·보유량 확인',back:'알의 집 실내로 돌아가기',continue:'계속 부화',sacred:'성스러운 알',search:'알 바구니 탐색',alt:'나무 선반, 따뜻한 창과 부화대가 있는 알의 집 내부'}
};
const erw=()=>eggRoomWords[lang]||eggRoomWords.en;
function stopEggRoomResize(){eggRoomResize?.disconnect();eggRoomResize=null}
function eggRoomPanel(){renderEggRoom(null)}
function renderEggRoom(selected=null){if(!sacredFeature()&&selected==='sacred')selected=null;
 stopEggRoomResize();eggHouseView=selected?'inventory':'room';eggSelection=selected;drawer.dataset.eggView='room';if(selected)drawer.dataset.eggTier=selected;else drawer.removeAttribute('data-egg-tier');drawer.removeAttribute('data-hatching');$('panelName').textContent=T('egg');
 const w=erw(),ew=eggWords[lang],p=C.sacredActivityProgress(data);
 const spot=(k,q,txt,num,x,y,extra='')=>'<button type="button" class="eggRoomSpot q-'+q+' roomSpot-'+k+'" data-room-tier="'+k+'" aria-pressed="'+(selected===k)+'" style="--x:'+x+'%;--y:'+y+'%" aria-label="'+txt+' '+num+'" title="'+txt+' '+num+'">'+extra+'<span class="roomSpotGlow" aria-hidden="true"><i class="roomEggSpark s1"></i><i class="roomEggSpark s2"></i><i class="roomEggSpark s3"></i></span><span class="roomSpotLabel"><b>'+txt+'</b><small>'+num+'</small></span></button>';
 body.innerHTML='<div class="eggRoomScene"'+(selected?' data-selected="'+selected+'"':'')+'><div class="eggRoomArt"><div class="eggRoomPicture"><img src="assets/egg-house/interior.webp?v=90-egg-shell-room" alt="'+w.alt+'" draggable="false"><span class="eggRoomAmbient" aria-hidden="true"><i style="--x:11%;--y:28%;--light:251,221,185;--phase:-.4s"></i><i style="--x:91%;--y:29%;--light:240,194,223;--phase:-1.7s"></i><i style="--x:12%;--y:37%;--light:186,226,231;--phase:-2.3s"></i><i style="--x:39%;--y:37%;--light:183,233,213;--phase:-.8s"></i><i style="--x:88%;--y:37%;--light:235,224,166;--phase:-3.1s"></i></span>'+spot('normal','common',ew.normal,'×'+data.eggs.normal,28.3,61.6)+spot('rare','elite',ew.rare,'×'+data.eggs.rare,28.3,44.9)+spot('legendary','legendary',ew.legendary,'×'+data.eggs.legendary,71.2,44.6)+(sacredFeature()?spot('sacred','sacred',w.sacred,p.eggs?'×'+p.eggs:p.days+'/'+p.target,73.1,61.4):'')+'<button type="button" class="eggRoomSpot roomSpot-search" id="eggRoomSearch" style="--x:18.1%;--y:79.8%" aria-label="'+w.search+'"><span class="roomSpotLabel"><b>'+w.search+'</b></span></button></div></div>'+(selected?roomEggDock(selected):'<p class="eggRoomHint">'+w.enter+'</p>')+'</div>';
 const box=body.querySelector('.eggRoomArt'),picture=body.querySelector('.eggRoomPicture'),fit=()=>{if(!box.isConnected)return;const z=box.getBoundingClientRect(),width=Math.min(z.width,z.height*820/1457),height=width*1457/820;picture.style.width=width+'px';picture.style.height=height+'px';const dock=body.querySelector('.eggRoomDock');if(dock)dock.style.setProperty('--room-bottom',Math.max(8,(z.height-height)/2+height*.023)+'px')};
 fit();if(typeof ResizeObserver==='function'){eggRoomResize=new ResizeObserver(fit);eggRoomResize.observe(box)}
 body.querySelectorAll('[data-room-tier]').forEach(b=>b.onclick=()=>{eggPanel(b.dataset.roomTier);window.NewNotices?.read('item','eggs:'+b.dataset.roomTier)});
 $('eggRoomSearch').onclick=()=>{const type=C.findEgg(data);save();header();notify(T('found')+' · '+ew[type]);renderEggRoom(selected)};if(selected)bindRoomEggDock(selected);body.scrollTop=0;
}
function eggOpenIcon(){return '<span class="eggOpenSingle" aria-hidden="true"></span>'}
function eggTenBasket(){return '<span class="eggTenBasket" aria-hidden="true">'+Array.from({length:10},()=>'<i></i>').join('')+'</span>'}
const eggTierNotes={
 zh:{normal:'普通蛋可孵出普通与优秀品质。普通怪最高精英，不会晋升传说。',rare:'极品蛋可孵出精英或传说品质，精英怪重复孵出传说品质时可晋升传说；普通怪仍以精英为上限。',legendary:'传说蛋单开为100%传说品质，仅孵出原生传说系。'},
 en:{normal:'Common eggs hatch Common or Fine creatures. Ordinary species cap at Elite, never Legendary.',rare:'Exceptional eggs hatch Elite or Legendary creatures. Elite species can promote on a Legendary duplicate; ordinary species cap at Elite.',legendary:'Legendary eggs hatch 100% Legendary quality, native species only.'},
 ja:{normal:'通常卵は普通・優秀品質。普通怪は精鋭上限で伝説には昇格しません。',rare:'上級卵は精鋭・伝説品質。精鋭種は伝説重複で昇格可能、普通怪は精鋭上限。',legendary:'伝説卵の単独孵化は伝説100%、原生種専用。'},
 ko:{normal:'일반 알은 일반·우수 품질을 얻습니다. 일반종은 정예가 상한이고 전설로 승급하지 않습니다.',rare:'특급 알은 정예·전설 품질을 얻습니다. 정예종은 전설 중복으로 승급하며 일반종은 정예가 상한입니다.',legendary:'전설 알은 단일 부화도 전설 100%, 태생 전설종 전용입니다.'}
};
const roomActionWords={
 zh:{stock:'库存',info:'概率与规则',close:'关闭规则',select:'返回全屋',one:'单开',ten:'十连',fast:'加速',time:'孵化时间',ready:'可以开蛋',claim:'活动领取',points:'积分余额',rules:'孵化规则',preview:'传说特效预览',instant:'立即开启'},
 en:{stock:'Stock',info:'Odds and rules',close:'Close rules',select:'Back to room',one:'Single egg',ten:'10-open',fast:'Speed up',time:'Incubation time',ready:'Ready to hatch',claim:'Login reward',points:'Point balances',rules:'Hatching rules',preview:'Legendary preview',instant:'Instant'},
 ja:{stock:'在庫',info:'確率とルール',close:'ルールを閉じる',select:'卵の部屋へ',one:'1個孵化',ten:'10連',fast:'加速',time:'孵化時間',ready:'孵化可能',claim:'ログイン報酬',points:'ポイント残高',rules:'孵化ルール',preview:'伝説演出プレビュー',instant:'即時開封'},
 ko:{stock:'보유',info:'확률 및 규칙',close:'규칙 닫기',select:'알의 방으로',one:'1개 부화',ten:'10연속',fast:'가속',time:'부화 시간',ready:'부화 가능',claim:'로그인 보상',points:'포인트 잔액',rules:'부화 규칙',preview:'전설 효과 미리보기',instant:'즉시 개봉'}
};
const rawEggActions=()=>roomActionWords[lang]||roomActionWords.en;
function roomEggDock(k){
 const a=rawEggActions(),w=eggWords[lang],tw=timingWords[lang],pw=pointsWords[lang],ten=tew(),sacred=k==='sacred',p=C.sacredActivityProgress(data),q=sacred?'sacred':k==='legendary'?'legendary':k==='rare'?'elite':'common',name=sacred?sew().egg:w[k],stock=sacred?p.eggs:data.eggs[k],at=sacred?0:data.incubation[k],ready=!!(at&&at<=Date.now()),cost=at&&!ready?C.accelerationCost(data,k):0;
 const singleDisabled=sacred?!p.eggs:(at&&!ready)||(!at&&!stock),singleLabel=sacred?sew().hatch:at?(ready?tw[1]:tw[2]):tw[0],singleTitle=sacred?sew().hatch:at?singleLabel:a.one+' ×1',singleSub=sacred?a.instant:at?(ready?tw[3]:tw[2]):tw[4+['normal','rare','legendary'].indexOf(k)];
 const single='<button type="button" class="roomEggAction roomSingle" '+(sacred?'id="hatchSacredEgg"':'data-incubate="'+k+'"')+(singleDisabled?' disabled':'')+' aria-label="'+singleLabel+' · '+name+'" title="'+singleLabel+'">'+eggOpenIcon()+'<span>'+singleTitle+'</span><small>'+singleSub+'</small></button>';
 const batch=sacred?'<button type="button" class="roomEggAction roomActivity" id="sacredEggEvent" aria-label="'+sew().activity+' '+p.days+'/'+p.target+'" title="'+sew().activity+'"><span class="roomCalendar" aria-hidden="true">✦</span><span>'+a.claim+' '+p.days+'/'+p.target+'</span></button>':'<button type="button" class="roomEggAction roomBatch" data-ten-open="'+k+'" '+(stock<10?'disabled title="'+ten.need+'"':'title="'+ten.open+'"')+' aria-label="'+ten.open+' · '+name+'">'+eggTenBasket()+'<span>'+a.ten+' ×10</span><small>'+a.instant+'</small></button>';
 const fast=at&&!ready?'<button type="button" class="roomEggAction roomFast" data-fast="'+k+'" '+(data.exchangePoints<cost?'disabled':'')+' aria-label="'+tw[7]+' '+cost+pw[2]+'" title="'+tw[7]+' '+cost+pw[2]+'"><span class="roomFastGlyph" aria-hidden="true">ϟ</span><span class="roomFastCost">'+cost+pw[2]+'</span><small>'+a.fast+'</small></button>':'';
 const preview=OWNER_EGG_TEST&&k==='legendary'?'<button type="button" class="roomIconButton roomPreviewIcon" id="legendPreview" title="'+a.preview+'" aria-label="'+a.preview+'">✧</button>':'';
 const notes=roomEggRules(k);
 return '<section class="eggRoomDock q-'+q+'" data-room-selection="'+k+'"><div class="roomSelectionStrip"><button type="button" class="roomIconButton roomBackIcon" id="eggRoomBack" aria-label="'+a.select+'" title="'+a.select+'">‹</button><div class="roomSelectionSummary"><strong>'+name+'</strong><b>×'+stock+'</b>'+(sacred?'<small>'+p.days+'/'+p.target+'</small>':'<small class="eggCountdown" data-countdown="'+k+'">'+(at?(ready?tw[3]:timeLabel(at-Date.now())):'')+'</small>')+'</div><div class="roomDockIcons">'+preview+'<button type="button" class="roomIconButton roomInfoIcon" id="eggRoomInfo" title="'+a.info+'" aria-label="'+a.info+'">i</button></div></div><div class="roomEggActions">'+single+batch+fast+'</div></section>'+notes;
}
function roomEggRules(k){
 const a=rawEggActions(),w=eggWords[lang],tw=timingWords[lang],pw=pointsWords[lang],ten=tew();
 let content;
 if(k==='sacred')content='<p>'+sew().odds+'</p><p>'+sew().noCombat+'</p>'+sacredEventCard();
 else{const idx=['normal','rare','legendary'].indexOf(k),pKey=['p1','p2','p3'][idx];
  content='<p class="roomRulesOdds"><strong>'+w[pKey]+'</strong>'+oddsBar(k)+'</p><p><b>'+a.time+': '+tw[4+idx]+'</b></p><p>'+w.demo+' '+tw[11]+' '+(eggTierNotes[lang]||eggTierNotes.en)[k]+'</p><div class="roomRulePoints"><b>'+pw[0]+': '+data.exchangePoints+'</b><b>'+pw[1]+': '+data.specialPoints+'</b></div><p>'+pw[3]+' '+pw[4]+(k==='legendary'?' '+w.special:'')+'</p><p><b>'+ten[k]+'</b></p><p>'+ten.intro+(sacredFeature()&&k==='legendary'&&!C.canGetSacredBonus(data)?' '+ten.blocked:'')+'</p>';
 }
 return '<dialog class="eggRoomRulesDialog" id="eggRoomRulesDialog" aria-labelledby="eggRoomRulesTitle"><div class="eggRulesHead"><h3 id="eggRoomRulesTitle">'+a.rules+'</h3><button type="button" class="roomIconButton" id="eggRoomInfoClose" aria-label="'+a.close+'" title="'+a.close+'">×</button></div><div class="eggRulesBody">'+content+'</div></dialog>';
}
function bindRoomEggDock(k){
 const rule=$('eggRoomRulesDialog'),openRules=()=>{if(rule?.isConnected&&!rule.open)rule.showModal()};
 $('eggRoomBack').onclick=eggRoomPanel;
 $('eggRoomInfo').onclick=openRules;
 $('eggRoomInfoClose').onclick=()=>rule.close();
 rule.addEventListener('click',e=>{if(e.target===rule){const r=rule.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)rule.close()}});
 if(k==='sacred'){bindSacredEgg();bindSacredEvent();$('sacredEggEvent').onclick=openRules;return}
 body.querySelectorAll('[data-ten-open]').forEach(b=>b.onclick=()=>{if(b.disabled||!b.isConnected||drawer.dataset.hatching)return;b.disabled=true;const batch=C.hatchTen(data,b.dataset.tenOpen);if(!batch){eggPanel();return}save();header();showTenResults(batch)});
 body.querySelectorAll('[data-incubate]').forEach(b=>b.onclick=()=>{if(b.disabled||!b.isConnected||drawer.dataset.hatching)return;const k=b.dataset.incubate;if(data.incubation[k])revealEgg(k);else if(C.startIncubation(data,k)){save();eggPanel(k)}});
 body.querySelectorAll('[data-fast]').forEach(b=>b.onclick=()=>{if(b.disabled||!b.isConnected||drawer.dataset.hatching)return;if(C.accelerateIncubation(data,b.dataset.fast)){save();eggPanel(k)}});
 const preview=$('legendPreview');if(OWNER_EGG_TEST&&k==='legendary'&&preview)preview.onclick=()=>playHatchResult({id:25,quality:'legendary',type:'rare',newly:false,preview:true});
}
function eggPanel(focus=null){const available=sacredFeature()?['normal','rare','legendary','sacred']:['normal','rare','legendary'];const selection=available.includes(focus)?focus:available.includes(eggSelection)?eggSelection:'normal';renderEggRoom(selection)}
function roomOpeningAnimation(r){
 stopEggRoomResize();drawer.dataset.hatching='opening';drawer.dataset.eggView='room';const w=eggWords[lang],p=({normal:[28.3,61.6],rare:[28.3,44.9],legendary:[71.2,44.6],sacred:[73.1,61.4]})[r.type]||[51,50],q=r.quality==='elite'?'elite':r.type==='rare'?'elite':'common';
 body.innerHTML='<section class="eggRoomScene eggOpeningScene"><div class="eggRoomArt"><div class="eggRoomPicture"><img src="assets/egg-house/interior.webp?v=90-egg-shell-room" alt="'+erw().alt+'" draggable="false"><div class="roomOpeningGlow q-'+q+'" style="--x:'+p[0]+'%;--y:'+p[1]+'%" aria-hidden="true"><i></i><i></i><i></i><i></i></div></div></div><p class="eggRoomHint roomHatchMessage">'+w.opening+'</p></section>';
 const box=body.querySelector('.eggRoomArt'),picture=body.querySelector('.eggRoomPicture'),fit=()=>{if(!box.isConnected)return;const z=box.getBoundingClientRect(),width=Math.min(z.width,z.height*820/1457);picture.style.width=width+'px';picture.style.height=width*1457/820+'px'};
 fit();if(typeof ResizeObserver==='function'){eggRoomResize=new ResizeObserver(fit);eggRoomResize.observe(box)}body.scrollTop=0;
}

function updateEggTimers(){if(opened!=='egg')return;const tw=timingWords[lang];body.querySelectorAll('[data-countdown]').forEach(el=>{const k=el.dataset.countdown,at=data.incubation[k];if(!at)return;const ready=at<=Date.now();el.textContent=ready?tw[3]:timeLabel(at-Date.now());const b=body.querySelector('[data-incubate="'+k+'"]');if(b)b.disabled=!ready;const fast=body.querySelector('[data-fast="'+k+'"]');if(ready)fast?.remove();else if(fast){const cost=C.accelerationCost(data,k);const costEl=fast.querySelector('.roomFastCost');if(costEl)costEl.textContent=cost+pointsWords[lang][2];else fast.textContent=tw[7]+' · '+cost+pointsWords[lang][2];fast.title=tw[7]+' '+cost+pointsWords[lang][2];fast.setAttribute('aria-label',fast.title);fast.disabled=data.exchangePoints<cost}})}
setInterval(updateEggTimers,500);
function revealEgg(type){const r=C.claimIncubation(data,type);if(!r)return;save();playHatchResult(r)}
function goldenParticles(){return '<div class="legendBurst" aria-hidden="true"><div class="legendSun"></div><div class="legendRing ringA"></div><div class="legendRing ringB"></div><div class="legendRing ringC"></div>'+Array.from({length:24},(_,i)=>'<i class="legendStar" style="--x:'+Math.round(Math.cos(i*Math.PI/12)*(96+i%4*15))+'px;--y:'+Math.round(Math.sin(i*Math.PI/12)*(82+i%4*12))+'px;--delay:'+(i%5*.04).toFixed(2)+'s;--size:'+(4+i%4*2)+'px">✦</i>').join('')+'</div>'}
function playHatchResult(r){
 const w=eggWords[lang],tw=timingWords[lang],special=r.quality==='legendary',seq=++hatchSeq;
 const valid=()=>opened==='egg'&&seq===hatchSeq;
 const msg=r.preview?tw[10]:r.newly?w.new:r.upgrade?w.upgraded:w.duplicate;
 function ordinaryResult(){if(!valid())return;showRoomSingleResult(r,msg)}
 if(special&&window.LegendEggFX){
  drawer.dataset.hatching='legend';
  body.innerHTML='<div class="legendFull"><canvas id="legendEggCanvas" aria-label="'+tw[9]+'"></canvas><div class="legendResultControls" id="legendResultControls" hidden><p>'+msg+'</p>'+action('eggReturn',w.return)+'</div></div>';
  $('eggReturn').onclick=eggPanel;
  LegendEggFX.play($('legendEggCanvas'),'assets/portraits/'+r.id+'.png?v=56',{heading:tw[9],name:creatureName(r.id),actual:!r.preview},()=>{if(!valid())return;showRoomSingleResult(r,msg);},valid);return;
 }
 roomOpeningAnimation(r);
 setTimeout(ordinaryResult,650);
}
function roamPanel(){
 body.innerHTML='<p>'+T('roamDesc')+'</p><div class="grid2">'+stat(T('level'),C.lv(data))+stat(T('wins'),data.wins)+'</div><div class="progress"><span style="width:'+data.xp%100+'%"></span></div><p id="xpText">'+T('xp')+' '+data.xp%100+'/100 · '+T('coins')+' '+data.coins+'</p><div class="enemyDemo" id="enemyDemo">'+portrait(37)+'</div><div class="stack">'+action('fight',battling?T('fighting'):T('fight'),false,battling)+action('idle',T(data.idleSince?'idleStop':'idleStart'),true)+'</div><p id="idleText" class="note" style="margin-top:10px">'+T(data.idleSince?'idleOn':'idleOff')+' · '+T('idleRate')+'</p>';
 $('fight').onclick=()=>{if(battling)return;battling=true;$('fight').textContent=T('fighting');$('fight').disabled=true;$('enemyDemo').firstChild.classList.add('hit');setTimeout(()=>{C.fight(data);battling=false;save();header();notify(T('reward'));if(opened==='roam')roamPanel();},900)};
 if(data.idleSince&&data.idlePet){const w=({zh:'萌宠经验',en:'Pet XP',ja:'個体経験値',ko:'개체 경험치'})[lang]||'Pet XP',h=C.idleHarvestReport(data);$('idleText').textContent+=' · '+creatureName(data.idlePet.id)+' #'+data.idlePet.id+' · '+(C.individualKeys(data,data.idlePet.id).indexOf(data.idlePet.key)+1)+' · '+w+' +'+(h?.petXP||0)}
 $('idle').onclick=async()=>{const action=data.idleSince?'stop':'start';$('idle').disabled=true;try{await requestIdleAction(action)}finally{if(opened==='roam'&&$('idle'))$('idle').disabled=false}};
}
function shopPanel(){body.innerHTML='<p>'+T('shopDesc')+'</p><div class="row"><strong>'+T('coins')+'</strong><b>✿ '+data.coins+'</b></div><div class="stack" style="margin-top:9px">'+C.GEMS.map(g=>'<div class="row" data-notice-item="gems:'+g.id+'" tabindex="0"><div><span class="gem" style="color:'+gemColors[g.id]+'">◆</span><strong>'+T(g.id)+'</strong><br><small>'+T('owned')+': '+(data.gems[g.id]||0)+'</small></div><button class="action" data-buy="'+g.id+'">'+T('buy')+' · '+g.price+'</button></div>').join('')+'</div>';
 window.FormQuestUI?.shop(body);body.querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>{if(!C.buyGem(data,b.dataset.buy))return notify(T('insufficient'));save();header();notify(T('purchased'));shopPanel()});
}
// Click-only presentation: no animated art is loaded on panel opening.
function stopCodex26(){window.RootIdlePreview?.stop();window.Mage25?.stopPreview();window.Flower27FX?.stopIdle()}
function playCodex26(card){if(!card)return;let id=card.dataset.id||card.dataset.appearance;stopCodex26();if(id==='25'&&C.activeForm(petView(25,card.dataset.petKey),25))return;else if(id==='25')window.Mage25?.playPreview(card.querySelector('.portrait'),'card',true);else if(id==='26')window.RootIdlePreview?.play(card.querySelector('.portrait'),'card',true);else if(id==='27')window.Flower27FX?.playIdle(card.querySelector('.portrait'))}
const ordinaryLabel=()=>({zh:'普通怪',en:'Ordinary creatures',ja:'普通怪',ko:'일반 몬스터'})[lang];
const ordinaryLimit=()=>({zh:'最高精英',en:'Elite cap',ja:'精鋭上限',ko:'정예 상한'})[lang];
const eliteLabel=()=>({zh:'精英怪',en:'Elite species',ja:'精鋭種',ko:'정예종'})[lang],eliteLimit=()=>({zh:'最高传说',en:'Legendary cap',ja:'伝説上限',ko:'전설 상한'})[lang],nativeLabel=()=>({zh:'传说萌兽',en:'Legendary beasts',ja:'伝説の萌獣',ko:'전설 몬스터'})[lang],evolvedLabel=()=>({zh:'已幻化',en:'Evolved',ja:'幻化済み',ko:'환화 완료'})[lang],originalLabel=()=>({zh:'原形萌兽',en:'Original forms',ja:'原形の萌獣',ko:'원형 몬스터'})[lang];
function visitCityPage(url){if(!window.BattleNav?.openInspect(url))location.href=url}
function openOrdinarySkill(id,key=C.primaryIndividual(id)){stopCodex26();try{sessionStorage.setItem('mengbeast-skill-return',JSON.stringify({panel:opened==="profile"?"profile":"codex",filter,qualityFilter,ownedOnly,codexEntry,scroll:body.scrollTop,camera:range()?view.scrollLeft/range():.5}))}catch{}visitCityPage('stats-lab.html?v=91-pet-instances-evolution10-98&id='+id+'&pet='+encodeURIComponent(key)+'#skills')}
function visibleQualityName(id,key){return C.isSacredTranscended(petView(id,key),id)?(({zh:'圣级幻化',en:'Sacred Transcendence',ja:'聖級幻化',ko:'성급 환화'})[lang]||'Sacred Transcendence'):qualityName(qualityOf(id,key))}
const breakthroughWords={zh:['永久幻化：基础有效属性+10%，技能机制不变','突破','需要传说品质','先完成永久幻化','已突破 · 永久强化','永久强化：'],en:['Permanent evolution: effective base attributes +10%; skill mechanics unchanged','Breakthrough','Requires Legendary quality','Permanently evolve first','Breakthrough complete · permanent boost','Permanent boost: '],ja:['永久進化：基本有効能力値+10%、スキルの仕組みは同じ','突破','伝説品質が必要','先に永久幻化を完了','突破済み · 永続強化','永続強化：'],ko:['영구 진화: 기본 유효 능력치 +10%, 스킬 구조 동일','돌파','전설 품질 필요','먼저 영구 환화 완료','돌파 완료 · 영구 강화','영구 강화: ']};
function creatureLevelTag(id,key){const p=C.creatureProgress(petView(id,key),id),unlimited=({zh:'无上限',en:'No cap',ja:'上限なし',ko:'상한 없음'})[lang]||'No cap';return 'Lv '+p.level+(Number.isFinite(p.cap)?'/'+p.cap:' · '+unlimited)}
function sacredLevelNote(id){const p=C.creatureProgress(data,id),w=({zh:['培养阶段 ','经验 ','作为代表完成挑战可获得经验。'],en:['Training stage ','XP ','Earn XP as the player representative when completing a challenge.'],ja:['育成段階 ','経験値 ','代表に選ぶと挑戦クリアで経験値を獲得。'],ko:['육성 단계 ','경험치 ','대표로 선택하고 도전을 완료하면 경험치를 획득합니다.']})[lang]||['Training stage ','XP ','Earn XP as the player representative when completing a challenge.'];return creatureLevelTag(id)+' · '+w[0]+p.stage+' · '+w[1]+p.xpIntoLevel+'/'+p.xpNeeded+'。'+w[2]}
function codexCard(id,key=C.primaryIndividual(id),compactMeta=false,still=compactMeta){
 const owned=data.owned.includes(id),q=qualityOf(id,key),ordinary=C.isTrainable(id);
 const cls='card '+(ordinary?'ordinary-card ':'')+(owned?'unlocked q-'+q:'locked');
 const meta=compactMeta?('#'+id+' · '+T(tribes[C.tribeIndex(id)])+' · Lv '+C.creatureProgress(petView(id,key),id).level):ordinary?'#'+id+(owned?' · '+creatureLevelTag(id,key):''):'#'+id+' · '+T(tribes[C.tribeIndex(id)])+' · '+T(owned?'owned':'unowned')+(owned?' · '+creatureLevelTag(id,key):'');
 return '<article class="'+cls+'" data-id="'+id+'" data-pet-key="'+key+'" aria-label="'+creatureName(id)+' #'+id+' '+T(owned?'owned':'unowned')+'">'+portrait(id,key,still)+(owned&&q==='legendary'?legendaryCardFx():'')+(owned?'<span class="qualityBadge">'+visibleQualityName(id,key)+'</span><span class="ownedBadge">✓</span>':'')+'<div class="cardBottom"><b class="creatureName">'+creatureName(id)+'</b><small>'+meta+petMark(id,key)+'</small></div></article>'
}
const formWords={zh:['幻化','关闭','开启','结晶共鸣','生命 +5% · 法攻 +8% · 精神回复 +8% · 古木基础束缚 3.4秒（原3秒） · 半径 240→270（+12.5%）'],en:['Form','Off','On','Crystal Resonance','HP +5% · Magic ATK +8% · MP regen +8% · Tree base root 3.4s (was 3s) · radius 240→270 (+12.5%)'],ja:['幻化','オフ','オン','結晶共鳴','HP +5%・魔攻 +8%・精神回復 +8%・古木基礎拘束 3.4秒（元3秒）・半径240→270（+12.5%）'],ko:['변신','끄기','켜기','결정 공명','HP +5% · 마법 공격 +8% · 정신 회복 +8% · 고목 기본 속박 3.4초 (기존 3초) · 반경 240→270 (+12.5%)']};
function evolvedCardForm(id,key=C.primaryIndividual(id)){if(!C.validIndividual(data,id,key))return null;return C.activePureForm(data,id,key)||C.activeForm(petView(id,key),id)||null}
function formCardVisual(card,id){
 const key=card.dataset.petKey||C.primaryIndividual(id),form=evolvedCardForm(id,key);
 if(!form||card.classList.contains('form-active'))return;
 card.classList.add('evolution-royal');
 const royal=({zh:'至尊幻化',en:'Royal Form',ja:'至尊幻化',ko:'최고 환화'})[lang]||'Royal Form',badge=card.querySelector('.qualityBadge');
 if(badge){const real=visibleQualityName(id,key);badge.textContent=royal;badge.title=real+' · '+royal;badge.setAttribute('aria-label',real+' · '+royal)}
 if(!card.querySelector('.legendCardFx'))card.insertAdjacentHTML('beforeend',legendaryCardFx());
 card.classList.add('form-active');
 const rim=document.createElement('span');rim.className='formCardFx';rim.setAttribute('aria-hidden','true');rim.innerHTML='<i class="formEdgeFlow"></i><i class="formFoilTrace"></i><i class="formCorner tl"></i><i class="formCorner tr"></i><i class="formCorner bl"></i><i class="formCorner br"></i>';card.prepend(rim);
 const art=card.querySelector('.portrait');if(!art)return;
 // Move the exact existing portrait image into an anchored layer; only energy waves move behind it.
 const source=art.style.backgroundImage.match(/^url\(["']?(.*?)["']?\)$/)?.[1];
 if(source){const energy=document.createElement('span');energy.className='formEnergyField';energy.setAttribute('aria-hidden','true');energy.innerHTML='<i class="formEnergyCore"></i>'+Array.from({length:5},(_,i)=>'<i class="formEnergyWave" style="--waveDelay:'+(-i*1.2).toFixed(2)+'s;--waveStatic:'+(.48+i*.36).toFixed(2)+';--waveAngle:'+(i*19-21)+'deg"></i>').join('');const beast=document.createElement('img');beast.className='formCardCreature';beast.alt='';beast.draggable=false;beast.src=source;art.style.backgroundImage='none';art.append(energy,beast)}
 const aura=document.createElement('span');aura.className='formAuraFx';aura.setAttribute('aria-hidden','true');
 const stars=[[12,21,12],[85,12,10],[91,43,11],[9,68,10],[79,79,12],[22,87,8],[64,5,7]];
 aura.innerHTML='<i class="formGoldRadiance"></i><i class="formAuraRing formAuraOuter"></i><i class="formAuraRing formAuraInner"></i><i class="formAuraSweep"></i><i class="formOrbitStar orbitA"></i><i class="formOrbitStar orbitB"></i><i class="formDiamond flareA"></i><i class="formDiamond flareB"></i><i class="formDiamond flareC"></i>'+stars.map(([x,y,z],i)=>'<i class="formAuraStar" style="--x:'+x+'%;--y:'+y+'%;--sz:'+z+'px;--delay:'+(-i*.43).toFixed(2)+'s;--period:'+(2.9+i%3*.31)+'s"></i>').join('')+Array.from({length:18},(_,i)=>'<i class="formGoldDust" style="--x:'+([7,18,88,78,13,92,26,74,8,89,31,67,5,95,23,82,43,58][i])+'%;--y:'+([30,10,24,76,83,62,90,16,52,88,4,94,17,49,65,6,96,3][i])+'%;--delay:'+(-i*.48).toFixed(2)+'s;--period:'+(3.7+(i%4)*.37).toFixed(2)+'s"></i>').join('')+'<b class="formGildedBadge">✧ '+(formWords[lang]||formWords.en)[0]+'</b>';
 art.append(aura);
}
function appendPetActions(card,id,opts={}){
 const key=card.dataset.petKey||C.primaryIndividual(id),d=petView(id,key);
 if(C.FORM_EVOLUTIONS[id]&&C.validIndividual(data,id,key)){formCardVisual(card,id);if(!card.classList.contains('petDetailCard'))return;const refreshForm=opts.refresh||(()=>{header();const y=body.scrollTop;renderPanel();body.scrollTop=y});window.FormQuestUI?.detail(card,id,key,refreshForm,false);}
 if(C.isSacredTranscended(d,id)){card.classList.add('sacred-transcended');const badge=card.querySelector('.qualityBadge');if(badge){badge.title=visibleQualityName(id,key);badge.setAttribute('aria-label',visibleQualityName(id,key))}}
 formCardVisual(card,id);
 if(C.FORMS[id]&&data.owned.includes(id)){
  const w=formWords[lang]||formWords.en,bw=breakthroughWords[lang]||breakthroughWords.en,on=!!C.activeForm(d,id),done=!!C.activeBreakthrough(d,id),refresh=opts.refresh||(()=>{stopCodex26();save();header();const scroll=body.scrollTop;opened==='profile'?profilePanel():codexPanel();body.scrollTop=scroll});
  if(on&&card.classList.contains('petDetailCard')){
   const msg=document.createElement('small');msg.className='formDetails';
   if(!done){const b=document.createElement('button');b.type='button';b.className='mageSkillLink formBreakthrough';b.dataset.breakthroughId=id;b.disabled=!C.canBreakthrough(d,id);b.textContent=bw[1];b.title=C.qualityIndex(d,id)!==3?bw[2]:bw[5]+w[4];b.onclick=e=>{e.stopPropagation();if(C.editIndividual(data,id,key,p=>C.breakthroughForm(p,id)))refresh()};card.append(b);msg.textContent=b.disabled?b.title:bw[5]+w[4];card.append(msg)}
   else{msg.classList.add('breakthroughComplete');msg.dataset.breakthroughComplete=id;msg.textContent=bw[4];msg.title=w[4];card.append(msg)}
  }
 }
 if(opts.compact||(!C.combatReady(id)&&id!==47))return;
 const skill=document.createElement("button");skill.type="button";skill.className="mageSkillLink";skill.textContent=T("skills");skill.onclick=e=>{e.stopPropagation();if(C.isTrainable(id)){openOrdinarySkill(id,key);return}stopCodex26();try{sessionStorage.setItem("mengbeast-skill-return",JSON.stringify({panel:opened==="profile"?"profile":"codex",filter,qualityFilter,ownedOnly,codexEntry,scroll:body.scrollTop,camera:range()?view.scrollLeft/range():.5}))}catch{}visitCityPage(id===25?"mage25-skills.html?v=97-mage25-evolved-permanent-evolution10-98&pet="+encodeURIComponent(key):id===32?"wave32-skills.html?v=97-skillpage-evolution10-98&pet="+encodeURIComponent(key):id===47?"breeze47-skills.html?v=100-wind47-ready100-wind47-force5-102&pet="+encodeURIComponent(key):"forest-showcase.html?id="+id+"&v=56&pet="+encodeURIComponent(key))};card.appendChild(skill);
 if(data.owned.includes(id)&&C.combatReady(id)){const attr=document.createElement("button");attr.type="button";attr.className="mageSkillLink liveBuildLink";attr.textContent=({zh:"实战加点",en:"Battle Build",ja:"実戦配分",ko:"실전 배분"})[lang];attr.onclick=e=>{e.stopPropagation();openAttributes(id,key)};card.appendChild(attr)}
}
const specialTribeWords={
 zh:{desc:'五个原生种族共80只萌兽，另有圣族神、魔两大分支共4只原画预览。未开放的圣族暂不能获得。',sacred:'圣族',divine:'神族',demon:'魔族',locked:'待开放 · 原画预览',status:'特殊种族暂未开放获取及实战。',back:'返回图鉴',rotate:'左右拖动查看四视图'},
 en:{desc:'Five native tribes contain 80 creatures. The Sacred Tribe adds four locked previews in its Divine and Demon branches.',sacred:'Sacred Tribe',divine:'Divine Tribe',demon:'Demon Tribe',locked:'Locked preview',status:'Special species acquisition and combat unlock later.',back:'Back to codex',rotate:'Drag horizontally to rotate'},
 ja:{desc:'原生5種族に80体、聖族の神族・魔族の分岐に未解放プレビュー4体がいます。',sacred:'聖族',divine:'神族',demon:'魔族',locked:'未解放・原画プレビュー',status:'特殊種族の入手・戦闘は今後解放予定です。',back:'図鑑へ戻る',rotate:'左右にドラッグして回転'},
 ko:{desc:'기존 다섯 종족 80마리와 성족의 신족·마족 미리보기 4마리가 있습니다. 성족은 아직 획득할 수 없습니다.',sacred:'성족',divine:'신족',demon:'마족',locked:'미해금 미리보기',status:'특수 종족 획득과 전투는 추후 개방됩니다.',back:'도감으로 돌아가기',rotate:'좌우 드래그로 회전'}
};
const specialWords=()=>specialTribeWords[lang]||specialTribeWords.zh;
const specialArt=(id,side='source')=>'assets/special-tribes/'+id+'/'+side+'.png?v='+(id===107?'79-netherflame':'75-special-tribes');
const sacredStaticViews=id=>[105,106,107,108].includes(id);
const specialIdleArt=(id,side='front')=>specialArt(id,side);
function specialCardArt(s,still=false){return '<img src="'+specialArt(s.id,still?'source':'front')+'" alt="" loading="lazy" draggable="false">'}
function specialTribeTabs(){if(!sacredFeature())return '';const w=specialWords();return '<button type="button" class="tab codexIconBtn sacred-tribe-tab" data-filter="sacred" aria-pressed="'+(['sacred','divine','demon'].includes(filter))+'"'+iconFilterAttrs(w.sacred)+'>'+codexIconContent('sacred',w.sacred)+'</button>'}
function specialBranchTabs(){if(!sacredFeature())return '';if(!['sacred','divine','demon'].includes(filter))return '';const w=specialWords();return '<div class="tabs codexFilters specialBranchTabs" role="group" aria-label="'+w.sacred+'">'+['divine','demon'].map(k=>'<button type="button" class="tab codexIconBtn special-tribe-tab special-'+k+'" data-filter="'+k+'" aria-pressed="'+(filter===k)+'"'+iconFilterAttrs(w[k])+'><span class="tribe-smoke" aria-hidden="true"><i></i><i></i><i></i></span>'+codexIconContent(k,w[k])+'</button>').join('')+'</div>'}
function specialTribeSection(special){if(!sacredFeature())return '';
 if(!special.length)return '';const w=specialWords();
 return ['divine','demon'].map(k=>{const rows=special.filter(s=>s.tribe===k);if(!rows.length)return '';
 return '<section class="specialTribeSection special-'+k+'" data-special-tribe="'+k+'"><div class="ordinaryHeading"><strong>'+w[k]+'</strong><span>'+w.locked+'</span></div><div class="roster specialTribeRoster">'+rows.map(s=>'<button type="button" class="specialCreatureCard" data-special-id="'+s.id+'" aria-label="'+C.specialSpeciesName(s.id,lang)+' '+(C.specialOwned(data,s.id)?sew().owned:w.locked)+'">'+specialCardArt(s)+'<b>'+C.specialSpeciesName(s.id,lang)+'</b><small>'+(C.specialOwned(data,s.id)?sew().owned+' · '+creatureLevelTag(s.id)+' · '+sew().preview:w.locked)+'</small></button>').join('')+'</div></section>';
 }).join('');
}
function openSpecialPreview(id){if(!sacredFeature())return;
 const spec=C.specialSpecies(id);if(!spec)return;
 const w=specialWords(),viewsReady=true,d=document.createElement('dialog');d.className='specialSpeciesPreview special-'+spec.tribe;d.dataset.specialId=id;d.setAttribute('aria-label',C.specialSpeciesName(id,lang));
 const h=document.createElement('h3');h.textContent=C.specialSpeciesName(id,lang);
 const art=document.createElement('div');art.className='specialPreviewArt';art.tabIndex=viewsReady?0:-1;art.setAttribute('aria-label',viewsReady?w.rotate:C.specialSpeciesName(id,lang));if(!viewsReady)art.style.cursor='default';
 const im=document.createElement('img');im.alt=h.textContent;im.draggable=false;art.append(im);
 let angle=sacredStaticViews(id)?0:-1,drag=null;const views=['front','right','back','left'];im.src=sacredStaticViews(id)?specialIdleArt(id,'front'):specialArt(id);if(sacredStaticViews(id))art.dataset.view='front';
 if(viewsReady)for(const side of views){const pre=new Image();pre.src=sacredStaticViews(id)?specialIdleArt(id,side):specialArt(id,side)}
 function step(i){if(!viewsReady)return;angle=(angle<0?(i>0?0:3):(angle+i+4)%4);im.src=sacredStaticViews(id)?specialIdleArt(id,views[angle]):specialArt(id,views[angle]);art.dataset.view=views[angle]}
 art.onpointerdown=e=>{if(!viewsReady||!e.isPrimary||e.button!==0)return;drag={id:e.pointerId,x:e.clientX,d:0};try{art.setPointerCapture(e.pointerId)}catch{}};
 art.onpointermove=e=>{if(drag?.id!==e.pointerId)return;drag.d+=e.clientX-drag.x;drag.x=e.clientX;while(Math.abs(drag.d)>=44){const s=drag.d>0?1:-1;drag.d-=s*44;step(s)}};
 for(const type of ['pointercancel','pointerup','lostpointercapture'])art.addEventListener(type,e=>{if(drag?.id===e.pointerId)drag=null});
 art.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();step(e.key==='ArrowRight'?1:-1)}};
 const note=document.createElement('p');note.textContent=C.specialOwned(data,id)?sacredLevelNote(id)+' · '+sew().noCombat:w.status;const btn=document.createElement('button');btn.type='button';btn.className='action secondary';btn.textContent=w.back;btn.onclick=()=>d.close();d.append(h,art,note);if(C.specialOwned(data,id)&&codexEntry==='owned'){d.insertAdjacentHTML('beforeend',powerDetails(id,C.primaryIndividual(id)))}if(C.specialOwned(data,id)){const choose=document.createElement('button');choose.type='button';choose.className='action';choose.dataset.repId=id;choose.disabled=data.appearance===id;choose.textContent=choose.disabled?'✓ '+T('current'):({zh:'设为代表',en:'Set as representative',ja:'代表に設定',ko:'대표로 지정'}[lang]||'Set as representative');choose.onclick=()=>{if(useRepresentative(id)){if(opened==='codex')codexPanel();else if(opened==='profile')profilePanel();d.close()}};d.append(choose)}d.append(btn);document.body.append(d);d.addEventListener('close',()=>d.remove(),{once:true});d.showModal();if(C.specialOwned(data,id))window.NewNotices?.read('pet',C.primaryIndividual(id));
}
function useRepresentative(id,key=C.primaryIndividual(id)){if(!sacredFeature()&&C.specialSpecies(id))return false;
 if(!C.setAppearance(data,id,key))return false;save();header();notify(T('selectedAppearance')+' · #'+id);return true
}
function representativeButton(id,key=C.primaryIndividual(id)){
 const current=data.appearance===id&&C.appearanceKey(data)===key,btn=document.createElement('button');btn.type='button';btn.className='mageSkillLink repSelectLink';btn.dataset.repId=id;btn.setAttribute('aria-pressed',String(current));btn.textContent=current?'✓ '+T('current'):({zh:'设为代表',en:'Set as representative',ja:'代表に設定',ko:'대표로 지정'}[lang]||'Set as representative');btn.disabled=current;
 btn.onclick=e=>{e.stopPropagation();if(useRepresentative(id,key)){const scroll=body.scrollTop;codexPanel();body.scrollTop=scroll}};btn.onkeydown=e=>e.stopPropagation();return btn
}
const powerWords={zh:['战力','战斗值未开放','能力','生存','节奏','技能'],en:['Power','Power unavailable','Ability','Survival','Tempo','Skill'],ja:['戦力','戦力未解放','能力','生存','速度','技'],ko:['전투력','전투력 미해금','능력','생존','템포','스킬']};
function powerValue(id,key){return window.CombatPower?.evaluate(data,id,key)??null}
function powerBadge(id,key){const v=powerValue(id,key),w=powerWords[lang]||powerWords.en;return '<small class="petPowerBadge'+(v?'':' powerUnavailable')+'">'+(v?w[0]+' '+v.score:w[1])+'</small>'}
function powerDetails(id,key){const v=powerValue(id,key),w=powerWords[lang]||powerWords.en;return '<section class="petPowerDetails"><strong>'+ (v?w[0]+' '+v.score:w[1])+'</strong>'+(v?'<div>'+['ability','survival','tempo','skill'].map((k,i)=>'<span>'+w[i+2]+' <b>'+v.parts[k]+'</b></span>').join('')+'</div>':'')+'</section>'}
function rankedOwnedRoster(visible,special,keysFor){
 const entries=visible.flatMap(id=>keysFor(id).map(key=>({id,key}))).concat(special.map(s=>({id:s.id,key:C.primaryIndividual(s.id),special:s})));
 const tiers=['common','fine','elite','legendary','sacred','sacred-transcendence'];
 for(const e of entries){const v=petView(e.id,e.key);e.evolved=Boolean(evolvedCardForm(e.id,e.key));e.power=powerValue(e.id,e.key);e.level=C.creatureProgress(v,e.id).level;e.tier=tiers.indexOf(C.effectiveTier(v,e.id));e.tribe=e.special?5:C.tribeIndex(e.id)}
 entries.sort((a,b)=>Number(b.evolved)-Number(a.evolved)||(b.power?.score??-1)-(a.power?.score??-1)||b.level-a.level||b.tier-a.tier||a.tribe-b.tribe||a.id-b.id||a.key.localeCompare(b.key));
 const card=e=>e.special?'<button type="button" class="specialCreatureCard special-'+e.special.tribe+'" data-special-id="'+e.id+'" data-pet-key="'+e.key+'">'+specialCardArt(e.special,true)+'<b>'+C.specialSpeciesName(e.id,lang)+'</b><small>'+creatureLevelTag(e.id)+'</small>'+powerBadge(e.id,e.key)+'</button>':codexCard(e.id,e.key,true).replace('</article>',powerBadge(e.id,e.key)+'</article>');
 const group=(rows,label,kind)=>rows.length?'<div class="ordinaryHeading ownedGroupHeading '+kind+'Heading"><strong>'+label+'</strong></div><div class="roster rankedOwnedRoster" data-form-group="'+kind+'">'+rows.map(card).join('')+'</div>':'';
 return group(entries.filter(e=>e.evolved),evolvedLabel(),'evolved')+group(entries.filter(e=>!e.evolved),originalLabel(),'original');
}
function openOwnedPetDetail(id,key=C.primaryIndividual(id)){
 if(!C.validIndividual(data,id,key))return;
 stopCodex26();const d=document.createElement('dialog');d.className='ownedPetDetail';d.setAttribute('aria-label',creatureName(id)+petMark(id,key));
 const closeLabel=({zh:'返回萌兽',en:'Back to beasts',ja:'萌獣へ戻る',ko:'몬스터로 돌아가기'})[lang];
 function render(){
  stopCodex26();d.innerHTML='<header class="petDetailHead"><strong>'+creatureName(id)+petMark(id,key)+'</strong><button type="button" class="petDetailClose" aria-label="'+closeLabel+'">×</button></header><div class="roster petDetailRoster">'+codexCard(id,key,false,true)+'</div>';
  const card=d.querySelector('.card');card.classList.add('petDetailCard');d.querySelector('.petDetailClose').onclick=()=>d.close();
  const refresh=()=>{save();header();const scroll=body.scrollTop;codexPanel();body.scrollTop=scroll;render()};
  card.insertAdjacentHTML('beforeend',powerDetails(id,key));if(evolvedCardForm(id,key)){const note=document.createElement('p');note.className='petEvolutionBonus';note.style.cssText='margin:4px 0;text-align:center;font-weight:700;color:#a44a24;font-size:13px';note.textContent=({zh:'永久幻化：基础有效属性+10%',en:'Permanent evolution: effective base attributes +10%',ja:'永久進化：基本有効能力値+10%',ko:'영구 진화: 기본 유효 능력치 +10%'})[lang];card.append(note)}appendPetActions(card,id,{refresh});const choose=representativeButton(id,key);choose.onclick=e=>{e.stopPropagation();if(useRepresentative(id,key))refresh()};card.append(choose);
  const art=card.querySelector('.portrait');if([25,26,27].includes(id)){art.tabIndex=0;art.setAttribute('role','button');art.onclick=()=>playCodex26(card);art.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();art.click()}}}
 }
 render();document.body.append(d);d.addEventListener('close',()=>{stopCodex26();d.remove();const card=[...body.querySelectorAll('.card[data-pet-key]')].find(c=>c.dataset.petKey===key);card?.focus({preventScroll:true})},{once:true});d.showModal();window.NewNotices?.read('pet',key)
}
function openBeastCollection(owned){
 codexEntry=owned?'owned':'tribes';filter='all';qualityFilter=null;ownedOnly=owned;show('codex')
}
const tribeFilterCollapseKey='mengbeast-tribe-filters-collapsed-v1';
let tribeFiltersCollapsed=false;try{tribeFiltersCollapsed=localStorage.getItem(tribeFilterCollapseKey)==='1'}catch{}
function clearTeamSettingsEntry(){document.getElementById('teamSettingsEntry')?.remove()}
function syncTeamSettingsEntry(){
 if(opened!=='codex'||codexEntry!=='owned'){clearTeamSettingsEntry();return}
 const w=({zh:'队伍设置',en:'Team settings',ja:'戦隊設定',ko:'팀 설정'})[lang]||'Team settings';let b=$('teamSettingsEntry');
 if(!b){b=document.createElement('button');b.id='teamSettingsEntry';b.type='button';b.className='teamSettingsEntry';b.innerHTML='<svg viewBox="0 0 34 34" aria-hidden="true"><defs><linearGradient id="teamEntryGold" x2="0" y2="1"><stop stop-color="#fff0b8"/><stop offset=".5" stop-color="#d3b374"/><stop offset="1" stop-color="#9b7946"/></linearGradient><radialGradient id="teamEntryGreen" cx=".35" cy=".25"><stop stop-color="#b9d0a0"/><stop offset="1" stop-color="#52764d"/></radialGradient></defs><path d="M17 2.8 29 7v10.1c0 6.2-5.3 10.4-12 14.1C10.3 27.5 5 23.3 5 17.1V7Z" fill="url(#teamEntryGold)" stroke="#8d7041" stroke-width="1.1"/><path d="M17 6.4 25.5 9v8.1c0 4.3-3.8 8.1-8.5 10.7-4.8-2.6-8.5-6.4-8.5-10.7V9Z" fill="url(#teamEntryGreen)" stroke="#fff0b4" stroke-width=".8"/><circle cx="13.1" cy="13.1" r="3.2" fill="#fff0c2" stroke="#7c714b" stroke-width=".6"/><circle cx="21" cy="13.5" r="3" fill="#f5deac" stroke="#7c714b" stroke-width=".6"/><path d="M8.6 21c0-3.2 2-5 4.5-5s4.7 1.8 4.7 5M16.8 21c0-3.1 1.9-4.9 4.3-4.9s4.2 1.8 4.2 4.9" fill="#e7cd95" stroke="#756743" stroke-width=".6" stroke-linecap="round"/><path d="m7 9 8-3" stroke="#fff3d0" stroke-width="1.2" stroke-linecap="round"/></svg>';const head=$('panelHead');head.insertBefore(b,head.querySelector('.ignoreNewPets')||$('close'));b.onclick=()=>window.TeamSettings?.open()}
 b.setAttribute('aria-label',w);b.title=w
}
function clearTribeFilterButton(){document.getElementById('tribeFilterToggle')?.remove()}
function syncTribeFilterButton(){
 if(opened!=='codex'||codexEntry!=='tribes'){clearTribeFilterButton();return}
 const head=$('panelHead');let b=$('tribeFilterToggle');
 if(!b){b=document.createElement('button');b.id='tribeFilterToggle';b.type='button';b.className='tribeFilterToggle';b.innerHTML='<svg viewBox="0 0 28 28" aria-hidden="true"><rect x="2.5" y="2.5" width="23" height="23" rx="11.5" fill="#efe3bf" stroke="#ad995c" stroke-width="1.2"/><path d="M8 16h12M9.5 19h9" stroke="#8d8053" stroke-width="1.6" stroke-linecap="round"/><path class="tribeFilterArrow" d="m9.5 11.5 4.5-4 4.5 4" stroke="#577248" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>';head.insertBefore(b,$('close'))}
 const phrases={zh:['收起筛选','展开筛选'],en:['Hide filters','Show filters'],ja:['絞り込みを閉じる','絞り込みを表示'],ko:['필터 접기','필터 펼치기']};
 const w=phrases[lang]||phrases.en,targets=[...body.querySelectorAll('.codexCompactTop,.codexIconFilters,.specialBranchTabs')];
 for(const [i,t] of targets.entries()){t.hidden=tribeFiltersCollapsed;t.id='tribeFilterControl'+i}
 b.setAttribute('aria-expanded',String(!tribeFiltersCollapsed));b.setAttribute('aria-label',w[tribeFiltersCollapsed?1:0]);b.title=w[tribeFiltersCollapsed?1:0];b.setAttribute('aria-controls',targets.map(t=>t.id).join(' '));
 b.onclick=()=>{
   const anchor=body.scrollTop>0?[...body.querySelectorAll('.roster .card,.specialCreatureCard')].find(x=>x.getBoundingClientRect().bottom>body.getBoundingClientRect().top):null,top=anchor?.getBoundingClientRect().top;
   tribeFiltersCollapsed=!tribeFiltersCollapsed;try{localStorage.setItem(tribeFilterCollapseKey,tribeFiltersCollapsed?'1':'0')}catch{}
   syncTribeFilterButton();if(anchor&&Number.isFinite(top))body.scrollTop+=anchor.getBoundingClientRect().top-top
 }
}
function codexPanel(){stopCodex26();if(!sacredFeature()&&['sacred','divine','demon'].includes(filter))filter='all';const keysFor=id=>C.individualKeys(data,id).filter(k=>!qualityFilter||qualityOf(id,k)===qualityFilter),cardsFor=id=>{const keys=keysFor(id);return (ownedOnly?keys:[keys[0]||C.primaryIndividual(id)]).map(key=>codexCard(id,key)).join('')};const visible=C.ALL.filter(id=>(filter==='all'||tribes[C.tribeIndex(id)]===filter)&&(!ownedOnly||data.owned.includes(id))&&(!qualityFilter||(keysFor(id).length)));
 const special=sacredFeature()?C.SPECIAL_SPECIES.filter(v=>(['all','sacred'].includes(filter)||v.tribe===filter)&&(!ownedOnly||C.specialOwned(data,v.id))&&!qualityFilter):[];
 const chosenKey=id=>keysFor(id)[0]||C.primaryIndividual(id),isEvolvedSpecies=id=>!!evolvedCardForm(id,chosenKey(id)),evolvedSpecies=visible.filter(isEvolvedSpecies),premium=visible.filter(id=>C.isLegendarySpecies(id)&&!isEvolvedSpecies(id)),makeRows=test=>tribes.map((k,i)=>({key:k,ids:visible.filter(id=>test(id)&&!isEvolvedSpecies(id)&&C.tribeIndex(id)===i)})).filter(r=>r.ids.length),ordinaryRows=makeRows(C.isOrdinary),eliteRows=makeRows(C.isElite);
 const rowSection=(rows,label,limit,cls='')=>rows.length?'<div class="ordinarySection '+cls+'"><div class="ordinaryHeading"><strong>'+label+'</strong><span>'+limit+'</span></div>'+rows.map(row=>'<div class="ordinaryTribe" data-tribe="'+row.key+'"><h3>'+T(row.key)+'</h3><div class="roster ordinaryRoster">'+row.ids.map(cardsFor).join('')+'</div></div>').join('')+'</div>':'';
 body.innerHTML=(codexEntry==='owned'?'':'<div class="codexGuideRow"><button type="button" id="counterEntry" class="codexIconBtn codexGuideIcon"'+iconFilterAttrs(T('counter'))+'>'+codexIconContent('counter',T('counter'))+'</button><button type="button" id="attributeGuide" class="codexIconBtn codexGuideIcon"'+iconFilterAttrs(T('attributeGuide'))+'>'+codexIconContent('attributes',T('attributeGuide'))+'</button></div>')+'<div class="codexCollection"><strong>'+T('collection')+'</strong><b id="collectionCount">'+activeAppearanceOwned(data).length+' / '+visibleSpeciesTotal()+'</b></div>'+qualityLegend()+((visible.length||special.length)?(qualityFilter?'<p class="filterResult">'+qualityFilterText[lang][0]+' '+qualityName(qualityFilter)+' · '+(ownedOnly?visible.reduce((n,id)=>n+keysFor(id).length,0)+special.length:visible.length)+'</p>':ownedOnly?'<p class="filterResult">'+T('owned')+' · '+(ownedOnly?visible.reduce((n,id)=>n+keysFor(id).length,0)+special.length:visible.length)+'</p>':''):'')+'<div class="tabs codexFilters codexIconFilters"><button type="button" class="tab codexIconBtn" data-filter="all" aria-pressed="'+(filter==='all'&&!qualityFilter&&!ownedOnly)+'"'+iconFilterAttrs(T('all'))+'>'+codexIconContent('all',T('all'))+'</button><button type="button" class="tab codexIconBtn" data-owned-filter aria-pressed="'+ownedOnly+'" '+' '+iconFilterAttrs(T('owned'))+'>'+codexIconContent('owned',T('owned'))+'</button>'+tribes.map(k=>'<button type="button" class="tab codexIconBtn" data-filter="'+k+'" aria-pressed="'+(filter===k)+'"'+iconFilterAttrs(T(k))+'>'+codexIconContent(k,T(k))+'</button>').join('')+specialTribeTabs()+'</div>'+specialBranchTabs()+
 (ownedOnly?rankedOwnedRoster(visible,special,keysFor):(evolvedSpecies.length?'<div class="ordinaryHeading evolvedHeading"><strong>'+evolvedLabel()+'</strong></div><div class="roster" data-form-group="evolved">'+evolvedSpecies.map(cardsFor).join('')+'</div>':'')+(premium.length?'<div class="ordinaryHeading nativeHeading"><strong>'+nativeLabel()+'</strong></div><div class="roster" data-form-group="original">'+premium.map(cardsFor).join('')+'</div>':'')+
 rowSection(eliteRows,eliteLabel(),eliteLimit(),'eliteSpecies')+rowSection(ordinaryRows,ordinaryLabel(),ordinaryLimit(),'ordinarySpecies')+specialTribeSection(special));
 const compactCollection=body.querySelector('.codexCollection'),compactQuality=body.querySelector('.codexQualityIcons'),compactGuide=body.querySelector('.codexGuideRow'),compactFilters=body.querySelector('.codexIconFilters');const compactTop=document.createElement('div');compactTop.className='codexCompactTop';body.insertBefore(compactCollection,body.firstChild);compactCollection.after(compactTop);if(compactGuide)compactTop.append(compactGuide);compactTop.append(compactQuality);compactTop.after(compactFilters);syncTribeFilterButton();syncTeamSettingsEntry();
 const compactLabels={zh:{counter:'相克',attributes:'属性',all:'全部',owned:'拥有',forest:'森林',water:'水泽',fire:'火岩',sky:'天空',fantasy:'奇幻',sacred:'圣族'},en:{counter:'Counter',attributes:'Stats',all:'All',owned:'Owned',forest:'Wood',water:'Water',fire:'Fire',sky:'Sky',fantasy:'Dream',sacred:'Sacred',legendary:'Legend'},ja:{counter:'相性',attributes:'属性',all:'全て',owned:'所持',forest:'森林',water:'水',fire:'火岩',sky:'天空',fantasy:'幻想',sacred:'聖族'},ko:{counter:'상성',attributes:'속성',all:'전체',owned:'보유',forest:'숲',water:'물',fire:'불',sky:'하늘',fantasy:'환상',sacred:'성족'}}[lang];
 for(const b of body.querySelectorAll('.codexIconBtn')){const key=b.id==='counterEntry'?'counter':b.id==='attributeGuide'?'attributes':b.hasAttribute('data-owned-filter')?'owned':b.dataset.filter||b.dataset.qualityFilter;if(compactLabels[key])b.querySelector('.codexIconLabel').textContent=compactLabels[key]}
  body.querySelectorAll('[data-quality-filter]').forEach(b=>b.onclick=()=>{qualityFilter=qualityFilter===b.dataset.qualityFilter?null:b.dataset.qualityFilter;codexPanel()});
 body.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>{filter=b.dataset.filter;if(['all','sacred','divine','demon'].includes(filter)){qualityFilter=null;if(filter==='all')ownedOnly=false}codexPanel()});body.querySelector('[data-owned-filter]').onclick=()=>{ownedOnly=!ownedOnly;codexPanel()};if($('counterEntry'))$('counterEntry').onclick=()=>show('counter');if($('attributeGuide'))$('attributeGuide').onclick=()=>openAttributes(data.owned.find(C.combatReady));
 body.querySelectorAll('[data-special-id]').forEach(card=>card.onclick=()=>openSpecialPreview(Number(card.dataset.specialId)));
 for(const card of body.querySelectorAll(".roster .card")){
 const id=Number(card.dataset.id);if(codexEntry==='owned'&&data.owned.includes(id)){card.classList.add('ownedCompact');appendPetActions(card,id,{compact:true});continue}if(!C.combatReady(id)&&id!==47)continue;
 appendPetActions(card,id);
 }
 body.querySelectorAll('.roster .card').forEach(card=>{const id=Number(card.dataset.id);if(card.classList.contains('ownedCompact')||((C.PURE_FORMS[id]||C.FORMS[id])&&C.validIndividual(data,id,card.dataset.petKey))){card.tabIndex=0;card.setAttribute('role','button');card.style.cursor='pointer';card.onclick=()=>openOwnedPetDetail(id,card.dataset.petKey);card.onkeydown=e=>{if(e.target===card&&(e.key==='Enter'||e.key===' ')){e.preventDefault();card.click()}};return}card.onclick=()=>{if([25,26,27].includes(id)){playCodex26(card)}else{stopCodex26();if(C.isTrainable(id)){const p=card.querySelector('.portrait');p.classList.remove('ordinaryIdle');void p.offsetHeight;p.classList.add('ordinaryIdle');setTimeout(()=>p.classList.remove('ordinaryIdle'),1800)}}};if([25,26,27].includes(id)||C.isTrainable(id)){card.tabIndex=0;card.setAttribute('role','button');card.style.cursor='pointer';card.onkeydown=e=>{if(e.target===card&&(e.key==='Enter'||e.key===' ')){e.preventDefault();card.onclick()}}}});
}

function openAttributes(id,key=C.primaryIndividual(id)){stopCodex26();try{sessionStorage.setItem('mengbeast-skill-return',JSON.stringify({panel:opened==="profile"?"profile":"codex",filter,qualityFilter,ownedOnly,codexEntry,scroll:body.scrollTop,camera:range()?view.scrollLeft/range():.5}))}catch{}visitCityPage('stats-lab.html?v=91-pet-instances-evolution10-98'+(id&&data.owned.includes(id)&&C.combatReady(id)?'&live=1&id='+id+'&pet='+encodeURIComponent(key):''))}
function counterPanel(){
 stopCodex26();const cycle=['water','fire','forest','fantasy','sky'],icons={water:'💧',fire:'🔥',forest:'🍃',fantasy:'🔮',sky:'🌪️'},colors={water:'#75a9bf',fire:'#cb6d4b',forest:'#789552',fantasy:'#977cb6',sky:'#91aebb'},nodes=cycle.map((key,i)=>{let angle=-Math.PI/2+i*2*Math.PI/5;return{key,x:50+36*Math.cos(angle),y:50+35*Math.sin(angle)}});
 const arrows=nodes.map((a,i)=>{let b=nodes[(i+1)%5],dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy);return '<line x1="'+(a.x+dx/len*10)+'" y1="'+(a.y+dy/len*10)+'" x2="'+(b.x-dx/len*12)+'" y2="'+(b.y-dy/len*12)+'" stroke="#98784d" stroke-width="1.4" marker-end="url(#arr)"/>'}).join('');
 body.innerHTML='<button id="counterBack" class="action secondary">‹ '+T('backCodex')+'</button><p>'+T('counterNote')+'</p><div class="affinityWheel"><svg viewBox="0 0 100 100"><defs><marker id="arr" markerWidth="5" markerHeight="5" refX="4" refY="2.5" orient="auto"><path d="M0 0 L5 2.5 L0 5 Z" fill="#98784d"/></marker></defs>'+arrows+'</svg>'+nodes.map(n=>'<div class="affinityNode" style="left:'+n.x+'%;top:'+n.y+'%;--tribe:'+colors[n.key]+'"><span>'+icons[n.key]+'</span><b>'+T(n.key)+'</b>'+(n.key==='forest'?'<small>'+T('woodType')+'</small>':'')+'</div>').join('')+'<div class="affinityCenter">✦<br>'+T('counter')+'</div></div><div class="affinityList">'+cycle.map((k,i)=>'<div><span>'+icons[k]+' '+T(k)+'</span><b>→</b><span>'+icons[cycle[(i+1)%5]]+' '+T(cycle[(i+1)%5])+'</span></div>').join('')+'</div>';
 $('counterBack').onclick=()=>show('codex');const guide=document.createElement('button');guide.className='action secondary affinity-entry';guide.style.marginTop='10px';guide.textContent='◇ '+T('attributeGuide');guide.onclick=openAttributes;body.append(guide)
}

function refreshTaskBadge(){const book=$('bookTasks');if(!book)return;const ready=window.NewNotices?0:C.questList(data).filter(q=>q.complete&&!q.claimed).length+(sacredFeature()&&C.sacredActivityProgress(data).ready?1:0);const dot=book.querySelector('.bookTaskDot');if(dot){dot.hidden=!ready;dot.textContent=''}}
function taskPanel(){const w=questWords[lang],changed=C.resetDaily(data);if(changed)save();const list=C.questList(data).filter(q=>q.daily===(questTab==='daily'));
 body.innerHTML=sacredEventCard()+'<div class="questIntro"><div class="questBalances">'+stat(w.points,data.exchangePoints)+stat(w.special,data.specialPoints)+'</div><div class="questTabs"><button type="button" class="tab" data-quest-tab="daily" aria-pressed="'+(questTab==='daily')+'">'+w.daily+'</button><button type="button" class="tab" data-quest-tab="journey" aria-pressed="'+(questTab==='journey')+'">'+w.journey+'</button></div><p class="questReset">'+w.reset+'</p></div><div class="questList">'+list.map(q=>'<article data-notice-task="'+q.id+'" tabindex="0" class="questCard '+(q.complete&&!q.claimed?'questReady':q.claimed?'questClaimed':'')+'"><div class="questCardHead"><strong>'+w[q.id]+'</strong><span>'+w[q.claimed?'claimed':q.complete?'done':'incomplete']+'</span></div>'+q.progress.map(o=>{const val=o.key==='idle'?Math.floor(o.value/60):o.value,target=o.key==='idle'?o.target/60:o.target;return '<div class="questObjective"><span>'+w[o.key]+'</span><b>'+Math.min(val,target)+' / '+target+'</b></div><div class="questBar"><i style="width:'+Math.min(100,100*o.value/o.target)+'%"></i></div>'}).join('')+'<div class="questReward"><span>'+w.reward+' · '+q.points+' '+w.points+(q.special?' · '+q.special+' '+w.special:'')+'</span><button class="action secondary" type="button" data-claim="'+q.id+'" '+(!q.complete||q.claimed?'disabled':'')+'>'+w[q.claimed?'claimed':'claim']+'</button></div></article>').join('')+'</div><p class="note">'+w.note+'</p>';
 bindSacredEvent();window.FormQuestUI?.tasks(body);
 body.querySelectorAll('[data-quest-tab]').forEach(b=>b.onclick=()=>{questTab=b.dataset.questTab;body.scrollTop=0;taskPanel()});
 body.querySelectorAll('[data-claim]').forEach(b=>b.onclick=()=>{const r=C.claimQuest(data,b.dataset.claim);if(!r)return;save();header();notify(w.reward+' +'+r.points+' '+w.points+(r.special?' +'+r.special+' '+w.special:''));const y=body.scrollTop;taskPanel();body.scrollTop=y});
}
function bookTaskButton(){const b=document.createElement('button'),w=questWords[lang];b.type='button';b.id='bookTasks';b.className='poi bookTasks';b.setAttribute('aria-label',w.title);b.title=w.title;b.innerHTML='<span class="bookTaskDot" aria-hidden="true" hidden></span>';b.onclick=()=>{if(!swipe)show('tasks')};return b}
const exploreStationWords={zh:['探索站','新领域探索筹备中','新的冒险正在准备，敬请期待。'],en:['Exploration station','New realms in preparation','A new adventure is being prepared.'],ja:['探索の館','新領域の探索を準備中','新しい冒険を準備しています。'],ko:['탐험의 집','새로운 지역 탐험 준비 중','새 모험을 준비하고 있습니다.']};
const exploreStationText=()=>exploreStationWords[lang]||exploreStationWords.en;
function exploreStationPanel(){const w=exploreStationText();$('panelName').textContent=w[0];$('panelTag').textContent='';body.innerHTML='<div class="explorePreparing"><span class="exploreCompassGlyph" aria-hidden="true"><svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="25" fill="#fff1d0" stroke="#977445" stroke-width="1.5"/><path d="M30 5v5M30 50v5M5 30h5M50 30h5" stroke="#977445" stroke-width="2"/><path d="m43 17-9 18-17 8 9-18Z" fill="#a96c3e" stroke="#745436" stroke-width="1.4"/><path d="m43 17-13 13-4-5Z" fill="#e9aa56"/><circle cx="30" cy="30" r="3" fill="#f6d28a" stroke="#896137"/></svg></span><strong>'+w[1]+'</strong><p>'+w[2]+'</p></div>'}
function renderPanel(){if(!opened)return;if(opened!=='codex'||codexEntry!=='tribes')clearTribeFilterButton();if(opened!=='codex'||codexEntry!=='owned')clearTeamSettingsEntry();if(opened==='explore'){exploreStationPanel();return}$('panelName').textContent=opened==='codex'&&codexEntry==='owned'?navWords[lang].profile:T(opened==='profile'?'profileTitle':opened);$('panelTag').textContent=T('prototype');({rank:rankPanel,egg:()=>eggHouseView==='room'?eggRoomPanel():eggPanel(),roam:roamPanel,shop:shopPanel,codex:codexPanel,counter:counterPanel,profile:profilePanel,tasks:taskPanel}[opened])()}
function show(key){stopEggRoomResize();if(key==='egg')eggHouseView='room';if(key!=='codex')stopCodex26();if(key==='bag'){close();window.WeaponShop?.openInventory();return}if(key==='roam'&&window.Journey){if(window.BattleNav?.hasBattle?.()){window.BattleNav.resume();return}close();window.Journey.open();return}opened=key;drawer.hidden=false;drawer.dataset.panel=key;drawer.removeAttribute('data-hatching');drawer.removeAttribute('data-egg-view');drawer.removeAttribute('data-egg-tier');body.scrollTop=0;renderPanel();body.scrollTop=0}
function close(){clearTribeFilterButton();clearTeamSettingsEntry();stopEggRoomResize();stopCodex26();hatchSeq++;drawer.hidden=true;drawer.removeAttribute('data-panel');drawer.removeAttribute('data-hatching');drawer.removeAttribute('data-egg-view');drawer.removeAttribute('data-egg-tier');if(opened==='codex')body.replaceChildren();opened=null}
const range=()=>Math.max(0,view.scrollWidth-view.clientWidth);
function indicator(){let r=range(),p=r?view.scrollLeft/r:0;document.body.dataset.camera=p.toFixed(3)}
function pan(t,smooth=true){close();view.scrollTo({left:Math.max(0,Math.min(1,t))*range(),behavior:smooth?'smooth':'instant'});indicator()}
const navWords={"en": {"egg": "Eggs", "codex": "Tribes", "shop": "Gems", "profile": "Beasts", "bag":"Bag", "roam": "Battle","explore":"Explore"}, "zh": {"egg": "蛋屋", "codex": "五族", "shop": "星石", "profile": "萌兽", "bag":"背包", "roam": "战场","explore":"探索"}, "ja": {"egg": "卵屋", "codex": "五種族", "shop": "宝石", "profile": "萌獣", "bag":"バッグ", "roam": "戦場","explore":"探索"}, "ko": {"egg": "알", "codex": "종족", "shop": "보석", "profile": "내 몬스터", "bag":"가방", "roam": "전장","explore":"탐험"}};
function cityNavigationCue(){
 const dock=$('bottom'),cue=$('cityNavMore');if(!dock||!cue)return;
 const sync=()=>{const end=dock.scrollWidth-dock.clientWidth;cue.hidden=end<=4||dock.scrollLeft>=end-4};
 dock.addEventListener('scroll',sync,{passive:true});window.addEventListener('resize',sync,{passive:true});if(window.ResizeObserver)new ResizeObserver(sync).observe(dock);sync();requestAnimationFrame(sync)
}
cityNavigationCue();
function jnav(l){document.querySelectorAll('#bottom [data-nav]').forEach(b=>{const name=navWords[l][b.dataset.nav];b.querySelector('span').textContent=name;b.setAttribute('aria-label',name)})}
const buildingPolygons={"rank":[[88,246],[87,198],[111,161],[142,155],[166,175],[178,204],[182,153],[185,130],[217,109],[241,117],[257,146],[263,216],[281,209],[292,165],[313,149],[340,151],[365,177],[374,222],[368,237],[389,253],[402,294],[398,332],[373,350],[304,350],[296,367],[227,370],[207,349],[150,353],[103,344],[91,321],[84,286]],"roam":[[502,274],[515,205],[541,164],[568,144],[576,109],[610,69],[642,49],[666,24],[708,24],[748,40],[784,61],[799,100],[810,126],[838,143],[863,191],[882,245],[903,284],[896,318],[847,333],[802,314],[778,299],[773,266],[764,217],[752,178],[728,158],[699,146],[674,155],[645,179],[631,212],[625,266],[619,298],[558,324],[507,300]],"explore":[[960,250],[970,225],[990,190],[1010,170],[1030,140],[1070,114],[1120,100],[1168,78],[1194,80],[1215,105],[1250,110],[1290,103],[1330,105],[1360,140],[1375,196],[1398,230],[1395,315],[1350,355],[1310,365],[1260,379],[1120,379],[1020,355],[982,330]],"egg":[[45,865],[60,802],[81,758],[81,739],[116,706],[156,683],[202,681],[194,671],[164,650],[132,657],[124,649],[129,633],[148,622],[172,624],[201,643],[218,662],[226,642],[251,620],[266,627],[263,646],[250,660],[237,673],[266,680],[304,694],[342,721],[363,755],[382,786],[388,829],[385,875],[370,914],[407,928],[417,945],[403,960],[376,968],[378,979],[337,994],[264,996],[218,989],[190,976],[149,975],[123,966],[90,967],[77,941],[73,920],[59,902]],"shop":[[979,828],[987,803],[1016,775],[1042,763],[1077,724],[1123,679],[1161,653],[1199,643],[1233,650],[1252,669],[1244,693],[1229,695],[1210,681],[1194,694],[1194,717],[1220,735],[1249,725],[1278,714],[1300,717],[1331,724],[1351,739],[1354,761],[1342,779],[1372,786],[1391,817],[1387,840],[1372,850],[1364,906],[1337,931],[1292,942],[1270,973],[1227,987],[1117,990],[1065,981],[1047,962],[1024,952],[995,933],[995,867]]};
function setBuildingHotspot(b,key){const p=buildingPolygons[key],xs=p.map(v=>v[0]),ys=p.map(v=>v[1]),left=Math.min(...xs),top=Math.min(...ys),width=Math.max(...xs)-left,height=Math.max(...ys)-top;b.style.left=(left/1402*100)+'%';b.style.top=(top/1122*100)+'%';b.style.width=(width/1402*100)+'%';b.style.height=(height/1122*100)+'%';b.style.clipPath='polygon('+p.map(([x,y])=>((x-left)/width*100)+'% '+((y-top)/height*100)+'%').join(',')+')'}
function applyLang(l){if(!texts[l])return;lang=l;$('lang').value=l;document.documentElement.lang=l==='zh'?'zh-CN':l;try{localStorage.setItem('city-lang',l)}catch(e){};jnav(lang);$('hint').textContent=T('hint');$('lang').setAttribute('aria-label',T('language'));$('close').setAttribute('aria-label',T('close'));document.title=T('title');header();updateScene();
 $('places').replaceChildren(...places.map(v=>{const b=document.createElement('button');b.type='button';b.className='poi building-hotspot hotspot-'+v.key;b.textContent='';b.setAttribute('aria-label',v.key==='explore'?exploreStationText()[0]:T(v.key));if(v.key==='explore')b.title=exploreStationText()[0];setBuildingHotspot(b,v.key);b.dataset.poi=v.key;b.onclick=()=>{if(!swipe)show(v.key)};return b}),bookTaskButton());refreshTaskBadge();window.RealmStones?.labels();if(opened)renderPanel();if(window.Journey)window.Journey.languageChanged();
}
view.addEventListener('scroll',indicator,{passive:true});view.addEventListener('pointerdown',e=>{swipe=false;if(e.pointerType!=='mouse'||e.target.closest('button'))return;drag={id:e.pointerId,x:e.clientX,start:view.scrollLeft};view.setPointerCapture(e.pointerId);view.classList.add('dragging')});
view.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;let d=e.clientX-drag.x;if(Math.abs(d)>5){swipe=true;view.scrollLeft=drag.start-d;close()}});
function end(e){if(drag?.id!==e.pointerId)return;drag=null;view.classList.remove('dragging');setTimeout(()=>swipe=false,50)}
view.addEventListener('pointerup',end);view.addEventListener('pointercancel',end);view.addEventListener('touchmove',()=>{swipe=true;close()},{passive:true});view.addEventListener('touchend',()=>setTimeout(()=>swipe=false,100),{passive:true});
view.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();view.scrollBy({left:(e.key==='ArrowLeft'?-1:1)*view.clientWidth*.45,behavior:'smooth'})}});
$('profileButton').onclick=()=>{show('profile');if(data.appearance===25||data.appearance===26||data.appearance===27)playCodex26(body.querySelector('.profileLarge[data-id="'+data.appearance+'"]'))};let navTimer=0;document.querySelectorAll('#bottom [data-nav]').forEach(b=>b.onclick=()=>{clearTimeout(navTimer);document.querySelectorAll('#bottom .nav-pulse').forEach(x=>x.classList.remove('nav-pulse'));b.classList.add('nav-pulse');navTimer=setTimeout(()=>{b.classList.remove('nav-pulse');b.dataset.nav==='profile'?openBeastCollection(true):b.dataset.nav==='codex'?openBeastCollection(false):show(b.dataset.nav)},240)});$('close').onclick=close;$('lang').onchange=e=>applyLang(e.target.value);
window.addEventListener('resize',indicator);document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(window.Journey?.isOpen())window.Journey.close();else close()}});document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){idleStorageDirty=true;idleTick()}});
// All idle actions, including background settlements, pass through the same cross-tab lock.
let idleStorageDirty=false,idleTickTask=null,idleActionTask=null;
const idleFailureText=()=>({zh:'挂机同步暂不可用，请重试。',en:'Idle synchronization unavailable. Try again.',ja:'放置同期ができません。再試行してください。',ko:'방치 동기화가 불가능합니다. 다시 시도하세요。'})[lang]||'Idle synchronization unavailable.';
function idleApply(packet){const latest=packet.data;
 const oldReset=data.ownedLevelReset,newReset=latest.ownedLevelReset;const resetChanged=!!newReset&&(oldReset?.epoch!==newReset.epoch||oldReset?.seq!==newReset.seq)&&JSON.stringify([data.builds,data.petIndividuals])!==JSON.stringify([latest.builds,latest.petIndividuals]);if(resetChanged){data=latest;header();if(opened==='codex'||opened==='profile'){const y=body.scrollTop;renderPanel();body.scrollTop=y}else if(opened==='roam'&&!battling)roamPanel();return}
 if(packet.changed||packet.action!=='settle'||latest.idleRevision!==data.idleRevision||latest.idleSince!==data.idleSince){data=latest;header();if(opened==='roam'&&!battling)roamPanel();if(opened==='tasks'){const y=body.scrollTop;taskPanel();body.scrollTop=y}}
}
function idleTick(){if(window.Journey?.isFighting()||idleTickTask||idleActionTask||(!data.idleSince&&!idleStorageDirty))return;
 idleStorageDirty=false;idleTickTask=IdleSettlement.run('settle',null,{onCommit:idleApply}).catch(e=>{idleStorageDirty=true;console.warn('Idle synchronization:',e.message)}).finally(()=>{idleTickTask=null});
}
function requestIdleAction(action){if(idleActionTask)return idleActionTask;
 const expectedSession=action==='stop'?(data.idlePet?.startedAt||C.idleHarvestReport(data)?.startedAt||data.idleSince):null;
 idleActionTask=(async()=>{if(idleTickTask)await idleTickTask;try{return await IdleSettlement.run(action,null,{expectedSession,onCommit:idleApply})}catch(e){console.warn('Idle synchronization:',e.message);notify(idleFailureText());return null}})().finally(()=>{idleActionTask=null});
 return idleActionTask;
}
window.addEventListener('storage',e=>{if(e.key===lsKey){idleStorageDirty=true;idleTick()}});
window.RealmStones?.init({state:()=>data,lang:()=>lang,player:playerName,name:creatureName,canClick:()=>!swipe,close:()=>{if(opened)close()}});idleTick();setInterval(idleTick,1000);applyLang(lang);checkSacredLogin();document.addEventListener('visibilitychange',checkSacredLogin);window.addEventListener('focus',checkSacredLogin);if(receivedTrialGift)setTimeout(()=>notify(({zh:"试玩礼包到账：10,000积分 + 1,000传说蛋",en:"Playtest gift: 10,000 points + 1,000 legendary eggs",ja:"試遊ギフト：10,000ポイント＋伝説の卵1,000個",ko:"체험 선물: 10,000점 + 전설 알 1,000개"})[lang]),450);
// Claim once after birth, with the same cross-tab lock as win/idle settlements.
let wechatGiftTask=null;
function claimWeChatCoinGift(){
 if(wechatGiftTask)return wechatGiftTask;
 wechatGiftTask=IdleSettlement.exclusive(()=>{const latest=C.loadPersisted(localStorage,lsKey);if(latest.birth?.status!=='complete')return false;
  const grant=C.applyWeChatCoinGift(latest);if(grant)C.persist(localStorage,lsKey,latest);
  if(grant||latest.wechatCoinGiftL114&&!data.wechatCoinGiftL114){data=latest;header();if(opened)renderPanel();}
  if(grant)setTimeout(()=>notify(({zh:'\u5fae\u4fe1\u670b\u53cb\u793c\u7269\uff1a100,000\u91d1\u5e01\u5df2\u5230\u8d26',en:'Friend gift: +100,000 coins',ja:'\u53cb\u9054\u30ae\u30d5\u30c8\uff1a100,000\u30b3\u30a4\u30f3\u3092\u7372\u5f97',ko:'\uce5c\uad6c \uc120\ubb3c: 100,000 \ucf54\uc778 \uc9c0\uae09'})[lang]||'Friend gift: +100,000 coins'),1100);
  return grant;
 }).catch(e=>{console.warn('Friend gift synchronization:',e.message);return false}).finally(()=>{wechatGiftTask=null});return wechatGiftTask;
}
claimWeChatCoinGift();window.addEventListener('focus',()=>{if(!data.wechatCoinGiftL114)claimWeChatCoinGift()});
const resumePanel=new URLSearchParams(location.search).get('show'),resumeCodex=['codex','profile'].includes(resumePanel);
requestAnimationFrame(()=>{
 let saved=null;if(resumeCodex){try{saved=JSON.parse(sessionStorage.getItem('mengbeast-skill-return'));sessionStorage.removeItem('mengbeast-skill-return')}catch{}}
 pan(saved&&Number.isFinite(saved.camera)?saved.camera:.5,false);
 if(resumeCodex){codexEntry=saved?.codexEntry==='owned'?'owned':'tribes';ownedOnly=saved?.ownedOnly===undefined?codexEntry==='owned':saved.ownedOnly===true;if(saved&&qualityKeys.includes(saved.qualityFilter))qualityFilter=saved.qualityFilter;if(saved&&['all',...tribes,'sacred','divine','demon'].includes(saved.filter))filter=saved.filter;else filter='forest';show(resumePanel==='profile'||saved?.panel==='profile'?'profile':'codex');if(saved&&Number.isFinite(saved.scroll))body.scrollTop=saved.scroll;}
});

;

;/* battle-packs.js */
/* L115: bounded pack fetch/decode; no speculative mobile download. */
(function(g){'use strict';
const keys=['core','root','bark','leaf','effects','ordinary','elite'],cache=new Map(),inflight=new Map(),sizes=new Map();
const nav=g.navigator||{},net=nav.connection||nav.mozConnection||nav.webkitConnection;
function constrained(){return /Android|iPhone|iPad|iPod|MicroMessenger/i.test(nav.userAgent||'')||(nav.platform==='MacIntel'&&nav.maxTouchPoints>1)||!!(net&&(net.saveData||/2g|3g/.test(net.effectiveType||'')))}
function limit(p,ms,onTimeout,late){return new Promise((ok,bad)=>{let ended=false;const timer=setTimeout(()=>{if(ended)return;ended=true;try{onTimeout?.()}catch{}bad(Error('asset timeout'))},ms);Promise.resolve(p).then(v=>{if(ended){try{late?.(v)}catch{}return}ended=true;clearTimeout(timer);ok(v)},e=>{if(ended)return;ended=true;clearTimeout(timer);bad(e)})})}
function group(n){if(Number(n)>=80&&Number(n)<=104)return 'elite';if(Number(n)>=55&&Number(n)<=79)return 'ordinary';if(n==='palm-atlas')return 'leaf';if(n.startsWith('flower27-')||n.startsWith('support-'))return 'effects';if(/^(root|bark|leaf)-/.test(n)&&!/^(root-idle-|bark-idle-|leaf-wait-)/.test(n)&&n!=='root-portrait'&&n!=='bark-portrait')return n.split('-')[0];return 'core'}
function get(k){
 if(!keys.includes(k))return Promise.reject(Error('unknown battle pack'));
 if(cache.has(k))return cache.get(k);
 const controller=typeof AbortController==='function'?new AbortController():null;
 const path='assets/battle-fast/'+k+(k==='elite'?'-v68.bin':k==='ordinary'?'-v67.bin':'-v66.bin');
 const opts={cache:'default'};if(controller)opts.signal=controller.signal;
 if(controller)inflight.set(k,controller);const p=limit(Promise.resolve().then(()=>fetch(path,opts)).then(r=>{if(!r.ok)throw Error('pack HTTP '+r.status);return r.arrayBuffer()}),constrained()?9000:15000,()=>controller?.abort()).then(buf=>{
  if(buf.byteLength<6)throw Error('bad pack');
  let n=new DataView(buf).getUint32(0,true);if(n<2||n>buf.byteLength-4)throw Error('bad pack');
  const base=4+n,meta=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,n)));
  if(!Array.isArray(meta)||meta.some(a=>!Array.isArray(a)||a.length!==4||a[1]<0||a[2]<1||base+a[1]+a[2]>buf.byteLength))throw Error('bad pack directory');
  return {buf,base,meta,bytes:buf.byteLength};
 });
 cache.set(k,p);p.then(v=>{if(cache.get(k)===p)sizes.set(k,v.bytes)},()=>{if(cache.get(k)===p){cache.delete(k);sizes.delete(k)}}).finally(()=>{if(inflight.get(k)===controller)inflight.delete(k)});return p
}
let warming=false;
function warm(){if(warming||constrained())return;warming=true;get('core').catch(()=>{warming=false})}
async function decode(pack,name){let a=pack.meta.find(x=>x[0]===name);if(!a)throw Error('missing image '+name);
 const blob=new Blob([new Uint8Array(pack.buf,pack.base+a[1],a[2])],{type:a[3]});
 if(!constrained()&&typeof createImageBitmap==='function'){try{return await limit(createImageBitmap(blob),5000,null,b=>b?.close?.())}catch{}}
 return new Promise((ok,bad)=>{let url=URL.createObjectURL(blob),im=new Image(),ended=false,timer;
 const finish=(error)=>{if(ended)return;ended=true;clearTimeout(timer);im.onload=im.onerror=null;URL.revokeObjectURL(url);if(error){im.removeAttribute('src');bad(error)}else ok(im)};
 im.decoding='async';im.onload=()=>finish();im.onerror=()=>finish(Error('image decode'));timer=setTimeout(()=>finish(Error('image decode timeout')),6500);
 try{im.src=url}catch(e){finish(e)}
 })
}
 // Only call when the owning battle frame has been removed. Release JavaScript
 // buffers, not the browser's verified download cache or any player data.
 function releaseInactive(){if(!constrained())return false;for(const c of inflight.values())c.abort();inflight.clear();cache.clear();sizes.clear();warming=false;return true}
 function snapshot(){return {groups:[...cache.keys()],pending:inflight.size,bytes:[...sizes.values()].reduce((n,v)=>n+v,0)}}
 g.BattlePacks={keys,get,warm,group,decode,constrained,releaseInactive,snapshot};
})(window);

;

;/* wind47-sfx.js */
(function(g){
'use strict';
// Original non-musical effects. Background music and sound effects are distinct.
// In embedded battles use the parent city AudioContext unlocked by the actual
// challenge/auto-challenge gesture, rather than an autoplay-blocked new frame.
const KEY='city-sfx-enabled',FILES={tailwind:'tailwind.ogg',guard:'guard.ogg','gust-inhale':'gust-inhale.ogg','gust-release':'gust-release.ogg','field-inhale':'field-inhale.ogg','field-release':'field-release.ogg'};
const desired={tailwind:.15,guard:.14,'gust-inhale':.13,'gust-release':.17,'field-inhale':.14,'field-release':.18};
let ctx=null,analyser=null,loading=null,buffers={},gains={},decoded={},active=new Set(),lastState=null,seen=new WeakSet(),pending=[],used=false,lastRms=0,maxRms=0,maxPeak=0,stats={plays:0,suppressed:0,attempts:0,errors:0,last:null,queued:0,unlockErrors:0};
function muted(){try{return localStorage.getItem(KEY)==='0'}catch{return false}}
function host(){try{if(g.parent!==g&&g.parent.Wind47SFX?.version===102&&g.parent.Wind47SFX!==api)return g.parent.Wind47SFX}catch{}return null}
function makeContext(){if(ctx)return ctx;try{const AC=g.AudioContext||g.webkitAudioContext;if(!AC)return null;ctx=new AC();ctx.addEventListener?.('statechange',()=>g.dispatchEvent?.(new Event('game-sfx-context')));if(ctx.createAnalyser){analyser=ctx.createAnalyser();analyser.fftSize=2048;analyser.connect(ctx.destination)}return ctx}catch{stats.errors++;return null}}
function stop(){for(const a of active)try{a.stop()}catch{}active.clear();pending=[];lastRms=0}
function measureBuffer(b){let peak=0,sum=0,count=0;if(!b?.getChannelData)return {peak:0,rms:0};for(let k=0;k<b.numberOfChannels;k++){const x=b.getChannelData(k);for(let i=0;i<x.length;i++){const a=Math.abs(x[i]);peak=Math.max(peak,a);sum+=a*a;count++}}return {peak,rms:count?Math.sqrt(sum/count):0}}
function warm(){const h=host();if(h)return h.warm();if(loading)return loading;if(!makeContext())return Promise.resolve(false);
 loading=Promise.all(Object.entries(FILES).map(async([k,v])=>{try{const r=await fetch('assets/wind47/sfx/'+v+'?v=102-audible-sfx');if(!r.ok)throw Error(r.status);const b=await ctx.decodeAudioData(await r.arrayBuffer()),m=measureBuffer(b);buffers[k]=b;decoded[k]=m;gains[k]=m.rms>0?Math.min(1.9,.78/Math.max(.001,m.peak),Math.max(.7,desired[k]/m.rms)):.85;return true}catch{stats.errors++;return false}})).then(a=>a.every(Boolean));return loading}
function unlock(){const h=host();if(h)return h.unlock();const a=makeContext();if(!a)return;if(used||document.querySelector?.('#arena'))warm();if(a.state==='suspended')a.resume().catch(()=>{stats.unlockErrors++})}
function cue(event){if(event.event==='cast'&&['gust','field'].includes(event.kind))return event.kind+'-inhale';if(event.event==='release'&&['gust','field'].includes(event.kind))return event.kind+'-release';if(event.event==='release'&&['tailwind','guard'].includes(event.kind))return event.kind;return null}
function rate(s){return Math.max(.35,Math.min(1.8,(s?.speed||1)*(s?.timeScale||1)))}
function canPlay(k){return !document.hidden&&!muted()&&ctx?.state==='running'&&!!buffers[k]}
function play(k,s){if(!canPlay(k))return false;try{const src=ctx.createBufferSource(),gain=ctx.createGain();src.buffer=buffers[k];src.playbackRate.value=rate(s);gain.gain.value=(gains[k]||.85)*(.455*2/3)*(k==='field-release'?.90:1);src.connect(gain);gain.connect(analyser||ctx.destination);active.add(src);src.onended=()=>{active.delete(src);try{src.disconnect();gain.disconnect()}catch{}};src.start();stats.plays++;stats.last=k;return true}catch{stats.errors++;return false}}
function meter(){if(!analyser||!active.size){lastRms=0;return}try{const x=new Float32Array(analyser.fftSize);analyser.getFloatTimeDomainData(x);let sum=0,peak=0;for(const a of x){sum+=a*a;peak=Math.max(peak,Math.abs(a))}lastRms=Math.sqrt(sum/x.length);maxRms=Math.max(maxRms,lastRms);maxPeak=Math.max(maxPeak,peak)}catch{}}
function tick(s){const h=host();if(h)return h.tick(s);if(!s||!Array.isArray(s.units))return;
 if(s!==lastState){stop();seen=new WeakSet();lastState=s}
 if(!s.units.some(u=>u.id===47))return;used=true;warm();
 const blocked=document.hidden||muted()||s.phase==='done';
 if(blocked)stop();else for(const a of active)a.playbackRate.value=rate(s);
 const now=performance.now();
 for(const e of s.breezeLog||[]){if(seen.has(e))continue;seen.add(e);const k=cue(e);if(!k)continue;stats.attempts++;
  if(blocked||s.phase!=='run'||s.time-e.time>.5){stats.suppressed++;continue}
  if(!play(k,s)){pending.push({k,at:now,sim:e.time});stats.queued++}
 }
 if(!blocked){pending=pending.filter(e=>{if(now-e.at>850||s.time-e.sim>1){stats.suppressed++;return false}return !play(e.k,s)})}
 meter()
}
function getStats(){const h=host();if(h)return {...h.stats(),hosted:true};meter();return {...stats,ready:Object.keys(buffers).length,durations:Object.fromEntries(Object.entries(buffers).map(([k,b])=>[k,b.duration])),decodedRms:Object.fromEntries(Object.entries(decoded).map(([k,m])=>[k,m.rms])),gains:Object.fromEntries(Object.entries(gains).map(([k,v])=>[k,v*(.455*2/3)*(k==='field-release'?.90:1)])),active:active.size,muted:muted(),musicMuted:localStorage.getItem('city-music-enabled')==='0',contextState:ctx?.state||'unavailable',currentTime:ctx?.currentTime||0,signalRms:lastRms,maxSignalRms:maxRms,maxSignalPeak:maxPeak,hosted:false}}
function change(){if(muted())stop();else unlock()}
for(const name of ['pointerdown','touchend','click','keydown'])document.addEventListener(name,unlock,{capture:true,passive:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else if(used)unlock()});
g.addEventListener?.('storage',e=>{if(e.key===KEY)change()});g.addEventListener?.('game-sfx-change',change);
const api={version:102,warm,tick,unlock,stop:()=>{const h=host();if(h)return h.stop();stop()},stats:getStats};g.Wind47SFX=api;
})(window);

;

;/* mobile-battle-assets.js */
(function(){'use strict';
const VERSION='118-bootstrap-v1',cacheName='mengbeast-mobile-'+VERSION;
const manifest={"portraits/100.png":{"bytes":8008,"target":"portraits/100.webp"},"portraits/101.png":{"bytes":9952,"target":"portraits/101.webp"},"portraits/102.png":{"bytes":9790,"target":"portraits/102.webp"},"portraits/103.png":{"bytes":9308,"target":"portraits/103.webp"},"portraits/104.png":{"bytes":9098,"target":"portraits/104.webp"},"portraits/25.png":{"bytes":9522,"target":"portraits/25.webp"},"portraits/26.png":{"bytes":7772,"target":"portraits/26.webp"},"portraits/27.png":{"bytes":9100,"target":"portraits/27.webp"},"portraits/28.png":{"bytes":6482,"target":"portraits/28.webp"},"portraits/29.png":{"bytes":8214,"target":"portraits/29.webp"},"portraits/30.png":{"bytes":6520,"target":"portraits/30.webp"},"portraits/31.png":{"bytes":6878,"target":"portraits/31.webp"},"portraits/32.png":{"bytes":5886,"target":"portraits/32.webp"},"portraits/33.png":{"bytes":5810,"target":"portraits/33.webp"},"portraits/34.png":{"bytes":6808,"target":"portraits/34.webp"},"portraits/35.png":{"bytes":5994,"target":"portraits/35.webp"},"portraits/36.png":{"bytes":6982,"target":"portraits/36.webp"},"portraits/37.png":{"bytes":6522,"target":"portraits/37.webp"},"portraits/38.png":{"bytes":6096,"target":"portraits/38.webp"},"portraits/39.png":{"bytes":6012,"target":"portraits/39.webp"},"portraits/40.png":{"bytes":6922,"target":"portraits/40.webp"},"portraits/41.png":{"bytes":6948,"target":"portraits/41.webp"},"portraits/42.png":{"bytes":6292,"target":"portraits/42.webp"},"portraits/43.png":{"bytes":6848,"target":"portraits/43.webp"},"portraits/44.png":{"bytes":7246,"target":"portraits/44.webp"},"portraits/45.png":{"bytes":5712,"target":"portraits/45.webp"},"portraits/46.png":{"bytes":6442,"target":"portraits/46.webp"},"portraits/47.png":{"bytes":7244,"target":"portraits/47.webp"},"portraits/48.png":{"bytes":6162,"target":"portraits/48.webp"},"portraits/49.png":{"bytes":6718,"target":"portraits/49.webp"},"portraits/50.png":{"bytes":7358,"target":"portraits/50.webp"},"portraits/51.png":{"bytes":5884,"target":"portraits/51.webp"},"portraits/52.png":{"bytes":6242,"target":"portraits/52.webp"},"portraits/53.png":{"bytes":7038,"target":"portraits/53.webp"},"portraits/54.png":{"bytes":6214,"target":"portraits/54.webp"},"portraits/55.png":{"bytes":5330,"target":"portraits/55.webp"},"portraits/56.png":{"bytes":6106,"target":"portraits/56.webp"},"portraits/57.png":{"bytes":5616,"target":"portraits/57.webp"},"portraits/58.png":{"bytes":6102,"target":"portraits/58.webp"},"portraits/59.png":{"bytes":6762,"target":"portraits/59.webp"},"portraits/60.png":{"bytes":4542,"target":"portraits/60.webp"},"portraits/61.png":{"bytes":5986,"target":"portraits/61.webp"},"portraits/62.png":{"bytes":4522,"target":"portraits/62.webp"},"portraits/63.png":{"bytes":5620,"target":"portraits/63.webp"},"portraits/64.png":{"bytes":4848,"target":"portraits/64.webp"},"portraits/65.png":{"bytes":5978,"target":"portraits/65.webp"},"portraits/66.png":{"bytes":5428,"target":"portraits/66.webp"},"portraits/67.png":{"bytes":5104,"target":"portraits/67.webp"},"portraits/68.png":{"bytes":5288,"target":"portraits/68.webp"},"portraits/69.png":{"bytes":6160,"target":"portraits/69.webp"},"portraits/70.png":{"bytes":5210,"target":"portraits/70.webp"},"portraits/71.png":{"bytes":5784,"target":"portraits/71.webp"},"portraits/72.png":{"bytes":6630,"target":"portraits/72.webp"},"portraits/73.png":{"bytes":6262,"target":"portraits/73.webp"},"portraits/74.png":{"bytes":5284,"target":"portraits/74.webp"},"portraits/75.png":{"bytes":6578,"target":"portraits/75.webp"},"portraits/76.png":{"bytes":5758,"target":"portraits/76.webp"},"portraits/77.png":{"bytes":4768,"target":"portraits/77.webp"},"portraits/78.png":{"bytes":4898,"target":"portraits/78.webp"},"portraits/79.png":{"bytes":6406,"target":"portraits/79.webp"},"portraits/80.png":{"bytes":10036,"target":"portraits/80.webp"},"portraits/81.png":{"bytes":9722,"target":"portraits/81.webp"},"portraits/82.png":{"bytes":8296,"target":"portraits/82.webp"},"portraits/83.png":{"bytes":9670,"target":"portraits/83.webp"},"portraits/84.png":{"bytes":8306,"target":"portraits/84.webp"},"portraits/85.png":{"bytes":8226,"target":"portraits/85.webp"},"portraits/86.png":{"bytes":8016,"target":"portraits/86.webp"},"portraits/87.png":{"bytes":9684,"target":"portraits/87.webp"},"portraits/88.png":{"bytes":9616,"target":"portraits/88.webp"},"portraits/89.png":{"bytes":10508,"target":"portraits/89.webp"},"portraits/90.png":{"bytes":7764,"target":"portraits/90.webp"},"portraits/91.png":{"bytes":9074,"target":"portraits/91.webp"},"portraits/92.png":{"bytes":7956,"target":"portraits/92.webp"},"portraits/93.png":{"bytes":9890,"target":"portraits/93.webp"},"portraits/94.png":{"bytes":8024,"target":"portraits/94.webp"},"portraits/95.png":{"bytes":7904,"target":"portraits/95.webp"},"portraits/96.png":{"bytes":6672,"target":"portraits/96.webp"},"portraits/97.png":{"bytes":8334,"target":"portraits/97.webp"},"portraits/98.png":{"bytes":9454,"target":"portraits/98.webp"},"portraits/99.png":{"bytes":7370,"target":"portraits/99.webp"},"p25.png":{"bytes":11392,"target":"p25.webp"},"p27.png":{"bytes":9996,"target":"p27.webp"},"p28.png":{"bytes":8122,"target":"p28.webp"},"p29.png":{"bytes":10116,"target":"p29.webp"},"p30.png":{"bytes":7724,"target":"p30.webp"},"p37.png":{"bytes":8740,"target":"p37.webp"},"p38.png":{"bytes":8600,"target":"p38.webp"},"p39.png":{"bytes":7050,"target":"p39.webp"},"p40.png":{"bytes":8486,"target":"p40.webp"},"p41.png":{"bytes":8868,"target":"p41.webp"},"p42.png":{"bytes":7126,"target":"p42.webp"},"root-portrait.webp":{"bytes":9768,"target":"root-portrait.webp"},"bark-portrait.webp":{"bytes":9580,"target":"bark-portrait.webp"},"root-idle-left.webp":{"bytes":4872,"target":"root-idle-left.webp"},"bark-idle-left.webp":{"bytes":4726,"target":"bark-idle-left.webp"},"mage-left.png":{"bytes":8754,"target":"mage-left.webp"},"root-idle-right.webp":{"bytes":4686,"target":"root-idle-right.webp"},"bark-idle-right.webp":{"bytes":4910,"target":"bark-idle-right.webp"},"mage-right.png":{"bytes":8390,"target":"mage-right.webp"},"root-idle-up.webp":{"bytes":4762,"target":"root-idle-up.webp"},"bark-idle-up.webp":{"bytes":4146,"target":"bark-idle-up.webp"},"mage-up.png":{"bytes":12626,"target":"mage-up.webp"},"root-idle-down.webp":{"bytes":4772,"target":"root-idle-down.webp"},"bark-idle-down.webp":{"bytes":4190,"target":"bark-idle-down.webp"},"mage-down.png":{"bytes":12544,"target":"mage-down.webp"},"p27-facing-left.webp":{"bytes":7894,"target":"p27-facing-left.webp"},"leaf-wait-left.webp":{"bytes":6574,"target":"leaf-wait-left.webp"},"wave32/form-left.webp":{"bytes":9672,"target":"wave32/form-left.webp"},"wave32/original-left.webp":{"bytes":6562,"target":"wave32/original-left.webp"},"p27-facing-right.webp":{"bytes":7934,"target":"p27-facing-right.webp"},"leaf-wait-right.webp":{"bytes":6562,"target":"leaf-wait-right.webp"},"wave32/form-right.webp":{"bytes":9060,"target":"wave32/form-right.webp"},"wave32/original-right.webp":{"bytes":6170,"target":"wave32/original-right.webp"},"forms/25/side-idle.webp":{"bytes":7486,"target":"forms/25/side-idle.webp"},"forms/25/front-idle.webp":{"bytes":12252,"target":"forms/25/front-idle.webp"},"wave32/form-front.webp":{"bytes":10674,"target":"wave32/form-front.webp"},"wind47/front-434.webp":{"bytes":5924,"target":"wind47/front-434.webp"},"bubble-marsh/base-soft.webp":{"bytes":43962,"target":"bubble-marsh/base-soft.webp"},"ancient-forest/base.webp":{"bytes":62156,"target":"ancient-forest/base.webp"},"ancient-forest/foreground.webp":{"bytes":12452,"target":"ancient-forest/foreground.webp"}};
Object.assign(manifest,{
 'journey/water-trail.webp':{target:'journey/water-trail.webp',direct:'assets/journey/water-trail.webp?v=93-water401-unified',bytes:351022},
 'journey/forest-trail.webp':{target:'journey/forest-trail.webp',direct:'assets/journey/forest-trail.webp',bytes:553684},
 'journey/dream-panorama-water.webp':{target:'journey/dream-panorama-water.webp',direct:'assets/journey/dream-panorama-water.webp?v=93-water402-unified',bytes:190010},
 'journey/dream-panorama.webp':{target:'journey/dream-panorama.webp',direct:'assets/journey/dream-panorama.webp?v=91-continuous',bytes:285202}
});
Object.assign(manifest,{"mage25/ancient-tree.webp":{"bytes":27670,"target":"mage25/ancient-tree.webp"},"forms/25/spectral-tree.webp":{"bytes":50598,"target":"forms/25/spectral-tree.webp"},"flower27-bed.webp":{"bytes":20244,"target":"flower27-bed.webp"},"flower27-fruit.webp":{"bytes":7244,"target":"flower27-fruit.webp"}});
Object.assign(manifest,{"support-pose-1.webp":{target:"support-pose-1.webp",direct:"assets/support-pose-1.webp?v=56",bytes:76618}});
const memory=new Map(),pending=new Map(),failedKeys=new Set();
const clean=path=>String(path||'').split('?')[0].replace(/^\.\//,'').replace(/^assets\//,'').replace(/^mobile-bootstrap\//,'');
function key(path){const x=clean(path);if(manifest[x])return x;const n=Object.keys(manifest).find(k=>manifest[k].target===x);if(n)return n;throw Error('Unknown compact asset: '+x)}
function url(path){const m=manifest[key(path)];return new URL(m.direct||('assets/mobile-bootstrap/'+m.target+'?v='+VERSION),location.href).href}
const waitBound=(promise,ms=1500)=>Promise.race([Promise.resolve(promise).catch(()=>null),new Promise(ok=>setTimeout(()=>ok(null),ms))]);
let cachePromise=null;
async function cache(){if(!('caches'in window))return null;if(!cachePromise)cachePromise=waitBound(caches.open(cacheName));return cachePromise}
function abortError(){return new DOMException('Download stopped','AbortError')}

const contentHashes={"portraits/100.png":"61a0384754b0415bb752f29cabb7d7e612e576e178ace2064c71fcedf177064c","portraits/101.png":"16a3a0e3611f689d1e6dd12c1776c8411829c6a147a75bfa7ed5592f73350ce5","portraits/102.png":"42f711d0ca85a1a52b540681b75b5380a97e6e539fb807ddabe9f59c08a2f5be","portraits/103.png":"18f5375be77521069db6be4529a76f69c78550bbdaea3214306eed8b1db67c44","portraits/104.png":"0c1d596bfedc36da772463fb83ffd88a53ff806746ef3189a0deb3c0c448d610","portraits/25.png":"8f8d9ed04386207851ea3ea2b6dae5fbd079cb85ee0b68b70be5a8091ed60cdc","portraits/26.png":"f4cc417da6ddc73b40849c98cfee427bbebf148bda5d9a9f3c8609426722a02f","portraits/27.png":"fbb000d978c1fc8469f7829536b52b00aae78eb57bc0d8e30c003111d5c3eecc","portraits/28.png":"9a4dc8a541c4921fff982a540898250cbf6af01d7fe5a1564cd10d1e9e7c30ac","portraits/29.png":"7abe4481efae6a450f1b604f143ac6ae2223ef8011c811fb773a4539413cefe1","portraits/30.png":"b105e4886fd102ba69438fff9075451500433db8ed538204b025f8c7f48c1d68","portraits/31.png":"a4e018d5ffde3e679a6a4720fb24e6c25973b9f101707b4d539f9b479f256f00","portraits/32.png":"e31fc1e990be875765000688322cc2c3fdafae178165c57346fc9943fb1342d0","portraits/33.png":"4f8e9deb99837b0af5959af58beb4528236d5f0b3f07b9d1525f75f49a71052f","portraits/34.png":"b9f40f5daec8a7e1c92b06afb03fc2aa907ec1f87d46fc8a7734d64704c97803","portraits/35.png":"37f7eec6d570f2c75d4af379e4a522075b71ea8c1611f5e44739773e9b140120","portraits/36.png":"562f20d88e1cadc12055a6278609d84f649ca861dd6a459519ad4a23b8b02530","portraits/37.png":"8a25a83b9ecfb5ddbfa9bee9ed492ed1765d7e968c22e199bb3a3efa2eeedeb4","portraits/38.png":"53fac99b20e89c39bbea2a106d2a52d3689a6048a149141f98a5b2186b7b18d4","portraits/39.png":"8179b295496e7cc81081aecb13d64dee241f9170abe83658c17b0f199a0a9b1b","portraits/40.png":"349916ca5b9bd6218154a75b9e884e4f86bc93448c09c77868a3623dec9b9c63","portraits/41.png":"9bc564cda1dd5f735eb0b27513ee088123d363e6c85c61e189f2de51e47bcf60","portraits/42.png":"d020a008127230dab8f572687b5deca411d456f49e245e05c67bca5f80f280b7","portraits/43.png":"76af149071bba1b7919237d2fe45c9ede31b698b2c6c74a125fae96e12e25b39","portraits/44.png":"9e805704b234e22f0adce954434a6f6f92e62e8ed52d128a5cba2acc64d44499","portraits/45.png":"903d7647aa41dd8e56f043c0ac35adfeda49b88db388917bb3c22ceed6417698","portraits/46.png":"3a5d5d44fd86fe1d929e8f20f145a1a185dfdaf370561c1e1dc34b1d72294b1b","portraits/47.png":"cd6997dde6e71a76d76a893bb1b14b77582cf759b5adffaa00b947cb63421b66","portraits/48.png":"29a5a9c67610c6d7f735217c3e72b15cc1b18c76c18721617f023319aaba7170","portraits/49.png":"7a17f6be5b9ce0afcee6003d06aba29e02131878e7d9a876be910521da5c3a4e","portraits/50.png":"9c7494a6ffb8169f96c8fc68af4199c24c934c38ac31d8bf252e69f8050abc10","portraits/51.png":"29d884a6149905f88c2ee49e4d5e51dd1b5fa6b6f33d221b390682ea58cd2d71","portraits/52.png":"e63e0f45fe9a7859cf250df1dde2f7be19e1e6d69e0c261a27f21bc6bb5521a3","portraits/53.png":"248e6abecef2ee6db0c559348e56bb773a9f0587d844357221bcdbeecc61d06f","portraits/54.png":"15f0caa0bfef59577014cdd67dc0d451fe814ede8109eeccf1ef849547983d40","portraits/55.png":"bc0c167d81371b22e5a49329241f43274d48c647f837260e96ff77d0e973f47d","portraits/56.png":"5703d7a7b41b40987c81e4aa0b020a8b6c370e339b0925a43f3cb1750c5bd964","portraits/57.png":"b0c7fa94a2185f0bdf88fc49c6b2cab1cef2aa171b7f05c9cd0ef8a2beb9dd4f","portraits/58.png":"f6504cddb2642cbe5291ed2d4505b3785e3b3e9ca2ee4867eb9119952773e155","portraits/59.png":"60fc8ca89aef2eb6315c05dbad767e19ced57b4f3b38372a6ef94e40284f4ffc","portraits/60.png":"dcd271a69340eb7f4d49bbe7f6a1fa2fa53582e4db9165a8b3786649d27c0b43","portraits/61.png":"4a34b5785bae2c39d71f5a61443314d86e6c49475d6114cee2f3a8271455758e","portraits/62.png":"de1468fd84446a59fcae425108828c41e01e0b6a89768d57b99cd00ac0350fad","portraits/63.png":"6303a83b27e9db00074bae1b7a69a67b858ec2f996678be9d57227d9bb455b22","portraits/64.png":"4735ac2d1fbae6feb34c04c65ea40d570ac6037394c467ab4b5fd036a138986c","portraits/65.png":"2989ff1471c0d287b8c91815db632de265b681b3482d633cfc59fedfe50f691f","portraits/66.png":"64df75278d770bb6aa00961eb9cb0208194440ffc7ffb4a51d38b882e5bb705e","portraits/67.png":"db257ab71c1ef8bea60d3bf6ae20f6fb51e74ec487ffa5fd621e4f2397f8f362","portraits/68.png":"8597cb11b9580e5e329a075b2413e885d6c71761d3e43af16fe746f4b5247b75","portraits/69.png":"4d235ff20c9f71ebf2eb0d8ee74d0b271ab9286bbed917f0603345549016da98","portraits/70.png":"b0798b18ca4fcae9354d305c9a0ca985caeb44240389d47eeccb72a4feab86f7","portraits/71.png":"6a262b0ad538764ecb257fb641f65935ab832c430a760aa89e059480af02c936","portraits/72.png":"b5ee09c17cb2e5f1c66ea20b55b9d66d37143718bdd584234913ba91b447547d","portraits/73.png":"6360d3d44e203988870fac9e585c051388e6e099a7d139bf88b292c5f486feb7","portraits/74.png":"c8f3914cdd00153fa07ebdb8ee4e67e52c3ab69ae3c2b1bbae6b207a0cdbdac8","portraits/75.png":"f8bc9b8ec5692ae3641097fd6d0c294c27ce616c9ff04ac7c4384fb719cd4cca","portraits/76.png":"4ff71dd117af897e6530871a91c0a3fe54dadbea1a4bbc664d224937f9827bff","portraits/77.png":"2c0d9d7e50362150dfa778c769af9f4f6d72815992944d2727e565112dbc764d","portraits/78.png":"0af8f679bb2ce2ed17044e4d59e5fbcf93d2da8abf2b9450d90fc49f023231f8","portraits/79.png":"2db327bcf081c4aefc5adad1f2d155be80490be1f16e1e45ec746634c49f5354","portraits/80.png":"d1a8a66c9d569c4114c1347f50fcc9b8c9226ed528715b6ce18516fa3ac4feb1","portraits/81.png":"05f86234b4fe2d0c676d2b6e5416615c4b08815877ebcb97754e92fdaaebb801","portraits/82.png":"bb7dcbc841d6dda25f15211dbe9fc4e2412e6ad1cbb4e372170794b633cc33da","portraits/83.png":"30c34e473a2241dd5ecb7f1424e5d3162d427d8a743a457498b561872c66155d","portraits/84.png":"de00ecf87ee5e8f761a5041ebd927b8f5b0d35ac389e4a2e13910946904b4ac4","portraits/85.png":"c2f22d0ae3e06ed557904f5186d36f5e41a39291bd7e98b4ae11eff2a00b89cf","portraits/86.png":"4851200a8fe350273ea09fa719a5f9009d72e84c0a5c7ae90129289906fefa74","portraits/87.png":"936e05f538292d195fe676f69d0c9061ad3729963b5d83fb390fb2b7a961347f","portraits/88.png":"bcd8e372910ae8177f2b8c11916664a75846dd29bc0fd89c5c852b0b60975b53","portraits/89.png":"9c9ce2fa65ad4443356bce38658b096c0ca1c76b6d5a5aeb42e273566442e944","portraits/90.png":"445876b29b4fa0b24ae43d537e42a7301477a14a05ff59ba7da7fb4f9b1b0632","portraits/91.png":"6163b29170638a8606fe487165270730b5f459fcfacbd9c963a70e2d4fef4592","portraits/92.png":"225ae9d53a4d536d290290e1e149ac29ea688d61901125a0a6aafaf88469b4a0","portraits/93.png":"e2ef4c0d9855960e5326a0be50ee896331a93331d726062112d36ffb4b2ec50e","portraits/94.png":"f43db076d39c2b2ebc8f9081fb5b79ab85e0391813fbc763153146fcdb7a6520","portraits/95.png":"b8efdae50b40d4e6dede555c579c0b984f30ecf9b8137f8353a0b3a75648b71f","portraits/96.png":"59892e9ceec474a75d0ea4c62217344ada7920cc776b61482e7c23c881263301","portraits/97.png":"b5998ce74d2294a2029a1e70ea905888808b1725149e540c2f8c1a1b8604f335","portraits/98.png":"de409db09310ed9c09a8c3b45ac9ed9f41eb89c10562811345f7378328a16d65","portraits/99.png":"fb588c6b4c0ab7a31fb48c8c4cade5698097600463ca130fe6c645759896510f","p25.png":"357adc87560d647a5f0143287d12b5b9d3cfd52722c27e9576e2af31575608e9","p27.png":"51b2ac2cf50a7d22e1ad3d32cdb9e0d8782a290834ff672dfe6c87ec03154283","p28.png":"6c7c492d92aca5c713d0bff992d11158020ac00916b4cf7da17af9ba190b3ef9","p29.png":"0f9a0ce4b4309fae93bd22d01a9c368145b0f0e7c3f242beb65d26f636e3ab13","p30.png":"fe7c9ec12b54bd9474671776b05596fdbb7c03d4afdccae2c164b20d0e318422","p37.png":"4856c6e7d384b4ed68264ac39ce06814b69d83bcff2481a286ecc4b116a2780a","p38.png":"d362a7961efed9d3ce5e08ef599da13ad70d414e4991c2bdd53df8be4859c652","p39.png":"f8936a9155992f6e5e0b9aeac795ebbc59d70aae1cdb87246937568b5b2f7b14","p40.png":"0239382e25ced7883ffb249c43b289a7b1ec403532a1688c97855d684838bf75","p41.png":"b4e3231aef57c89177debd59b74986bc894461186e2f13228904ca521a93f44e","p42.png":"0ed9c85f2ab8910ecaa17d451aaa8b3d2976b5ddfe10d730678d739488e1b046","root-portrait.webp":"be6761e5d9a36060af11906c5a759c63325685adadce962b06ff50923090e760","bark-portrait.webp":"7d16de48f641f1032fd0f2713a962588e898b4c53a11f1f5fd355eefa11d1531","root-idle-left.webp":"32eedb0c0dacda222f7964f65072973f4108f595cc8e9302e971d0d43fb5db9e","bark-idle-left.webp":"82370cf03fc096ba69f73b5f3d76a2db0e90a50caf2e8507f3d0c506f82bf03a","mage-left.png":"c02d09a734d07c245015cff0b911f5b381c7532a783d0322f845bbb1fd4b72b1","root-idle-right.webp":"ef71ff35484d638edbc52c60cd69633a9125ef6a251a23ac9e6bec20b378af96","bark-idle-right.webp":"9e8df6c46c908eacca6c840c7da1ebde074b2d061b768a767f5ca09ba3868893","mage-right.png":"a455cd3fdf1c69c1700dddc071c3889d3579a7e3805f5d459503e7103b279896","root-idle-up.webp":"83d2f431af0b2e8a9d84bb035bd01af573c78d13803b370a1300bae4bcef4f3f","bark-idle-up.webp":"cb82cb5a33aaa4889eda5387e4dde01e3029646ced371c55601a5356eaef409a","mage-up.png":"14c1f53f49c385aeca63aed341cf7b96ddc4f408b41514c05e591efc2654d7d8","root-idle-down.webp":"778f7ff38affda9d2899add32d59a22e7fd082699dd6279e11deedf8961b9967","bark-idle-down.webp":"8a782a6046e654884f524cb293ae03a0e0cfade0e0a769c56590c45933ff1ed6","mage-down.png":"e04e5bd7b2f1a98a9e87e5c26f0fe90652c72ae4eb814a752470c48ae13f8c99","p27-facing-left.webp":"10cbf9211cf4a71f9c5eecff439bf97e8f42d363a28bd2c215b7dba446c7b6a0","leaf-wait-left.webp":"9df9c01ed566691c6cd8d09e866ac2485813cd426dacf5cede3c516697ff14b5","wave32/form-left.webp":"0e9da8c2cc09bf75fa2e1b303d79c4a1da723b7b2efcf329668d4ca419a80407","wave32/original-left.webp":"810d072a324e2813d99fe66f74a300daa559720471681d834563f70e202c0478","p27-facing-right.webp":"8c8fda6f962be72776a28e94a52c9f93ad8cee24c3a226c2687c827ee36d6128","leaf-wait-right.webp":"f03a8aa740235ae8a1b414b3f99671436db7386948db1b8e349ee65a24801733","wave32/form-right.webp":"ac56c056c7327ba9ed5a7d6e582f7a791e9b3edac4f99730bac1515533865548","wave32/original-right.webp":"19c66b230b968014aedfdd11d5d4b45e9f93c8149b603cae404ea0437ca83186","forms/25/side-idle.webp":"e1d2699793fe1001977d9c5b4161ad91e74c41586c22ee60263778d440ab505f","forms/25/front-idle.webp":"ad78a0b55e8cce2b182f015305603ea6eb44286902c91cf3f33ae2cbf87312c1","wave32/form-front.webp":"30261075c0e5e3e7009e6fe8a374793e226dad58a219199052b08e0dad70e658","wind47/front-434.webp":"d5cbdf0d10629fd4bb64a1551bf3a6fd5a87333f216cdf9e9463a65628e520ff","bubble-marsh/base-soft.webp":"12d7cafe748016a0bff9b76fb828592bd7dfc4d91e84a0350a2d6ca8d0386ed8","ancient-forest/base.webp":"ecdebec4906ff5deec55a7216febe6c149cc49e18f15c453c79bdf5664687965","ancient-forest/foreground.webp":"0e8c91c0e6b6bd330f4db9139bb77ee1bb2587eb0037ff8d113bd1ebf7eb9e61","journey/water-trail.webp":"70dc54b6aac242a2b4cdd3edf1c92f2344c8a4ec0c8103038a602c79ca6a899b","journey/forest-trail.webp":"d83bbb33dbc6441682c937c071b1976b82974d656d0ed7109f2df99cd4e666e5","journey/dream-panorama-water.webp":"851d632bce1bb7ef2f526d7c556a906599b6cd0b99ebcf591d40f3adf8af5f33","journey/dream-panorama.webp":"fbb5896ac4b99ccf44796f3cab72f31e69492f9384fbfe96d225d51469cf251c","mage25/ancient-tree.webp":"ac84e303d67ac899e75557f235e6cff95b995b19c82da56f11eab29af164ef1d","forms/25/spectral-tree.webp":"c78a66b4e64f49b49a501c28893962dd646572b3f275f16d4757b2723c016aab","flower27-bed.webp":"199a6526e70cd1991712cc8790151bc71a5811af0f4d9323e7911192373a292b","flower27-fruit.webp":"4617d75b39ef31482d8218c0cae6211032eb85dba70c3afda4a807ec5e5417ee","support-pose-1.webp":"00728fa96bc5adacc8386f40c1b093570aa00f6dd69f79ea2567573836992c90"};
let fullContentPromise;
async function fullCachedBlob(k){
 if(!window.caches||!window.crypto?.subtle||!contentHashes[k])return null;
 if(!fullContentPromise)fullContentPromise=(async()=>{const names=await waitBound(caches.keys());return names?.includes('mengbeast-full-content-v1')?await waitBound(caches.open('mengbeast-full-content-v1')):null})().catch(()=>null);
 const c=await fullContentPromise;if(!c)return null;const hash=contentHashes[k],u=new URL('__full_game_content__/'+hash,location.href).href;
 try{const r=await waitBound(c.match(u));if(!r?.ok)return null;const b=await waitBound(r.blob());if(b?.size!==manifest[k].bytes)return null;const bytes=await waitBound(b.arrayBuffer());if(!bytes)return null;const h=await waitBound(crypto.subtle.digest('SHA-256',bytes));if(!h)return null;return [...new Uint8Array(h)].map(x=>x.toString(16).padStart(2,'0')).join('')===hash?b:null}catch{return null}
}
async function rawFetchBlob(path,opts={}){
 const k=key(path),m=manifest[k],u=url(path),signal=opts.signal,notify=typeof opts.onProgress==='function'?opts.onProgress:()=>{};
 if(signal?.aborted)throw abortError();
 if(memory.has(k)){notify({loaded:m.bytes,total:m.bytes,cached:true,path:k});return memory.get(k)}
 const full=await fullCachedBlob(k);if(full){memory.set(k,full);notify({loaded:full.size,total:m.bytes,cached:true,path:k});return full}
 let c=await cache(),hit=c&&await waitBound(c.match(u));if(hit){const b=await waitBound(hit.blob(),1500);if(b?.size===m.bytes){memory.set(k,b);notify({loaded:b.size,total:m.bytes,cached:true,path:k});return b}}
 if(signal?.aborted)throw abortError();
 const controller=new AbortController();let timer,hard,received=0,finished=false,fail;const deadline=new Promise((_,reject)=>{fail=reject});
 const stop=()=>{if(!finished){controller.abort();fail(abortError())}};signal?.addEventListener('abort',stop,{once:true});
 function arm(){clearTimeout(timer);timer=setTimeout(()=>{controller.abort();fail(Error('No download progress: '+k))},25000)}
 const run=(async()=>{arm();const retry=failedKeys.has(k),requestURL=retry?new URL(u):u;if(retry)requestURL.searchParams.set('retry',Date.now().toString(36));const r=await fetch(requestURL,{cache:retry?'reload':'force-cache',signal:controller.signal});if(!r.ok)throw Error('HTTP '+r.status+' '+k);const cacheHit=r.headers.get('X-Mengbeast-Full-Cache')==='1';arm();let b;
 if(r.body?.getReader){const rd=r.body.getReader(),parts=[];while(true){const {done,value}=await rd.read();if(done)break;if(controller.signal.aborted)throw abortError();parts.push(value);received+=value.byteLength;notify({loaded:received,total:m.bytes,path:k,cached:cacheHit,network:!cacheHit});arm()}b=new Blob(parts,{type:'image/webp'})}
 else {b=await r.blob();received=b.size;notify({loaded:received,total:m.bytes,path:k,cached:cacheHit,network:!cacheHit})}
 if(controller.signal.aborted||signal?.aborted)throw abortError();if(b.size!==m.bytes)throw Error('Incomplete compact asset '+k+' '+received+'/'+m.bytes);
 failedKeys.delete(k);memory.set(k,b);if(c&&r.headers.get('X-Mengbeast-Full-Cache')!=='1')Promise.resolve().then(()=>c.put(u,new Response(b,{headers:{'Content-Type':'image/webp','Content-Length':String(b.size)}}))).catch(()=>{});
 notify({loaded:b.size,total:m.bytes,path:k,cached:cacheHit,network:!cacheHit});return b;})();
 hard=setTimeout(()=>{controller.abort();fail(Error('Download timeout: '+k))},120000);
 try{return await Promise.race([run,deadline])}catch(e){if(e?.name!=='AbortError')failedKeys.add(k);throw e}finally{finished=true;clearTimeout(timer);clearTimeout(hard);signal?.removeEventListener('abort',stop)}
}
async function fetchBlob(path,opts={}){
 const k=key(path),signal=opts.signal;if(signal?.aborted)throw abortError();
 const old=pending.get(k);if(old){try{const b=old.signal===signal?await old.job:await waitBound(old.job,1500);if(signal?.aborted)throw abortError();if(b?.size===manifest[k].bytes){opts.onProgress?.({loaded:b.size,total:manifest[k].bytes,cached:true,path:k});return b}}catch(e){if(signal?.aborted)throw e}}
 const job=rawFetchBlob(path,opts),entry={job,signal};pending.set(k,entry);try{return await job}finally{if(pending.get(k)===entry)pending.delete(k)}
}
async function prepare(paths,onProgress=()=>{},opts={}){
 const ks=[...new Set(paths.map(key))],tot=ks.reduce((n,k)=>n+manifest[k].bytes,0),bytes=new Map();let done=0,failed=0,i=0;
 function report(status='loading'){onProgress({done,total:ks.length,bytes:[...bytes.values()].reduce((a,b)=>a+b,0),totalBytes:tot,failed,status})}report();
 async function worker(){while(i<ks.length&&!opts.signal?.aborted){let k=ks[i++];try{await fetchBlob(k,{signal:opts.signal,onProgress:p=>{bytes.set(k,Math.min(p.loaded,manifest[k].bytes));report()}});done++}catch(e){if(opts.signal?.aborted)break;failed++}report()}}
 await Promise.all(Array.from({length:Math.min(4,ks.length)},worker));const status=opts.signal?.aborted?'cancelled':failed?'retry':'ready';report(status);return {ok:status==='ready',done,total:ks.length,failed,status,bytes:[...bytes.values()].reduce((a,b)=>a+b,0),totalBytes:tot};
}
function pathsFor(region,ids=[]){
 let a=region==='water'?['bubble-marsh/base-soft.webp','journey/water-trail.webp','journey/dream-panorama-water.webp']:['ancient-forest/base.webp','ancient-forest/foreground.webp','journey/forest-trail.webp','journey/dream-panorama.webp'];
 const native=region==='water'?[31,32,33,34,35,36,60,61,62,63,64,85,86,87,88,89]:[25,26,27,28,29,30,55,56,57,58,59,80,81,82,83,84];
 for(const id of new Set([...native,...ids.map(Number)])){a.push('portraits/'+id+'.png');
 if(id===25){a.push('mage25/ancient-tree.webp','forms/25/spectral-tree.webp','p25.png','forms/25/front-idle.webp','forms/25/side-idle.webp',...['left','right','up','down'].map(x=>'mage-'+x+'.png'))}
 if(id===26||id===29){let t=id===26?'root':'bark';a.push(t+'-portrait.webp',...['left','right','up','down'].map(x=>t+'-idle-'+x+'.webp'))}
 if([27,28,29,30].includes(id))a.push('p'+id+'.png');
 if(id===27)a.push('flower27-bed.webp','flower27-fruit.webp','p27-facing-left.webp','p27-facing-right.webp');
 if(id===28)a.push('leaf-wait-left.webp','leaf-wait-right.webp');if(id===30)a.push('support-pose-1.webp');
 if(id===32)a.push('wave32/form-front.webp',...['left','right'].flatMap(x=>['wave32/form-'+x+'.webp','wave32/original-'+x+'.webp']));
 if(id===47)a.push('wind47/front-434.webp');
 }
 return [...new Set(a.filter(x=>manifest[x]))].map(x=>'assets/'+x);
}
function usesLite(){return /iPhone|iPad|iPod|Android|MicroMessenger/i.test(navigator.userAgent)||navigator.maxTouchPoints>0&&Math.min(screen.width,screen.height)<900||!!navigator.connection?.saveData||['slow-2g','2g','3g'].includes(navigator.connection?.effectiveType)}
window.MobileBattleAssets={url,blob:fetchBlob,prepare,pathsFor,usesLite,size:path=>manifest[key(path)].bytes,version:VERSION};
})();

;

;/* journey.js */
(function(){'use strict';
const page=$('journeyPage'),arena=$('journeyArena'),nodes=$('journeyNodes');
document.querySelector('#journeyHead > div').append($('journeyStageLabel'));
const journeyBackButton=$('journeyBack'),journeyBackArt=document.createElement('img'),journeyBackLabel=document.createElement('span');
journeyBackArt.src='assets/battle-hud/city-orb-3d.webp?v=92-city-orb-3d';journeyBackArt.alt='';journeyBackArt.draggable=false;journeyBackLabel.className='journeyBackCaption';journeyBackButton.replaceChildren(journeyBackArt,journeyBackLabel);journeyBackButton.classList.add('journeyBackOrb');
const journeyBackNames={zh:'主城',en:'City',ja:'町',ko:'마을'};

let active=false,selected=1,isFighting=false,showedReward='',battleFrame=null;
const BATTLE_URL='battle.html?v=92-water-chapter-speed-glyphs-floating-clock-city-orb-start-invite-3d-city-orb-transparent-deploy-blend-floating-rewards-soft-water-live-battle-menu-intrinsic-pet-art-two-row-power-roster-realm-local-practice-quality-colors-large-single-row-native-legends95-team-settings95-city-return-live-safe96b-tribe-role96-form-quest-b-wave32-native96-ready-permanent32-native-skill-allocation96-all-idle97-team-persist97-level-tags97-royal-form97-wave32-skillpage97-retreat-home97-roster-sort97-evolved-first97-evolution10-98-world-difficulty101-practice-zero101-wind47-field5s101-audible-sfx102-unlock-sfx102-quieter-wind103-matchstats103-wind-soft103-wind-third103-water-leaves104-water-splash105-no-result-city105-water-splash-plus106-chapter-order109-forest-music109-water-music110-water-journey111-forest-journey112-wechat-coins114-wechat-loading115-optimized116-map-webp116-water-motion117-mobile-bootstrap118-121-runtime-123-reduced-reset-l127-wechat-level-correction128-easy-restart130-reuse131-critical132-cache133-retry134';
const RETURN_KEY='starseed.journey.returnStage',ROUND_KEY='starseed.journey.returnRound',CONTEXT_KEY='starseed.journey.context';
// Appearance only; battle composition remains controlled by the original combat system.
const roundWords={en:['Round','Total'],zh:['轮','累计'],ja:['周目','累計'],ko:['회차','누적']};
const chapterWords={
 zh:{chapter:n=>'第'+n+'章',section:n=>'第'+n+'节',pending:'待开放',practice:'练习区',explored:'已探索',locked:'未到达 · 未开放',note:'每20场胜利为一节，10节为一章。已探索的世界保留色彩，未到达的世界为灰色。'},
 en:{chapter:n=>'Chapter '+n,section:n=>'Section '+n,pending:'Coming later',practice:'Practice area',explored:'Explored',locked:'Not reached · Locked',note:'20 wins complete a section; 10 sections complete a chapter. Explored worlds stay in color; unreached worlds are gray.'},
 ja:{chapter:n=>'第'+n+'章',section:n=>'第'+n+'節',pending:'後日開放',practice:'練習エリア',explored:'探索済み',locked:'未到達・未開放',note:'20勝で1節、10節で1章です。探索済みの世界はカラー、未到達はグレーで表示されます。'},
 ko:{chapter:n=>'제'+n+'장',section:n=>'제'+n+'절',pending:'추후 개방',practice:'연습 지역',explored:'탐험 완료',locked:'미도달 · 미개방',note:'20승은 1절, 10절은 1장입니다. 탐험한 세계는 컬러, 미도달 세계는 회색입니다.'}
};
const CW=()=>chapterWords[lang]||chapterWords.en;
const difficultyWords={zh:{easy:'容易',hard:'困难',hell:'地狱',lock:'先通关上一难度',worldLock:'请先通关泡泡水泽简单',done:'已通关',practice:'练习（无奖励）',note:'每世界各200关，容易→困难→地狱。通关后解锁下一难度；已通关难度可练习最后一节，不再发通关奖励。',choose:'切换难度'},en:{easy:'Easy',hard:'Hard',hell:'Hell',lock:'Clear prior difficulty',worldLock:'Clear Bubble Marsh Easy',done:'Cleared',practice:'Practice (no rewards)',note:'200 stages per world and difficulty. Clear Easy to unlock Hard, then Hell. Cleared modes replay the last section without rewards.',choose:'Select difficulty'},ja:{easy:'易しい',hard:'難しい',hell:'地獄',lock:'前難度のクリアが必要',worldLock:'泡沼湿原のかんたんをクリア',done:'クリア済',practice:'練習（報酬なし）',note:'各世界・難度200ステージ。易しい→難しい→地獄。クリア済みは最終節を報酬なしで練習。',choose:'難度を選択'},ko:{easy:'쉬움',hard:'어려움',hell:'지옥',lock:'이전 난이도 완료',worldLock:'거품 습지 쉬움 클리어',done:'완료',practice:'연습 (보상 없음)',note:'세계와 난이도별 200단계. 쉬움→어려움→지옥. 완료 난이도는 마지막 절 보상 없이 연습.',choose:'난이도 선택'}};
const DW=()=>difficultyWords[lang]||difficultyWords.en;const modeName=()=>DW()[C.journeyMode(data).difficulty];
const chapterLabel=()=>{const l=C.journeyLocation(data),w=CW(),region=worldMapW().regions[l.region==='water'?0:1][1],compact=lang==='en'&&innerWidth<=430;return region+' · '+DW()[l.difficulty]+' · '+(compact?'Sec. '+l.section:w.section(l.section))+(l.practice?' · '+DW().practice:'')};
const forestPoints=[[51,70.8],[46,67.8],[42,64.8],[55,62.6],[64,59.9],[57,57.2],[43,55.1],[30,52.6],[24,49.9],[37,47.8],[54,45.5],[65,42.3],[59,38.7],[43,36.1],[37,33.5],[49,31.3],[64,28.6],[55,25.2],[38,22.1],[53,18.8]];
// Single path across mossy, raised stone platforms. Positions are the actual upper walking surfaces, not the lower stone faces.
const waterStart=[49.8,68.9],waterPoints=[[37.7,63.6],[22.3,59.6],[32.6,53.3],[53.5,50.7],[76.5,49.3],[91,46.4],[79.7,42.2],[20.9,41.75],[7.2,39.8],[13.4,36.2],[24.3,33.6],[39,30.6],[53.8,28.9],[42.3,26.5],[30.9,24.7],[22.3,23.45],[15,20.9],[25.8,17.9],[39.96,15.37],[51,13.04]];
// Connect all stone surfaces through the painted bridge centers; the long arch crosses by its curved deck.
const waterWaypoints={1:[[42.5,66]],2:[[30.3,61.5]],3:[[22.3,57.7],[26.6,56.5]],4:[[44,52.7]],5:[[65.6,51.1]],6:[[86.8,49.1]],7:[[85.2,44.7]],8:[[72.4,42.7],[62.5,40.4],[50.5,39],[38,40.1],[27.7,42.4]],9:[[12.3,41.9]],10:[[10.6,38.5]],11:[[18.5,35.3]],12:[[32.2,32.6]],13:[[47.8,30.3]],14:[[48.4,27.6]],15:[[35.7,25.9]],16:[[26.8,24.6]],17:[[18.2,22.8]],18:[[19.4,19.8]],19:[[30.2,17.1],[32.3,16.3]],20:[[45.6,14.1],[49.2,13.15]]};

function waterLeg(n){return [n===1?waterStart:waterPoints[n-2],...(waterWaypoints[n]||[]),waterPoints[n-1]]}
function waterTrace(){return [waterStart,...waterPoints.flatMap((p,i)=>[...(waterWaypoints[i+1]||[]),p])]}

let points=forestPoints,journeyRegion='',journeyMapRound='';
function syncChapterMap(){const l=C.journeyLocation(data);if(active)window.GameMusic?.enterJourney(l.region);page.dataset.chapter=String(l.chapter);page.dataset.section=String(l.section);page.dataset.region=l.region;page.dataset.pending=String(l.pending);page.dataset.difficulty=l.difficulty;page.dataset.practice=String(l.practice);
 if(journeyRegion!==l.region){journeyRegion=l.region;points=l.region==='water'?waterPoints:forestPoints;$('journeyLand').src='assets/journey/'+(l.region==='water'?'water-trail.webp?v=93-water401-unified':'forest-trail.webp');$('journeyLand').alt=worldMapW().regions[l.region==='water'?0:1][1];setRealmGuests(l.region);setDreamRegion(l.region);}
 const mapRound=l.region+':'+l.difficulty+':'+l.round;if(journeyMapRound!==mapRound){journeyMapRound=mapRound;stopMarkerWalk();if(markerHopAnimation){markerHopAnimation.cancel();markerHopAnimation=null;}markerArtKey='';markerLastTotal=-1;playerMarker.hidden=true;}
}

const L={
en:{back:'‹ City',title:'Wandering',chapter:'Leafwood valley · Chapter 1',stage:'Stage',boss:'Guardian',challenge:'Challenge',cleared:'Cleared',locked:'Locked',current:'Current',allDone:'Chapter complete',idle:'Idle exploration',idleOn:'Idle exploration running',idleOff:'Idle exploration off',battle:'Battle preview',fighting:'Fighting…',victory:'Victory',xp:'XP',bonus:'Guardian bonus',reward:'Reward',replay:'Replay'},
zh:{back:'‹ 主城',title:'游离',chapter:'卷叶山谷 · 第一章',stage:'第',boss:'守关',challenge:'挑战',cleared:'已通关',locked:'未解锁',current:'当前',allDone:'第一章完成',idle:'挂机探索',idleOn:'挂机探索中',idleOff:'挂机未开启',battle:'战斗预览',fighting:'战斗中…',victory:'胜利',xp:'经验',bonus:'守关奖励',reward:'奖励',replay:'再次挑战'},
ja:{back:'‹ 街',title:'放浪',chapter:'巻葉の谷 · 第1章',stage:'ステージ',boss:'守護者',challenge:'挑戦',cleared:'クリア',locked:'未解放',current:'現在',allDone:'章をクリア',idle:'放置探索',idleOn:'放置探索中',idleOff:'放置探索停止中',battle:'戦闘プレビュー',fighting:'戦闘中…',victory:'勝利',xp:'経験値',bonus:'守護報酬',reward:'報酬',replay:'再挑戦'},
ko:{back:'‹ 도시',title:'방랑',chapter:'잎사귀 계곡 · 제1장',stage:'스테이지',boss:'수호자',challenge:'도전',cleared:'완료',locked:'잠김',current:'현재',allDone:'챕터 완료',idle:'자동 탐험',idleOn:'자동 탐험 중',idleOff:'자동 탐험 꺼짐',battle:'전투 미리보기',fighting:'전투 중…',victory:'승리',xp:'경험치',bonus:'수호 보상',reward:'보상',replay:'재도전'}
};
const J=k=>L[lang]?.[k]||L.en[k],stageLabel=n=>lang==='zh'?J('stage')+n+'关':J('stage')+' '+n;
function updateFloatingStage(n){const el=$('journeyStageLabel'),key=lang+':'+n;if(el.dataset.label===key)return;el.dataset.label=key;const text=stageLabel(n),boss=n%5===0,full=text+(boss?' · '+J('boss'):'');el.replaceChildren(document.createTextNode(text));if(boss){const tag=document.createElement('span');tag.className='journeyBossTag';tag.textContent=' · '+J('boss');el.append(tag)}el.setAttribute('aria-label',full);el.title=full}


/* World overview: the forest journey is the currently implemented battlefield.
   The other four birthlands are clearly marked as preview-only terrain, never clickable battle entries. */
const worldMapWords={
 zh:{title:'五界地图',current:'当前世界',currentArea:'卷叶森林 · 卷叶山谷',coming:'地形预览 · 战场未开放',note:'当前可挑战卷叶森林；其他四界是已规划的出生地域地形预览，尚未开放战场切换。',close:'返回战场',regions:[['森林系 · 木','卷叶森林'],['水泽系','泡泡水泽'],['火岩系','暖石火山'],['天空系','云朵天境'],['奇幻系','梦幻花谷']]},
 en:{title:'Five Worlds Map',current:'Current world',currentArea:'Leafwood Forest · Leafwood Valley',coming:'Terrain preview · Battlefield not open',note:'Leafwood Forest is the playable journey. The four other birthlands are terrain previews; battlefield travel is not open yet.',close:'Back to battlefield',regions:[['Forest · Wood','Leafwood Forest'],['Water','Bubble Marsh'],['Fire & Rock','Warmstone Volcano'],['Sky','Cloud Realm'],['Fantasy','Dreamflower Valley']]},
 ja:{title:'五界の地図',current:'現在の世界',currentArea:'巻葉の森・巻葉の谷',coming:'地形プレビュー・戦場未解放',note:'現在は巻葉の森で挑戦できます。他の4つの出身地は地形プレビューで、戦場への移動は未解放です。',close:'戦場へ戻る',regions:[['森林・木','巻葉の森'],['水辺','泡の湿地'],['火岩','温石火山'],['天空','雲の天境'],['幻想','夢花の谷']]},
 ko:{title:'다섯 세계 지도',current:'현재 세계',currentArea:'말린잎 숲 · 말린잎 골짜기',coming:'지형 미리보기 · 전장 미개방',note:'현재 말린잎 숲에서 도전할 수 있습니다. 나머지 네 출신 지역은 지형 미리보기이며 전장 이동은 아직 열리지 않았습니다.',close:'전장으로 돌아가기',regions:[['숲 · 나무','말린잎 숲'],['물','거품 습지'],['불바위','따뜻한돌 화산'],['하늘','구름 천경'],['환상','꿈꽃 골짜기']]}
};
for(const w of Object.values(worldMapWords)) [w.regions[0],w.regions[1]]=[w.regions[1],w.regions[0]];
const worldMapW=()=>worldMapWords[lang]||worldMapWords.en;
const worldMapButton=document.createElement('button');worldMapButton.type='button';worldMapButton.id='journeyResources';worldMapButton.className='journeyWorldMapButton';worldMapButton.setAttribute('aria-haspopup','dialog');
const worldMapIcon=document.createElement('img');worldMapIcon.src='assets/journey/world-globe.svg?v=78-worldmap';worldMapIcon.alt='';worldMapIcon.draggable=false;worldMapButton.append(worldMapIcon);
$('journeyResources').replaceWith(worldMapButton);
const worldMapDialog=document.createElement('dialog');worldMapDialog.id='journeyWorldMapDialog';worldMapDialog.setAttribute('aria-labelledby','worldMapTitle');
worldMapDialog.innerHTML='<header class="worldMapHead"><div><h2 id="worldMapTitle"></h2><p id="worldMapCurrent"></p></div><button type="button" id="worldMapX" aria-label="Close">×</button></header><div class="worldMapHero"><img src="assets/journey/world-globe.svg?v=78-worldmap" alt="" draggable="false"></div><div id="worldMapRegions"></div><p id="worldMapNote"></p><button type="button" class="action secondary" id="worldMapClose"></button>';
document.body.append(worldMapDialog);

// User-initiated bootstrap download: exact canonical battle lineup and current encounter only.
// This never starts a battle, changes stage, writes player progress, or starts automatically.
const bootstrapWords={
 zh:{start:'预下载',cancel:'取消下载',retry:'重试下载',ready:'已预下载',loading:'下载中',failed:'部分资源尚未下载，点重试继续',desc:'提前下载当前章节场景及基础战斗素材，下次进入更快。',cancelled:'已取消，可继续下载',unavailable:'资源预下载暂不可用',cache:'缓存可能由浏览器清理'},
 en:{start:'Download first',cancel:'Cancel',retry:'Retry download',ready:'Preloaded',loading:'Downloading',failed:'Some files are missing. Retry to continue.',desc:'Preload this chapter scenery and essential battle assets before battling.',cancelled:'Cancelled. Download again anytime.',unavailable:'Downloads unavailable',cache:'Browser may clear cached files'},
 ja:{start:'先にダウンロード',cancel:'中止',retry:'再試行',ready:'取得済み',loading:'ダウンロード中',failed:'未取得のファイルがあります。再試行してください。',desc:'現在の章の風景と基本戦闘素材を先に取得します。',cancelled:'中止しました。再取得できます。',unavailable:'ダウンロードできません',cache:'ブラウザがキャッシュを消去する場合があります'},
 ko:{start:'미리 받기',cancel:'취소',retry:'다시 받기',ready:'다운로드 완료',loading:'다운로드 중',failed:'받지 못한 파일이 있습니다. 다시 시도하세요.',desc:'현재 장의 배경과 기본 전투 자료를 미리 받습니다.',cancelled:'취소했습니다. 다시 받을 수 있습니다.',unavailable:'다운로드를 사용할 수 없습니다',cache:'브라우저가 캐시를 삭제할 수 있습니다'}
};
const bootW=()=>bootstrapWords[lang]||bootstrapWords.en;
const bootstrapQuick=document.createElement('button');bootstrapQuick.id='journeyDownloadQuick';bootstrapQuick.type='button';bootstrapQuick.innerHTML='<span aria-hidden="true">↓</span><b></b><small hidden></small>';
document.getElementById('journeyHead').append(bootstrapQuick);
const bootstrapPanel=document.createElement('section');bootstrapPanel.id='worldMapDownload';bootstrapPanel.innerHTML='<div><strong></strong><small></small><progress max="1" value="0" hidden></progress><p role="status" aria-live="polite"></p></div><button type="button"></button>';
worldMapDialog.querySelector('.worldMapHead').after(bootstrapPanel);
let bootstrapState={status:'idle',done:0,total:0,bytes:0,totalBytes:0,failed:0},bootstrapController=null,bootstrapKey='';
const bootstrapStorage=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch{return null}};
function bootstrapTeam(d,region){
 const B=window.Battle,eligible=B.roster.filter(x=>d.owned.includes(x.id)&&(x.id!==47||C.combatReady(47))),borrowed=eligible.length<5;
 if(borrowed)eligible.push(...B.roster.filter(x=>x.id>=25&&x.id<=30&&!eligible.some(y=>y.id===x.id)));
 const ids=eligible.map(x=>x.id),valid=(id,key,trial=false)=>d.owned.includes(id)?C.validIndividual(d,id,key):trial&&id>=25&&id<=30&&key===C.primaryIndividual(id);
 for(const k of borrowed?['mengbeast-party-formation-v1','mengbeast-trial-party-formation-v1']:['mengbeast-party-formation-v1']){
  const raw=bootstrapStorage(k),trial=k==='mengbeast-trial-party-formation-v1',formation=B.validatePartyFormation(raw,trial?ids:d.owned,region);
  if(formation&&formation.ids.every(id=>ids.includes(id)&&valid(id,raw.instances?.[id]??C.primaryIndividual(id),trial)))return {ids:formation.ids,instances:Object.fromEntries(formation.ids.map(id=>[id,raw.instances?.[id]??C.primaryIndividual(id)]))};
 }
 const old=bootstrapStorage('mengbeast-lineup-v24'),prior=bootstrapStorage('mengbeast-lineup-instances-v1')||{},legal=list=>B.validParty(list)&&list.every(id=>ids.includes(id)),chosen=legal(old)?old:legal(B.defaultParty)?B.defaultParty:ids.slice(0,5);
 return {ids:chosen,instances:Object.fromEntries(chosen.map(id=>[id,valid(id,prior[id],borrowed)?prior[id]:C.primaryIndividual(id)]))};
}
function bootstrapContext(){
 const d=C.loadPersisted(localStorage),ctx=C.journeyContext(d,selected),team=bootstrapTeam(d,ctx.region);
 const encounter=C.journeyEncounter(d,team.ids,ctx.stage,ctx.round,team.instances,ctx);
 const ids=[...new Set([...team.ids,...(encounter?.members||[]).map(x=>x.id)])];
 const paths=window.MobileBattleAssets?.pathsFor(ctx.region,ids)||[];
 return {paths,key:ctx.region+'|'+paths.slice().sort().join('|')};
}
function showBootstrap(){
 const w=bootW(),s=bootstrapState,loading=s.status==='loading',ready=s.status==='ready',retry=s.status==='retry',cancelled=s.status==='cancelled';
 const label=loading?w.cancel:ready?w.ready:retry?w.retry:w.start;
 const count=s.total?s.done+'/'+s.total:'',amount=s.totalBytes?(' · '+Math.ceil(s.bytes/1024)+'/'+Math.ceil(s.totalBytes/1024)+' KB'):'';
 bootstrapQuick.dataset.status=s.status;bootstrapQuick.querySelector('span').textContent=ready?'✓':loading?'×':'↓';bootstrapQuick.querySelector('b').textContent=loading?count||w.loading:label;
 bootstrapQuick.querySelector('small').hidden=!loading;bootstrapQuick.querySelector('small').textContent=w.cancel;
 bootstrapQuick.title=loading?w.loading+' '+count:w.desc;bootstrapQuick.setAttribute('aria-label',label+(loading?' '+count:''));
 const btn=bootstrapPanel.querySelector('button');btn.textContent=label;bootstrapPanel.querySelector('strong').textContent=w.start;
 bootstrapPanel.querySelector('small').textContent=w.desc;
 const progress=bootstrapPanel.querySelector('progress');progress.hidden=s.status==='idle'||!s.total;progress.max=s.total||1;progress.value=s.done||0;
 bootstrapPanel.querySelector('p').textContent=loading?w.loading+' '+count+amount:ready?w.ready+' '+count+amount+' · '+w.cache:retry?w.failed:cancelled?w.cancelled:'';
 const disabled=!window.MobileBattleAssets||isFighting||autoMode||modeSelectionPending;
 btn.disabled=bootstrapQuick.disabled=disabled;
}
function refreshBootstrap(){
 if(bootstrapState.status==='ready'){try{if(bootstrapContext().key!==bootstrapKey){bootstrapState={status:'idle',done:0,total:0,bytes:0,totalBytes:0,failed:0};bootstrapKey=''}}catch{}}
 showBootstrap();
}
async function downloadBootstrap(){
 if(bootstrapController){bootstrapController.abort();return}
 if(!window.MobileBattleAssets||isFighting||autoMode||modeSelectionPending)return;
 let plan;try{plan=bootstrapContext()}catch{bootstrapState={status:'retry',done:0,total:0,bytes:0,totalBytes:0,failed:1};showBootstrap();return}
 if(!plan.paths.length){bootstrapState={status:'retry',done:0,total:0,bytes:0,totalBytes:0,failed:1};showBootstrap();return}
 const controller=new AbortController();bootstrapController=controller;bootstrapKey=plan.key;bootstrapState={status:'loading',done:0,total:plan.paths.length,bytes:0,totalBytes:0,failed:0};showBootstrap();
 try{
  const result=await window.MobileBattleAssets.prepare(plan.paths,p=>{if(bootstrapController===controller){bootstrapState=p;showBootstrap()}},{signal:controller.signal});
  if(bootstrapController===controller){bootstrapState=result;showBootstrap()}
 }catch(e){if(bootstrapController===controller){bootstrapState={...bootstrapState,status:controller.signal.aborted?'cancelled':'retry'};showBootstrap()}}
 finally{if(bootstrapController===controller){bootstrapController=null;showBootstrap()}}
}
bootstrapQuick.onclick=downloadBootstrap;bootstrapPanel.querySelector('button').onclick=downloadBootstrap;

const worldRegions=['water','forest','fire','sky','fantasy'];
let worldMapRenderKey='',modeSelectionPending=false;
function updateWorldMap(){
 const w=worldMapW(),loc=C.journeyLocation(data),cw=CW(),idx=loc.region==='water'?0:1,currentArea=w.regions[idx][1]+' · '+DW()[loc.difficulty]+(loc.pending?' · '+cw.practice:'');
 const globe='assets/journey/world-globe-'+(loc.region==='forest'?'forest-second':loc.explored.includes('forest')?'water':'water-first')+'.svg?v=109-chapter-order';if(worldMapIcon.getAttribute('src')!==globe)worldMapIcon.src=globe;
 worldMapButton.title=w.title;worldMapButton.setAttribute('aria-label',w.title+' · '+currentArea);refreshBootstrap();
 if(!worldMapDialog.open)return;
 $('worldMapTitle').textContent=w.title;$('worldMapCurrent').textContent='✦ '+w.current+' · '+currentArea;$('worldMapNote').textContent=DW().note;$('worldMapClose').textContent=w.close;$('worldMapX').setAttribute('aria-label',w.close);
 worldMapDialog.querySelector('.worldMapHero img').src=globe;
 const mapKey=lang+'|'+loc.revision+'|'+loc.total+'|'+loc.region+'|'+loc.difficulty+'|'+modeSelectionPending;if(worldMapRenderKey===mapKey)return;worldMapRenderKey=mapKey;
 $('worldMapRegions').replaceChildren(...worldRegions.map((key,i)=>{
  const item=document.createElement('article');item.className='worldRegion';item.dataset.region=key;item.dataset.current=String(key===loc.region);item.dataset.explored=String(loc.explored.includes(key));
  const im=document.createElement('img');im.loading='lazy';im.decoding='async';im.src='assets/journey/'+(i===0?'water-trail.webp?v=93-water401-unified':i===1?'forest-trail.webp':'world-'+key+'.svg?v=78-worldmap');im.alt='';im.draggable=false;
  const heading=document.createElement('strong');heading.textContent=(i<2?cw.chapter(i+1)+' · ':'')+w.regions[i][1];const tribe=document.createElement('small');tribe.textContent=w.regions[i][0];const badge=document.createElement('b');badge.textContent=key===loc.region?'✦ '+w.current:loc.explored.includes(key)?cw.explored:cw.locked;item.append(im,heading,tribe,badge);
  if(i<2){const choices=document.createElement('div');choices.className='worldDifficultyChoices';choices.setAttribute('aria-label',DW().choose);for(const tier of ['easy','hard','hell']){const btn=document.createElement('button'),ok=C.journeyModeUnlocked(data,key,tier),progress=C.journeyProgress(data,key,tier),current=key===loc.region&&tier===loc.difficulty;btn.type='button';btn.className='worldDifficulty';btn.dataset.difficulty=tier;btn.dataset.unlocked=String(ok);btn.dataset.progress=String(progress);btn.setAttribute('aria-pressed',String(current));btn.disabled=!ok||modeSelectionPending||isFighting;const name=document.createElement('span');name.textContent=DW()[tier];const count=document.createElement('small');count.textContent=ok?(progress===200?DW().done:progress+'/200'):'—';btn.append(name,count);btn.title=ok?DW()[tier]+' · '+progress+'/200':key==='forest'&&!C.journeyModeUnlocked(data,'forest','easy')?DW().worldLock:DW().lock;btn.setAttribute('aria-label',btn.title);btn.onclick=()=>chooseWorldMode(key,tier);choices.append(btn)}item.append(choices)}return item;
 }));
}

async function chooseWorldMode(region,difficulty){if(isFighting||autoMode||modeSelectionPending)return;modeSelectionPending=true;updateWorldMap();try{const r=await IdleSettlement.exclusive(()=>{const fresh=C.loadPersisted(localStorage);if(!C.selectJourneyMode(fresh,region,difficulty))return null;C.persist(localStorage,'mengbeast-city-v2-state',fresh);return fresh});if(!r)return;data=r;selected=C.journeyContext(data).stage;showedReward='';worldMapDialog.close();header();render()}finally{modeSelectionPending=false;if(worldMapDialog.open)updateWorldMap()}}
function openWorldMap(){
 if(!active||isFighting)return;
 if(autoMode)stopAuto(); // Prevent a queued automatic challenge from starting behind the modal.
 if(!worldMapDialog.open)worldMapDialog.showModal();worldMapRenderKey='';updateWorldMap();$('worldMapX').focus();
}
worldMapButton.onclick=openWorldMap;
$('worldMapClose').onclick=$('worldMapX').onclick=()=>worldMapDialog.close();
worldMapDialog.addEventListener('close',()=>{if(active)worldMapButton.focus()});
worldMapDialog.addEventListener('click',e=>{if(e.target===worldMapDialog){const r=worldMapDialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)worldMapDialog.close()}});
const autoWords={
 zh:{start:'自动挑战',stop:'停止自动',running:'自动挑战中',failed:'自动挑战已停止',loading:'素材未就绪，自动挑战已停止'},
 en:{start:'Auto challenge',stop:'Stop auto',running:'Auto challenging',failed:'Auto challenge stopped',loading:'Assets not ready; auto stopped'},
 ja:{start:'自動挑戦',stop:'自動停止',running:'自動挑戦中',failed:'自動挑戦停止',loading:'読み込み未完了'},
 ko:{start:'자동 도전',stop:'자동 중지',running:'자동 도전 중',failed:'자동 도전 중지',loading:'로딩 실패로 자동 중지'}
};
let autoMode=false,autoPoll=0,autoNext=0,autoStopButton=null,battleStartTotal=0;
const AW=k=>(autoWords[lang]||autoWords.en)[k];
function autoUI(){const b=$('jAutoChallenge');if(b){b.textContent=AW(autoMode?'stop':'start');b.setAttribute('aria-pressed',String(autoMode));b.classList.toggle('auto-running',autoMode);b.disabled=(isFighting&&!autoMode)||C.journeyLocation(data).practice}if(autoStopButton)autoStopButton.textContent=AW('stop');autoRune.setAttribute('aria-pressed',String(autoMode));autoRune.title=AW(autoMode?'stop':'start');autoRune.setAttribute('aria-label',autoRune.title);autoRune.disabled=(isFighting&&!autoMode)||C.journeyLocation(data).practice;autoRune.querySelector('small').textContent=AW(autoMode?'stop':'start');challengeRune.disabled=isFighting||autoMode;page.dataset.autoChallenge=String(autoMode)}
function clearAutoPoll(){if(autoPoll){clearInterval(autoPoll);autoPoll=0}if(autoNext){clearTimeout(autoNext);autoNext=0}if(autoStopButton){autoStopButton.remove();autoStopButton=null}}
function stopAuto(){autoMode=false;clearAutoPoll();if(!battleFrame)window.BattlePacks?.releaseInactive?.();window.BattleNav?.cancelWaiting();autoUI();if(active&&!isFighting)refreshStats()}
function getBattleSnapshot(){try{return battleFrame?.contentWindow?.battleSnapshot?.()||null}catch{return null}}
function monitorAuto(frame){
 clearAutoPoll();if(!autoMode)return;
 autoStopButton=document.createElement('button');autoStopButton.id='autoBattleStop';autoStopButton.type='button';autoStopButton.textContent=AW('stop');autoStopButton.onclick=()=>{stopAuto()};document.body.append(autoStopButton);
 const begin=Date.now();let started=false;
 autoPoll=setInterval(()=>{
  if(!autoMode||battleFrame!==frame){clearAutoPoll();return}
  const s=getBattleSnapshot();
  if(!s){if(Date.now()-begin>60000){stopAuto();}return}
  if(s.phase==='deploy'){
   if(s.assetStatus==='retry'){stopAuto();return}
   if(s.ready&&!started){started=true;const go=frame.contentDocument?.getElementById('go');if(go&&!go.disabled)go.click();else{started=false}}
   if(Date.now()-begin>60000){stopAuto()}
  }else if(s.phase==='done'){
   if(s.winner===0&&!s.awarded)return;
   clearInterval(autoPoll);autoPoll=0;
   if(s.winner!==0){stopAuto();return}
   autoNext=setTimeout(()=>{autoNext=0;if(autoMode&&battleFrame===frame)returnFromBattle(true,s.winner)},2350);
  }
 },200);
}
function toggleAuto(){if(autoMode){stopAuto();return}if(!active||isFighting||C.journeyLocation(data).practice)return;autoMode=true;selected=data.stageCleared+1;autoUI();fight()}

function open(){window.BattlePacks?.warm(true,true);active=true;save();selected=C.journeyContext(data).stage;page.hidden=false;page.dataset.active='true';document.body.dataset.journey='open';render();$('journeyBack').focus();setTimeout(()=>{if(active&&!isFighting&&!bootstrapController&&bootstrapState.status==='idle'&&window.MobileBattleAssets?.usesLite())downloadBootstrap()},500)}
function leave(){bootstrapController?.abort();stopMarkerWalk();if(markerHopAnimation){markerHopAnimation.cancel();markerHopAnimation=null;}markerArtKey="";markerLastTotal=-1;if(worldMapDialog.open)worldMapDialog.close();stopAuto();window.RootIdlePreview?.stop();window.Mage25?.stopPreview();active=false;window.GameMusic?.leaveJourney();stopSceneClock();page.hidden=true;page.dataset.active='false';document.body.dataset.journey='closed';$('view').focus()}
function journeySmallArt(id){const original='assets/portraits/'+id+'.png?v=68';try{if(window.MobileBattleAssets?.usesLite())return window.MobileBattleAssets.url(original)}catch{}return original}
let routeNodeSignature='';function drawNodes(){const loc=C.journeyLocation(data),current=loc.stage,practice=loc.practice,portraits=C.journeyPortraits(C.journeyRound(data),loc.difficulty);const signature=JSON.stringify([journeyRegion,loc.difficulty,C.journeyRound(data),current,practice,data.stageCleared,lang,points]);if(routeNodeSignature===signature&&nodes.children.length){for(const b of nodes.children){const n=Number(b.dataset.stage);b.disabled=!(practice||n<=current)||isFighting||autoMode;b.classList.toggle('selected',n===selected)}return}routeNodeSignature=signature;$('routeLine').setAttribute('points',(journeyRegion==='water'?waterTrace():points).map(p=>p.join(',')).join(' '));
 nodes.replaceChildren(...points.map((pt,i)=>{const n=i+1,cleared=!practice&&n<=data.stageCleared,avail=practice||n<=current,boss=n%5===0,b=document.createElement('button');if(cleared)return null;b.type='button';b.className='stageNode'+(boss?' boss':'')+(cleared?' passed':n===current?' current':'')+(n===selected?' selected':'');b.style.left=pt[0]+'%';b.style.top=pt[1]+'%';b.dataset.stage=n;const plan=C.journeyPlan(C.journeyRound(data),n,loc.difficulty);b.dataset.leader=String(portraits[i]);b.dataset.quality=String(plan.roster[plan.leaderIndex].quality);b.dataset.legend=String(plan.legend);b.disabled=!avail||isFighting||autoMode;b.setAttribute('aria-label',stageLabel(n)+' · '+J(cleared?'cleared':avail?'current':'locked')+(boss?' · '+J('boss'):''));if(practice||n===current){b.title=(practice?DW().practice:J('challenge'))+' '+stageLabel(n);b.setAttribute('aria-label',b.title)}const image=document.createElement('img');image.className='stagePortrait';image.fetchPriority=n===current?'auto':'low';image.decoding='async';image.src=journeySmallArt(portraits[i]);image.alt='';image.draggable=false;image.setAttribute('aria-hidden','true');b.append(image);b.onclick=()=>{selected=n;showedReward='';render();if((practice||n===C.journeyContext(data).stage)&&!autoMode&&!isFighting)fight()};return b}).filter(Boolean));
}

const playerMarker=document.createElement('div');playerMarker.id='journeyPlayerMarker';playerMarker.hidden=true;playerMarker.setAttribute('role','img');
const playerMarkerImage=document.createElement('img');playerMarkerImage.draggable=false;playerMarkerImage.alt='';playerMarker.append(playerMarkerImage);$('journeyMap').append(playerMarker);
// Map-facing artwork uses genuine rear/profile sprites, never a rotated front portrait.
const routeProfiles={26:['root-idle-left.webp','root-idle-right.webp'],27:['p27-facing-left.webp','p27-facing-right.webp'],28:['leaf-wait-left.webp','leaf-wait-right.webp'],29:['bark-idle-left.webp','bark-idle-right.webp']};
const routeMotionPreference=matchMedia('(prefers-reduced-motion: reduce)');
const routeWalkCache=new Map();
let markerArtKey='',markerWalkTimer=0,markerWalkToken=0,markerLastTotal=-1,markerHopAnimation=null;
function routeDirection(from,to){
 const map=$('journeyMap'),dx=(to[0]-from[0])*(map.clientWidth||390),dy=(to[1]-from[1])*(map.clientHeight||720);
 // Base the turn on the actual rendered path aspect ratio, not raw percentages.
 const side=dx<0?'left':dx>0?'right':(playerMarker.dataset.facing==='left'?'left':'right');
 return {desired:Math.abs(dx)>Math.abs(dy)*1.35?side:journeyRegion==='water'&&dy>0?'down':'up',side};
}
function markerArt(id,dir,form){
 const face=dir.desired,path='assets/',v='?v=89-route-facing';if(id===32&&form==='wave-dragon'){const side=face==='up'?'back':face==='down'?'front':face;return {face,src:path+'wave32/form-'+side+'.webp?v=96',form}}
 if(id===25){
  if(face==='down')return {face,src:form?path+'forms/25/front-idle.webp'+v:path+'portraits/25.png?v=68',form};
  if(form)return {face,src:path+'forms/25/'+(face==='up'?'back.webp':'side-idle.webp')+v,mirror:face==='left',form};
  const frames=Array.from({length:8},(_,i)=>path+'journey/player-directions/25/'+face+'-'+i+'.png'+v);
  return {face,src:frames[0],frames};
 }

 if(face==='down')return {face,src:path+'portraits/'+id+'.png?v=68'};
 if(routeProfiles[id]){
  // No authenticated rear artwork for these four yet; choose the closest real side view.
  const side=dir.side;
  return {face:side,src:path+routeProfiles[id][side==='left'?0:1]+v,limited:face==='up'};
 }
 // Source art for other roster members contains only their portrait. Do not invent a rear view.
 return {face:'unavailable',src:path+'portraits/'+id+'.png?v=68',limited:true};
}
function stopMarkerWalk(){markerWalkToken++;if(markerWalkTimer){clearInterval(markerWalkTimer);markerWalkTimer=0}playerMarker.classList.remove('route-walking')}
function cacheRouteFrames(frames){
 if(!frames)return [];
 return frames.map(src=>{let im=routeWalkCache.get(src);if(!im){im=new Image();im.fetchPriority='low';im.src=src;routeWalkCache.set(src,im)}return im});
}
function showMarkerArt(art,walking){
 stopMarkerWalk();markerArtKey=art.src;playerMarker.dataset.facing=art.face;playerMarker.dataset.mirror=art.mirror?'true':'false';playerMarker.dataset.directionLimited=art.limited?'true':'false';
 playerMarkerImage.src=art.src;
 if(!walking||!art.frames||routeMotionPreference.matches)return;
 const cached=cacheRouteFrames(art.frames);if(!cached.every(im=>im.complete&&im.naturalWidth))return;
 const token=markerWalkToken,begin=performance.now();playerMarker.classList.add('route-walking');
 markerWalkTimer=setInterval(()=>{
  if(token!==markerWalkToken)return;
  const elapsed=performance.now()-begin;
  if(elapsed>=700){stopMarkerWalk();playerMarkerImage.src=art.src;return}
  const frame=Math.min(7,Math.floor(elapsed/87.5));const im=cached[frame];
  if(im.complete&&im.naturalWidth&&playerMarkerImage.getAttribute('src')!==art.frames[frame])playerMarkerImage.src=art.frames[frame];
 },70);
}
function animateWaterHop(stage){
 if(routeMotionPreference.matches)return;if(markerHopAnimation)markerHopAnimation.cancel();
 const route=waterLeg(stage),frames=[],map=$('journeyMap'),distance=(a,b)=>Math.hypot((a[0]-b[0])*map.clientWidth/100,(a[1]-b[1])*map.clientHeight/100);
 const segments=route.slice(1).map((p,i)=>distance(route[i],p)),total=segments.reduce((a,b)=>a+b,0)||1;
 const key=(p,offset,lift=0)=>({left:p[0]+'%',top:p[1]+'%',offset,transform:'translate(-50%,-50%) translateY('+(-lift)+'px)'});
 frames.push(key(route[0],0));let traveled=0;for(let i=0;i<segments.length;i++){const a=route[i],b=route[i+1],mid=[(a[0]+b[0])/2,(a[1]+b[1])/2],offset=traveled/total;frames.push(key(mid,offset+segments[i]/total/2,[5,13,16].includes(stage)?6:2));traveled+=segments[i];frames.push(key(b,i===segments.length-1?1:traveled/total))}
 markerHopAnimation=playerMarker.animate(frames,{duration:Math.min(1800,Math.max(580,total*6.0)),easing:'linear'});markerHopAnimation.onfinish=()=>{markerHopAnimation=null};
}
function syncPlayerMarker(){
 const rep=window.OrbProfile.displayRepresentative(data),id=rep.id,cleared=Math.max(0,Math.min(20,data.stageCleared)),total=C.journeyTotal(data);
 if(!id||(!cleared&&!total)){stopMarkerWalk();markerArtKey='';markerLastTotal=-1;playerMarker.hidden=true;return}
 const p=cleared?points[cleared-1]:(journeyRegion==='water'?waterStart:[51,74.4]),target=journeyRegion==='water'&&cleared<20?waterLeg(cleared+1)[1]:points[cleared]||p,dir=routeDirection(p,target);
 const pet=rep.key,form=C.activePureForm(data,id,pet)?.id||C.activeForm?.(C.individualView(data,id,pet)||data,id)?.id||'',art=markerArt(id,dir,form);
 const moving=!playerMarker.hidden&&markerLastTotal>=0&&total>markerLastTotal&&playerMarker.dataset.creature===String(id)&&playerMarker.dataset.pet===pet&&playerMarker.dataset.form===form;
 if(moving||markerArtKey!==art.src||playerMarker.dataset.creature!==String(id)||playerMarker.dataset.pet!==pet||playerMarker.dataset.form!==form||playerMarker.dataset.mirror!==(art.mirror?'true':'false'))showMarkerArt(art,moving);
 playerMarker.dataset.creature=String(id);playerMarker.dataset.pet=pet;playerMarker.dataset.form=form;playerMarker.dataset.stage=String(cleared);playerMarker.dataset.round=String(C.journeyRound(data));playerMarker.dataset.chapter=String(C.journeyLocation(data).chapter);playerMarker.dataset.section=String(C.journeyLocation(data).section);playerMarker.dataset.region=C.journeyLocation(data).region;playerMarker.dataset.targetStage=String(Math.min(20,cleared+1));playerMarker.dataset.targetFacing=dir.desired;playerMarker.dataset.directionLimited=art.limited?'true':'false';
 playerMarker.setAttribute('aria-label',creatureName(id)+(cleared?' · '+stageLabel(cleared):''));
 playerMarker.style.left=p[0]+'%';playerMarker.style.top=p[1]+'%';playerMarker.hidden=false;if(moving&&journeyRegion==='water'&&cleared>0)animateWaterHop(cleared);markerLastTotal=total;
}
window.addEventListener('resize',()=>{if(active){$('journeyChapter').textContent=chapterLabel();syncPlayerMarker()}},{passive:true});
routeMotionPreference.addEventListener?.('change',()=>{if(active){markerArtKey='';syncPlayerMarker()}});

function syncRepresentative(){const rep=window.OrbProfile.displayRepresentative(data),id=rep.id,a=$("jAlly1");if(!a||a.hidden)return;if(!id){a.removeAttribute("src");return}const pet=rep.key,form=C.activePureForm(data,id,pet)?.id||C.activeForm(C.individualView(data,id,pet)||data,id)?.id||"";if(a.dataset.creature!==String(id)||a.dataset.pet!==pet||a.dataset.form!==form){window.RootIdlePreview?.stop();window.Mage25?.stopPreview();a.dataset.creature=String(id);a.dataset.pet=pet;a.dataset.form=form;a.src=form==="wave-dragon"?"assets/wave32/form-front.webp?v=96":form?"assets/forms/25/front-idle.webp?v=85":journeySmallArt(id);a.alt=creatureName(id);a.setAttribute("aria-label",creatureName(id))}}


// Dream realm is a decorative view of the existing idle state, never a second reward timer.
const dream=document.createElement('section');dream.id='journeyDream';dream.setAttribute('aria-label','Dream realm');
dream.innerHTML='<div class="dreamMist" aria-hidden="true"></div><div class="dreamFloor" aria-hidden="true"></div><div class="dreamStars" aria-hidden="true">'+Array.from({length:8},(_,i)=>'<i style="--i:'+i+'"></i>').join('')+'</div><div class="dreamBed" aria-hidden="true"><i></i><i></i><i></i></div><div class="dreamHero" aria-hidden="true"><img alt="" draggable="false"><i class="dreamNoseBubble"></i></div><div class="dreamFoe" aria-hidden="true"><img alt="" draggable="false"></div><div class="dreamHit" aria-hidden="true"><i></i><i></i><i></i></div><button type="button" class="dreamCrystal" id="dreamIdle" aria-pressed="false"><svg viewBox="0 0 48 56" aria-hidden="true"><defs><linearGradient id="dreamGem" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#efffff"/><stop offset=".55" stop-color="#8bd4d2"/><stop offset="1" stop-color="#648caa"/></linearGradient></defs><path d="M7 43 3 49 24 54 44 49 40 43 25 39Z" fill="#8b8968" stroke="#6e765a" stroke-width="1.3"/><path d="M10 33 6 13 22 2 38 16 36 36 23 45Z" fill="url(#dreamGem)" stroke="#598f9e" stroke-width="1.5"/><path d="m22 2 1 43 15-9 2-20Z" fill="#a4e6df" fill-opacity=".6"/><path d="m6 13 16 8 16-5M22 21l1 24" fill="none" stroke="#f0ffff" stroke-opacity=".72" stroke-width="1.1"/><path d="m12 36-5 8 17 5 13-5-1-8" fill="none" stroke="#f2dda0" stroke-width="2.2"/></svg><span></span></button><small class="dreamCaption"></small>';
// The frameless rift reveals a tiny dream world; actors stay on its inner grassland.
const dreamPortal=document.createElement('div');dreamPortal.className='dreamPortal';
const dreamPortalArt=document.createElementNS('http://www.w3.org/2000/svg','svg');dreamPortalArt.setAttribute('class','dreamPortalArt');dreamPortalArt.setAttribute('viewBox','0 0 100 100');dreamPortalArt.setAttribute('preserveAspectRatio','none');dreamPortalArt.setAttribute('aria-hidden','true');
dreamPortalArt.innerHTML='<defs><filter id="riftFogWide" x="-35%" y="-35%" width="170%" height="170%"><feGaussianBlur stdDeviation="3.4"/></filter><filter id="riftFogSoft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="1.5"/></filter></defs><path d="M31 4 C43 0 54 3 60 13 C65 21 63 29 73 36 C84 43 91 53 91 65 C92 78 82 89 68 94 C53 99 36 97 20 88 C8 81 4 69 7 53 C9 41 12 27 18 17 C21 10 26 6 31 4Z" fill="none" stroke="#ecffff" stroke-width="10" opacity=".52" filter="url(#riftFogWide)"/><path d="M31 4 C43 0 54 3 60 13 C65 21 63 29 73 36 C84 43 91 53 91 65 C92 78 82 89 68 94 C53 99 36 97 20 88 C8 81 4 69 7 53 C9 41 12 27 18 17 C21 10 26 6 31 4Z" fill="none" stroke="#fffef5" stroke-width="5.6" stroke-linecap="round" opacity=".90" filter="url(#riftFogSoft)"/><path d="M31 4 C43 0 54 3 60 13 C65 21 63 29 73 36 C84 43 91 53 91 65 C92 78 82 89 68 94 C53 99 36 97 20 88 C8 81 4 69 7 53 C9 41 12 27 18 17 C21 10 26 6 31 4Z" fill="none" stroke="#fff" stroke-width="2.1" opacity=".57" filter="url(#riftFogSoft)"/>';
const dreamWorld=document.createElement('div');dreamWorld.className='dreamWorld';dreamWorld.setAttribute('aria-hidden','true');
// One true continuous world: repeated overlapping strips under a stationary feathered white rift.
const dreamScenery=document.createElement('div');dreamScenery.className='dreamScenery';dreamScenery.setAttribute('aria-hidden','true');
const dreamPanTrack=document.createElement('div');dreamPanTrack.className='dreamPanTrack';dreamScenery.append(dreamPanTrack);
const dreamPanTiles=[-1,0,1,2].map(i=>{const tile=document.createElement('div');tile.className='dreamPanTile';tile.dataset.tile=String(i);dreamPanTrack.append(tile);return tile});
dreamPortal.append(dreamPortalArt,dreamScenery,dreamWorld);dream.prepend(dreamPortal);for(const sel of ['.dreamStars','.dreamBed','.dreamHero','.dreamFoe','.dreamHit'])dreamWorld.append(dream.querySelector(sel));dream.querySelector('.dreamMist')?.remove();dream.querySelector('.dreamFloor')?.remove();
// Independent start and rest buttons below the rift; both call the existing idle accounting.
const dreamControls=document.createElement('div');dreamControls.className='dreamControls';
const dreamStart=dream.querySelector('#dreamIdle');dreamStart.classList.add('dreamStart');
const dreamStop=document.createElement('button');dreamStop.type='button';dreamStop.id='dreamIdleStop';dreamStop.className='dreamCrystal dreamStop';
dreamStop.innerHTML='<svg viewBox="0 0 48 56" aria-hidden="true"><defs><linearGradient id="dreamMoon" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff8cf"/><stop offset="1" stop-color="#a8a8d8"/></linearGradient></defs><path d="M29 5C13 4 5 14 6 27c1 14 13 19 24 15 6-2 12-7 14-14-13 8-26-1-24-14 1-3 3-6 9-9Z" fill="url(#dreamMoon)" stroke="#77739c" stroke-width="1.7"/><path d="m34 8 1.4 4.6L40 14l-4.6 1.4L34 20l-1.4-4.6L28 14l4.6-1.4Z" fill="#fffdeb" stroke="#c9ac62" stroke-width=".7"/><path d="M10 47 24 51 38 47" fill="none" stroke="#a39b73" stroke-width="2" stroke-linecap="round"/></svg><span></span>';
for(const b of [dreamStart,dreamStop]){const orb=document.createElement('span');orb.className='journeyActionOrb';orb.append(b.querySelector('svg'));b.prepend(orb)}dreamControls.append(dreamStart,dreamStop);dream.append(dreamControls);
const dreamHero=dream.querySelector('.dreamHero'),dreamHeroImg=dreamHero.querySelector('img'),dreamFoe=dream.querySelector('.dreamFoe'),dreamFoeImg=dreamFoe.querySelector('img'),dreamButton=dream.querySelector('#dreamIdle');
// Hand-painted-style fantasy axe motifs in glass orbs; auto uses the same axe with animated circular arrows.
const challengeControls=document.createElement('div');challengeControls.className='journeyChallengeControls';
function axeGlyph(auto=false){return '<span class="journeyActionOrb"><svg class="journeyAxe" viewBox="0 0 64 64" aria-hidden="true"><path d="M17 53 43 19" stroke="#725039" stroke-width="9" stroke-linecap="round"/><path d="M17 53 43 19" stroke="#c99a63" stroke-width="5" stroke-linecap="round"/><path d="m20 49 5-7m3-4 5-7" stroke="#94704a" stroke-width="1.5" stroke-linecap="round"/><path d="M36 25c-8-5-13-13-12-20 11 3 21 4 30 1 4 10 3 23-5 35-5-9-7-12-13-16Z" fill="#99764b" stroke="#775639" stroke-width="2.2" stroke-linejoin="round"/><path d="M30 9c8 2 16 2 22 0 3 8 3 17-2 26-5-8-9-10-14-13-3-5-5-8-6-13Z" fill="#c5d8d3" stroke="#f9edd2" stroke-width="2" stroke-linejoin="round"/><path d="M52 9c3 8 3 17-2 26" fill="none" stroke="#fff8df" stroke-width="3" stroke-linecap="round"/><path d="M31 23 39 31l5-7-8-6Z" fill="#dfbd74" stroke="#956a3b" stroke-width="1.5"/><path d="m16 50 6 4-3 5-7-4Z" fill="#c7a16c" stroke="#8d693e" stroke-width="1.5"/></svg>'+(auto?'<svg class="journeyCycle" viewBox="0 0 64 64" aria-hidden="true"><path d="M12 26a21 21 0 0 1 36-13l5 5m0-8v8h-8M52 38a21 21 0 0 1-36 13l-5-5m0 8v-8h8" fill="none" stroke="currentColor" stroke-width="3.7" stroke-linecap="round" stroke-linejoin="round"/></svg>':'')+'</span><small></small>'}
const challengeRune=document.createElement('button');challengeRune.id='journeyChallengeRune';challengeRune.type='button';challengeRune.className='journeyAction';challengeRune.innerHTML=axeGlyph(false);
const autoRune=document.createElement('button');autoRune.id='journeyAutoRune';autoRune.type='button';autoRune.className='journeyAction';autoRune.setAttribute('aria-pressed','false');autoRune.innerHTML=axeGlyph(true);challengeControls.append(challengeRune,autoRune);

const dreamLabels={zh:['幻境','休息中','挂机中','开始挂机','结束挂机','自动挑战','停止自动'],en:['Dream realm','Sleeping','Training','Start idle','Stop idle','Auto challenge','Stop auto'],ja:['夢幻境','休息中','放置中','放置開始','放置終了','自動挑戦','自動停止'],ko:['꿈의 공간','휴식 중','수련 중','자동 탐험 시작','자동 탐험 종료','자동 도전','자동 중지']};
const dreamNoses=[ [51,78],[43,66],[53,52],[29,64],[32,65],[49,50],[40,64],[40,51],[41,61],[48,40],[53,55],[37,50],[59,55],[45,55],[63,65],[51,48],[60,45],[52,43],[57,42],[41,49],[62,47],[32,40],[48,62],[46,52],[57,61],[36,62],[48,60],[35,62],[67,52],[50,35],[55,74],[56,75],[45,72],[49,74],[49,65],[58,69],[63,74],[54,66],[52,73],[40,76],[56,69],[64,38],[56,59],[51,69],[53,58],[58,64],[53,67],[53,56],[47,55],[46,69],[57,75],[53,65],[47,70],[52,60],[51,59],[58,58],[70,53],[55,56],[48,58],[40,54],[72,59],[62,62],[55,58],[58,58],[50,65],[67,50],[50,57],[55,59],[60,54],[45,54],[63,59],[70,59],[61,56],[51,55],[39,55],[72,58],[63,57],[60,56],[59,58],[53,63],[65,44],[65,39],[37,47],[51,41] ];
const dreamMap=$('journeyMap');const guestPair=document.createElement('div');guestPair.id='journeyGuestPair';guestPair.setAttribute('aria-hidden','true');guestPair.append($('jEnemy1'),$('jEnemy2'));dreamMap.append(guestPair,dream,challengeControls);let dreamKey='',foeCursor=0,foeRoster=[],dreamLastIdle=false,journeyIdlePending=false;
function setRealmGuests(region){
 if(guestPair.dataset.region===region)return;guestPair.dataset.region=region;
 // Preserve the already-approved placement and idle animation; only art changes.
 const local=region==='water'?[64,85]:[56,83];
 ['jEnemy1','jEnemy2'].forEach((name,i)=>{const im=$(name);im.dataset.creature=String(local[i]);im.fetchPriority='low';im.src=journeySmallArt(local[i]);});
}
function updateDreamFoe(){if(!foeRoster.length)return;const id=foeRoster[(foeCursor++)%foeRoster.length];dreamFoe.dataset.creature=String(id);dreamFoeImg.src=journeySmallArt(id);if(!isFighting){const upcoming=new Image();upcoming.fetchPriority='low';upcoming.src=journeySmallArt(foeRoster[foeCursor%foeRoster.length])}}
dreamFoe.addEventListener('animationiteration',e=>{if(e.animationName==='dreamFoeCycle'&&active&&data.idleSince&&!routeMotionPreference.matches&&!document.hidden&&!isFighting)updateDreamFoe()});
dreamButton.onclick=()=>{if(!data.idleSince)$('jIdle').click()};dreamStop.onclick=()=>{if(data.idleSince)$('jIdle').click()};autoRune.onclick=toggleAuto;challengeRune.onclick=()=>{if(!isFighting&&!autoMode){selected=C.journeyLocation(data).practice?selected:C.journeyContext(data).stage;showedReward='';render();fight()}};
// Visual RNG and a purely visual scroll phase; never touch loot RNG or the saved game.
let sceneSeed=(Date.now()^(performance.now()*1000))>>>0||1;try{sceneSeed=crypto.getRandomValues(new Uint32Array(1))[0]||1}catch{}
function sceneRandom(){sceneSeed^=sceneSeed<<13;sceneSeed^=sceneSeed>>>17;sceneSeed^=sceneSeed<<5;return (sceneSeed>>>0)/4294967296}
let sceneFrame=0,sceneReady=false,scenePhase=0,sceneStride=0,sceneLast=0,sceneStarted=false,sceneRegion='',sceneLoadToken=0;
const dreamSceneAssets=new Map();
const dreamSceneUrl=region=>'assets/journey/'+(region==='water'?'dream-panorama-water.webp?v=93-water402-unified':'dream-panorama.webp?v=91-continuous');
function preloadDreamScene(region){if(dreamSceneAssets.has(region))return dreamSceneAssets.get(region);const image=new Image();image.src=dreamSceneUrl(region);dreamSceneAssets.set(region,image);return image}
function setDreamRegion(region){
 if(sceneRegion===region)return;stopSceneClock();sceneRegion=region;const token=++sceneLoadToken;dream.dataset.sceneRegion=region;sceneReady=false;sceneStarted=false;scenePhase=0;sceneStride=0;dreamScenery.style.opacity='0';
 const url=dreamSceneUrl(region);for(const tile of dreamPanTiles)tile.style.backgroundImage='url("'+url+'")';
 const image=preloadDreamScene(region),ready=()=>{if(token!==sceneLoadToken||!image.naturalWidth)return;sceneReady=true;if(active)syncDreamScenery()};
 if(image.complete&&image.naturalWidth)ready();else image.addEventListener('load',ready,{once:true});
}
// Dream panorama is loaded only when the current journey opens.

function sceneAllowed(){return active&&!!data.idleSince&&!isFighting&&!document.hidden&&!routeMotionPreference.matches}
function scenePaint(){dreamPanTrack.style.transform='translate3d('+(-scenePhase).toFixed(3)+'px,0,0)';dream.dataset.scenePhase=scenePhase.toFixed(3)}
function sceneSize(){
 const h=dreamPanTrack.clientHeight;if(h<10)return false;
 const width=h*3,stride=width*.90;
 if(Math.abs(stride-sceneStride)>.05){scenePhase=sceneStride>0?scenePhase/sceneStride*stride:sceneRandom()*stride;sceneStride=stride;for(const tile of dreamPanTiles){tile.style.width=width+'px';tile.style.left=Number(tile.dataset.tile)*stride+'px'}dream.dataset.sceneStride=stride.toFixed(3);scenePaint()}
 if(!sceneStarted){sceneStarted=true;dreamScenery.style.opacity='1';scenePaint()}return true
}
function stopSceneClock(){if(sceneFrame){cancelAnimationFrame(sceneFrame);sceneFrame=0}sceneLast=0;dream.dataset.sceneMotion='still'}
function sceneTick(ts){sceneFrame=0;if(!sceneAllowed()){stopSceneClock();return}if(sceneLast){const dt=Math.min(.05,(ts-sceneLast)/1000);scenePhase=(scenePhase+dt*sceneStride/42)%sceneStride;scenePaint()}sceneLast=ts;sceneFrame=requestAnimationFrame(sceneTick)}
function syncDreamScenery(){if(!sceneReady||!sceneSize()||!sceneAllowed()){stopSceneClock();return}dream.dataset.sceneMotion='moving';if(!sceneFrame){sceneLast=0;sceneFrame=requestAnimationFrame(sceneTick)}}
document.addEventListener('visibilitychange',()=>{if(active)syncDreamScenery()});
if(typeof ResizeObserver!=='undefined')new ResizeObserver(()=>{const hh=$('journeyControls').getBoundingClientRect().height;if(hh>0)page.style.setProperty('--journeyHudLift',Math.ceil(hh+3)+'px')}).observe($('journeyControls'));
if(typeof ResizeObserver!=='undefined')new ResizeObserver(()=>{if(active)syncDreamScenery()}).observe(dreamPortal);
function idlePetName(id,key){return creatureName(id)+' #'+id+'·'+Math.max(1,C.individualKeys(data,id).indexOf(key)+1)}
function idlePetXPTxt(){return ({zh:'萌宠经验',en:'Pet XP',ja:'個体経験値',ko:'개체 XP'})[lang]||'Pet XP'}
function syncDream(){
 const on=!!data.idleSince,lock=on&&data.idlePet&&!C.specialSpecies(data.idlePet.id)&&C.validIndividual(data,data.idlePet.id,data.idlePet.key)?data.idlePet:null,rep=lock||window.OrbProfile.displayRepresentative(data),id=rep.id,pet=rep.key,form=id&&(C.activePureForm(data,id,pet)?.id||C.activeForm?.(C.individualView(data,id,pet)||data,id)?.id)||'',w=dreamLabels[lang]||dreamLabels.en;
 dream.dataset.mode=on?'battle':'sleep';dream.dataset.creature=id||'';dream.dataset.pet=pet;dream.dataset.form=form;dream.setAttribute('aria-label',w[0]+' · '+(on?w[2]:w[1])+(id?' · '+creatureName(id):''));const caption=dream.querySelector('.dreamCaption'),harvest=C.idleHarvestReport(data);caption.textContent=on&&lock?idlePetName(id,pet)+' · '+(harvest?.petXP||0)+' XP':w[0]+' · '+(on?w[2]:w[1]);caption.title=caption.textContent;dreamButton.querySelector('span:not(.journeyActionOrb)').textContent=w[3];dreamButton.setAttribute('aria-label',w[3]);dreamButton.title=w[3];dreamButton.disabled=on||journeyIdlePending;dreamButton.setAttribute('aria-pressed',String(on));dreamStop.querySelector('span:not(.journeyActionOrb)').textContent=w[4];dreamStop.setAttribute('aria-label',w[4]);dreamStop.title=w[4];dreamStop.disabled=!on||journeyIdlePending;dreamStop.setAttribute('aria-pressed',String(!on));dreamHero.hidden=!id;if(!id){dreamHeroImg.removeAttribute('src');dreamKey=''}
 const artKey=[id,pet,form,on,journeyRegion,routeMotionPreference.matches].join(':');
 if(id&&artKey!==dreamKey){
  dreamKey=artKey;let src=journeySmallArt(id),mirror=false;
  if(on&&!routeMotionPreference.matches){const a=markerArt(id,{desired:'right',side:'right'},form);src=a.src;mirror=!!a.mirror;}
  else if(form==='wave-dragon')src='assets/wave32/form-front.webp?v=96';else if(id===25&&form)src='assets/forms/25/side-crouch.webp?v=85-form';
  dreamHeroImg.src=src;dreamHero.dataset.mirror=String(mirror);
  const nose=id===25&&form?[66,85]:dreamNoses[id-25]||[50,62];dreamHero.style.setProperty('--nx',nose[0]+'%');dreamHero.style.setProperty('--ny',nose[1]+'%');
  foeRoster=C.ALL.filter(n=>C.isOrdinary(n)&&n!==id&&C.tribeIndex(n)===(journeyRegion==='water'?1:0));foeCursor=(Math.max(0,id-25)*7)%Math.max(1,foeRoster.length);updateDreamFoe();
 }
 if(on&&!dreamLastIdle&&foeRoster.length)updateDreamFoe();dreamLastIdle=on;
 challengeRune.title=J('challenge')+' '+stageLabel(data.stageCleared+1);challengeRune.setAttribute('aria-label',challengeRune.title);challengeRune.querySelector('small').textContent=J('challenge');challengeRune.disabled=isFighting||autoMode;autoRune.setAttribute('aria-pressed',String(autoMode));autoRune.title=autoMode?w[6]:w[5];autoRune.setAttribute('aria-label',autoRune.title);autoRune.querySelector('small').textContent=autoMode?w[6]:w[5];autoRune.disabled=(isFighting&&!autoMode)||C.journeyLocation(data).practice;syncDreamScenery();
}
routeMotionPreference.addEventListener?.('change',()=>{if(active)syncDream()});
window.addEventListener('resize',()=>{if(active)syncDream()},{passive:true});
/* Compact live accounting plus a native, dismissible result card. */
const harvestWords={
 en:{live:'This session',last:'Last harvest',title:'Idle harvest',credited:'Already added to your account',xp:'Experience',coins:'Gold · Leaves',weapons:'Loot',done:'Done'},
 zh:{live:'本轮实时收获',last:'上次挂机收获',title:'挂机收获',credited:'以下收获已自动到账',xp:'经验',coins:'金币 · 星叶',weapons:'掉落物品',done:'完成'},
 ja:{live:'今回の収穫',last:'前回の収穫',title:'放置探索の収穫',credited:'報酬はすでに加算済みです',xp:'経験値',coins:'ゴールド · 星葉',weapons:'獲得アイテム',done:'完了'},
 ko:{live:'이번 탐험 수확',last:'지난 탐험 수확',title:'자동 탐험 수확',credited:'아래 보상은 이미 지급되었습니다',xp:'경험치',coins:'골드 · 별잎',weapons:'획득 아이템',done:'완료'}
};
const HW=()=>harvestWords[lang]||harvestWords.en;
const harvestSummary=document.createElement('div');harvestSummary.id='jHarvestSummary';harvestSummary.hidden=true;
harvestSummary.innerHTML='<span id="jHarvestTitle"></span><span class="harvest-live-values"><span id="jHarvestXP"></span><span id="jHarvestCoins"></span><span id="jHarvestPetXP" hidden></span><span id="jHarvestWeapons" hidden></span></span><button id="jHarvestLast" type="button" hidden></button>';
$('journeyControls').insertBefore(harvestSummary,$('journeyActions'));dreamMap.append($('jHarvestLast'));
const harvestDialog=document.createElement('dialog');harvestDialog.id='idleHarvestDialog';harvestDialog.setAttribute('aria-labelledby','harvestDialogTitle');
harvestDialog.innerHTML='<div class="harvest-banner"><div class="harvest-emblem" aria-hidden="true">✿</div><h2 id="harvestDialogTitle"></h2><p id="harvestCredited"></p></div><div class="harvest-details"><div class="harvest-reward xp"><span class="harvest-icon" aria-hidden="true">✦</span><span><small id="harvestXPLabel"></small><strong id="harvestXPValue"></strong></span></div><div class="harvest-reward coins"><span class="harvest-icon" aria-hidden="true">✿</span><span><small id="harvestCoinsLabel"></small><strong id="harvestCoinsValue"></strong></span></div><div class="harvest-reward pet" id="harvestPet" hidden><span class="harvest-icon" aria-hidden="true">✦</span><span><small id="harvestPetLabel"></small><strong id="harvestPetValue"></strong><small id="harvestPetLevel"></small></span></div></div><section id="harvestItemSection" hidden><h3 id="harvestItemsLabel"></h3><ul id="harvestItems"></ul></section><button type="button" id="harvestDone" class="action"></button>';
document.body.append(harvestDialog);
const countDrops=h=>h.items.reduce((n,i)=>n+i.count,0);
// Keep the spoken/readable value intact while rendering numerical runs as raised game lettering.
function journeyNumberText(el,text){if(el.textContent===text&&el.querySelector('.journeyNumber'))return;el.replaceChildren(...String(text).split(/([+×]?\d+(?:\/\d+)?)/g).filter(Boolean).map(part=>{if(!/^[+×]?\d/.test(part))return document.createTextNode(part);const item=document.createElement('b');item.className='journeyNumber';item.textContent=part;return item}))}
function refreshHarvest(){
 const h=C.idleHarvestReport(data),w=HW();
 harvestSummary.hidden=!h; if(!h)return;
 const live=!!data.idleSince,count=countDrops(h);
 harvestSummary.classList.toggle('active',live);
 $('jHarvestTitle').textContent=live?w.live:w.last;
 journeyNumberText($('jHarvestXP'),'✦ '+w.xp+' +'+h.xp);
 journeyNumberText($('jHarvestCoins'),'✿ '+w.coins+' +'+h.coins);
 const hp=$('jHarvestPetXP');hp.hidden=!h.petId||!h.petKey;if(!hp.hidden){journeyNumberText(hp,idlePetXPTxt()+' +'+(h.petXP||0));hp.title=idlePetName(h.petId,h.petKey)}
 $('jHarvestWeapons').hidden=!count;journeyNumberText($('jHarvestWeapons'),count?w.weapons+' ×'+count:'');
 $('jHarvestLast').hidden=live;$('jHarvestLast').textContent='›';$('jHarvestLast').setAttribute('aria-label',w.last);
}
function showHarvest(h=C.idleHarvestReport(data)){
 if(!h||!h.endedAt)return;
 const w=HW();
 $('harvestDialogTitle').textContent=w.title;$('harvestCredited').textContent=w.credited;
 $('harvestXPLabel').textContent=w.xp;$('harvestXPValue').textContent='+'+h.xp;
 $('harvestCoinsLabel').textContent=w.coins;$('harvestCoinsValue').textContent='+'+h.coins;
 $('harvestPet').hidden=!h.petId||!h.petKey;if(!$('harvestPet').hidden){$('harvestPetLabel').textContent=idlePetName(h.petId,h.petKey)+' · '+idlePetXPTxt();$('harvestPetValue').textContent='+'+(h.petXP||0);$('harvestPetLevel').textContent=h.petLevelStart&&h.petLevel?'Lv '+h.petLevelStart+(h.petLevel!==h.petLevelStart?' → '+h.petLevel:''):''}
 $('harvestItemsLabel').textContent=w.weapons;$('harvestItemSection').hidden=!h.items.length;
 $('harvestItems').replaceChildren(...h.items.map(i=>{const li=document.createElement('li'),label=document.createElement('span'),n=document.createElement('b');label.textContent=i.name?.[lang]||i.name?.en||Object.values(i.name||{})[0]||i.id;n.textContent='×'+i.count;li.append(label,n);return li}));
 $('harvestDone').textContent=w.done;
 if(!harvestDialog.open)harvestDialog.showModal();$('harvestDone').focus();
}
$('harvestDone').onclick=()=>harvestDialog.close();
$('jHarvestLast').onclick=()=>showHarvest();
harvestDialog.addEventListener('cancel',e=>{e.preventDefault();harvestDialog.close()});
harvestDialog.addEventListener('close',()=>{if(active)dreamButton.focus()});
window.addEventListener('keydown',e=>{if(harvestDialog.open&&e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();harvestDialog.close()}},true);

function render(){if(!active)return;syncChapterMap();syncRepresentative();journeyBackLabel.textContent=journeyBackNames[lang]||journeyBackNames.en;journeyBackButton.setAttribute('aria-label',J('back'));journeyBackButton.title=journeyBackLabel.textContent;$('journeyTitle').textContent=J('title');$('journeyChapter').textContent=chapterLabel();drawNodes();refreshStats()}
function refreshStats(){if(!active)return;syncChapterMap();syncRepresentative();syncPlayerMarker();refreshHarvest();updateWorldMap();journeyNumberText($('jLevel'),T('level')+' '+C.lv(data)+' · '+J('xp')+' '+(data.xp%100)+'/100');journeyNumberText($('jProgress'),C.journeyLocation(data).chapterWins+'/200 · '+(roundWords[lang]||roundWords.en)[1]+' '+C.journeyTotal(data));$('jXPBar').style.width=(data.xp%100)+'%';updateFloatingStage(selected);
 $('jChallenge').textContent=isFighting?J('fighting'):(selected<=data.stageCleared?J('replay'):J('challenge'))+' · '+stageLabel(selected);$('jChallenge').disabled=isFighting||autoMode;autoUI();
 $('jIdle').textContent=data.idleSince?T('idleStop'):T('idleStart');$('jIdleLabel').textContent=(data.idleSince?J('idleOn'):J('idleOff'))+' · '+T('idleRate');
 $('jBattleStatus').textContent=showedReward||(isFighting?J('fighting'):J('battle'));arena.classList.toggle('fighting',isFighting);arena.classList.toggle('idleLoop',!isFighting&&!!data.idleSince);page.dataset.stage=String(selected);page.dataset.cleared=String(data.stageCleared);page.dataset.round=String(C.journeyRound(data));page.dataset.total=String(C.journeyTotal(data));syncDream()
}
// Keep the real battle in its same-origin frame so the challenge click can
// start the already-preloaded soundtrack in the existing, activated document.
function fight(){
 window.RootIdlePreview?.stop();window.Mage25?.stopPreview();
 if(isFighting||modeSelectionPending)return;bootstrapController?.abort();const expected=C.journeyContext(data,selected);if(!expected.practice&&selected!==expected.stage)return;
 save();const live=C.loadPersisted(localStorage),context=C.journeyContext(live,selected);if(JSON.stringify(expected)!==JSON.stringify(context)){data=live;selected=context.stage;header();render();return}data=live;try{sessionStorage.setItem(RETURN_KEY,String(context.stage));sessionStorage.setItem(ROUND_KEY,String(context.round));sessionStorage.setItem(CONTEXT_KEY,JSON.stringify(context))}catch{return}
 isFighting=true;stopSceneClock();battleStartTotal=C.journeyTotal(data);autoUI();
 window.GameMusic?.enterBattle(context.region);
 battleFrame=document.createElement('iframe');battleFrame.id='challengeFrame';
 battleFrame.title=J('challenge');battleFrame.allow='autoplay';battleFrame.src=BATTLE_URL;
 battleFrame.style.cssText='position:fixed;inset:0;width:100%;height:100%;border:0;z-index:10000;background:#33432c';
 document.getElementById('app').inert=true;document.getElementById('app').style.visibility='hidden';
 document.body.append(battleFrame);
 try{history.pushState({mengbeastBattle:true},'','#challenge')}catch{}
 window.BattleNav?.onFight(battleFrame);if(!window.BattleNav?.isBrowsing())battleFrame.focus();if(autoMode)monitorAuto(battleFrame);
}
function returnFromBattle(autoComplete=false,winner=null){
 if(!battleFrame)return;
 const shouldContinue=autoMode&&autoComplete===true&&winner===0;
 const before=battleStartTotal;clearAutoPoll();if(!shouldContinue)autoMode=false;
 // The battle writes rewards into the shared local save. Restore that state
 // in the existing city instead of downloading and decoding the entire city again.
 window.GameMusic?.leaveBattle();
 battleFrame.remove();battleFrame=null;isFighting=false;
 const app=document.getElementById('app');app.inert=false;app.style.visibility='';
 try{history.replaceState(null,'','#journey')}catch{}
 restoreJourney();
 if(shouldContinue&&active&&!C.journeyLocation(data).practice&&C.journeyTotal(data)===before+1){
  selected=data.stageCleared+1;autoUI();window.BattleNav?.onReturn(true);
  autoNext=setTimeout(()=>{autoNext=0;if(autoMode&&active&&!isFighting){selected=data.stageCleared+1;fight()}},1150);
 }else{autoMode=false;window.BattlePacks?.releaseInactive?.();window.BattleNav?.onReturn(false);autoUI();if(active&&!isFighting)refreshStats()}
}
window.addEventListener('popstate',()=>{if(battleFrame)returnFromBattle()});
function restoreJourney(){try{data=C.loadPersisted(localStorage,'mengbeast-city-v2-state');header()}catch{}let remembered;try{remembered=sessionStorage.getItem(RETURN_KEY);if(remembered!==null)sessionStorage.removeItem(RETURN_KEY);sessionStorage.removeItem(ROUND_KEY);sessionStorage.removeItem(CONTEXT_KEY)}catch{}if(!remembered){if(location.hash==='#journey')open();return;}const n=Math.floor(Number(remembered));if(!Number.isFinite(n)||n<1)return;open();selected=C.journeyLocation(data).practice?Math.max(1,Math.min(20,n)):C.journeyContext(data).stage;render()}
window.addEventListener('pageshow',restoreJourney);
$('jAlly1').onclick=()=>{const a=$('jAlly1'),id=Number(a.dataset.creature);window.Mage25?.stopPreview();window.RootIdlePreview?.stop();if(id===26)window.RootIdlePreview?.play(a,'right',true);else if(id===25&&!a.dataset.form)window.Mage25?.playPreview(a,'icon',true);else a.animate([{transform:"scale(1)"},{transform:"translateY(-5px) scale(1.06)"},{transform:"scale(1)"}],{duration:600,easing:"ease-in-out"});};$('jAlly2').onclick=()=>{window.RootIdlePreview?.stop();window.Mage25?.playPreview($('jAlly2'),'icon',true)};$('journeyBack').onclick=leave;$('jChallenge').onclick=fight;$('jAutoChallenge').onclick=toggleAuto;$('jIdle').onclick=async()=>{if(journeyIdlePending)return;journeyIdlePending=true;const action=data.idleSince?'stop':'start';dreamButton.disabled=dreamStop.disabled=true;$('jIdle').disabled=true;try{const r=await requestIdleAction(action);if(r&&r.performed&&action==='stop'&&r.result?.endedAt&&active)showHarvest(r.result)}finally{journeyIdlePending=false;$('jIdle').disabled=false;if(active)refreshStats()}};
// Legacy arena is CSS-hidden. Its artwork is loaded only if revealed/interacted with; current realm guests are set in setRealmGuests.
window.Journey={open,close:leave,isOpen:()=>active,isFighting:()=>isFighting,returnFromBattle,refreshStats,languageChanged:render};
})();

;

;/* full-game-download.js */
/* User-initiated full resource download. No automatic download or save access. */
(function(g){'use strict';
const VERSION='135-retry-success',CACHE='mengbeast-full-'+VERSION,LITE='mengbeast-mobile-118-bootstrap-v1',CONTENT='mengbeast-full-content-v1';
const base=new URL('./',location.href),manifestURL=new URL('full-game-manifest-L135.json',base).href;
const own=base.pathname==='/mengbeast-playtest/'&&(base.hostname==='bill19800.github.io'||base.hostname==='127.0.0.1'||base.hostname==='localhost');
const safe=p=>typeof p==='string'&&p.length>0&&!p.startsWith('/')&&!/[\\?#]/.test(p)&&p.split('/').every(x=>x&&x!=='.'&&x!=='..');
const fileURL=p=>new URL(p.split('/').map(encodeURIComponent).join('/'),base).href;
const contentURL=h=>new URL('__full_game_content__/'+h,base).href;
const proofURL=p=>new URL('__full_game_verified__/'+encodeURIComponent(p),base).href;
const liteURL=p=>new URL(p+'?v=118-bootstrap-v1',base).href;
const delay=ms=>new Promise(ok=>setTimeout(ok,ms)),reason=()=>!own?'This download is available only on the WeChat test link':!isSecureContext?'A secure browser connection is required':!navigator.serviceWorker||!g.caches||!g.crypto?.subtle||!g.AbortController?'This browser does not support offline resources':null;
let snapshot={supported:!reason(),reason:reason(),version:VERSION,totalFiles:0,totalBytes:0,doneFiles:0,doneBytes:0,controlled:false,status:reason()?'unsupported':'idle',ready:false},manifestPromise,run,abort,callback;let generation=0;
function publish(patch={}){snapshot={...snapshot,...patch};snapshot.ready=snapshot.status==='ready'&&snapshot.controlled&&snapshot.totalFiles>0&&snapshot.doneFiles===snapshot.totalFiles&&snapshot.doneBytes===snapshot.totalBytes;try{callback?.({...snapshot})}catch{}g.dispatchEvent(new CustomEvent('fullgamedownloadchange',{detail:{...snapshot}}));return {...snapshot}}
function validate(m){if(!m||m.version!==VERSION||!m.files||Array.isArray(m.files))throw Error('Manifest version mismatch');const entries=Object.entries(m.files);let bytes=0;for(const [p,f] of entries){if(!safe(p)||!Number.isSafeInteger(f?.size)||f.size<0||!/^[a-f0-9]{64}$/i.test(f.sha256||''))throw Error('Invalid manifest entry');bytes+=f.size}if(entries.length!==m.totalFiles||bytes!==m.totalBytes)throw Error('Manifest totals mismatch');return m}
function bound(p,ms=3500,fallback=null){let timer;return Promise.race([Promise.resolve(p).catch(()=>fallback),new Promise(ok=>{timer=setTimeout(()=>ok(fallback),ms)})]).finally(()=>clearTimeout(timer))}
async function manifest(){if(manifestPromise)return manifestPromise;manifestPromise=(async()=>{const c=await caches.open(CACHE);let r=await bound(fetch(manifestURL,{cache:'no-store'}),35000);if(!r?.ok)r=await c.match(manifestURL);if(!r?.ok)throw Error('Resource list unavailable. Try again when connected.');const m=validate(await r.clone().json());await c.put(manifestURL,r);return m})();try{return await manifestPromise}catch(e){manifestPromise=null;throw e}}
async function controlled(){const sw=navigator.serviceWorker?.controller;if(!sw||new URL(sw.scriptURL).searchParams.get('v')!==VERSION)return false;const reply=await bound(new Promise(ok=>{const ch=new MessageChannel();ch.port1.onmessage=e=>{ch.port1.close();ok(e.data)};sw.postMessage({type:'FULL_GAME_WHO',version:VERSION},[ch.port2])}),12000);return reply?.version===VERSION&&reply?.scope===base.href&&reply?.enabled===true}
async function enableWorker(signal){if(await controlled())return true;const reg=await navigator.serviceWorker.register(new URL('full-game-sw.js?v='+VERSION,base).href,{scope:base.pathname,updateViaCache:'none'});if(reg.scope!==base.href)throw Error('Unexpected service worker scope');const start=Date.now();while(Date.now()-start<15000&&!signal?.aborted){if(await controlled())return true;await delay(200)}return false}
async function digest(blob){return [...new Uint8Array(await crypto.subtle.digest('SHA-256',await blob.arrayBuffer()))].map(x=>x.toString(16).padStart(2,'0')).join('')}
async function verified(blob,f){return blob.size===f.size&&await digest(blob)===f.sha256}
async function find(path,f,full,lite,content,checkHash=false){const proof=await full.match(proofURL(path));let p=null;try{p=proof&&await proof.json()}catch{}let r=null,store='full';if(p&&p.size===f.size&&p.sha256===f.sha256&&p.store==='lite'&&lite){store='lite';r=await lite.match(liteURL(path))}else if(p&&p.size===f.size&&p.sha256===f.sha256&&p.store==='full'){r=await full.match(fileURL(path))}else if(p&&p.size===f.size&&p.sha256===f.sha256&&p.store==='content'){store='content';r=await content.match(contentURL(f.sha256))}
 if(r?.ok){const len=r.headers.get('content-length');if((len===null||Number(len)===f.size)&&(!checkHash||await verified(await r.blob(),f)))return true}
 await full.delete(proofURL(path));r=await content.match(contentURL(f.sha256));store='content';if(!r){r=await full.match(fileURL(path));store='full'}if(!r&&lite&&path.startsWith('assets/mobile-bootstrap/')){r=await lite.match(liteURL(path));store='lite'}
 if(!r?.ok)return false;const b=await r.blob();if(!await verified(b,f)){if(store==='full')await full.delete(fileURL(path));if(store==='content')await content.delete(contentURL(f.sha256));return false}await mark(path,f,store,full);return true}
async function mark(path,f,store,full){await full.put(proofURL(path),new Response(JSON.stringify({size:f.size,sha256:f.sha256,store}),{headers:{'Content-Type':'application/json'}}))}
async function storage(){const e=await bound(navigator.storage?.estimate?.()||Promise.resolve({}),1500,{});return {quota:e?.quota,usage:e?.usage}}
async function cacheSet(){const full=await caches.open(CACHE),names=await caches.keys(),lite=names.includes(LITE)?await caches.open(LITE):null,content=await caches.open(CONTENT);return {full,lite,content}}
async function scan(m,full,lite,content,signal,onEntry){const done=new Set(),entries=Object.entries(m.files);let i=0,bytes=0;async function worker(){while(i<entries.length&&!signal?.aborted){const [p,f]=entries[i++];if(await find(p,f,full,lite,content)){done.add(p);bytes+=f.size}onEntry?.(done.size,bytes)}}await Promise.all(Array.from({length:6},worker));return {done,bytes}}
async function info(){if(reason())return publish({supported:false,reason:reason(),status:'unsupported'});if(run)return {...snapshot};try{const m=await manifest(),{full,lite,content}=await cacheSet(),control=await controlled(),estimate=await storage(),r=await scan(m,full,lite,content);const complete=r.done.size===m.totalFiles&&r.bytes===m.totalBytes;return publish({supported:true,reason:complete&&!control?'Reload once to enable offline resources':null,controlled:control,totalFiles:m.totalFiles,totalBytes:m.totalBytes,doneFiles:r.done.size,doneBytes:r.bytes,...estimate,status:complete&&control?'ready':snapshot.status==='paused'?'paused':'idle'})}catch(e){return publish({supported:true,reason:String(e?.message||e),status:'retry',controlled:false})}}
function abortError(){return new DOMException('Download paused','AbortError')}
async function download(path,f,full,content,signal,progress){if(signal.aborted)throw abortError();const ac=new AbortController();const stop=()=>ac.abort();signal.addEventListener('abort',stop,{once:true});if(signal.aborted)stop();let timer,received=0;
 function touch(){clearTimeout(timer);timer=setTimeout(stop,25000)}
 try{touch();const r=await fetch(fileURL(path),{cache:'default',signal:ac.signal});if(!r.ok)throw Error('HTTP '+r.status+' — '+path);touch();let blob;if(r.body?.getReader){const reader=r.body.getReader(),parts=[];for(;;){const q=await reader.read();if(q.done)break;received+=q.value.byteLength;if(received>f.size)throw Error('File size mismatch: '+path);parts.push(q.value);touch();progress(received)}blob=new Blob(parts,{type:r.headers.get('content-type')||'application/octet-stream'})}else{blob=await r.blob();received=blob.size;progress(received)}clearTimeout(timer);if(signal.aborted)throw abortError();if(!await verified(blob,f))throw Error('File verification failed: '+path);if(signal.aborted)throw abortError();const headers=new Headers(r.headers);headers.delete('content-encoding');headers.set('Content-Length',String(f.size));headers.set('Accept-Ranges','bytes');await content.put(contentURL(f.sha256),new Response(blob,{headers}));await mark(path,f,'content',full);return true}
 finally{clearTimeout(timer);signal.removeEventListener('abort',stop)}
}
function start(onProgress){if(typeof onProgress==='function')callback=onProgress;if(run)return run;const why=reason();if(why)return Promise.resolve(publish({supported:false,status:'unsupported',reason:why}));const mine=++generation;abort=new AbortController();const signal=abort.signal;
 run=(async()=>{try{publish({supported:true,status:'loading',reason:null,controlled:false});const m=await manifest(),{full,lite,content}=await cacheSet(),estimate=await storage();publish({totalFiles:m.totalFiles,totalBytes:m.totalBytes,...estimate});const prior=await scan(m,full,lite,content,signal,(doneFiles,doneBytes)=>publish({doneFiles,doneBytes}));if(signal.aborted)return publish({status:'paused',reason:null});
 const remaining=m.totalBytes-prior.bytes;if(Number.isFinite(estimate.quota)&&Number.isFinite(estimate.usage)&&remaining>Math.max(0,estimate.quota-estimate.usage))return publish({status:'error',reason:'Storage quota is too small. Free space or use the normal link.'});
 const control=await enableWorker(signal);if(signal.aborted)return publish({status:'paused'});if(!control)return publish({status:'retry',controlled:false,reason:'Reload once to enable offline resources, then try again.'});publish({controlled:true,status:'downloading',doneFiles:prior.done.size,doneBytes:prior.bytes,reason:null});
 const entries=Object.entries(m.files).filter(([p])=>!prior.done.has(p));let i=0,doneFiles=prior.done.size,doneBytes=prior.bytes,failed=null;const partial=new Map();
 const report=(path)=>publish({status:'downloading',activeFile:path,doneFiles,doneBytes,activeBytes:[...partial.values()].reduce((a,b)=>a+b,0),receivedBytes:doneBytes+[...partial.values()].reduce((a,b)=>a+b,0)});
 async function worker(){while(i<entries.length&&!signal.aborted&&!failed){const [p,f]=entries[i++];partial.set(p,0);report(p);try{if(!await find(p,f,full,lite,content))await download(p,f,full,content,signal,n=>{partial.set(p,n);report(p)});doneFiles++;doneBytes+=f.size;partial.delete(p);report(p)}catch(e){partial.delete(p);if(!signal.aborted){failed=e;abort.abort()}break}}}
 await Promise.all(Array.from({length:Math.min(2,entries.length)},worker));const finalControl=await controlled();if(failed)return publish({status:failed?.name==='QuotaExceededError'?'error':'retry',reason:failed?.name==='QuotaExceededError'?'Storage quota is too small':String(failed?.message||failed),doneFiles,doneBytes,receivedBytes:doneBytes,activeBytes:0,controlled:finalControl});if(signal.aborted)return publish({status:'paused',reason:null,doneFiles,doneBytes,receivedBytes:doneBytes,activeBytes:0,controlled:finalControl});
 const complete=doneFiles===m.totalFiles&&doneBytes===m.totalBytes;return publish({status:complete&&finalControl?'ready':'retry',reason:complete&&!finalControl?'Reload to enable offline resources':complete?null:'Some resources are still missing',controlled:finalControl,doneFiles,doneBytes,receivedBytes:doneBytes,activeBytes:0,activeFile:null})
 }catch(e){return publish({status:signal.aborted?'paused':'retry',reason:signal.aborted?null:String(e?.message||e)})}finally{if(mine===generation){run=null;abort=null}}})();return run}
function pause(){abort?.abort();if(run)return publish({status:'paused',reason:null,activeBytes:0,receivedBytes:snapshot.doneBytes});return publish({status:'paused',reason:null})}
function resume(onProgress){if(run){const prior=run;return prior.then(()=>start(onProgress))}return start(onProgress)}
g.FullGameDownload={info,start,pause,resume,cancel:pause,status:()=>({...snapshot})};
navigator.serviceWorker?.addEventListener('controllerchange',()=>{controlled().then(yes=>{if(!run)publish({controlled:yes,status:yes&&snapshot.doneFiles===snapshot.totalFiles&&snapshot.totalFiles>0?'ready':snapshot.status==='ready'?'idle':snapshot.status})})});
})(window);
;

;/* full-download-ui.js */
/* Optional full game cache UI. Merely opening the map reads status; it never starts a download. */
(function(g){'use strict';
const words={
 zh:{title:'完整游戏资源（可选）',intro:'提前下载完整游戏资源，包括原画、动画、音乐及战斗素材。建议连接 Wi-Fi。',download:'下载完整资源',pause:'暂停',pausing:'正在暂停…',resume:'继续下载',retry:'重试',complete:'已完整下载',loading:'正在下载',paused:'已暂停',checking:'检查浏览器缓存…',unsupported:'当前浏览器不支持完整资源缓存，仍可正常在线游戏。',error:'下载未完成，已保存的资源会保留。可以重试。',size:'资源总大小',stored:'已保存',files:'文件',space:'浏览器估计剩余容量',insufficient:'预计剩余容量不足，请释放设备空间后再试。',caution:'只保存在当前设备和浏览器；系统可能清理缓存。清除网站数据也可能删除玩家存档，请勿为释放空间清除网站数据。',refresh:'重新检查',waiting:'请保持本页面打开；关闭后可再次继续。',controller:'下载完成后若仍加载网络，请重新打开游戏。',unknown:'无法读取资源大小',current:'当前章节预下载'},
 en:{title:'Full game resources (optional)',intro:'Download original game art, animation, music and battle resources. Wi-Fi recommended.',download:'Download full resources',pause:'Pause',pausing:'Pausing…',resume:'Continue download',retry:'Retry',complete:'Full download complete',loading:'Downloading',paused:'Paused',checking:'Checking browser cache…',unsupported:'Full caching is unavailable in this browser. Online play is still available.',error:'Download incomplete. Saved files will be retained; retry anytime.',size:'Total resource size',stored:'Saved',files:'files',space:'Estimated browser space available',insufficient:'Estimated storage is insufficient. Free device space and try again.',caution:'Stored on this device and browser only; the system may evict cached files. Clearing website data can also erase your game save, so do not clear it to free space.',refresh:'Check again',waiting:'Keep this page open; continue later if you close it.',controller:'If the game still downloads after finishing, reopen it.',unknown:'Resource size unavailable',current:'Current chapter download'},
 ja:{title:'ゲーム全素材（任意）',intro:'イラスト、アニメーション、音楽、戦闘素材をまとめて取得します。Wi-Fiを推奨します。',download:'全素材をダウンロード',pause:'一時停止',pausing:'停止中…',resume:'続行',retry:'再試行',complete:'全素材取得済み',loading:'ダウンロード中',paused:'一時停止中',checking:'キャッシュを確認中…',unsupported:'このブラウザは全素材キャッシュに対応していません。オンラインプレイは可能です。',error:'未完了です。保存済みファイルを維持し、再試行できます。',size:'素材の合計サイズ',stored:'保存済み',files:'ファイル',space:'推定空き容量',insufficient:'空き容量が不足しています。端末の空き容量を確保してください。',caution:'この端末・ブラウザにのみ保存され、OSがキャッシュを消去する場合があります。サイトデータの消去はセーブデータも失う可能性があるため行わないでください。',refresh:'再確認',waiting:'ページを開いたままにしてください。後で再開できます。',controller:'完了後も通信する場合はゲームを開き直してください。',unknown:'素材サイズ不明',current:'現在の章のダウンロード'},
 ko:{title:'전체 게임 자료 (선택)',intro:'원본 그림, 애니메이션, 음악과 전투 자료를 받습니다. Wi-Fi를 권장합니다.',download:'전체 자료 받기',pause:'일시정지',pausing:'일시정지 중…',resume:'이어 받기',retry:'다시 시도',complete:'전체 다운로드 완료',loading:'다운로드 중',paused:'일시정지됨',checking:'브라우저 캐시 확인 중…',unsupported:'이 브라우저에서는 전체 캐시를 지원하지 않습니다. 온라인 플레이는 가능합니다.',error:'완료되지 않았습니다. 저장된 파일은 유지되며 다시 시도할 수 있습니다.',size:'전체 자료 크기',stored:'저장됨',files:'파일',space:'브라우저 예상 남은 공간',insufficient:'예상 공간이 부족합니다. 기기 공간을 확보한 후 다시 시도하세요.',caution:'현재 기기와 브라우저에만 저장됩니다. 시스템이 캐시를 지울 수 있습니다. 사이트 데이터를 지우면 게임 저장도 사라질 수 있으니 공간 확보를 위해 지우지 마세요.',refresh:'다시 확인',waiting:'페이지를 열어 두세요. 닫아도 나중에 이어 받을 수 있습니다.',controller:'완료 후에도 다운로드하면 게임을 다시 여세요.',unknown:'자료 크기를 읽을 수 없음',current:'현재 장 다운로드'}
};
const language=()=>((document.getElementById('lang')?.value||document.documentElement.lang||'en').split('-')[0]),W=()=>words[language()]||words.en;
const approx=()=>({zh:'约107MB · 点开查看，建议预留150MB',en:'About 107 MB · tap for details; allow 150 MB',ja:'約107MB · タップして詳細確認（150MBの空きを推奨）',ko:'약 107MB · 눌러 상세 확인 (150MB 여유 권장)'})[language()]||'About 107 MB · tap for details';
const fmt=n=>Number.isFinite(n)?(n>=1048576?(n/1048576).toFixed(1)+' MiB':n>=1024?Math.ceil(n/1024)+' KiB':Math.max(0,Math.floor(n))+' B'):'—';
const nfmt=n=>Number.isFinite(n)?Math.floor(n).toLocaleString(language()):'—';
let panel,dialog,state={supported:null,status:'checking'},busy=false,pausing=false,infoPending=null,epoch=0,opened=false;
function normalize(raw={}){
 const patch={...raw};
 if(!Number.isFinite(patch.doneFiles)&&Number.isFinite(raw.done))patch.doneFiles=raw.done;
 if(!Number.isFinite(patch.totalFiles)&&Number.isFinite(raw.total))patch.totalFiles=raw.total;
 if(!Number.isFinite(patch.doneBytes)&&Number.isFinite(raw.bytes))patch.doneBytes=raw.bytes;
 if(!Number.isFinite(patch.totalBytes)&&Number.isFinite(raw.bytesTotal))patch.totalBytes=raw.bytesTotal;
 return patch;
}
function statusName(){
 if(pausing)return 'pausing';
 const s=String(state.status||'').toLowerCase();
 if(busy||['running','loading','downloading','active'].includes(s))return 'loading';
 if(state.supported===null||s==='checking')return 'checking';
 if(!state.supported)return 'unsupported';
 if(Number.isFinite(state.totalFiles)&&state.totalFiles>0&&state.doneFiles===state.totalFiles&&Number.isFinite(state.totalBytes)&&state.totalBytes>0&&state.doneBytes>=state.totalBytes)return state.controlled===true&&state.ready===true?'complete':'cached';
 if(['error','failed','retry','quota','unsupported'].includes(s))return 'error';
 if(['paused','cancelled','canceled','stopped'].includes(s))return 'paused';
 return 'idle';
}
function draw(){
 if(!panel)return;const w=W(),status=statusName(),total=state.totalBytes,files=state.totalFiles,bytes=Math.max(0,state.doneBytes||0),count=Math.max(0,state.doneFiles||0),remaining=Number.isFinite(total)?Math.max(0,total-bytes):null;
 panel.dataset.status=status;panel.querySelector('h3').textContent=w.title;panel.querySelector('.fgdSummarySize').textContent=Number.isFinite(state.totalBytes)?w.size+': '+fmt(state.totalBytes):approx();panel.querySelector('.fgdIntro').textContent=w.intro;
 const size=panel.querySelector('.fgdSize');size.textContent=Number.isFinite(total)?w.size+': '+fmt(total)+' · '+nfmt(files)+' '+w.files:w.unknown;size.title=Number.isFinite(total)?nfmt(total)+' B':'';
 const cachedLabel=({zh:'资源已缓存，重新打开游戏后可复用',en:'Files cached. Reopen the game to use them.',ja:'素材は保存済みです。ゲームを開き直してください。',ko:'자료 저장 완료. 게임을 다시 여세요.'})[language()]||'Files cached. Reopen the game.';
 const progress=panel.querySelector('progress'),metric=panel.querySelector('.fgdMetric');progress.hidden=!Number.isFinite(total)||total<=0;progress.max=Math.max(1,total||1);progress.value=Math.min(progress.max,bytes);progress.setAttribute('aria-label',w.stored);
 metric.textContent=Number.isFinite(total)?w.stored+': '+fmt(bytes)+' / '+fmt(total)+' · '+nfmt(count)+' / '+nfmt(files)+' '+w.files:'';metric.title=Number.isFinite(total)?nfmt(bytes)+' / '+nfmt(total)+' B':'';
 const available=Number.isFinite(state.quota)&&Number.isFinite(state.usage)?Math.max(0,state.quota-state.usage):null,insufficient=available!==null&&remaining!==null&&available<remaining;
 const storage=panel.querySelector('.fgdStorage');storage.textContent=available!==null?w.space+': '+fmt(available)+(insufficient?' · '+w.insufficient:''):'';storage.classList.toggle('warning',insufficient);storage.hidden=!storage.textContent;
 const message=panel.querySelector('.fgdStatus');message.textContent=status==='loading'?w.loading+' · '+w.waiting:status==='pausing'?w.pausing:status==='checking'?w.checking:status==='unsupported'?w.unsupported:status==='error'?w.error:status==='paused'?w.paused:status==='complete'?w.complete:status==='cached'?cachedLabel:'';
 if(state.reason&&['unsupported','error'].includes(status)){const r=String(state.reason);message.textContent+=' · '+r;}message.title='';
 panel.querySelector('.fgdWarning').textContent=w.caution;
 const btn=panel.querySelector('.fgdMain'),check=panel.querySelector('.fgdCheck');
 btn.textContent=status==='loading'?w.pause:status==='pausing'?w.pausing:status==='complete'?w.complete:status==='cached'?cachedLabel:status==='error'?w.retry:status==='paused'||count>0?w.resume:w.download;
 btn.disabled=['checking','unsupported','pausing','complete','cached'].includes(status)||insufficient&&status!=='loading';
 check.textContent=w.refresh;check.hidden=status==='loading'||status==='pausing';check.disabled=!!infoPending;
}
async function refresh(){
 if(infoPending||busy)return infoPending;
 if(!g.FullGameDownload){state={...state,supported:false,status:'unsupported'};draw();return}
 state={...state,supported:null,status:'checking'};draw();
 const token=epoch;
 infoPending=(async()=>{try{const info=normalize(await g.FullGameDownload.info());if(epoch===token){state={...state,...info,status:info.status||'idle'};if(!info.supported)state.status='unsupported'}}catch(e){if(epoch===token)state={...state,supported:false,status:'unsupported',reason:String(e?.message||e)}}finally{infoPending=null;draw()}})();return infoPending;
}
async function action(){
 if(!g.FullGameDownload||state.supported!==true||pausing)return;
 if(busy){pausing=true;draw();try{const v=await g.FullGameDownload.pause();if(v&&typeof v==='object')state={...state,...normalize(v)}}catch{}finally{pausing=false;draw()}return}
 const token=++epoch;busy=true;state={...state,status:'loading'};draw();
 try{const result=await g.FullGameDownload.start(p=>{if(epoch===token){state={...state,...normalize(p)};draw()}});if(epoch===token){state={...state,...normalize(result||{})};if(!result?.status)state.status=result?.ok===false?'error':'idle'}}
 catch(e){if(epoch===token){const x=e?.name==='AbortError'?'paused':'error';state={...state,status:x,reason:String(e?.message||e)}}}
 finally{if(epoch===token){busy=false;pausing=false;draw()}}
}
function mount(){
 if(panel)return;dialog=document.getElementById('journeyWorldMapDialog');const anchor=document.getElementById('worldMapDownload');if(!dialog||!anchor)return;
 panel=document.createElement('details');panel.id='worldMapFullDownload';panel.setAttribute('aria-labelledby','fgdTitle');
 panel.innerHTML='<summary><h3 id="fgdTitle"></h3><small class="fgdSummarySize"></small></summary><div class="fgdBody"><header><small class="fgdIntro"></small></header><p class="fgdSize"></p><progress hidden></progress><p class="fgdMetric"></p><p class="fgdStorage" hidden></p><p class="fgdStatus" role="status" aria-live="polite"></p><div class="fgdActions"><button type="button" class="fgdMain"></button><button type="button" class="fgdCheck"></button></div><p class="fgdWarning"></p></div>';
 anchor.after(panel);panel.querySelector('.fgdMain').onclick=action;panel.querySelector('.fgdCheck').onclick=refresh;
 // Current chapter stays separate from the optional full cache.
 const currentTitle=anchor.querySelector('strong');if(currentTitle)currentTitle.textContent=W().current;
 new MutationObserver(()=>{if(dialog.open){draw();const t=anchor.querySelector('strong');if(t)t.textContent=W().current}}).observe(dialog,{attributes:true,attributeFilter:['open']});
 panel.addEventListener('toggle',()=>{if(panel.open&&dialog.open&&!busy)refresh()});
 document.getElementById('lang')?.addEventListener('change',()=>{draw();if(dialog.open&&panel.open&&!busy)refresh()});
 draw();
}
g.FullGameDownloadUI={mount,refresh};
mount();if(!panel)document.addEventListener('DOMContentLoaded',mount,{once:true});
})(window);

;

;/* battle-nav.js */
(function(){
'use strict';
let frame=null,browsing=false,fullCity=false,waitingAuto=false,inspect=null,inspectPet=null,nav=null,phase='',lastLang='',lastLoaded=null;
const app=document.getElementById('app'),source=document.getElementById('bottom');
const words={zh:['返回战场','当前战斗继续中','返回萌兽','战斗导航'],en:['Return to battle','Battle continues','Back to beasts','Battle navigation'],ja:['戦場に戻る','戦闘継続中','萌獣に戻る','戦闘ナビ'],ko:['전장으로 돌아가기','전투 진행 중','몬스터로 돌아가기','전투 탐색']};
const w=()=>words[lang]||words.en;
function syncData(refresh=false){
 try{data=C.loadPersisted(localStorage,lsKey);header();if(refresh&&opened&&opened!=='egg'&&!document.querySelector('dialog[open]')){const y=body.scrollTop;renderPanel();body.scrollTop=y}}catch{}
}
function makeNav(){
 if(nav)return;nav=source.cloneNode(true);nav.querySelector('[data-nav=explore]')?.remove();nav.id='battleNav';nav.className='liveBattleNav';nav.hidden=true;
 for(const b of nav.querySelectorAll('[data-nav]'))b.addEventListener('click',()=>b.dataset.nav==='roam'?resume():browse(b.dataset.nav));
 document.body.append(nav);
}
function syncNav(){
 makeNav();if(lastLang!==lang){lastLang=lang;nav.setAttribute('aria-label',w()[3]);for(const b of nav.querySelectorAll('[data-nav]')){const orig=source.querySelector('[data-nav="'+b.dataset.nav+'"]');b.querySelector('span').textContent=orig.querySelector('span').textContent;b.setAttribute('aria-label',b.dataset.nav==='roam'?w()[0]:orig.getAttribute('aria-label')||orig.textContent);b.title=b.getAttribute('aria-label')}}
 let snap=null;try{snap=frame?.contentWindow?.battleSnapshot?.()}catch{}
 phase=snap?.phase||'';
 const visible=!fullCity&&!!(browsing||waitingAuto||(frame&&phase&&phase!=='deploy'));
 nav.hidden=!visible;document.body.dataset.battleDock=visible?'true':'false';
 nav.querySelector('[data-nav=roam]').setAttribute('aria-pressed',String(!browsing));
 try{if(frame?.contentDocument?.body)frame.contentDocument.body.dataset.liveBattleDock=visible?'true':'false'}catch{}
 if(browsing){for(const d of document.querySelectorAll('dialog[open]')){if(d.querySelector(':scope > .battleDockDialogReturn'))continue;const b=document.createElement('button');b.type='button';b.className='battleDockDialogReturn';b.innerHTML='<img src="assets/nav/roam.webp" alt=""><span></span>';b.querySelector('span').textContent=w()[0];b.setAttribute('aria-label',w()[0]);b.onclick=resume;d.append(b)}}
}
function closeDialogs(){
 for(const d of document.querySelectorAll('dialog[open]')){try{d.close()}catch{}}
 for(const b of document.querySelectorAll('.battleDockDialogReturn'))b.remove();
}
function setBrowse(on){
 browsing=on;if(on){document.body.dataset.battleBrowse=fullCity?'city':'true';app.inert=false;app.style.visibility='';app.style.zIndex='10001'}
 else{delete document.body.dataset.battleBrowse;app.style.zIndex='';app.inert=!!frame;app.style.visibility=frame?'hidden':''}
 syncNav();window.dispatchEvent(new CustomEvent('battlecityvisibility',{detail:fullCity&&browsing}));
}
let cityReturnGuardUntil=0;
// The battle orb and profile orb occupy overlapping screen coordinates. A browser
// may deliver a delayed compatibility click after the iframe has yielded focus.
// Only block that trailing click: a new trusted pointerdown (or keyboard click)
// is an intentional new interaction and remains immediately usable.
function guardCityReturn(){cityReturnGuardUntil=performance.now()+800}
document.addEventListener('pointerdown',e=>{if(e.isTrusted)cityReturnGuardUntil=0},true);
document.addEventListener('click',e=>{
 if(performance.now()>=cityReturnGuardUntil||e.detail===0||!e.target.closest?.('#profileButton'))return;
 e.preventDefault();e.stopImmediatePropagation();
},true);
function leaveToCity(){
 guardCityReturn();window.Journey?.returnFromBattle();window.Journey?.close();
 try{history.replaceState(null,'',location.pathname+location.search)}catch{}
}
function openCity(){if(!frame&&!waitingAuto)return;guardCityReturn();if(inspect)closeInspect(false);closeDialogs();if(opened)close();syncData();fullCity=true;setBrowse(true);document.querySelector('#view')?.focus({preventScroll:true})}
function browse(key){
 if(!frame&&!waitingAuto)return;
 if(inspect)closeInspect(false);closeDialogs();syncData();
 fullCity=false;setBrowse(true);
 if(key==='codex')openBeastCollection(false);
 else if(key==='profile')openBeastCollection(true);
 else show(key);
 syncNav();
}
function resume(){
 closeInspect(false);closeDialogs();if(opened)close();syncData();fullCity=false;setBrowse(false);
 try{frame?.focus()}catch{}
}
function onFight(f){frame=f;waitingAuto=false;if(browsing)setBrowse(true);else setBrowse(false);syncNav()}
function onReturn(keep){
 frame=null;waitingAuto=!!keep;
 if(!keep){closeInspect(false);closeDialogs();if(browsing&&opened)close();fullCity=false;setBrowse(false)}
 else if(browsing)setBrowse(true);else setBrowse(false);
 syncNav();
}
function onAward(){syncData(false)}
function openInspect(url){
 if(!browsing||!frame&&!waitingAuto)return false;
 closeInspect(false);const old=document.querySelector(".ownedPetDetail[open] .petDetailCard");inspectPet=old?{id:Number(old.dataset.id),key:old.dataset.petKey}:null;closeDialogs();const wrap=document.createElement('section');wrap.id='battleInspectHost';
 const back=document.createElement('button');back.type='button';back.id='battleInspectBack';back.textContent='‹ '+w()[2];back.onclick=()=>closeInspect();
 const f=document.createElement('iframe');f.title=w()[2];f.src=url;f.addEventListener('load',()=>{
  try{const doc=f.contentDocument;doc.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(a&&new URL(a.href,location.href).pathname.endsWith('/index.html')){e.preventDefault();e.stopImmediatePropagation();closeInspect()}},true);
   doc.documentElement.style.overscrollBehavior='contain';
  }catch{}
 });
 wrap.append(back,f);document.body.append(wrap);inspect=wrap;return true
}
function closeInspect(restore=true){if(!inspect)return;inspect.remove();inspect=null;const pet=inspectPet;inspectPet=null;syncData(true);if(restore&&pet&&browsing)openOwnedPetDetail(pet.id,pet.key)}
window.addEventListener('storage',e=>{if((frame||waitingAuto)&&e.key===lsKey)syncData(false)});
new MutationObserver(()=>{if(browsing)syncNav()}).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['open']});
setInterval(()=>{if(frame||waitingAuto||nav&&!nav.hidden)syncNav()},150);
window.BattleNav={onFight,onReturn,onAward,cancelWaiting:()=>{if(waitingAuto&&!frame)onReturn(false)},openInspect,resume,browse,openCity,leaveToCity,guardCityReturn,isCityOpen:()=>fullCity&&browsing,hasBattle:()=>!!(frame||waitingAuto),isBrowsing:()=>browsing,getFrame:()=>frame};
})();

;

;/* city-station-art.js */
(function(){
'use strict';
const W=1402,H=1122,land=document.getElementById('land'),world=document.getElementById('world'),before=document.getElementById('cityAmbient');
if(!land||!world||!before)return;
const art=document.createElement('canvas');art.id='cityStationPatch';art.width=W;art.height=H;art.setAttribute('aria-hidden','true');world.insertBefore(art,before);
const patches=[
 {src:'assets/city-motion/exploration-station-patch.png?v=94-station',x:920,y:62,w:482,h:376,blur:2.4,outline:[[30,211],[32,184],[45,166],[52,126],[65,103],[81,77],[88,50],[120,41],[163,37],[194,31],[224,33],[244,28],[248,13],[277,9],[300,24],[319,43],[351,39],[392,40],[424,42],[457,45],[466,77],[459,105],[465,138],[482,158],[482,245],[473,272],[452,293],[417,307],[382,318],[310,324],[150,324],[91,315],[58,303],[43,286],[29,269]]},
 {src:'assets/city-motion/task-board-patch.png?v=94-station',x:780,y:182,w:134,h:166,blur:1.5,outline:[[20,56],[27,45],[46,38],[52,34],[71,35],[79,45],[94,52],[98,81],[97,98],[90,105],[73,111],[73,141],[51,143],[49,111],[24,108],[18,91],[18,65]]}
];
const load=p=>new Promise((resolve,reject)=>{const im=new Image();im.fetchPriority='low';im.onload=()=>resolve(im);im.onerror=reject;im.src=p.src});
const landReady=()=>land.complete&&land.naturalWidth===W?Promise.resolve():new Promise((ok,bad)=>{land.addEventListener('load',ok,{once:true});land.addEventListener('error',bad,{once:true})});
function masked(im,p){const c=document.createElement('canvas');c.width=p.w;c.height=p.h;const x=c.getContext('2d');x.drawImage(im,0,0,p.w,p.h);const m=document.createElement('canvas');m.width=p.w;m.height=p.h;const g=m.getContext('2d');g.filter='blur('+p.blur+'px)';g.fillStyle='#fff';g.beginPath();for(const [i,pt] of p.outline.entries())i?g.lineTo(...pt):g.moveTo(...pt);g.closePath();g.fill();x.globalCompositeOperation='destination-in';x.drawImage(m,0,0);return c}
const api={sample:null,ready:false,patches:patches.map(({x,y,w,h})=>({x,y,w,h}))};window.CityStationArt=api;
landReady().then(async()=>{await new Promise(ok=>setTimeout(ok,250));while(document.hidden||(document.body.dataset.journey==='open'&&!window.BattleNav?.isCityOpen?.()))await new Promise(ok=>setTimeout(ok,400));return Promise.all(patches.map(load))}).then(images=>{
 const ctx=art.getContext('2d');for(let i=0;i<patches.length;i++){const p=patches[i];ctx.drawImage(masked(images[i],p),p.x,p.y)}
 const sample=document.createElement('canvas');sample.width=W;sample.height=H;const sc=sample.getContext('2d');sc.drawImage(land,0,0);sc.drawImage(art,0,0);api.sample=sample;api.ready=true;world.dataset.stationArt='ready';
}).catch(()=>{world.dataset.stationArt='unavailable'});
})();

;

;/* city-fx.js */
/* Dynamic, local-space lighting and subtle hand-painted ambient animation.
   Drawn exclusively over the existing city artwork; no gameplay state changes. */
(function(){'use strict';
const canvas=document.getElementById('cityFx'),ambient=document.getElementById('cityAmbient'),lightCtx=canvas.getContext('2d'),ambientCtx=ambient.getContext('2d'),art=document.getElementById('land'),world=document.getElementById('world'),W=1402,H=1122;
if(!lightCtx||!ambientCtx)return;const cityArt=()=>window.CityStationArt?.sample||art;let g=ambientCtx;let smoothNight=world.classList.contains('night')?1:0,last=0,tick=0,start=performance.now(),nightStart=0,prevTarget=world.classList.contains('night')?1:0;const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const clamp=(a,x=0,y=1)=>Math.max(x,Math.min(y,a)),lerp=(a,b,p)=>a+(b-a)*p,pi=Math.PI;
function ell(x,y,rx,ry,color,angle=0){g.fillStyle=color;g.beginPath();g.ellipse(x,y,rx,ry,angle,0,2*pi);g.fill()}
function line(points,color,width=1){g.strokeStyle=color;g.lineWidth=width;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(...points[0]);for(let i=1;i<points.length;i++)g.lineTo(...points[i]);g.stroke()}
function poly(points){g.beginPath();g.moveTo(...points[0]);for(let i=1;i<points.length;i++)g.lineTo(...points[i]);g.closePath()}
function halo(x,y,r,alpha,tint='255,194,104'){if(alpha<=.001)return;const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba('+tint+','+alpha+')');gr.addColorStop(.32,'rgba('+tint+','+(alpha*.50)+')');gr.addColorStop(1,'rgba('+tint+',0)');ell(x,y,r,r,gr)}
// Explicit water-only masks, traced against the approved map. Never sweep through grass or characters.
const waters=[
 {p:[[929,47],[971,44],[969,95],[956,139],[930,145],[920,135],[927,108]],x:940,y:47,w:31,h:100,dx:0,dy:1},
 {p:[[453,217],[470,213],[484,253],[504,271],[521,312],[512,337],[479,335],[470,319],[464,279]],x:463,y:219,w:60,h:119,dx:.18,dy:1},
 {p:[[319,468],[359,463],[372,486],[365,514],[392,535],[403,550],[385,569],[353,567],[330,550],[309,530],[309,508]],x:315,y:470,w:86,h:100,dx:.22,dy:1},
 {p:[[369,555],[408,549],[432,562],[451,582],[454,610],[436,627],[397,616],[393,596],[375,584]],x:371,y:551,w:84,h:76,dx:.9,dy:.5},
 {p:[[726,797],[767,785],[807,797],[842,817],[848,841],[827,852],[795,842],[775,823],[741,818]],x:728,y:790,w:120,h:62,dx:.7,dy:1},
 {p:[[647,849],[692,845],[718,865],[744,885],[746,910],[776,930],[791,966],[816,988],[816,1011],[794,1020],[761,994],[750,957],[715,937],[691,917],[680,898],[644,887]],x:643,y:846,w:176,h:174,dx:.45,dy:1},
 {p:[[765,974],[805,990],[837,1001],[838,1027],[821,1040],[826,1073],[797,1121],[738,1121],[721,1098],[738,1071],[735,1040],[749,1014]],x:724,y:972,w:116,h:150,dx:.14,dy:1}
];

// V6: continuous directional flow using curve-following highlights, longer cascades,
// and repeated foam that travels down the original exposed water surfaces.
const cascades=[
 {poly:[[918,45],[984,42],[971,56],[965,81],[957,113],[945,132],[911,128],[912,90]],x:916,y:46,w:50,h:83,foam:[937,126,24]},
 {poly:[[453,216],[470,214],[480,223],[486,246],[478,252],[468,247],[466,233]],x:456,y:219,w:27,h:28,foam:[477,250,11]},
 {poly:[[452,260],[474,269],[499,278],[511,292],[518,331],[511,340],[480,337],[469,318],[469,285],[452,274]],x:460,y:269,w:55,h:70,foam:[502,332,21]},
 {poly:[[297,503],[314,498],[333,499],[357,502],[367,514],[374,533],[365,551],[319,552],[298,540]],x:300,y:502,w:68,h:47,foam:[337,545,26]}
];
const streams=[
 {poly:[[465,337],[511,334],[531,342],[521,355],[503,365],[473,363],[449,354]],pts:[[486,342],[499,349],[490,359],[472,360]]},
 {poly:[[400,418],[439,409],[445,423],[428,439],[407,449],[391,441]],pts:[[428,420],[415,430],[405,441]]},
 {poly:[[307,466],[351,463],[371,479],[362,495],[343,498],[316,490]],pts:[[333,470],[340,483],[333,493]]},
 {poly:[[291,548],[348,548],[380,558],[409,570],[437,589],[459,600],[487,621],[509,634],[495,648],[468,646],[446,635],[427,622],[400,616],[376,590],[349,581],[318,568]],pts:[[328,554],[369,569],[403,582],[435,602],[473,626],[496,641]]},
 {poly:[[751,797],[787,791],[831,804],[854,820],[841,835],[816,831],[793,819],[772,815]],pts:[[828,807],[803,813],[780,817]]},
 {poly:[[606,896],[642,880],[689,872],[727,881],[758,898],[767,916],[746,930],[730,946],[751,969],[759,994],[784,1016],[819,1036],[831,1058],[819,1078],[809,1103],[786,1122],[645,1122],[627,1109],[649,1090],[685,1068],[723,1047],[743,1028],[734,1009],[704,982],[679,967],[655,957],[661,935],[641,916]],pts:[[657,896],[692,906],[709,922],[690,943],[708,961],[741,986],[759,1017],[788,1039],[785,1056],[763,1085],[724,1100],[681,1117]]}
];
function atPath(pts,p){
 p=clamp(p);let a=[];let total=0;for(let i=1;i<pts.length;i++){let c=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);a.push(c);total+=c}
 let d=p*total;for(let i=0;i<a.length;i++){if(d<=a[i]||i===a.length-1){let u=clamp(d/a[i]);return {x:lerp(pts[i][0],pts[i+1][0],u),y:lerp(pts[i][1],pts[i+1][1],u),dx:(pts[i+1][0]-pts[i][0])/a[i],dy:(pts[i+1][1]-pts[i][1])/a[i],len:total}}d-=a[i]}return{x:pts[0][0],y:pts[0][1],dx:0,dy:1,len:total}
}

// V7: actual independent water surface layers. Painted texture tiles themselves move
// continuously through precise water masks; ripples and foam ride on top.
function createWaterTile(fall){
 const c=document.createElement('canvas');c.width=fall?80:128;c.height=fall?128:96;const x=c.getContext('2d'),w=c.width,h=c.height;
 x.fillStyle=fall?'#8bb7b6':'#6f9e9f';x.fillRect(0,0,w,h);
 // deterministic painterly bands, wrapped over the tile edges to hide the repeat.
 for(let i=0;i<42;i++){const sx=(i*37.19)%w,sy=(i*61.73)%h,aa=.14+(i%5)*.045;
  x.strokeStyle=(i%3===0?'rgba(52,108,114,':'rgba(217,237,220,')+aa+')';x.lineCap='round';x.lineWidth=fall?2.2+(i%5)*.75:2.1+(i%4)*.6;
  for(let dx of [-w,0,w])for(let dy of [-h,0,h]){x.beginPath();if(fall){x.moveTo(sx+dx,sy+dy);x.bezierCurveTo(sx+dx+2,sy+dy+12,sx+dx-3,sy+dy+24,sx+dx+1,sy+dy+41+i%3*9)}else{x.moveTo(sx+dx,sy+dy);x.bezierCurveTo(sx+dx+10,sy+dy-5,sx+dx+19,sy+dy+4,sx+dx+29+i%4*4,sy+dy-1)}x.stroke()}
 }
 return c
}
const fallTile=createWaterTile(true),streamTile=createWaterTile(false);
const waterLayer=document.createElement('canvas'),waterMask=document.createElement('canvas');waterLayer.width=waterMask.width=W;waterLayer.height=waterMask.height=H;
const waterCtx=waterLayer.getContext('2d'),maskCtx=waterMask.getContext('2d',{willReadFrequently:true});let maskReady=false;
function prepareWaterMask(){if(maskReady)return true;if(!art.complete||!art.naturalWidth||!waterCtx||!maskCtx)return false;
 // Color mask is derived at runtime from the approved background and intersected
 // with our map-space water polygons. Warm rocks and green foliage remain untouched.
 try{maskCtx.clearRect(0,0,W,H);maskCtx.drawImage(cityArt(),0,0,W,H);const img=maskCtx.getImageData(0,0,W,H),a=img.data;for(let i=0;i<a.length;i+=4){const r=a[i],gg=a[i+1],b=a[i+2];const blue=Math.min(gg-r,b-r);const mild=gg>=85&&b>=80&&gg<b+36;const alpha=mild?clamp((blue-4)/11):0;a[i]=255;a[i+1]=255;a[i+2]=255;a[i+3]=Math.round(alpha*255)}maskCtx.putImageData(img,0,0);maskReady=true;return true}catch(e){return false}}
function paintWater(t){if(!waterCtx)return;g=waterCtx;g.clearRect(0,0,W,H);flow(t,0);fish(t,0);lily(t,0);if(prepareWaterMask()){g.globalCompositeOperation='destination-in';g.drawImage(waterMask,0,0);g.globalCompositeOperation='source-over'}g=ambientCtx;g.drawImage(waterLayer,0,0)}

const fallPattern=waterCtx.createPattern(fallTile,'repeat'),streamPattern=waterCtx.createPattern(streamTile,'repeat');
function renderWaterTexture(mask,pattern,dx,dy,angle,opacity){if(!pattern)return;g.save();poly(mask);g.clip();g.globalAlpha=opacity;g.translate(dx,dy);g.rotate(angle);g.fillStyle=pattern;g.fillRect(-2300,-2300,5000,5000);g.restore()}
function flow(t,n){
 for(let k=0;k<cascades.length;k++){const f=cascades[k];
  renderWaterTexture(f.poly,fallPattern,Math.sin(t*.6+k)*2,(t*(79+k*5))%128,0,.88);
  g.save();poly(f.poly);g.clip();for(let i=0;i<20;i++){const a=(i*67%101)/101,speed=67+(i%5)*12,phase=((t*speed+i*19+k*13)%(f.h+46))-23,yy=f.y+phase,len=19+(i%5)*5,x=f.x+f.w*(.08+a*.85)+Math.sin(t*1.1+i)*1.3,fade=clamp((phase+17)/14)*clamp((f.h-phase)/13);const alpha=(.37+.30*a)*fade;
   const gr=g.createLinearGradient(x,yy,x+2,yy+len);gr.addColorStop(0,'rgba(234,251,240,0)');gr.addColorStop(.32,'rgba(233,252,236,'+alpha+')');gr.addColorStop(.78,'rgba(233,252,236,'+(alpha*.9)+')');gr.addColorStop(1,'rgba(230,250,238,0)');g.strokeStyle=gr;g.lineWidth=2.1+(i%3)*.8;g.beginPath();g.moveTo(x,yy);g.quadraticCurveTo(x+2,yy+len*.48,x+3,yy+len);g.stroke()
  }
  g.restore();const [fx,fy,fw]=f.foam;for(let j=0;j<10;j++){const p=((t*.92+j*.11+k*.28)%1),x=fx-fw*.65+((j*17)%9)/8*fw*1.3,y=fy+4*p;g.strokeStyle='rgba(241,249,230,'+(.78*(1-p))+')';g.lineWidth=2.2;g.beginPath();g.ellipse(x,y,2+p*8,1.4+p*3,0,pi*.1,pi*1.95);g.stroke();if(j%3===0)ell(x+2,y-3*p,1.8*(1-p)+.6,1.2,'rgba(237,249,230,'+(.50*(1-p))+')')}
 }
 for(let k=0;k<streams.length;k++){const f=streams[k],first=f.pts[0],last=f.pts[f.pts.length-1],ang=Math.atan2(last[1]-first[1],last[0]-first[0]),dx=Math.cos(ang),dy=Math.sin(ang);
  // moving turquoise material, not a stationary photo with only white lines
  renderWaterTexture(f.poly,streamPattern,dx*((t*28)%128),dy*((t*28)%128),ang,.68);
  const total=atPath(f.pts,0).len,count=Math.max(9,Math.round(total/11));g.save();poly(f.poly);g.clip();
  for(let i=0;i<count;i++){let speed=27+(i%3)*8,phase=(t*speed/total+i/count+k*.13)%1,q=atPath(f.pts,phase),r=atPath(f.pts,Math.min(1,phase+(13+i%4*5)/total));let side=((i*37)%13-6)*2.35,alpha=.46+.22*Math.sin(i*3.7+t*.6);let x=q.x-q.dy*side,y=q.y+q.dx*side;
   g.strokeStyle='rgba(221,245,225,'+alpha*Math.sin(pi*phase)+')';g.lineWidth=2+(i%3)*.55;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo((x+r.x-r.dy*side)/2+q.dy*3.5,(y+r.y+r.dx*side)/2-q.dx*3.5,r.x-r.dy*side,r.y+r.dx*side);g.stroke()
  }g.restore()
 }
}
// Lily pads now exist only as live sprites: they travel downstream along the masks,
// turn slowly, bob gently, and fade just at upstream/downstream boundaries.
let lilyDebug=[];
function drawLily(q,i,t,a){const rx=12+(i%3)*2.1,ry=6.0+(i%2)*1;g.save();g.globalAlpha=a;g.translate(q.x,q.y+.9*Math.sin(t*2+i));g.rotate(Math.sin(t*.65+i)*.28+Math.atan2(q.dy,q.dx)*.12);ell(0,2,rx+2,ry+1,'rgba(44,77,58,.33)');g.beginPath();g.ellipse(0,0,rx,ry,0,.27,2*pi-.27);g.lineTo(0,0);g.closePath();
 const grad=g.createLinearGradient(-rx,-ry,rx,ry);grad.addColorStop(0,'#d0d899');grad.addColorStop(.45,'#abb76c');grad.addColorStop(1,'#98a85b');g.fillStyle=grad;g.strokeStyle='#68784b';g.lineWidth=1.5;g.fill();g.stroke();line([[-rx+3,0],[0,0],[-2,-ry+1]],'rgba(98,119,64,.65)',1);g.restore()}
function lily(t,n){lilyDebug=[];for(const [id,count] of [[3,4],[5,7]]){const f=streams[id],len=atPath(f.pts,0).len;g.save();poly(f.poly);g.clip();for(let i=0;i<count;i++){let p=(t*(7+i%3*1.4)/len+(i+.25)/count)%1;let q=atPath(f.pts,p),side=Math.sin(t*.36+i*2.3)*4+(i%2?4:-4);q.x-=q.dy*side;q.y+=q.dx*side;const a=clamp(p/.065)*clamp((1-p)/.065);drawLily(q,i,t,a);if(i===0)lilyDebug.push(q.x.toFixed(1)+','+q.y.toFixed(1))}g.restore()}}
let fishDebug=0;
function cuteFish(x,y,angle,tail,variant,alpha){const colors=['#e8b28d','#b9c6a1','#ceb0c3'];g.save();g.globalAlpha=alpha;g.translate(x,y);g.rotate(angle);g.lineWidth=1.35;g.strokeStyle='#657f79';
 // Subtle small shadow in the moving stream; tail is independently swimming.
 ell(0,2,15,7,'rgba(28,86,95,.35)');g.fillStyle=colors[variant%3];g.beginPath();g.moveTo(-9,-1);g.quadraticCurveTo(-19,-8+tail,-21,-5+tail);g.lineTo(-18,6+tail);g.quadraticCurveTo(-13,5,-9,1);g.closePath();g.fill();g.stroke();
 ell(1,0,11.7,7.2,colors[variant%3]);g.beginPath();g.ellipse(1,0,11.7,7.2,0,0,2*pi);g.stroke();ell(3,3,7.6,3.8,'#e8d7b8');ell(5,-2,3.3,1.65,'#f5edda',-.13);ell(6,-2.4,1,1,'#65524b');ell(9,1.8,2.4,1.1,'#dca18e');line([[11,0],[12.1,.5]],'#756050',.8);
 g.strokeStyle='rgba(227,249,237,.66)';g.lineWidth=1;g.beginPath();g.ellipse(-12,0,11,2.2,0,pi*.50,pi*1.48);g.stroke();g.restore()}
function fish(t,n){fishDebug=0;for(const [id,shift] of [[3,1.3],[5,3.7]]){const f=streams[id],len=atPath(f.pts,0).len,cycle=(t+shift)%16;for(let j=0;j<2;j++){const clock=cycle-j*1.45;if(clock<0||clock>8.4)continue;const p=clamp(clock/8.4),q=atPath(f.pts,p),side=Math.sin(t*1.3+j*2)*3;const alpha=.89*clamp(p/.10)*clamp((1-p)/.10);if(alpha<=0)continue;g.save();poly(f.poly);g.clip();cuteFish(q.x-q.dy*side,q.y+q.dx*side,Math.atan2(q.dy,q.dx),Math.sin(t*11+j)*3,j+id,alpha);g.restore();fishDebug++}}}
/* Paint subtly displaced original roof-leaf and lantern fragments over their
   attached base. Use exact artwork texture so shape and palette stay consistent. */
const roofLeaves=[
 {x:156,y:433,p:[[67,416],[94,394],[126,390],[153,399],[169,412],[160,431],[128,437],[100,437],[79,431]],amp:.030},
 {x:191,y:667,p:[[122,653],[143,630],[174,629],[190,643],[194,658],[177,674],[147,674],[128,670]],amp:.048},
 {x:221,y:668,p:[[224,650],[250,621],[278,616],[280,638],[262,658],[235,672],[222,671]],amp:.046},
 {x:554,y:951,p:[[525,929],[547,920],[565,923],[580,938],[567,950],[545,950],[531,947]],amp:.043},
 {x:1059,y:584,p:[[1016,548],[1046,542],[1071,546],[1084,560],[1078,581],[1052,586],[1025,577]],amp:.033},
 {x:646,y:392,p:[[613,367],[638,353],[666,358],[676,374],[661,389],[632,394]],amp:.034}
];
const lanterns=[
 {x:593,y:186,p:[[581,190],[603,191],[611,207],[608,222],[600,231],[587,228],[580,216]],amp:.11},
 {x:803,y:179,p:[[791,181],[810,184],[818,196],[816,210],[807,220],[793,218],[789,203]],amp:.095},
 {x:1025,y:247,p:[[1016,249],[1035,249],[1040,260],[1038,277],[1027,285],[1015,277],[1010,264]],amp:.084},
 {x:1302,y:250,p:[[1292,252],[1313,250],[1319,262],[1317,282],[1304,290],[1291,280],[1285,265]],amp:.1},
 {x:837,y:427,p:[[824,431],[845,432],[851,449],[850,468],[836,473],[824,466],[821,448]],amp:.09},
 {x:413,y:814,p:[[400,818],[425,819],[431,833],[431,851],[419,869],[403,868],[395,853],[396,833]],amp:.09}
];
function patch(obj,t,i,n){if(!art.complete||!art.naturalWidth)return;g.save();const a=Math.sin(t*1.2+i*.85)*obj.amp;g.translate(obj.x,obj.y);g.rotate(a);g.translate(-obj.x,-obj.y);poly(obj.p);g.clip();g.drawImage(cityArt(),0,0,W,H);g.restore()}

// Edge-pinned horizontal texture deformation: full original patches are redrawn
// every frame, rather than overlaying a rotating duplicate on static artwork.
// Only the two exposed sprout leaves at the apex bend in the breeze.
 // The leaf-roof shingles, stem base, walls and eaves remain pixel-stationary.
const eggSprout={x:117,y:615,w:157,h:63,amp:5.4,kind:'roof'};
const eggLantern={x:385,y:779,w:66,h:112,amp:13,kind:'lantern'};
function shapeWind(o,t,p){const wave=Math.sin(t*1.7+(o.kind==='roof'?0:.7))*.78+Math.sin(t*.71+.4)*.22;const envelope=Math.sin(pi*p)*(o.kind==='roof'?1-.48*p:Math.min(1,p*2.2));return wave*o.amp*envelope}
function warpRect(o,t){if(!art.complete||!art.naturalWidth)return;const cut=o.w*.52,step=4;for(let i=0;i<o.h;i+=step){const h=Math.min(step,o.h-i),p=(i+h/2)/o.h,d=shapeWind(o,t,p),left=cut+d;g.drawImage(cityArt(),o.x,o.y+i,cut,h,o.x,o.y+i,left,h);g.drawImage(cityArt(),o.x+cut,o.y+i,o.w-cut,h,o.x+left,o.y+i,o.w-left,h)}}
function sway(t,n){lanterns.forEach((l,i)=>{if(i!==5)patch(l,t,i+4,n)});/* L69 independent animated sprout */warpRect(eggLantern,t)}
// Additional individual leaves blowing across the walkways, not constant confetti.
function breezy(t,n){for(let i=0;i<5;i++){const q=((t*.068+i*.217)%1);if(q<.15||q>.78)continue;const x=(225+i*242+q*175)%W,y=174+i*145+Math.sin(q*5+i)*18+q*52;g.save();g.translate(x,y);g.rotate(q*3+Math.sin(t+i)*.4);g.globalAlpha=.8*Math.sin((q-.15)/.63*pi);g.beginPath();g.moveTo(-4,0);g.bezierCurveTo(-2,-5,5,-5,9,0);g.bezierCurveTo(5,3,1,4,-4,0);g.fillStyle=n>.4?'#9baa75':'#b6bc6d';g.fill();g.strokeStyle='#7e8353';g.lineWidth=.6;g.stroke();g.restore()}}
const lights=[[131,479,15,26,45],[167,484,15,23,38],[640,425,18,24,43],[885,472,21,22,50],[914,473,15,21,40],[907,581,13,21,38],[1080,617,13,22,42],[1005,290,13,17,39],[1341,290,13,17,39],[1096,869,12,13,34],[319,834,14,20,43],[116,846,18,21,40],[582,1000,18,24,40]];
function glowWindows(t,n){if(n<.01)return;for(let i=0;i<lights.length;i++){const [x,y,rx,ry,r]=lights[i],f=.93+.07*Math.sin(t*.9+i*1.11);halo(x,y,r,n*.22*f);if(art.complete&&art.naturalWidth){g.save();g.beginPath();g.ellipse(x,y,rx,ry,0,0,2*pi);g.clip();g.globalAlpha=n*.62*f;g.drawImage(cityArt(),0,0,W,H);g.restore()}halo(x,y,Math.max(rx,ry)*1.05,n*.12*f)}}


// Night light is attached to the actual crystal facets of the starstone shop, not the counter.
const crystalFacets=[
 {p:[[1030,883],[1042,873],[1055,884],[1055,904],[1044,914],[1031,903]],x:1043,y:893,c:'255,151,190',r:32},
 {p:[[1016,891],[1028,896],[1034,908],[1029,915],[1016,911],[1012,901]],x:1024,y:904,c:'255,160,195',r:21},
 {p:[[1056,898],[1067,889],[1074,897],[1066,910],[1057,916],[1049,912]],x:1062,y:905,c:'255,173,203',r:22},
 {p:[[1033,908],[1040,901],[1048,905],[1053,914],[1044,919],[1033,916]],x:1043,y:912,c:'255,191,211',r:16},
 {p:[[1148,849],[1171,832],[1189,851],[1182,877],[1168,891],[1150,879]],x:1168,y:861,c:'255,148,179',r:45},
 {p:[[1127,857],[1142,862],[1154,879],[1150,892],[1138,895],[1123,876],[1116,866]],x:1137,y:875,c:'255,148,180',r:29},
 {p:[[1192,868],[1207,871],[1208,882],[1194,894],[1178,897],[1172,887]],x:1194,y:883,c:'255,207,163',r:30},
 {p:[[1152,889],[1163,885],[1174,891],[1171,898],[1153,900],[1147,895]],x:1160,y:893,c:'255,224,165',r:20},
 {p:[[1288,859],[1300,847],[1313,857],[1314,874],[1302,894],[1293,884],[1287,869]],x:1300,y:870,c:'255,206,103',r:42},
 {p:[[1276,862],[1287,869],[1296,888],[1290,896],[1277,889],[1273,878]],x:1284,y:880,c:'255,210,122',r:27},
 {p:[[1321,860],[1328,868],[1325,882],[1315,895],[1308,894],[1311,877]],x:1320,y:880,c:'255,215,122',r:27},
 {p:[[1290,892],[1296,881],[1304,881],[1312,892],[1307,899],[1294,899]],x:1301,y:891,c:'255,223,143',r:22}
];
function glowCrystals(t,n){
 if(n<.015)return;
 for(let i=0;i<crystalFacets.length;i++){const c=crystalFacets[i],f=.91+.09*Math.sin(t*.78+i*.41);
  halo(c.x,c.y,c.r,n*.24*f,c.c);
  g.save();poly(c.p);g.clip();
  if(art.complete&&art.naturalWidth){g.globalAlpha=n*.88*f;g.drawImage(cityArt(),0,0,W,H);g.globalAlpha=1}
  const gr=g.createRadialGradient(c.x,c.y,0,c.x,c.y,c.r*.76);gr.addColorStop(0,'rgba('+c.c+','+(n*.28*f)+')');gr.addColorStop(1,'rgba('+c.c+',0)');g.fillStyle=gr;g.fillRect(c.x-c.r,c.y-c.r,c.r*2,c.r*2);g.restore();
 }
 canvas.dataset.crystalLights=String(crystalFacets.length);
}
// All ten visible hanging fixtures; the light source is the lantern body, not its hanger.
const lanternBodies=[
 {x:596,y:213,rx:15,ry:16,r:43,move:0},{x:803,y:205,rx:14,ry:15,r:42,move:1},
 {x:1024,y:269,rx:15,ry:17,r:45,move:2},{x:1302,y:272,rx:15,ry:17,r:45,move:3},{x:1176,y:237,rx:10,ry:11,r:32},
 {x:829,y:452,rx:14,ry:17,r:43,move:4},{x:413,y:836,rx:19,ry:20,r:53,egg:true},
 {x:458,y:477,rx:12,ry:14,r:35},{x:581,y:478,rx:8,ry:12,r:29},
 {x:839,y:583,rx:14,ry:11,r:36},{x:969,y:583,rx:14,ry:11,r:36}
];
function glowAllLanterns(t,n){
 if(n<.015)return;
 for(let i=0;i<lanternBodies.length;i++){const l=lanternBodies[i],f=.91+.09*Math.sin(t*1.05+i*.63);let dx=0,dy=0;
  if(l.egg)dx=shapeWind(eggLantern,t,.51);
  else if(Number.isInteger(l.move)){const a=lanterns[l.move],rot=Math.sin(t*1.2+l.move*.85)*a.amp,vx=l.x-a.x,vy=l.y-a.y;dx=vx*Math.cos(rot)-vy*Math.sin(rot)-vx;dy=vx*Math.sin(rot)+vy*Math.cos(rot)-vy}
  const x=l.x+dx,y=l.y+dy;
  halo(x,y,l.r,n*.40*f,'255,169,77');halo(x,y+8,l.r*.82,n*.15*f,'255,195,102');
  g.save();g.beginPath();g.ellipse(x,y,l.rx,l.ry,0,0,2*pi);g.clip();
  if(art.complete&&art.naturalWidth){g.globalAlpha=n*.93*f;g.drawImage(cityArt(),dx,dy,W,H);g.globalAlpha=1}
  const gr=g.createRadialGradient(x,y,0,x,y,Math.max(l.rx,l.ry));gr.addColorStop(0,'rgba(255,225,149,'+(n*.47*f)+')');gr.addColorStop(.65,'rgba(255,181,94,'+(n*.22*f)+')');gr.addColorStop(1,'rgba(255,152,66,0)');g.fillStyle=gr;g.fillRect(x-l.rx,y-l.ry,2*l.rx,2*l.ry);g.restore()
 }
 canvas.dataset.lanternLights=String(lanternBodies.length);
}

// Original "sproutwing" birds: round five-tribe-style face, little leaf crest,
// tiny feet, flapping short wings; settled birds fold their wings on the roof.
function bird(x,y,flip,phase,scale=1,perched=false,color=0){
 const coats=['#eadab0','#d6dca6','#e7b8ab','#b9cbd1'],wingColors=['#d9b879','#9fb078','#d2968c','#9badbd'];
 g.save();g.translate(x,y);g.scale(flip*scale,scale);g.rotate(perched?0:.09*Math.sin(phase*.5));const flap=perched?0:Math.sin(phase)*12,outline='#7b684d';g.lineWidth=1.7;g.strokeStyle=outline;
 // two feather tips at tail
 g.fillStyle=wingColors[color%4];g.beginPath();g.moveTo(-13,-3);g.quadraticCurveTo(-25,-10,-26,-4);g.quadraticCurveTo(-27,1,-15,5);g.quadraticCurveTo(-24,8,-20,12);g.quadraticCurveTo(-12,11,-8,5);g.closePath();g.fill();g.stroke();
 if(!perched){g.fillStyle=wingColors[color%4];g.beginPath();g.moveTo(-3,-4);g.bezierCurveTo(-22,-12-flap,-25,-24-flap,-14,-23-flap);g.quadraticCurveTo(0,-19-flap,6,-7);g.closePath();g.fill();g.stroke();}
 ell(0,0,17.6,14,coats[color%4],-.06);g.strokeStyle=outline;g.beginPath();g.ellipse(0,0,17.6,14,-.06,0,2*pi);g.stroke();
 ell(5,6,10.4,6.2,'#f5e7c3');g.fillStyle=wingColors[color%4];g.beginPath();g.moveTo(-6,3);g.quadraticCurveTo(-20,-1+(perched?4:flap),-21,10+(perched?0:flap));g.quadraticCurveTo(-12,20+(perched?0:flap),-2,7);g.closePath();g.fill();g.stroke();
 // sideways silly oval eyes, matching the original creature sheets
 ell(2,-5,5.1,2.6,'#fff5dd',.20);ell(10,-4,4.7,2.4,'#fff5dd',-.19);ell(3.8,-6.2,1.45,1.35,'#644732');ell(11.6,-5.2,1.35,1.25,'#644732');
 ell(11,1.7,4,1.8,'#dca58e');g.fillStyle='#d09a62';g.strokeStyle='#795c46';poly([[16,-1],[22,2],[16,4]]);g.fill();g.stroke();
 // leafy crest, as if the birds evolved alongside the forest folk
 g.fillStyle='#a6b36c';g.strokeStyle='#7c8955';g.beginPath();g.moveTo(-2,-13);g.quadraticCurveTo(-13,-26,-18,-20);g.quadraticCurveTo(-17,-11,-2,-13);g.fill();g.stroke();g.beginPath();g.moveTo(-1,-13);g.quadraticCurveTo(6,-26,12,-21);g.quadraticCurveTo(13,-13,-1,-13);g.fill();g.stroke();
 if(perched){line([[-4,13],[-5,16],[-10,16]],outline,1.3);line([[6,12],[7,15],[12,15]],outline,1.3)}
 g.restore()
}
const roofRoutes=[
 [[112,392],[197,610],[512,368]],   // west roofs and egg-house
 [[512,368],[641,351],[886,369]],   // center market and pavilion
 [[886,369],[1122,94],[1217,639]]  // east library and starstone shop
];
let drawnBirds=0;
function birds(t,n){drawnBirds=0;if(n>.58)return;
 for(let group=0;group<roofRoutes.length;group++){const route=roofRoutes[group];for(let j=0;j<3;j++){
   const period=15.1+j*1.7,local=t+group*3.6+j*2.5,clock=local%period,leg=Math.floor(local/period)%route.length,from=route[leg],to=route[(leg+1)%route.length];
   const offsetX=(j-1)*17,offsetY=j%2*7;let p=0,x,y,perched,dir=to[0]>=from[0]?1:-1;
   const rest=2.4+j*1.0,fly=7.1+j*.65;if(clock<rest){x=from[0]+offsetX;y=from[1]+offsetY-11+Math.sin(t*2.1+j)*.7;perched=true}
   else if(clock<rest+fly){p=(clock-rest)/fly;const eased=p*p*(3-2*p);x=lerp(from[0],to[0],eased)+offsetX*Math.cos(p*pi*.4);y=lerp(from[1],to[1],eased)-Math.sin(p*pi)*80+Math.sin(t*2+j)*7+offsetY-11;perched=false}
   else{x=to[0]+offsetX;y=to[1]+offsetY-11;perched=true}
   bird(x,y,dir,t*7+j,.64+(.07*j),perched,(group+j)%4);drawnBirds++;
 }}
 const cycle=t%28;if(cycle>=1&&cycle<12){const p=(cycle-1)/11,forward=Math.floor(t/28)%2===0;
  for(let j=0;j<4;j++){const x=(forward?lerp(-100,W+130,p):lerp(W+100,-130,p))+(forward?-1:1)*(j*42),y=90+Math.sin(p*pi*2)*24+((j%2)*16)+(j*.8)+Math.sin(t*2+j)*6;bird(x,y,forward?1:-1,t*7.6+j*.6,.52, false,j);drawnBirds++}
 }
}
const fireflies=Array.from({length:51},(_,i)=>({x:75+(i*167+40)%1260,y:120+(i*149)%900,p:i*2.39996,a:12+i%6*4,b:9+i%5*3}));
function flies(t,n){if(n<.03)return;for(const f of fireflies){const x=f.x+Math.sin(t*.42+f.p)*f.a+Math.cos(t*.19+f.p)*10,y=f.y+Math.sin(t*.38+f.p*1.15)*f.b,phase=.5+.5*Math.sin(t*1.3+f.p);const a=n*(.26+phase*.62);halo(x,y,10.5,a*.40,'231,249,151');ell(x,y,1.7+.55*phase,1.7+.55*phase,'rgba(250,255,191,'+a+')')}}
const palettes=[['255,220,135','255,173,115','255,250,211'],['250,161,188','224,170,249','255,226,244'],['189,232,200','164,218,240','255,235,156']];
function fireworks(t,n){if(n<.07)return;const period=16;const group=Math.floor(t/period),clock=t%period;const centers=[[340,64],[704,66],[1065,52],[915,92]];
 for(let i=0;i<3;i++){const f=clock-(.25+i*.63);if(f<0||f>4.3)continue;const [x,y]=centers[(group+i)%centers.length],pal=palettes[(group+i)%3];
  if(f<.65){const p=f/.65,yy=y+83*(1-p);line([[x,yy+14],[x,yy]],'rgba('+pal[0]+','+(n*.55)+')',1.5);ell(x,yy,2,2,'rgba('+pal[2]+','+n+')');continue}
  const age=f-.65,p=clamp(age/3.1),r=16+(i%2?80:68)*(1-Math.exp(-age*2.5)),fade=n*Math.pow(1-p,1.14);if(fade<.015)continue;
  for(let j=0;j<27;j++){const a=j*pi*2/27+i*.25+group*.18,variation=.77+(j*31%11)*.043,rr=r*variation;const xx=x+Math.cos(a)*rr,yy=y+Math.sin(a)*rr*.82+17*p*p,tail=8+12*p;
   const tx=xx-Math.cos(a)*tail,ty=yy-Math.sin(a)*tail*.82;line([[tx,ty],[xx,yy]],'rgba('+pal[j%pal.length]+','+(fade*.92)+')',1.5+(j%3)*.5);ell(xx,yy,1.7,1.7,'rgba('+pal[2]+','+fade+')');if(j%4===0)halo(xx,yy,5,fade*.22,pal[j%pal.length]);
  }
  if(age<.24)halo(x,y,20,(.24-age)*1.1*n,pal[0]);
 }
}
const cityApp=document.getElementById('app'),cityView=document.getElementById('view');let sceneRAF=0,releaseTimer=0,sceneReleased=false;
const sceneVisible=()=>!document.hidden&&cityApp?.style.visibility!=='hidden'&&!cityView?.hidden&&(window.BattleNav?.isCityOpen()||(!window.Journey?.isFighting()&&document.body.dataset.journey!=='open'));
function resumeSurfaces(){if(!sceneReleased)return;for(const c of [canvas,ambient,waterLayer]){c.width=W;c.height=H}sceneReleased=false;last=0;}
function releaseSurfaces(){releaseTimer=0;if(sceneVisible()||sceneReleased)return;for(const c of [canvas,ambient,waterLayer]){c.width=1;c.height=1}sceneReleased=true;canvas.dataset.suspended='true';}
function syncScene(){if(!sceneVisible()){if(sceneRAF)cancelAnimationFrame(sceneRAF);sceneRAF=0;if(!releaseTimer&&!sceneReleased)releaseTimer=setTimeout(releaseSurfaces,450);return}if(releaseTimer)clearTimeout(releaseTimer);releaseTimer=0;resumeSurfaces();canvas.dataset.suspended='false';if(!sceneRAF)sceneRAF=requestAnimationFrame(frame);}
function frame(now){sceneRAF=0;if(!sceneVisible()){syncScene();return}sceneRAF=requestAnimationFrame(frame);if(now-last<(reduce.matches?66:33))return;const dt=last?Math.min((now-last)/1000,.12):.04;last=now;const target=world.classList.contains('night')?1:0;if(target&&!prevTarget)nightStart=(now-start)/1000;prevTarget=target;smoothNight=reduce.matches?target:lerp(smoothNight,target,1-Math.exp(-dt*5));let t=Math.max(0,(now-start)/1000);
 g=ambientCtx;g.clearRect(0,0,W,H);paintWater(t);sway(t,0);breezy(t,0);birds(t,smoothNight);g=lightCtx;g.clearRect(0,0,W,H);glowWindows(t,smoothNight);glowCrystals(t,smoothNight);glowAllLanterns(t,smoothNight);if(smoothNight<.015){canvas.dataset.crystalLights="0";canvas.dataset.lanternLights="0";}flies(t,smoothNight);fireworks(Math.max(0,t-nightStart),smoothNight);if(++tick%12===0){canvas.dataset.frame=String(tick);ambient.dataset.waterPhase=(t%10).toFixed(2);ambient.dataset.eggLeafOffset=shapeWind(eggSprout,t,.35).toFixed(2);ambient.dataset.eggLanternOffset=shapeWind(eggLantern,t,.68).toFixed(2);canvas.dataset.fireflyCount=smoothNight>.5?String(fireflies.length):"0";ambient.dataset.birdCount=String(drawnBirds);ambient.dataset.lilyPosition=lilyDebug.join(";");ambient.dataset.fishCount=String(fishDebug);ambient.dataset.waterOffset=(t*79%128).toFixed(1);ambient.dataset.waterMaskReady=String(maskReady);}
}
const sceneObs=new MutationObserver(syncScene);sceneObs.observe(document.body,{attributes:true,attributeFilter:['data-journey','data-battle-browse']});if(cityApp)sceneObs.observe(cityApp,{attributes:true,attributeFilter:['style','inert']});if(cityView)sceneObs.observe(cityView,{attributes:true,attributeFilter:['hidden']});document.addEventListener('visibilitychange',syncScene);window.addEventListener('battlecityvisibility',syncScene);window.addEventListener('pagehide',()=>{if(sceneRAF)cancelAnimationFrame(sceneRAF);sceneRAF=0});window.addEventListener('pageshow',syncScene);syncScene();
})();

;

;/* city-music.js */
(function(){'use strict';
const a=document.getElementById('cityMusic'),b=document.getElementById('musicToggle'),lang=document.getElementById('lang');if(!a||!b)return;
const tracks={forest:document.getElementById('challengeMusic'),water:document.getElementById('challengeMusicWater')};
const battleElement=region=>tracks[region]||null,allTracks=[a,...Object.values(tracks)].filter(Boolean);
const mobileEntry=/iPhone|iPad|iPod|Android|MicroMessenger/i.test(navigator.userAgent||"");let entryActivated=!mobileEntry||!!navigator.userActivation?.hasBeenActive;
let inBattle=false,battleRegion=null,journeyRegion=null,activeTrack=a,resetPending=null,enabled=true;
try{enabled=localStorage.getItem('city-music-enabled')!=='0'}catch(e){}
const labels={en:['Music on','Music off'],zh:['音乐开启','音乐关闭'],ja:['音楽オン','音楽オフ'],ko:['음악 켜기','음악 끄기']};
// One selected HTMLAudioElement owns the music in every scene. Each chapter map
// and its battle deliberately share the same element and playhead.
// The live-battle dock can display the real city or a separate browsing
// screen while the fight remains alive underneath. Music follows the visible
// scene rather than the mere existence of that hidden battle.
const separatePanels=new Set(['egg','shop','codex','profile','counter','bag']);
const separateDialogs='dialog[open]#spiritShopDialog,dialog[open]#equipmentShopDialog,dialog[open]#partyDialog,dialog[open]#teamSettingsDialog,dialog[open].ownedPetDetail,dialog[open].specialSpeciesPreview,#battleInspectHost';
function cityCovered(){const drawer=document.getElementById('drawer');return !!(drawer&&!drawer.hidden&&separatePanels.has(drawer.dataset.panel))||!!document.querySelector(separateDialogs)}
function wantedTrack(){const browse=document.body.dataset.battleBrowse;
 if(browse==='city')return cityCovered()?null:a;if(browse==='true')return null;
 if(inBattle)return battleElement(battleRegion);
 if(journeyRegion)return battleElement(journeyRegion);
 return cityCovered()?null:a;
}
function paint(){const t=labels[lang.value]||labels.en;b.textContent='♪';b.setAttribute('aria-pressed',String(enabled));b.setAttribute('aria-label',t[enabled?0:1]);b.title=t[enabled?0:1];
 document.body.dataset.music=enabled?(activeTrack?(activeTrack.paused?'waiting':'playing'):'scene-silent'):'muted';document.body.dataset.musicRegion=activeTrack===a?'city':activeTrack===tracks.water?'water':activeTrack===tracks.forest?'forest':'';
 document.body.dataset.challengeMusic=inBattle?(activeTrack===battleElement(battleRegion)&&activeTrack?(activeTrack.paused?'paused':'playing'):'paused'):'paused';document.body.dataset.challengeMusicRegion=inBattle?battleRegion||'':''}
function route(){
 const next=wantedTrack();activeTrack=next;
 // Never pause/seek the unchanged chapter element when map ⇄ challenge.
 for(const track of allTracks)if(track!==next){track.pause();track.preload='none'}
 if(next&&next===resetPending){try{next.currentTime=0}catch{}resetPending=null}
 if(!next||!enabled||document.hidden){next?.pause();paint();return}
 if(!entryActivated&&!navigator.userActivation?.hasBeenActive){next.preload='none';paint();return}
 if(!next.paused){paint();return}
 next.preload='metadata';const promise=next.play();if(promise?.then)promise.then(paint).catch(paint);else paint()
}
a.loop=true;a.volume=1;a.muted=false;if(!enabled){a.autoplay=false;a.pause()}
for(const track of Object.values(tracks))if(track){track.volume=.84;track.loop=true;track.preload='none'}
for(const track of allTracks){track.addEventListener('playing',()=>{if(track!==activeTrack||!enabled||document.hidden)track.pause();paint()});track.addEventListener('pause',paint)}
function unlock(e){if(e.isTrusted!==false)entryActivated=true;if(e.target?.closest?.('#musicToggle'))return;if(enabled&&activeTrack?.paused)route()}
document.addEventListener('pointerdown',unlock,{capture:true,passive:true});document.addEventListener('touchend',unlock,{capture:true,passive:true});document.addEventListener('keydown',unlock,{capture:true});
b.addEventListener('click',()=>{entryActivated=true;enabled=!enabled;try{localStorage.setItem('city-music-enabled',enabled?'1':'0')}catch(e){}route()});
window.GameMusic={battleElement,enterJourney(region){const next=battleElement(region)?region:null;if(journeyRegion===next)return;if(!inBattle||battleRegion!==next)resetPending=battleElement(next);journeyRegion=next;route()},leaveJourney(){if(journeyRegion===null)return;journeyRegion=null;if(!inBattle)resetPending=null;route()},enterBattle(region){const next=battleElement(region)?region:null;if(journeyRegion!==next)resetPending=battleElement(next);inBattle=true;battleRegion=next;route()},retryBattle(region){if(!inBattle||(region!==undefined&&region!==battleRegion))return;route()},leaveBattle(){window.Wind47SFX?.stop();const prior=battleElement(battleRegion);if(prior)prior.volume=.84;inBattle=false;battleRegion=null;route()}};
window.addEventListener('storage',e=>{if(e.key==='city-music-enabled'){enabled=e.newValue!=='0';route()}});
lang.addEventListener('change',paint);document.addEventListener('visibilitychange',route);
window.addEventListener('battlecityvisibility',route);
window.addEventListener('pagehide',()=>allTracks.forEach(t=>t.pause()));window.addEventListener('pageshow',route);
// Full-screen rooms/collections and independent shops/details have no city
// BGM. Small city rank/task overlays keep the underlying city ambience.
new MutationObserver(records=>{if(!records.some(m=>m.type==='attributes'?(m.target===document.body||m.target.id==='drawer'||m.target.tagName==='DIALOG'):(m.target===document.body||m.target.id==='app')&&[...m.addedNodes,...m.removedNodes].some(n=>n.nodeType===1&&(n.id==='battleInspectHost'||n.tagName==='DIALOG'))))return;if(wantedTrack()!==activeTrack)route()}).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['data-battle-browse','hidden','data-panel','open']});
route();
})();

;

;/* city-motion.js */

(function(g){'use strict';
// The approved 240-frame WebP already repeats its full eight-second orbit endlessly.
// Keep it mounted while the daytime city is visible; do not replace the source on each loop.
const FLIGHT_MS=8000, DAY_INTERVAL=FLIGHT_MS;
function createDragonClock(start=0){let mode='day-rest',next=start,end=0;
 return {tick(now,night,active=true){
  if(night){mode='night-sleep';end=0;next=now;return mode}
  if(!active){mode='day-rest';end=0;next=now;return mode}
  if(mode!=='flight'){mode='flight';end=now+FLIGHT_MS}
  else if(now>=end){end+=FLIGHT_MS*(Math.floor((now-end)/FLIGHT_MS)+1)}
  next=end;
  return mode},snapshot(){return {mode,next,end,interval:DAY_INTERVAL,flightMs:FLIGHT_MS,continuousDay:true}}}
}
if(typeof module!=='undefined'&&module.exports){module.exports={createDragonClock,DAY_INTERVAL,FLIGHT_MS};return}
const world=document.getElementById('world'),view=document.getElementById('view');if(!world||!view)return;
const W=1402,H=1122,asset='assets/city-motion/',reduce=matchMedia('(prefers-reduced-motion: reduce)');
const layer=document.createElement('div');layer.id='cityMotionLayer';layer.setAttribute('aria-hidden','true');world.insertBefore(layer,document.getElementById('nightShade'));
function rect(el,r){el.style.left=(r[0]/W*100)+'%';el.style.top=(r[1]/H*100)+'%';el.style.width=(r[2]/W*100)+'%';el.style.height=(r[3]/H*100)+'%'}
function sprite(id,r,src){const im=document.createElement('img');im.id=id;im.className='city-motion-sprite';im.alt='';im.draggable=false;im.decoding='async';rect(im,r);if(src)im.dataset.deferredSrc=asset+src+'?v=69';layer.append(im);return im}
const fox=sprite('spiritFox',[468.933,486.313,136.298,109.746],'fox-4direction-run-jump-rest.webp');
const maple=sprite('spiritMaple',[386,441.336,90.865,120.901],'pink-maple-falling-leaves.webp');
const leaf=sprite('eggRoofSprout',[104,583,211,114],'roof-leaf-wind.webp');
let baseReady=false,overlayIndex=0,overlayTimer=0;const overlaySprites=[leaf,fox,maple];
function queueOverlay(){if(overlayTimer||overlayIndex>=overlaySprites.length||!baseReady||!sceneActive())return;overlayTimer=setTimeout(()=>{overlayTimer=0;if(!sceneActive())return;while(overlayIndex<overlaySprites.length){const im=overlaySprites[overlayIndex++];if(im===maple&&world.classList.contains('night'))continue;if(!im.getAttribute('src'))im.src=im.dataset.deferredSrc;break}if(overlayIndex<overlaySprites.length)queueOverlay()},180)}
const land=document.getElementById('land');function baseLoaded(){if(baseReady)return;baseReady=true;sync();queueOverlay()}
let active=false,motionRAF=0;const nativeRemember=new Set(),cityApp=document.getElementById('app');
const sceneActive=()=>!document.hidden&&cityApp?.style.visibility!=='hidden'&&!view.hidden&&(g.BattleNav?.isCityOpen()||!g.Journey?.isFighting()&&document.body.dataset.journey!=='open');
function suspendSprites(){if(overlayTimer)clearTimeout(overlayTimer);overlayTimer=0;for(const im of overlaySprites)if(im.getAttribute('src')){nativeRemember.add(im);im.removeAttribute('src')}}
function restoreSprites(night){for(const im of nativeRemember){if(im===maple&&night)continue;if(!im.getAttribute('src'))im.src=im.dataset.deferredSrc}if(night&&maple.getAttribute('src')){nativeRemember.add(maple);maple.removeAttribute('src')}}

function sync(){const now=performance.now(),night=world.classList.contains('night'),was=active;active=baseReady&&sceneActive();layer.style.visibility=active?'visible':'hidden';maple.hidden=night;
 if(!active){if(was)suspendSprites();if(motionRAF)cancelAnimationFrame(motionRAF);motionRAF=0;if(fall.width!==1){fall.width=1;fall.height=1;flakes=[];last=0}return}
 if(fall.width!==701){fall.width=701;fall.height=561;last=0;nextSpawn=now+1200}
 restoreSprites(night);if(!night&&overlayIndex===overlaySprites.length&&!maple.getAttribute('src'))maple.src=maple.dataset.deferredSrc;queueOverlay();
 if(!motionRAF&&!reduce.matches)motionRAF=requestAnimationFrame(frame);
}
// Scene events are installed after the maple canvas and scheduler are initialized.
// Separate lightweight canvas: occasional pink maple leaves travel downwind from trees around city.
const fall=document.createElement('canvas');fall.id='cityMapleAmbient';fall.width=701;fall.height=561;layer.append(fall);const c=fall.getContext('2d');
const points=[[122,45],[363,67],[1245,48],[45,369],[44,566],[339,689],[1360,380],[1310,600],[1330,942],[70,1050],[770,864],[960,643]];
let flakes=[],last=0,nextSpawn=performance.now()+1200;
function mapleShape(ctx,size,col){ctx.beginPath();ctx.moveTo(0,size*.92);ctx.lineTo(-size*.13,size*.28);ctx.lineTo(-size*.57,size*.47);ctx.lineTo(-size*.48,size*.03);ctx.lineTo(-size*.94,-size*.21);ctx.lineTo(-size*.35,-size*.27);ctx.lineTo(-size*.52,-size*.78);ctx.lineTo(-size*.14,-size*.53);ctx.lineTo(0,-size);ctx.lineTo(size*.21,-size*.48);ctx.lineTo(size*.62,-size*.77);ctx.lineTo(size*.47,-size*.12);ctx.lineTo(size*.95,-size*.12);ctx.lineTo(size*.48,size*.2);ctx.lineTo(size*.63,size*.47);ctx.lineTo(size*.11,size*.3);ctx.closePath();ctx.fillStyle=col;ctx.fill();ctx.strokeStyle='#af7764';ctx.lineWidth=.6;ctx.stroke();ctx.beginPath();ctx.moveTo(0,size*.75);ctx.lineTo(0,-size*.66);ctx.stroke()}
function frame(now){motionRAF=0;if(!c||!active||!sceneActive()||reduce.matches)return;motionRAF=requestAnimationFrame(frame);if(world.classList.contains("night")){if(flakes.length){flakes=[];c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,fall.width,fall.height)}nextSpawn=now+1500;last=now;return}if(now-last<32)return;const dt=last?Math.min(.12,(now-last)/1000):.033;last=now;if(now>nextSpawn&&flakes.length<7){const o=Math.random()<.28?[40+Math.random()*(W-80),18+Math.random()*H*.25]:points[Math.floor(Math.random()*points.length)];flakes.push({x:o[0]+(Math.random()-.5)*45,y:o[1]+8,a:0,life:4.1+Math.random()*2.7,size:4.8+Math.random()*2.2,phase:Math.random()*6.28,dx:11+Math.random()*11});nextSpawn=now+1800+Math.random()*2200}
 c.setTransform(.5,0,0,.5,0,0);c.clearRect(0,0,W,H);flakes=flakes.filter(v=>(v.a+=dt)<v.life);for(const v of flakes){v.x+=(v.dx+Math.sin(v.a*2+v.phase)*10)*dt;v.y+=(13+v.a*3+Math.sin(v.a*2.7)*5)*dt;c.save();c.translate(v.x,v.y);c.rotate(.7*v.a+Math.sin(v.a*2+v.phase)*.6);c.scale(.35+.65*Math.abs(Math.sin(v.a*1.8+v.phase)),1);c.globalAlpha=Math.min(1,v.a/.3,(v.life-v.a)/.7)*.85;mapleShape(c,v.size,'#e8a095');c.restore()}}
const cityMotionObserver=new MutationObserver(sync);cityMotionObserver.observe(world,{attributes:true,attributeFilter:['class']});cityMotionObserver.observe(document.body,{attributes:true,attributeFilter:['data-journey','data-battle-browse']});if(cityApp)cityMotionObserver.observe(cityApp,{attributes:true,attributeFilter:['style','inert']});cityMotionObserver.observe(view,{attributes:true,attributeFilter:['hidden']});document.addEventListener('visibilitychange',sync);g.addEventListener('battlecityvisibility',sync);g.addEventListener('pagehide',()=>{if(motionRAF)cancelAnimationFrame(motionRAF);motionRAF=0;});g.addEventListener('pageshow',sync);reduce.addEventListener?.('change',sync);if(land?.complete&&land.naturalWidth)baseLoaded();else{land?.addEventListener('load',baseLoaded,{once:true});land?.addEventListener('error',baseLoaded,{once:true})}sync();
// Retired collectible pavilion: no storefront or previews unless explicitly re-enabled.
if(g.CityState?.FEATURES?.guardians===true){
const shop=document.createElement('button');shop.type='button';shop.id='spiritShopHotspot';shop.className='spirit-shop-hotspot';rect(shop,[428,368,183,195]);shop.setAttribute('aria-label','守护灵阁');world.append(shop);
const lang=()=>document.querySelector('#lang')?.value||localStorage.getItem('city-lang')||'zh';
const words={
 zh:{title:'守护灵阁',notice:'圣族店员照看着这些小灵兽。守护灵为独立收藏，不参与战斗（测试金币价）。',close:'返回主城',back:'返回列表',owned:'已拥有',coins:'金币',buy:'领养',preview:'演示动作',idle:'待机动作',drag:'左右拖动或方向键查看四视图',poor:'金币不足',done:'守护灵已收入背包',types:{forest:'森林系',water:'水泽系',fire:'火岩系',sky:'天空系',fantasy:'奇幻系'},view:{front:'正面',back:'背面',left:'左侧',right:'右侧'}},
 en:{title:'Guardian Spirit Pavilion',notice:'The sacred shopkeeper cares for these collectible companions. They do not enter battles. Trial coin prices.',close:'Back to city',back:'Back to list',owned:'Owned',coins:'Gold',buy:'Adopt',preview:'Show motion',idle:'Idle motion',drag:'Drag horizontally or use arrow keys to rotate',poor:'Not enough gold',done:'Guardian added to backpack',types:{forest:'Forest',water:'Water',fire:'Fire & Rock',sky:'Sky',fantasy:'Fantasy'},view:{front:'Front',back:'Back',left:'Left',right:'Right'}},
 ja:{title:'守護霊の館',notice:'聖族の店員が小さな守護霊を世話しています。戦闘には参加しない収集用です。テスト価格。',close:'街へ戻る',back:'一覧へ',owned:'所有済み',coins:'ゴールド',buy:'迎える',preview:'動作を見る',idle:'待機動作',drag:'左右ドラッグまたは矢印キーで回転',poor:'ゴールド不足',done:'守護霊をバッグに追加しました',types:{forest:'森林',water:'水辺',fire:'火岩',sky:'天空',fantasy:'幻想'},view:{front:'正面',back:'背面',left:'左',right:'右'}},
 ko:{title:'수호령 상점',notice:'성족 점원이 작은 수호령을 돌봅니다. 전투에 참가하지 않는 수집용 동료입니다. 시험 가격.',close:'마을로 돌아가기',back:'목록으로',owned:'보유 중',coins:'골드',buy:'입양',preview:'동작 보기',idle:'대기 동작',drag:'좌우 드래그 또는 방향키로 회전',poor:'골드 부족',done:'수호령을 가방에 넣었습니다',types:{forest:'숲',water:'물',fire:'불바위',sky:'하늘',fantasy:'환상'},view:{front:'정면',back:'후면',left:'왼쪽',right:'오른쪽'}}
};
const gw=()=>words[lang()]||words.zh,sd=()=>typeof data!=='undefined'?data:null,guardianGame=()=>g.CityState;
const dlg=document.createElement('dialog');dlg.id='spiritShopDialog';dlg.setAttribute('aria-labelledby','spiritShopTitle');
dlg.innerHTML='<header class="guardian-head"><img alt=""><div><h2 id="spiritShopTitle"></h2><p id="spiritShopText"></p></div><button type="button" id="guardianCloseX" aria-label="Close">×</button></header><div id="guardianWallet"></div><div id="guardianGrid"></div><section id="guardianDetail" hidden><button type="button" id="guardianBack"></button><div id="guardianArt" tabindex="0" role="group"><img id="guardianArtImage" alt="" draggable="false"></div><h3 id="guardianName"></h3><div id="guardianTribe"></div><div id="guardianActions"><button id="guardianAnimate" type="button"></button><b id="guardianOwned"></b><button id="guardianBuy" type="button"></button></div></section><div id="guardianMessage" role="status"></div><button id="spiritShopClose" type="button"></button>';
document.body.append(dlg);
const sq=id=>document.getElementById(id),st=(id,value)=>{sq(id).textContent=value},angles=['front','right','back','left'];
let guardianSelected=null,guardianAngle='front',guardianMotion=false,guardianBag=false,guardianDrag=null;
const guardianArt=(id,file)=>'assets/guardians/'+id+'/'+file+'?v=74-guardians-compressed116';
function guardianWallet(){const s=sd();if(s)st('guardianWallet','✦ '+s.coins+' '+gw().coins)}
function guardianGrid(){
 const game=guardianGame(),s=sd(),w=gw();if(!game?.GUARDIANS||!s)return;
 guardianSelected=null;sq('guardianDetail').hidden=true;sq('guardianGrid').hidden=false;sq('guardianArtImage').removeAttribute('src');
 sq('guardianGrid').replaceChildren(...game.GUARDIANS.map(def=>{
  const b=document.createElement('button');b.type='button';b.className='guardian-tile';b.dataset.guardian=def.id;b.dataset.tribe=def.tribe;
  const im=document.createElement('img');im.src=guardianArt(def.id,'source.png');im.alt='';im.draggable=false;im.loading='lazy';
  const name=document.createElement('strong');name.textContent=game.guardianName(def.id,lang());
  const typ=document.createElement('small');typ.textContent=w.types[def.tribe];
  const price=document.createElement('b');price.textContent=game.guardianCount(s,def.id)>0?'✓ '+w.owned:'✦ '+def.price;
  b.append(im,name,typ,price);b.onclick=()=>guardianDetail(def.id);return b;
 }));
 guardianWallet();
}
function guardianDetail(id){
 const game=guardianGame(),def=game.guardianById(id);if(!def)return;
 guardianSelected=id;guardianAngle='front';guardianMotion=false;window.NewNotices?.read('item','spirits:'+id);
 sq('guardianGrid').hidden=true;sq('guardianDetail').hidden=false;sq('guardianBack').hidden=guardianBag;
 st('guardianBack','‹ '+gw().back);st('guardianMessage','');
 for(const angle of angles){const pre=new Image();pre.src=guardianArt(id,angle+'.png')}
 renderGuardianDetail();
}
function renderGuardianDetail(){
 const game=guardianGame(),s=sd(),def=game.guardianById(guardianSelected),w=gw();if(!def||!s)return;
 const panel=sq('guardianArt'),im=sq('guardianArtImage'),side=guardianAngle==='left'||guardianAngle==='right';
 panel.dataset.view=guardianAngle;panel.dataset.motion=guardianMotion?'active':'idle';panel.dataset.tribe=def.tribe;
 panel.setAttribute('aria-label',w.drag+' · '+w.view[guardianAngle]);
 // Only a selected side loads its animated asset. Cards remain static and front/back use actual four-view PNG.
 const url=guardianArt(def.id,side?(guardianMotion?def.action:'idle')+'-'+guardianAngle+'.webp':guardianAngle+'.png');
 im.onerror=()=>{const fallback=guardianArt(def.id,guardianAngle+'.png');if(im.src!==new URL(fallback,location.href).href)im.src=fallback};
 if(im.src!==new URL(url,location.href).href)im.src=url;
 im.alt=game.guardianName(def.id,lang());st('guardianName',im.alt);st('guardianTribe',w.types[def.tribe]);
 st('guardianAnimate',guardianMotion?w.idle:w.preview);st('guardianOwned',game.guardianCount(s,def.id)>0?'✓ '+w.owned:'');
 const buy=sq('guardianBuy');buy.hidden=guardianBag;buy.disabled=game.guardianCount(s,def.id)>0||s.coins<def.price;buy.textContent=game.guardianCount(s,def.id)>0?w.owned:w.buy+' ✦ '+def.price;
 guardianWallet();
}
function openShop(id=null){
 const game=guardianGame(),s=sd(),w=gw();if(!game?.GUARDIANS||!s)return;
 guardianBag=typeof id==='string';st('spiritShopTitle',w.title);st('spiritShopText',guardianBag?'':w.notice);{const b=sq('spiritShopClose'),label=guardianBag?w.back:w.close;b.classList.toggle('cityReturnOrbButton',!guardianBag);if(guardianBag)b.textContent=label;else b.innerHTML='<img class="cityReturnOrbGlyph" src="assets/battle-hud/city-orb-3d.webp?v=92-3d-city-orb" alt="" draggable="false">';b.title=label;b.setAttribute('aria-label',label)};
 sq('guardianCloseX').setAttribute('aria-label',w.close);st('guardianMessage','');
 if(guardianBag)guardianDetail(id);else guardianGrid();if(!dlg.open)dlg.showModal();
}
sq('guardianBack').onclick=()=>{st('guardianMessage','');guardianGrid()};
sq('guardianAnimate').onclick=()=>{guardianMotion=!guardianMotion;if(!['left','right'].includes(guardianAngle))guardianAngle='right';renderGuardianDetail()};
sq('guardianBuy').onclick=()=>{
 if(guardianBag||!guardianSelected)return;
 const game=guardianGame(),s=sd(),w=gw();if(!game.buyGuardian(s,guardianSelected)){st('guardianMessage',w.poor);renderGuardianDetail();return}
 if(typeof save==='function')save();if(typeof header==='function')header();st('guardianMessage',w.done);renderGuardianDetail();
};
function guardianRotate(step){
 if(!guardianSelected)return;guardianAngle=angles[(angles.indexOf(guardianAngle)+step+4)%4];renderGuardianDetail();
}
const guardianPanel=sq('guardianArt');
guardianPanel.onpointerdown=e=>{if(!e.isPrimary||e.button!==0)return;guardianDrag={id:e.pointerId,last:e.clientX,total:0};guardianPanel.classList.add('is-dragging');try{guardianPanel.setPointerCapture(e.pointerId)}catch{}};
guardianPanel.onpointermove=e=>{if(guardianDrag?.id!==e.pointerId)return;guardianDrag.total+=e.clientX-guardianDrag.last;guardianDrag.last=e.clientX;while(Math.abs(guardianDrag.total)>=47){const step=guardianDrag.total>0?1:-1;guardianDrag.total-=step*47;guardianRotate(step)}};
for(const type of ['pointerup','pointercancel','lostpointercapture'])guardianPanel.addEventListener(type,e=>{if(guardianDrag?.id===e.pointerId){guardianDrag=null;guardianPanel.classList.remove('is-dragging')}});
guardianPanel.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();e.stopPropagation();guardianRotate(e.key==='ArrowRight'?1:-1)}};
guardianPanel.ondragstart=e=>e.preventDefault();
sq('guardianCloseX').onclick=sq('spiritShopClose').onclick=()=>dlg.close();
dlg.addEventListener('close',()=>{sq('guardianArtImage').removeAttribute('src');guardianSelected=null;guardianDrag=null;guardianPanel.classList.remove('is-dragging')});
window.addEventListener('keydown',e=>{if(dlg.open&&e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();dlg.close()}},true);
g.GuardianShop={openStore:()=>openShop(),openInventoryDetail:id=>{if(guardianGame()?.guardianCount(sd(),id)>0)openShop(id)}};
let drag=null,moved=false;shop.addEventListener('pointerdown',e=>{moved=false;if(e.pointerType==='mouse'){drag={x:e.clientX,start:view.scrollLeft,id:e.pointerId};shop.setPointerCapture(e.pointerId)}});
shop.addEventListener('pointermove',e=>{if(drag?.id===e.pointerId&&Math.abs(e.clientX-drag.x)>5){moved=true;view.scrollLeft=drag.start-(e.clientX-drag.x)}});
shop.addEventListener('pointerup',()=>drag=null);shop.addEventListener('pointercancel',()=>{moved=true;drag=null});shop.addEventListener('click',e=>{if(!moved)openShop();moved=false});
document.getElementById('lang')?.addEventListener('change',()=>shop.setAttribute('aria-label',gw().title));
}else g.GuardianShop=Object.freeze({openStore:()=>false,openInventoryDetail:()=>false});
const glow=document.createElement('div');glow.id='spiritNightGlow';rect(glow,[440,445,169,117]);world.append(glow);
g.CitySceneMotion={snapshot:()=>({mode:'retired'})};
})(typeof window==='undefined'?globalThis:window);



/* Equipment stall: map-specific clerk uses the approved Fire & Rock #90 illustration. */
(function(){
'use strict';const world=document.getElementById('world'),view=document.getElementById('view'),layer=document.getElementById('cityMotionLayer');if(!world||!view||!layer)return;

const weaponShopWords={
 zh:{title:'装备店',bag:'武器背包',clerk:'熔甲兽 · 火岩系店员',all:'所有种族',owned:'已拥有',shopOnly:'普通·精英·传说武器',price:'试用价格',coin:'星叶',bagCount:'件武器',unique:'种',exclusive:'专属',itemCount:'拥有',browse:'查看',back:'返回列表',close:'返回主城',buy:'购买',bought:'已购买，放入背包',poor:'星叶不足',limit:'背包数量已达上限',empty:'暂未获得符合条件的武器。',inventoryEmpty:'背包中暂无武器。可在装备店购买，或通过挂机探索获得。',tribes:['森林族','水泽族','火岩族','天空族','奇幻族'],roles:['盾牌','近战武器','法杖','弓箭'],views:['正面','背面','左侧','右侧'],grades:['普通','精英','传说'],orig:'原图',notice:'武器仅限所属种族使用 · 战斗装备效果后续开放',inventoryNotice:'只展示已获得武器；目前可查看，装备与战斗加成后续开放。'},
 en:{title:'Equipment Shop',bag:'Weapon Bag',clerk:'Lava Armor · Fire & Rock shopkeeper',all:'All tribes',owned:'Owned',shopOnly:'Common · Elite · Legendary weapons',price:'Trial price',coin:'Leaves',bagCount:'weapons',unique:'types',exclusive:' exclusive',itemCount:'Owned',browse:'View',back:'Back to list',close:'Back to city',buy:'Buy',bought:'Purchased and placed in your bag',poor:'Not enough Leaves',limit:'Inventory limit reached',empty:'No obtained weapons match this filter.',inventoryEmpty:'Your bag is empty. Buy weapons at the equipment shop or find them during idle exploration.',tribes:['Forest','Water','Fire & Rock','Sky','Fantasy'],roles:['Shield','Melee','Staff','Bow'],views:['Front','Back','Left','Right'],grades:['Common','Elite','Legendary'],orig:'Original',notice:'Each weapon is exclusive to its tribe · Battle effects open later',inventoryNotice:'Only acquired weapons are shown. Equip and battle effects open later.'},
 ja:{title:'装備店',bag:'武器バッグ',clerk:'溶甲獣 · 火岩族の店員',all:'全種族',owned:'所持',shopOnly:'普通・精鋭・伝説武器',price:'試用価格',coin:'星葉',bagCount:'個',unique:'種類',exclusive:'専用',itemCount:'所持',browse:'見る',back:'一覧へ',close:'街へ戻る',buy:'購入',bought:'購入してバッグに収納しました',poor:'星葉不足',limit:'バッグの上限に達しました',empty:'条件に合う武器はありません。',inventoryEmpty:'バッグは空です。装備店で購入するか、放置探索で入手できます。',tribes:['森族','水族','火岩族','空族','幻族'],roles:['盾','近接武器','杖','弓'],views:['正面','背面','左側','右側'],grades:['普通','精鋭','伝説'],orig:'原画',notice:'武器は各種族専用 · 装備効果は今後解放',inventoryNotice:'入手済みの武器のみ表示。装備と戦闘効果は今後解放します。'},
 ko:{title:'장비 상점',bag:'무기 가방',clerk:'용암갑옷수 · 불꽃 바위 종족 점원',all:'전체 종족',owned:'보유',shopOnly:'일반·정예·전설 무기',price:'체험 가격',coin:'별잎',bagCount:'개 무기',unique:'종류',exclusive:' 전용',itemCount:'보유',browse:'보기',back:'목록',close:'마을로 돌아가기',buy:'구매',bought:'구매하여 가방에 넣었습니다',poor:'별잎 부족',limit:'가방 수량 한도',empty:'조건에 맞는 무기가 없습니다.',inventoryEmpty:'가방이 비었습니다. 장비 상점에서 구입하거나 자동 탐험에서 획득하세요.',tribes:['숲 종족','물 종족','불과 돌 종족','하늘 종족','환상 종족'],roles:['방패','근접 무기','지팡이','활'],views:['정면','후면','왼쪽','오른쪽'],grades:['일반','정예','전설'],orig:'원본',notice:'무기는 각 종족 전용 · 전투 효과 추후 개방',inventoryNotice:'획득한 무기만 표시합니다. 장착과 전투 효과는 추후 개방합니다.'}
};
const game=window.CityState;
const language=()=>document.getElementById('lang')?.value||localStorage.getItem('city-lang')||'zh',words=()=>weaponShopWords[language()]||weaponShopWords.zh;

const bagWords={
 zh:{title:'我的背包',notice:'已获得的物品与货币都存放在这里。孵化中的萌蛋单独计数。',coins:'金币（星叶）',points:'兑换积分',special:'特殊积分',categories:['武器','宝石','萌蛋','守护灵','强化材料','任务道具'],empty:'此分类暂无已获得物品。',coming:'相关获取与使用功能后续开放。',available:'背包中',incubating:'孵化中',ready:'孵化完成',incubation:'孵化状态 · 不计入背包数量',unit:'件',min:'分钟',none:'暂无孵化中的萌蛋'},
 en:{title:'My Backpack',notice:'Your acquired items and currencies are stored here. Incubating eggs are counted separately.',coins:'Gold (Leaves)',points:'Exchange points',special:'Special points',categories:['Weapons','Gems','Eggs','Guardian spirits','Upgrade materials','Quest items'],empty:'No acquired items in this category yet.',coming:'Acquisition and use open later.',available:'In bag',incubating:'Incubating',ready:'Ready to hatch',incubation:'Incubation · Not counted in bag',unit:'items',min:'min',none:'No eggs incubating'},
 ja:{title:'マイバッグ',notice:'入手したアイテムと通貨です。孵化中の卵は別に表示します。',coins:'ゴールド（星葉）',points:'交換点',special:'特別点',categories:['武器','宝石','卵','守護霊','強化素材','任務アイテム'],empty:'この種類の入手済みアイテムはありません。',coming:'入手・使用は今後解放します。',available:'所持',incubating:'孵化中',ready:'孵化準備完了',incubation:'孵化ステータス · 所持数に含みません',unit:'個',min:'分',none:'孵化中の卵はありません'},
 ko:{title:'내 가방',notice:'획득한 아이템과 화폐입니다. 부화 중인 알은 별도로 계산합니다.',coins:'골드（별잎）',points:'교환 점수',special:'특별 점수',categories:['무기','보석','알','수호령','강화 재료','임무 아이템'],empty:'이 분류에 획득한 아이템이 없습니다.',coming:'획득 및 사용 기능은 추후 개방됩니다.',available:'보유',incubating:'부화 중',ready:'부화 준비 완료',incubation:'부화 상태 · 가방 수량 제외',unit:'개',min:'분',none:'부화 중인 알 없음'}
};
const COLLECTIBLE_FLAGS=window.CityState?.FEATURES||{},weaponsActive=COLLECTIBLE_FLAGS.weapons===true,guardiansActive=COLLECTIBLE_FLAGS.guardians===true,sacredActive=COLLECTIBLE_FLAGS.sacred===true;
const ALL_BAG_CATEGORIES=['weapons','gems','eggs','spirits','materials','quests'];
const BAG_CATEGORIES=ALL_BAG_CATEGORIES.filter(key=>key!=='weapons'||weaponsActive).filter(key=>key!=='spirits'||guardiansActive);
const bagDefault=weaponsActive?'weapons':'gems';
const BW=()=>bagWords[language()]||bagWords.zh;
const bagIcons={weapons:'⚔',gems:'◆',eggs:'●',spirits:'✦',materials:'▤',quests:'▧'};
const bagGemColors={ruby:'#c86648',jade:'#789b5d',pearl:'#8dbfc9',amber:'#cb9a42',amethyst:'#9679ac'};
const eggKeys=['normal','rare','legendary'];

function position(el,x,y,w,h){el.style.left=x/1402*100+'%';el.style.top=y/1122*100+'%';el.style.width=w/1402*100+'%';el.style.height=h/1122*100+'%'}
const clerk=document.createElement('div');clerk.id='equipmentClerk';clerk.setAttribute('aria-hidden','true');position(clerk,877,560,59,48);const portrait=document.createElement('img');portrait.src=(/iPhone|iPad|iPod|Android|MicroMessenger/i.test(navigator.userAgent||'')||innerWidth<700)?'assets/mobile-bootstrap/portraits/90.webp?v=118-bootstrap-v1':'assets/portraits/90.png?v=69';portrait.alt='';portrait.draggable=false;clerk.append(portrait);layer.append(clerk);
const shop=document.createElement('button');shop.type='button';shop.id='equipmentShopHotspot';shop.setAttribute('aria-label',words().title);position(shop,826,495,174,181);if(weaponsActive)world.append(shop);
const dlg=document.createElement('dialog');dlg.id='equipmentShopDialog';dlg.className='city-shop-dialog weapon-shop';dlg.dataset.retiredCollectibles=String(!weaponsActive&&!guardiansActive);dlg.setAttribute('aria-labelledby','weaponShopTitle');
dlg.innerHTML='<header class="weapon-head"><img class="weapon-shop-clerk" src="assets/portraits/90.png?v=69" alt=""><div class="weapon-heading"><h2 id="weaponShopTitle"></h2><p id="weaponClerk"></p></div><button class="weapon-x" id="weaponShopX" type="button" aria-label="Close">×</button></header><div class="weapon-statbar"><strong id="weaponBalance"></strong><span id="weaponInventoryCount"></span></div><div id="bagWallet" hidden><div class="bag-wallet-cell gold"><span id="bagCoinsLabel"></span><b id="bagCoins"></b></div><div class="bag-wallet-cell point"><span id="bagPointsLabel"></span><b id="bagPoints"></b></div><div class="bag-wallet-cell special"><span id="bagSpecialLabel"></span><b id="bagSpecial"></b></div></div><div id="bagCategoryBar" role="group" hidden></div><p class="weapon-notice" id="weaponNotice"></p><div id="weaponListMode"><div class="weapon-filter" role="group" id="weaponTribeFilter"></div><div class="weapon-filter" role="group" id="weaponGradeFilter"></div><div class="weapon-list-label"><strong id="weaponListLabel"></strong><button id="weaponOwnedFilter" type="button" aria-pressed="false"></button></div><div id="weaponGrid"></div><p id="weaponEmpty" hidden></p></div><section id="weaponDetail" hidden><button type="button" id="weaponDetailBack"></button><div class="weapon-detail-art" tabindex="0" role="group"><img id="weaponDetailImage" alt="" draggable="false"></div><h3 id="weaponDetailTitle"></h3><p id="weaponDetailMeta"></p><div class="weapon-purchase"><span id="weaponDetailOwned"></span><button type="button" id="weaponBuy"></button></div></section><section id="bagOtherMode" hidden><h3 id="bagOtherLabel"></h3><div id="bagItems"></div><p id="bagOtherEmpty" hidden></p><section id="bagIncubation" hidden><h3 id="bagIncubationTitle"></h3><div id="bagIncubatingList"></div><p id="bagIncubationEmpty" hidden></p></section></section><div id="weaponShopMessage" role="status" aria-live="polite"></div><button type="button" id="weaponShopClose"></button>';
document.body.append(dlg);
const q=id=>document.getElementById(id),roles=game?.WEAPON_ROLES||['shield','melee','staff','bow'],grades=game?.WEAPON_GRADES||['common','elite','legendary'],tribes=game?.WEAPON_TRIBES||['forest','water','fire','sky','fantasy'];
const views=['front','back','left','right'];
const safeState=()=>typeof data!=='undefined'?data:null;
const inventoryTotal=s=>game.WEAPONS.reduce((n,w)=>n+game.weaponCount(s,w.id),0);
const inventoryTypes=s=>game.WEAPONS.filter(w=>game.weaponCount(s,w.id)>0).length;
const art=(w,angle='source')=>'assets/weapons/'+w.grade+'/'+angle+'/'+w.tribe+'-'+w.role+'.png?v='+(w.grade==='common'?'71':'77-'+w.grade);
const text=(id,value)=>{q(id).textContent=value};
const sign='✿ ';
let bagMode=false,ownedFilter=false,filter='all',gradeFilter='all',selected=null,currentView='front',signature='';

let bagCategory=bagDefault;
function inventorySignature(s){return JSON.stringify(bagMode?[s.weaponInventory,s.gems,s.eggs,s.sacredEggs,s.incubation,s.spiritInventory,s.materialInventory,s.questInventory]:s.weaponInventory||{})}
function bagWallet(){
 if(!bagMode)return;
 const s=safeState(),w=BW();if(!s)return;
 text('bagCoinsLabel',w.coins);text('bagPointsLabel',w.points);text('bagSpecialLabel',w.special);
 text('bagCoins',s.coins);text('bagPoints',s.exchangePoints);text('bagSpecial',s.specialPoints);
}
function renderBagTabs(){
 if(!bagMode)return;
 const s=safeState(),w=BW(),counts={...game.bagSummary(s).counts};if(!sacredActive)counts.eggs=eggKeys.reduce((n,k)=>n+(s.eggs?.[k]||0),0);
 q('bagCategoryBar').replaceChildren(...BAG_CATEGORIES.map((key,i)=>{
  const b=document.createElement('button');b.type='button';b.dataset.bagCategory=key;b.setAttribute('aria-pressed',String(bagCategory===key));
  const icon=document.createElement('span');icon.className='bag-tab-icon';icon.setAttribute('aria-hidden','true');icon.textContent=bagIcons[key];
  const label=document.createElement('span');label.textContent=w.categories[ALL_BAG_CATEGORIES.indexOf(key)];
  const n=document.createElement('small');n.textContent=counts[key]||0;
  b.append(icon,label,n);b.onclick=()=>{bagCategory=key;filter='all';gradeFilter='all';selected=null;status('');resetList();};return b;
 }));
}
function eggName(k){if(k==='sacred')return ({zh:'圣蛋',en:'Sacred Egg',ja:'聖なる卵',ko:'성스러운 알'})[language()]||'Sacred Egg';return (typeof eggWords!=='undefined'?eggWords[language()]?.[k]:null)||({normal:'Common egg',rare:'Elite egg',legendary:'Legendary egg'})[k]}
function renderBagCard(id,name,count,kind,extra=''){
 if((kind==='spirits'&&!guardiansActive)||(kind==='weapons'&&!weaponsActive))return null;const knownSpirit=guardiansActive&&kind==='spirits'&&game.guardianById?.(id);const tile=document.createElement(knownSpirit?'button':'div');tile.className='bag-item';tile.dataset.bagItem=id;if(kind!=='incubation'){tile.dataset.noticeItem=kind+':'+id;if(!knownSpirit){tile.tabIndex=0;tile.setAttribute('role','button')}}if(knownSpirit){tile.type='button';tile.dataset.guardian=id;tile.onclick=()=>window.GuardianShop?.openInventoryDetail(id)}
 const artBox=document.createElement('span');artBox.className='bag-item-art';
 if(kind==='eggs'||kind==='incubation'){
  artBox.classList.add('eggArt','egg-'+id);
  const im=document.createElement('img');im.src='assets/nav/egg.webp';im.alt='';im.draggable=false;artBox.append(im)
 }else if(knownSpirit){const im=document.createElement('img');im.src='assets/guardians/'+id+'/source.png?v=74-guardians-compressed116';im.alt='';im.draggable=false;artBox.append(im)}else if(kind==='gems'){
  const gem=document.createElement('span');gem.className='bag-gem-icon';gem.style.setProperty('--gem-color',bagGemColors[id]||'#9876b2');gem.textContent='◆';artBox.append(gem)
 }else if(kind==='materials'&&id===game.FORM_HEART_ID){const im=document.createElement('img');im.src=window.FormQuestUI?.heartPath||'assets/materials/form-heart.webp?v=96';im.alt='';im.draggable=false;artBox.append(im)}else{artBox.textContent=bagIcons[kind]||'✦'}
 const meta=document.createElement('div'),title=document.createElement('strong');title.textContent=name;meta.append(title);
 if(extra){const info=document.createElement('small');info.textContent=extra;meta.append(info)}
 const qn=document.createElement('b');qn.className='bag-item-quantity';qn.textContent='×'+count;tile.append(artBox,meta,qn);return tile;
}
function timeStatus(at){const w=BW();return at<=Date.now()?w.ready:w.incubating+' · '+Math.max(1,Math.ceil((at-Date.now())/60000))+' '+w.min}
function refreshIncubation(){
 if(!bagMode||bagCategory!=='eggs')return;
 const s=safeState();if(!s)return;
 for(const el of dlg.querySelectorAll('[data-bag-incubation]')){const at=s.incubation?.[el.dataset.bagIncubation];if(at)el.textContent=timeStatus(at)}
}
function renderBagItems(){
 if(!BAG_CATEGORIES.includes(bagCategory))bagCategory=bagDefault;const s=safeState(),w=BW(),root=q('bagItems'),box=q('bagIncubation'),kind=bagCategory;
 q('weaponListMode').hidden=true;q('weaponDetail').hidden=true;q('bagOtherMode').hidden=false;
 text('bagOtherLabel',w.categories[ALL_BAG_CATEGORIES.indexOf(kind)]+' · '+(kind==='eggs'&&!sacredActive?eggKeys.reduce((n,k)=>n+(s.eggs?.[k]||0),0):game.bagSummary(s).counts[kind])+' '+w.unit);
 const items=[];
 if(kind==='gems'){for(const g of game.GEMS){const count=s.gems?.[g.id]||0;if(count>0)items.push(renderBagCard(g.id,typeof T==='function'?T(g.id):g.id,count,'gems'))}}
 else if(kind==='eggs'){for(const k of eggKeys){const count=s.eggs?.[k]||0;if(count>0)items.push(renderBagCard(k,eggName(k),count,'eggs',w.available))}if(sacredActive&&s.sacredEggs>0)items.push(renderBagCard('sacred',eggName('sacred'),s.sacredEggs,'eggs',w.available))}
 else{
  const map={spirits:s.spiritInventory,materials:s.materialInventory,quests:s.questInventory}[kind]||{};
  for(const [id,count] of Object.entries(map))if(Number.isSafeInteger(count)&&count>0)items.push(renderBagCard(id,kind==='spirits'&&game.guardianById?.(id)?game.guardianName(id,language()):kind==='materials'&&id===game.FORM_HEART_ID?(window.FormQuestUI?.name()||id):id,count,kind))
 }
 root.replaceChildren(...items.filter(Boolean));
 q('bagOtherEmpty').hidden=items.length>0;
 text('bagOtherEmpty',w.empty+(['materials','quests'].includes(kind)?' '+w.coming:''));
 box.hidden=kind!=='eggs';q('bagIncubatingList').replaceChildren();
 if(kind==='eggs'){
  text('bagIncubationTitle',w.incubation);
  const incubating=eggKeys.filter(k=>Number.isFinite(s.incubation?.[k])&&s.incubation[k]>0);
  for(const k of incubating){
   const tile=renderBagCard(k,eggName(k),1,'incubation',timeStatus(s.incubation[k]));
   const status=tile.querySelector('small');status.dataset.bagIncubation=k;
   // This is a live occupied incubation slot, not another item in the backpack.
   tile.querySelector('.bag-item-quantity').hidden=true;
   q('bagIncubatingList').append(tile);
  }
  q('bagIncubationEmpty').hidden=incubating.length>0;text('bagIncubationEmpty',w.none);
 }
 signature=inventorySignature(s);bagWallet();
}

function status(message){text('weaponShopMessage',message||'')}
function updateStats(){
 const s=safeState(),w=words();if(!s)return;
 text('weaponBalance',sign+s.coins+' '+w.coin);
 text('weaponInventoryCount',inventoryTotal(s)+' '+w.bagCount+' · '+inventoryTypes(s)+' '+w.unique);bagWallet();
 if(selected){
  const def=game.weaponById(selected);if(!def)return;
  const count=game.weaponCount(s,def.id);text('weaponDetailOwned',w.itemCount+' ×'+count);
  const purchase=q('weaponBuy');purchase.hidden=bagMode||!grades.includes(def.grade)||!Number.isSafeInteger(def.price);purchase.disabled=purchase.hidden||s.coins<def.price||count>=99999;
  text('weaponBuy',w.buy+' · '+sign+def.price);
 }
}
function renderFilters(){
 const w=words(),root=q('weaponTribeFilter');
 root.replaceChildren(...['all',...tribes].map((key,i)=>{const b=document.createElement('button');b.type='button';b.dataset.tribe=key;b.textContent=i?w.tribes[i-1]:w.all;b.setAttribute('aria-pressed',String(key===filter));b.onclick=()=>{filter=key;status('');renderList();renderFilters()};return b}));
 const gr=q('weaponGradeFilter'),allGrade=({zh:'全部品质',en:'All qualities',ja:'全ランク',ko:'전체 등급'})[language()]||'All qualities';gr.replaceChildren(...['all',...grades].map((key,i)=>{const b=document.createElement('button');b.type='button';b.dataset.weaponGrade=key;b.textContent=i?w.grades[i-1]:allGrade;b.setAttribute('aria-pressed',String(key===gradeFilter));b.onclick=()=>{gradeFilter=key;status('');renderList();renderFilters()};return b}));const owned=q('weaponOwnedFilter');owned.hidden=bagMode;owned.textContent=w.owned;owned.setAttribute('aria-pressed',String(ownedFilter));
 text('weaponListLabel',bagMode?w.owned:w.shopOnly+' · '+w.price);
}
function renderList(){if(!weaponsActive)return;
 const s=safeState(),w=words();if(!s)return;
 const items=game.WEAPONS.filter(item=>(bagMode?game.weaponCount(s,item.id)>0:grades.includes(item.grade)&&Number.isSafeInteger(item.price)&&(!ownedFilter||game.weaponCount(s,item.id)>0))&&(filter==='all'||item.tribe===filter)&&(gradeFilter==='all'||item.grade===gradeFilter));
 const grid=q('weaponGrid'),scroll=grid.scrollTop;
 grid.replaceChildren(...items.map(item=>{
  const btn=document.createElement('button');btn.type='button';btn.className='weapon-tile grade-'+item.grade;btn.dataset.grade=item.grade;btn.dataset.weapon=item.id;btn.dataset.tribe=item.tribe;
  const img=document.createElement('img');img.src=art(item);img.alt='';img.draggable=false;img.loading='lazy';img.onerror=()=>{img.hidden=true;btn.classList.add('weapon-art-missing')};
  const title=document.createElement('strong');title.textContent=game.weaponName(item.id,language());
  const meta=document.createElement('small');meta.textContent=w.grades[grades.indexOf(item.grade)]+' · '+w.tribes[item.tribeIndex]+w.exclusive+' · '+w.roles[roles.indexOf(item.role)];
  const foot=document.createElement('span');foot.className='weapon-tile-foot';const count=document.createElement('span');count.textContent=w.itemCount+' ×'+game.weaponCount(s,item.id);
  const p=document.createElement('b');p.textContent=bagMode?w.browse:sign+item.price;foot.append(count,p);btn.append(img,title,meta,foot);
  btn.onclick=()=>{selected=item.id;currentView='front';status('');renderDetail();window.NewNotices?.read('item','weapons:'+item.id)};return btn;
 }));grid.scrollTop=scroll;
 q('weaponEmpty').hidden=items.length!==0;text('weaponEmpty',bagMode&&!inventoryTotal(s)?w.inventoryEmpty:w.empty);
 signature=inventorySignature(s);updateStats();
}
const artPanel=q('weaponDetail').querySelector('.weapon-detail-art'),artImage=q('weaponDetailImage');
const rotateOrder=['front','right','back','left'];
const rotateLabels={zh:'左右拖动或使用左右方向键旋转武器',en:'Drag horizontally or use the arrow keys to rotate the weapon',ja:'左右にドラッグするか矢印キーで武器を回転',ko:'좌우로 드래그하거나 방향키로 무기 회전'};
let rotationAssets=null,rotationRequest=0,rotationDrag=null;
function preloadRotation(def){
 if(rotationAssets?.id===def.id)return rotationAssets;
 const loaded={id:def.id,images:{}};
 for(const angle of [...rotateOrder,'source']){
  const image=new Image();
  const ready=new Promise(resolve=>{image.onload=()=>resolve(image.src);image.onerror=()=>resolve(null)});
  loaded.images[angle]={image,ready};image.src=art(def,angle);
 }
 rotationAssets=loaded;return loaded;
}
function paintRotation(def,animate=false,direction=1){
 const loaded=preloadRotation(def),angle=currentView,token=++rotationRequest;
 artPanel.dataset.view=angle;
 artPanel.setAttribute('aria-label',(rotateLabels[language()]||rotateLabels.zh)+' · '+words().views[views.indexOf(angle)]);
 artImage.alt=game.weaponName(def.id,language());artImage.draggable=false;
 const show=src=>{
   if(token!==rotationRequest||selected!==def.id||q('weaponDetail').hidden)return;
   if(!src){artImage.hidden=true;return}
   artImage.hidden=false;
   if(artImage.src!==src){
    artImage.src=src;
    if(animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
     artImage.getAnimations?.().forEach(a=>a.cancel());
     artImage.animate?.([{transform:'translateX('+(-direction*7)+'px) scaleX(.94)',opacity:.88},{transform:'translateX(0) scaleX(1)',opacity:1}],{duration:130,easing:'ease-out'});
    }
   }
 };
 const entry=loaded.images[angle],fallback=loaded.images.source;
 if(entry.image.complete&&entry.image.naturalWidth)show(entry.image.src);
 else entry.ready.then(src=>src?show(src):fallback.ready.then(show));
}
function rotateStep(step){
 if(!dlg.open||q('weaponDetail').hidden||!selected)return;
 const def=game.weaponById(selected);if(!def)return;
 const i=Math.max(0,rotateOrder.indexOf(currentView));currentView=rotateOrder[(i+step+4)%4];
 paintRotation(def,true,step);
}
artPanel.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0||!selected)return;
 rotationDrag={id:e.pointerId,lastX:e.clientX,total:0};
 artPanel.classList.add('is-dragging');
 try{artPanel.setPointerCapture(e.pointerId)}catch{}
});
artPanel.addEventListener('pointermove',e=>{
 if(rotationDrag?.id!==e.pointerId)return;
 rotationDrag.total+=e.clientX-rotationDrag.lastX;rotationDrag.lastX=e.clientX;
 const threshold=Math.max(24,Math.min(52,artPanel.clientWidth*.16));
 while(Math.abs(rotationDrag.total)>=threshold){
  const step=rotationDrag.total>0?1:-1;rotationDrag.total-=step*threshold;rotateStep(step);
 }
});
function finishRotation(e){if(rotationDrag?.id!==e.pointerId)return;rotationDrag=null;artPanel.classList.remove('is-dragging')}
for(const type of ['pointerup','pointercancel','lostpointercapture'])artPanel.addEventListener(type,finishRotation);
artPanel.addEventListener('dragstart',e=>e.preventDefault());
artPanel.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();e.stopPropagation();rotateStep(e.key==='ArrowRight'?1:-1)}});
function renderDetail(){if(!weaponsActive)return;
 const w=words(),s=safeState(),def=game.weaponById(selected);if(!s||!def)return;
 q('weaponListMode').hidden=true;q('weaponDetail').hidden=false;q('weaponDetail').dataset.grade=def.grade;
 text('weaponDetailBack','‹ '+w.back);text('weaponDetailTitle',game.weaponName(def.id,language()));
 text('weaponDetailMeta',w.grades[grades.indexOf(def.grade)]+' · '+w.tribes[def.tribeIndex]+w.exclusive+' · '+w.roles[roles.indexOf(def.role)]);
 paintRotation(def);
 updateStats();signature=inventorySignature(s);
}
function resetList(){if(!BAG_CATEGORIES.includes(bagCategory))bagCategory=bagDefault;selected=null;q('weaponDetail').hidden=true;q('bagOtherMode').hidden=true;if(bagMode){renderBagTabs();if(bagCategory!=='weapons'){renderBagItems();return}}q('weaponListMode').hidden=false;renderFilters();renderList()}
function syncShop(){
 if(!dlg.open)return;const s=safeState();if(!s)return;
 if(signature!==inventorySignature(s)){if(bagMode)renderBagTabs();if(selected)renderDetail();else if(bagMode&&bagCategory!=="weapons")renderBagItems();else renderList()}else{updateStats();refreshIncubation()}
}
function openMode(inventory){
 if((!inventory&&!weaponsActive)||!game?.WEAPONS||!safeState())return false;
 bagMode=!!inventory;bagCategory=bagDefault;ownedFilter=false;filter='all';gradeFilter='all';selected=null;status('');q('bagWallet').hidden=!bagMode;q('bagCategoryBar').hidden=!bagMode;
 const w=words();text('weaponShopTitle',bagMode?BW().title:w.title);text('weaponClerk',bagMode?'':w.clerk);
 dlg.classList.toggle('inventory-mode',bagMode);text('weaponNotice',bagMode?BW().notice:w.notice);{const b=q('weaponShopClose');b.classList.add('cityReturnOrbButton');b.innerHTML='<img class="cityReturnOrbGlyph" src="assets/battle-hud/city-orb-3d.webp?v=92-3d-city-orb" alt="" draggable="false">';b.title=w.close;b.setAttribute('aria-label',w.close)};q('weaponShopX').setAttribute('aria-label',w.close);
 resetList();if(!dlg.open)dlg.showModal();q('weaponShopX').focus();
}
q('weaponShopX').onclick=q('weaponShopClose').onclick=()=>dlg.close();
q('weaponOwnedFilter').onclick=()=>{ownedFilter=!ownedFilter;renderFilters();renderList();status('')};
q('weaponDetailBack').onclick=()=>{status('');resetList()};
q('weaponBuy').onclick=()=>{
 if(!weaponsActive||bagMode||!selected)return;const s=safeState(),w=words(),def=game.weaponById(selected);if(!s||!def)return;
 const purchase=game.buyWeapon(s,selected);if(!purchase){status(s.coins<def.price?w.poor:w.limit);updateStats();return}
 if(typeof save==='function')save();if(typeof header==='function')header();
 status(w.bought);updateStats();signature=inventorySignature(s);
};
window.addEventListener('keydown',e=>{if(dlg.open&&e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();dlg.close()}},true);
dlg.addEventListener('cancel',e=>{e.preventDefault();dlg.close()});
function open(){return weaponsActive?openMode(false):false}
let drag=null,moved=false;shop.addEventListener('pointerdown',e=>{moved=false;if(e.pointerType==='mouse'){drag={id:e.pointerId,x:e.clientX,start:view.scrollLeft};shop.setPointerCapture(e.pointerId)}});
shop.addEventListener('pointermove',e=>{if(drag?.id===e.pointerId&&Math.abs(e.clientX-drag.x)>5){moved=true;view.scrollLeft=drag.start-(e.clientX-drag.x)}});
shop.addEventListener('pointerup',()=>drag=null);shop.addEventListener('pointercancel',()=>{drag=null;moved=true});shop.addEventListener('click',()=>{if(!moved)open();moved=false});
document.getElementById('lang')?.addEventListener('change',()=>{shop.setAttribute('aria-label',words().title);if(dlg.open)openMode(bagMode)});
window.WeaponShop={openStore:open,openInventory:()=>openMode(true),refresh:syncShop};
setInterval(syncShop,500);

})();

;

;/* city-pan-cloud.js */

/* City side navigation: wispy arrows use the actual map scroll boundaries. */
(() => {
 'use strict';
 const app=document.getElementById('app'), view=document.getElementById('view');
 if(!app||!view||document.getElementById('cityPanLeft'))return;
 const names={zh:['向左探索地图','向右探索地图'],en:['Explore map left','Explore map right'],ja:['地図を左へ','地図を右へ'],ko:['지도를 왼쪽으로','지도를 오른쪽으로']};
 const lang=document.getElementById('lang');
 const make=(side)=>{
  const b=document.createElement('button'),id='cityPan'+(side<0?'Left':'Right'),uid=id+'Cloud';
  b.id=id;b.className='city-pan-cloud '+(side<0?'pan-left':'pan-right');b.type='button';b.hidden=true;
  b.innerHTML='<svg viewBox="0 0 72 76" aria-hidden="true" focusable="false"><defs><filter id="'+uid+'" x="-42%" y="-40%" width="184%" height="180%"><feTurbulence type="fractalNoise" baseFrequency=".055 .085" numOctaves="3" seed="7" result="noise"/><feDisplacementMap in="SourceGraphic" in2="noise" scale="6" xChannelSelector="R" yChannelSelector="G"/><feGaussianBlur stdDeviation=".85"/></filter><linearGradient id="'+uid+'Fade" x1="0" x2="1"><stop offset="0" stop-color="#fdf4db" stop-opacity=".1"/><stop offset=".35" stop-color="#fff8e9" stop-opacity=".72"/><stop offset="1" stop-color="#fffdf4" stop-opacity=".93"/></linearGradient></defs><g class="pan-cloud-shape"><g filter="url(#'+uid+')" opacity=".9"><path d="M7 36 Q22 29 36 32 L29 22 Q26 17 32 14 Q36 12 41 17 L62 35 Q66 38 61 43 L40 62 Q34 66 30 61 Q27 57 32 52 L39 45 Q19 46 7 40 Q3 38 7 36Z" fill="url(#'+uid+'Fade)"/><path d="M23 28 Q9 26 5 32 M19 47 Q11 50 4 44 M40 13 Q45 9 50 14" fill="none" stroke="#fff7e8" stroke-opacity=".46" stroke-width="4" stroke-linecap="round"/></g><path class="pan-cloud-core" d="M19 38 Q36 34 47 38 M35 23 Q45 30 54 38 Q45 45 35 54" fill="none" stroke="#fffaeb" stroke-opacity=".76" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><g class="pan-cloud-wisps" fill="#fff9e9"><ellipse cx="12" cy="29" rx="7" ry="3" opacity=".34"/><ellipse cx="15" cy="48" rx="9" ry="3" opacity=".42"/><ellipse cx="8" cy="39" rx="5" ry="2" opacity=".34"/></g></g></svg>';
  b.addEventListener('click',e=>{e.stopPropagation();const max=Math.max(0,view.scrollWidth-view.clientWidth);if(max<=1)return;const target=Math.max(0,Math.min(max,view.scrollLeft+side*view.clientWidth*.7));view.scrollTo({left:target,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});});
  return b;
 };
 const left=make(-1),right=make(1);app.append(left,right);
 function labels(){const labels=names[lang?.value]||names.en;left.setAttribute('aria-label',labels[0]);right.setAttribute('aria-label',labels[1]);}
 function update(){const max=Math.max(0,view.scrollWidth-view.clientWidth),x=Math.max(0,Math.min(max,view.scrollLeft)),panel=document.getElementById('drawer'),journey=document.getElementById('journeyPage'),inactive=(panel&&!panel.hidden)||(journey&&!journey.hidden&&!window.BattleNav?.isCityOpen());left.hidden=!!inactive||max<=2||x<=2;right.hidden=!!inactive||max<=2||x>=max-2;}
 window.addEventListener('battlecityvisibility',update);view.addEventListener('scroll',update,{passive:true});window.addEventListener('resize',update,{passive:true});lang?.addEventListener('change',labels);
 for(const el of [document.getElementById('drawer'),document.getElementById('journeyPage')])if(el)new MutationObserver(update).observe(el,{attributes:true,attributeFilter:['hidden']});
 if(window.ResizeObserver)new ResizeObserver(update).observe(view);labels();update();requestAnimationFrame(update);
})();

;

;/* new-notices-ui.js */
(function(){
'use strict';
const N=window.NewNotices;if(!N)return;
let queued=false;
const words={zh:['新内容','查看','关闭','返回战场'],en:['New content','View','Close','Return to battle'],ja:['新しい内容','詳細','閉じる','戦場に戻る'],ko:['새 콘텐츠','보기','닫기','전장으로']};
const label=()=>words[lang]||words.en;
function mark(el,on){
 if(!el)return;
 let dot=el.querySelector(':scope > .newNoticePearl');if(!on){dot?.remove();el.classList.remove('newNoticeAnchor');return}
 if(dot){dot.setAttribute("aria-label",label()[0]);dot.title=label()[0];return}
 if(getComputedStyle(el).position==='static')el.classList.add('noticeAnchorStatic');
 el.classList.add('newNoticeAnchor');dot=document.createElement('i');dot.className='newNoticePearl';dot.setAttribute('aria-label',label()[0]);dot.setAttribute('role','img');dot.title=label()[0];el.append(dot);
}
function ignorePetButton(has){
 const heading=document.getElementById('panelHead');let b=heading?.querySelector('.ignoreNewPets');if(!heading||opened!=='codex'||codexEntry!=='owned'||!has){b?.remove();return}
 const text=({zh:'忽略所有新宠提醒',en:'Dismiss all new pet notices',ja:'新しい萌獣の通知をすべて消す',ko:'새 몬스터 알림 모두 무시'})[lang]||'Dismiss all new pet notices';
 if(!b){b=document.createElement('button');b.type='button';b.className='ignoreNewPets';b.innerHTML='<span aria-hidden="true"><i></i><b></b></span>';b.onclick=()=>{const pending=N.list('pet').filter(id=>window.CityState?.FEATURES?.sacred===true||!/^p-(105|106|107|108)$/.test(id)).map(id=>({id,tokens:N.tokens('pet',id)}));for(const item of pending)N.read('pet',item.id,item.tokens);schedule()};heading.insertBefore(b,document.getElementById("close"))}
 b.title=text;b.setAttribute('aria-label',text)
}
function refresh(){
 queued=false;const features=window.CityState?.FEATURES||{},activeItem=id=>(!id.startsWith('weapons:')||features.weapons===true)&&(!id.startsWith('spirits:')||features.guardians===true)&&(id!=='eggs:sacred'||features.sacred===true),activePet=id=>features.sacred===true||!/^p-(105|106|107|108)$/.test(id);const pets=N.list('pet').some(activePet),items=N.list('item').some(activeItem),tasks=N.list('task').some(id=>id!=='sacredLogin'||features.sacred===true),eggs=N.list('item','eggs').some(activeItem),gems=N.count('item','gems')>0,spirits=features.guardians===true&&N.count('item','spirits')>0;
 for(const nav of document.querySelectorAll('#bottom,#battleNav')){
  mark(nav.querySelector('[data-nav=profile]'),pets);mark(nav.querySelector('[data-nav=bag]'),items);mark(nav.querySelector('[data-nav=egg]'),eggs);mark(nav.querySelector('[data-nav=shop]'),gems);
 }
 mark(document.getElementById('bookTasks'),tasks);ignorePetButton(pets);
 for(const el of document.querySelectorAll('.roster .card[data-pet-key],.specialCreatureCard[data-special-id]')){const id=el.dataset.petKey||'p-'+el.dataset.specialId;mark(el,N.has('pet',id))}
 for(const el of document.querySelectorAll('[data-notice-task]'))mark(el,N.has('task',el.dataset.noticeTask));
 for(const el of document.querySelectorAll('[data-notice-item]'))mark(el,N.has('item',el.dataset.noticeItem));
 for(const el of document.querySelectorAll('[data-weapon]'))mark(el,N.has('item','weapons:'+el.dataset.weapon));
 for(const el of document.querySelectorAll('[data-guardian]'))mark(el,N.has('item','spirits:'+el.dataset.guardian));
 for(const el of document.querySelectorAll('[data-bag-category]'))mark(el,N.count('item',el.dataset.bagCategory)>0);
 for(const el of document.querySelectorAll('[data-room-tier]'))mark(el,N.has('item','eggs:'+el.dataset.roomTier));
}
function schedule(){if(!queued){queued=true;setTimeout(refresh,80)}}
function detail(el,kind,id){
 const d=document.createElement('dialog');d.className='newNoticeDetail';const content=el.cloneNode(true);content.querySelectorAll('button,.newNoticePearl').forEach(x=>x.remove());content.removeAttribute('data-notice-item');content.removeAttribute('data-notice-task');content.removeAttribute('tabindex');content.removeAttribute('role');content.removeAttribute('data-bag-item');content.classList.remove('newNoticeAnchor','noticeAnchorStatic');
 const close=document.createElement('button');close.type='button';close.className='action';close.textContent=label()[2];close.onclick=()=>d.close();d.append(content,close);document.body.append(d);d.addEventListener('close',()=>d.remove(),{once:true});d.showModal();N.read(kind,id);
}
document.addEventListener('click',e=>{
 const item=e.target.closest('[data-notice-item]');if(item&&!e.target.closest('button[data-buy]')&&!item.dataset.guardian){detail(item,'item',item.dataset.noticeItem);return}
 const task=e.target.closest('[data-notice-task]');if(task){if(e.target.closest('button[data-claim],#claimSacredEgg')){N.read('task',task.dataset.noticeTask);return}if(!e.target.closest('button'))detail(task,'task',task.dataset.noticeTask)}
},true);
document.addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' ')return;const el=e.target.closest('[data-notice-item],[data-notice-task]');if(!el||el!==e.target||el.matches('button'))return;e.preventDefault();el.click()});
N.subscribe(schedule);new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true});refresh();
window.NewNoticeUI={refresh,detail};
})();

;

;/* team-settings.js */
(function(g){'use strict';
const C=g.CityState,B=g.Battle,CN=g.CreatureNames,P=g.CombatPower;
if(!C||!B||!CN)return;
const KEY='mengbeast-party-formation-v1',OLD='mengbeast-lineup-v24',INST='mengbeast-lineup-instances-v1',STATE='mengbeast-city-v2-state';
const GROUND=B.BOUND,F={x0:0,x1:B.W,y0:595,y1:1450},SHARE_X=B.ZONES.allyEnd-B.DEPLOY_MARGIN,MIN_GAP=B.DEPLOY_GAP;
const lang=()=>{const x=document.getElementById('lang')?.value||localStorage.getItem('city-lang')||document.documentElement.lang||'zh';return x.startsWith('zh')?'zh':x.startsWith('ja')?'ja':x.startsWith('ko')?'ko':'en'};
const words={
zh:{title:'队伍设置',subtitle:'5只萌兽 · 实战站位',own:'我方',ban:'禁止布阵',enemy:'敌方',hint:'点选萌兽换位，拖拽调整站位',next:'保存用于下一场；当前战斗不变',candidates:'候补萌兽',search:'搜索名字或编号',auto:'自动站位',save:'保存队伍',close:'关闭',empty:'空位',power:'队伍战力',invalid:'只能放在我方可行走区域，且不能重叠',choose:'先选一个出战位置',need:'需要5只不同物种、已拥有且可实战的萌兽',done:'队伍已保存',changed:'章节已切换，已按新场地调整站位，请再次确认保存',error:'保存失败，请重试',locked:'尚未开放实战的萌兽不能上阵',q:{common:'普通',fine:'优秀',elite:'精英',legendary:'传说','sacred-transcendence':'圣级幻化'},role:{assassin:'突袭刺客',fighter:'战士',mage:'法师',heal:'治疗',tank:'肉盾',support:'辅助',telekinetic:'念力师'}},
en:{title:'Team settings',subtitle:'5 creatures · Formation',own:'Allies',ban:'No deployment',enemy:'Enemies',hint:'Select a slot to swap; drag to position.',next:'Saved for the next battle. Current combat is unchanged.',candidates:'Reserve creatures',search:'Name or ID',auto:'Auto position',save:'Save team',close:'Close',empty:'Empty',power:'Team power',invalid:'Use walkable allied ground, without overlapping.',choose:'Choose a team slot first.',need:'Select 5 different owned battle-ready species.',done:'Team saved',changed:'Region changed; positions adjusted. Confirm again.',error:'Save failed. Try again.',locked:'Creatures without combat access cannot join.',q:{common:'Common',fine:'Fine',elite:'Elite',legendary:'Legendary','sacred-transcendence':'Sacred'},role:{assassin:'Assassin',fighter:'Warrior',mage:'Mage',heal:'Healer',tank:'Tank',support:'Support',telekinetic:'Telekinetic'}},
ja:{title:'編成設定',subtitle:'5体・実戦配置',own:'味方',ban:'配置禁止',enemy:'敵側',hint:'枠を選んで交代、ドラッグで配置。',next:'保存は次戦に適用。現在の戦闘は変わりません。',candidates:'控えの萌獣',search:'名前・番号',auto:'自動配置',save:'編成保存',close:'閉じる',empty:'空き',power:'総戦力',invalid:'味方の移動可能範囲に、重ならず配置してください。',choose:'先に編成枠を選択してください。',need:'所有する別種の戦闘可能萌獣5体が必要です。',done:'編成を保存しました',changed:'地域が変わりました。配置を調整したので再確認してください。',error:'保存できません。再試行してください。',locked:'戦闘未開放の萌獣は編成できません。',q:{common:'普通',fine:'良質',elite:'精鋭',legendary:'伝説','sacred-transcendence':'聖級幻化'},role:{assassin:'奇襲暗殺者',fighter:'戦士',mage:'魔法使い',heal:'回復',tank:'盾役',support:'支援',telekinetic:'念力使い'}},
ko:{title:'팀 설정',subtitle:'5마리 · 전투 배치',own:'아군',ban:'배치 금지',enemy:'적군',hint:'슬롯을 선택해 교체하고 드래그로 배치하세요.',next:'저장은 다음 전투에 적용됩니다. 현재 전투는 그대로 유지됩니다.',candidates:'대기 몬스터',search:'이름 또는 번호',auto:'자동 배치',save:'팀 저장',close:'닫기',empty:'빈 슬롯',power:'팀 전투력',invalid:'아군 이동 가능 구역에서 겹치지 않게 배치하세요.',choose:'먼저 팀 슬롯을 선택하세요.',need:'보유한 서로 다른 전투 가능 종 5마리가 필요합니다.',done:'팀 저장 완료',changed:'지역이 변경되어 위치를 조정했습니다. 다시 확인하세요.',error:'저장 실패. 다시 시도하세요.',locked:'전투 미해금 몬스터는 참가할 수 없습니다.',q:{common:'일반',fine:'우수',elite:'정예',legendary:'전설','sacred-transcendence':'성급 변신'},role:{assassin:'기습 암살자',fighter:'전사',mage:'마법사',heal:'치유',tank:'탱커',support:'지원',telekinetic:'염동술사'}}
};
const W=()=>words[lang()]||words.zh;
const read=()=>C.loadPersisted(localStorage,STATE);
const readJSON=(k,alt=null)=>{try{return JSON.parse(localStorage.getItem(k)||'null')??alt}catch{return alt}};
const regionOf=d=>C.journeyLocation(d).region;
const navOf=r=>r==='water'?g.WaterNav:g.ForestNav;
const canJoin=(d,id)=>C.combatReady(id)&&B.roster.some(x=>x.id===id)&&d.owned.includes(id);
const ownedIds=d=>B.roster.filter(x=>canJoin(d,x.id)).map(x=>x.id);
const roleOf=id=>id===28?'telekinetic':id===30?'support':B.roster.find(x=>x.id===id)?.ordinaryKind||B.roster.find(x=>x.id===id)?.role||'mage';
const speciesName=id=>CN.name(id,lang());
function petLabel(d,id,key){const list=C.individualKeys(d,id);return speciesName(id)+(list.length>1?' #'+id+'·'+(list.indexOf(key)+1):'')}
function petInfo(d,id,key){
 const v=C.individualView(d,id,key);if(!v)return null;
 return {id,key,name:petLabel(d,id,key),level:C.creatureLevel(v,id),quality:C.effectiveTier(v,id),role:roleOf(id),power:P?.evaluate(d,id,key)?.score??null,form:!!C.activeForm(v,id),visualForm:C.activePureForm?.(d,id,key)?.id||null};
}
function portrait(p,field=false){const img=document.createElement('img');img.alt='';img.draggable=false;img.src=p.visualForm==='wave-dragon'?'assets/wave32/form-front.webp?v=96':p.form?'assets/forms/25/'+(field?'side-idle.webp':'front.webp'):'assets/portraits/'+p.id+'.png';return img}
function make(tag,cls,txt){const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n}
function defaultPositions(ids,region,auto=false){
 const nav=navOf(region);if(!nav)return {};
 const slots=nav.formation(0),p={};
 if(auto){const front=ids.filter(id=>['tank','fighter'].includes(roleOf(id))).slice(0,2);for(const id of ids)if(front.length<Math.max(0,ids.length-3)&&!front.includes(id))front.push(id);
  const rear=ids.filter(id=>!front.includes(id));front.forEach((id,i)=>p[id]={x:slots[i+3][0],y:slots[i+3][1]});rear.forEach((id,i)=>p[id]={x:slots[i][0],y:slots[i][1]});
 }else ids.forEach((id,i)=>p[id]={x:slots[i][0],y:slots[i][1]});
 return nav.remap(ids,p,0)||{};
}
function canonical(d,raw,region){
 if(!raw||!B.validParty(raw.ids)||!raw.ids.every(id=>canJoin(d,id)))return null;
 const p=B.validatePartyFormation(raw,d.owned,region);if(!p)return null;
 const instances={};for(const id of p.ids){const key=raw.instances?.[id]||C.primaryIndividual(id);if(!C.validIndividual(d,id,key))return null;instances[id]=key}
 return {...p,instances,region,saved:true};
}
// The original CityParty key and actual battle validation are the authoritative source.
function current(d=read()){
 const region=regionOf(d),saved=canonical(d,readJSON(KEY),region);if(saved)return saved;
 const owned=ownedIds(d),legacy=readJSON(OLD,[]),prior=readJSON(INST,{});
 let ids=Array.isArray(legacy)&&B.validParty(legacy)&&legacy.every(id=>owned.includes(id))?legacy.slice():B.defaultParty.every(id=>owned.includes(id))?B.defaultParty.slice():owned.slice(0,5);
 const instances=Object.fromEntries(ids.map(id=>[id,C.validIndividual(d,id,prior[id])?prior[id]:C.primaryIndividual(id)]));
 return {ids,positions:defaultPositions(ids,region),instances,region,saved:false};
}
let dialog=null,draft=null,state=null,selected=0,drag=null,needle='',panel=null,slotsBox=null,field=null,roster=null,noticeEl=null,countEl=null,powerEl=null,saveEl=null,navHint=null,rosterHeading=null,searchEl=null,regionEl=null;
function notice(t){if(noticeEl)noticeEl.textContent=t||''}
function activeBattle(){try{return g.BattleNav?.getFrame()?.contentWindow?.battleSnapshot?.()?.phase==='run'}catch{return false}}
function ensure(){
 if(dialog)return;
 dialog=make('dialog','teamSettingsDialog');dialog.id='teamSettingsDialog';dialog.setAttribute('aria-labelledby','teamSettingsTitle');
 dialog.innerHTML='<header class="teamSetHead"><div><h2 id="teamSettingsTitle"></h2><small class="teamSetSub"></small></div><strong class="teamSetCount"></strong><button type="button" class="teamSetClose">×</button></header><div class="teamSetScroll"><div class="teamSetPower"><span></span><b></b><small></small></div><div class="teamSetField" role="group"><span class="teamSetZone teamSetAlly"></span><span class="teamSetZone teamSetBan"></span><span class="teamSetZone teamSetEnemy"></span><div class="teamSetFeet"></div></div><p class="teamSetHint"></p><div class="teamSetSlots"></div><div class="teamSetControls"><button type="button" class="teamSetAuto"></button><span class="teamSetNotice" role="status"></span></div><div class="teamSetReserve"><strong></strong><input type="search" class="teamSetSearch"></div><div class="teamSetRoster"></div><p class="teamSetLocked"></p></div><footer class="teamSetFooter"><button type="button" class="teamSetSave"></button></footer>';
 document.body.append(dialog);
 panel=dialog.querySelector('.teamSetScroll');field=dialog.querySelector('.teamSetField');slotsBox=dialog.querySelector('.teamSetSlots');roster=dialog.querySelector('.teamSetRoster');noticeEl=dialog.querySelector('.teamSetNotice');countEl=dialog.querySelector('.teamSetCount');powerEl=dialog.querySelector('.teamSetPower b');saveEl=dialog.querySelector('.teamSetSave');navHint=dialog.querySelector('.teamSetHint');rosterHeading=dialog.querySelector('.teamSetReserve strong');searchEl=dialog.querySelector('.teamSetSearch');regionEl=dialog.querySelector('.teamSetPower small');
 dialog.querySelector('.teamSetClose').onclick=()=>close();
 dialog.querySelector('.teamSetAuto').onclick=()=>{draft.positions=defaultPositions(draft.ids,draft.region,true);notice('');renderField();renderSlots()};
 searchEl.oninput=e=>{needle=e.target.value;renderRoster()};
 saveEl.onclick=save;
 field.addEventListener('click',e=>{if(e.target.closest('.teamSetUnit')||drag||selected>=draft.ids.length)return;const p=fromPointer(e);if(validMove(draft.ids[selected],p)){draft.positions[draft.ids[selected]]=p;notice('');renderField()}else notice(W().invalid)});
 dialog.addEventListener('close',()=>{drag=null;g.dispatchEvent(new CustomEvent('teamsettingsclose'))});
}
function localize(){
 const w=W();dialog.querySelector('h2').textContent=w.title;dialog.querySelector('.teamSetSub').textContent=w.subtitle;dialog.querySelector('.teamSetClose').setAttribute('aria-label',w.close);
 dialog.querySelector('.teamSetPower span').textContent=w.power;dialog.querySelector('.teamSetAlly').textContent=w.own;dialog.querySelector('.teamSetBan').textContent=w.ban;dialog.querySelector('.teamSetEnemy').textContent=w.enemy;
 dialog.querySelector('.teamSetAuto').textContent=w.auto;saveEl.textContent=w.save;rosterHeading.textContent=w.candidates;searchEl.placeholder=w.search;searchEl.setAttribute('aria-label',w.search);
 navHint.textContent=activeBattle()?w.next:w.hint;const locked=state.owned.filter(id=>!canJoin(state,id)).length;dialog.querySelector('.teamSetLocked').textContent=locked?w.locked+' · '+locked:'';
 regionEl.textContent=({forest:{zh:'卷叶森林',en:'Leafwood',ja:'巻葉森林',ko:'말린잎 숲'},water:{zh:'泡泡水泽',en:'Bubble Marsh',ja:'泡の水沢',ko:'거품 습지'}}[draft.region]||{} )[lang()]||'';
 field.dataset.region=draft.region;for(const k of ['x0','x1','y0','y1'])field.dataset[k]=String(F[k]);field.style.setProperty('--team-ally-width',((SHARE_X-F.x0)/(F.x1-F.x0)*100)+'%');field.style.setProperty('--team-enemy-left',((B.ZONES.enemyStart+B.DEPLOY_MARGIN-F.x0)/(F.x1-F.x0)*100)+'%');
}
function open(){
 ensure();state=read();draft=current(state);selected=0;needle='';searchEl.value='';notice(draft.ids.length<5?W().need:'');localize();render();
 if(!dialog.open)dialog.showModal();panel.scrollTop=0;
}
function close(){if(dialog?.open)dialog.close()}
const isOpen=()=>!!dialog?.open;
const keyFor=id=>draft.instances[id]||C.primaryIndividual(id);
function infoFor(id){return petInfo(state,id,keyFor(id))}
function pos(el,p){el.style.left=((p.x-F.x0)/(F.x1-F.x0)*100)+'%';el.style.top=((p.y-F.y0)/(F.y1-F.y0)*100)+'%';el.dataset.x=String(p.x);el.dataset.y=String(p.y)}
function fromPointer(e){const r=field.getBoundingClientRect();return {x:Math.round(F.x0+(e.clientX-r.left)/r.width*(F.x1-F.x0)),y:Math.round(F.y0+(e.clientY-r.top)/r.height*(F.y1-F.y0))}}
function validMove(id,p){const nav=navOf(draft.region);return !!nav&&p&&p.x>=GROUND.x0&&p.x<=SHARE_X&&p.y>=GROUND.y0&&p.y<=GROUND.y1&&nav.walkable(p)&&Object.entries(draft.positions).every(([k,v])=>+k===id||Math.hypot(p.x-v.x,p.y-v.y)>=MIN_GAP)}
function select(i){selected=i;notice('');renderField();renderSlots();renderRoster()}
function renderField(){
 const layer=field.querySelector('.teamSetFeet');layer.replaceChildren();
 for(const [i,id] of draft.ids.entries()){
  const p=draft.positions[id],info=infoFor(id);if(!p||!info)continue;
  const b=make('button','teamSetUnit'+(selected===i?' selected':''));b.type='button';b.dataset.id=id;b.dataset.petKey=info.key;b.dataset.slot=i;b.dataset.quality=info.quality;b.setAttribute('aria-label',info.name+' '+W().q[info.quality]+' '+(info.power??''));b.append(portrait(info,true),make('small','teamSetUnitNum',String(i+1)));pos(b,p);layer.append(b);
  b.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button!==0)return;drag={id,i,pid:e.pointerId,x:e.clientX,y:e.clientY,origin:{...draft.positions[id]},moved:false};try{b.setPointerCapture(e.pointerId)}catch{}});
  b.addEventListener('pointermove',e=>{if(!drag||drag.pid!==e.pointerId||drag.id!==id)return;if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<4)return;drag.moved=true;const next=fromPointer(e);if(validMove(id,next)){pos(b,next);notice('')}else notice(W().invalid)});
  b.addEventListener('pointerup',e=>{if(!drag||drag.pid!==e.pointerId)return;const prev=drag;drag=null;selected=i;if(prev.moved){const p=fromPointer(e);if(validMove(id,p)){draft.positions[id]=p;notice('')}else{draft.positions[id]=prev.origin;notice(W().invalid)}}else notice('');renderField();renderSlots();renderRoster()});
  b.addEventListener('pointercancel',()=>{drag=null;renderField()});
  b.addEventListener('click',e=>{e.stopPropagation();if(e.detail===0)select(i)});
  b.addEventListener('keydown',e=>{const step={ArrowLeft:[-24,0],ArrowRight:[24,0],ArrowUp:[0,-24],ArrowDown:[0,24]}[e.key];if(!step)return;e.preventDefault();const q=draft.positions[id],next={x:q.x+step[0],y:q.y+step[1]};if(validMove(id,next)){draft.positions[id]=next;pos(b,next);notice('')}else notice(W().invalid)});
 }
}
function slotCard(id,i){
 const w=W(),b=make('button','teamSetSlot'+(selected===i?' selected':''));b.type='button';b.dataset.slot=i;b.setAttribute('aria-pressed',String(selected===i));b.onclick=()=>select(i);
 if(!id){b.classList.add('empty');b.append(make('span','teamSetEmpty','+'),make('small','',w.empty));return b}
 const p=infoFor(id);b.dataset.id=id;b.dataset.petKey=p.key;b.dataset.quality=p.quality;b.setAttribute('aria-label',p.name+' '+w.q[p.quality]+' '+(p.power??''));
 b.append(portrait(p),make('small','teamSetSlotName',p.name),make('strong','teamSetSlotPower',p.power==null?'–':String(p.power)));return b;
}
function renderSlots(){slotsBox.replaceChildren(...Array.from({length:5},(_,i)=>slotCard(draft.ids[i],i)))}
function renderRoster(){
 const w=W(),q=needle.trim().toLocaleLowerCase(),list=ownedIds(state).flatMap(id=>C.individualKeys(state,id).map(key=>petInfo(state,id,key))).filter(Boolean).filter(p=>!q||p.name.toLocaleLowerCase().includes(q)||String(p.id).includes(q)||w.role[p.role]?.toLocaleLowerCase().includes(q));
 list.sort((a,b)=>(b.power??-1)-(a.power??-1)||b.level-a.level||C.qualityIndex(C.individualView(state,b.id,b.key),b.id)-C.qualityIndex(C.individualView(state,a.id,a.key),a.id)||a.id-b.id||a.key.localeCompare(b.key));
 roster.replaceChildren();
 for(const p of list){
  const slot=draft.ids.indexOf(p.id),chosen=slot>=0&&keyFor(p.id)===p.key,b=make('button','teamSetCandidate'+(chosen?' chosen':''));b.type='button';b.dataset.creature=p.id;b.dataset.petKey=p.key;b.dataset.quality=p.quality;b.setAttribute('aria-pressed',String(chosen));b.setAttribute('aria-label',p.name+' · '+W().q[p.quality]+' · Lv '+p.level+' · '+(p.power??''));
  const art=make('span','teamSetCandidateArt');art.append(portrait(p));if(chosen)art.append(make('i','teamSetChosen',String(slot+1)));
  b.append(art,make('b','teamSetCandidateName',p.name),make('small','teamSetCandidateMeta',w.q[p.quality]+' · Lv '+p.level),make('strong','teamSetCandidatePower',p.power==null?'–':String(p.power)));b.onclick=()=>choose(p.id,p.key);roster.append(b);
 }
}
function render(){
 countEl.textContent=draft.ids.length+'/5';powerEl.textContent=String(draft.ids.reduce((n,id)=>n+(infoFor(id)?.power||0),0));saveEl.disabled=draft.ids.length!==5;
 renderField();renderSlots();renderRoster();
}
function choose(id,key){
 if(!canJoin(state,id)||!C.validIndividual(state,id,key))return;
 const already=draft.ids.indexOf(id);
 if(already>=0){draft.instances[id]=key;selected=already;notice('');render();return}
 if(selected===null){notice(W().choose);return}
 if(selected<draft.ids.length){
  const previous=draft.ids[selected],p=draft.positions[previous];draft.ids[selected]=id;delete draft.positions[previous];delete draft.instances[previous];draft.positions[id]=p;draft.instances[id]=key;
 }else if(draft.ids.length<5){
  const nav=navOf(draft.region),used=Object.values(draft.positions),slot=nav?.formation(0)[draft.ids.length],p=slot&&nav.closest({x:slot[0],y:slot[1]},nav.zone(0),used);if(!p){notice(W().invalid);return}
  draft.ids.push(id);draft.positions[id]=p;draft.instances[id]=key;selected=draft.ids.length-1;
 }
 notice('');render();
}
function save(){
 const w=W(),latest=read(),region=regionOf(latest);
 if(region!==draft.region){draft.region=region;draft.positions=navOf(region)?.remap(draft.ids,draft.positions,0)||defaultPositions(draft.ids,region);state=latest;localize();render();notice(w.changed);return}
 if(draft.ids.length!==5||!draft.ids.every(id=>canJoin(latest,id)&&C.validIndividual(latest,id,keyFor(id)))){notice(w.need);return}
 // Reject any unexpected remap of an apparently valid draft; save exactly the actual battle coordinates.
 const checked=canonical(latest,draft,region);if(!checked||draft.ids.some(id=>!validMove(id,draft.positions[id]))){notice(w.invalid);return}
 const value={ids:checked.ids,positions:checked.positions,instances:checked.instances};
 try{localStorage.setItem(KEY,JSON.stringify(value))}catch{notice(w.error);return}
 // Original compatibility mirrors; canonical setting above remains the single authority.
 try{localStorage.setItem(OLD,JSON.stringify(value.ids));localStorage.setItem(INST,JSON.stringify(value.instances))}catch{}
 notice(w.done);close();g.dispatchEvent(new CustomEvent('teamsettingschange',{detail:{...value,region,saved:true}}));
}
g.addEventListener('storage',e=>{if(e.key===KEY){g.dispatchEvent(new CustomEvent('teamsettingschange',{detail:current()}))}});
g.TeamSettings=Object.freeze({open,close,isOpen,current});
})(window);
;

;/* pet-card-idle.js */
(function(){
'use strict';
const C=window.CityState,B=window.Battle;const motion=matchMedia('(prefers-reduced-motion: reduce)');
const selector='.rankedOwnedRoster > .card,.rankedOwnedRoster > .specialCreatureCard,.ownedPetDetail .petDetailCard';
const windSelector='#drawer .roster .card[data-id="47"],#drawer .appearanceCard[data-appearance="47"],#drawer .profileLarge[data-id="47"]';
const waveSelector='#drawer .roster .card[data-id="32"],#drawer .appearanceCard[data-appearance="32"],#drawer .profileLarge[data-id="32"]';
const waveForm=card=>Number(card.dataset.id||card.dataset.appearance)===32&&!!C.activePureForm(data,32,card.dataset.petKey||C.primaryIndividual(32));const observed=new Set(),visible=new Set(),live=new Map(),cache=new Map();
const labels={zh:['出战','出战中'],en:['Deployed','In battle'],ja:['出撃','戦闘中'],ko:['출전','전투 중']};
const local=()=>labels[lang]||labels.en;
let scanTimer=0,lastDraw=0,raf=0,cacheRelease=0;
function currentTeam(){
 try{const s=window.BattleNav?.getFrame()?.contentWindow?.battleSnapshot?.();if(s?.lockedInstances&&['run','done'].includes(s.phase))return {live:true,ids:new Set(s.lineup),keys:new Set(s.lineup.map(id=>s.lockedInstances[id]).filter(Boolean))}}catch{}
 const state=C.loadPersisted(localStorage),read=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch{return null}};
 const next=window.TeamSettings?.current?.(state);if(next?.ids?.length){const valid=next.ids.filter(id=>C.validIndividual(state,id,next.instances?.[id]??C.primaryIndividual(id)));return {live:false,ids:new Set(valid),keys:new Set(valid.map(id=>next.instances?.[id]??C.primaryIndividual(id)))}}
 const raw=read('mengbeast-party-formation-v1'),region=C.journeyLocation(state).region==='water'?'water':'forest';
 const saved=B?.validatePartyFormation(raw,state.owned,region);
 if(saved&&saved.ids.every(id=>C.validIndividual(state,id,raw.instances?.[id]??C.primaryIndividual(id))))return {live:false,ids:new Set(saved.ids),keys:new Set(saved.ids.map(id=>raw.instances?.[id]??C.primaryIndividual(id)))};
 const eligible=B?.roster.filter(d=>state.owned.includes(d.id))||[],ids=eligible.map(d=>d.id),old=read('mengbeast-lineup-v24'),prior=read('mengbeast-lineup-instances-v1')||{};
 const defaults=B?.validParty(old)?old:B?.defaultParty||[],borrow=ids.length<5?[...ids,...(B?.roster||[]).filter(d=>d.id>=25&&d.id<=30&&!ids.includes(d.id)).map(d=>d.id)]:ids,actual=defaults.length===5&&defaults.every(id=>borrow.includes(id))?defaults:borrow.slice(0,5);
 return {live:false,ids:new Set(actual.filter(id=>ids.includes(id))),keys:new Set(actual.filter(id=>ids.includes(id)).map(id=>C.validIndividual(state,id,prior[id])?prior[id]:C.primaryIndividual(id)))}
}
function badge(card,team){
 const art=card.querySelector('.portrait');if(!art)return;let b=art.querySelector(':scope > .petTeamBadge');const id=Number(card.dataset.id||card.dataset.appearance),inTeam=!card.classList.contains('locked')&&team.ids.has(id)&&team.keys.has(card.dataset.petKey);if(!inTeam){b?.remove();card.removeAttribute('data-team-member');return}
 const label=local()[team.live?1:0];if(!b){b=document.createElement('span');b.className='petTeamBadge';b.innerHTML='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2 16.5 5v5.2c0 3.7-3.3 6.3-6.5 7.8-3.2-1.5-6.5-4.1-6.5-7.8V5Z" fill="#e7d4a0" stroke="#624e38" stroke-width="1.15"/><path d="m6.5 11 6.8-6M8.4 8.5l3.1 3.6m-5 .6 1.5 1.5" stroke="#775d3a" stroke-linecap="round" stroke-width="1.7"/></svg><b></b>';art.append(b)}if(b.querySelector('b').textContent!==label)b.querySelector('b').textContent=label;b.title=label;card.dataset.teamMember=team.live?'active':'saved'
}
function image(src){if(!cache.has(src))cache.set(src,new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=reject;im.src=src}).catch(e=>{cache.delete(src);throw e}));return cache.get(src)}
function stop(card){const p=live.get(card);if(!p)return;live.delete(card);if(p.art){p.art.style.backgroundImage=p.bg;p.art.classList.remove('petIdleActive')}if(p.specialBreath)p.img?.classList.remove("petIdleBreath");if(p.img&&p.originalSrc)p.img.src=p.originalSrc;if(p.formLayer)p.formLayer.style.visibility=p.formLayerVisibility;if(p.node)p.node.remove();p.glow?.remove();card.dataset.idleMode='still';delete card.dataset.idleFrame}
function canvas(p){const cv=document.createElement('canvas');cv.width=cv.height=220;cv.className='petIdleCanvas';cv.setAttribute('aria-hidden','true');p.art.style.backgroundImage='none';p.art.append(cv);p.node=cv;p.ctx=cv.getContext('2d');return cv}
function breathing(p){
 if(!p.art||!live.has(p.card))return;const src=p.bg.match(/^url\(["']?(.*?)["']?\)$/)?.[1];if(!src)return;const im=document.createElement('img');im.src=src;im.alt='';im.draggable=false;im.className='petIdleBreath';im.style.setProperty('--pet-phase',(-p.phase).toFixed(2)+'s');p.art.style.backgroundImage='none';p.art.append(im);p.node=im;p.card.dataset.idleMode='breath'
}
function start(card){
 if(live.has(card))return;const id=Number(card.dataset.id||card.dataset.appearance||card.dataset.specialId),art=card.querySelector('.portrait'),key=card.dataset.petKey,seed=[...key||String(id)].reduce((n,c)=>n+c.charCodeAt(0),0),p={card,id,art,bg:art?.style.backgroundImage||'',phase:(seed%19)/3,start:performance.now()};live.set(card,p);
 if(art){art.classList.add('petIdleActive');const g=document.createElement('i');g.className='petIdleGlow';g.setAttribute('aria-hidden','true');art.prepend(g);p.glow=g}
 if(id===47&&art){card.dataset.idleMode='loading';image('assets/wind47/front-434-idle-atlas.webp?v=101-front434').then(im=>{if(live.get(card)!==p)return;if(im.naturalWidth!==2048||im.naturalHeight!==2304){card.dataset.idleMode='still';return}p.asset=im;canvas(p);p.draw='wind47';card.dataset.idleMode='wind47-front-434';scheduleTick()}).catch(()=>{if(live.get(card)===p)card.dataset.idleMode='still'});return}
 if(id===32&&waveForm(card)&&art){
  card.dataset.idleMode='loading';image('assets/wave32/form-front-423-lively-atlas.webp?v=97').then(im=>{
   if(live.get(card)!==p)return;if(im.naturalWidth!==2048||im.naturalHeight!==1536){card.dataset.idleMode='still';return}
   p.asset=im;const layer=art.querySelector('.formCardCreature');if(layer){p.formLayer=layer;p.formLayerVisibility=layer.style.visibility;layer.style.visibility='hidden'}canvas(p);p.draw='wave32';card.dataset.idleMode='wave32-front-lively';scheduleTick();
  }).catch(()=>{if(live.get(card)===p)card.dataset.idleMode='still'});return
 }
 const form=art?.querySelector('.formCardCreature');
 if(form){p.img=form;p.originalSrc=form.getAttribute('src');form.src='assets/forms/25/front-idle.webp?v=85';card.dataset.idleMode='form-webp';return}
 if([105,106,107,108].includes(id)){card.dataset.idleMode='disabled';return}
 if(id===25&&window.Mage25?.ready){card.dataset.idleMode='loading';Mage25.ready.then(ok=>{if(live.get(card)!==p)return;if(!ok){breathing(p);return}canvas(p);p.draw='mage';card.dataset.idleMode='mage-seeds';scheduleTick()}).catch(()=>breathing(p));return}
 if(id===26&&window.RootEyes){card.dataset.idleMode='loading';image('assets/root-wait-card-atlas.webp?v=56').then(im=>{if(live.get(card)!==p)return;p.asset=im;canvas(p);p.draw='root';card.dataset.idleMode='root-wait';scheduleTick()}).catch(()=>breathing(p));return}
 if(id===27&&window.Flower27FX){card.dataset.idleMode='loading';image('assets/portraits/27.png?v=56').then(im=>{if(live.get(card)!==p)return;p.asset=im;canvas(p);p.draw='flower';card.dataset.idleMode='flower-petals';scheduleTick()}).catch(()=>breathing(p));return}
 breathing(p)
}
function scheduleTick(){if(!raf)raf=requestAnimationFrame(draw)}
function draw(now){raf=0;const jobs=[...live.values()].filter(p=>p.draw&&p.card.isConnected);if(!jobs.length)return;if(now-lastDraw>=(jobs.some(p=>p.draw==='wind47')?60:75)){lastDraw=now;for(const p of jobs){const c=p.ctx,z=p.node.width,t=(now-p.start)/1000+p.phase;c.clearRect(0,0,z,z);let frame=0;
 if(p.draw==='wind47'){frame=Math.floor(t*15)%72;const i=frame%8,j=Math.floor(frame/8);c.drawImage(p.asset,i*256,j*256,256,256,0,0,z,z)}
 else if(p.draw==='wave32'){frame=Math.floor(t*10)%48;const i=frame%8,j=Math.floor(frame/8);c.drawImage(p.asset,i*256,j*256,256,256,0,0,z,z)}
 else if(p.draw==='mage'){Mage25.paintActor(c,z*.5,z*.88,z*.69,t,'idle','down');frame=Math.floor(t*12)}
 else if(p.draw==='root'){frame=RootEyes.paint(c,p.asset,'card',t%RootEyes.total,0,0,z,z)}
 else{const im=p.asset,w=z*.92,h=w*im.height/im.width,cycle=t%4.1;if(cycle<Flower27FX.idleDuration)Flower27FX.idleDraw(c,im,(z-w)/2,(z-h)/2,w,h,cycle);else c.drawImage(im,(z-w)/2,(z-h)/2,w,h);frame=Math.floor(cycle*12)}
 p.card.dataset.idleFrame=String(frame)
 }}raf=requestAnimationFrame(draw)}
const observer=new IntersectionObserver(entries=>{for(const e of entries){if(e.isIntersecting&&e.intersectionRatio>=.18)visible.add(e.target);else visible.delete(e.target)}reconcile()},{threshold:[0,.18,.5,1]});
function scan(){
 scanTimer=0;const drawer=document.getElementById('drawer'),modal=document.querySelector('.ownedPetDetail[open]'),eligible=card=>!!(modal?.contains(card)||(!drawer?.hidden&&drawer?.contains(card)));const current=new Set([...document.querySelectorAll(selector),...document.querySelectorAll(windSelector),...[...document.querySelectorAll(waveSelector)].filter(waveForm)].filter(eligible));for(const card of observed)if(!current.has(card)){observer.unobserve(card);visible.delete(card);observed.delete(card);stop(card)}
 const badges=document.querySelectorAll('#drawer:not([hidden])[data-panel=codex] .roster .card[data-id],.ownedPetDetail[open] .petDetailCard,.appearanceRoster .appearanceCard[data-appearance]');if(badges.length){const team=currentTeam();for(const b of badges)badge(b,team)}for(const card of current){if(!observed.has(card)){card.dataset.idleMode="still";observed.add(card);observer.observe(card)}}
 if(!current.size){if(!cacheRelease&&cache.size)cacheRelease=setTimeout(()=>{cacheRelease=0;if(!observed.size)cache.clear()},1000)}else if(cacheRelease){clearTimeout(cacheRelease);cacheRelease=0}
 reconcile()
}
function reconcile(){
 const modal=document.querySelector('dialog[open]'),allowed=[...visible].filter(card=>card.isConnected&&(!modal?card.closest('#drawer')&&!document.querySelector('#drawer').hidden:modal.classList.contains('ownedPetDetail')&&modal.contains(card)));
 const cityVisible=!document.hidden&&(window.BattleNav?.isCityOpen()||document.body.dataset.journey!=='open'&&!window.Journey?.isFighting());const want=new Set(motion.matches||!cityVisible?[]:allowed.slice(0,15));
 for(const card of [...live.keys()])if(!want.has(card)){const p=live.get(card);if(p?.specialBreath)p.img?.classList.remove('petIdleBreath');stop(card)}
 for(const card of want)start(card)
}
function schedule(){if(!scanTimer)scanTimer=setTimeout(scan,100)}
new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['open','hidden','data-journey','data-battle-browse']});
motion.addEventListener?.('change',reconcile);document.addEventListener('visibilitychange',reconcile);window.addEventListener('storage',schedule);window.addEventListener('teamsettingschange',schedule);window.addEventListener('battlecityvisibility',schedule);window.addEventListener('pagehide',()=>{for(const card of [...live.keys()])stop(card);if(raf)cancelAnimationFrame(raf);raf=0});window.addEventListener('pageshow',schedule);setInterval(()=>{if(observed.size||opened==='codex')schedule()},650);scan();
window.PetCardIdle={refresh:schedule,stats:()=>({observed:observed.size,visible:visible.size,active:live.size,canvas:[...live.values()].filter(x=>x.draw).length})};
})();

;

;/* city-task-npc.js */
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
// NPC sprite URLs load only from its actual visible renderSprite; no hidden-scene prewarm.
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

;

;/* pet-identity-marks.js */
(function(){
'use strict';
const C=window.CityState,B=window.Battle;
const keys=['forest','water','fire','sky','fantasy','sacred'];
const tribeShapes={forest:'<path d="M29 7C13 7 5 15 8 24c7 7 19 2 21-17Z" fill="#8dae60" stroke="#536b40" stroke-width="1.6"/><path d="M8 29 24 12M13 22l1-6m4 1 6-1" stroke="#f3ebbd" stroke-width="1.7" fill="none" stroke-linecap="round"/>',
 water:'<path d="M18 4C14 11 8 16 8 22a10 10 0 0 0 20 0C28 16 22 11 18 4Z" fill="#7bc7d4" stroke="#427c91" stroke-width="1.6"/><path d="M13 20c-2 4 1 6 4 7M22 14l3 4" stroke="#ecfbf4" stroke-width="2" stroke-linecap="round" fill="none"/>',
 fire:'<path d="M19 3c2 9 10 11 10 20a11 11 0 0 1-22 0c0-6 5-9 6-15 1 4 3 5 4 6 2-3 3-7 2-11Z" fill="#e68e55" stroke="#a65e3e" stroke-width="1.6"/><path d="M18 17c4 5 5 8 2 11-5 2-8-3-2-11Z" fill="#ffe09a"/>',
 sky:'<path d="M10 27C2 27 3 16 10 16c1-8 12-11 16-2 8 0 10 13 1 13Z" fill="#d7dff2" stroke="#778eb7" stroke-width="1.6"/><path d="M10 18c2-5 8-6 11-3" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>',
 fantasy:'<path d="M22 5a13 13 0 1 0 9 22A13 13 0 0 1 22 5Z" fill="#b695cf" stroke="#876baf" stroke-width="1.6"/><path d="m25 10 2 4 4 1-4 2-2 4-1-4-4-2 4-1Z" fill="#f8df96" stroke="#c5a566" stroke-width=".7"/>',
 sacred:'<circle cx="18" cy="18" r="13" fill="#faf0d5" stroke="#a68c57" stroke-width="1.6"/><path d="M18 5a13 13 0 0 1 0 26z" fill="#4b465b"/><path d="m18 8 2.6 7.4 7.4 2.6-7.4 2.6L18 28l-2.6-7.4L8 18l7.4-2.6Z" fill="#fff7dc" stroke="#b8a373" stroke-width=".9"/><path d="M18 8v20l-2.6-7.4L8 18l7.4-2.6Z" fill="#a995c5" opacity=".55"/>'};
const roleShapes={
 fighter:'<path d="M9 30 26 7l4-1-1 5L12 32Z" fill="#d7a367" stroke="#845d42" stroke-width="1.7"/><path d="m7 7 11-4 6 7-4 10-9-3Z" fill="#c3cdd1" stroke="#6f8390" stroke-width="1.5"/><path d="m10 8 7-2" stroke="#fff7e8" stroke-width="2" stroke-linecap="round"/>',
 mage:'<path d="m10 31 13-20" stroke="#866849" stroke-width="4" stroke-linecap="round"/><path d="M22 3c6 0 11 5 9 11-1 5-9 8-14 4s-3-12 5-15Z" fill="#a3c6d2" stroke="#678a9a" stroke-width="1.6"/><path d="m23 6 2 5 5 2-5 2-2 5-2-5-5-2 5-2Z" fill="#fff4bc"/>',
 tank:'<path d="M18 4 30 9v9c0 7-5 11-12 15C11 29 6 25 6 18V9Z" fill="#d9b77e" stroke="#80613c" stroke-width="1.7"/><path d="M18 8 26 12v6c0 5-4 9-8 11-4-2-8-6-8-11v-6Z" fill="#8cab82" stroke="#f8e9c6" stroke-width="1.4"/>',
 heal:'<path d="M18 30C13 25 4 20 4 12c0-7 9-10 14-3 5-7 14-4 14 3 0 8-9 13-14 18Z" fill="#eab1a4" stroke="#a57467" stroke-width="1.6"/><path d="M18 12v12m-6-6h12" stroke="#fff5d5" stroke-width="3" stroke-linecap="round"/>',
 telekinetic:'<path d="M18 4 29 17 18 31 7 17Z" fill="#bcabd8" stroke="#8172a6" stroke-width="1.7"/><path d="m18 4 4 13-4 14-4-14Z" fill="#eee8f7"/><path d="M5 9c-5 7-3 18 5 23m21-23c5 7 3 18-5 23" fill="none" stroke="#b99acb" stroke-width="1.6" stroke-linecap="round"/>',
 support:'<path d="m18 3 4 10 11 1-8 8 2 11-9-5-9 5 2-11-8-8 11-1Z" fill="#eacb77" stroke="#a4894e" stroke-width="1.5" stroke-linejoin="round"/><circle cx="18" cy="19" r="4" fill="#fff5cc"/>',
 assassin:'<path d="m6 4 20 17-4 5L5 10Z M30 4 10 21l4 5L31 10Z" fill="#b8c7ce" stroke="#738797" stroke-width="1.5"/><path d="m5 24 7 7m3-12 5 5m11 0-7 7m-3-12-5 5" fill="none" stroke="#a67c51" stroke-width="3.3" stroke-linecap="round"/>',
 unknown:'<circle cx="18" cy="18" r="13" fill="#e6e1d2" stroke="#aaa491" stroke-width="1.6"/><path d="M13 13c0-7 12-7 12 0 0 4-7 4-7 9" fill="none" stroke="#8b8778" stroke-width="2.6" stroke-linecap="round"/><circle cx="18" cy="27" r="1.5" fill="#8b8778"/>'
};
const words={
 zh:['森林','水泽','火岩','天空','奇幻','圣族','战士','法师','坦克','治疗','念力','辅助','突袭刺客','职业未开放'],
 en:['Forest','Water marsh','Fire rock','Sky','Fantasy','Sacred','Warrior','Mage','Tank','Healer','Telekinetic','Support','Ambush assassin','Role not unlocked'],
 ja:['森林','水沢','火岩','天空','幻想','聖族','戦士','魔法使い','タンク','ヒーラー','念力','支援','奇襲アサシン','職業未開放'],
 ko:['숲','수역','화암','하늘','환상','성족','전사','마법사','탱커','치유','염력','지원','기습 암살자','직업 미개방']
};
const roles=['fighter','mage','tank','heal','telekinetic','support','assassin','unknown'];
function meta(id){
 const t=C?.specialSpecies(id)?'sacred':keys[C?.tribeIndex(id)];
 if(!t)return null;
 let role='unknown';if(id===32)role='assassin';else if(id===47)role='support';else if(C.combatReady(id)){
 const d=B?.roster?.find(d=>d.id===id&&!d.enemyOnly);
 if(d)role=id===28?'telekinetic':id===30?'support':d.ordinaryKind||d.role;
 }
 if(!roles.includes(role))role='unknown';
 return {tribe:t,role};
}
const selector='.card[data-id],.appearanceCard[data-appearance],.specialCreatureCard[data-special-id],.specialSpeciesPreview[data-special-id],.hero[data-id],.teamSetCandidate[data-creature],.tenEggResult[data-creature]';
const language=()=>((document.documentElement.lang||'en').split('-')[0]);
function apply(card){
 const id=Number(card.dataset.id||card.dataset.appearance||card.dataset.specialId||card.dataset.creature),m=meta(id);if(!m)return;
 const art=card.querySelector(':scope > .portrait,:scope > .specialPreviewArt,:scope > .teamSetCandidateArt,:scope > .tenBubble')||card;
 let el=art.querySelector(':scope > .petIdentityMarks');const l=language(),w=words[l]||words.en,signature=id+'-'+l;
 if(el?.dataset.signature===signature)return;
 if(!el){el=document.createElement('i');el.className='petIdentityMarks';art.append(el)}
 el.dataset.signature=signature;el.dataset.tribe=m.tribe;el.dataset.role=m.role;
 const svg=(shape,label,kind)=>'<i class="petIdentityMark '+kind+'" role="img" title="'+label+'" aria-label="'+label+'"><svg viewBox="0 0 36 36" aria-hidden="true" focusable="false">'+shape+'</svg></i>';
 el.innerHTML=svg(tribeShapes[m.tribe],w[keys.indexOf(m.tribe)],'tribe')+svg(roleShapes[m.role],w[roles.indexOf(m.role)+6],'job');
}
let scheduled=false;
function scan(){scheduled=false;document.querySelectorAll(selector).forEach(apply)}
function schedule(){if(!scheduled){scheduled=true;requestAnimationFrame(scan)}}
new MutationObserver(records=>{if(records.some(r=>r.type==='attributes'||[...r.addedNodes].some(n=>n.nodeType===1&&(n.matches?.(selector)||n.querySelector?.(selector)))))schedule()}).observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['lang']});
window.PetIdentityMarks={meta,scan};scan();
})();
;

;/* game-sfx-toggle.js */
(function(g){'use strict';
const KEY='city-sfx-enabled',labels={zh:['音效开启 · 点击关闭','音效关闭 · 点击开启'],en:['Sound effects on · tap to mute','Sound effects off · tap to enable'],ja:['効果音オン・タップでオフ','効果音オフ・タップでオン'],ko:['효과음 켜짐 · 눌러 끄기','효과음 꺼짐 · 눌러 켜기']};
const enableLabels={zh:'开启音效',en:'Enable sound',ja:'効果音オン',ko:'효과음 켜기'};
let button=null,pressedPending=false;
function enabled(){try{return localStorage.getItem(KEY)!=='0'}catch{return true}}
function lang(){return(document.documentElement.lang||'en').split('-')[0]}
function awaiting(){return enabled()&&g.Wind47SFX&&g.Wind47SFX.stats().contextState!=='running'}
function paint(){if(!button)return;const on=enabled(),pending=awaiting(),words=labels[lang()]||labels.en,label=enableLabels[lang()]||enableLabels.en;button.dataset.pending=String(!!pending);button.setAttribute('aria-pressed',String(on&&!pending));button.setAttribute('aria-label',pending||!on?label:words[0]);button.title=pending||!on?label:words[0];button.querySelector('.gameSfxHint').textContent=pending||!on?label:'';document.body.dataset.sfx=pending?'waiting':on?'enabled':'muted'}
function set(on){try{localStorage.setItem(KEY,on?'1':'0')}catch{}if(on)g.Wind47SFX?.unlock();paint();g.dispatchEvent(new CustomEvent('game-sfx-change',{detail:{enabled:enabled()}}));return enabled()}
function mount(){if(button)return;const music=document.getElementById('musicToggle'),skill=document.querySelector('.windSkillShell .top'),battle=document.getElementById('midControls');if(!music&&!skill&&!battle)return;button=document.createElement('button');button.id='gameSfxToggle';button.className='gameSfxToggle'+(skill?' gameSfxSkill':battle?' gameSfxBattle':'');button.type='button';button.innerHTML='<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false"><defs><linearGradient id="gameSfxGold" x1=".1" y1="0" x2=".8" y2="1"><stop stop-color="#fff8d8"/><stop offset=".4" stop-color="#f4d280"/><stop offset="1" stop-color="#a36a29"/></linearGradient></defs><path d="M6 17h9L26 8v32l-11-9H6z" fill="url(#gameSfxGold)" stroke="#78542b" stroke-width="2" stroke-linejoin="round"/><path d="M31 15q7 9 0 18M37 10q13 14 0 28" fill="none" stroke="#f6d78d" stroke-width="3" stroke-linecap="round"/><path d="M9 19h5l9-7" fill="none" stroke="#fff7d1" stroke-width="1.6" stroke-linecap="round"/><path class="gameSfxSlash" d="M8 8l32 32" fill="none" stroke="#a94f43" stroke-width="4" stroke-linecap="round"/></svg>';if(music)music.after(button);else if(skill)skill.append(button);else document.getElementById("speed").after(button);const hint=document.createElement('span');hint.className='gameSfxHint';button.append(hint);button.addEventListener('pointerdown',()=>{pressedPending=button.dataset.pending==='true'});button.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')pressedPending=button.dataset.pending==='true'});button.addEventListener('click',()=>{const activate=pressedPending||button.dataset.pending==='true'||!enabled();pressedPending=false;set(activate?true:false)});paint();new MutationObserver(paint).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();g.addEventListener('storage',e=>{if(e.key===KEY||e.key===null)paint()});g.addEventListener('focus',paint);g.addEventListener('game-sfx-context',paint);g.GameSFXPreference={enabled,set};})(window);
;