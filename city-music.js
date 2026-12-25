(function(){'use strict';
const a=document.getElementById('cityMusic'),b=document.getElementById('musicToggle'),lang=document.getElementById('lang');if(!a||!b)return;
const battle=document.getElementById('challengeMusic');let inBattle=false;let enabled=true;try{enabled=localStorage.getItem('city-music-enabled')!=='0'}catch(e){}
const labels={en:['Music on','Music off'],zh:['音乐开启','音乐关闭'],ja:['音楽オン','音楽オフ'],ko:['음악 켜기','음악 끄기']};
function paint(){const t=labels[lang.value]||labels.en;b.textContent='♫';b.setAttribute('aria-pressed',String(enabled));b.setAttribute('aria-label',t[enabled?0:1]);b.title=t[enabled?0:1];document.body.dataset.music=enabled?(a.paused?'waiting':'playing'):'muted'}
function play(){if(!enabled||document.hidden||inBattle)return;if(!a.paused){paint();return;}const r=a.play();if(r&&r.then)r.then(paint).catch(paint);else paint()}
a.loop=true;a.volume=1;a.muted=false;if(!enabled){a.autoplay=false;a.pause()}else play();paint();
function unlock(e){if(e.target?.closest?.('#musicToggle'))return;if(enabled&&a.paused)play()}
document.addEventListener('pointerdown',unlock,{capture:true,passive:true});document.addEventListener('touchend',unlock,{capture:true,passive:true});document.addEventListener('keydown',unlock,{capture:true});
b.addEventListener('click',()=>{enabled=!enabled;try{localStorage.setItem('city-music-enabled',enabled?'1':'0')}catch(e){}if(enabled){play()}else a.pause();paint()});
function playChallenge(){if(!battle||!inBattle||!enabled||document.hidden)return; if(!battle.paused)return;const promise=battle.play();if(promise)promise.catch(()=>{});}
if(battle){battle.volume=.84;battle.loop=true;battle.preload='auto';battle.addEventListener('playing',()=>{document.body.dataset.challengeMusic='playing'});battle.addEventListener('pause',()=>{document.body.dataset.challengeMusic='paused'});}
window.GameMusic={enterBattle(){inBattle=true;a.pause();if(battle){try{battle.currentTime=0}catch{}playChallenge()}},retryBattle:playChallenge,leaveBattle(){inBattle=false;battle?.pause();play();}};
lang.addEventListener('change',paint);a.addEventListener('playing',paint);a.addEventListener('pause',paint);document.addEventListener('visibilitychange',()=>{if(document.hidden){a.pause();battle?.pause()}else if(inBattle)playChallenge();else if(enabled)play()});
})();
