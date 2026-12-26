(function(g){
'use strict';
// Recorded, CC0 wood-on-dirt impacts. No synthesized audio.
const paths={tap1:'root-tap1.wav',tap2:'root-tap2.wav',hit:'root-hit.wav',slam:'root-slam.wav'},buffers={};
let context=null,loading=null,counter=0,active=new Set();
function muted(){try{return localStorage.getItem('city-sfx-enabled')==='0'}catch{return false}}
function prepare(){
 if(!context){const AC=g.AudioContext||g.webkitAudioContext;if(!AC)return Promise.resolve(false);try{context=new AC()}catch{return Promise.resolve(false)}}
 if(!loading)loading=Promise.all(Object.entries(paths).map(async([k,path])=>{try{const r=await fetch('assets/'+path+'?v=34');if(!r.ok)return;buffers[k]=await context.decodeAudioData(await r.arrayBuffer())}catch{}})).then(()=>{document.body.dataset.rootSfxReady=String(Object.keys(buffers).length);return !!buffers.hit});
 return loading
}
function unlock(){prepare();if(context&&context.state==='suspended')context.resume().catch(()=>{})}
function play(k,volume=.65){
 if(document.hidden||muted()||!context||context.state!=='running'||!buffers[k])return false;
 const s=context.createBufferSource(),gain=context.createGain();s.buffer=buffers[k];gain.gain.value=Math.max(0,Math.min(1,volume));s.connect(gain).connect(context.destination);active.add(s);s.onended=()=>{active.delete(s);s.disconnect();gain.disconnect()};s.start();document.body.dataset.rootSfxLast=k;document.body.dataset.rootSfxCount=String(++counter);return true
}
for(const event of ['pointerdown','touchend','click','keydown'])document.addEventListener(event,unlock,{capture:true,passive:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden){for(const s of active)try{s.stop()}catch{}}else unlock()});
function stopIfMuted(){if(muted())for(const s of active)try{s.stop()}catch{}}g.addEventListener('game-sfx-change',stopIfMuted);g.addEventListener('storage',e=>{if(e.key==='city-sfx-enabled')stopIfMuted()});if(!document.getElementById('land')||!(/iPhone|iPad|iPod|Android|MicroMessenger/i.test(navigator.userAgent||'')||innerWidth<700))prepare();g.RootSFX={prepare,unlock,play};
})(window);
