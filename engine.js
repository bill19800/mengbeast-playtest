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
