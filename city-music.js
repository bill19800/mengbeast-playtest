(function(){'use strict';
const a=document.getElementById('cityMusic'),b=document.getElementById('musicToggle'),lang=document.getElementById('lang');if(!a||!b)return;
const tracks={forest:document.getElementById('challengeMusic'),water:document.getElementById('challengeMusicWater')};
const battleElement=region=>tracks[region]||null,allTracks=[a,...Object.values(tracks)].filter(Boolean);
const mobileEntry=/iPhone|iPad|iPod|Android|MicroMessenger/i.test(navigator.userAgent||"");let entryActivated=!mobileEntry||!!navigator.userActivation?.hasBeenActive;
let inBattle=false,battleRegion=null,journeyRegion=null,activeTrack=a,resetPending=null,enabled=true;
try{enabled=localStorage.getItem('city-music-enabled')!=='0'}catch(e){}
const labels={en:['Music on','Music off'],zh:['音乐开启','音乐关闭'],ja:['音楽オン','音楽オフ'],ko:['음악 켜기','음악 끄기']};
// One selected HTMLAudioElement owns the music in every scene. Each chapter map
// and its battle deliberately share the same element and playhead.
// The live-battle dock can display the real city or a separate browsing
// screen while the fight remains alive underneath. Music follows the visible
// scene rather than the mere existence of that hidden battle.
const separatePanels=new Set(['egg','shop','codex','profile','counter','bag']);
const separateDialogs='dialog[open]#spiritShopDialog,dialog[open]#equipmentShopDialog,dialog[open]#partyDialog,dialog[open]#teamSettingsDialog,dialog[open].ownedPetDetail,dialog[open].specialSpeciesPreview,#battleInspectHost';
function cityCovered(){const drawer=document.getElementById('drawer');return !!(drawer&&!drawer.hidden&&separatePanels.has(drawer.dataset.panel))||!!document.querySelector(separateDialogs)}
function wantedTrack(){const browse=document.body.dataset.battleBrowse;
 if(browse==='city')return cityCovered()?null:a;if(browse==='true')return null;
 if(inBattle)return battleElement(battleRegion);
 if(journeyRegion)return battleElement(journeyRegion);
 return cityCovered()?null:a;
}
function paint(){const t=labels[lang.value]||labels.en;b.textContent='♪';b.setAttribute('aria-pressed',String(enabled));b.setAttribute('aria-label',t[enabled?0:1]);b.title=t[enabled?0:1];
 document.body.dataset.music=enabled?(activeTrack?(activeTrack.paused?'waiting':'playing'):'scene-silent'):'muted';document.body.dataset.musicRegion=activeTrack===a?'city':activeTrack===tracks.water?'water':activeTrack===tracks.forest?'forest':'';
 document.body.dataset.challengeMusic=inBattle?(activeTrack===battleElement(battleRegion)&&activeTrack?(activeTrack.paused?'paused':'playing'):'paused'):'paused';document.body.dataset.challengeMusicRegion=inBattle?battleRegion||'':''}
function route(){
 const next=wantedTrack();activeTrack=next;
 // Never pause/seek the unchanged chapter element when map ⇄ challenge.
 for(const track of allTracks)if(track!==next){track.pause();track.preload='none'}
 if(next&&next===resetPending){try{next.currentTime=0}catch{}resetPending=null}
 if(!next||!enabled||document.hidden){next?.pause();paint();return}
 if(!entryActivated&&!navigator.userActivation?.hasBeenActive){next.preload='none';paint();return}
 if(!next.paused){paint();return}
 next.preload='metadata';const promise=next.play();if(promise?.then)promise.then(paint).catch(paint);else paint()
}
a.loop=true;a.volume=1;a.muted=false;if(!enabled){a.autoplay=false;a.pause()}
for(const track of Object.values(tracks))if(track){track.volume=.84;track.loop=true;track.preload='none'}
for(const track of allTracks){track.addEventListener('playing',()=>{if(track!==activeTrack||!enabled||document.hidden)track.pause();paint()});track.addEventListener('pause',paint)}
function unlock(e){if(e.isTrusted!==false)entryActivated=true;if(e.target?.closest?.('#musicToggle'))return;if(enabled&&activeTrack?.paused)route()}
document.addEventListener('pointerdown',unlock,{capture:true,passive:true});document.addEventListener('touchend',unlock,{capture:true,passive:true});document.addEventListener('keydown',unlock,{capture:true});
b.addEventListener('click',()=>{entryActivated=true;enabled=!enabled;try{localStorage.setItem('city-music-enabled',enabled?'1':'0')}catch(e){}route()});
window.GameMusic={battleElement,enterJourney(region){const next=battleElement(region)?region:null;if(journeyRegion===next)return;if(!inBattle||battleRegion!==next)resetPending=battleElement(next);journeyRegion=next;route()},leaveJourney(){if(journeyRegion===null)return;journeyRegion=null;if(!inBattle)resetPending=null;route()},enterBattle(region){const next=battleElement(region)?region:null;if(journeyRegion!==next)resetPending=battleElement(next);inBattle=true;battleRegion=next;route()},retryBattle(region){if(!inBattle||(region!==undefined&&region!==battleRegion))return;route()},leaveBattle(){window.Wind47SFX?.stop();const prior=battleElement(battleRegion);if(prior)prior.volume=.84;inBattle=false;battleRegion=null;route()}};
window.addEventListener('storage',e=>{if(e.key==='city-music-enabled'){enabled=e.newValue!=='0';route()}});
lang.addEventListener('change',paint);document.addEventListener('visibilitychange',route);
window.addEventListener('battlecityvisibility',route);
window.addEventListener('pagehide',()=>allTracks.forEach(t=>t.pause()));window.addEventListener('pageshow',route);
// Full-screen rooms/collections and independent shops/details have no city
// BGM. Small city rank/task overlays keep the underlying city ambience.
new MutationObserver(records=>{if(!records.some(m=>m.type==='attributes'?(m.target===document.body||m.target.id==='drawer'||m.target.tagName==='DIALOG'):(m.target===document.body||m.target.id==='app')&&[...m.addedNodes,...m.removedNodes].some(n=>n.nodeType===1&&(n.id==='battleInspectHost'||n.tagName==='DIALOG'))))return;if(wantedTrack()!==activeTrack)route()}).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['data-battle-browse','hidden','data-panel','open']});
route();
})();
