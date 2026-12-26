(function(){'use strict';
const page=$('journeyPage'),arena=$('journeyArena'),nodes=$('journeyNodes');
let active=false,selected=1,isFighting=false,showedReward='',battleFrame=null;
const BATTLE_URL='battle.html?v=86-crystal-roots';
const RETURN_KEY='starseed.journey.returnStage',ROUND_KEY='starseed.journey.returnRound';
// Appearance only; battle composition remains controlled by the original combat system.
const roundWords={en:['Round','Total'],zh:['轮','累计'],ja:['周目','累計'],ko:['회차','누적']};
const roundLabel=()=>lang==='zh'?'第'+C.journeyRound(data)+'轮':(roundWords[lang]||roundWords.en)[0]+' '+C.journeyRound(data);
const points=[[51,70.8],[46,67.8],[42,64.8],[55,62.6],[64,59.9],[57,57.2],[43,55.1],[30,52.6],[24,49.9],[37,47.8],[54,45.5],[65,42.3],[59,38.7],[43,36.1],[37,33.5],[49,31.3],[64,28.6],[55,25.2],[38,22.1],[53,18.8]];
const L={
en:{back:'‹ City',title:'Wandering',chapter:'Leafwood valley · Chapter 1',stage:'Stage',boss:'Guardian',challenge:'Challenge',cleared:'Cleared',locked:'Locked',current:'Current',allDone:'Chapter complete',idle:'Idle exploration',idleOn:'Idle exploration running',idleOff:'Idle exploration off',battle:'Battle preview',fighting:'Fighting…',victory:'Victory',xp:'XP',bonus:'Guardian bonus',reward:'Reward',replay:'Replay'},
zh:{back:'‹ 主城',title:'游离',chapter:'卷叶山谷 · 第一章',stage:'第',boss:'守关',challenge:'挑战',cleared:'已通关',locked:'未解锁',current:'当前',allDone:'第一章完成',idle:'挂机探索',idleOn:'挂机探索中',idleOff:'挂机未开启',battle:'战斗预览',fighting:'战斗中…',victory:'胜利',xp:'经验',bonus:'守关奖励',reward:'奖励',replay:'再次挑战'},
ja:{back:'‹ 街',title:'放浪',chapter:'巻葉の谷 · 第1章',stage:'ステージ',boss:'守護者',challenge:'挑戦',cleared:'クリア',locked:'未解放',current:'現在',allDone:'章をクリア',idle:'放置探索',idleOn:'放置探索中',idleOff:'放置探索停止中',battle:'戦闘プレビュー',fighting:'戦闘中…',victory:'勝利',xp:'経験値',bonus:'守護報酬',reward:'報酬',replay:'再挑戦'},
ko:{back:'‹ 도시',title:'방랑',chapter:'잎사귀 계곡 · 제1장',stage:'스테이지',boss:'수호자',challenge:'도전',cleared:'완료',locked:'잠김',current:'현재',allDone:'챕터 완료',idle:'자동 탐험',idleOn:'자동 탐험 중',idleOff:'자동 탐험 꺼짐',battle:'전투 미리보기',fighting:'전투 중…',victory:'승리',xp:'경험치',bonus:'수호 보상',reward:'보상',replay:'재도전'}
};
const J=k=>L[lang]?.[k]||L.en[k],stageLabel=n=>lang==='zh'?J('stage')+n+'关':J('stage')+' '+n;

/* World overview: the forest journey is the currently implemented battlefield.
   The other four birthlands are clearly marked as preview-only terrain, never clickable battle entries. */
const worldMapWords={
 zh:{title:'五界地图',current:'当前世界',currentArea:'卷叶森林 · 卷叶山谷',coming:'地形预览 · 战场未开放',note:'当前可挑战卷叶森林；其他四界是已规划的出生地域地形预览，尚未开放战场切换。',close:'返回战场',regions:[['森林系 · 木','卷叶森林'],['水泽系','泡泡水泽'],['火岩系','暖石火山'],['天空系','云朵天境'],['奇幻系','梦幻花谷']]},
 en:{title:'Five Worlds Map',current:'Current world',currentArea:'Leafwood Forest · Leafwood Valley',coming:'Terrain preview · Battlefield not open',note:'Leafwood Forest is the playable journey. The four other birthlands are terrain previews; battlefield travel is not open yet.',close:'Back to battlefield',regions:[['Forest · Wood','Leafwood Forest'],['Water','Bubble Marsh'],['Fire & Rock','Warmstone Volcano'],['Sky','Cloud Realm'],['Fantasy','Dreamflower Valley']]},
 ja:{title:'五界の地図',current:'現在の世界',currentArea:'巻葉の森・巻葉の谷',coming:'地形プレビュー・戦場未解放',note:'現在は巻葉の森で挑戦できます。他の4つの出身地は地形プレビューで、戦場への移動は未解放です。',close:'戦場へ戻る',regions:[['森林・木','巻葉の森'],['水辺','泡の湿地'],['火岩','温石火山'],['天空','雲の天境'],['幻想','夢花の谷']]},
 ko:{title:'다섯 세계 지도',current:'현재 세계',currentArea:'말린잎 숲 · 말린잎 골짜기',coming:'지형 미리보기 · 전장 미개방',note:'현재 말린잎 숲에서 도전할 수 있습니다. 나머지 네 출신 지역은 지형 미리보기이며 전장 이동은 아직 열리지 않았습니다.',close:'전장으로 돌아가기',regions:[['숲 · 나무','말린잎 숲'],['물','거품 습지'],['불바위','따뜻한돌 화산'],['하늘','구름 천경'],['환상','꿈꽃 골짜기']]}
};
const worldMapW=()=>worldMapWords[lang]||worldMapWords.en;
const worldMapButton=document.createElement('button');worldMapButton.type='button';worldMapButton.id='journeyResources';worldMapButton.className='journeyWorldMapButton';worldMapButton.setAttribute('aria-haspopup','dialog');
const worldMapIcon=document.createElement('img');worldMapIcon.src='assets/journey/world-globe.svg?v=78-worldmap';worldMapIcon.alt='';worldMapIcon.draggable=false;worldMapButton.append(worldMapIcon);
$('journeyResources').replaceWith(worldMapButton);
const worldMapDialog=document.createElement('dialog');worldMapDialog.id='journeyWorldMapDialog';worldMapDialog.setAttribute('aria-labelledby','worldMapTitle');
worldMapDialog.innerHTML='<header class="worldMapHead"><div><h2 id="worldMapTitle"></h2><p id="worldMapCurrent"></p></div><button type="button" id="worldMapX" aria-label="Close">×</button></header><div class="worldMapHero"><img src="assets/journey/world-globe.svg?v=78-worldmap" alt="" draggable="false"></div><div id="worldMapRegions"></div><p id="worldMapNote"></p><button type="button" class="action secondary" id="worldMapClose"></button>';
document.body.append(worldMapDialog);
const worldRegions=['forest','water','fire','sky','fantasy'];
function updateWorldMap(){
 const w=worldMapW();worldMapButton.title=w.title;worldMapButton.setAttribute('aria-label',w.title+' · '+w.currentArea);
 if(!worldMapDialog.open)return;
 $('worldMapTitle').textContent=w.title;$('worldMapCurrent').textContent='✦ '+w.current+'：'+w.currentArea;$('worldMapNote').textContent=w.note;$('worldMapClose').textContent=w.close;$('worldMapX').setAttribute('aria-label',w.close);
 $('worldMapRegions').replaceChildren(...worldRegions.map((key,i)=>{
  const item=document.createElement('article');item.className='worldRegion';item.dataset.region=key;item.dataset.current=String(i===0);
  const im=document.createElement('img');im.src='assets/journey/'+(i===0?'forest-trail.png':'world-'+key+'.svg?v=78-worldmap');im.alt='';im.draggable=false;
  const heading=document.createElement('strong');heading.textContent=w.regions[i][1];const tribe=document.createElement('small');tribe.textContent=w.regions[i][0];const badge=document.createElement('b');badge.textContent=i===0?'✦ '+w.current:w.coming;item.append(im,heading,tribe,badge);return item;
 }));
}
function openWorldMap(){
 if(!active||isFighting)return;
 if(autoMode)stopAuto(); // Prevent a queued automatic challenge from starting behind the modal.
 if(!worldMapDialog.open)worldMapDialog.showModal();updateWorldMap();$('worldMapX').focus();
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
function autoUI(){const b=$('jAutoChallenge');if(b){b.textContent=AW(autoMode?'stop':'start');b.setAttribute('aria-pressed',String(autoMode));b.classList.toggle('auto-running',autoMode);b.disabled=isFighting&&!autoMode}if(autoStopButton)autoStopButton.textContent=AW('stop');page.dataset.autoChallenge=String(autoMode)}
function clearAutoPoll(){if(autoPoll){clearInterval(autoPoll);autoPoll=0}if(autoNext){clearTimeout(autoNext);autoNext=0}if(autoStopButton){autoStopButton.remove();autoStopButton=null}}
function stopAuto(){autoMode=false;clearAutoPoll();autoUI();if(active&&!isFighting)refreshStats()}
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
   if(s.ready&&!started){started=true;const go=frame.contentDocument?.getElementById('go');if(go&&!go.disabled)go.click();else{started=false}}
   if(Date.now()-begin>60000){stopAuto()}
  }else if(s.phase==='done'){
   clearInterval(autoPoll);autoPoll=0;
   if(s.winner!==0){stopAuto();return}
   autoNext=setTimeout(()=>{autoNext=0;if(autoMode&&battleFrame===frame)returnFromBattle(true,s.winner)},2350);
  }
 },200);
}
function toggleAuto(){if(autoMode){stopAuto();return}if(!active||isFighting)return;autoMode=true;selected=data.stageCleared+1;autoUI();fight()}

