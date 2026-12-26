/* Battle idle clock. Visual only: never mutates battle state or scales art. */
(function(g){'use strict';
const matches=new WeakMap(),TAU=Math.PI*2;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
function seed(u){let h=2166136261;for(const c of String(u.key??u.id??'')){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return (h>>>0)/4294967296;}
function busy(s,u){return !!(u.moving||u.anim?.left>0||u.pendingHit||u.mageAct||u.rootAct||u.barkAct||u.supportAct||u.assassinAct||(u.leaf&&u.leaf.kind!=='hover')||u.air>0||u.root>0||u.stun>0||u.palmPress>0||(u.id===27&&(s.flowerEffects||[]).some(e=>e.kind==='shake'&&e.target===u.key&&e.age<3)));}
function style(id,form){if(id===25)return form==='crystal-resonance'?'rigid-form':'mage-authored';if(id===26)return 'root-authored';if(id===27)return 'flower-authored';if(id===28)return 'rigid-leaf';if(id===32)return 'wave-authored';return 'rigid';}
function sample(s,u,ts,base){
 if(!s||!u)return {active:false,elapsed:0,dy:0,angle:0,style:'rigid'};
 let m=matches.get(s);if(!m)matches.set(s,m=new WeakMap());let t=m.get(u);if(!t){t={active:false,elapsed:0,last:null,phase:null,seed:seed(u),transitions:0};m.set(u,t)}
 const phase=s.phase,now=phase==='run'?(Number(s.time)||0):Math.max(0,(Number(ts)||0)/1000),active=(phase==='deploy'||phase==='run')&&u.hp>0&&!busy(s,u),switched=t.phase!==phase,dt=switched||t.last==null?0:clamp(now-t.last,0,.12);
 if(active){if(!t.active||switched){t.elapsed=0;t.transitions++}else t.elapsed+=dt}
 t.active=active;t.last=now;t.phase=phase;
 const anglePhase=TAU*(t.elapsed/(2.5+.65*t.seed)+t.seed),envelope=clamp(t.elapsed/.24,0,1),amplitude=clamp((Number(base)||0)*.030,0,3.4),rm=!!g.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 return {active,elapsed:t.elapsed,offset:t.seed,cycle:t.elapsed+(phase==='deploy'?t.seed*2:0),dy:active&&!rm?amplitude*(.5-.5*Math.cos(anglePhase))*envelope:0,angle:active&&!rm?.018*Math.sin(anglePhase)*envelope:0,style:style(u.id,u.form),transitions:t.transitions,reduced:rm};
}
const api={sample,busy,style};if(typeof module!=='undefined')module.exports=api;else g.BattleIdle=api;
})(globalThis);