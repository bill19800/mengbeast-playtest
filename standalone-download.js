/* Standalone downloader; only resource/cache status, no game state initialization. */
(function(g){'use strict';
const words={
 zh:{title:'完整游戏资源（可选）',intro:'提前下载完整游戏资源，包括原画、动画、音乐及战斗素材。建议连接 Wi-Fi。',download:'下载完整资源',pause:'暂停',pausing:'正在暂停…',resume:'继续下载',retry:'重试',complete:'已完整下载',loading:'正在下载',paused:'已暂停',checking:'检查浏览器缓存…',unsupported:'当前浏览器不支持完整资源缓存，仍可正常在线游戏。',error:'下载未完成，已保存的资源会保留。可以重试。',size:'资源总大小',stored:'已保存',files:'文件',space:'浏览器估计剩余容量',insufficient:'预计剩余容量不足，请释放设备空间后再试。',caution:'只保存在当前设备和浏览器；系统可能清理缓存。清除网站数据也可能删除玩家存档，请勿为释放空间清除网站数据。',refresh:'重新检查',waiting:'请保持本页面打开；关闭后可再次继续。',controller:'下载完成后若仍加载网络，请重新打开游戏。',unknown:'无法读取资源大小',current:'当前章节预下载'},
 en:{title:'Full game resources (optional)',intro:'Download original game art, animation, music and battle resources. Wi-Fi recommended.',download:'Download full resources',pause:'Pause',pausing:'Pausing…',resume:'Continue download',retry:'Retry',complete:'Full download complete',loading:'Downloading',paused:'Paused',checking:'Checking browser cache…',unsupported:'Full caching is unavailable in this browser. Online play is still available.',error:'Download incomplete. Saved files will be retained; retry anytime.',size:'Total resource size',stored:'Saved',files:'files',space:'Estimated browser space available',insufficient:'Estimated storage is insufficient. Free device space and try again.',caution:'Stored on this device and browser only; the system may evict cached files. Clearing website data can also erase your game save, so do not clear it to free space.',refresh:'Check again',waiting:'Keep this page open; continue later if you close it.',controller:'If the game still downloads after finishing, reopen it.',unknown:'Resource size unavailable',current:'Current chapter download'},
 ja:{title:'ゲーム全素材（任意）',intro:'イラスト、アニメーション、音楽、戦闘素材をまとめて取得します。Wi-Fiを推奨します。',download:'全素材をダウンロード',pause:'一時停止',pausing:'停止中…',resume:'続行',retry:'再試行',complete:'全素材取得済み',loading:'ダウンロード中',paused:'一時停止中',checking:'キャッシュを確認中…',unsupported:'このブラウザは全素材キャッシュに対応していません。オンラインプレイは可能です。',error:'未完了です。保存済みファイルを維持し、再試行できます。',size:'素材の合計サイズ',stored:'保存済み',files:'ファイル',space:'推定空き容量',insufficient:'空き容量が不足しています。端末の空き容量を確保してください。',caution:'この端末・ブラウザにのみ保存され、OSがキャッシュを消去する場合があります。サイトデータの消去はセーブデータも失う可能性があるため行わないでください。',refresh:'再確認',waiting:'ページを開いたままにしてください。後で再開できます。',controller:'完了後も通信する場合はゲームを開き直してください。',unknown:'素材サイズ不明',current:'現在の章のダウンロード'},
 ko:{title:'전체 게임 자료 (선택)',intro:'원본 그림, 애니메이션, 음악과 전투 자료를 받습니다. Wi-Fi를 권장합니다.',download:'전체 자료 받기',pause:'일시정지',pausing:'일시정지 중…',resume:'이어 받기',retry:'다시 시도',complete:'전체 다운로드 완료',loading:'다운로드 중',paused:'일시정지됨',checking:'브라우저 캐시 확인 중…',unsupported:'이 브라우저에서는 전체 캐시를 지원하지 않습니다. 온라인 플레이는 가능합니다.',error:'완료되지 않았습니다. 저장된 파일은 유지되며 다시 시도할 수 있습니다.',size:'전체 자료 크기',stored:'저장됨',files:'파일',space:'브라우저 예상 남은 공간',insufficient:'예상 공간이 부족합니다. 기기 공간을 확보한 후 다시 시도하세요.',caution:'현재 기기와 브라우저에만 저장됩니다. 시스템이 캐시를 지울 수 있습니다. 사이트 데이터를 지우면 게임 저장도 사라질 수 있으니 공간 확보를 위해 지우지 마세요.',refresh:'다시 확인',waiting:'페이지를 열어 두세요. 닫아도 나중에 이어 받을 수 있습니다.',controller:'완료 후에도 다운로드하면 게임을 다시 여세요.',unknown:'자료 크기를 읽을 수 없음',current:'현재 장 다운로드'}
};
const language=()=>((document.getElementById('lang')?.value||document.documentElement.lang||'en').split('-')[0]),W=()=>words[language()]||words.en;
const approx=()=>({zh:'约214 MB · 建议预留300 MB',en:'About 214 MB · allow 300 MB',ja:'約214MB（300MBの空きを推奨）',ko:'약 214MB (300MB 여유 권장)'})[language()]||'About 214 MB · tap for details';
const fmt=n=>Number.isFinite(n)?(n>=1048576?(n/1048576).toFixed(1)+' MiB':n>=1024?Math.ceil(n/1024)+' KiB':Math.max(0,Math.floor(n))+' B'):'—';
const nfmt=n=>Number.isFinite(n)?Math.floor(n).toLocaleString(language()):'—';
let panel,state={supported:null,status:'checking'},busy=false,pausing=false,infoPending=null,epoch=0;
function normalize(raw={}){
 const patch={...raw};
 if(!Number.isFinite(patch.doneFiles)&&Number.isFinite(raw.done))patch.doneFiles=raw.done;
 if(!Number.isFinite(patch.totalFiles)&&Number.isFinite(raw.total))patch.totalFiles=raw.total;
 if(!Number.isFinite(patch.doneBytes)&&Number.isFinite(raw.bytes))patch.doneBytes=raw.bytes;
 if(!Number.isFinite(patch.totalBytes)&&Number.isFinite(raw.bytesTotal))patch.totalBytes=raw.bytesTotal;
 return patch;
}
function statusName(){
 if(pausing)return 'pausing';
 const s=String(state.status||'').toLowerCase();
 if(busy||['running','loading','downloading','active'].includes(s))return 'loading';
 if(state.supported===null||s==='checking')return 'checking';
 if(!state.supported)return 'unsupported';
 if(Number.isFinite(state.totalFiles)&&state.totalFiles>0&&state.doneFiles===state.totalFiles&&Number.isFinite(state.totalBytes)&&state.totalBytes>0&&state.doneBytes>=state.totalBytes)return state.controlled===true&&state.ready===true?'complete':'cached';
 if(['error','failed','retry','quota','unsupported'].includes(s))return 'error';
 if(['paused','cancelled','canceled','stopped'].includes(s))return 'paused';
 return 'idle';
}
function draw(){
 if(!panel)return;const w=W(),status=statusName(),total=state.totalBytes,files=state.totalFiles,bytes=Math.max(0,state.doneBytes||0),count=Math.max(0,state.doneFiles||0),remaining=Number.isFinite(total)?Math.max(0,total-bytes):null;
 panel.dataset.status=status;panel.querySelector('h3').textContent=w.title;panel.querySelector('.fgdSummarySize').textContent=Number.isFinite(state.totalBytes)?w.size+': '+fmt(state.totalBytes):approx();panel.querySelector('.fgdIntro').textContent=w.intro;
 const size=panel.querySelector('.fgdSize');size.textContent=Number.isFinite(total)?w.size+': '+fmt(total)+' · '+nfmt(files)+' '+w.files:w.unknown;size.title=Number.isFinite(total)?nfmt(total)+' B':'';
 const cachedLabel=({zh:'资源已缓存，重新打开游戏后可复用',en:'Files cached. Reopen the game to use them.',ja:'素材は保存済みです。ゲームを開き直してください。',ko:'자료 저장 완료. 게임을 다시 여세요.'})[language()]||'Files cached. Reopen the game.';
 const progress=panel.querySelector('progress'),metric=panel.querySelector('.fgdMetric');progress.hidden=!Number.isFinite(total)||total<=0;progress.max=Math.max(1,total||1);progress.value=Math.min(progress.max,bytes);progress.setAttribute('aria-label',w.stored);
 metric.textContent=Number.isFinite(total)?w.stored+': '+fmt(bytes)+' / '+fmt(total)+' · '+nfmt(count)+' / '+nfmt(files)+' '+w.files:'';metric.title=Number.isFinite(total)?nfmt(bytes)+' / '+nfmt(total)+' B':'';
 const available=Number.isFinite(state.quota)&&Number.isFinite(state.usage)?Math.max(0,state.quota-state.usage):null,insufficient=available!==null&&remaining!==null&&available<remaining;
 const storage=panel.querySelector('.fgdStorage');storage.textContent=available!==null?w.space+': '+fmt(available)+(insufficient?' · '+w.insufficient:''):'';storage.classList.toggle('warning',insufficient);storage.hidden=!storage.textContent;
 const message=panel.querySelector('.fgdStatus');message.textContent=status==='loading'?w.loading+' · '+w.waiting:status==='pausing'?w.pausing:status==='checking'?w.checking:status==='unsupported'?w.unsupported:status==='error'?w.error:status==='paused'?w.paused:status==='complete'?w.complete:status==='cached'?cachedLabel:'';
 if(state.reason&&['unsupported','error'].includes(status)){const r=String(state.reason);message.textContent+=' · '+r;}message.title='';
 panel.querySelector('.fgdWarning').textContent=w.caution;
 const btn=panel.querySelector('.fgdMain'),check=panel.querySelector('.fgdCheck');
 btn.textContent=status==='loading'?w.pause:status==='pausing'?w.pausing:status==='complete'?w.complete:status==='cached'?cachedLabel:status==='error'?w.retry:status==='paused'||count>0?w.resume:w.download;
 btn.disabled=['checking','unsupported','pausing','complete','cached'].includes(status)||insufficient&&status!=='loading';
 check.textContent=w.refresh;check.hidden=status==='loading'||status==='pausing';check.disabled=!!infoPending;document.getElementById('resourceReload').hidden=status!=='cached';paintPage();
}
async function refresh(){
 if(infoPending||busy)return infoPending;
 if(!g.FullGameDownload){state={...state,supported:false,status:'unsupported'};draw();return}
 state={...state,supported:null,status:'checking'};draw();
 const token=epoch;
 infoPending=(async()=>{try{const info=normalize(await g.FullGameDownload.info());if(epoch===token){state={...state,...info,status:info.status||'idle'};if(!info.supported)state.status='unsupported'}}catch(e){if(epoch===token)state={...state,supported:false,status:'unsupported',reason:String(e?.message||e)}}finally{infoPending=null;draw()}})();return infoPending;
}
async function action(){
 if(!g.FullGameDownload||state.supported!==true||pausing)return;
 if(busy){pausing=true;draw();try{const v=await g.FullGameDownload.pause();if(v&&typeof v==='object')state={...state,...normalize(v)}}catch{}finally{pausing=false;draw()}return}
 const token=++epoch;busy=true;state={...state,status:'loading'};draw();
 try{const result=await g.FullGameDownload.start(p=>{if(epoch===token){state={...state,...normalize(p)};draw()}});if(epoch===token){state={...state,...normalize(result||{})};if(!result?.status)state.status=result?.ok===false?'error':'idle'}}
 catch(e){if(epoch===token){const x=e?.name==='AbortError'?'paused':'error';state={...state,status:x,reason:String(e?.message||e)}}}
 finally{if(epoch===token){busy=false;pausing=false;draw()}}
}

const pageWords={
 zh:{brand:'呆萌大陆',heading:'游戏资源下载',sub:'下载一次，后续从这个浏览器进入游戏时可优先使用缓存。无需先进入游戏。',enter:'进入游戏（无需完整下载）',return:'重新打开下载页',notice:'下载完全自愿；点击进入游戏将停止当前下载，但保留已缓存资源。',language:'语言'},
 en:{brand:'Mengbeast',heading:'Game resource downloader',sub:'Download first, then the game can reuse cached resources in this browser. No need to launch the game first.',enter:'Enter game (download not required)',return:'Reopen downloader',notice:'Downloading is optional. Entering the game stops the current download but keeps cached files.',language:'Language'},
 ja:{brand:'萌獣大陸',heading:'ゲーム素材ダウンロード',sub:'ゲームを始める前に素材を取得できます。このブラウザのキャッシュを再利用します。',enter:'ゲームへ（全素材取得は任意）',return:'ダウンロード画面を開き直す',notice:'ダウンロードは任意です。ゲームに進むと取得を停止しますが、保存済みの素材は残ります。',language:'言語'},
 ko:{brand:'멍비스트',heading:'게임 자료 다운로드',sub:'게임을 실행하기 전에 자료를 받을 수 있습니다. 이후 이 브라우저의 캐시를 재사용합니다.',enter:'게임 시작 (전체 다운로드 선택)',return:'다운로드 화면 다시 열기',notice:'다운로드는 선택 사항입니다. 게임을 열면 다운로드가 중단되지만 저장된 자료는 유지됩니다.',language:'언어'}
};
function paintPage(){const w=pageWords[language()]||pageWords.en;document.documentElement.lang=language();document.title=w.brand+' · '+w.heading;document.getElementById('brand').textContent=w.brand;document.getElementById('pageTitle').textContent=w.heading;document.getElementById('pageSub').textContent=w.sub;document.getElementById('playGame').textContent=w.enter;document.getElementById('resourceReload').textContent=w.return;document.getElementById('pageNotice').textContent=w.notice;document.getElementById('langLabel').textContent=w.language;document.getElementById('lang').setAttribute('aria-label',w.language)}
function mount(){
 if(panel)return;panel=document.getElementById('standaloneFullDownload');if(!panel)return;
 panel.querySelector('.fgdMain').onclick=action;panel.querySelector('.fgdCheck').onclick=refresh;
 document.getElementById('resourceReload').onclick=()=>location.reload();
 // Explicit navigation may cancel active work; preserve every already verified file.
 document.getElementById('playGame').addEventListener('click',()=>{if(busy)try{g.FullGameDownload.pause()}catch{}});
 document.getElementById('lang').addEventListener('change',draw);
 draw();refresh();
}
g.StandaloneDownloadUI={mount,refresh};
mount();if(!panel)document.addEventListener('DOMContentLoaded',mount,{once:true});
})(window);
