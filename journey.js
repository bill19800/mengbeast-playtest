(function(){'use strict';
const page=$('journeyPage'),arena=$('journeyArena'),nodes=$('journeyNodes');
document.querySelector('#journeyHead > div').append($('journeyStageLabel'));
const journeyBackButton=$('journeyBack'),journeyBackArt=document.createElement('img'),journeyBackLabel=document.createElement('span');
journeyBackArt.src='assets/battle-hud/city-orb-3d.webp?v=92-city-orb-3d';journeyBackArt.alt='';journeyBackArt.draggable=false;journeyBackLabel.className='journeyBackCaption';journeyBackButton.replaceChildren(journeyBackArt,journeyBackLabel);journeyBackButton.classList.add('journeyBackOrb');
const journeyBackNames={zh:'主城',en:'City',ja:'町',ko:'마을'};

let active=false,selected=1,isFighting=false,showedReward='',battleFrame=null;
const BATTLE_URL='battle.html?v=92-water-chapter-speed-glyphs-floating-clock-city-orb-start-invite-3d-city-orb-transparent-deploy-blend-floating-rewards-soft-water-live-battle-menu-intrinsic-pet-art-two-row-power-roster-realm-local-practice-quality-colors-large-single-row-native-legends95-team-settings95-city-return-live-safe96b-tribe-role96-form-quest-b-wave32-native96-ready-permanent32-native-skill-allocation96-all-idle97-team-persist97-level-tags97-royal-form97-wave32-skillpage97-retreat-home97-roster-sort97-evolved-first97-evolution10-98-world-difficulty101-practice-zero101-wind47-field5s101-audible-sfx102-unlock-sfx102-quieter-wind103-matchstats103-wind-soft103-wind-third103-water-leaves104-water-splash105-no-result-city105-water-splash-plus106-chapter-order109-forest-music109-water-music110-water-journey111-forest-journey112-wechat-coins114-wechat-loading115-optimized116-map-webp116-water-motion117-mobile-bootstrap118';
const RETURN_KEY='starseed.journey.returnStage',ROUND_KEY='starseed.journey.returnRound',CONTEXT_KEY='starseed.journey.context';
// Appearance only; battle composition remains controlled by the original combat system.
const roundWords={en:['Round','Total'],zh:['轮','累计'],ja:['周目','累計'],ko:['회차','누적']};
const chapterWords={
 zh:{chapter:n=>'第'+n+'章',section:n=>'第'+n+'节',pending:'待开放',practice:'练习区',explored:'已探索',locked:'未到达 · 未开放',note:'每20场胜利为一节，10节为一章。已探索的世界保留色彩，未到达的世界为灰色。'},
 en:{chapter:n=>'Chapter '+n,section:n=>'Section '+n,pending:'Coming later',practice:'Practice area',explored:'Explored',locked:'Not reached · Locked',note:'20 wins complete a section; 10 sections complete a chapter. Explored worlds stay in color; unreached worlds are gray.'},
 ja:{chapter:n=>'第'+n+'章',section:n=>'第'+n+'節',pending:'後日開放',practice:'練習エリア',explored:'探索済み',locked:'未到達・未開放',note:'20勝で1節、10節で1章です。探索済みの世界はカラー、未到達はグレーで表示されます。'},
 ko:{chapter:n=>'제'+n+'장',section:n=>'제'+n+'절',pending:'추후 개방',practice:'연습 지역',explored:'탐험 완료',locked:'미도달 · 미개방',note:'20승은 1절, 10절은 1장입니다. 탐험한 세계는 컬러, 미도달 세계는 회색입니다.'}
};
const CW=()=>chapterWords[lang]||chapterWords.en;
const difficultyWords={zh:{easy:'容易',hard:'困难',hell:'地狱',lock:'先通关上一难度',worldLock:'请先通关泡泡水泽简单',done:'已通关',practice:'练习（无奖励）',note:'每世界各200关，容易→困难→地狱。通关后解锁下一难度；已通关难度可练习最后一节，不再发通关奖励。',choose:'切换难度'},en:{easy:'Easy',hard:'Hard',hell:'Hell',lock:'Clear prior difficulty',worldLock:'Clear Bubble Marsh Easy',done:'Cleared',practice:'Practice (no rewards)',note:'200 stages per world and difficulty. Clear Easy to unlock Hard, then Hell. Cleared modes replay the last section without rewards.',choose:'Select difficulty'},ja:{easy:'易しい',hard:'難しい',hell:'地獄',lock:'前難度のクリアが必要',worldLock:'泡沼湿原のかんたんをクリア',done:'クリア済',practice:'練習（報酬なし）',note:'各世界・難度200ステージ。易しい→難しい→地獄。クリア済みは最終節を報酬なしで練習。',choose:'難度を選択'},ko:{easy:'쉬움',hard:'어려움',hell:'지옥',lock:'이전 난이도 완료',worldLock:'거품 습지 쉬움 클리어',done:'완료',practice:'연습 (보상 없음)',note:'세계와 난이도별 200단계. 쉬움→어려움→지옥. 완료 난이도는 마지막 절 보상 없이 연습.',choose:'난이도 선택'}};
const DW=()=>difficultyWords[lang]||difficultyWords.en;const modeName=()=>DW()[C.journeyMode(data).difficulty];
const chapterLabel=()=>{const l=C.journeyLocation(data),w=CW(),region=worldMapW().regions[l.region==='water'?0:1][1],compact=lang==='en'&&innerWidth<=430;return region+' · '+DW()[l.difficulty]+' · '+(compact?'Sec. '+l.section:w.section(l.section))+(l.practice?' · '+DW().practice:'')};
const forestPoints=[[51,70.8],[46,67.8],[42,64.8],[55,62.6],[64,59.9],[57,57.2],[43,55.1],[30,52.6],[24,49.9],[37,47.8],[54,45.5],[65,42.3],[59,38.7],[43,36.1],[37,33.5],[49,31.3],[64,28.6],[55,25.2],[38,22.1],[53,18.8]];
// Single path across mossy, raised stone platforms. Positions are the actual upper walking surfaces, not the lower stone faces.
const waterStart=[49.8,68.9],waterPoints=[[37.7,63.6],[22.3,59.6],[32.6,53.3],[53.5,50.7],[76.5,49.3],[91,46.4],[79.7,42.2],[20.9,41.75],[7.2,39.8],[13.4,36.2],[24.3,33.6],[39,30.6],[53.8,28.9],[42.3,26.5],[30.9,24.7],[22.3,23.45],[15,20.9],[25.8,17.9],[39.96,15.37],[51,13.04]];
// Connect all stone surfaces through the painted bridge centers; the long arch crosses by its curved deck.
const waterWaypoints={1:[[42.5,66]],2:[[30.3,61.5]],3:[[22.3,57.7],[26.6,56.5]],4:[[44,52.7]],5:[[65.6,51.1]],6:[[86.8,49.1]],7:[[85.2,44.7]],8:[[72.4,42.7],[62.5,40.4],[50.5,39],[38,40.1],[27.7,42.4]],9:[[12.3,41.9]],10:[[10.6,38.5]],11:[[18.5,35.3]],12:[[32.2,32.6]],13:[[47.8,30.3]],14:[[48.4,27.6]],15:[[35.7,25.9]],16:[[26.8,24.6]],17:[[18.2,22.8]],18:[[19.4,19.8]],19:[[30.2,17.1],[32.3,16.3]],20:[[45.6,14.1],[49.2,13.15]]};

function waterLeg(n){return [n===1?waterStart:waterPoints[n-2],...(waterWaypoints[n]||[]),waterPoints[n-1]]}
function waterTrace(){return [waterStart,...waterPoints.flatMap((p,i)=>[...(waterWaypoints[i+1]||[]),p])]}

let points=forestPoints,journeyRegion='',journeyMapRound='';
function syncChapterMap(){const l=C.journeyLocation(data);if(active)window.GameMusic?.enterJourney(l.region);page.dataset.chapter=String(l.chapter);page.dataset.section=String(l.section);page.dataset.region=l.region;page.dataset.pending=String(l.pending);page.dataset.difficulty=l.difficulty;page.dataset.practice=String(l.practice);
 if(journeyRegion!==l.region){journeyRegion=l.region;points=l.region==='water'?waterPoints:forestPoints;$('journeyLand').src='assets/journey/'+(l.region==='water'?'water-trail.webp?v=93-water401-unified':'forest-trail.webp');$('journeyLand').alt=worldMapW().regions[l.region==='water'?0:1][1];setRealmGuests(l.region);setDreamRegion(l.region);}
 const mapRound=l.region+':'+l.difficulty+':'+l.round;if(journeyMapRound!==mapRound){journeyMapRound=mapRound;stopMarkerWalk();if(markerHopAnimation){markerHopAnimation.cancel();markerHopAnimation=null;}markerArtKey='';markerLastTotal=-1;playerMarker.hidden=true;}
}

const L={
en:{back:'‹ City',title:'Wandering',chapter:'Leafwood valley · Chapter 1',stage:'Stage',boss:'Guardian',challenge:'Challenge',cleared:'Cleared',locked:'Locked',current:'Current',allDone:'Chapter complete',idle:'Idle exploration',idleOn:'Idle exploration running',idleOff:'Idle exploration off',battle:'Battle preview',fighting:'Fighting…',victory:'Victory',xp:'XP',bonus:'Guardian bonus',reward:'Reward',replay:'Replay'},
zh:{back:'‹ 主城',title:'游离',chapter:'卷叶山谷 · 第一章',stage:'第',boss:'守关',challenge:'挑战',cleared:'已通关',locked:'未解锁',current:'当前',allDone:'第一章完成',idle:'挂机探索',idleOn:'挂机探索中',idleOff:'挂机未开启',battle:'战斗预览',fighting:'战斗中…',victory:'胜利',xp:'经验',bonus:'守关奖励',reward:'奖励',replay:'再次挑战'},
ja:{back:'‹ 街',title:'放浪',chapter:'巻葉の谷 · 第1章',stage:'ステージ',boss:'守護者',challenge:'挑戦',cleared:'クリア',locked:'未解放',current:'現在',allDone:'章をクリア',idle:'放置探索',idleOn:'放置探索中',idleOff:'放置探索停止中',battle:'戦闘プレビュー',fighting:'戦闘中…',victory:'勝利',xp:'経験値',bonus:'守護報酬',reward:'報酬',replay:'再挑戦'},
ko:{back:'‹ 도시',title:'방랑',chapter:'잎사귀 계곡 · 제1장',stage:'스테이지',boss:'수호자',challenge:'도전',cleared:'완료',locked:'잠김',current:'현재',allDone:'챕터 완료',idle:'자동 탐험',idleOn:'자동 탐험 중',idleOff:'자동 탐험 꺼짐',battle:'전투 미리보기',fighting:'전투 중…',victory:'승리',xp:'경험치',bonus:'수호 보상',reward:'보상',replay:'재도전'}
};
const J=k=>L[lang]?.[k]||L.en[k],stageLabel=n=>lang==='zh'?J('stage')+n+'关':J('stage')+' '+n;
function updateFloatingStage(n){const el=$('journeyStageLabel'),key=lang+':'+n;if(el.dataset.label===key)return;el.dataset.label=key;const text=stageLabel(n),boss=n%5===0,full=text+(boss?' · '+J('boss'):'');el.replaceChildren(document.createTextNode(text));if(boss){const tag=document.createElement('span');tag.className='journeyBossTag';tag.textContent=' · '+J('boss');el.append(tag)}el.setAttribute('aria-label',full);el.title=full}


/* World overview: the forest journey is the currently implemented battlefield.
   The other four birthlands are clearly marked as preview-only terrain, never clickable battle entries. */
const worldMapWords={
 zh:{title:'五界地图',current:'当前世界',currentArea:'卷叶森林 · 卷叶山谷',coming:'地形预览 · 战场未开放',note:'当前可挑战卷叶森林；其他四界是已规划的出生地域地形预览，尚未开放战场切换。',close:'返回战场',regions:[['森林系 · 木','卷叶森林'],['水泽系','泡泡水泽'],['火岩系','暖石火山'],['天空系','云朵天境'],['奇幻系','梦幻花谷']]},
 en:{title:'Five Worlds Map',current:'Current world',currentArea:'Leafwood Forest · Leafwood Valley',coming:'Terrain preview · Battlefield not open',note:'Leafwood Forest is the playable journey. The four other birthlands are terrain previews; battlefield travel is not open yet.',close:'Back to battlefield',regions:[['Forest · Wood','Leafwood Forest'],['Water','Bubble Marsh'],['Fire & Rock','Warmstone Volcano'],['Sky','Cloud Realm'],['Fantasy','Dreamflower Valley']]},
 ja:{title:'五界の地図',current:'現在の世界',currentArea:'巻葉の森・巻葉の谷',coming:'地形プレビュー・戦場未解放',note:'現在は巻葉の森で挑戦できます。他の4つの出身地は地形プレビューで、戦場への移動は未解放です。',close:'戦場へ戻る',regions:[['森林・木','巻葉の森'],['水辺','泡の湿地'],['火岩','温石火山'],['天空','雲の天境'],['幻想','夢花の谷']]},
 ko:{title:'다섯 세계 지도',current:'현재 세계',currentArea:'말린잎 숲 · 말린잎 골짜기',coming:'지형 미리보기 · 전장 미개방',note:'현재 말린잎 숲에서 도전할 수 있습니다. 나머지 네 출신 지역은 지형 미리보기이며 전장 이동은 아직 열리지 않았습니다.',close:'전장으로 돌아가기',regions:[['숲 · 나무','말린잎 숲'],['물','거품 습지'],['불바위','따뜻한돌 화산'],['하늘','구름 천경'],['환상','꿈꽃 골짜기']]}
};
for(const w of Object.values(worldMapWords)) [w.regions[0],w.regions[1]]=[w.regions[1],w.regions[0]];
const worldMapW=()=>worldMapWords[lang]||worldMapWords.en;
const worldMapButton=document.createElement('button');worldMapButton.type='button';worldMapButton.id='journeyResources';worldMapButton.className='journeyWorldMapButton';worldMapButton.setAttribute('aria-haspopup','dialog');
const worldMapIcon=document.createElement('img');worldMapIcon.src='assets/journey/world-globe.svg?v=78-worldmap';worldMapIcon.alt='';worldMapIcon.draggable=false;worldMapButton.append(worldMapIcon);
$('journeyResources').replaceWith(worldMapButton);
const worldMapDialog=document.createElement('dialog');worldMapDialog.id='journeyWorldMapDialog';worldMapDialog.setAttribute('aria-labelledby','worldMapTitle');
worldMapDialog.innerHTML='<header class="worldMapHead"><div><h2 id="worldMapTitle"></h2><p id="worldMapCurrent"></p></div><button type="button" id="worldMapX" aria-label="Close">×</button></header><div class="worldMapHero"><img src="assets/journey/world-globe.svg?v=78-worldmap" alt="" draggable="false"></div><div id="worldMapRegions"></div><p id="worldMapNote"></p><button type="button" class="action secondary" id="worldMapClose"></button>';
document.body.append(worldMapDialog);

// User-initiated bootstrap download: exact canonical battle lineup and current encounter only.
// This never starts a battle, changes stage, writes player progress, or starts automatically.
const bootstrapWords={
 zh:{start:'预下载',cancel:'取消下载',retry:'重试下载',ready:'已预下载',loading:'下载中',failed:'部分资源尚未下载，点重试继续',desc:'提前下载当前章节场景及基础战斗素材，下次进入更快。',cancelled:'已取消，可继续下载',unavailable:'资源预下载暂不可用',cache:'缓存可能由浏览器清理'},
 en:{start:'Download first',cancel:'Cancel',retry:'Retry download',ready:'Preloaded',loading:'Downloading',failed:'Some files are missing. Retry to continue.',desc:'Preload this chapter scenery and essential battle assets before battling.',cancelled:'Cancelled. Download again anytime.',unavailable:'Downloads unavailable',cache:'Browser may clear cached files'},
 ja:{start:'先にダウンロード',cancel:'中止',retry:'再試行',ready:'取得済み',loading:'ダウンロード中',failed:'未取得のファイルがあります。再試行してください。',desc:'現在の章の風景と基本戦闘素材を先に取得します。',cancelled:'中止しました。再取得できます。',unavailable:'ダウンロードできません',cache:'ブラウザがキャッシュを消去する場合があります'},
 ko:{start:'미리 받기',cancel:'취소',retry:'다시 받기',ready:'다운로드 완료',loading:'다운로드 중',failed:'받지 못한 파일이 있습니다. 다시 시도하세요.',desc:'현재 장의 배경과 기본 전투 자료를 미리 받습니다.',cancelled:'취소했습니다. 다시 받을 수 있습니다.',unavailable:'다운로드를 사용할 수 없습니다',cache:'브라우저가 캐시를 삭제할 수 있습니다'}
};
const bootW=()=>bootstrapWords[lang]||bootstrapWords.en;
const bootstrapQuick=document.createElement('button');bootstrapQuick.id='journeyDownloadQuick';bootstrapQuick.type='button';bootstrapQuick.innerHTML='<span aria-hidden="true">↓</span><b></b><small hidden></small>';
document.getElementById('journeyHead').append(bootstrapQuick);
const bootstrapPanel=document.createElement('section');bootstrapPanel.id='worldMapDownload';bootstrapPanel.innerHTML='<div><strong></strong><small></small><progress max="1" value="0" hidden></progress><p role="status" aria-live="polite"></p></div><button type="button"></button>';
worldMapDialog.querySelector('.worldMapHead').after(bootstrapPanel);
let bootstrapState={status:'idle',done:0,total:0,bytes:0,totalBytes:0,failed:0},bootstrapController=null,bootstrapKey='';
const bootstrapStorage=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch{return null}};
function bootstrapTeam(d,region){
 const B=window.Battle,eligible=B.roster.filter(x=>d.owned.includes(x.id)&&(x.id!==47||C.combatReady(47))),borrowed=eligible.length<5;
 if(borrowed)eligible.push(...B.roster.filter(x=>x.id>=25&&x.id<=30&&!eligible.some(y=>y.id===x.id)));
 const ids=eligible.map(x=>x.id),valid=(id,key,trial=false)=>d.owned.includes(id)?C.validIndividual(d,id,key):trial&&id>=25&&id<=30&&key===C.primaryIndividual(id);
 for(const k of borrowed?['mengbeast-party-formation-v1','mengbeast-trial-party-formation-v1']:['mengbeast-party-formation-v1']){
  const raw=bootstrapStorage(k),trial=k==='mengbeast-trial-party-formation-v1',formation=B.validatePartyFormation(raw,trial?ids:d.owned,region);
  if(formation&&formation.ids.every(id=>ids.includes(id)&&valid(id,raw.instances?.[id]??C.primaryIndividual(id),trial)))return {ids:formation.ids,instances:Object.fromEntries(formation.ids.map(id=>[id,raw.instances?.[id]??C.primaryIndividual(id)]))};
 }
 const old=bootstrapStorage('mengbeast-lineup-v24'),prior=bootstrapStorage('mengbeast-lineup-instances-v1')||{},legal=list=>B.validParty(list)&&list.every(id=>ids.includes(id)),chosen=legal(old)?old:legal(B.defaultParty)?B.defaultParty:ids.slice(0,5);
 return {ids:chosen,instances:Object.fromEntries(chosen.map(id=>[id,valid(id,prior[id],borrowed)?prior[id]:C.primaryIndividual(id)]))};
}
function bootstrapContext(){
 const d=C.loadPersisted(localStorage),ctx=C.journeyContext(d,selected),team=bootstrapTeam(d,ctx.region);
 const encounter=C.journeyEncounter(d,team.ids,ctx.stage,ctx.round,team.instances,ctx);
 const ids=[...new Set([...team.ids,...(encounter?.members||[]).map(x=>x.id)])];
 const paths=window.MobileBattleAssets?.pathsFor(ctx.region,ids)||[];
 return {paths,key:ctx.region+'|'+paths.slice().sort().join('|')};
}
function showBootstrap(){
 const w=bootW(),s=bootstrapState,loading=s.status==='loading',ready=s.status==='ready',retry=s.status==='retry',cancelled=s.status==='cancelled';
 const label=loading?w.cancel:ready?w.ready:retry?w.retry:w.start;
 const count=s.total?s.done+'/'+s.total:'',amount=s.totalBytes?(' · '+Math.ceil(s.bytes/1024)+'/'+Math.ceil(s.totalBytes/1024)+' KB'):'';
 bootstrapQuick.dataset.status=s.status;bootstrapQuick.querySelector('span').textContent=ready?'✓':loading?'×':'↓';bootstrapQuick.querySelector('b').textContent=loading?count||w.loading:label;
 bootstrapQuick.querySelector('small').hidden=!loading;bootstrapQuick.querySelector('small').textContent=w.cancel;
 bootstrapQuick.title=loading?w.loading+' '+count:w.desc;bootstrapQuick.setAttribute('aria-label',label+(loading?' '+count:''));
 const btn=bootstrapPanel.querySelector('button');btn.textContent=label;bootstrapPanel.querySelector('strong').textContent=w.start;
 bootstrapPanel.querySelector('small').textContent=w.desc;
 const progress=bootstrapPanel.querySelector('progress');progress.hidden=s.status==='idle'||!s.total;progress.max=s.total||1;progress.value=s.done||0;
 bootstrapPanel.querySelector('p').textContent=loading?w.loading+' '+count+amount:ready?w.ready+' '+count+amount+' · '+w.cache:retry?w.failed:cancelled?w.cancelled:'';
 const disabled=!window.MobileBattleAssets||isFighting||autoMode||modeSelectionPending;
 btn.disabled=bootstrapQuick.disabled=disabled;
}
function refreshBootstrap(){
 if(bootstrapState.status==='ready'){try{if(bootstrapContext().key!==bootstrapKey){bootstrapState={status:'idle',done:0,total:0,bytes:0,totalBytes:0,failed:0};bootstrapKey=''}}catch{}}
 showBootstrap();
}
async function downloadBootstrap(){
 if(bootstrapController){bootstrapController.abort();return}
 if(!window.MobileBattleAssets||isFighting||autoMode||modeSelectionPending)return;
 let plan;try{plan=bootstrapContext()}catch{bootstrapState={status:'retry',done:0,total:0,bytes:0,totalBytes:0,failed:1};showBootstrap();return}
 if(!plan.paths.length){bootstrapState={status:'retry',done:0,total:0,bytes:0,totalBytes:0,failed:1};showBootstrap();return}
 const controller=new AbortController();bootstrapController=controller;bootstrapKey=plan.key;bootstrapState={status:'loading',done:0,total:plan.paths.length,bytes:0,totalBytes:0,failed:0};showBootstrap();
 try{
  const result=await window.MobileBattleAssets.prepare(plan.paths,p=>{if(bootstrapController===controller){bootstrapState=p;showBootstrap()}},{signal:controller.signal});
  if(bootstrapController===controller){bootstrapState=result;showBootstrap()}
 }catch(e){if(bootstrapController===controller){bootstrapState={...bootstrapState,status:controller.signal.aborted?'cancelled':'retry'};showBootstrap()}}
 finally{if(bootstrapController===controller){bootstrapController=null;showBootstrap()}}
}
bootstrapQuick.onclick=downloadBootstrap;bootstrapPanel.querySelector('button').onclick=downloadBootstrap;

const worldRegions=['water','forest','fire','sky','fantasy'];
let worldMapRenderKey='',modeSelectionPending=false;
function updateWorldMap(){
 const w=worldMapW(),loc=C.journeyLocation(data),cw=CW(),idx=loc.region==='water'?0:1,currentArea=w.regions[idx][1]+' · '+DW()[loc.difficulty]+(loc.pending?' · '+cw.practice:'');
 const globe='assets/journey/world-globe-'+(loc.region==='forest'?'forest-second':loc.explored.includes('forest')?'water':'water-first')+'.svg?v=109-chapter-order';if(worldMapIcon.getAttribute('src')!==globe)worldMapIcon.src=globe;
 worldMapButton.title=w.title;worldMapButton.setAttribute('aria-label',w.title+' · '+currentArea);refreshBootstrap();
 if(!worldMapDialog.open)return;
 $('worldMapTitle').textContent=w.title;$('worldMapCurrent').textContent='✦ '+w.current+' · '+currentArea;$('worldMapNote').textContent=DW().note;$('worldMapClose').textContent=w.close;$('worldMapX').setAttribute('aria-label',w.close);
 worldMapDialog.querySelector('.worldMapHero img').src=globe;
 const mapKey=lang+'|'+loc.revision+'|'+loc.total+'|'+loc.region+'|'+loc.difficulty+'|'+modeSelectionPending;if(worldMapRenderKey===mapKey)return;worldMapRenderKey=mapKey;
 $('worldMapRegions').replaceChildren(...worldRegions.map((key,i)=>{
  const item=document.createElement('article');item.className='worldRegion';item.dataset.region=key;item.dataset.current=String(key===loc.region);item.dataset.explored=String(loc.explored.includes(key));
  const im=document.createElement('img');im.loading='lazy';im.decoding='async';im.src='assets/journey/'+(i===0?'water-trail.webp?v=93-water401-unified':i===1?'forest-trail.webp':'world-'+key+'.svg?v=78-worldmap');im.alt='';im.draggable=false;
  const heading=document.createElement('strong');heading.textContent=(i<2?cw.chapter(i+1)+' · ':'')+w.regions[i][1];const tribe=document.createElement('small');tribe.textContent=w.regions[i][0];const badge=document.createElement('b');badge.textContent=key===loc.region?'✦ '+w.current:loc.explored.includes(key)?cw.explored:cw.locked;item.append(im,heading,tribe,badge);
  if(i<2){const choices=document.createElement('div');choices.className='worldDifficultyChoices';choices.setAttribute('aria-label',DW().choose);for(const tier of ['easy','hard','hell']){const btn=document.createElement('button'),ok=C.journeyModeUnlocked(data,key,tier),progress=C.journeyProgress(data,key,tier),current=key===loc.region&&tier===loc.difficulty;btn.type='button';btn.className='worldDifficulty';btn.dataset.difficulty=tier;btn.dataset.unlocked=String(ok);btn.dataset.progress=String(progress);btn.setAttribute('aria-pressed',String(current));btn.disabled=!ok||modeSelectionPending||isFighting;const name=document.createElement('span');name.textContent=DW()[tier];const count=document.createElement('small');count.textContent=ok?(progress===200?DW().done:progress+'/200'):'—';btn.append(name,count);btn.title=ok?DW()[tier]+' · '+progress+'/200':key==='forest'&&!C.journeyModeUnlocked(data,'forest','easy')?DW().worldLock:DW().lock;btn.setAttribute('aria-label',btn.title);btn.onclick=()=>chooseWorldMode(key,tier);choices.append(btn)}item.append(choices)}return item;
 }));
}

async function chooseWorldMode(region,difficulty){if(isFighting||autoMode||modeSelectionPending)return;modeSelectionPending=true;updateWorldMap();try{const r=await IdleSettlement.exclusive(()=>{const fresh=C.loadPersisted(localStorage);if(!C.selectJourneyMode(fresh,region,difficulty))return null;C.persist(localStorage,'mengbeast-city-v2-state',fresh);return fresh});if(!r)return;data=r;selected=C.journeyContext(data).stage;showedReward='';worldMapDialog.close();header();render()}finally{modeSelectionPending=false;if(worldMapDialog.open)updateWorldMap()}}
function openWorldMap(){
 if(!active||isFighting)return;
 if(autoMode)stopAuto(); // Prevent a queued automatic challenge from starting behind the modal.
 if(!worldMapDialog.open)worldMapDialog.showModal();worldMapRenderKey='';updateWorldMap();$('worldMapX').focus();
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
function autoUI(){const b=$('jAutoChallenge');if(b){b.textContent=AW(autoMode?'stop':'start');b.setAttribute('aria-pressed',String(autoMode));b.classList.toggle('auto-running',autoMode);b.disabled=(isFighting&&!autoMode)||C.journeyLocation(data).practice}if(autoStopButton)autoStopButton.textContent=AW('stop');autoRune.setAttribute('aria-pressed',String(autoMode));autoRune.title=AW(autoMode?'stop':'start');autoRune.setAttribute('aria-label',autoRune.title);autoRune.disabled=(isFighting&&!autoMode)||C.journeyLocation(data).practice;autoRune.querySelector('small').textContent=AW(autoMode?'stop':'start');challengeRune.disabled=isFighting||autoMode;page.dataset.autoChallenge=String(autoMode)}
function clearAutoPoll(){if(autoPoll){clearInterval(autoPoll);autoPoll=0}if(autoNext){clearTimeout(autoNext);autoNext=0}if(autoStopButton){autoStopButton.remove();autoStopButton=null}}
function stopAuto(){autoMode=false;clearAutoPoll();window.BattleNav?.cancelWaiting();autoUI();if(active&&!isFighting)refreshStats()}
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
   if(s.assetStatus==='retry'){stopAuto();return}
   if(s.ready&&!started){started=true;const go=frame.contentDocument?.getElementById('go');if(go&&!go.disabled)go.click();else{started=false}}
   if(Date.now()-begin>60000){stopAuto()}
  }else if(s.phase==='done'){
   if(s.winner===0&&!s.awarded)return;
   clearInterval(autoPoll);autoPoll=0;
   if(s.winner!==0){stopAuto();return}
   autoNext=setTimeout(()=>{autoNext=0;if(autoMode&&battleFrame===frame)returnFromBattle(true,s.winner)},2350);
  }
 },200);
}
function toggleAuto(){if(autoMode){stopAuto();return}if(!active||isFighting||C.journeyLocation(data).practice)return;autoMode=true;selected=data.stageCleared+1;autoUI();fight()}

