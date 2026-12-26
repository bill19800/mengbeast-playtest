/* L115: bounded pack fetch/decode; no speculative mobile download. */
(function(g){'use strict';
const keys=['core','root','bark','leaf','effects','ordinary','elite'],cache=new Map(),inflight=new Map(),sizes=new Map();
const nav=g.navigator||{},net=nav.connection||nav.mozConnection||nav.webkitConnection;
function constrained(){return /Android|iPhone|iPad|iPod|MicroMessenger/i.test(nav.userAgent||'')||(nav.platform==='MacIntel'&&nav.maxTouchPoints>1)||!!(net&&(net.saveData||/2g|3g/.test(net.effectiveType||'')))}
function limit(p,ms,onTimeout,late){return new Promise((ok,bad)=>{let ended=false;const timer=setTimeout(()=>{if(ended)return;ended=true;try{onTimeout?.()}catch{}bad(Error('asset timeout'))},ms);Promise.resolve(p).then(v=>{if(ended){try{late?.(v)}catch{}return}ended=true;clearTimeout(timer);ok(v)},e=>{if(ended)return;ended=true;clearTimeout(timer);bad(e)})})}
function group(n){if(Number(n)>=80&&Number(n)<=104)return 'elite';if(Number(n)>=55&&Number(n)<=79)return 'ordinary';if(n==='palm-atlas')return 'leaf';if(n.startsWith('flower27-')||n.startsWith('support-'))return 'effects';if(/^(root|bark|leaf)-/.test(n)&&!/^(root-idle-|bark-idle-|leaf-wait-)/.test(n)&&n!=='root-portrait'&&n!=='bark-portrait')return n.split('-')[0];return 'core'}
function get(k){
 if(!keys.includes(k))return Promise.reject(Error('unknown battle pack'));
 if(cache.has(k))return cache.get(k);
 const controller=typeof AbortController==='function'?new AbortController():null;
 const path='assets/battle-fast/'+k+(k==='elite'?'-v68.bin':k==='ordinary'?'-v67.bin':'-v66.bin');
 const opts={cache:'default'};if(controller)opts.signal=controller.signal;
 if(controller)inflight.set(k,controller);const p=limit(Promise.resolve().then(()=>fetch(path,opts)).then(r=>{if(!r.ok)throw Error('pack HTTP '+r.status);return r.arrayBuffer()}),constrained()?9000:15000,()=>controller?.abort()).then(buf=>{
  if(buf.byteLength<6)throw Error('bad pack');
  let n=new DataView(buf).getUint32(0,true);if(n<2||n>buf.byteLength-4)throw Error('bad pack');
  const base=4+n,meta=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,n)));
  if(!Array.isArray(meta)||meta.some(a=>!Array.isArray(a)||a.length!==4||a[1]<0||a[2]<1||base+a[1]+a[2]>buf.byteLength))throw Error('bad pack directory');
  return {buf,base,meta,bytes:buf.byteLength};
 });
 cache.set(k,p);p.then(v=>{if(cache.get(k)===p)sizes.set(k,v.bytes)},()=>{if(cache.get(k)===p){cache.delete(k);sizes.delete(k)}}).finally(()=>{if(inflight.get(k)===controller)inflight.delete(k)});return p
}
let warming=false;
function warm(){if(warming||constrained())return;warming=true;get('core').catch(()=>{warming=false})}
async function decode(pack,name){let a=pack.meta.find(x=>x[0]===name);if(!a)throw Error('missing image '+name);
 const blob=new Blob([new Uint8Array(pack.buf,pack.base+a[1],a[2])],{type:a[3]});
 if(!constrained()&&typeof createImageBitmap==='function'){try{return await limit(createImageBitmap(blob),5000,null,b=>b?.close?.())}catch{}}
 return new Promise((ok,bad)=>{let url=URL.createObjectURL(blob),im=new Image(),ended=false,timer;
 const finish=(error)=>{if(ended)return;ended=true;clearTimeout(timer);im.onload=im.onerror=null;URL.revokeObjectURL(url);if(error){im.removeAttribute('src');bad(error)}else ok(im)};
 im.decoding='async';im.onload=()=>finish();im.onerror=()=>finish(Error('image decode'));timer=setTimeout(()=>finish(Error('image decode timeout')),6500);
 try{im.src=url}catch(e){finish(e)}
 })
}
 // Only call when the owning battle frame has been removed. Release JavaScript
 // buffers, not the browser's verified download cache or any player data.
 function releaseInactive(){if(!constrained())return false;for(const c of inflight.values())c.abort();inflight.clear();cache.clear();sizes.clear();warming=false;return true}
 function snapshot(){return {groups:[...cache.keys()],pending:inflight.size,bytes:[...sizes.values()].reduce((n,v)=>n+v,0)}}
 g.BattlePacks={keys,get,warm,group,decode,constrained,releaseInactive,snapshot};
})(window);
