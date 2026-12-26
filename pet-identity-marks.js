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