function open(){window.BattlePacks?.warm(true,true);active=true;selected=data.stageCleared+1;save();page.hidden=false;page.dataset.active='true';document.body.dataset.journey='open';render();$('journeyBack').focus()}
function leave(){if(worldMapDialog.open)worldMapDialog.close();stopAuto();window.RootIdlePreview?.stop();window.Mage25?.stopPreview();active=false;page.hidden=true;page.dataset.active='false';document.body.dataset.journey='closed';$('view').focus()}
function drawNodes(){const current=data.stageCleared+1,portraits=C.journeyPortraits(C.journeyRound(data));$('routeLine').setAttribute('points',points.map(p=>p.join(',')).join(' '));
 nodes.replaceChildren(...points.map((pt,i)=>{const n=i+1,cleared=n<=data.stageCleared,avail=n<=current,boss=n%5===0,b=document.createElement('button');if(cleared)return null;b.type='button';b.className='stageNode'+(boss?' boss':'')+(cleared?' passed':n===current?' current':'')+(n===selected?' selected':'');b.style.left=pt[0]+'%';b.style.top=pt[1]+'%';b.dataset.stage=n;b.disabled=!avail||isFighting;b.setAttribute('aria-label',stageLabel(n)+' · '+J(cleared?'cleared':avail?'current':'locked')+(boss?' · '+J('boss'):''));const image=document.createElement('img');image.className='stagePortrait';image.src='assets/portraits/'+portraits[i]+'.png';image.alt='';image.draggable=false;image.setAttribute('aria-hidden','true');b.append(image);b.onclick=()=>{selected=n;showedReward='';render()};return b}).filter(Boolean));
}

