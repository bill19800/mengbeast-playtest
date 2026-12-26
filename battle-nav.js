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
