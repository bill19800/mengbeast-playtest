(()=>{'use strict';
const M=StatsLab,$=x=>document.getElementById(x),lang=localStorage.getItem('city-lang')||'en',li=Math.max(0,['zh','en','ja','ko'].indexOf(lang)),L=x=>x[li]??x[1],T=(z,e,j,k)=>L([z,e,j,k]);document.documentElement.lang=lang==='zh'?'zh-CN':lang;
const words={
 kicker:['五族 · 养成研究','FIVE TRIBES · BUILD LAB','五種族・育成研究','다섯 종족 · 육성 연구'],title:['职业与属性系统','Classes & Attributes','職業と属性システム','직업과 능력치 시스템'],intro:['六维属性、品质成长、自由加点、职业配合。每只萌兽都能发展成不同的打法。','Six attributes, quality, free allocation and tactical roles. Every creature can grow into a different playstyle.','6つの能力、品質、自由配分、職業連携。育て方で戦い方が変わります。','6가지 능력치, 품질, 자유 배분, 직업 연계. 육성에 따라 전투 방식이 달라집니다.'],
 draft:['V1 设计与试算 · 尚未改变实战规则','V1 design & calculator · not live combat values','V1 設計・試算（実戦数値は未変更）','V1 설계·시산 (실전 규칙 미변경)'],
 calcTitle:['自由加点实验室','Attribute build lab','能力配分ラボ','능력치 배분 연구실'],roleLabel:['选择角色','Creature','キャラクター','캐릭터'],qualityLabel:['品质','Quality','品質','품질'],levelLabel:['等级','Level','レベル','레벨'],
 totalLabel:['总点数','Total','総点数','총점'],fixedLabel:['固定点','Fixed','固定','고정'],freeLabel:['自由点','Free','自由','자유'],remainingLabel:['待分配','Unspent','未配分','미배분'],
 recommend:['职业推荐加点','Recommended build','推奨配分','직업 추천'],reset:['重置自由点','Reset free points','自由点リセット','자유 점수 초기화'],diminish:['自由点可以全投一个属性，但超过总点数35%后边际收益逐步降低。配点并非越集中越强，专精与生存之间需要取舍。','You can invest all free points in one attribute, but returns taper above 35% of your total budget. Specialization trades off against survivability.','一点集中も可能。総点数35%を超えると効果が段階的に低下し、特化と生存の選択が重要。','한 능력에 몰아줄 수 있지만 총점 35% 이상은 효율이 점차 감소합니다. 특화와 생존의 균형이 중요합니다.'],
 derivedTitle:['由六维推算的战斗数值','Derived combat stats','算出した戦闘数値','파생 전투 수치'],explain:['此处数值为设计试算，绿色变化相对未加自由点时。实战将另行校准；技能射程、伤害倍率、治疗目标和特效暂按现有设置。','Values are design estimates; green deltas compare against unspent points. Combat will be tuned separately. Existing skill ranges, effects and targets remain unchanged.','試算値。緑の差分は自由点未配分との比較。実戦は別途調整、現技能は変更しません。','설계 시산값. 초록 변화는 미배분 기준입니다. 실전은 별도 조정하며 기존 기술은 유지합니다.'],
 qualityTitle:['四档萌兽品质','Four creature qualities','4段階の品質','4단계 품질'],growthNote:['每升1级：3点按职业比例自动成长，2点由玩家自由加；品质差距只体现在初始点数，不随每一级复利放大。达到50级时普通345点，传说375点。','Each level adds 3 fixed role points and 2 free points. Quality affects starting points, not a compounding level multiplier. At level 50: common 345, legendary 375.','1レベルごとに職業固定3点＋自由2点。品質差は初期点のみで増幅しない。Lv50の普通345、伝説375。','레벨당 직업 고정 3점과 자유 2점. 품질 차이는 초기 점수에만 적용. 50레벨 일반 345, 전설 375.'],
 eggTitle:['三档蛋与兑换','Three egg tiers & exchange','3段階の卵と交換','3단계 알과 교환'],eggNote:['五族各有普通、精英、传说三档蛋。蛋的档次不等于萌兽进化形态。普通兑换积分和特殊积分独立于自由属性点；传说蛋只能使用特殊积分兑换，积分不自动互换。孵化概率如表；兑换价格另定。','Each tribe has common, elite and legendary eggs. Egg tier is separate from evolution. Exchange points and special tokens are separate from attribute points; legendary eggs require special tokens only. Hatch odds shown below; exchange prices are not set.','五種族それぞれ3種の卵。卵の等級と進化は別。交換点・特別点と能力点は別で、伝説の卵は特別点のみ。孵化確率は表を参照、価格は未定。','다섯 종족마다 세 등급의 알. 알과 진화 단계는 별개. 교환 점수·특별 점수·능력치 점수는 독립적이며 전설 알은 특별 점수로만 교환. 부화 확률은 아래와 같고 가격은 추후 결정.'],
 evoTitle:['进化与品质独立','Evolution is separate from quality','進化と品質は別','진화와 품질은 별개'],evoNote:['等级节点暂作样板：1 / 10 / 25 / 45级。每个品质都能进化到最终形态，进化主要解锁外形、技能变化和定位特色，不重复发放巨额属性点。','Proposed milestones: levels 1 / 10 / 25 / 45. All qualities can reach the final form. Evolution unlocks appearance, skill variations and role identity without duplicating huge stat rewards.','暫定レベル1/10/25/45。全品質が最終進化可能。外見・技・役割が変化、過大な点の重複は避ける。','제안 레벨 1/10/25/45. 모든 품질이 최종 진화 가능. 외형·기술·역할을 바꾸며 과도한 추가 점수는 피함.'],
 relationTitle:['职业之间的关系','Role relationships','職業の相性','직업 간 관계'],relationIntro:['职业不是另一套固定克制倍率。战士切后排，肉盾护队友，法师攻击防御薄弱处，治疗维持血量，辅助净化和保护；每种都能被反制。','Roles counter through tactics, not a second flat damage multiplier. Warriors pressure the backline, tanks protect, mages exploit weak magic resistance, healers sustain and supports cleanse or shield.','職業相性は戦術によるもの。戦士は後衛へ、盾役は守り、魔法使いは魔法耐性の弱点を狙い、回復・補助は継戦と浄化。','직업 상성은 고정 피해 배율이 아니라 전술에 따릅니다. 전사 돌진, 탱커 보호, 마법사 약점 공격, 치유·지원은 유지 및 정화.'],
 comboTitle:['森林系实战配合','Forest team combinations','森林系の連携','숲 종족 연계'],futureTitle:['新职业扩展','Future classes','今後の職業','향후 직업'],futureNote:['新职业只新增角色配点模板、资源类型、行为偏好和技能配置，不增加新的基础属性。远程物理职业不必与施法者使用同一种资源。','A new class adds a role template, resource type, behavior and skills, not a new base attribute. Ranged physical classes need not share caster resources.','新職業は配分・資源・AI・技を追加。基礎能力は増やさない。遠隔物理と魔法は資源を分けられる。','신규 직업은 배분·자원·행동·기술 설정만 추가. 기본 능력은 유지. 원거리 물리와 마법의 자원은 다를 수 있습니다.'],
 energyTitle:['精神与怒气：正式机制提案','Spirit & Rage: proposed rules','精神・怒り：正式ルール案','정신·분노 정식 규칙 제안'],
 spiritRule:['蓝色精神：远程施法职业上限随精神和意志增长，开战70%；每秒恢复，普通攻击命中额外回4点。技能扣除精神，足够且冷却结束才可放。','Blue Spirit: capacity scales with Spirit and Will; start at 70%. Regenerate each second; a landed basic attack adds 4. Skills require enough spirit and finished cooldown.','青い精神：精神・意志で上限が増え、開始70%。毎秒回復、通常命中+4。消費と冷却を満たすと発動。','파란 정신: 정신·의지로 최대치 증가, 시작 70%. 초당 회복, 기본 적중 +4. 자원과 재사용 조건 충족 시 발동.'],
 rageRule:['红色怒气：近战职业上限100，开战20。每秒+2，普攻命中战士+8、肉盾+7，实际受伤增加怒气（有上限）；大招消耗较多怒气。','Red Rage: melee max 100, start 20. +2 per second, landed basic attacks give warrior +8 or tank +7, health damage adds capped rage. Ultimates cost more.','赤い怒り：上限100、開始20。毎秒+2、通常命中で戦士+8・盾役+7。被ダメージで増加（上限あり）。大技の消費は多い。','빨간 분노: 최대 100, 시작 20. 초당 +2, 기본 적중 전사 +8·탱커 +7. 실제 피해로 제한된 분노 증가. 궁극기는 더 많이 소비.'],
 energyNote:['技能能量成本与冷却是两道门槛。普通攻击不消耗资源；空资源时仍能行动、进行普通攻击。实战蓝红条显示真实资源。','Energy and cooldown are separate gates. Basic attacks cost zero; empty resources never prevent walking or basic attacks. Live bars show actual combat resources.','資源と冷却の二条件。通常攻撃は無料。空でも移動・通常攻撃可。実戦バーは実際の資源。','자원과 재사용 대기시간은 별도 조건. 기본 공격 무소모, 자원이 없어도 이동·기본 공격 가능. 실전 자원 표시.'],
 costTitle:['角色技能消耗样板','Example skill costs','技の消費例','기술 소모 예시'],affinityTitle:['五族相克','Five-tribe affinity','五種族相克','다섯 종족 상성'],affinityNote:['建议克制时直接伤害＋12%，被克制时直接伤害－8%，无关系为原伤害。治疗、护盾、控制时间不加相克倍率。暂不更改当前游戏的伤害。','Suggested direct damage +12% when strong, −8% when weak, unchanged when neutral. Healing, shields and control durations are unaffected. Not live yet.','直接ダメージは有利+12%、不利−8%、中立は不変。回復・盾・妨害時間に倍率なし。暫定案。','직접 피해 상성 우위 +12%, 열세 −8%, 중립 동일. 치유·보호막·제어 시간은 적용 제외. 제안 수치.'],
 statusTitle:['技能关系与状态规则','Skill links & status rules','技の連携・状態ルール','기술 연계·상태 규칙'],balanceTitle:['5V5公平性与持续扩展','5v5 balance & extensibility','5対5の公平性・拡張','5대5 공정성·확장'],footer:['呆萌大陆 · 核心系统V1 · 模拟与实际配点分离','Mengbeast · V1 · sandbox and actual builds are separate','萌獣大陸・V1設計試算・実戦データは変更しない','멍수 대륙 · V1 설계 시산 · 실전 캐릭터 데이터 미변경']
};
for(const [id,x] of Object.entries(words))if($(id))$(id).textContent=L(x);
const tabs=[['build',['属性加点','Attributes','能力配分','능력치']],['growth',['品质与蛋','Growth & eggs','品質・卵','품질·알']],['relations',['职业配合','Roles','職業連携','직업 연계']],['skills',['技能机制','Skills','技のルール','기술 규칙']]];
for(const [id,name] of tabs){const b=document.createElement('button');b.textContent=L(name);b.dataset.tab=id;b.setAttribute('aria-selected',id==='build'?'true':'false');b.onclick=()=>{for(const p of $('tabs').children)p.setAttribute('aria-selected',String(p===b));for(const [i] of tabs)$(i).hidden=i!==id;window.scrollTo({top:0,behavior:'smooth'})};$('tabs').append(b)}
for(const r of M.roles){let opt=document.createElement('option');opt.value=r.id;opt.textContent='#'+r.id+' '+L(r.name)+' · '+L(r.role);$('role').append(opt);$('skillRole').append(opt.cloneNode(true))}
const C=CityState,KEY='mengbeast-city-v2-state',params=new URLSearchParams(location.search);
function loadData(){try{return C.normalize(JSON.parse(localStorage.getItem(KEY)||'null'))}catch{return C.fresh()}}
let data=loadData(),live=params.get('live')==='1'&&M.roles.some(v=>data.owned.includes(v.id)),r=M.roles.find(v=>v.id===Number(params.get('id'))&&(!live||data.owned.includes(v.id)))||M.roles.find(v=>!live||data.owned.includes(v.id))||M.roles[0],q=0,level=1,alloc=[0,0,0,0,0,0];
const readBuild=()=>{if(!live)return;const b=C.creatureBuild(data,r.id);q=b.quality;level=b.level;alloc=b.alloc.slice()};
readBuild();
$('role').value=r.id;
const liveText=()=>{document.title=live?T('萌兽实战加点','Live creature build','実戦能力配分','실전 능력 배분'):L(words.title);$('draft').textContent=live?T('实战生效 · 真实品质与等级','Live combat · saved quality and level','実戦反映・所持品質とレベル','실전 적용 · 실제 품질과 레벨'):T('模拟试算 · 不修改角色','Sandbox · does not modify creatures','試算のみ・キャラ変更なし','시산 · 캐릭터 미변경');$('calcTitle').textContent=live?T('我的萌兽 · 自由加点','My creature · attribute allocation','所持キャラ・能力配分','내 몬스터 · 능력 배분'):L(words.calcTitle);$('modeSwitch').textContent=live?T('切换到模拟试算','Switch to sandbox','試算に切替','시산으로 전환'):T('进入实战加点','Edit live build','実戦配分へ','실전 배분');$('saveBuild').hidden=!live;$('saveBuild').textContent=T('保存实战配点','Save build','実戦配分を保存','실전 배분 저장');$('level').disabled=live;$('levelNumber').disabled=live;for(const opt of $('role').options)opt.disabled=live&&!data.owned.includes(Number(opt.value));$('role').value=r.id;$('explain').textContent=live?T('保存后用于下一场战斗；等级通过通关经验成长，品质取自实际孵化。','Saved values apply to the next battle. Level and quality come from your creature.','保存後に次の戦闘へ。レベル・品質は所持キャラに準拠。','다음 전투에 저장값 적용. 레벨·품질은 실제 몬스터 기준.'):L(words.explain)};
$('modeSwitch').onclick=()=>{if(live){live=false;q=0;level=1;alloc=[0,0,0,0,0,0]}else{data=loadData();if(!M.roles.some(v=>data.owned.includes(v.id)))return;live=true;if(!data.owned.includes(r.id))r=M.roles.find(v=>data.owned.includes(v.id));readBuild()}$('saveNotice').textContent='';liveText();render()};
$('saveBuild').onclick=()=>{if(!live)return;const nd=loadData();if(!C.assignPoints(nd,r.id,alloc)){$('saveNotice').textContent=T('无法保存，请重新打开角色。','Unable to save. Reopen the creature.','保存できません。再表示してください。','저장 불가. 다시 여세요.');return}try{localStorage.setItem(KEY,JSON.stringify(nd));data=nd;$('saveNotice').textContent=T('已保存，下一场战斗生效。','Saved for the next battle.','保存済み・次の戦闘に反映。','저장 완료 · 다음 전투 적용.')}catch{$('saveNotice').textContent=T('保存失败','Save failed','保存失敗','저장 실패')}};

const pics=Object.fromEntries(M.roles.map(r=>[r.id,'assets/portraits/'+r.id+'.png?v=68']));
for(const v of M.qualities){const b=document.createElement('button');b.textContent=L(v.name);b.style.setProperty('--q',v.col);b.dataset.quality=v.id;b.onclick=()=>{if(live||(v.id<C.qualityMin(r.id)||v.id>C.qualityMax(r.id)))return;q=v.id;alloc=[0,0,0,0,0,0];render()};$('qualities').append(b)}
$('role').onchange=e=>{r=M.roles.find(x=>x.id===Number(e.target.value));alloc=[0,0,0,0,0,0];if(live)readBuild();else q=Math.max(C.qualityMin(r.id),Math.min(C.qualityMax(r.id),q));$('saveNotice').textContent='';render()};
function setLevel(n){if(live)return;level=Math.max(1,Math.min(50,Math.floor(Number(n))||1));let b=M.budget(q,level);if(alloc.reduce((a,b)=>a+b,0)>b.free)alloc=[0,0,0,0,0,0];render()}
$('level').oninput=e=>setLevel(e.target.value);$('levelNumber').onchange=e=>setLevel(e.target.value);
$('recommend').onclick=()=>{alloc=M.apportion(r.recommend,M.budget(q,level).free);render()};$('reset').onclick=()=>{alloc=[0,0,0,0,0,0];render()};
function pct(x){return (x*100).toFixed(1)+'%'}
function metric(label,val,delta){const div=document.createElement('div');div.className='metric';div.innerHTML='<span>'+label+'</span><b>'+val+'</b><small>'+(delta&&delta!=='0'?'＋'+delta:'&nbsp;')+'</small>';return div}
function render(){
 q=Math.max(C.qualityMin(r.id),Math.min(C.qualityMax(r.id),q));const f=live?C.activeForm(data,r.id):null,d=C.formStats(M.derive(r,q,level,alloc),f),base=C.formStats(M.derive(r,q,level),f);$('portrait').src=f?'assets/forms/25/front-idle.webp?v=85':pics[r.id];$('portrait').alt=L(r.name);$('idea').textContent=L(r.idea);$('level').value=level;$('levelNumber').value=level;
 for(const b of $('qualities').children){b.setAttribute('aria-pressed',String(Number(b.dataset.quality)===q));b.disabled=live||(Number(b.dataset.quality)<C.qualityMin(r.id)||Number(b.dataset.quality)>C.qualityMax(r.id))}
 for(const k of ['total','fixed','free','remaining'])$(k).textContent=d[k];
 $('attrRows').replaceChildren(...M.attrs.map((a,i)=>{let row=document.createElement('div');row.className='attribute';let ratio=Math.min(100,d.raw[i]/d.total*100),added=d.raw[i]?d.alloc[i]/d.raw[i]*100:0;
 row.innerHTML='<div><div class="attrName">'+a.icon+' '+L(a.name)+'</div><div class="attrText">'+L(a.desc)+'</div><div class="attrBar"><i style="width:'+ratio+'%"><b style="width:'+added+'%"></b></i></div></div><div class="stepper"><button aria-label="'+L(a.name)+' −" '+(alloc[i]===0?'disabled':'')+'>−</button><div><strong>'+d.raw[i]+'</strong><small>'+d.fix[i]+' + '+d.alloc[i]+'</small></div><button aria-label="'+L(a.name)+' +" '+(d.remaining===0?'disabled':'')+'>＋</button></div>';
 const [minus,plus]=row.querySelectorAll('button');minus.onclick=()=>{if(alloc[i]>0){alloc[i]--;render()}};plus.onclick=()=>{if(d.remaining>0){alloc[i]++;render()}};return row}));
 let a=(v,b)=>Math.max(0,Math.round((v-b)*10)/10).toString(),pp=(v,b)=>{let n=Math.max(0,(v-b)*100);return n<.05?'0':n.toFixed(1)+'pp'};
 $('derived').replaceChildren(
 metric(T('生命值','HP','HP','체력'),d.hp,a(d.hp,base.hp)),
 metric(T('物理攻击','Physical ATK','物理攻撃','물리 공격'),d.patk,a(d.patk,base.patk)),
 metric(T('法术威力','Magic power','魔法威力','마법 위력'),d.matk,a(d.matk,base.matk)),
 metric(T('治疗威力','Healing power','回復威力','치유 위력'),d.heal,a(d.heal,base.heal)),
 metric(T('物理减伤','Physical resist','物理軽減','물리 저항'),pct(d.pdr),pp(d.pdr,base.pdr)),
 metric(T('法术减伤','Magic resist','魔法軽減','마법 저항'),pct(d.mdr),pp(d.mdr,base.mdr)),
 metric(T('抗控制','CC resist','妨害耐性','제어 저항'),pct(d.cc),pp(d.cc,base.cc)),
 metric(T('闪避','Evasion','回避','회피'),pct(d.evade),pp(d.evade,base.evade)),
 metric(T('移动速度','Movement','移動','이동'),pct(d.movement),pp(d.movement,base.movement)),
 metric(T('普攻速度','Basic attack speed','通常攻撃速度','기본 공격 속도'),pct(d.attackSpeed),pp(d.attackSpeed,base.attackSpeed))
 );
 const blue=r.energy==='spirit',label=blue?T('精神','Spirit','精神','정신'):T('怒气','Rage','怒り','분노');
 $('resource').style.background=blue?'#e3eef5':'#f3dfd2';
 $('resource').innerHTML='<b>'+label+': '+d.resourceStart+' / '+d.resourceMax+'</b> · '+(blue?T('每秒恢复','Regen/sec','毎秒回復','초당 회복')+' '+d.regen:T('每秒基础＋2','Base +2/sec','毎秒+2','초당 +2'))+'<div class="track"><i style="width:'+Math.round(100*d.resourceStart/d.resourceMax)+'%;background:'+(blue?'#569edc':'#c34743')+'"></i></div>';
}
liveText();render();
for(const v of M.qualities){let e=document.createElement('div');e.style.setProperty('--q',v.col);e.innerHTML='<div><strong>'+L(v.name)+'</strong><br><small>'+v.fixed+' '+T('固定','fixed','固定','고정')+' + '+v.free+' '+T('自由','free','自由','자유')+'</small></div><b>'+(v.fixed+v.free)+'</b>';$('qualityTable').append(e)}
const eggs=[
 ['🥚',['普通蛋','Common egg','普通の卵','일반 알'],['80% 普通 / 20% 优秀','80% Common / 20% Fine','普通80% / 優秀20%','일반 80% / 우수 20%'],['普通兑换积分','Regular exchange points','通常交換点','일반 교환 점수']],
 ['◇',['精英蛋','Elite egg','精鋭の卵','정예 알'],['90% 精英 / 10% 传说','90% Elite / 10% Legendary','精鋭90% / 伝説10%','정예 90% / 전설 10%'],['普通兑换积分','Regular exchange points','通常交換点','일반 교환 점수']],
 ['✧',['传说蛋','Legendary egg','伝説の卵','전설 알'],['保证传说萌兽','Guaranteed legendary','伝説保証','전설 보장'],['仅特殊积分 · 不可普通兑换','Special tokens only','特別点のみ','특별 점수만']]
];for(const egg of eggs){let x=document.createElement('div');x.innerHTML='<span class="egg">'+egg[0]+'</span><div style="flex:1"><b>'+L(egg[1])+'</b><br><small>'+L(egg[2])+'</small></div><span class="tag">'+L(egg[3])+'</span>';$('eggList').append(x)}
for(const [n,name] of [[1,['初始形态','First form','初期形態','초기 형태']],[10,['第二形态','Second form','第二形態','두 번째 형태']],[25,['第三形态','Third form','第三形態','세 번째 형태']],[45,['最终形态','Final form','最終形態','최종 형태']]]){let e=document.createElement('div');e.innerHTML='<strong>Lv '+n+'</strong><span>'+L(name)+'</span>';$('evoList').append(e)}
function rules(target,items){for(const item of items){const e=document.createElement('div');e.className='cardRule';e.innerHTML='<strong>'+L(item[0])+'</strong>'+L(item[1]);$(target).append(e)}}
rules('roleLinks',[
 [['战士 → 远程','Warrior → Ranged','戦士 → 後衛','전사 → 원거리'],['追击、突进，切入后排；但会被坦克拦截、嘲讽或控制打断。','Charge into the backline, but tanks and control can interrupt.','後衛へ突進するが盾役・妨害で阻止される。','후열로 돌진하지만 탱커·제어에 막힐 수 있다.']],
 [['肉盾 → 战士、刺客','Tank → Warriors, assassins','盾役 → 戦士・暗殺者','탱커 → 전사·암살자'],['保护后排，吸引敌人；怕高精神法术和破盾、持续伤害。','Protect the backline and attract enemies; vulnerable to strong magic, shield-breaking and damage over time.','後衛を守るが強力な魔法・盾破壊・継続ダメージに弱い。','후열을 보호하지만 강한 마법·보호막 파괴·지속 피해에 약하다.']],
 [['法师 → 低意志群体','Mage → Low-will groups','魔法使い → 低意志集団','마법사 → 낮은 의지 집단'],['擅长区域伤害和控制，被近战贴身时适当后撤。','Area damage and control; retreat from melee when threatened.','範囲攻撃・制御、近接脅威時は後退。','광역 피해·제어, 근접 위협 시 후퇴.']],
 [['治疗与辅助','Healers & supports','回復・補助','치유·지원'],['治疗负责维持生命；辅助防护、净化、扭转节奏。治疗不是纯站桩也不应一直乱跑。','Healers restore health; supports shield, cleanse and change the tempo. Neither should run aimlessly.','回復は生命維持、補助は盾・浄化・流れの転換。無意味に走り回らない。','치유는 생명 유지, 지원은 보호막·정화·전투 흐름 변경. 불필요하게 이동하지 않는다.']]
]);
rules('combos',[
 [['29护林之丝 → 26巨木震地','29 Forest Silk → 26 Timber Quake','29 守林の糸 → 26 巨木震地','29 숲 수호 실 → 26 거목 지진'],['29拉近三个敌人但不束缚。26可趁敌人聚集重击，25藤蔓可控制逃离者。','Pull up to three foes without rooting. 26 capitalizes on the cluster; 25 can catch escaping targets.','最大3体を引き寄せ、26が範囲攻撃、25が逃げる敵を拘束。','최대 3명 끌기, 26 광역 공격, 25 도주 적 속박.']],
 [['30金叶庇护 → 27花绒治疗','30 Golden Leaf Guard → 27 Bloom Heal','30 金葉の加護 → 27 花の回復','30 황금 잎 보호 → 27 꽃솜 치유'],['30先保护低血量队友，27再恢复生命。净露花粉可以解除藤蔓等控制。','30 shields the endangered ally; 27 heals. Cleansing Dew can remove vine roots.','30が低HPの仲間を盾で守り、27が回復。清露で蔓などを解除。','30이 보호막, 27이 치유. 정화 이슬로 덩굴 해제.']],
 [['28叶手压顶：强但有风险','28 Leaf Palm: risk and reward','28 葉の掌撃：リスク','28 잎 손바닥 강타: 위험과 보상'],['敌我不分。对敌人聚集、友军较少的区域释放最有价值；队友被敌人围住时反而需谨慎。','Friendly fire applies. Prefer enemy clusters with few allies; avoid crushing teammates.','敵味方を問わない。味方の少ない敵集団を狙う。','아군도 피해. 아군이 적은 적 밀집 지역을 선호.']]
]);
rules('future',[
 [['刺客 · 力量/敏捷','Assassin · STR/AGI','暗殺者・力/敏捷','암살자 · 힘/민첩'],['近战切后排，短爆发，低体质和防御。红怒气。','Backline burst; low VIT and DEF. Rage.','後衛奇襲、低体質・防御。怒り。','후열 기습, 낮은 체력·방어. 분노.']],
 [['弓手 · 敏捷/力量','Archer · AGI/STR','弓手・敏捷/力','궁수 · 민첩/힘'],['远程物理输出，依靠射程和走位，遇突进需要保护。物理资源可沿用怒气。','Ranged physical damage; vulnerable to dives. May use rage.','遠隔物理。突進対策が必要。怒りを使用可能。','원거리 물리 피해, 돌진에 취약. 분노 사용 가능.']],
 [['控制师 · 精神/意志','Controller · SPI/WIL','制御師・精神/意志','제어사 · 정신/의지'],['擅长限制敌人移动与行动，伤害较低。蓝精神。','Restricts movement and actions; lower damage. Spirit.','移動・行動制限、低火力。精神。','이동·행동 제어, 낮은 피해. 정신.']],
 [['召唤师 · 精神/体质','Summoner · SPI/VIT','召喚師・精神/体質','소환사 · 정신/체력'],['召唤物有独立数量上限、持续时间和继承属性规则，不能无限召唤。蓝精神。','Summons have caps, lifetimes and defined inherited stats. Spirit.','召喚数・時間・継承能力に上限。精神。','소환 수·지속시간·계승 능력치 제한. 정신.']]
]);
if(params.get('id')&&M.roles.some(v=>v.id===Number(params.get('id'))))$('skillRole').value=params.get('id');
function costs(){let r=M.roles.find(r=>r.id===Number($('skillRole').value))||M.roles[0];$('costs').replaceChildren(...r.skills.map(a=>{let row=document.createElement('div');row.className='costRow';row.innerHTML='<b>'+a[li]+'</b><span>'+a[4]+' '+(r.energy==='rage'?T('怒气','rage','怒り','분노'):T('精神','spirit','精神','정신'))+'</span><span>'+(a[5]?a[5]+'s':'Basic')+'</span>';return row}))}
$('skillRole').onchange=costs;costs();
const cycle=[['💧','水泽','Water','水','물'],['🔥','火岩','Fire & Rock','火岩','불·암석'],['🍃','森林·木','Forest · Wood','森林・木','숲·목'],['🔮','奇幻','Fantasy','幻','환상'],['🌪','天空','Sky','天空','하늘']];
$('cycle').className='cycle';for(let i=0;i<cycle.length;i++){let z=cycle[i];let n=document.createElement('span');n.textContent=z[0]+' '+z[li+1];$('cycle').append(n);let a=document.createElement('i');a.textContent='→';$('cycle').append(a)}let loop=document.createElement('span');loop.textContent=cycle[0][0]+' '+cycle[0][li+1];$('cycle').append(loop);
rules('statusRules',[
 [['束缚、眩晕与嘲讽','Root, stun & taunt','拘束・気絶・挑発','속박·기절·도발'],['束缚限制移动，不等同眩晕。嘲讽改变目标但不束缚。同类硬控短时间重复命中逐步递减，防止无限控。','Root restricts movement; stun stops actions. Taunt changes target without rooting. Repeated hard controls diminish to prevent permanent locks.','拘束は移動のみ、気絶は行動停止、挑発は対象変更。同種の連続妨害は減衰。','속박은 이동, 기절은 행동 제한. 도발은 대상을 변경. 반복 강제 제어는 점감.']],
 [['护盾、治疗、净化','Shield, heal & cleanse','盾・回復・浄化','보호막·치유·정화'],['盾先承担伤害，治疗只恢复实际损失生命。同类护盾取强者，不无限叠加；净化移除允许净化的异常。','Shields absorb first; healing restores lost HP. Same-type shields do not stack indefinitely; cleanse removes eligible debuffs.','盾が先に吸収。回復は失ったHPのみ。同種盾は無限重複不可、浄化可能な状態を解除。','보호막 우선 흡수, 치유는 실제 잃은 체력만. 동종 보호막 무한 중첩 방지, 정화 가능한 상태 해제.']],
 [['技能统一配置','Data-driven skills','統一技データ','통합 기술 설정'],['每个技能定义目标、范围、冷却、消耗、伤害/治疗类型、状态、持续时间、是否敌我不分、动画与音效。新角色直接复用通用规则。','Each skill defines target, range, cooldown, cost, damage/heal type, status, duration, friendly-fire policy, animation and sound.','各技に対象・範囲・冷却・資源・効果・時間・味方判定・演出を設定。','각 기술에 대상·범위·재사용·소모·효과·지속·아군 피해·연출 정의.']]
]);
rules('balanceRules',[
 [['不要只比战力数字','Power is not the only metric','戦力値だけではない','전투력 숫자가 전부가 아님'],['品质高有优势，但职业组合、阵型、技能联动、属性分配都能改变胜负。初期按12%相克测试，不叠加职业固定伤害倍数。','Higher quality helps, but lineup, placement, combos and build matter. Test mild affinity without stacking a role damage multiplier.','高品質は有利だが編成・配置・連携・能力配分も重要。職業の固定倍率は重ねない。','고품질은 유리하지만 조합·배치·연계·배분도 중요. 직업 고정 배율은 중첩하지 않음.']],
 [['防止无敌组合','Prevent invincible builds','無敵の編成を防ぐ','무적 조합 방지'],['设闪避、减伤、抗控上限；治疗资源有限、护盾不无限叠加。竞技平衡测试覆盖同级同品质、混合品质、单种族与混搭，以及极端加点。','Cap dodge, mitigation and crowd-control resistance; healing has limited resources and shields cannot stack forever. Test equal levels, mixed qualities and extreme builds.','回避・軽減・耐性に上限、資源有限。等級混合や極端配分もテスト。','회피·감소·저항 상한, 자원 제한. 동일 레벨·혼합 품질·극단 배분 테스트.']],
 [['公平养成与稀有蛋','Fair growth & rare eggs','公平な育成と希少卵','공정한 육성과 희귀 알'],['属性点与蛋兑换积分分开。普通和精英蛋用普通积分，传说蛋只能用特殊积分；建议特殊积分来自高难挑战、成就与赛季奖励。','Attribute points are distinct from egg exchange points. Legendary eggs require special points from challenges, achievements or seasons.','能力点と交換点は別。伝説卵は高難度・実績・シーズンの特別点のみ。','능력치와 알 교환 점수 별도. 전설 알은 고난도·업적·시즌 특별 점수만.']]
]);
})();
