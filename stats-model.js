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
