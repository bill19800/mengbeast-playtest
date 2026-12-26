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