const playerMarker=document.createElement('div');playerMarker.id='journeyPlayerMarker';playerMarker.hidden=true;playerMarker.setAttribute('role','img');
const playerMarkerImage=document.createElement('img');playerMarkerImage.draggable=false;playerMarkerImage.alt='';playerMarker.append(playerMarkerImage);$('journeyMap').append(playerMarker);
function syncPlayerMarker(){
 const id=data.owned.includes(data.appearance)?data.appearance:data.owned[0],cleared=Math.max(0,Math.min(20,data.stageCleared));
 if(!id||(!cleared&&!C.journeyTotal(data))){playerMarker.hidden=true;return}
 const p=cleared?points[cleared-1]:[51,74.4];
 if(playerMarker.dataset.creature!==String(id)){playerMarker.dataset.creature=String(id);playerMarkerImage.src='assets/portraits/'+id+'.png?v=68'}
 playerMarker.dataset.stage=String(cleared);playerMarker.dataset.round=String(C.journeyRound(data));
 playerMarker.setAttribute('aria-label',creatureName(id)+(cleared?' · '+stageLabel(cleared):''));
 playerMarker.style.left=p[0]+'%';playerMarker.style.top=p[1]+'%';playerMarker.hidden=false;
}

function syncRepresentative(){const id=data.owned.includes(data.appearance)?data.appearance:data.owned[0],a=$("jAlly1");if(!a||a.hidden||!id)return;if(a.dataset.creature!==String(id)){window.RootIdlePreview?.stop();window.Mage25?.stopPreview();a.dataset.creature=String(id);a.src="assets/portraits/"+id+".png?v=68";a.alt=creatureName(id);a.setAttribute("aria-label",creatureName(id))}}