function open(){window.BattlePacks?.warm(true,true);active=true;save();selected=C.journeyContext(data).stage;page.hidden=false;page.dataset.active='true';document.body.dataset.journey='open';render();$('journeyBack').focus()}
function leave(){bootstrapController?.abort();stopMarkerWalk();if(markerHopAnimation){markerHopAnimation.cancel();markerHopAnimation=null;}markerArtKey="";markerLastTotal=-1;if(worldMapDialog.open)worldMapDialog.close();stopAuto();window.RootIdlePreview?.stop();window.Mage25?.stopPreview();active=false;window.GameMusic?.leaveJourney();stopSceneClock();page.hidden=true;page.dataset.active='false';document.body.dataset.journey='closed';$('view').focus()}
function drawNodes(){const loc=C.journeyLocation(data),current=loc.stage,practice=loc.practice,portraits=C.journeyPortraits(C.journeyRound(data),loc.difficulty);$('routeLine').setAttribute('points',(journeyRegion==='water'?waterTrace():points).map(p=>p.join(',')).join(' '));
 nodes.replaceChildren(...points.map((pt,i)=>{const n=i+1,cleared=!practice&&n<=data.stageCleared,avail=practice||n<=current,boss=n%5===0,b=document.createElement('button');if(cleared)return null;b.type='button';b.className='stageNode'+(boss?' boss':'')+(cleared?' passed':n===current?' current':'')+(n===selected?' selected':'');b.style.left=pt[0]+'%';b.style.top=pt[1]+'%';b.dataset.stage=n;const plan=C.journeyPlan(C.journeyRound(data),n,loc.difficulty);b.dataset.leader=String(portraits[i]);b.dataset.quality=String(plan.roster[plan.leaderIndex].quality);b.dataset.legend=String(plan.legend);b.disabled=!avail||isFighting||autoMode;b.setAttribute('aria-label',stageLabel(n)+' · '+J(cleared?'cleared':avail?'current':'locked')+(boss?' · '+J('boss'):''));if(practice||n===current){b.title=(practice?DW().practice:J('challenge'))+' '+stageLabel(n);b.setAttribute('aria-label',b.title)}const image=document.createElement('img');image.className='stagePortrait';image.src='assets/portraits/'+portraits[i]+'.png';image.alt='';image.draggable=false;image.setAttribute('aria-hidden','true');b.append(image);b.onclick=()=>{selected=n;showedReward='';render();if((practice||n===C.journeyContext(data).stage)&&!autoMode&&!isFighting)fight()};return b}).filter(Boolean));
}

