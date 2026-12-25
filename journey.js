(function(){'use strict';
const page=$('journeyPage'),arena=$('journeyArena'),nodes=$('journeyNodes');
let active=false,selected=1,isFighting=false,showedReward='',battleFrame=null;
const BATTLE_URL='battle.html?v=68';
const RETURN_KEY='starseed.journey.returnStage';
const points=[[51,70.8],[46,67.8],[42,64.8],[55,62.6],[64,59.9],[57,57.2],[43,55.1],[30,52.6],[24,49.9],[37,47.8],[54,45.5],[65,42.3],[59,38.7],[43,36.1],[37,33.5],[49,31.3],[64,28.6],[55,25.2],[38,22.1],[53,18.8]];
const L={
en:{back:'‹ City',title:'Wandering',chapter:'Leafwood valley · Chapter 1',stage:'Stage',boss:'Guardian',challenge:'Challenge',cleared:'Cleared',locked:'Locked',current:'Current',allDone:'Chapter complete',idle:'Idle exploration',idleOn:'Idle exploration running',idleOff:'Idle exploration off',battle:'Battle preview',fighting:'Fighting…',victory:'Victory',xp:'XP',bonus:'Guardian bonus',reward:'Reward',replay:'Replay'},
zh:{back:'‹ 主城',title:'游离',chapter:'卷叶山谷 · 第一章',stage:'第',boss:'守关',challenge:'挑战',cleared:'已通关',locked:'未解锁',current:'当前',allDone:'第一章完成',idle:'挂机探索',idleOn:'挂机探索中',idleOff:'挂机未开启',battle:'战斗预览',fighting:'战斗中…',victory:'胜利',xp:'经验',bonus:'守关奖励',reward:'奖励',replay:'再次挑战'},
ja:{back:'‹ 街',title:'放浪',chapter:'巻葉の谷 · 第1章',stage:'ステージ',boss:'守護者',challenge:'挑戦',cleared:'クリア',locked:'未解放',current:'現在',allDone:'章をクリア',idle:'放置探索',idleOn:'放置探索中',idleOff:'放置探索停止中',battle:'戦闘プレビュー',fighting:'戦闘中…',victory:'勝利',xp:'経験値',bonus:'守護報酬',reward:'報酬',replay:'再挑戦'},
ko:{back:'‹ 도시',title:'방랑',chapter:'잎사귀 계곡 · 제1장',stage:'스테이지',boss:'수호자',challenge:'도전',cleared:'완료',locked:'잠김',current:'현재',allDone:'챕터 완료',idle:'자동 탐험',idleOn:'자동 탐험 중',idleOff:'자동 탐험 꺼짐',battle:'전투 미리보기',fighting:'전투 중…',victory:'승리',xp:'경험치',bonus:'수호 보상',reward:'보상',replay:'재도전'}
};
const J=k=>L[lang]?.[k]||L.en[k],stageLabel=n=>lang==='zh'?J('stage')+n+'关':J('stage')+' '+n;
function open(){window.BattlePacks?.warm(data.owned.some(C.isOrdinary),data.owned.some(C.isElite));active=true;selected=Math.min(20,data.stageCleared+1);page.hidden=false;page.dataset.active='true';document.body.dataset.journey='open';render();$('journeyBack').focus()}
function leave(){window.RootIdlePreview?.stop();window.Mage25?.stopPreview();active=false;page.hidden=true;page.dataset.active='false';document.body.dataset.journey='closed';$('view').focus()}
function drawNodes(){const current=Math.min(20,data.stageCleared+1);$('routeLine').setAttribute('points',points.map(p=>p.join(',')).join(' '));
 nodes.replaceChildren(...points.map((pt,i)=>{const n=i+1,cleared=n<=data.stageCleared,avail=n<=current,boss=n%5===0,b=document.createElement('button');b.type='button';b.className='stageNode'+(boss?' boss':'')+(cleared?' passed':n===current?' current':'')+(n===selected?' selected':'');b.style.left=pt[0]+'%';b.style.top=pt[1]+'%';b.dataset.stage=n;b.disabled=!avail||isFighting;b.setAttribute('aria-label',stageLabel(n)+' · '+J(cleared?'cleared':avail?'current':'locked')+(boss?' · '+J('boss'):''));b.innerHTML='<span>'+ (cleared?'✓':n)+'</span>';b.onclick=()=>{selected=n;showedReward='';render()};return b}));
}
function render(){if(!active)return;$('journeyBack').textContent=J('back');$('journeyTitle').textContent=J('title');$('journeyChapter').textContent=J('chapter');drawNodes();refreshStats()}
function refreshStats(){if(!active)return;$('journeyResources').textContent=T('level')+' '+C.lv(data)+' · ✿ '+data.coins;$('jLevel').textContent=T('level')+' '+C.lv(data)+' · '+J('xp')+' '+(data.xp%100)+'/100';$('jProgress').textContent=J('cleared')+' '+data.stageCleared+'/20';$('jXPBar').style.width=(data.xp%100)+'%';$('journeyStageLabel').textContent=data.stageCleared===20?J('allDone'):stageLabel(selected)+(selected%5===0?' · '+J('boss'):'');
 $('jChallenge').textContent=isFighting?J('fighting'):(selected<=data.stageCleared?J('replay'):J('challenge'))+' · '+stageLabel(selected);$('jChallenge').disabled=isFighting;
 $('jIdle').textContent=data.idleSince?T('idleStop'):T('idleStart');$('jIdleLabel').textContent=(data.idleSince?J('idleOn'):J('idleOff'))+' · '+T('idleRate');
 $('jBattleStatus').textContent=showedReward||(isFighting?J('fighting'):J('battle'));arena.classList.toggle('fighting',isFighting);arena.classList.toggle('idleLoop',!isFighting&&!!data.idleSince);page.dataset.stage=String(selected);page.dataset.cleared=String(data.stageCleared)
}
// Keep the real battle in its same-origin frame so the challenge click can
// start the already-preloaded soundtrack in the existing, activated document.
function fight(){
 window.RootIdlePreview?.stop();window.Mage25?.stopPreview();
 if(isFighting||selected>Math.min(20,data.stageCleared+1))return;
 save();try{sessionStorage.setItem(RETURN_KEY,String(selected))}catch{}
 isFighting=true;
 window.GameMusic?.enterBattle();
 battleFrame=document.createElement('iframe');battleFrame.id='challengeFrame';
 battleFrame.title=J('challenge');battleFrame.allow='autoplay';battleFrame.src=BATTLE_URL;
 battleFrame.style.cssText='position:fixed;inset:0;width:100%;height:100%;border:0;z-index:10000;background:#33432c';
 document.getElementById('app').inert=true;document.getElementById('app').style.visibility='hidden';
 document.body.append(battleFrame);
 try{history.pushState({mengbeastBattle:true},'','#challenge')}catch{}
 battleFrame.focus();
}
function returnFromBattle(){
 if(!battleFrame)return;
 // The battle writes rewards into the shared local save. Restore that state
 // in the existing city instead of downloading and decoding the entire city again.
 window.GameMusic?.leaveBattle();
 battleFrame.remove();battleFrame=null;isFighting=false;
 const app=document.getElementById('app');app.inert=false;app.style.visibility='';
 try{history.replaceState(null,'','#journey')}catch{}
 restoreJourney();

}
window.addEventListener('popstate',()=>{if(battleFrame)returnFromBattle()});
function restoreJourney(){try{data=C.normalize(JSON.parse(localStorage.getItem('mengbeast-city-v2-state')||'null'));header()}catch{}let remembered;try{remembered=sessionStorage.getItem(RETURN_KEY);if(remembered!==null)sessionStorage.removeItem(RETURN_KEY)}catch{}if(!remembered){if(location.hash==='#journey')open();return;}const n=Math.floor(Number(remembered));if(!Number.isFinite(n)||n<1)return;open();selected=Math.min(20,data.stageCleared+1,n);render()}
window.addEventListener('pageshow',restoreJourney);
$('jAlly1').onclick=()=>{window.Mage25?.stopPreview();window.RootIdlePreview?.play($('jAlly1'),'right',true)};$('jAlly2').onclick=()=>{window.RootIdlePreview?.stop();window.Mage25?.playPreview($('jAlly2'),'icon',true)};$('journeyBack').onclick=leave;$('jChallenge').onclick=fight;$('jIdle').onclick=()=>{if(data.idleSince)C.stopIdle(data);else C.startIdle(data);save();header();refreshStats()};
window.Mage25?.ready.then(ok=>{if(ok&&!$('jAlly2').dataset.playing){const src=window.Mage25.staticIcon();if(src)$('jAlly2').src=src}});
window.Journey={open,close:leave,isOpen:()=>active,isFighting:()=>isFighting,returnFromBattle,refreshStats,languageChanged:render};
})();