/* Compact live accounting plus a native, dismissible result card. */
const harvestWords={
 en:{live:'This session',last:'Last harvest',title:'Idle harvest',credited:'Already added to your account',xp:'Experience',coins:'Gold · Leaves',weapons:'Loot',done:'Done'},
 zh:{live:'本轮实时收获',last:'上次挂机收获',title:'挂机收获',credited:'以下收获已自动到账',xp:'经验',coins:'金币 · 星叶',weapons:'掉落物品',done:'完成'},
 ja:{live:'今回の収穫',last:'前回の収穫',title:'放置探索の収穫',credited:'報酬はすでに加算済みです',xp:'経験値',coins:'ゴールド · 星葉',weapons:'獲得アイテム',done:'完了'},
 ko:{live:'이번 탐험 수확',last:'지난 탐험 수확',title:'자동 탐험 수확',credited:'아래 보상은 이미 지급되었습니다',xp:'경험치',coins:'골드 · 별잎',weapons:'획득 아이템',done:'완료'}
};
const HW=()=>harvestWords[lang]||harvestWords.en;
const harvestSummary=document.createElement('div');harvestSummary.id='jHarvestSummary';harvestSummary.hidden=true;
harvestSummary.innerHTML='<span id="jHarvestTitle"></span><span class="harvest-live-values"><span id="jHarvestXP"></span><span id="jHarvestCoins"></span><span id="jHarvestWeapons" hidden></span></span><button id="jHarvestLast" type="button" hidden></button>';
$('journeyControls').insertBefore(harvestSummary,$('journeyActions'));
const harvestDialog=document.createElement('dialog');harvestDialog.id='idleHarvestDialog';harvestDialog.setAttribute('aria-labelledby','harvestDialogTitle');
harvestDialog.innerHTML='<div class="harvest-banner"><div class="harvest-emblem" aria-hidden="true">✿</div><h2 id="harvestDialogTitle"></h2><p id="harvestCredited"></p></div><div class="harvest-details"><div class="harvest-reward xp"><span class="harvest-icon" aria-hidden="true">✦</span><span><small id="harvestXPLabel"></small><strong id="harvestXPValue"></strong></span></div><div class="harvest-reward coins"><span class="harvest-icon" aria-hidden="true">✿</span><span><small id="harvestCoinsLabel"></small><strong id="harvestCoinsValue"></strong></span></div></div><section id="harvestItemSection" hidden><h3 id="harvestItemsLabel"></h3><ul id="harvestItems"></ul></section><button type="button" id="harvestDone" class="action"></button>';
document.body.append(harvestDialog);
const countDrops=h=>h.items.reduce((n,i)=>n+i.count,0);
function refreshHarvest(){
 const h=C.idleHarvestReport(data),w=HW();
 harvestSummary.hidden=!h; if(!h)return;
 const live=!!data.idleSince,count=countDrops(h);
 harvestSummary.classList.toggle('active',live);
 $('jHarvestTitle').textContent=live?w.live:w.last;
 $('jHarvestXP').textContent='✦ '+w.xp+' +'+h.xp;
 $('jHarvestCoins').textContent='✿ '+w.coins+' +'+h.coins;
 $('jHarvestWeapons').hidden=!count;$('jHarvestWeapons').textContent=count?w.weapons+' ×'+count:'';
 $('jHarvestLast').hidden=live;$('jHarvestLast').textContent='›';$('jHarvestLast').setAttribute('aria-label',w.last);
}
function showHarvest(h=C.idleHarvestReport(data)){
 if(!h||!h.endedAt)return;
 const w=HW();
 $('harvestDialogTitle').textContent=w.title;$('harvestCredited').textContent=w.credited;
 $('harvestXPLabel').textContent=w.xp;$('harvestXPValue').textContent='+'+h.xp;
 $('harvestCoinsLabel').textContent=w.coins;$('harvestCoinsValue').textContent='+'+h.coins;
 $('harvestItemsLabel').textContent=w.weapons;$('harvestItemSection').hidden=!h.items.length;
 $('harvestItems').replaceChildren(...h.items.map(i=>{const li=document.createElement('li'),label=document.createElement('span'),n=document.createElement('b');label.textContent=i.name?.[lang]||i.name?.en||Object.values(i.name||{})[0]||i.id;n.textContent='×'+i.count;li.append(label,n);return li}));
 $('harvestDone').textContent=w.done;
 if(!harvestDialog.open)harvestDialog.showModal();$('harvestDone').focus();
}
$('harvestDone').onclick=()=>harvestDialog.close();
$('jHarvestLast').onclick=()=>showHarvest();
harvestDialog.addEventListener('cancel',e=>{e.preventDefault();harvestDialog.close()});
harvestDialog.addEventListener('close',()=>{if(active)$('jIdle').focus()});
window.addEventListener('keydown',e=>{if(harvestDialog.open&&e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();harvestDialog.close()}},true);

