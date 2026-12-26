/* Wave32Visual — rendering only. Original #32 and cosmetic wave-dragon share
   the same real Battle assassinAct / assassinEffects. No damage, positions,
   cooldown, resources, collision, or save mutations are performed here. */
(function(g){
'use strict';
const DIR='assets/wave32/',VER='?v=98-wave32-true-sides';
const NAMES=['form-front','form-left','form-right','form-back','form-left-atlas','form-right-atlas','original-front','original-back','original-left','original-right','original-left-atlas','original-right-atlas','original-attack-left-atlas','original-attack-right-atlas','original-tail-uv','attack-left-atlas','attack-right-atlas','attack-windup','attack-peak','attack-recover','dart','orb','ring','burst','tail-uv','attack-tail-uv'];
const images=Object.create(null),loaded=Object.create(null),failed=new Set();
let warmPromise=null;
function warm(){
 if(window.MobileBootstrapHDAllowed===false)return Promise.resolve(false);
 if(warmPromise)return warmPromise;
 if(typeof Image==='undefined')return Promise.resolve(false);
 warmPromise=Promise.all(NAMES.map(name=>new Promise(ok=>{
  const im=new Image();images[name]=im;im.decoding='async';
  im.onload=()=>{loaded[name]=true;ok(true)};im.onerror=()=>{failed.add(name);ok(false)};
  im.src=DIR+name+'.webp'+VER;
 }))).then(r=>r.every(Boolean));
 return warmPromise;
}
const ready=()=>NAMES.every(k=>loaded[k]);
const img=k=>loaded[k]&&images[k]?.naturalWidth?images[k]:null;
const reduce=()=>typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
const C=(x,a=0,b=1)=>Math.max(a,Math.min(b,Number(x)||0));
const smooth=x=>(x=C(x),x*x*(3-2*x));
const mix=(a,b,p)=>a+(b-a)*p;
const pos=(x,y)=>({x,y});
const add=(a,b)=>pos(a.x+b.x,a.y+b.y),sub=(a,b)=>pos(a.x-b.x,a.y-b.y);
const mul=(a,k)=>pos(a.x*k,a.y*k),len=a=>Math.hypot(a.x,a.y),dist=(a,b)=>len(sub(a,b));
const norm=a=>{const l=len(a)||1;return mul(a,1/l)};
const finite=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y);
const alive=u=>!!u&&u.hp>0;
const is32=u=>u?.id===32;
const form=u=>u?.form==='wave-dragon';
const sideSign=u=>u?.assassinFacing==='left'?-1:u?.assassinFacing==='right'?1:u?.face==='left'?-1:u?.face==='right'?1:u?.team===1?-1:1;
const activePhase=s=>s&&(s.phase==='run'||s.previewActor&&s.phase!=='done');
const find=(s,key)=>s?.units?.find(u=>u.key===key)||null;
function targetFor(s,u,key=u?.assassinAct?.target){
 let t=key?find(s,key):null;
 if(alive(t)&&t.team!==u.team)return t;
 return null;
}
function nearestFoe(s,u){let best=null,d=Infinity;for(const v of s?.units||[])if(v.team!==u.team&&alive(v)){const n=dist(u,v);if(n<d){best=v;d=n}}return best}
function facingFor(s,u){
 const a=u?.assassinAct,t=targetFor(s,u);
 if(a?.phase==='travel'){
  const r=a.trace||[];if(r.length>1){const d=sub(r.at(-1),r.at(-2));if(Math.abs(d.x)>1)return d.x>0?'right':'left'}
  if(u.assassinFacing==='left'||u.assassinFacing==='right')return u.assassinFacing;
 }
 if(t&&Math.abs(t.x-u.x)>2)return t.x>u.x?'right':'left';
 if((u.moving||a)&&['left','right'].includes(u.assassinFacing))return u.assassinFacing;
 const n=nearestFoe(s,u);if(n&&Math.abs(n.x-u.x)>2)return n.x>u.x?'right':'left';
 return sideSign(u)>0?'right':'left';
}
function moveAngle(s,u,a){
 let d=null,trace=a?.trace||[];
 if(a?.phase==='travel'||a?.phase==='impact'||a?.phase==='return'){
  for(let i=trace.length-1;i>0;i--){const q=sub(trace[i],trace[i-1]);if(len(q)>.7){d=q;break}}
 }
 if(!d&&finite(a?.to))d=sub(a.to,u);
 const t=targetFor(s,u);if((!d||len(d)<.7)&&t)d=sub(t,u);
 if(!d||len(d)<.7)d=pos(facingFor(s,u)==='left'?-1:1,0);
 return Math.atan2(d.y,d.x);
}
const allStates=new WeakMap();
function local(s){if(!s||typeof s!=='object')return {metrics:new Map(),morph:new Map(),tails:[],lastTails:new Map()};let q=allStates.get(s);if(!q){q={metrics:new Map(),morph:new Map(),tails:[],lastTails:new Map(),drawn:0,lastPoses:Object.create(null),lastMorphs:Object.create(null),lastTailsDrawn:0,actualSplashes:0};allStates.set(s,q)}return q;}
function baseOf(s,u,baseFor){
 if(!u)return 115;
 if(typeof baseFor==='function'){const n=baseFor(u);if(Number.isFinite(n)&&n>0)return n}
 const known=local(s).metrics.get(u.key);if(Number.isFinite(known)&&known>0)return known;
 const b=g.Battle?.BOUND||{y0:280,y1:1380},near=.8+.28*C((u.y-b.y0)/Math.max(1,b.y1-b.y0));
 const base=(u.role==='tank'?135:u.role==='mage'?125:115)*(Number(baseFor)||1)*near*(u.eliteSpecies?.9:u.ordinary?.8:1);
 return base;
}
function timing(kind,phase){
 const r=g.Battle?.ASSASSIN_RULES||{};
 return Math.max(.04,Number(r[kind+'Windup'])||({basic:.24,dash:.22,tail:.30,retreat:.12,ultimate:1}[kind]||.22));
}
function stamp(ctx,name,x,y,w,angle=0,a=1,aspect=1){
 const im=img(name);if(!im||a<=.003||!Number.isFinite(w)||w<=1)return false;
 ctx.save();ctx.globalAlpha*=C(a);ctx.translate(x,y);ctx.rotate(angle||0);
 const h=w*im.naturalHeight/im.naturalWidth*aspect;
 ctx.drawImage(im,-w/2,-h/2,w,h);ctx.restore();return true;
}
function bodyImage(ctx,u,base,side,frame,attackFrame,alpha=1,compress=0,pressScale=1){
 const f=form(u);let atlas=null,key=null,cellW=256,cellH=256,cols=6,flip=false;
 const prefix=f?'form':'original',attackPrefix=f?'attack':'original-attack';
 if(attackFrame!=null&&img(attackPrefix+'-'+side+'-atlas')){
  atlas=img(attackPrefix+'-'+side+'-atlas');frame=attackFrame;cellW=320;cellH=256;cols=5;
 }else{atlas=img(prefix+'-'+side+'-atlas');key=img(prefix+'-'+side)||img(prefix+'-front')}
 if(!atlas&&!key)return false;
 const w=base*cellW/cellH,h=base,foot=252/256;
 ctx.save();ctx.globalAlpha*=C(alpha);ctx.translate(u.x,u.y);
 // Only intentional transformation into water compresses the body. Normal
 // poses/attack keyframes maintain the source proportions; palmPress is the
 // pre-existing game compression, not a new gameplay effect.
 ctx.scale((flip?-1:1)*(1+compress*.16),Math.max(.1,pressScale)*(1-compress*.27));
 if(atlas){const i=C(Math.floor(frame||0),0,cellW===320?19:23);ctx.drawImage(atlas,(i%cols)*cellW,Math.floor(i/cols)*cellH,cellW,cellH,-w/2,-h*foot,w,h)}
 else ctx.drawImage(key,-base/2,-base*foot,base,base);
 ctx.restore();return true;
}
function drawActor(ctx,u,base,ts,s,pressScale=1,opts={}){
 if(!is32(u)||!finite(u)||!Number.isFinite(base)||base<=0)return false;
 warm();
 const f=form(u),side=facingFor(s,u),rm=reduce();
 if(f&&!img('form-'+side+'-atlas')&&!img('form-'+side)&&!img('form-front'))return false;
 if(!f&&!img('original-'+side+'-atlas')&&!img('original-'+side)&&!img('original-front'))return false;
 const l=local(s),a=opts.preview||s?.phase==='deploy'||s?.phase==='done'?null:u.assassinAct;
 if(!opts.preview&&u.key)l.metrics.set(u.key,base);
 const t=s?.phase==='deploy'?(Number(ts)||0)/1000:Math.max(0,s?.time||0),travelPhase=a?.phase==='travel'||a?.phase==='impact';
 const idleT=Number.isFinite(opts.idleElapsed)?opts.idleElapsed:t;let frame=rm?0:opts.idleActive===false&&!u.moving&&!a?0:Math.floor((u.moving&&!a?(u.walkDistance||0)/15:idleT*3.2)%8),attackFrame=null,morph=0,kind=a?.kind,angle=0;
 if(a&&a.kind==='tail'){
  if(a.phase==='windup'){
   const p=C(a.phaseAge/timing('tail'));
   attackFrame=rm?(p>.75?7:p>.35?3:0):Math.min(7,Math.floor(p*8));
  }else if(a.phase==='hold'){
   attackFrame=rm?7:8+Math.floor((a.phaseAge||0)*9)%4;
  }else if(a.phase==='return'){
   const p=C((a.phaseAge||0)/(g.Battle?.ASSASSIN_RULES?.tailReturn||.22));
   attackFrame=rm?(p>.70?18:15):12+Math.min(6,Math.floor(p*7));
  }
 }else if(a?.kind==='basic'){
  const p=C(a.phaseAge/timing('basic')); frame=8+Math.min(1,Math.floor(p*2));
 }else if(a&&['dash','retreat','ultimate'].includes(kind)){
  angle=moveAngle(s,u,a);
  if(a.phase==='windup'){
   const p=C(a.phaseAge/timing(kind));
   frame=8+Math.min(1,Math.floor(p*2));
   morph=smooth((p-(kind==='ultimate'?.68:.66))/(kind==='ultimate'?.32:.34))*.84;
   // Real one-second ultimate charge, a small original painted coil at the
   // source, never projected on a future target or counted as an impact.
   if(kind==='ultimate'&&p>.08){
    const sgn=side==='right'?1:-1;
    stamp(ctx,'ring',u.x-sgn*base*.22,u.y-base*.40,base*(.43+.36*p),rm?0:t*1.6,.27*p*(1-morph*.5),.72);
   }
  }else if(travelPhase){
   morph=a.phase==='impact'?.97:.84+.16*smooth((a.phaseAge||0)/.08);
  }else if(a.phase==='return'){
   const p=C((a.phaseAge||0)/(g.Battle?.ASSASSIN_RULES?.reformTime||.22));
   morph=.94*(1-smooth(p));frame=p>.75?0:9;
  }
  if(!opts.preview&&u.key)l.morph.set(u.key,{morph,kind,angle});
 }else{
  // Only a REAL reform event may dissolve the previous water shape. If an
  // interrupted wind-up never transformed, nothing invented is painted.
  const last=l.morph.get(u.key),ev=(s?.assassinEffects||[]).find(e=>e.kind==='reform'&&e.source===u.key&&['dash','retreat','ultimate'].includes(e.skill)&&e.age<e.duration);
  if(last&&ev&&last.morph>.08&&!opts.preview&&s?.phase!=='deploy'){
   morph=last.morph*(1-smooth(ev.age/Math.max(.04,ev.duration)));kind=last.kind;angle=last.angle;frame=9;
  }else if(!a&&u.key)l.morph.delete(u.key);
 }
 if(s?.phase==='done'&&!a&&morph>.35)morph=.35;
 const op=1-morph;
 if(op>.004)bodyImage(ctx,u,base,side,frame,attackFrame,op,morph,pressScale);
 if(morph>.005){
  const art=kind==='retreat'?'orb':'dart',factor=kind==='ultimate'?1.79:kind==='retreat'?1.34:1.49;
  const w=base*factor*(.64+.36*morph),vx=Math.cos(angle),vy=Math.sin(angle);
  // Water form follows the ACTUAL ground position and displacement direction.
  const x=u.x-vx*w*.20*morph,y=u.y-base*.45- vy*w*.20*morph;
  stamp(ctx,art,x,y,w,angle,morph,1);
 }
 if(!opts.preview){l.drawn++;if(u.key){l.lastPoses[u.key]=attackFrame!=null?'attack-'+side+'-'+attackFrame:(f?'form-':'original-')+side+'-'+frame;l.lastMorphs[u.key]=morph}}
 return true;
}
function height(u,base){return base}
function paintForm(ctx,x,y,base,side='right'){
 warm();
 const k=side==='left'||side==='right'?side:side==='up'?'back':'front',im=img('form-'+k);
 if(!im)return false;ctx.drawImage(im,x-base/2,y-base*252/256,base,base);return true;
}
function bezier(a,b,c,d,t){const k=1-t;return pos(k*k*k*a.x+3*k*k*t*b.x+3*k*t*t*c.x+t*t*t*d.x,k*k*k*a.y+3*k*k*t*b.y+3*k*t*t*c.y+t*t*t*d.y)}
function sample(f,n){return Array.from({length:n},(_,i)=>f(i/(n-1)))}
function compilePath(points,joinIndex,splitIndex){
 let arc=[0];for(let i=1;i<points.length;i++)arc.push(arc[i-1]+dist(points[i],points[i-1]));
 return {points,arc,total:arc.at(-1),join:arc[Math.min(joinIndex,arc.length-1)],split:arc[Math.min(splitIndex,arc.length-1)]};
}
function pointAt(path,d){
 d=C(d,0,path.total);let i=1;while(i<path.arc.length-1&&path.arc[i]<d)i++;
 const f=(d-path.arc[i-1])/Math.max(.0001,path.arc[i]-path.arc[i-1]);return add(path.points[i-1],mul(sub(path.points[i],path.points[i-1]),C(f)));
}
function tangentAt(path,d){return norm(sub(pointAt(path,Math.min(path.total,d+4)),pointAt(path,Math.max(0,d-4))))}
function tailPath(u,t,h,th,side,peak,power,tight,clock,reduced){
 const sign=side==='left'?-1:1,wiggle=reduced?0:Math.sin(clock*7);
 // 419 peak body's actual stretched root cut: x~.36base from the foot pivot,
 // y~.25base above feet. For the unchanged original sprite the water tail
 // curls behind the directed head; its native back-side root remains connected.
 const root=peak?pos(u.x+sign*h*(form(u)?.36:.44),u.y-h*(form(u)?.25:.21)):pos(u.x-sign*h*(.185+.035*power),u.y-h*(.43+.04*power));
 const cx=t.x+sign*th*.025,cy=t.y-th*.43;
 const rx=th*mix(.65,.50,tight),ry=th*mix(.31,.235,tight);
 const a0=3.42,a1=8.57;
 function coil(a){
  const q=(a-a0)/(a1-a0),w=reduced?1:1+.025*Math.sin(a*4-clock*8);
  return pos(cx+sign*Math.cos(a)*rx*(1-.10*q)*w,cy+Math.sin(a)*ry*(1-.11*q)*w+th*.025*q);
 }
 const join=coil(a0),tangent=norm(sub(coil(a0+.015),join));let points;
 if(peak){
  // Water is literally the distal extension of the 419 body; start in its
  // native texture right at the matching source cut, and only elongate tail.
  const dd=dist(root,join);
  const c1=pos(root.x+sign*Math.min(h*.43,Math.max(12,dd*.38)),root.y-h*.06);
  const c2=sub(join,mul(tangent,Math.min(h*.44,Math.max(15,dd*.36))));
  if(Math.abs(join.x-root.x)<h*.05||((join.x-root.x)*sign)<0){
   c1.y-=h*.46; c2.y-=h*.13;
  }
  points=sample(q=>bezier(root,c1,c2,join,q),27);
 }else{
  // Single native original creature still has its tail behind its head. Real
  // water swings out and around its back before proceeding to the actual foe.
  const up=pos(u.x-sign*h*.31,u.y-h*.98+wiggle*h*.025);
  const mid=pos(mix(u.x,t.x,.52),Math.min(u.y,t.y)-h*.77+wiggle*h*.03);
  const s1=sample(q=>bezier(root,pos(root.x-sign*h*.27,root.y+h*.03),pos(up.x-sign*h*.20,up.y+h*.26),up,q),18);
  const s2=sample(q=>bezier(up,pos(up.x+sign*h*.32,up.y-h*.38),pos(mid.x-sign*h*.38,mid.y-h*.17),mid,q),22).slice(1);
  const s3=sample(q=>bezier(mid,pos(mid.x+sign*h*.22,mid.y+h*.13),sub(join,mul(tangent,h*.30)),join,q),20).slice(1);
  points=s1.concat(s2,s3);
 }
 const joinIndex=points.length-1;let splitIndex=joinIndex;
 for(let n=1;n<=48;n++){const a=mix(a0,a1,n/48);points.push(coil(a));if(a<Math.PI*2+.12)splitIndex=points.length-1}
 return compilePath(points,joinIndex,splitIndex);
}
// Render the actual texture on a flexible curve as paired affine triangles.
// Equal arclength UVs prevent stretching of individual water crests; adjacent
// triangles share exact vertices. Only the body-to-target tail length varies.
function tri(ctx,im,sx,sw,UL,UR,LR,LL,first){
 const sh=im.naturalHeight,ex=first?sub(UR,UL):sub(LR,LL),ey=first?sub(LR,UR):sub(LL,UL);
 if(Math.abs(ex.x*ey.y-ex.y*ey.x)<.001)return;
 const pts=first?[UL,UR,LR]:[UL,LR,LL];
 // very small overlap prevents pinholes from antialiased clip seams
 const cen=mul(pts.reduce((x,y)=>add(x,y),pos(0,0)),1/3);
 const edge=pts.map(p=>add(p,mul(norm(sub(p,cen)),.28)));
 ctx.save();ctx.beginPath();ctx.moveTo(edge[0].x,edge[0].y);ctx.lineTo(edge[1].x,edge[1].y);ctx.lineTo(edge[2].x,edge[2].y);ctx.closePath();ctx.clip();
 ctx.transform(ex.x/sw,ex.y/sw,ey.x/sh,ey.y/sh,UL.x,UL.y);
 ctx.drawImage(im,sx,0,sw,sh,0,0,sw,sh);
 ctx.restore();
}
function ribbonPart(ctx,spec,start,end,alphaMul=1){
 const {path,cut,alpha,base,peak,tight,clock,reduced}=spec;
 const im=img(spec.texture||(peak?'attack-tail-uv':'tail-uv'));if(!im||cut<1||alpha<=.005)return;
 start=C(start,0,cut);end=C(end,0,cut);if(end-start<.6)return;
 const count=Math.min(reduced?10:23,Math.max(2,Math.ceil((end-start)/(reduced?18:9))));
 const width=q=>{
  const shape=peak?(.27-.021*tight):(.244-.019*tight);
  return base*shape*(.84+.16*Math.sin(Math.PI*q))*(1+.20*smooth((q-.5)/.5))*(reduced?1:1+.025*Math.sin(clock*9-q*12));
 };
 const corner=d=>{const p=pointAt(path,d),n=tangentAt(path,d),side=pos(-n.y,n.x),h=width(d/cut);return [sub(p,mul(side,h)),add(p,mul(side,h))]};
 ctx.save();ctx.globalAlpha*=C(alpha*alphaMul);
 for(let i=0;i<count;i++){
  const d0=mix(start,end,i/count),d1=mix(start,end,(i+1)/count),q0=d0/cut,q1=d1/cut;
  const sx=C(q0)*im.naturalWidth,sw=Math.max(.1,(q1-q0)*im.naturalWidth),[UL,LL]=corner(d0),[UR,LR]=corner(d1);
  tri(ctx,im,sx,sw,UL,UR,LR,LL,true);tri(ctx,im,sx,sw,UL,UR,LR,LL,false);
 }
 ctx.restore();
}
function effectTarget(s,e){const t=find(s,e.target),u=find(s,e.source);return alive(t)&&alive(u)&&t.team!==u.team?t:null}
function hasActiveTether(s,key){
 return (s?.assassinEffects||[]).some(e=>e.kind==='tail-tether'&&e.target===key&&e.age<(e.control??0)&&!!effectTarget(s,e));
}
function tailsFor(s,baseFor){
 const l=local(s),out=[],seen=new Set(),rm=reduce(),time=Number(s?.time)||0;
 if(!activePhase(s)){l.lastTails.clear();return out}
 const actual=(s.assassinEffects||[]).filter(e=>e.kind==='tail-tether');
 function make(u,t,power,tight,phase,rel=0,e=null){
  const base=baseOf(s,u,baseFor),th=baseOf(s,t,baseFor),side=facingFor(s,u),peak=true;
  const path=tailPath(u,t,base,th,side,peak,power,tight,time,rm);
  let cut=0,op=1;
  if(phase==='windup')cut=path.join*smooth(power);
  else if(phase==='hold'){
   const control=Math.max(.001,e.control??e.duration-.22),wrap=Math.min(.115,control*.36);
   cut=mix(path.join,path.total,smooth(e.age/wrap));
  }else if(phase==='return'){
   cut=(e?path.total:path.join)*(1-smooth(rel));op=1-.66*smooth(rel);
  }else if(phase==='interrupted'){
   cut=path.join*.62*(1-smooth(rel));op=.72*(1-smooth(rel));
  }
  if(cut<1||op<=.005)return;
  const q={path,cut,alpha:op*(peak?.96:.93),base,peak,tight,clock:time,reduced:rm,source:u,target:t,phase,
    texture:form(u)?'attack-tail-uv':'original-tail-uv',rootOverlay:Math.min(base*.22,cut),release:rel};
  seen.add(u.key);out.push(q);
  if(phase!=='interrupted')l.lastTails.set(u.key,{target:t.key,phase,cut});
 }
 for(const e of actual){
  const u=find(s,e.source),t=find(s,e.target);if(!alive(u)||!t||u.team===t.team)continue;
  // A dead or vanished target cannot remain fictionally bound.
  const control=Math.max(0,e.control??e.duration-.22);
  const release=e.age>=control||!alive(t)||u.assassinAct?.phase==='return';
  if(!release)make(u,t,1,smooth(e.age/.24),'hold',0,e);
  else make(u,t,1,1,'return',Math.max(C((e.age-control)/Math.max(.04,e.duration-control)),C((u.assassinAct?.phaseAge||0)/.22)),alive(t)?e:null);
 }
 for(const u of s.units||[]){
  if(!is32(u)||!alive(u)||seen.has(u.key))continue;
  const a=u.assassinAct;
  if(a?.kind==='tail'){
   const t=targetFor(s,u);
   if(t&&!actual.some(e=>e.source===u.key)){
    if(a.phase==='windup'){
     const p=C(a.phaseAge/timing('tail'));
     // Body is already unfolding before extension. Whip only grows as the
     // actual cast reaches its final wind-up, without preemptive binding.
     if(p>.65)make(u,t,C((p-.65)/.35),0,'windup');
    }else if(a.phase==='return')make(u,t,1,0,'return',C((a.phaseAge||0)/.22),null);
   }
  }else{
   // Interrupted casts immediately lose their enemy loop, leaving only a
   // brief withdrawing root-local strip governed by the REAL reform event.
   const prior=l.lastTails.get(u.key),ev=(s.assassinEffects||[]).find(e=>e.source===u.key&&e.kind==='reform'&&e.skill==='tail'&&e.age<.20);
   const t=prior?find(s,prior.target):null;
   if(prior&&ev&&t&&t.team!==u.team)make(u,t,1,0,'interrupted',C(ev.age/.20));
   else l.lastTails.delete(u.key);
  }
 }
 return out;
}
function trail(ctx,s,e,baseFor){
 const u=find(s,e.source);if(!u)return;const b=baseOf(s,u,baseFor),a=C(1-e.age/Math.max(.05,e.duration)),dx=e.tx-e.x,dy=e.ty-e.y;
 if(!Number.isFinite(dx)||!Number.isFinite(dy)||Math.hypot(dx,dy)<.1)return;
 const angle=Math.atan2(dy,dx),large=e.skill==='ultimate',orb=e.skill==='retreat';
 const x=(e.x+e.tx)/2,y=(e.y+e.ty)/2-b*.38;
 // Only actual traveled world segment samples are painted; no predictive
 // straight projectile, no teleport afterimage, no damage at its end.
 stamp(ctx,orb?'orb':'dart',x,y,b*(large?.95:orb?.72:.78)*(1+.16*(1-a)),angle,a*(large?.29:orb?.22:.30),.75);
}
function waterRipple(ctx,x,y,r,alpha){if(alpha<=0)return;ctx.save();ctx.globalAlpha*=C(alpha);ctx.strokeStyle='#f7f6db';ctx.lineWidth=Math.max(1,r*.025);ctx.beginPath();ctx.ellipse(x,y,r,r*.27,0,0,Math.PI*2);ctx.stroke();ctx.restore()}
function particles(ctx,x,y,r,p,alpha,seed=0,n=11){
 if(reduce()||alpha<=0)return;
 ctx.save();ctx.globalAlpha*=C(alpha*(1-p));for(let i=0;i<n;i++){
  const ang=i*2.39996+seed*.23,travel=(.18+.82*((i*37+17)%91)/90)*r;
  const xx=x+Math.cos(ang)*travel*p,yy=y+Math.sin(ang)*travel*.66*p-p*r*.25+p*p*r*.45,rad=Math.max(.9,r*(.017+(i%5)*.006));
  ctx.fillStyle='#abdce1';ctx.strokeStyle='#6eb0c0';ctx.lineWidth=.8;ctx.beginPath();ctx.ellipse(xx,yy,rad,rad*.77,0,0,Math.PI*2);ctx.fill();ctx.stroke();
  ctx.fillStyle='#fff4d7';ctx.beginPath();ctx.ellipse(xx-rad*.36,yy-rad*.30,rad*.31,rad*.23,0,0,Math.PI*2);ctx.fill();
 }ctx.restore();
}
function under(ctx,s,baseFor){
 if((s?.units||[]).some(is32))warm();
 const l=local(s);l.tails=tailsFor(s,baseFor);l.lastTailsDrawn=l.tails.length;
 for(const e of s?.assassinEffects||[])if(e.kind==='water-trail')trail(ctx,s,e,baseFor);
 for(const q of l.tails){const back=Math.min(q.cut,q.path.split);ribbonPart(ctx,q,Math.min(q.rootOverlay,back),back,1)}
}
function above(ctx,s,baseFor){
 const l=local(s),rm=reduce();
 // A matching source-root overlap joins the real extended 419 body exactly.
 for(const q of l.tails){
  if(q.rootOverlay>0)ribbonPart(ctx,q,0,q.rootOverlay,.95);
  if(q.cut>q.path.split)ribbonPart(ctx,q,q.path.split,q.cut,.90);
  if(q.release>0&&!rm){
   const p=pointAt(q.path,Math.min(q.cut,q.path.total));particles(ctx,p.x,p.y,q.base*.42,C(q.release),q.alpha*.64,8,8);
  }
 }
 l.actualSplashes=0;
 // Tiny normal attack splash only for engine-confirmed hit records.
 for(const e of s?.assassinLog||[]){
  const p=(Number(s.time)-Number(e.time))/.28, u=find(s,e.source),v=find(s,e.target);
  if(e.skill!=='basic'||e.event!=='hit'||!is32(u)||!v||v.team===u.team||p<0||p>=1)continue;
  const b=baseOf(s,u,baseFor),fade=(1-p)**.8;
  stamp(ctx,'burst',v.x,v.y-b*.3,b*(.31+.25*p),0,fade*.72);
  particles(ctx,v.x,v.y-b*.3,b*.28,p,fade*.7,3,5);
 }
 for(const e of s?.assassinEffects||[]){
  const p=C(e.age/Math.max(.04,e.duration)),u=find(s,e.source),v=find(s,e.target);
  const base=baseOf(s,u||v,baseFor),x=e.x,y=e.y;
  if(e.kind==='splash'){
   // This event is created only by the engine AFTER a genuine successful hit.
   // Misses, evasion, interrupted legs, and retreat never invent a hit splash.
   l.actualSplashes++;
   const k=e.skill==='ultimate'?1.11:e.skill==='tail'?.58:1.00,w=base*k*mix(.44,1.08,smooth(p/.28)),fade=(1-p)**1.15;
   stamp(ctx,'burst',x,y-base*.24,w,0,fade*.83,1);
   waterRipple(ctx,x,y,base*(.14+.62*p),fade*.68);
   particles(ctx,x,y-base*.24,base*.73,p,fade*.8,e.skill==='ultimate'?17:4,rm?0:11);
  }else if(e.kind==='reform'){
   if(e.skill==='tail'){particles(ctx,x,y-base*.33,base*.35,p,.32,8,6);continue}
   waterRipple(ctx,x,y,base*(.12+.40*p),.36*(1-p));particles(ctx,x,y-base*.38,base*.4,p,.44,13,8);
  }
 }
}
function snapshot(s){const l=local(s);return{ready:ready(),errors:[...failed],drawn:l.drawn,poses:{...l.lastPoses},morphs:{...l.lastMorphs},tails:l.lastTailsDrawn,splashes:l.actualSplashes}}
const api={warm,ready,drawActor,height,paintForm,under,above,hasActiveTether,facingFor,moveAngle,tailPath,pointAt,tangentAt,snapshot};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else g.Wave32Visual=api;
})(typeof window==='undefined'?globalThis:window);

