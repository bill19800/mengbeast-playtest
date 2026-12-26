/* Local unread content ledger v1. Independent of the gameplay save and all RNG/rewards.
   Baseline existing save silently. Real public inventory/individual/quest changes produce
   independent deterministic event tokens; per-token ACKs never overwrite newer arrivals.
   A list/category view does not acknowledge a specific entry. */
(function(g){'use strict';
const C=g.CityState||(typeof module!=='undefined'?require('./city-state.js'):null);
const KEY='mengbeast-city-v2-state',PREFIX='mengbeast-new-notices-v1:';
const knownKinds=['pet','item','task'];
const sortedEntries=o=>Object.entries(o||{}).sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0);
const safeCount=n=>Number.isSafeInteger(n)&&n>0?n:0;
function snapshot(d,now){
 // Snapshot is fully detached; questList resets a day on this private copy only.
 const qd={...d,daily:{...(d.daily||{}),claimed:[...(d.daily?.claimed||[])]}};
 const pet={},item={},task={};
 for(const id of C.appearanceOwned(d))for(const k of C.individualKeys(d,id))pet[k]=id;
 const items=(category,map)=>{for(const [id,n] of sortedEntries(map))if(safeCount(n))item[category+':'+id]=n};
 items('weapons',d.weaponInventory);items('gems',d.gems);
 items('eggs',{normal:d.eggs?.normal,rare:d.eggs?.rare,legendary:d.eggs?.legendary,sacred:d.sacredEggs});
 items('spirits',d.spiritInventory);items('materials',d.materialInventory);items('quests',d.questInventory);
 for(const q of C.questList(qd,now))task[q.id]={generation:q.daily?qd.daily.day:'once',ready:!!q.complete&&!q.claimed};
 for(const [key,q] of Object.entries(d.formQuests||{}))task['form:'+key]={generation:String(q.start),ready:q.wins>=60&&q.elite>=10&&q.guardian>=3&&!q.claimed};
 const p=C.sacredActivityProgress(d);
 task.sacredLogin={generation:'once',ready:!!p.ready&&!d.sacredEggs&&!(d.specialOwned||[]).length};
 return {pet:Object.fromEntries(sortedEntries(pet)),item:Object.fromEntries(sortedEntries(item)),task:Object.fromEntries(sortedEntries(task))};
}
function transitions(a,b){
 const changes=[];
 for(const [id,species] of sortedEntries(b.pet))if(!Object.hasOwn(a.pet||{},id))changes.push({kind:'pet',id,species});
 for(const [id,n] of sortedEntries(b.item)){
  const previous=safeCount(a.item?.[id]);if(n>previous)changes.push({kind:'item',id,category:id.split(':')[0],delta:n-previous});
 }
 for(const [id,t] of sortedEntries(b.task)){
  const old=a.task?.[id];
  if(!old||old.generation!==t.generation||(!old.ready&&t.ready))changes.push({kind:'task',id,generation:t.generation,ready:t.ready});
 }
 return changes;
}
// Small deterministic dual fingerprint for transition deduplication, not a security hash.
// Actual source snapshots are also compared byte-for-byte before committing their baseline.
function fingerprint(s){
 let x=2166136261,y=0x9e3779b9;
 for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);x=Math.imul(x^c,16777619);y=Math.imul(y^c,2246822519);y^=y>>>13}
 return (x>>>0).toString(36)+'-'+(y>>>0).toString(36);
}
function create({storage,key=KEY,clock=()=>Date.now(),autoHook=false,eventTarget=null}={}){
 if(!storage)throw new TypeError('Storage required');
 // An explicit alternate gameplay key has its own ledger (useful for isolated tests).
 const prefix=key===KEY?PREFIX:PREFIX+encodeURIComponent(key)+':';
 const baselineKey=prefix+'baseline',stampKey=prefix+'stamp',eventPrefix=prefix+'event:',ackPrefix=prefix+'ack:';
 let active=null,cache=null,cacheStamp=null,dirty=true,syncing=false,queued=false,seq=0,hooked=false,storageTimer=null;const origins=new WeakMap(),rawLoad=C.loadPersisted;
 const subscribers=new Set();
 const parse=k=>{try{return JSON.parse(storage.getItem(k)||'null')}catch{return null}};
 const get=k=>{try{return storage.getItem(k)}catch{return null}};
 const set=(k,v)=>{storage.setItem(k,typeof v==='string'?v:JSON.stringify(v))};
 const keys=()=>{const out=[];for(let i=0;i<storage.length;i++){const k=storage.key(i);if(typeof k==='string')out.push(k)}return out};
 const validBaseline=v=>v?.version===1&&Number.isSafeInteger(v.revision)&&v.revision>=0&&v.snapshot&&v.snapshot.pet&&v.snapshot.item&&v.snapshot.task;
 function fire(){
  dirty=true;
  if(queued)return;queued=true;
  const run=()=>{queued=false;for(const cb of [...subscribers])try{cb()}catch{}};
  if(typeof queueMicrotask==='function')queueMicrotask(run);else setTimeout(run,0);
 }
 function changed(detail){
  // Stamp is for inexpensive cache invalidation, NEVER a game RNG or reward seed.
  try{set(stampKey,clock()+':'+(++seq)+':'+detail)}catch{}
  fire();
 }
 function capture(now){return snapshot(rawLoad.call(C,storage,key),now)}
 function sync(authored=null){
  if(syncing)return false;syncing=true;let didChange=false;
  try{
   // Never trust a page's possibly stale data object. Always observe the actual saved
   // state; if another tab saves while we operate, verify and retry its newest state.
   for(let attempt=0;attempt<3;attempt++){
    const now=clock(),current=capture(now),curText=JSON.stringify(current);active=current;
    const old=parse(baselineKey);
    if(!validBaseline(old)){
     if(JSON.stringify(capture(now))!==curText)continue;
     set(baselineKey,{version:1,revision:0,snapshot:current});
     didChange=true;break;
    }
    const beforeText=JSON.stringify(old.snapshot);
    if(beforeText===curText)break;
    const revision=old.revision+1,tag=revision.toString(36)+'-'+fingerprint(beforeText+'\n'+curText);
    const delta=transitions(old.snapshot,current).filter(e=>!authored||authored.has(e.kind+":"+e.id));
    // Check latest state before recording actual changes. The per-transition/token
    // records survive independent writes in other tabs; same transition is idempotent.
    if(JSON.stringify(capture(now))!==curText)continue;
    for(const e of delta){
     const token=tag+':'+encodeURIComponent(e.kind+':'+e.id);
     if(get(eventPrefix+token)===null&&get(ackPrefix+token)===null){const original=authored?.get(e.kind+":"+e.id);set(eventPrefix+token,{...e,...(e.kind==="item"&&original?{delta:Math.min(e.delta,original.delta)}:{}),token,at:now})}
    }
    didChange=true;
    if(JSON.stringify(capture(now))!==curText)continue;
    // Avoid regressing the shared baseline after another context has advanced it.
    const latest=parse(baselineKey);
    if(validBaseline(latest)&&latest.revision>old.revision&&JSON.stringify(latest.snapshot)!==curText)continue;
    if(!validBaseline(latest)||JSON.stringify(latest.snapshot)!==curText)set(baselineKey,{version:1,revision,snapshot:current});
    break;
   }
  }catch{/* An unread UI failure must never prevent gameplay from saving. */}
  finally{syncing=false;if(didChange)changed('sync')}
  return didChange;
 }
 function visible(e,s){
  const s0=s?.[e.kind];
  // Unavailable zero-stock/removed entities cannot produce a ghost entrance badge;
  // their unread event is kept and will reappear if the item/individual returns.
  return !!s0&&Object.hasOwn(s0,e.id);
 }
 function rebuild(){
  const base=parse(baselineKey);
  if(validBaseline(base))active=base.snapshot;
  const events=[];
  for(const k of keys()){
   if(!k.startsWith(eventPrefix))continue;
   const e=parse(k);
   if(!e||!knownKinds.includes(e.kind)||typeof e.id!=='string'||typeof e.token!=='string'||get(ackPrefix+e.token)!==null)continue;
   if(visible(e,active))events.push(e);
  }
  const byKind={pet:new Map(),item:new Map(),task:new Map()};
  for(const e of events){const m=byKind[e.kind];if(!m.has(e.id))m.set(e.id,[]);m.get(e.id).push(e)}
  cache=byKind;cacheStamp=get(stampKey);dirty=false;return cache;
 }
 function index(force=false){return force||dirty||!cache||cacheStamp!==get(stampKey)?rebuild():cache}
 function list(kind,category){
  if(!knownKinds.includes(kind))return [];
  return [...index()[kind].keys()].filter(id=>!category||kind!=='item'||id.startsWith(category+':')).sort();
 }
 function has(kind,id){return knownKinds.includes(kind)&&index()[kind].has(String(id))}
 function count(kind,category){
  if(kind==null)return knownKinds.reduce((n,k)=>n+index()[k].size,0);
  return list(kind,category).length;
 }
 function tokens(kind,id){if(!knownKinds.includes(kind))return [];return (index(true)[kind].get(String(id))||[]).map(e=>e.token)}
 function read(kind,id,onlyTokens=null){
  if(!knownKinds.includes(kind))return false;
  const events=index(true)[kind].get(String(id))||[],allow=Array.isArray(onlyTokens)?new Set(onlyTokens):null;
  let wrote=false;
  try{
   for(const e of events){
    if(allow&&!allow.has(e.token))continue;
    // Acknowledge this exact event only, never a mutable aggregate. New arrivals
    // racing this read use new tokens and remain unread.
    if(get(ackPrefix+e.token)===null){set(ackPrefix+e.token,clock());wrote=true}
   }
  }catch{}
  if(wrote)changed(kind+':'+id);
  return wrote;
 }
 function subscribe(fn){if(typeof fn!=='function')return ()=>{};subscribers.add(fn);return ()=>subscribers.delete(fn)}
 function clean(){
  // Old acknowledged tokens are redundant once the baseline has advanced for weeks.
  // Keep still-unread entries regardless of age; no automatic acknowledgement.
  const cutoff=clock()-30*86400000;try{
   for(const k of keys())if(k.startsWith(ackPrefix)&&Number(get(k))<cutoff){
    const token=k.slice(ackPrefix.length);storage.removeItem(eventPrefix+token);storage.removeItem(k);
   }
  }catch{}
 }
 function install(){
  if(hooked)return;hooked=true;sync();clean();
  const original=C.persist,originalLoad=C.loadPersisted;
  C.loadPersisted=function(target,targetKey=KEY){
   const d=originalLoad.apply(this,arguments);
   if(target===storage&&targetKey===key&&d&&typeof d==='object')try{origins.set(d,snapshot(d,clock()))}catch{}
   return d;
  };
  C.persist=function(target,targetKey,data){
   const relevant=target===storage&&targetKey===key;
   let authored=null;
   if(relevant){
    sync();
    // A stale tab may overwrite an inventory count it never actually acquired.
    // Compare the caller's loaded/last-written state to its intended change, then
    // intersect with the real persisted transition. Never rewrite the game save.
    try{const origin=origins.get(data);if(origin)authored=new Map(transitions(origin,snapshot(data,clock())).map(e=>[e.kind+':'+e.id,e]))}catch{}
   }
   const result=original.apply(this,arguments);
   if(relevant){sync(authored);try{origins.set(data,snapshot(data,clock()))}catch{}}
   return result;
  };
  if(eventTarget?.addEventListener){
   eventTarget.addEventListener('storage',e=>{
    if(e.storageArea&&e.storageArea!==storage)return;
    if(e.key===key||e.key===null||e.key==='mengbeast-pet-individuals-v1'){clearTimeout(storageTimer);storageTimer=setTimeout(()=>sync(),40)}
    else if(e.key?.startsWith(prefix)){dirty=true;fire()}
   });
   eventTarget.addEventListener('focus',()=>{sync();fire()});
   eventTarget.document?.addEventListener('visibilitychange',()=>{if(!eventTarget.document.hidden){sync();fire()}});
   // A game left open across midnight notices the five genuinely refreshed daily tasks.
   let observedDay=C.dayKey(clock());eventTarget.setInterval?.(()=>{const day=C.dayKey(clock());if(day!==observedDay){observedDay=day;sync()}},30000);
  }
 }
 const api=Object.freeze({sync,has,count,list,tokens,read,subscribe,install,version:1});
 if(autoHook)install();else sync();
 return api;
}
if(typeof module!=='undefined')module.exports={create,snapshot,transitions};
else {try{g.NewNotices=create({storage:g.localStorage,autoHook:true,eventTarget:g})}catch{g.NewNotices=null}}
})(globalThis);