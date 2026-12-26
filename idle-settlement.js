/* Same-origin idle settlement: a cross-document mutex, synchronous save while held. */
(function(g){'use strict';
 const KEY='mengbeast-city-v2-state',LOCK='mengbeast-idle-settlement-v1',DB='mengbeast-idle-lock-v1',STORE='mutex';
 let opening=null;
 function getDB(){
  if(opening)return opening;
  opening=new Promise((resolve,reject)=>{
   if(!g.indexedDB){reject(Error('Idle settlement lock unavailable'));return}
   const req=indexedDB.open(DB,1);
   req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains(STORE))req.result.createObjectStore(STORE)};
   req.onsuccess=()=>{const db=req.result;db.onversionchange=()=>{db.close();opening=null};resolve(db)};
   req.onerror=()=>reject(req.error||Error('Idle settlement lock unavailable'));
   req.onblocked=()=>reject(Error('Idle settlement lock blocked'));
  }).catch(e=>{opening=null;throw e});
  return opening;
 }
 async function idbExclusive(fn){
  const db=await getDB();
  return new Promise((resolve,reject)=>{
   let tx,result,executed=false,error;
   try{
    tx=db.transaction(STORE,'readwrite');const req=tx.objectStore(STORE).get(LOCK);
    req.onsuccess=()=>{try{result=fn();executed=true}catch(e){error=e;try{tx.abort()}catch{}}};
    tx.oncomplete=()=>executed?resolve(result):reject(Error('Idle settlement lock not acquired'));
    tx.onabort=()=>reject(error||tx.error||Error('Idle settlement lock aborted'));
    tx.onerror=()=>{error ||= tx.error||Error('Idle settlement lock failed')};
   }catch(e){reject(e)}
  });
 }
 function exclusive(fn){
  // Never retry after a lock request or its callback fails: settlement may already be durable.
  return g.navigator?.locks?.request?g.navigator.locks.request(LOCK,{mode:'exclusive'},fn):idbExclusive(fn);
 }
 function run(action='settle',now=null,options={}){
  if(!['start','stop','settle'].includes(action))return Promise.reject(Error('Invalid idle action'));
  return exclusive(()=>{
   const C=g.CityState,storage=g.localStorage;
   if(!storage.getItem(KEY))throw Error('No existing player save');
   for(let attempt=0;attempt<3;attempt++){const data=C.loadPersisted(storage,KEY),before=JSON.stringify(data),previousRevision=data.idleRevision;
   const stamp=now==null?Date.now():now;
   let result=null,performed=false,session=data.idlePet?.startedAt||C.idleHarvestReport(data)?.startedAt||data.idleSince;
   if(action==='start'){
    if(!data.idleSince){result=C.startIdle(data,stamp);performed=true}
   }else if(action==='stop'){
    if(data.idleSince&&(options.expectedSession==null||session===options.expectedSession)){result=C.stopIdle(data,stamp);performed=true}
   }else if(data.idleSince){result=C.settleIdle(data,stamp);performed=true}
   // Legacy-session initialization may mutate only lock/revision, not rewards.
   const changed=data.idleRevision!==previousRevision||JSON.stringify(data)!==before;
   if(changed){try{C.persist(storage,KEY,data)}catch(e){if(e.code==="IDLE_STALE"&&attempt<2)continue;throw e}}
   const packet={action,data,result,performed,changed};
   // React synchronously while held; do not let delayed IDB completion replace fresh UI state.
   if(typeof options.onCommit==='function')options.onCommit(packet);
   return packet;} throw Error("Idle settlement retry exhausted");
  });
 }
 g.IdleSettlement=Object.freeze({run,exclusive});
})(window);
