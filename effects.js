/* Original botanical / volcanic battle VFX, purely visual; no combat mechanics changed. */
(function(g){
'use strict';
const PI=Math.PI,TAU=2*PI,clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ease=x=>1-Math.pow(1-clamp(x),3);
const tones={forest:{dark:'#38644d',mid:'#77bc58',light:'#ecff9b',gold:'#ffdc81',core:'#fffce3'},fire:{dark:'#743d37',mid:'#f17243',light:'#ffd587',gold:'#ff9b42',core:'#fff1bc'},heal:{dark:'#327f6c',mid:'#74dbc0',light:'#d5ffd9',gold:'#ffedaa',core:'#fffde9'},shield:{dark:'#52734e',mid:'#9cd175',light:'#edffb1',gold:'#f7cf80',core:'#ffffd8'}};
const ordinaryTones=[tones.forest,{dark:'#347a85',mid:'#6ac8cf',light:'#d5fcff',gold:'#a3d9de',core:'#efffff'},tones.fire,{dark:'#7f91b7',mid:'#b3c4ed',light:'#f3f7ff',gold:'#d9e3fd',core:'#ffffff'}, {dark:'#8662a6',mid:'#c596d7',light:'#f9ddff',gold:'#e4b9f7',core:'#fff1fa'}];
const palette=f=>f.id>=55&&f.id<=104?ordinaryTones[Math.floor((f.id-(f.id>=80?80:55))/5)]:f.team?tones.fire:f.role==='heal'?tones.heal:f.role==='tank'?tones.shield:tones.forest;
function circle(c,x,y,r,fill){c.beginPath();c.arc(x,y,Math.max(.1,r),0,TAU);c.fillStyle=fill;c.fill()}
function ellipse(c,x,y,rx,ry,stroke,w){c.beginPath();c.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,TAU);c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}
function leaf(c,x,y,a,l,w,t,v){c.save();c.translate(x,y);c.rotate(a);c.globalAlpha*=v;c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-w,-l*.48,-w*.65,-l*.77,0,-l);c.bezierCurveTo(w*.9,-l*.72,w,-l*.38,0,0);c.fillStyle=t.mid;c.fill();c.strokeStyle=t.light;c.lineWidth=2;c.stroke();c.beginPath();c.moveTo(0,-l*.12);c.lineTo(0,-l*.82);c.strokeStyle=t.gold;c.lineWidth=1.4;c.stroke();c.restore()}
function glow(c,x,y,rx,ry,t,a){c.save();c.globalAlpha*=a;c.translate(x,y);c.scale(1,ry/rx);let gr=c.createRadialGradient(0,0,0,0,0,rx);gr.addColorStop(0,t.core+'b0');gr.addColorStop(.28,t.light+'82');gr.addColorStop(.64,t.mid+'35');gr.addColorStop(1,t.mid+'00');circle(c,0,0,rx,gr);c.restore()}
function ring(c,x,y,r,t,p,a){c.save();c.globalAlpha*=a;c.translate(x,y);c.scale(1,.37);c.rotate(p);c.shadowColor=t.light;c.shadowBlur=9;ellipse(c,0,0,r,r,t.mid,8);ellipse(c,0,0,r*.94,r*.94,t.gold,3);ellipse(c,0,0,r*.73,r*.73,t.light,2);c.shadowBlur=0;c.lineWidth=2.5;c.strokeStyle=t.light;
 for(let i=0;i<12;i++){let b=i*TAU/12;c.save();c.rotate(b);c.beginPath();c.moveTo(0,r*.78);c.lineTo(-7,r*.88);c.lineTo(0,r*.97);c.lineTo(7,r*.88);c.closePath();c.stroke();c.restore()}
 for(let i=0;i<6;i++){let a=i*TAU/6;leaf(c,Math.sin(a)*r*.39,-Math.cos(a)*r*.39,a,r*.24,r*.095,t,.91)}
 c.restore()}
