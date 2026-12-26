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