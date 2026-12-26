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