const playerMarker=document.createElement('div');playerMarker.id='journeyPlayerMarker';playerMarker.hidden=true;playerMarker.setAttribute('role','img');
const playerMarkerImage=document.createElement('img');playerMarkerImage.draggable=false;playerMarkerImage.alt='';playerMarker.append(playerMarkerImage);$('journeyMap').append(playerMarker);
// Map-facing artwork uses genuine rear/profile sprites, never a rotated front portrait.
const routeProfiles={26:['root-idle-left.webp','root-idle-right.webp'],27:['p27-facing-left.webp','p27-facing-right.webp'],28:['leaf-wait-left.webp','leaf-wait-right.webp'],29:['bark-idle-left.webp','bark-idle-right.webp']};
const routeMotionPreference=matchMedia('(prefers-reduced-motion: reduce)');
const routeWalkCache=new Map();
let markerArtKey='',markerWalkTimer=0,markerWalkToken=0,markerLastTotal=-1,markerHopAnimation=null;
function routeDirection(from,to){
 const map=$('journeyMap'),dx=(to[0]-from[0])*(map.clientWidth||390),dy=(to[1]-from[1])*(map.clientHeight||720);
 // Base the turn on the actual rendered path aspect ratio, not raw percentages.
 const side=dx<0?'left':dx>0?'right':(playerMarker.dataset.facing==='left'?'left':'right');
 return {desired:Math.abs(dx)>Math.abs(dy)*1.35?side:journeyRegion==='water'&&dy>0?'down':'up',side};
}
function markerArt(id,dir,form){
 const face=dir.desired,path='assets/',v='?v=89-route-facing';if(id===32&&form==='wave-dragon'){const side=face==='up'?'back':face==='down'?'front':face;return {face,src:path+'wave32/form-'+side+'.webp?v=96',form}}
 if(id===25){
  if(face==='down')return {face,src:form?path+'forms/25/front-idle.webp'+v:path+'portraits/25.png?v=68',form};
  if(form)return {face,src:path+'forms/25/'+(face==='up'?'back.webp':'side-idle.webp')+v,mirror:face==='left',form};
  const frames=Array.from({length:8},(_,i)=>path+'journey/player-directions/25/'+face+'-'+i+'.png'+v);
  return {face,src:frames[0],frames};
 }
 if([105,106,107,108].includes(id)){
  const view=face==='up'?'back':face==='down'?'front':face,animated=id!==108&&!routeMotionPreference.matches;
  return {face,src:path+'special-tribes/'+id+'/'+view+(animated?'-idle.webp':'.png')+v};
 }
 if(face==='down')return {face,src:path+'portraits/'+id+'.png?v=68'};
 if(routeProfiles[id]){
  // No authenticated rear artwork for these four yet; choose the closest real side view.
  const side=dir.side;
  return {face:side,src:path+routeProfiles[id][side==='left'?0:1]+v,limited:face==='up'};
 }
 // Source art for other roster members contains only their portrait. Do not invent a rear view.
 return {face:'unavailable',src:path+'portraits/'+id+'.png?v=68',limited:true};
}
function stopMarkerWalk(){markerWalkToken++;if(markerWalkTimer){clearInterval(markerWalkTimer);markerWalkTimer=0}playerMarker.classList.remove('route-walking')}
function cacheRouteFrames(frames){
 if(!frames)return [];
 return frames.map(src=>{let im=routeWalkCache.get(src);if(!im){im=new Image();im.src=src;routeWalkCache.set(src,im)}return im});
}
function showMarkerArt(art,walking){
 stopMarkerWalk();markerArtKey=art.src;playerMarker.dataset.facing=art.face;playerMarker.dataset.mirror=art.mirror?'true':'false';playerMarker.dataset.directionLimited=art.limited?'true':'false';
 playerMarkerImage.src=art.src;
 const cached=cacheRouteFrames(art.frames);
 if(!walking||!art.frames||routeMotionPreference.matches)return;
 const token=markerWalkToken,begin=performance.now();playerMarker.classList.add('route-walking');
 markerWalkTimer=setInterval(()=>{
  if(token!==markerWalkToken)return;
  const elapsed=performance.now()-begin;
  if(elapsed>=700){stopMarkerWalk();playerMarkerImage.src=art.src;return}
  const frame=Math.min(7,Math.floor(elapsed/87.5));const im=cached[frame];
  if(im.complete&&im.naturalWidth&&playerMarkerImage.getAttribute('src')!==art.frames[frame])playerMarkerImage.src=art.frames[frame];
 },70);
}
function animateWaterHop(stage){
 if(routeMotionPreference.matches)return;if(markerHopAnimation)markerHopAnimation.cancel();
 const route=waterLeg(stage),frames=[],map=$('journeyMap'),distance=(a,b)=>Math.hypot((a[0]-b[0])*map.clientWidth/100,(a[1]-b[1])*map.clientHeight/100);
 const segments=route.slice(1).map((p,i)=>distance(route[i],p)),total=segments.reduce((a,b)=>a+b,0)||1;
 const key=(p,offset,lift=0)=>({left:p[0]+'%',top:p[1]+'%',offset,transform:'translate(-50%,-50%) translateY('+(-lift)+'px)'});
 frames.push(key(route[0],0));let traveled=0;for(let i=0;i<segments.length;i++){const a=route[i],b=route[i+1],mid=[(a[0]+b[0])/2,(a[1]+b[1])/2],offset=traveled/total;frames.push(key(mid,offset+segments[i]/total/2,[5,13,16].includes(stage)?6:2));traveled+=segments[i];frames.push(key(b,i===segments.length-1?1:traveled/total))}
 markerHopAnimation=playerMarker.animate(frames,{duration:Math.min(1800,Math.max(580,total*6.0)),easing:'linear'});markerHopAnimation.onfinish=()=>{markerHopAnimation=null};
}
function syncPlayerMarker(){
 const owned=C.appearanceOwned?.(data)||data.owned,id=owned.includes(data.appearance)?data.appearance:owned[0],cleared=Math.max(0,Math.min(20,data.stageCleared)),total=C.journeyTotal(data);
 if(!id||(!cleared&&!total)){stopMarkerWalk();markerArtKey='';markerLastTotal=-1;playerMarker.hidden=true;return}
 const p=cleared?points[cleared-1]:(journeyRegion==='water'?waterStart:[51,74.4]),target=journeyRegion==='water'&&cleared<20?waterLeg(cleared+1)[1]:points[cleared]||p,dir=routeDirection(p,target);
 const pet=id===data.appearance?C.appearanceKey(data):C.primaryIndividual(id),form=C.activePureForm(data,id,pet)?.id||C.activeForm?.(C.individualView(data,id,pet)||data,id)?.id||'',art=markerArt(id,dir,form);
 const moving=!playerMarker.hidden&&markerLastTotal>=0&&total>markerLastTotal&&playerMarker.dataset.creature===String(id)&&playerMarker.dataset.pet===pet&&playerMarker.dataset.form===form;
 if(moving||markerArtKey!==art.src||playerMarker.dataset.creature!==String(id)||playerMarker.dataset.pet!==pet||playerMarker.dataset.form!==form||playerMarker.dataset.mirror!==(art.mirror?'true':'false'))showMarkerArt(art,moving);
 playerMarker.dataset.creature=String(id);playerMarker.dataset.pet=pet;playerMarker.dataset.form=form;playerMarker.dataset.stage=String(cleared);playerMarker.dataset.round=String(C.journeyRound(data));playerMarker.dataset.chapter=String(C.journeyLocation(data).chapter);playerMarker.dataset.section=String(C.journeyLocation(data).section);playerMarker.dataset.region=C.journeyLocation(data).region;playerMarker.dataset.targetStage=String(Math.min(20,cleared+1));playerMarker.dataset.targetFacing=dir.desired;playerMarker.dataset.directionLimited=art.limited?'true':'false';
 playerMarker.setAttribute('aria-label',creatureName(id)+(cleared?' · '+stageLabel(cleared):''));
 playerMarker.style.left=p[0]+'%';playerMarker.style.top=p[1]+'%';playerMarker.hidden=false;if(moving&&journeyRegion==='water'&&cleared>0)animateWaterHop(cleared);markerLastTotal=total;
}
window.addEventListener('resize',()=>{if(active){$('journeyChapter').textContent=chapterLabel();syncPlayerMarker()}},{passive:true});
routeMotionPreference.addEventListener?.('change',()=>{if(active){markerArtKey='';syncPlayerMarker()}});