function resolve(s,f){const a=s.units.find(u=>u.key===f.source),b=s.units.find(u=>u.key===f.target);return {x:a&&a.hp>0?a.x:f.x,y:a&&a.hp>0?a.y:f.y,tx:b&&b.hp>0?b.x:f.tx,ty:b&&b.hp>0?b.y:f.ty}}
function under(c,s,W,H){if(!s.fx.length)return;let burst=s.fx.some(f=>f.role==='mage'&&f.age<.7&&!(f.id>=55&&f.id<=104));if(burst){c.save();c.fillStyle='#23392616';c.fillRect(0,0,W,H);c.restore()}
 for(const f of s.fx){const q=resolve(s,f),t=palette(f),p=f.age/1.7,fade=Math.min(1,(1-p)*4),grow=ease(f.age/.34);
  if(f.id>=55&&f.id<=104){ring(c,q.tx,q.ty,(f.id>=80?36:30)+(f.id>=80?24:18)*grow,t,f.age*.6,fade*.65);glow(c,q.tx,q.ty,f.id>=80?62:52,f.id>=80?30:25,t,fade*.47);continue}
  if(f.role==='mage'){glow(c,q.x,q.y,112,48,t,.64*fade);ring(c,q.x,q.y,95*grow+14,t,f.age*1.25,.92*fade);glow(c,q.tx,q.ty,140,65,t,.7*fade);ring(c,q.tx,q.ty,120*grow+8,t,-f.age*.9,.84*fade);if(f.age>.3){for(let i=0;i<2;i++){let r=(f.age-.3)*125+i*22; c.save();c.globalAlpha=fade*.65;ellipse(c,q.tx,q.ty,r,r*.38,t.gold,3);c.restore()}}}
  else if(f.role==='heal'){ring(c,q.tx,q.ty,88*grow+12,t,f.age,fade*.8);glow(c,q.tx,q.ty,100,45,t,fade*.65);ring(c,q.x,q.y,58+24*grow,t,-f.age,fade*.59)}
  else if(f.role==='tank'){ring(c,q.x,q.y,105*grow+10,t,0,fade*.85);ring(c,q.tx,q.ty,71*grow+10,t,0,fade*.55)}
  else{glow(c,q.tx,q.ty,118,46,t,.7*fade);c.save();c.globalAlpha=fade;ellipse(c,q.tx,q.ty,28+150*grow,10+50*grow,t.gold,7*(1-p)+1);c.restore()}
 }}
function crest(c,x,y,scale,t,a,rot){c.save();c.translate(x,y);c.scale(scale,scale);c.rotate(rot);c.globalAlpha*=a;c.shadowBlur=14;c.shadowColor=t.light;
 ellipse(c,0,0,58,58,t.gold,3);ellipse(c,0,0,48,48,t.mid,2);for(let i=0;i<5;i++)leaf(c,0,5,i*TAU/5,49,16,t,1);
 c.shadowBlur=0;circle(c,0,0,12,t.core);circle(c,0,0,7,t.gold);c.restore()}
