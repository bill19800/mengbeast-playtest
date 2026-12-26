/* Wind47Visual — approved independent rotor and genuine original-art puff poses.
 * Visual only; does not modify battle stats, movement, targets, or save data. */
(function(g){
'use strict';
const DIR='assets/wind47/',VER='?v=47-live-cheeks-433';
const NAMES=['body-atlas','exhale-atlas','rotor','stem','gust','leaf','gust-volume'];
const I=Object.create(null),loaded=new Set(),failed=new Set();let promise=null;
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,Number(x)||0));const sm=x=>(x=clamp(x),x*x*(3-2*x));
const is47=u=>u?.id===47;
const alive=u=>u&&u.hp>0;
const find=(s,key)=>s?.units?.find(u=>u.key===key);
const rm=()=>typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
const META=[[188.3,199.97,290.89,263.43,174],[188.3,199.97,290.89,266.35,174],[188.3,199.97,290.89,266.12,174],[188.3,199.97,290.89,265.78,174],[188.3,199.97,290.89,265.38,174],[188.3,199.97,290.89,264.93,174],[188.3,199.97,290.89,264.49,174],[188.3,199.97,290.89,264.08,174],[188.3,199.97,290.89,263.74,174],[188.3,199.97,290.89,263.52,174],[188.3,199.97,290.89,263.43,174],[188.3,199.97,290.89,263.43,174],[188.3,199.97,290.89,263.43,174],[188.3,199.97,290.89,263.43,174],[188.3,199.97,290.89,263.43,174],[188.3,199.97,290.89,263.43,174],[188.3,199.97,290.89,263.43,174],[188.3,199.97,290.89,263.43,174],[188.3,199.97,290.89,263.43,174],[188.3,199.97,290.89,263.43,174],[188.3,199.97,290.89,263.43,174],[188.3,199.97,290.89,263.43,174],[188.3,199.97,290.89,263.43,174],[188.3,199.97,290.89,263.94,174],[188.3,199.97,290.89,265.3,174],[188.3,199.97,290.89,266.43,174],[188.3,199.97,290.89,266.43,174],[188.3,199.97,290.89,266.43,174],[188.3,199.97,290.89,266.43,174],[188.3,199.97,290.89,266.43,174],[188.3,199.97,290.89,266.43,174],[188.3,199.97,290.89,266.43,174],[188.3,199.97,290.89,266.43,174],[188.3,199.97,290.89,266.43,174],[188.3,199.97,290.89,266.43,174],[188.3,199.97,290.89,266.43,174],[188.3,199.97,290.89,266.43,174],[188.3,199.97,290.89,266.43,174],[188.3,199.97,290.89,266.43,174],[188.3,199.97,290.89,266.43,174],[188.3,199.97,290.89,266.43,174],[188.3,199.97,290.89,266.43,174],[188.3,199.97,290.89,266.43,174],[188.3,199.97,290.89,263.43,174],[188.3,199.97,290.89,263.43,174],[188.3,199.97,290.89,263.43,174],[188.3,199.97,290.89,263.43,174],[188.3,199.97,290.89,263.43,174],[188.3,199.97,290.89,263.43,174],[188.3,199.97,290.89,263.43,174],[188.3,199.97,290.89,263.43,174],[188.3,199.97,290.89,263.43,174],[188.3,199.97,290.89,263.43,174],[188.3,199.97,290.89,263.43,174],[188.3,199.97,290.89,263.43,174],[188.3,199.97,290.89,263.43,174],[188.3,199.97,290.89,263.52,174],[188.3,199.97,290.89,263.79,174],[188.3,199.97,290.89,264.21,174],[188.3,199.97,290.89,264.77,174],[188.3,199.97,290.89,265.45,174],[188.3,199.97,290.89,266.25,174],[188.3,199.97,290.89,266.43,174],[188.3,199.97,290.89,266.43,174],[188.3,199.97,290.89,266.43,174],[188.3,199.97,290.89,266.43,174],[188.3,199.97,290.89,266.43,174],[188.3,199.97,290.89,266.43,174],[188.3,199.97,290.89,266.43,174],[188.3,199.97,290.89,266.43,174],[188.3,199.97,290.89,266.43,174],[188.3,199.97,290.89,266.43,174],[188.3,199.97,290.89,266.43,174],[188.3,199.97,290.89,266.43,174],[188.3,199.97,290.89,266.43,174],[188.3,199.97,290.89,266.43,174],[188.3,199.97,290.89,266.43,174],[188.3,199.97,290.89,266.43,174],[188.3,199.97,290.89,266.43,174],[188.3,199.97,290.89,266.43,174]];
const OX=192,OY=365,CELL=256;
function warm(){
 if(window.MobileBootstrapHDAllowed===false)return Promise.resolve(false);
 if(promise)return promise;if(typeof Image==='undefined')return Promise.resolve(false);
 promise=Promise.all(NAMES.map(n=>new Promise(ok=>{const im=I[n]=new Image();im.decoding='async';im.onload=()=>{loaded.add(n);ok(true)};im.onerror=()=>{failed.add(n);ok(false)};im.src=DIR+n+'.webp'+VER}))).then(x=>x.every(Boolean));return promise;
}
const ready=()=>NAMES.every(n=>loaded.has(n));const img=n=>loaded.has(n)?I[n]:null;
const time=(s,ts)=>s?.phase==='deploy'?Number(ts||0)/1000:Number(s?.time||0);
function sideOf(s,u){const a=u.breezeAct||u.breezeVisualRecovery,t=find(s,a?.target);if(t&&Math.abs(t.x-u.x)>2)return t.x>=u.x?1:-1;if(Number.isFinite(a?.tx)&&Math.abs(a.tx-u.x)>2)return a.tx>=u.x?1:-1;if(u.face==='left')return -1;if(u.face==='right')return 1;let best=null,dd=Infinity;for(const v of s?.units||[])if(alive(v)&&v.team!==u.team){const d=Math.hypot(v.x-u.x,v.y-u.y);if(d<dd){best=v;dd=d}}return best&&Math.abs(best.x-u.x)>2?(best.x>u.x?1:-1):u.team===1?-1:1}
function pose(u){
 const a=u.breezeAct,r=u.breezeVisualRecovery;
 // A genuinely new cast windup wins over a prior cosmetic recovery.
 if(a?.phase==='windup'){
  if(!['gust','field'].includes(a.kind))return 0;
  const p=clamp(Number(a.age)/(Number(a.impact)||.65));return p<.47?Math.min(10,Math.round(p/.47*10)):11+Math.min(10,Math.round((p-.47)/.53*10));
 }
 if(r&&['gust','field'].includes(r.kind)){
  const x=clamp(Number(r.age)/Math.max(.04,Number(r.total)||2));
  if(x<.08)return 21;
  if(x<.90)return 55+Math.round((x-.08)/.82*24);
  if(x<.965)return 33+Math.min(10,Math.round((x-.9)/.065*10));
  return 44+Math.min(10,Math.round((x-.965)/.035*10));
 }
 if(!a||!['gust','field'].includes(a.kind))return 0;
 const age=clamp(a.age,0,a.total||1.1),impact=Number(a.impact)||.65,total=Number(a.total)||1.1;
 if(age<impact){const p=clamp(age/impact);return p<.47?Math.min(10,Math.round(p/.47*10)):11+Math.min(10,Math.round((p-.47)/.53*10))}
 const recoverStart=Math.max(impact,total-.21);
 if(age<recoverStart)return 22+Math.min(10,Math.round((age-impact)/Math.max(.04,recoverStart-impact)*10));
 const p=clamp((age-recoverStart)/Math.max(.04,total-recoverStart));return p<.65?33+Math.min(10,Math.round(p/.65*10)):44+Math.min(10,Math.round((p-.65)/.35*10));
}
const metrics=new WeakMap();
function geom(u,b,ts,s){const id=pose(u),m=META[id]||META[0],k=b/220,t=time(s,ts),a=u.breezeAct,r=u.breezeVisualRecovery;
 const lift=(a&&['gust','field'].includes(a.kind)&&a.age<(a.impact||.65))?b*.10*sm(a.age/(a.impact||.65)):0;
 const hover=b*.74+lift+(rm()?0:b*.035*Math.sin(t*2.6+((u.team||0)*1.8)));
 const side=sideOf(s,u),pivotY=-b*.42,tar=gazeTarget(s,u);let lean=0;
 // During genuine breath release only, the UNDEFORMED body incl. face follows
 // the actual lower target. Rotor plane remains world-horizontal independently.
 if(!rm()&&r&&['gust','field'].includes(r.kind)&&a?.phase!=='windup'&&tar){
  const dx=tar.x-u.x,dy=tar.y-(u.y-hover+pivotY);
  const amount=clamp(dy/Math.max(22,Math.abs(dx)*.40));
  const ease=sm(Number(r.age)/.18)*sm((Number(r.total)-Number(r.age))/.32);
  lean=side*(Math.PI/15)*amount*ease;
 }
 return {height:(OY-Math.min(m[4],m[1]-61))*k+Math.abs(lean)*b*.35,hover,frame:id,side,scale:k,root:m.slice(0,2),mouth:m.slice(2,4),clock:t,pivotY,lean};
}
function geometry(u,b,ts,s){const q=geom(u,b,ts,s),mouth=point(u,q,q.mouth),anchor=point(u,q,q.root),eye=point(u,q,[258.5,246.7]),tar=gazeTarget(s,u),r=u.breezeVisualRecovery;return {height:q.height,hover:q.hover,lean:q.lean,leanDegrees:q.lean*180/Math.PI,mouth,rotorAnchor:anchor,rotorHub:{x:anchor.x+Math.sin(q.lean)*38*q.scale,y:anchor.y-Math.cos(q.lean)*38*q.scale},rotorPlaneTilt:0,eye,gazeTarget:tar?{x:tar.x,y:tar.y,key:tar.key??null}:null,gazeDown:tar?tar.y-eye.y:null,frame:q.frame,recoveryRatio:r?clamp(r.age/Math.max(.04,r.total)):null}}
function point(u,q,v){
 const x=q.side*(v[0]-OX)*q.scale,y=(v[1]-OY)*q.scale-q.pivotY,co=Math.cos(q.lean),si=Math.sin(q.lean);
 return {x:u.x+x*co-y*si,y:u.y-q.hover+q.pivotY+x*si+y*co};
}
function bodyTransform(ctx,u,q){
 ctx.translate(u.x,u.y-q.hover+q.pivotY);ctx.rotate(q.lean);ctx.translate(0,-q.pivotY);ctx.scale(q.scale*q.side,q.scale);
}
function baseOf(s,u,baseFor){if(typeof baseFor==='function'){const n=baseFor(u);if(Number.isFinite(n)&&n>0)return n}if(u&&metrics.has(u))return metrics.get(u);return 115}
function rotor(ctx,x,y,k,t,side,lean=0){
 const r=img('rotor'),stem=img('stem');if(!r||!stem)return;
 // Stem mount remains joined to the tilted head, but the hub gimbal keeps
 // the independent three blades level relative to the world ground.
 ctx.save();ctx.translate(x,y);ctx.rotate(lean);ctx.scale(k*side,k);ctx.drawImage(stem,-7,-38,15,43);ctx.restore();
 const hx=x+Math.sin(lean)*38*k,hy=y-Math.cos(lean)*38*k;
 ctx.save();ctx.translate(hx,hy);ctx.scale(k*side,k);
 const angle=rm()?0:t*Math.PI*2*1.75,co=Math.cos(angle),si=Math.sin(angle);
 const yaw=Math.PI*35/180,elev=Math.PI*24/180;
 const xa=Math.cos(yaw),xb=-Math.sin(yaw),ya=Math.sin(elev)*Math.sin(yaw),yb=Math.sin(elev)*Math.cos(yaw);
 ctx.transform(.29*(xa*co+xb*si),.29*(ya*co+yb*si),.29*(-xa*si+xb*co),.29*(-ya*si+yb*co),0,0);
 ctx.drawImage(r,-318,-277);ctx.restore();
}
function gazeTarget(s,u){const a=u.breezeAct,r=u.breezeVisualRecovery,t=find(s,a?.target||r?.target);if(alive(t))return t;
 const b=a?.phase==='windup'?a:r||a;if(Number.isFinite(b?.tx)&&Number.isFinite(b?.ty))return {x:b.tx,y:b.ty};
 let best=null,dd=Infinity;for(const v of s?.units||[])if(alive(v)&&v.team!==u.team){const d=Math.hypot(v.x-u.x,v.y-u.y);if(d<dd){best=v;dd=d}}return best;
}
function drawGaze(ctx,s,u,q){
 const tar=gazeTarget(s,u),eye=point(u,q,[258.5,246.7]);
 const vx=tar?tar.x-eye.x:q.side,vy=tar?tar.y-eye.y:1,co=Math.cos(q.lean),si=Math.sin(q.lean);
 const dx=(vx*co+vy*si)*q.side,dy=-vx*si+vy*co,l=Math.hypot(dx,dy)||1;
 const ox=5*dx/l,oy=5.0*dy/l;
 ctx.save();bodyTransform(ctx,u,q);ctx.fillStyle='#684831';
 ctx.beginPath();ctx.ellipse(258.5+ox-OX,246.7+oy-OY,3.1,3.3,0,0,Math.PI*2);ctx.fill();ctx.restore();
}
function drawActor(ctx,u,b,ts,s,pressScale=1,opts={}){
 if(!is47(u))return false;warm();if(!ready())return false;
 const q=geom(u,b,ts,s);metrics.set(u,b);const f=q.frame,ext=f>=55,atlas=img(ext?'exhale-atlas':'body-atlas'),idx=ext?f-55:f,cols=ext?5:8;
 ctx.save();bodyTransform(ctx,u,q);
 ctx.drawImage(atlas,(idx%cols)*CELL,Math.floor(idx/cols)*CELL,CELL,CELL,-OX,-OY,384,384);ctx.restore();if(f>0)drawGaze(ctx,s,u,q);
 const r=point(u,q,q.root);rotor(ctx,r.x,r.y,q.scale,q.clock,q.side,q.lean);return true;
}
function ribbon(ctx,pts,alpha,width=8){
 if(alpha<=0||pts.length<2)return;ctx.save();ctx.lineCap='round';
 for(let i=1;i<pts.length;i++){const k=Math.sin(Math.PI*(i-.5)/(pts.length-1))**.7;ctx.globalAlpha=clamp(alpha*k*.69);ctx.strokeStyle='#b9d9c4';ctx.lineWidth=Math.max(.5,width*k+2);ctx.beginPath();ctx.moveTo(pts[i-1][0],pts[i-1][1]);ctx.lineTo(pts[i][0],pts[i][1]);ctx.stroke();ctx.globalAlpha=clamp(alpha*k*.7);ctx.strokeStyle='#fff5d3';ctx.lineWidth=Math.max(.5,width*k*.48);ctx.stroke()}ctx.restore();
}
function ring(ctx,x,y,rx,ry,t,a){for(let j=0;j<3;j++){let p=t+j*Math.PI*2/3,pts=[];for(let i=0;i<=22;i++){let z=p+i*1.8/22;pts.push([x+rx*Math.cos(z),y+ry*Math.sin(z)])}ribbon(ctx,pts,a,6)}}
function leaf(ctx,x,y,w,a,alpha){let i=img('leaf');if(!i||rm()||alpha<=0)return;ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.globalAlpha=clamp(alpha);ctx.drawImage(i,-w/2,-w*i.naturalHeight/i.naturalWidth/2,w,w*i.naturalHeight/i.naturalWidth);ctx.restore()}
function artGust(ctx,x,y,tx,ty,w,aspect,alpha){
 const i=img('gust');if(!i||w<3||alpha<=0)return;const h=w*i.naturalHeight/i.naturalWidth*aspect;
 ctx.save();ctx.globalAlpha=clamp(alpha);ctx.translate(x,y);ctx.rotate(Math.atan2(ty-y,tx-x));ctx.drawImage(i,-w*4/964,-h*317/502,w,h);ctx.restore();
}
function volumeGust(ctx,o,dest,width,radius,alpha,t,main=true,phase=0){
 const texture=img('gust-volume');if(width<5||alpha<.01||!texture)return;
 const vx=dest.x-o.x,vy=dest.y-o.y,L=Math.hypot(vx,vy)||1,ux=vx/L,uy=vy/L,nx=-uy,ny=ux;
 const radiusAt=z=>radius*(.04+.96*z**.72)*(1-.13*z**4);
 function proj(z,theta){const r=radiusAt(z),h=r*Math.cos(theta),dep=r*Math.sin(theta);return {x:o.x+ux*width*z+nx*h+ux*dep*.34,y:o.y+uy*width*z+ny*h+uy*dep*.34,dep}}
 // 435 tinted material stays translucent beneath real animated helix surfaces.
 if(main){
  const h=radius*(1.97+.08*Math.sin(t*5));
  ctx.save();ctx.globalAlpha=clamp(alpha*.75);ctx.translate(o.x,o.y);ctx.rotate(Math.atan2(vy,vx));ctx.drawImage(texture,-width*26/1774,-h*448/887,width,h);ctx.restore();
 }
 const near=new Map(),far=new Map();
 function segment(a,b,depth,z,ring=false){
  const f=(.65+.35*Math.sin(Math.PI*z))*clamp((1-z)/.12)*clamp(z/.10),front=depth>=0;
  const opacity=f*(front?.83:.49)*(ring?.64:1),w=ring?2:Math.max(1,Math.round((3+radius*.13*z)*f));
  const qop=Math.max(1,Math.round(opacity*5)),qw=Math.max(1,Math.min(20,w)),m=front?near:far,key=qw+':'+qop;
  if(!m.has(key))m.set(key,{w:qw,op:qop/5,segments:[]});m.get(key).segments.push([a,b]);
 }
 const N=rm()?25:main?56:32,K=main?3:2,turns=main?2.1:2.55;
 for(let k=0;k<K;k++){
  const phi=t*16.5+Math.PI*2*k/K+phase;
  for(let j=1;j<N;j++){
   const z0=(j-1)/N,z1=j/N,a=proj(z0,Math.PI*2*turns*z0-phi),b=proj(z1,Math.PI*2*turns*z1-phi);segment(a,b,(a.dep+b.dep)/2,(z0+z1)/2)
  }
 }
 if(main&&!rm())for(let j=0;j<4;j++){
  const z=(t*1.25+j*.25)%1,p=t*5+j*1.2;
  if(z<.08)continue;
  for(let k=0;k<28;k++){const a=proj(z,p+k*Math.PI*2/28),b=proj(z,p+(k+1)*Math.PI*2/28);segment(a,b,(a.dep+b.dep)/2,z,true)}
 }
 function draw(map,front){
  ctx.save();ctx.lineCap='round';
  for(const q of map.values()){
   ctx.beginPath();for(const [a,b] of q.segments){ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y)}
   ctx.globalAlpha=clamp(alpha*q.op*(front?.75:.50));ctx.strokeStyle=front?'#e5f7d1':'#639e93';ctx.lineWidth=q.w+3;ctx.stroke();
   ctx.globalAlpha=clamp(alpha*q.op*(front?.70:.48));ctx.strokeStyle=front?'#fffddc':'#b7dcc5';ctx.lineWidth=Math.max(1,q.w*.48);ctx.stroke();
  }ctx.restore();
 }
 draw(far,false);
 // Soft inner flow core before the bright near surface, not an opaque wall.
 ctx.save();ctx.globalAlpha=clamp(alpha*.12);ctx.strokeStyle='#fff5d3';ctx.lineCap='round';ctx.lineWidth=Math.max(2,radius*.12);ctx.beginPath();ctx.moveTo(o.x,o.y);ctx.lineTo(o.x+ux*width*.91,o.y+uy*width*.91);ctx.stroke();ctx.restore();
 draw(near,true);
 if(main&&!rm())for(let j=0;j<14;j++){
  const z=(t*.73+j*.079)%1,theta=t*12.8+j*2.399,a=proj(z,theta),front=a.dep>=0,f=alpha*Math.sin(Math.PI*z)**.7*(front?.83:.32);
  if(j%4===0)leaf(ctx,a.x,a.y,(9+radius*.09*z)*(front?1.15:.75),theta,f);
  else {ctx.save();ctx.globalAlpha=clamp(f*.75);ctx.fillStyle='#fff7d4';ctx.beginPath();ctx.arc(a.x,a.y,(1+radius*.025*z)*(front?1:.65),0,Math.PI*2);ctx.fill();ctx.restore()}
 }
}
function targetPos(s,e){let t=find(s,e.target);return alive(t)?{x:t.x,y:t.y,unit:t}:Number.isFinite(e.tx)&&Number.isFinite(e.ty)?{x:e.tx,y:e.ty}:null}
function eProgress(e){return clamp(Number(e.age)/Math.max(.025,Number(e.total)||.65))}
function fieldCenter(e){return {x:Number.isFinite(e.tx)?e.tx:e.x,y:Number.isFinite(e.ty)?e.ty:e.y}}
function under(ctx,s,baseFor){
 if(!(s?.units||[]).some(is47))return;warm();if(!ready())return;
 const t=Number(s.time)||0;for(const e of s.breezeEffects||[]){const p=eProgress(e),f=Math.min(1,p/.12,(1-p)/.20);
  if(e.kind==='field'){
   const c=fieldCenter(e),r=Math.max(8,Number(e.radius)||175);ctx.save();ctx.globalAlpha=.08*f;ctx.fillStyle='#d6efcf';ctx.beginPath();ctx.ellipse(c.x,c.y,r,r*.48,0,0,Math.PI*2);ctx.fill();ctx.restore();
   for(let row=0;row<3;row++){const yy=c.y+(row-1)*r*.33,pts=[];for(let i=0;i<=32;i++){const p2=i/32;pts.push([c.x-r*.91+1.82*r*p2,yy+Math.sin(p2*Math.PI*3-t*4+row)*r*.060])}ribbon(ctx,pts,.56*f,13)}
  }else if(e.kind==='tailwind'){const tar=targetPos(s,e);if(!tar||!tar.unit)continue;const b=baseOf(s,tar.unit,baseFor);ring(ctx,tar.x,tar.y-4,b*.51,b*.15,t*5,.85*f)}
 }
 for(const v of s.units||[])if(alive(v)&&Number(v.breezeBuff?.speed)>0&&!s.breezeEffects?.some(e=>e.kind==='tailwind'&&e.target===v.key)){const b=baseOf(s,v,baseFor);ring(ctx,v.x,v.y-4,b*.51,b*.15,t*5,.58*clamp(v.breezeBuff.speed/.3))}
}
function actualPushDust(ctx,s,baseFor){
 if(rm())return;
 for(const u of s.units||[]){
  const p=u.breezePush;if(!alive(u)||!p||p.kind!=='field'||u.airborne||u.domain==='air')continue;
  const src=find(s,p.source);if(!is47(src)||src.team===u.team)continue;
  const t=clamp(Number(p.age)/Math.max(.01,Number(p.total)||.35)),b=baseOf(s,u,baseFor);
  const L=Math.hypot(Number(p.dx)||0,Number(p.dy)||0)||1,dx=(Number(p.dx)||0)/L,dy=(Number(p.dy)||0)/L;
  const fade=1-t;
  ctx.save();
  for(let j=0;j<5;j++){const q=(t+j*.19)%1,x=u.x+dx*b*(q*.34-.14)-dy*(j-2)*b*.043,y=u.y+dy*b*(q*.34-.14)+dx*(j-2)*b*.043-Math.sin(q*Math.PI)*b*.046,r=b*(.018+.024*q);ctx.globalAlpha=clamp(fade*(1-q)*.45);ctx.fillStyle='#d6d0a7';ctx.beginPath();ctx.ellipse(x,y,r,r*.40,0,0,Math.PI*2);ctx.fill();}
  ctx.restore();
  for(let j=0;j<3;j++){const q=(t+j*.25)%1;leaf(ctx,u.x+dx*b*(q*.38-.10),u.y+dy*b*q*.38-b*(.04+.12*Math.sin(q*Math.PI)),b*.10,t*6+j,fade*.78*(1-q))}
 }
}
function above(ctx,s,baseFor){
 if(!(s?.units||[]).some(is47)||!ready())return;const t=Number(s.time)||0,seen=new Set(),effects=s.breezeEffects||[];actualPushDust(ctx,s,baseFor);
 for(const e of effects){
  const p=eProgress(e),f=Math.min(1,p/.13,(1-p)/.22),u=find(s,e.source),v=targetPos(s,e);
  if(e.kind==='tailwind'||e.kind==='guard'){
   if(!v?.unit||!alive(v.unit)||(!alive(u)&&p<.25))continue;
   const b=baseOf(s,v.unit,baseFor);
   if(alive(u)&&p<.55){
    const ub=baseOf(s,u,baseFor),q=geom(u,ub,t*1000,s),o=point(u,q,q.mouth),end={x:o.x+(v.x-o.x)*sm(p/.45),y:o.y+(v.y-b*.55-o.y)*sm(p/.45)},pts=[];
    for(let j=0;j<=25;j++){const z=j/25;pts.push([o.x+(end.x-o.x)*z,o.y+(end.y-o.y)*z-Math.sin(Math.PI*z)*b*.22])}
    ribbon(ctx,pts,.70*Math.min(1,p/.1,(.55-p)/.15),12);leaf(ctx,end.x,end.y,b*.13,t*5,.8*f);
   }
   if(e.kind==='guard'&&p>.20){
    const a=clamp((p-.2)/.2)*clamp((1-p)/.18);
    ctx.save();ctx.globalAlpha=.16*a;ctx.fillStyle='#c9f0d5';ctx.beginPath();ctx.ellipse(v.x,v.y-b*.58,b*.76,b*.73,0,0,Math.PI*2);ctx.fill();ctx.globalAlpha=.71*a;ctx.strokeStyle='#faf1ca';ctx.lineWidth=2.2;ctx.stroke();ctx.restore();
    for(let j=0;j<3;j++)ring(ctx,v.x,v.y-b*.15-j*b*.24,b*(.73-j*.065),b*.15,t*3+j*.8,a*.66);
   }
  }else if(e.kind==='gust'||e.kind==='field'){
   // Use actual effect's destination (successful delivery only) and real mouth.
   // Effect field persists after breath, but no fake mouth blast after recovery.
   if(!alive(u)||!is47(u)||seen.has(u.key))continue;const a=u.breezeAct,r=u.breezeVisualRecovery;
   if(a?.phase==='windup'||!r||r.kind!==e.kind)continue;
   seen.add(u.key);const b=baseOf(s,u,baseFor),q=geom(u,b,t*1000,s),o=point(u,q,q.mouth);
   let dest=e.kind==='field'?fieldCenter(e):{x:v?.unit?v.x:Number.isFinite(e.toX)?e.toX:e.tx,y:v?.unit?v.y:Number.isFinite(e.toY)?e.toY:e.ty};
   if(!Number.isFinite(dest.x)||!Number.isFinite(dest.y))continue;
   const max=Math.min(650,Math.hypot(dest.x-o.x,dest.y-b*.35-o.y)+b*.3),aP=sm(Number(r.age)/.32),fade=Math.min(1,aP*3,Math.max(0,(r.total-r.age)/.35))*(1-.45*sm((r.age/r.total-.60)/.40));
   if(e.kind==='field'){
    for(let j=-1;j<=1;j++)volumeGust(ctx,o,{x:dest.x,y:dest.y-b*.4+j*b*.85},max*aP*(j===0?1:.95),b*(j===0?.84:.38),fade*(j===0?.98:.40),t,j===0,j*1.9);
   }else{
    artGust(ctx,o.x,o.y,dest.x,dest.y-b*.4,max*aP,.76,fade*.81);
    // Directional plume begins focused at the real mouth, then breath wisps
    // diffuse outward downstream without implying an extra damage/hit region.
    const dx=dest.x-o.x,dy=dest.y-b*.4-o.y,L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L;
    if(aP>.18)for(const sign of [-1,1]){const pts=[];for(let j=0;j<=22;j++){const z=.25+j*.72/22,wave=sign*(b*.035+b*.16*z*z)*Math.sin(z*2.35);pts.push([o.x+dx*z*max*aP/L+nx*wave,o.y+dy*z*max*aP/L+ny*wave])}ribbon(ctx,pts,fade*.29,Math.max(2,b*.050));}
   }
   for(let j=0;j<(rm()?0:5);j++){const z=((t*2.5+j*.24)%1)*aP;leaf(ctx,o.x+(dest.x-o.x)*z,o.y+(dest.y-b*.4-o.y)*z+Math.sin(z*8+j)*b*.07,b*.12,t*7+j,fade*.65)}
  }
 }
 // Guard status remains visible for duration actually granted, even after cast
 // transient is gone; only target with active true guard receives visual.
 for(const v of s.units||[])if(alive(v)&&Number(v.breezeBuff?.guard)>0&&!effects.some(e=>e.kind==='guard'&&e.target===v.key)){const b=baseOf(s,v,baseFor),f=clamp(v.breezeBuff.guard/.25);ctx.save();ctx.globalAlpha=.10*f;ctx.fillStyle='#c9f0d5';ctx.beginPath();ctx.ellipse(v.x,v.y-b*.58,b*.76,b*.73,0,0,Math.PI*2);ctx.fill();ctx.globalAlpha=.55*f;ctx.strokeStyle='#faf1ca';ctx.lineWidth=2;ctx.stroke();ctx.restore();ring(ctx,v.x,v.y-b*.22,b*.65,b*.16,t*3,.48*f)}
}
function snapshot(){return {ready:ready(),errors:[...failed]}}
const api={warm,ready,geometry,drawActor,under,above,snapshot};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else g.Wind47Visual=api;
})(typeof window==='undefined'?globalThis:window);
