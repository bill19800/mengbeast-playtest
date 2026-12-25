/* V11 restrained cinematic lighting: character-first staging and local highlights.
   Purely original visual rendering; no copied art, no sound, no device haptics.
*/
(function(g){
'use strict';
const TAU=Math.PI*2,PI=Math.PI,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=v=>1-Math.pow(1-clamp(v),3);
const PALETTE={forest:{soft:'#43d657',mid:'#a7ff65',hot:'#f5ffcf',gold:'#fff0a0'},fire:{soft:'#ff5728',mid:'#ffb13c',hot:'#fff8c1',gold:'#fff0a3'},heal:{soft:'#2bdd9a',mid:'#7bffd2',hot:'#f0fff2',gold:'#dcffb0'},tank:{soft:'#5cc3a0',mid:'#afffd0',hot:'#f4ffe7',gold:'#f8ffc4'}};
const pal=f=>f.team===1?PALETTE.fire:f.role==='heal'?PALETTE.heal:f.role==='tank'?PALETTE.tank:PALETTE.forest;
function point(s,f){const u=s.units.find(v=>v.key===f.source),t=s.units.find(v=>v.key===f.target);return{x:u?.hp>0?u.x:f.x,y:u?.hp>0?u.y:f.y,tx:t?.hp>0?t.x:f.tx,ty:t?.hp>0?t.y:f.ty}}
function envelope(a,d=1.7){return clamp(a/.13)*clamp((d-a)/.58)}
function circle(c,x,y,r,fill){if(r<=0)return;c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=fill;c.fill()}
function halo(c,x,y,rx,ry,t,intensity=1){if(intensity<=.001)return;c.save();c.translate(x,y);c.scale(1,ry/rx);c.globalAlpha*=intensity;const gr=c.createRadialGradient(0,0,0,0,0,rx);gr.addColorStop(0,t.hot+'ee');gr.addColorStop(.17,t.mid+'bc');gr.addColorStop(.43,t.soft+'78');gr.addColorStop(.78,t.soft+'24');gr.addColorStop(1,t.soft+'00');circle(c,0,0,rx,gr);c.restore()}
function ray(c,x,y,h,w,t,a,angle=0){if(a<=0)return;c.save();c.translate(x,y);c.rotate(angle);c.globalAlpha*=a;let gr=c.createLinearGradient(-w,0,w,0);
 gr.addColorStop(0,t.soft+'00');gr.addColorStop(.24,t.soft+'46');gr.addColorStop(.40,t.mid+'b6');gr.addColorStop(.48,t.hot+'f6');gr.addColorStop(.52,t.hot+'ff');gr.addColorStop(.60,t.mid+'b6');gr.addColorStop(.76,t.soft+'46');gr.addColorStop(1,t.soft+'00');
 c.fillStyle=gr;c.beginPath();c.moveTo(-w*.20,-h);c.lineTo(w*.20,-h);c.lineTo(w,0);c.lineTo(-w,0);c.closePath();c.fill();
 // Fade the tips using an overlaid translucent edge; center remains luminous.
 c.restore()}
function ring(c,x,y,r,t,p,a,ry=.4){if(a<=0)return;c.save();c.globalAlpha*=a;c.translate(x,y);c.scale(1,ry);c.rotate(p);c.strokeStyle=t.soft;c.lineWidth=6;c.beginPath();c.arc(0,0,r,0,TAU);c.stroke();c.strokeStyle=t.hot;c.lineWidth=1.8;c.stroke();c.strokeStyle=t.mid;c.lineWidth=2;c.beginPath();c.arc(0,0,r*.82,0,TAU);c.stroke();
 for(let i=0;i<8;i++){let ang=i*TAU/8;c.save();c.rotate(ang);c.beginPath();c.moveTo(0,r*.82);c.lineTo(-8,r*.91);c.lineTo(0,r);c.lineTo(8,r*.91);c.closePath();c.strokeStyle=t.gold;c.lineWidth=3;c.stroke();c.restore()}
 c.restore()}
function leaf(c,x,y,ang,len,width,t){c.save();c.translate(x,y);c.rotate(ang);c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-width,-len*.35,-width*.6,-len*.78,0,-len);c.bezierCurveTo(width*.6,-len*.78,width,-len*.35,0,0);c.fillStyle=t.mid+'c8';c.fill();c.strokeStyle=t.hot;c.lineWidth=3.2;c.stroke();c.beginPath();c.moveTo(0,-4);c.lineTo(0,-len*.84);c.lineWidth=1.5;c.stroke();c.restore()}
function insignia(c,x,y,r,t,phase,a,team){c.save();c.translate(x,y);c.globalAlpha*=a;c.rotate(phase*.40);c.strokeStyle=t.gold;c.lineWidth=4;
 c.beginPath();c.arc(0,0,r,0,TAU);c.stroke();c.strokeStyle=t.mid;c.lineWidth=2;c.beginPath();c.arc(0,0,r*.82,0,TAU);c.stroke();
 const n=team===1?6:5;
 for(let k=0;k<n;k++){let ang=k*TAU/n;leaf(c,0,3,ang,r*.84,r*.21,t)}
 for(let k=0;k<12;k++){let ang=k*TAU/12;circle(c,Math.sin(ang)*r,Math.cos(ang)*r,2.4,t.hot)}
 circle(c,0,0,r*.13,t.hot);c.restore()}
function star(c,x,y,r,t,a){if(a<=0)return;c.save();c.globalAlpha*=a;c.translate(x,y);c.fillStyle=t.hot;c.beginPath();for(let i=0;i<8;i++){let ang=i*PI/4,rr=i%2?r*.17:r*(i%4===0?1:.62);i?c.lineTo(Math.cos(ang)*rr,Math.sin(ang)*rr):c.moveTo(Math.cos(ang)*rr,Math.sin(ang)*rr)}c.closePath();c.fill();c.restore()}
function motes(c,x,y,age,t,n=16){let f=clamp(1-age/1.65);if(!f)return;c.save();for(let i=0;i<n;i++){let a=i*2.39996,rad=18+age*(80+(i%6)*16),px=x+Math.cos(a)*rad,py=y+Math.sin(a)*rad*.44-age*(38+i%4*22);let opacity=f*(.5+.5*Math.sin(i+age*7)**2);c.globalAlpha=opacity;const tail=10+age*18;
 c.strokeStyle=t.mid;c.lineWidth=2.5;c.beginPath();c.moveTo(px-Math.cos(a)*tail,py+tail*.5);c.lineTo(px,py);c.stroke();if(i%3===0)star(c,px,py,7+i%4*1.5,t,1);else circle(c,px,py,2+i%3,t.hot)}
 c.restore()}
function streak(c,q,t,a,age){if(a<=0)return;c.save();c.globalAlpha*=a;const k=clamp(age/.42),x=q.x+(q.tx-q.x)*k,y=q.y-60+(q.ty-q.y)*k-Math.sin(k*PI)*94;c.lineCap='round';c.beginPath();c.moveTo(q.x,q.y-60);c.quadraticCurveTo((q.x+q.tx)/2,(q.y+q.ty)/2-150,x,y);c.strokeStyle=t.soft;c.lineWidth=21;c.stroke();c.strokeStyle=t.mid;c.lineWidth=9;c.stroke();c.strokeStyle=t.hot;c.lineWidth=3;c.stroke();halo(c,x,y,68,68,t,.8);star(c,x,y,17,t,1);c.restore()}
// V11: a single main emitter, rendered BEHIND the characters. Secondary
// spells get restrained local accents. No overlapping full-area bloom passes.
const priority=f=>f.role==='mage'?3:f.role==='fighter'?2:1;
const peak=(age,start,end)=>clamp((age-start)/.07)*clamp((end-age)/.24);
function under(c,s,w,h){
 const ultimate=s.timeScale<1&&s.ultimate;
 const impact=s.cracks.find(e=>e.age<.25);
 const active=s.fx.filter(f=>f.role!=='heal'&&f.age<1.25).sort((a,b)=>priority(b)-priority(a)||a.age-b.age);
 const main=ultimate||impact?null:active[0];
 let dim=ultimate?.19:impact?.16:main?.role==='mage'?.17*envelope(main.age,1.25):0;
 if(dim){c.save();c.fillStyle='rgba(19,30,31,'+dim.toFixed(3)+')';c.fillRect(0,0,w,h);c.restore()}
 // The landscape and soft lighting never paint over a creature's face or body.
 c.save();
 for(const f of active){
  const q=point(s,f),t=pal(f),a=envelope(f.age,1.25),hero=f===main,age=f.age;
  if(!a)continue;
  const intensity=hero?1:.5;
  halo(c,q.tx,q.ty,88,31,t,a*.28*intensity);
  if(f.role==='tank'){
   ring(c,q.tx,q.ty,55+12*ease(age/.3),t,0,a*.20,.37);
  }else if(f.role==='fighter'){
   const h=peak(age,0,.35);
   if(h)ring(c,q.tx,q.ty,32+68*ease(age/.45),t,0,h*.4*intensity,.36);
  }else{
   ring(c,q.x,q.y,54+12*ease(age/.27),t,age,a*.33,.37);
   if(hero){
    // Small ornate crest in the empty space ABOVE the caster, never on the body.
    const cx=clamp(q.x,170,w-170),cy=272-34*ease(age/.35),r=72+23*ease(age/.30);
    halo(c,cx,cy,r*1.18,r*1.18,t,a*.19);
    c.save();c.shadowColor=t.soft;c.shadowBlur=7;insignia(c,cx,cy,r,t,age,a*.82,f.team);c.restore();
    // A few drifting luminous motes in the open sky, far above the characters.
    for(let i=0;i<9;i++){const th=i*TAU/9+age*.45,rad=r+16+age*10;star(c,cx+Math.cos(th)*rad,cy+Math.sin(th)*rad,4+(i%3),t,a*.56)}
    // Short narrow impact column, with a fast falloff and no white sheet.
    const hit=peak(age,.14,.66);
    if(hit){
     halo(c,q.tx,q.ty,97,34,t,hit*.45);
     const px=cx+(q.tx-cx)*.83,py=cy+(q.ty-4-cy)*.83;
     // Visible descending magic path, not a giant screen-filling light column.
     c.save();c.globalAlpha=hit*.48;c.lineCap='round';
     c.beginPath();c.moveTo(cx,cy+r*.70);c.quadraticCurveTo(cx+(q.tx-cx)*.20,q.ty*.62,q.tx,q.ty-4);
     c.strokeStyle=t.mid;c.shadowColor=t.soft;c.shadowBlur=8;c.lineWidth=6;c.stroke();
     c.strokeStyle=t.hot;c.lineWidth=2;c.stroke();c.restore();
     star(c,px,py,14,t,hit*.80);
     ray(c,q.tx,q.ty-4,152,11,t,hit*.45,.03);
     ray(c,q.tx-32,q.ty-6,107,6,t,hit*.25,-.08);
     ray(c,q.tx+32,q.ty-6,107,6,t,hit*.25,.08);
     ring(c,q.tx,q.ty,32+73*ease((age-.14)/.52),t,age,hit*.46,.37);
    }
   }else{
    const hit=peak(age,.12,.48);
    if(hit)ring(c,q.tx,q.ty,40+37*ease(age/.36),t,age,hit*.27,.34);
   }
  }
 }
 if(ultimate){
  const u=s.units.find(v=>v.key===s.ultimate.key);if(u){const a=clamp(s.ultimate.age/.4);halo(c,u.x,u.y,99,40,PALETTE.forest,a*.28);ring(c,u.x,u.y,69+12*ease(s.ultimate.age/.8),PALETTE.forest,s.ultimate.age,a*.42,.38)}
 }
 // RootFX owns the shockwave and cracks; no duplicate shockwaves or bloom.
 c.restore();
}
function above(c,s){
 // Only tiny impact sparks at foot level, no beams, haze or bloom over characters.
 const active=s.fx.filter(f=>f.role!=='heal'&&f.age<.66).sort((a,b)=>priority(b)-priority(a)||a.age-b.age).slice(0,3);
 for(const f of active){
  const q=point(s,f),t=pal(f),age=f.age,hit=peak(age,f.role==='mage'?.14:.01,.58);
  if(!hit)continue;
  c.save();
  const count=f===active[0]?7:3;
  for(let i=0;i<count;i++){
   const th=i*TAU/count+age*.7,r=32+age*92;
   const x=q.tx+Math.cos(th)*r,y=q.ty+Math.sin(th)*r*.35;
   // Accent outside the centre of the sprite; no opaque covering overlay.
   star(c,x,y,4+(i%3)*2,t,hit*.72);
  }
  c.restore();
 }
}
function healed(c,u,base,height,jump){
 const life=u.healGlow||0;if(life<=0||u.hp<=0)return;
 const age=1-life,fade=Math.min(1,life/.82);
 // Stable scattered positions, slight rising motion, independent twinkle. Points
 // remain attached to the moving recipient, and disappear in one real second.
 c.save();
 for(let i=0;i<9;i++){
  const x=u.x+Math.sin(i*2.399963+u.id*.31)*base*(.20+(i%3)*.07);
  const y=u.y-jump-height*(.17+(i%5)*.129)-age*base*.085;
  const a=fade*(.48+.52*Math.sin(i*1.8+age*9)**2);
  const r=(2.2+i%3*.9)*Math.min(1.25,base/115);
  c.shadowColor='#b6ffa5';c.shadowBlur=5;
  if(i%3===0)star(c,x,y,r*1.55,PALETTE.heal,a);
  else{c.globalAlpha=a;circle(c,x,y,r,'#e1ffd0');c.globalAlpha=1}
 }
 c.restore();
}
g.LightFX={under,above,healed};
})(globalThis);