function syncRepresentative(){const id=data.owned.includes(data.appearance)?data.appearance:data.owned[0],a=$("jAlly1");if(!a||a.hidden||!id)return;const pet=id===data.appearance?C.appearanceKey(data):C.primaryIndividual(id),form=C.activePureForm(data,id,pet)?.id||C.activeForm(C.individualView(data,id,pet)||data,id)?.id||"";if(a.dataset.creature!==String(id)||a.dataset.pet!==pet||a.dataset.form!==form){window.RootIdlePreview?.stop();window.Mage25?.stopPreview();a.dataset.creature=String(id);a.dataset.pet=pet;a.dataset.form=form;a.src=form==="wave-dragon"?"assets/wave32/form-front.webp?v=96":form?"assets/forms/25/front-idle.webp?v=85":"assets/portraits/"+id+".png?v=68";a.alt=creatureName(id);a.setAttribute("aria-label",creatureName(id))}}


// Dream realm is a decorative view of the existing idle state, never a second reward timer.
const dream=document.createElement('section');dream.id='journeyDream';dream.setAttribute('aria-label','Dream realm');
dream.innerHTML='<div class="dreamMist" aria-hidden="true"></div><div class="dreamFloor" aria-hidden="true"></div><div class="dreamStars" aria-hidden="true">'+Array.from({length:8},(_,i)=>'<i style="--i:'+i+'"></i>').join('')+'</div><div class="dreamBed" aria-hidden="true"><i></i><i></i><i></i></div><div class="dreamHero" aria-hidden="true"><img alt="" draggable="false"><i class="dreamNoseBubble"></i></div><div class="dreamFoe" aria-hidden="true"><img alt="" draggable="false"></div><div class="dreamHit" aria-hidden="true"><i></i><i></i><i></i></div><button type="button" class="dreamCrystal" id="dreamIdle" aria-pressed="false"><svg viewBox="0 0 48 56" aria-hidden="true"><defs><linearGradient id="dreamGem" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#efffff"/><stop offset=".55" stop-color="#8bd4d2"/><stop offset="1" stop-color="#648caa"/></linearGradient></defs><path d="M7 43 3 49 24 54 44 49 40 43 25 39Z" fill="#8b8968" stroke="#6e765a" stroke-width="1.3"/><path d="M10 33 6 13 22 2 38 16 36 36 23 45Z" fill="url(#dreamGem)" stroke="#598f9e" stroke-width="1.5"/><path d="m22 2 1 43 15-9 2-20Z" fill="#a4e6df" fill-opacity=".6"/><path d="m6 13 16 8 16-5M22 21l1 24" fill="none" stroke="#f0ffff" stroke-opacity=".72" stroke-width="1.1"/><path d="m12 36-5 8 17 5 13-5-1-8" fill="none" stroke="#f2dda0" stroke-width="2.2"/></svg><span></span></button><small class="dreamCaption"></small>';
// The frameless rift reveals a tiny dream world; actors stay on its inner grassland.
const dreamPortal=document.createElement('div');dreamPortal.className='dreamPortal';
const dreamPortalArt=document.createElementNS('http://www.w3.org/2000/svg','svg');dreamPortalArt.setAttribute('class','dreamPortalArt');dreamPortalArt.setAttribute('viewBox','0 0 100 100');dreamPortalArt.setAttribute('preserveAspectRatio','none');dreamPortalArt.setAttribute('aria-hidden','true');
dreamPortalArt.innerHTML='<defs><filter id="riftFogWide" x="-35%" y="-35%" width="170%" height="170%"><feGaussianBlur stdDeviation="3.4"/></filter><filter id="riftFogSoft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="1.5"/></filter></defs><path d="M31 4 C43 0 54 3 60 13 C65 21 63 29 73 36 C84 43 91 53 91 65 C92 78 82 89 68 94 C53 99 36 97 20 88 C8 81 4 69 7 53 C9 41 12 27 18 17 C21 10 26 6 31 4Z" fill="none" stroke="#ecffff" stroke-width="10" opacity=".52" filter="url(#riftFogWide)"/><path d="M31 4 C43 0 54 3 60 13 C65 21 63 29 73 36 C84 43 91 53 91 65 C92 78 82 89 68 94 C53 99 36 97 20 88 C8 81 4 69 7 53 C9 41 12 27 18 17 C21 10 26 6 31 4Z" fill="none" stroke="#fffef5" stroke-width="5.6" stroke-linecap="round" opacity=".90" filter="url(#riftFogSoft)"/><path d="M31 4 C43 0 54 3 60 13 C65 21 63 29 73 36 C84 43 91 53 91 65 C92 78 82 89 68 94 C53 99 36 97 20 88 C8 81 4 69 7 53 C9 41 12 27 18 17 C21 10 26 6 31 4Z" fill="none" stroke="#fff" stroke-width="2.1" opacity=".57" filter="url(#riftFogSoft)"/>';
const dreamWorld=document.createElement('div');dreamWorld.className='dreamWorld';dreamWorld.setAttribute('aria-hidden','true');
// One true continuous world: repeated overlapping strips under a stationary feathered white rift.
const dreamScenery=document.createElement('div');dreamScenery.className='dreamScenery';dreamScenery.setAttribute('aria-hidden','true');
const dreamPanTrack=document.createElement('div');dreamPanTrack.className='dreamPanTrack';dreamScenery.append(dreamPanTrack);
const dreamPanTiles=[-1,0,1,2].map(i=>{const tile=document.createElement('div');tile.className='dreamPanTile';tile.dataset.tile=String(i);dreamPanTrack.append(tile);return tile});
dreamPortal.append(dreamPortalArt,dreamScenery,dreamWorld);dream.prepend(dreamPortal);for(const sel of ['.dreamStars','.dreamBed','.dreamHero','.dreamFoe','.dreamHit'])dreamWorld.append(dream.querySelector(sel));dream.querySelector('.dreamMist')?.remove();dream.querySelector('.dreamFloor')?.remove();
// Independent start and rest buttons below the rift; both call the existing idle accounting.
const dreamControls=document.createElement('div');dreamControls.className='dreamControls';
const dreamStart=dream.querySelector('#dreamIdle');dreamStart.classList.add('dreamStart');
const dreamStop=document.createElement('button');dreamStop.type='button';dreamStop.id='dreamIdleStop';dreamStop.className='dreamCrystal dreamStop';
dreamStop.innerHTML='<svg viewBox="0 0 48 56" aria-hidden="true"><defs><linearGradient id="dreamMoon" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff8cf"/><stop offset="1" stop-color="#a8a8d8"/></linearGradient></defs><path d="M29 5C13 4 5 14 6 27c1 14 13 19 24 15 6-2 12-7 14-14-13 8-26-1-24-14 1-3 3-6 9-9Z" fill="url(#dreamMoon)" stroke="#77739c" stroke-width="1.7"/><path d="m34 8 1.4 4.6L40 14l-4.6 1.4L34 20l-1.4-4.6L28 14l4.6-1.4Z" fill="#fffdeb" stroke="#c9ac62" stroke-width=".7"/><path d="M10 47 24 51 38 47" fill="none" stroke="#a39b73" stroke-width="2" stroke-linecap="round"/></svg><span></span>';
for(const b of [dreamStart,dreamStop]){const orb=document.createElement('span');orb.className='journeyActionOrb';orb.append(b.querySelector('svg'));b.prepend(orb)}dreamControls.append(dreamStart,dreamStop);dream.append(dreamControls);
const dreamHero=dream.querySelector('.dreamHero'),dreamHeroImg=dreamHero.querySelector('img'),dreamFoe=dream.querySelector('.dreamFoe'),dreamFoeImg=dreamFoe.querySelector('img'),dreamButton=dream.querySelector('#dreamIdle');
// Hand-painted-style fantasy axe motifs in glass orbs; auto uses the same axe with animated circular arrows.
const challengeControls=document.createElement('div');challengeControls.className='journeyChallengeControls';
function axeGlyph(auto=false){return '<span class="journeyActionOrb"><svg class="journeyAxe" viewBox="0 0 64 64" aria-hidden="true"><path d="M17 53 43 19" stroke="#725039" stroke-width="9" stroke-linecap="round"/><path d="M17 53 43 19" stroke="#c99a63" stroke-width="5" stroke-linecap="round"/><path d="m20 49 5-7m3-4 5-7" stroke="#94704a" stroke-width="1.5" stroke-linecap="round"/><path d="M36 25c-8-5-13-13-12-20 11 3 21 4 30 1 4 10 3 23-5 35-5-9-7-12-13-16Z" fill="#99764b" stroke="#775639" stroke-width="2.2" stroke-linejoin="round"/><path d="M30 9c8 2 16 2 22 0 3 8 3 17-2 26-5-8-9-10-14-13-3-5-5-8-6-13Z" fill="#c5d8d3" stroke="#f9edd2" stroke-width="2" stroke-linejoin="round"/><path d="M52 9c3 8 3 17-2 26" fill="none" stroke="#fff8df" stroke-width="3" stroke-linecap="round"/><path d="M31 23 39 31l5-7-8-6Z" fill="#dfbd74" stroke="#956a3b" stroke-width="1.5"/><path d="m16 50 6 4-3 5-7-4Z" fill="#c7a16c" stroke="#8d693e" stroke-width="1.5"/></svg>'+(auto?'<svg class="journeyCycle" viewBox="0 0 64 64" aria-hidden="true"><path d="M12 26a21 21 0 0 1 36-13l5 5m0-8v8h-8M52 38a21 21 0 0 1-36 13l-5-5m0 8v-8h8" fill="none" stroke="currentColor" stroke-width="3.7" stroke-linecap="round" stroke-linejoin="round"/></svg>':'')+'</span><small></small>'}
const challengeRune=document.createElement('button');challengeRune.id='journeyChallengeRune';challengeRune.type='button';challengeRune.className='journeyAction';challengeRune.innerHTML=axeGlyph(false);
const autoRune=document.createElement('button');autoRune.id='journeyAutoRune';autoRune.type='button';autoRune.className='journeyAction';autoRune.setAttribute('aria-pressed','false');autoRune.innerHTML=axeGlyph(true);challengeControls.append(challengeRune,autoRune);

