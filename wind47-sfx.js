(function(g){
'use strict';
// Original non-musical effects. Background music and sound effects are distinct.
// In embedded battles use the parent city AudioContext unlocked by the actual
// challenge/auto-challenge gesture, rather than an autoplay-blocked new frame.
const KEY='city-sfx-enabled',FILES={tailwind:'tailwind.ogg',guard:'guard.ogg','gust-inhale':'gust-inhale.ogg','gust-release':'gust-release.ogg','field-inhale':'field-inhale.ogg','field-release':'field-release.ogg'};
const desired={tailwind:.15,guard:.14,'gust-inhale':.13,'gust-release':.17,'field-inhale':.14,'field-release':.18};
let ctx=null,analyser=null,loading=null,buffers={},gains={},decoded={},active=new Set(),lastState=null,seen=new WeakSet(),pending=[],used=false,lastRms=0,maxRms=0,maxPeak=0,stats={plays:0,suppressed:0,attempts:0,errors:0,last:null,queued:0,unlockErrors:0};
function muted(){try{return localStorage.getItem(KEY)==='0'}catch{return false}}
function host(){try{if(g.parent!==g&&g.parent.Wind47SFX?.version===102&&g.parent.Wind47SFX!==api)return g.parent.Wind47SFX}catch{}return null}
function makeContext(){if(ctx)return ctx;try{const AC=g.AudioContext||g.webkitAudioContext;if(!AC)return null;ctx=new AC();ctx.addEventListener?.('statechange',()=>g.dispatchEvent?.(new Event('game-sfx-context')));if(ctx.createAnalyser){analyser=ctx.createAnalyser();analyser.fftSize=2048;analyser.connect(ctx.destination)}return ctx}catch{stats.errors++;return null}}
function stop(){for(const a of active)try{a.stop()}catch{}active.clear();pending=[];lastRms=0}
function measureBuffer(b){let peak=0,sum=0,count=0;if(!b?.getChannelData)return {peak:0,rms:0};for(let k=0;k<b.numberOfChannels;k++){const x=b.getChannelData(k);for(let i=0;i<x.length;i++){const a=Math.abs(x[i]);peak=Math.max(peak,a);sum+=a*a;count++}}return {peak,rms:count?Math.sqrt(sum/count):0}}
function warm(){const h=host();if(h)return h.warm();if(loading)return loading;if(!makeContext())return Promise.resolve(false);
 loading=Promise.all(Object.entries(FILES).map(async([k,v])=>{try{const r=await fetch('assets/wind47/sfx/'+v+'?v=102-audible-sfx');if(!r.ok)throw Error(r.status);const b=await ctx.decodeAudioData(await r.arrayBuffer()),m=measureBuffer(b);buffers[k]=b;decoded[k]=m;gains[k]=m.rms>0?Math.min(1.9,.78/Math.max(.001,m.peak),Math.max(.7,desired[k]/m.rms)):.85;return true}catch{stats.errors++;return false}})).then(a=>a.every(Boolean));return loading}
function unlock(){const h=host();if(h)return h.unlock();const a=makeContext();if(!a)return;if(used||document.querySelector?.('#arena'))warm();if(a.state==='suspended')a.resume().catch(()=>{stats.unlockErrors++})}
function cue(event){if(event.event==='cast'&&['gust','field'].includes(event.kind))return event.kind+'-inhale';if(event.event==='release'&&['gust','field'].includes(event.kind))return event.kind+'-release';if(event.event==='release'&&['tailwind','guard'].includes(event.kind))return event.kind;return null}
function rate(s){return Math.max(.35,Math.min(1.8,(s?.speed||1)*(s?.timeScale||1)))}
function canPlay(k){return !document.hidden&&!muted()&&ctx?.state==='running'&&!!buffers[k]}
function play(k,s){if(!canPlay(k))return false;try{const src=ctx.createBufferSource(),gain=ctx.createGain();src.buffer=buffers[k];src.playbackRate.value=rate(s);gain.gain.value=(gains[k]||.85)*(.455*2/3)*(k==='field-release'?.90:1);src.connect(gain);gain.connect(analyser||ctx.destination);active.add(src);src.onended=()=>{active.delete(src);try{src.disconnect();gain.disconnect()}catch{}};src.start();stats.plays++;stats.last=k;return true}catch{stats.errors++;return false}}
function meter(){if(!analyser||!active.size){lastRms=0;return}try{const x=new Float32Array(analyser.fftSize);analyser.getFloatTimeDomainData(x);let sum=0,peak=0;for(const a of x){sum+=a*a;peak=Math.max(peak,Math.abs(a))}lastRms=Math.sqrt(sum/x.length);maxRms=Math.max(maxRms,lastRms);maxPeak=Math.max(maxPeak,peak)}catch{}}
function tick(s){const h=host();if(h)return h.tick(s);if(!s||!Array.isArray(s.units))return;
 if(s!==lastState){stop();seen=new WeakSet();lastState=s}
 if(!s.units.some(u=>u.id===47))return;used=true;warm();
 const blocked=document.hidden||muted()||s.phase==='done';
 if(blocked)stop();else for(const a of active)a.playbackRate.value=rate(s);
 const now=performance.now();
 for(const e of s.breezeLog||[]){if(seen.has(e))continue;seen.add(e);const k=cue(e);if(!k)continue;stats.attempts++;
  if(blocked||s.phase!=='run'||s.time-e.time>.5){stats.suppressed++;continue}
  if(!play(k,s)){pending.push({k,at:now,sim:e.time});stats.queued++}
 }
 if(!blocked){pending=pending.filter(e=>{if(now-e.at>850||s.time-e.sim>1){stats.suppressed++;return false}return !play(e.k,s)})}
 meter()
}
function getStats(){const h=host();if(h)return {...h.stats(),hosted:true};meter();return {...stats,ready:Object.keys(buffers).length,durations:Object.fromEntries(Object.entries(buffers).map(([k,b])=>[k,b.duration])),decodedRms:Object.fromEntries(Object.entries(decoded).map(([k,m])=>[k,m.rms])),gains:Object.fromEntries(Object.entries(gains).map(([k,v])=>[k,v*(.455*2/3)*(k==='field-release'?.90:1)])),active:active.size,muted:muted(),musicMuted:localStorage.getItem('city-music-enabled')==='0',contextState:ctx?.state||'unavailable',currentTime:ctx?.currentTime||0,signalRms:lastRms,maxSignalRms:maxRms,maxSignalPeak:maxPeak,hosted:false}}
function change(){if(muted())stop();else unlock()}
for(const name of ['pointerdown','touchend','click','keydown'])document.addEventListener(name,unlock,{capture:true,passive:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else if(used)unlock()});
g.addEventListener?.('storage',e=>{if(e.key===KEY)change()});g.addEventListener?.('game-sfx-change',change);
const api={version:102,warm,tick,unlock,stop:()=>{const h=host();if(h)return h.stop();stop()},stats:getStats};g.Wind47SFX=api;
})(window);