function render(){if(!active)return;syncRepresentative();$('journeyBack').textContent=J('back');$('journeyTitle').textContent=J('title');$('journeyChapter').textContent=J('chapter')+' · '+roundLabel();drawNodes();refreshStats()}
function refreshStats(){if(!active)return;syncRepresentative();syncPlayerMarker();refreshHarvest();updateWorldMap();$('jLevel').textContent=T('level')+' '+C.lv(data)+' · '+J('xp')+' '+(data.xp%100)+'/100';$('jProgress').textContent=data.stageCleared+'/20 · '+(roundWords[lang]||roundWords.en)[1]+' '+C.journeyTotal(data);$('jXPBar').style.width=(data.xp%100)+'%';$('journeyStageLabel').textContent=stageLabel(selected)+(selected%5===0?' · '+J('boss'):'');
 $('jChallenge').textContent=isFighting?J('fighting'):(selected<=data.stageCleared?J('replay'):J('challenge'))+' · '+stageLabel(selected);$('jChallenge').disabled=isFighting||autoMode;autoUI();
 $('jIdle').textContent=data.idleSince?T('idleStop'):T('idleStart');$('jIdleLabel').textContent=(data.idleSince?J('idleOn'):J('idleOff'))+' · '+T('idleRate');
 $('jBattleStatus').textContent=showedReward||(isFighting?J('fighting'):J('battle'));arena.classList.toggle('fighting',isFighting);arena.classList.toggle('idleLoop',!isFighting&&!!data.idleSince);page.dataset.stage=String(selected);page.dataset.cleared=String(data.stageCleared);page.dataset.round=String(C.journeyRound(data));page.dataset.total=String(C.journeyTotal(data))
}
// Keep the real battle in its same-origin frame so the challenge click can
// start the already-preloaded soundtrack in the existing, activated document.
function fight(){
 window.RootIdlePreview?.stop();window.Mage25?.stopPreview();
 if(isFighting||selected!==data.stageCleared+1)return;
 save();try{sessionStorage.setItem(RETURN_KEY,String(selected));sessionStorage.setItem(ROUND_KEY,String(C.journeyRound(data)))}catch{}
 isFighting=true;battleStartTotal=C.journeyTotal(data);autoUI();
 window.GameMusic?.enterBattle();
 battleFrame=document.createElement('iframe');battleFrame.id='challengeFrame';
 battleFrame.title=J('challenge');battleFrame.allow='autoplay';battleFrame.src=BATTLE_URL;
 battleFrame.style.cssText='position:fixed;inset:0;width:100%;height:100%;border:0;z-index:10000;background:#33432c';
 document.getElementById('app').inert=true;document.getElementById('app').style.visibility='hidden';
 document.body.append(battleFrame);
 try{history.pushState({mengbeastBattle:true},'','#challenge')}catch{}
 battleFrame.focus();if(autoMode)monitorAuto(battleFrame);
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
 if(shouldContinue&&active&&C.journeyTotal(data)===before+1){
  selected=data.stageCleared+1;autoUI();
  autoNext=setTimeout(()=>{autoNext=0;if(autoMode&&active&&!isFighting){selected=data.stageCleared+1;fight()}},1150);
 }else{autoMode=false;autoUI();if(active&&!isFighting)refreshStats()}
}
window.addEventListener('popstate',()=>{if(battleFrame)returnFromBattle()});
function restoreJourney(){try{data=C.normalize(JSON.parse(localStorage.getItem('mengbeast-city-v2-state')||'null'));header()}catch{}let remembered;try{remembered=sessionStorage.getItem(RETURN_KEY);if(remembered!==null)sessionStorage.removeItem(RETURN_KEY);sessionStorage.removeItem(ROUND_KEY)}catch{}if(!remembered){if(location.hash==='#journey')open();return;}const n=Math.floor(Number(remembered));if(!Number.isFinite(n)||n<1)return;open();selected=data.stageCleared+1;render()}
window.addEventListener('pageshow',restoreJourney);
$('jAlly1').onclick=()=>{const a=$('jAlly1'),id=Number(a.dataset.creature);window.Mage25?.stopPreview();window.RootIdlePreview?.stop();if(id===26)window.RootIdlePreview?.play(a,'right',true);else if(id===25)window.Mage25?.playPreview(a,'icon',true);else a.animate([{transform:"scale(1)"},{transform:"translateY(-5px) scale(1.06)"},{transform:"scale(1)"}],{duration:600,easing:"ease-in-out"});};$('jAlly2').onclick=()=>{window.RootIdlePreview?.stop();window.Mage25?.playPreview($('jAlly2'),'icon',true)};$('journeyBack').onclick=leave;$('jChallenge').onclick=fight;$('jAutoChallenge').onclick=toggleAuto;$('jIdle').onclick=()=>{if(data.idleSince){const h=C.stopIdle(data);save();header();refreshStats();showHarvest(h)}else{C.startIdle(data);save();header();refreshStats()}};
window.Mage25?.ready.then(ok=>{if(ok&&!$('jAlly2').dataset.playing){const src=window.Mage25.staticIcon();if(src)$('jAlly2').src=src}});
window.Journey={open,close:leave,isOpen:()=>active,isFighting:()=>isFighting,returnFromBattle,refreshStats,languageChanged:render};
})();
