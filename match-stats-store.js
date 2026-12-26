(function(g){
'use strict';
// Match reports are independent of player inventory/progress. Each report owns
// a unique key so simultaneous tabs cannot overwrite each other's results.
const PREFIX='mengbeast-match-report-v1:',LIMIT=10;
function copy(x){return JSON.parse(JSON.stringify(x))}
function valid(x){return x&&x.schema===1&&typeof x.id==='string'&&x.id.length<=100&&Number.isFinite(x.createdAt)&&Array.isArray(x.units)&&x.units.length<=10&&Array.isArray(x.teams)}
function get(id){if(typeof id!=='string'||id.length>100)return null;try{const x=JSON.parse(localStorage.getItem(PREFIX+id)||'null');return valid(x)?x:null}catch{return null}}
function list(){const reports=[];try{for(let i=0;i<localStorage.length;i++){const key=localStorage.key(i);if(!key?.startsWith(PREFIX))continue;try{const x=JSON.parse(localStorage.getItem(key));if(valid(x)&&key===PREFIX+x.id)reports.push(x)}catch{}}}catch{}return reports.sort((a,b)=>b.createdAt-a.createdAt||b.id.localeCompare(a.id)).slice(0,LIMIT)}
function record(report){if(!valid(report))return null;const old=get(report.id);if(old)return old;const x=copy(report);try{localStorage.setItem(PREFIX+x.id,JSON.stringify(x));const keep=new Set(list().map(r=>PREFIX+r.id)),oldKeys=[];for(let i=0;i<localStorage.length;i++){const key=localStorage.key(i);if(key?.startsWith(PREFIX)&&!keep.has(key))oldKeys.push(key)}for(const k of oldKeys)localStorage.removeItem(k)}catch{}return x}
g.MatchStatsStore=Object.freeze({record,list,get,LIMIT});
})(window);