const dreamLabels={zh:['幻境','休息中','挂机中','开始挂机','结束挂机','自动挑战','停止自动'],en:['Dream realm','Sleeping','Training','Start idle','Stop idle','Auto challenge','Stop auto'],ja:['夢幻境','休息中','放置中','放置開始','放置終了','自動挑戦','自動停止'],ko:['꿈의 공간','휴식 중','수련 중','자동 탐험 시작','자동 탐험 종료','자동 도전','자동 중지']};
const dreamNoses=[ [51,78],[43,66],[53,52],[29,64],[32,65],[49,50],[40,64],[40,51],[41,61],[48,40],[53,55],[37,50],[59,55],[45,55],[63,65],[51,48],[60,45],[52,43],[57,42],[41,49],[62,47],[32,40],[48,62],[46,52],[57,61],[36,62],[48,60],[35,62],[67,52],[50,35],[55,74],[56,75],[45,72],[49,74],[49,65],[58,69],[63,74],[54,66],[52,73],[40,76],[56,69],[64,38],[56,59],[51,69],[53,58],[58,64],[53,67],[53,56],[47,55],[46,69],[57,75],[53,65],[47,70],[52,60],[51,59],[58,58],[70,53],[55,56],[48,58],[40,54],[72,59],[62,62],[55,58],[58,58],[50,65],[67,50],[50,57],[55,59],[60,54],[45,54],[63,59],[70,59],[61,56],[51,55],[39,55],[72,58],[63,57],[60,56],[59,58],[53,63],[65,44],[65,39],[37,47],[51,41] ];
const dreamMap=$('journeyMap');const guestPair=document.createElement('div');guestPair.id='journeyGuestPair';guestPair.setAttribute('aria-hidden','true');guestPair.append($('jEnemy1'),$('jEnemy2'));dreamMap.append(guestPair,dream,challengeControls);let dreamKey='',foeCursor=0,foeRoster=[],dreamLastIdle=false,journeyIdlePending=false;
function setRealmGuests(region){
 if(guestPair.dataset.region===region)return;guestPair.dataset.region=region;
 // Preserve the already-approved placement and idle animation; only art changes.
 const local=region==='water'?[64,85]:[56,83];
 ['jEnemy1','jEnemy2'].forEach((name,i)=>{const im=$(name);im.dataset.creature=String(local[i]);im.src='assets/portraits/'+local[i]+'.png?v=68';});
}
function updateDreamFoe(){if(!foeRoster.length)return;const id=foeRoster[(foeCursor++)%foeRoster.length];dreamFoe.dataset.creature=String(id);dreamFoeImg.src='assets/portraits/'+id+'.png?v=68';const upcoming=new Image();upcoming.src='assets/portraits/'+foeRoster[foeCursor%foeRoster.length]+'.png?v=68'}
dreamFoe.addEventListener('animationiteration',e=>{if(e.animationName==='dreamFoeCycle'&&active&&data.idleSince&&!routeMotionPreference.matches&&!document.hidden&&!isFighting)updateDreamFoe()});
dreamButton.onclick=()=>{if(!data.idleSince)$('jIdle').click()};dreamStop.onclick=()=>{if(data.idleSince)$('jIdle').click()};autoRune.onclick=toggleAuto;challengeRune.onclick=()=>{if(!isFighting&&!autoMode){selected=C.journeyLocation(data).practice?selected:C.journeyContext(data).stage;showedReward='';render();fight()}};
// Visual RNG and a purely visual scroll phase; never touch loot RNG or the saved game.
let sceneSeed=(Date.now()^(performance.now()*1000))>>>0||1;try{sceneSeed=crypto.getRandomValues(new Uint32Array(1))[0]||1}catch{}
function sceneRandom(){sceneSeed^=sceneSeed<<13;sceneSeed^=sceneSeed>>>17;sceneSeed^=sceneSeed<<5;return (sceneSeed>>>0)/4294967296}
let sceneFrame=0,sceneReady=false,scenePhase=0,sceneStride=0,sceneLast=0,sceneStarted=false,sceneRegion='',sceneLoadToken=0;
const dreamSceneAssets=new Map();
const dreamSceneUrl=region=>'assets/journey/'+(region==='water'?'dream-panorama-water.webp?v=93-water402-unified':'dream-panorama.webp?v=91-continuous');
function preloadDreamScene(region){if(dreamSceneAssets.has(region))return dreamSceneAssets.get(region);const image=new Image();image.src=dreamSceneUrl(region);dreamSceneAssets.set(region,image);return image}
function setDreamRegion(region){
 if(sceneRegion===region)return;stopSceneClock();sceneRegion=region;const token=++sceneLoadToken;dream.dataset.sceneRegion=region;sceneReady=false;sceneStarted=false;scenePhase=0;sceneStride=0;dreamScenery.style.opacity='0';
 const url=dreamSceneUrl(region);for(const tile of dreamPanTiles)tile.style.backgroundImage='url("'+url+'")';
 const image=preloadDreamScene(region),ready=()=>{if(token!==sceneLoadToken||!image.naturalWidth)return;sceneReady=true;if(active)syncDreamScenery()};
 if(image.complete&&image.naturalWidth)ready();else image.addEventListener('load',ready,{once:true});
}
// Dream panorama is loaded only when the current journey opens.

