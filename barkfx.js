/* Character 29: visible silk displacement, bark guard, roll dust and growing plates. */
(function(g){
'use strict';
const TAU=Math.PI*2,clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const unit=(s,key)=>s.units.find(u=>u.key===key);
function line(c,a,b,t,alpha){
 c.save();c.globalAlpha=alpha;c.lineCap='round';c.lineJoin='round';c.beginPath();
 c.moveTo(a.x,a.y);
 for(let i=1;i<=18;i++){const p=i/18,x=a.x+(b.x-a.x)*p,y=a.y+(b.y-a.y)*p-Math.sin(p*Math.PI)*(18+Math.sin(t*11)*4)+Math.sin(p*TAU*3+t*17)*Math.sin(p*Math.PI)*1.8;c.lineTo(x,y)}
 c.strokeStyle='#526b42';c.lineWidth=7;c.stroke();c.strokeStyle='#f1f8cf';c.lineWidth=3.1;c.stroke();c.restore()
}
function under(c,s){
 // Real links map the actual mouth/target positions as the enemies are pulled.
 for(const link of s.silkLinks){
  const u=unit(s,link.source),v=unit(s,link.target);if(!u||!v||u.hp<=0||v.hp<=0)continue;
  const face=u.barkAct?.face||u.face,side=face==='left'?-1:1;
  const a={x:u.x+side*48,y:u.y-42},p=clamp(link.age/.075),b={x:a.x+(v.x-a.x)*p,y:a.y+(v.y-34-a.y)*p};
  line(c,a,b,link.age,Math.min(1,link.age/.04));
 }
 for(const u of s.units.filter(v=>v.id===29&&v.hp>0)){
  if(u.barkAct?.kind==='roll'&&u.barkAct.age>.18&&u.barkAct.age<.64){
   const p=u.barkAct.age,dx=u.barkAct.destX-u.barkAct.startX,dy=u.barkAct.destY-u.barkAct.startY,d=Math.hypot(dx,dy)||1;
   c.save();
   for(let i=0;i<8;i++){const q=(p*5+i*.13)%1,x=u.x-dx/d*(23+q*80)+Math.sin(i*2.4)*13,y=u.y-dy/d*(23+q*80)-Math.sin(q*Math.PI)*16;
    c.globalAlpha=(1-q)*.28;c.fillStyle='#d8c18e';c.beginPath();c.ellipse(x,y,3+q*9,2+q*4,0,0,TAU);c.fill()}
   c.restore()
  }
  if(u.barkGuard>0||u.silkArmor>0){
   c.save();c.globalAlpha=.37;c.strokeStyle='#ddbf76';c.lineWidth=4;c.beginPath();c.ellipse(u.x,u.y,56,19,0,0,TAU);c.stroke();c.restore();
  }
 }
 for(const e of s.barkEffects.filter(e=>e.kind==='roll'&&e.age<.40)){
  const p=e.age/.40;c.save();c.globalAlpha=(1-p)*.62;c.strokeStyle='#e9d6a0';c.lineWidth=4*(1-p)+1;c.beginPath();c.ellipse(e.x,e.y,23+p*85,11+p*37,0,0,TAU);c.stroke();c.restore()
 }
}
function above(c,s){
 for(const e of s.barkEffects){
  if(e.kind==='grow'&&e.age<.75){const u=unit(s,e.source);if(!u||u.hp<=0)continue;const p=e.age/.75;
   c.save();c.globalAlpha=(1-p)*.85;c.fillStyle='#def1a2';
   for(let i=0;i<6;i++){const a=i*TAU/6+e.age*2,x=u.x+Math.cos(a)*(28+p*34),y=u.y-45+Math.sin(a)*25-p*25;c.beginPath();c.ellipse(x,y,3+i%2,2.2,a,0,TAU);c.fill()}
   c.restore()
  }
 }
}
// Subtle hand-colored bark slats make passive stacking visible in any stance.
// Do not paint the eyes or alter the original transparent silhouette.
function armor(c,u,base,jump,face,hasGrowArt){
 const n=u.armorStacks||0;if(!n||hasGrowArt)return;
 const side=face==='left'?-1:1,frontal=face==='up'||face==='down';
 c.save();c.translate(u.x,u.y-jump);
 for(let i=0;i<n;i++){
  const x=frontal?((i%2===0?-1:1)*(base*.23+Math.floor(i/2)*2)):(-side*(base*.14+i*base*.12));
  const y=-base*(.42+.07*(i%2));const w=base*.13,h=base*.12;
  c.save();c.translate(x,y);c.rotate(frontal?(x<0?-.32:.32):side*.17);
  c.beginPath();c.moveTo(-w,-h*.62);c.quadraticCurveTo(-w*.4,-h,w*.85,-h*.7);c.quadraticCurveTo(w*1.07,-h*.09,w*.7,h*.61);c.quadraticCurveTo(0,h*.9,-w*.85,h*.48);c.closePath();
  let gr=c.createLinearGradient(0,-h,0,h);gr.addColorStop(0,'#eed6a5');gr.addColorStop(.53,'#c8a577');gr.addColorStop(1,'#9b794d');c.fillStyle=gr;c.fill();c.strokeStyle='#876841';c.lineWidth=1.5;c.stroke();c.strokeStyle='#b48b57';c.lineWidth=1;c.beginPath();c.moveTo(-w*.6,-h*.17);c.quadraticCurveTo(0,-h*.38,w*.55,-h*.10);c.stroke();c.restore()
 }
 c.restore()
}
g.BarkFX={under,above,armor};
})(globalThis);