function beam(c,x,y,h,t,width,a){c.save();c.globalAlpha*=a;c.globalCompositeOperation='screen';let gr=c.createLinearGradient(x-width,0,x+width,0);gr.addColorStop(0,t.mid+'00');gr.addColorStop(.24,t.mid+'43');gr.addColorStop(.43,t.light+'bc');gr.addColorStop(.5,t.core+'ff');gr.addColorStop(.57,t.light+'bc');gr.addColorStop(.76,t.mid+'43');gr.addColorStop(1,t.mid+'00');c.fillStyle=gr;c.beginPath();c.moveTo(x-width*.45,y-h);c.lineTo(x+width*.45,y-h);c.lineTo(x+width,y);c.lineTo(x-width,y);c.closePath();c.fill();c.restore()}
function sparks(c,x,y,age,n,t,kind=0){const fade=clamp(1-age/1.55);c.save();for(let i=0;i<n;i++){const phi=(i*2.39996)+kind*.48,rad=(kind===1?55:22)+age*(62+(i%7)*22),px=x+Math.cos(phi)*rad,py=y+Math.sin(phi)*rad*.44-age*(kind===1?72:43)-(i%5)*6;const a=fade*(.58+.4*Math.sin(i*1.8+age*12)**2);if(i%3===0)leaf(c,px,py,phi+age*3,13+(i%4)*3,4,t,a);else{c.globalAlpha=a;c.shadowColor=t.light;c.shadowBlur=6;circle(c,px,py,2.2+(i%4),i%2?t.gold:t.core);c.globalAlpha=1;c.shadowBlur=0;}}c.restore()}
function ribbon(c,q,t,a,age){const p=clamp(age/.43);c.save();c.globalAlpha=a;c.lineCap='round';c.shadowBlur=14;c.shadowColor=t.light;c.beginPath();c.moveTo(q.x,q.y-70);for(let i=1;i<=Math.ceil(p*35);i++){const b=Math.min(p,i/35),xx=q.x+(q.tx-q.x)*b+Math.sin(b*17-age*9)*10,yy=q.y-70+(q.ty-q.y)*b-Math.sin(b*PI)*94;c.lineTo(xx,yy)}c.strokeStyle=t.mid;c.lineWidth=13;c.stroke();c.strokeStyle=t.gold;c.lineWidth=5;c.stroke();c.strokeStyle=t.core;c.lineWidth=2;c.stroke();c.restore()}
function shield(c,x,y,t,a,age){c.save();c.globalAlpha*=a;c.translate(x,y-42);c.shadowBlur=10;c.shadowColor=t.light;const h=80,r=61;let grad=c.createRadialGradient(0,-12,8,0,-8,r);grad.addColorStop(0,t.light+'07');grad.addColorStop(.67,t.mid+'24');grad.addColorStop(1,t.light+'88');c.fillStyle=grad;c.strokeStyle=t.gold;c.lineWidth=4;c.beginPath();c.moveTo(0,-h);c.quadraticCurveTo(39,-h+8,r,-h*.69);c.lineTo(r*.89,12);c.quadraticCurveTo(r*.52,48,0,64);c.quadraticCurveTo(-r*.52,48,-r*.89,12);c.lineTo(-r,-h*.69);c.quadraticCurveTo(-39,-h+8,0,-h);c.closePath();c.fill();c.stroke();c.shadowBlur=0;c.strokeStyle=t.light;c.lineWidth=3;c.beginPath();c.moveTo(0,40);c.lineTo(0,-48);c.stroke();for(let i=0;i<3;i++){leaf(c,0,-i*21+20,-.93,29,9,t,.83);leaf(c,0,-i*21+20,.93,29,9,t,.83)}c.restore()}
function above(c,s){for(const f of s.fx){const q=resolve(s,f),t=palette(f),age=f.age,p=age/1.7,fade=Math.min(1,(1-p)*4),rise=ease(age/.25);
 if(f.id>=55&&f.id<=104){const pp=clamp(age/.5),kind=g.CreatureNames?.trainable?.find(z=>z.id===f.id)?.kind;
   if(f.role==='tank'||kind==='support'){c.save();c.translate(q.tx,q.ty);c.scale(f.id>=80?.59:.47,f.id>=80?.59:.47);shield(c,0,0,t,fade*.8,age);c.restore()}
   else if(f.role==='fighter'){c.save();c.globalAlpha=clamp(1-age/.68);ellipse(c,q.tx,q.ty-10,21+age*23,9+age*11,t.light,3);c.restore()}
   else{const x=q.x+(q.tx-q.x)*pp,y=q.y-31+(q.ty-q.y)*pp-Math.sin(pp*Math.PI)*35;glow(c,x,y,17,17,t,fade*.85);circle(c,x,y,5,t.light)}
   if(age>.32&&age<.95)sparks(c,q.tx,q.ty-12,age-.32,f.id>=80?10:6,t,0);continue;
 }
 if(f.role==='mage'){
   glow(c,q.x,q.y-115,90,110,t,fade*.6);crest(c,q.x,q.y-145-33*rise,.58+rise*.69,t,fade,age*.32);ribbon(c,q,t,fade,age);
   if(age>.13){const a=Math.min(1,(1.7-age)*2.2)*clamp((age-.13)/.12);beam(c,q.tx,q.ty,210+80*rise,t,40+30*rise,a*.75);glow(c,q.tx,q.ty-30,110,85,t,a*.9);sparks(c,q.tx,q.ty-12,age-.13,24,t,0)}
   if(f.team===0&&age>.24){for(let i=0;i<7;i++){let th=i*TAU/7+age*.45,rx=Math.cos(th)*87,ry=Math.sin(th)*30;leaf(c,q.tx+rx,q.ty+ry,th*.35+.3,40+18*rise,12,t,fade*.85)}}
 }else if(f.role==='heal'){
   ribbon(c,q,t,fade,age);beam(c,q.tx,q.ty,155,t,50,fade*.55);glow(c,q.tx,q.ty-40,90,90,t,.75*fade);
   for(let i=0;i<6;i++){let a=i*TAU/6+age*1.4;leaf(c,q.tx+Math.cos(a)*65,q.ty-22+Math.sin(a)*35-age*42,a,24,9,t,fade)}
   sparks(c,q.tx,q.ty-34,age,18,t,1);
 }else if(f.role==='tank'){shield(c,q.x,q.y,t,fade*.84,age);shield(c,q.tx,q.ty,t,fade*.65,age);sparks(c,q.tx,q.ty-10,age,12,t,1)}
 else{const a=clamp(1-age/.65);if(a>0){c.save();c.globalAlpha=a;c.translate(q.tx,q.ty-23);c.rotate(Math.atan2(q.ty-q.y,q.tx-q.x)+PI/2);c.shadowBlur=15;c.shadowColor=t.gold;c.strokeStyle=t.mid;c.lineWidth=26*(1-age/.65)+3;c.beginPath();c.arc(0,0,56+age*70,-PI*.95,PI*.28);c.stroke();c.strokeStyle=t.core;c.lineWidth=7;c.stroke();c.restore()}sparks(c,q.tx,q.ty-15,age,23,t,0)}
 }}
g.ForestFX={under,above};
})(globalThis);