function sceneAllowed(){return active&&!!data.idleSince&&!isFighting&&!document.hidden&&!routeMotionPreference.matches}
function scenePaint(){dreamPanTrack.style.transform='translate3d('+(-scenePhase).toFixed(3)+'px,0,0)';dream.dataset.scenePhase=scenePhase.toFixed(3)}
function sceneSize(){
 const h=dreamPanTrack.clientHeight;if(h<10)return false;
 const width=h*3,stride=width*.90;
 if(Math.abs(stride-sceneStride)>.05){scenePhase=sceneStride>0?scenePhase/sceneStride*stride:sceneRandom()*stride;sceneStride=stride;for(const tile of dreamPanTiles){tile.style.width=width+'px';tile.style.left=Number(tile.dataset.tile)*stride+'px'}dream.dataset.sceneStride=stride.toFixed(3);scenePaint()}
 if(!sceneStarted){sceneStarted=true;dreamScenery.style.opacity='1';scenePaint()}return true
}
function stopSceneClock(){if(sceneFrame){cancelAnimationFrame(sceneFrame);sceneFrame=0}sceneLast=0;dream.dataset.sceneMotion='still'}
function sceneTick(ts){sceneFrame=0;if(!sceneAllowed()){stopSceneClock();return}if(sceneLast){const dt=Math.min(.05,(ts-sceneLast)/1000);scenePhase=(scenePhase+dt*sceneStride/42)%sceneStride;scenePaint()}sceneLast=ts;sceneFrame=requestAnimationFrame(sceneTick)}
function syncDreamScenery(){if(!sceneReady||!sceneSize()||!sceneAllowed()){stopSceneClock();return}dream.dataset.sceneMotion='moving';if(!sceneFrame){sceneLast=0;sceneFrame=requestAnimationFrame(sceneTick)}}
document.addEventListener('visibilitychange',()=>{if(active)syncDreamScenery()});
if(typeof ResizeObserver!=='undefined')new ResizeObserver(()=>{const hh=$('journeyControls').getBoundingClientRect().height;if(hh>0)page.style.setProperty('--journeyHudLift',Math.ceil(hh+3)+'px')}).observe($('journeyControls'));
if(typeof ResizeObserver!=='undefined')new ResizeObserver(()=>{if(active)syncDreamScenery()}).observe(dreamPortal);
function idlePetName(id,key){return creatureName(id)+' #'+id+'·'+Math.max(1,C.individualKeys(data,id).indexOf(key)+1)}
function idlePetXPTxt(){return ({zh:'萌宠经验',en:'Pet XP',ja:'個体経験値',ko:'개체 XP'})[lang]||'Pet XP'}
function syncDream(){
 const on=!!data.idleSince,lock=on&&data.idlePet&&C.validIndividual(data,data.idlePet.id,data.idlePet.key)?data.idlePet:null,id=lock?lock.id:C.appearanceOwned(data).includes(data.appearance)?data.appearance:C.appearanceOwned(data)[0],pet=lock?lock.key:id===data.appearance?C.appearanceKey(data):C.primaryIndividual(id),form=id&&(C.activePureForm(data,id,pet)?.id||C.activeForm?.(C.individualView(data,id,pet)||data,id)?.id)||'',w=dreamLabels[lang]||dreamLabels.en;
 dream.dataset.mode=on?'battle':'sleep';dream.dataset.creature=id||'';dream.dataset.pet=pet;dream.dataset.form=form;dream.setAttribute('aria-label',w[0]+' · '+(on?w[2]:w[1])+(id?' · '+creatureName(id):''));const caption=dream.querySelector('.dreamCaption'),harvest=C.idleHarvestReport(data);caption.textContent=on&&lock?idlePetName(id,pet)+' · '+(harvest?.petXP||0)+' XP':w[0]+' · '+(on?w[2]:w[1]);caption.title=caption.textContent;dreamButton.querySelector('span:not(.journeyActionOrb)').textContent=w[3];dreamButton.setAttribute('aria-label',w[3]);dreamButton.title=w[3];dreamButton.disabled=on||journeyIdlePending;dreamButton.setAttribute('aria-pressed',String(on));dreamStop.querySelector('span:not(.journeyActionOrb)').textContent=w[4];dreamStop.setAttribute('aria-label',w[4]);dreamStop.title=w[4];dreamStop.disabled=!on||journeyIdlePending;dreamStop.setAttribute('aria-pressed',String(!on));dreamHero.hidden=!id;
 const artKey=[id,pet,form,on,journeyRegion,routeMotionPreference.matches].join(':');
 if(id&&artKey!==dreamKey){
  dreamKey=artKey;let src='assets/portraits/'+id+'.png?v=68',mirror=false;
  if(on&&!routeMotionPreference.matches){const a=markerArt(id,{desired:'right',side:'right'},form);src=a.src;mirror=!!a.mirror;}
  else if(form==='wave-dragon')src='assets/wave32/form-front.webp?v=96';else if(id===25&&form)src='assets/forms/25/side-crouch.webp?v=85-form';
  dreamHeroImg.src=src;dreamHero.dataset.mirror=String(mirror);
  const nose=id===25&&form?[66,85]:dreamNoses[id-25]||[50,62];dreamHero.style.setProperty('--nx',nose[0]+'%');dreamHero.style.setProperty('--ny',nose[1]+'%');
  foeRoster=C.ALL.filter(n=>C.isOrdinary(n)&&n!==id&&C.tribeIndex(n)===(journeyRegion==='water'?1:0));foeCursor=(Math.max(0,id-25)*7)%Math.max(1,foeRoster.length);updateDreamFoe();
 }
 if(on&&!dreamLastIdle&&foeRoster.length)updateDreamFoe();dreamLastIdle=on;
 challengeRune.title=J('challenge')+' '+stageLabel(data.stageCleared+1);challengeRune.setAttribute('aria-label',challengeRune.title);challengeRune.querySelector('small').textContent=J('challenge');challengeRune.disabled=isFighting||autoMode;autoRune.setAttribute('aria-pressed',String(autoMode));autoRune.title=autoMode?w[6]:w[5];autoRune.setAttribute('aria-label',autoRune.title);autoRune.querySelector('small').textContent=autoMode?w[6]:w[5];autoRune.disabled=(isFighting&&!autoMode)||C.journeyLocation(data).practice;syncDreamScenery();
}
routeMotionPreference.addEventListener?.('change',()=>{if(active)syncDream()});
window.addEventListener('resize',()=>{if(active)syncDream()},{passive:true});
/* Compact live accounting plus a native, dismissible result card. */
const harvestWords={
 en:{live:'This session',last:'Last harvest',title:'Idle harvest',credited:'Already added to your account',xp:'Experience',coins:'Gold · Leaves',weapons:'Loot',done:'Done'},
 zh:{live:'本轮实时收获',last:'上次挂机收获',title:'挂机收获',credited:'以下收获已自动到账',xp:'经验',coins:'金币 · 星叶',weapons:'掉落物品',done:'完成'},
 ja:{live:'今回の収穫',last:'前回の収穫',title:'放置探索の収穫',credited:'報酬はすでに加算済みです',xp:'経験値',coins:'ゴールド · 星葉',weapons:'獲得アイテム',done:'完了'},
 ko:{live:'이번 탐험 수확',last:'지난 탐험 수확',title:'자동 탐험 수확',credited:'아래 보상은 이미 지급되었습니다',xp:'경험치',coins:'골드 · 별잎',weapons:'획득 아이템',done:'완료'}
};
const HW=()=>harvestWords[lang]||harvestWords.en;
const harvestSummary=document.createElement('div');harvestSummary.id='jHarvestSummary';harvestSummary.hidden=true;
harvestSummary.innerHTML='<span id="jHarvestTitle"></span><span class="harvest-live-values"><span id="jHarvestXP"></span><span id="jHarvestCoins"></span><span id="jHarvestPetXP" hidden></span><span id="jHarvestWeapons" hidden></span></span><button id="jHarvestLast" type="button" hidden></button>';
$('journeyControls').insertBefore(harvestSummary,$('journeyActions'));dreamMap.append($('jHarvestLast'));
const harvestDialog=document.createElement('dialog');harvestDialog.id='idleHarvestDialog';harvestDialog.setAttribute('aria-labelledby','harvestDialogTitle');
harvestDialog.innerHTML='<div class="harvest-banner"><div class="harvest-emblem" aria-hidden="true">✿</div><h2 id="harvestDialogTitle"></h2><p id="harvestCredited"></p></div><div class="harvest-details"><div class="harvest-reward xp"><span class="harvest-icon" aria-hidden="true">✦</span><span><small id="harvestXPLabel"></small><strong id="harvestXPValue"></strong></span></div><div class="harvest-reward coins"><span class="harvest-icon" aria-hidden="true">✿</span><span><small id="harvestCoinsLabel"></small><strong id="harvestCoinsValue"></strong></span></div><div class="harvest-reward pet" id="harvestPet" hidden><span class="harvest-icon" aria-hidden="true">✦</span><span><small id="harvestPetLabel"></small><strong id="harvestPetValue"></strong><small id="harvestPetLevel"></small></span></div></div><section id="harvestItemSection" hidden><h3 id="harvestItemsLabel"></h3><ul id="harvestItems"></ul></section><button type="button" id="harvestDone" class="action"></button>';
document.body.append(harvestDialog);
const countDrops=h=>h.items.reduce((n,i)=>n+i.count,0);
// Keep the spoken/readable value intact while rendering numerical runs as raised game lettering.
function journeyNumberText(el,text){if(el.textContent===text&&el.querySelector('.journeyNumber'))return;el.replaceChildren(...String(text).split(/([+×]?\d+(?:\/\d+)?)/g).filter(Boolean).map(part=>{if(!/^[+×]?\d/.test(part))return document.createTextNode(part);const item=document.createElement('b');item.className='journeyNumber';item.textContent=part;return item}))}
function refreshHarvest(){
 const h=C.idleHarvestReport(data),w=HW();
 harvestSummary.hidden=!h; if(!h)return;
 const live=!!data.idleSince,count=countDrops(h);
 harvestSummary.classList.toggle('active',live);
 $('jHarvestTitle').textContent=live?w.live:w.last;
 journeyNumberText($('jHarvestXP'),'✦ '+w.xp+' +'+h.xp);
 journeyNumberText($('jHarvestCoins'),'✿ '+w.coins+' +'+h.coins);
 const hp=$('jHarvestPetXP');hp.hidden=!h.petId||!h.petKey;if(!hp.hidden){journeyNumberText(hp,idlePetXPTxt()+' +'+(h.petXP||0));hp.title=idlePetName(h.petId,h.petKey)}
 $('jHarvestWeapons').hidden=!count;journeyNumberText($('jHarvestWeapons'),count?w.weapons+' ×'+count:'');
 $('jHarvestLast').hidden=live;$('jHarvestLast').textContent='›';$('jHarvestLast').setAttribute('aria-label',w.last);
}
function showHarvest(h=C.idleHarvestReport(data)){
 if(!h||!h.endedAt)return;
 const w=HW();
 $('harvestDialogTitle').textContent=w.title;$('harvestCredited').textContent=w.credited;
 $('harvestXPLabel').textContent=w.xp;$('harvestXPValue').textContent='+'+h.xp;
 $('harvestCoinsLabel').textContent=w.coins;$('harvestCoinsValue').textContent='+'+h.coins;
 $('harvestPet').hidden=!h.petId||!h.petKey;if(!$('harvestPet').hidden){$('harvestPetLabel').textContent=idlePetName(h.petId,h.petKey)+' · '+idlePetXPTxt();$('harvestPetValue').textContent='+'+(h.petXP||0);$('harvestPetLevel').textContent=h.petLevelStart&&h.petLevel?'Lv '+h.petLevelStart+(h.petLevel!==h.petLevelStart?' → '+h.petLevel:''):''}
 $('harvestItemsLabel').textContent=w.weapons;$('harvestItemSection').hidden=!h.items.length;
 $('harvestItems').replaceChildren(...h.items.map(i=>{const li=document.createElement('li'),label=document.createElement('span'),n=document.createElement('b');label.textContent=i.name?.[lang]||i.name?.en||Object.values(i.name||{})[0]||i.id;n.textContent='×'+i.count;li.append(label,n);return li}));
 $('harvestDone').textContent=w.done;
 if(!harvestDialog.open)harvestDialog.showModal();$('harvestDone').focus();
}
$('harvestDone').onclick=()=>harvestDialog.close();
$('jHarvestLast').onclick=()=>showHarvest();
harvestDialog.addEventListener('cancel',e=>{e.preventDefault();harvestDialog.close()});
harvestDialog.addEventListener('close',()=>{if(active)dreamButton.focus()});
window.addEventListener('keydown',e=>{if(harvestDialog.open&&e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();harvestDialog.close()}},true);

