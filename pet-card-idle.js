(function(){
'use strict';
const C=window.CityState,B=window.Battle;const motion=matchMedia('(prefers-reduced-motion: reduce)');
const selector='.rankedOwnedRoster > .card,.rankedOwnedRoster > .specialCreatureCard,.ownedPetDetail .petDetailCard';
const windSelector='#drawer .roster .card[data-id="47"],#drawer .appearanceCard[data-appearance="47"],#drawer .profileLarge[data-id="47"]';
const waveSelector='#drawer .roster .card[data-id="32"],#drawer .appearanceCard[data-appearance="32"],#drawer .profileLarge[data-id="32"]';
const waveForm=card=>Number(card.dataset.id||card.dataset.appearance)===32&&!!C.activePureForm(data,32,card.dataset.petKey||C.primaryIndividual(32));const observed=new Set(),visible=new Set(),live=new Map(),cache=new Map();
const labels={zh:['战队','当前参战'],en:['Team','In battle'],ja:['戦隊','戦闘中'],ko:['전투팀','참전 중']};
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
 const art=card.querySelector('.portrait');if(!art)return;let b=art.querySelector(':scope > .petTeamBadge');const speciesMode=opened==='codex'&&codexEntry==='tribes'&&!ownedOnly&&!!card.closest('#drawer'),id=Number(card.dataset.id),inTeam=!card.classList.contains('locked')&&(speciesMode?team.ids.has(id):team.keys.has(card.dataset.petKey));if(!inTeam){b?.remove();card.removeAttribute('data-team-member');return}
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
 const badges=document.querySelectorAll('#drawer:not([hidden])[data-panel=codex] .roster .card[data-id],.ownedPetDetail[open] .petDetailCard');if(badges.length){const team=currentTeam();for(const b of badges)badge(b,team)}for(const card of current){if(!observed.has(card)){card.dataset.idleMode="still";observed.add(card);observer.observe(card)}}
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