function render(){if(!active)return;syncChapterMap();syncRepresentative();journeyBackLabel.textContent=journeyBackNames[lang]||journeyBackNames.en;journeyBackButton.setAttribute('aria-label',J('back'));journeyBackButton.title=journeyBackLabel.textContent;$('journeyTitle').textContent=J('title');$('journeyChapter').textContent=chapterLabel();drawNodes();refreshStats()}
function refreshStats(){if(!active)return;syncChapterMap();syncRepresentative();syncPlayerMarker();refreshHarvest();updateWorldMap();journeyNumberText($('jLevel'),T('level')+' '+C.lv(data)+' · '+J('xp')+' '+(data.xp%100)+'/100');journeyNumberText($('jProgress'),C.journeyLocation(data).chapterWins+'/200 · '+(roundWords[lang]||roundWords.en)[1]+' '+C.journeyTotal(data));$('jXPBar').style.width=(data.xp%100)+'%';updateFloatingStage(selected);
 $('jChallenge').textContent=isFighting?J('fighting'):(selected<=data.stageCleared?J('replay'):J('challenge'))+' · '+stageLabel(selected);$('jChallenge').disabled=isFighting||autoMode;autoUI();
 $('jIdle').textContent=data.idleSince?T('idleStop'):T('idleStart');$('jIdleLabel').textContent=(data.idleSince?J('idleOn'):J('idleOff'))+' · '+T('idleRate');
 $('jBattleStatus').textContent=showedReward||(isFighting?J('fighting'):J('battle'));arena.classList.toggle('fighting',isFighting);arena.classList.toggle('idleLoop',!isFighting&&!!data.idleSince);page.dataset.stage=String(selected);page.dataset.cleared=String(data.stageCleared);page.dataset.round=String(C.journeyRound(data));page.dataset.total=String(C.journeyTotal(data));syncDream()
}
// Keep the real battle in its same-origin frame so the challenge click can
// start the already-preloaded soundtrack in the existing, activated document.
function fight(){
 window.RootIdlePreview?.stop();window.Mage25?.stopPreview();
 if(isFighting||modeSelectionPending)return;bootstrapController?.abort();const expected=C.journeyContext(data,selected);if(!expected.practice&&selected!==expected.stage)return;
 save();const live=C.loadPersisted(localStorage),context=C.journeyContext(live,selected);if(JSON.stringify(expected)!==JSON.stringify(context)){data=live;selected=context.stage;header();render();return}data=live;try{sessionStorage.setItem(RETURN_KEY,String(context.stage));sessionStorage.setItem(ROUND_KEY,String(context.round));sessionStorage.setItem(CONTEXT_KEY,JSON.stringify(context))}catch{return}
 isFighting=true;stopSceneClock();battleStartTotal=C.journeyTotal(data);autoUI();
 window.GameMusic?.enterBattle(context.region);
 battleFrame=document.createElement('iframe');battleFrame.id='challengeFrame';
 battleFrame.title=J('challenge');battleFrame.allow='autoplay';battleFrame.src=BATTLE_URL;
 battleFrame.style.cssText='position:fixed;inset:0;width:100%;height:100%;border:0;z-index:10000;background:#33432c';
 document.getElementById('app').inert=true;document.getElementById('app').style.visibility='hidden';
 document.body.append(battleFrame);
 try{history.pushState({mengbeastBattle:true},'','#challenge')}catch{}
 window.BattleNav?.onFight(battleFrame);if(!window.BattleNav?.isBrowsing())battleFrame.focus();if(autoMode)monitorAuto(battleFrame);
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
 if(shouldContinue&&active&&!C.journeyLocation(data).practice&&C.journeyTotal(data)===before+1){
  selected=data.stageCleared+1;autoUI();window.BattleNav?.onReturn(true);
  autoNext=setTimeout(()=>{autoNext=0;if(autoMode&&active&&!isFighting){selected=data.stageCleared+1;fight()}},1150);
 }else{autoMode=false;window.BattleNav?.onReturn(false);autoUI();if(active&&!isFighting)refreshStats()}
}
window.addEventListener('popstate',()=>{if(battleFrame)returnFromBattle()});
function restoreJourney(){try{data=C.loadPersisted(localStorage,'mengbeast-city-v2-state');header()}catch{}let remembered;try{remembered=sessionStorage.getItem(RETURN_KEY);if(remembered!==null)sessionStorage.removeItem(RETURN_KEY);sessionStorage.removeItem(ROUND_KEY);sessionStorage.removeItem(CONTEXT_KEY)}catch{}if(!remembered){if(location.hash==='#journey')open();return;}const n=Math.floor(Number(remembered));if(!Number.isFinite(n)||n<1)return;open();selected=C.journeyLocation(data).practice?Math.max(1,Math.min(20,n)):C.journeyContext(data).stage;render()}
window.addEventListener('pageshow',restoreJourney);
$('jAlly1').onclick=()=>{const a=$('jAlly1'),id=Number(a.dataset.creature);window.Mage25?.stopPreview();window.RootIdlePreview?.stop();if(id===26)window.RootIdlePreview?.play(a,'right',true);else if(id===25&&!a.dataset.form)window.Mage25?.playPreview(a,'icon',true);else a.animate([{transform:"scale(1)"},{transform:"translateY(-5px) scale(1.06)"},{transform:"scale(1)"}],{duration:600,easing:"ease-in-out"});};$('jAlly2').onclick=()=>{window.RootIdlePreview?.stop();window.Mage25?.playPreview($('jAlly2'),'icon',true)};$('journeyBack').onclick=leave;$('jChallenge').onclick=fight;$('jAutoChallenge').onclick=toggleAuto;$('jIdle').onclick=async()=>{if(journeyIdlePending)return;journeyIdlePending=true;const action=data.idleSince?'stop':'start';dreamButton.disabled=dreamStop.disabled=true;$('jIdle').disabled=true;try{const r=await requestIdleAction(action);if(r&&r.performed&&action==='stop'&&r.result?.endedAt&&active)showHarvest(r.result)}finally{journeyIdlePending=false;$('jIdle').disabled=false;if(active)refreshStats()}};
// Legacy arena is CSS-hidden. Its artwork is loaded only if revealed/interacted with; current realm guests are set in setRealmGuests.
window.Journey={open,close:leave,isOpen:()=>active,isFighting:()=>isFighting,returnFromBattle,refreshStats,languageChanged:render};
})();
