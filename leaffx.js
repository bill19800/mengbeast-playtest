/* 28's independent leaf graphics. Body never shares the leaf's height. */
(function(g){'use strict';
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
function sprite(c,im,x,y,w,angle=0,tilt=1,alpha=1,flip=false){
 if(!im)return;c.save();c.globalAlpha*=alpha;c.translate(x,y);c.rotate(angle||0);if(flip)c.scale(-1,1);
 const h=w*im.height/im.width*(tilt||1);c.drawImage(im,-w/2,-h/2,w,h);c.restore()
}
function palmSprite(c,im,l){
 if(!im)return;const n=Math.round(clamp(l.palmProgress||0)*55),size=240,w=l.width||112;
 c.save();c.translate(l.x,l.y-l.z);c.rotate(l.angle||0);
 c.drawImage(im,(n%7)*size,Math.floor(n/7)*size,size,size,-w/2,-w/2,w,w);c.restore()
}
function under(c,s,assets){
 if(s.phase==='deploy')return;
 if(s.phase==='run')for(const u of s.units.filter(v=>v.id===28&&v.hp>0&&v.leaf)){
  const l=u.leaf,x=l.x,y=l.y-l.z,w=l.width||100,flip=l.sign<0;
  // Independent little shadow marks the leaf's actual position on the ground.
  c.save();c.globalAlpha=.16*clamp(1-l.z/650);c.fillStyle='#3b4127';c.beginPath();c.ellipse(l.x,l.y,Math.max(15,w*.26),7,0,0,Math.PI*2);c.fill();c.restore();
  if(l.trace?.length>1&&l.kind!=='hover'&&l.kind!=='guard'){
   c.save();c.lineCap='round';
   for(let i=1;i<l.trace.length;i++){let a=l.trace[i-1],b=l.trace[i],p=i/l.trace.length;c.strokeStyle='rgba(255,240,157,'+(.45*p)+')';c.lineWidth=1+4*p;c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke();}
   c.restore();
  }
  if(l.kind!=='palm')sprite(c,assets['leaf-'+l.shape],x,y,w,l.angle,l.tilt,1,flip);
 }
 for(const l of s.leafDrops||[]){let p=clamp(l.age/.48);sprite(c,assets['leaf-flight-1'],l.x,l.y-l.z*(1-p),l.width||100,(l.angle||0)+p*1.8,1-p*.3,clamp((1.5-l.age)/.65))}
}
function above(c,s,assets){
 for(const u of s.units.filter(v=>v.id===28&&v.hp>0&&v.leaf?.kind==='palm'))palmSprite(c,assets['palm-atlas'],u.leaf);

 for(const e of s.leafEffects||[]){
  let p=clamp(e.age/.8);if(p>=1)continue;
  c.save();if(e.kind==='palm'){
   // Restrained green ground wave and short spreading cracks centered on the actual hit area.
   for(let k=0;k<2;k++){const a=clamp((e.age-k*.09)/.68);if(a<=0||a>=1)continue;c.globalAlpha=(1-a)*.73;c.strokeStyle='#c4ef8c';c.lineWidth=5*(1-a)+1;c.beginPath();c.ellipse(e.x,e.y,24+145*a,10+55*a,0,0,Math.PI*2);c.stroke();c.strokeStyle='#f5ffc9';c.lineWidth=1.5;c.stroke();}
   c.globalAlpha=.42*(1-p);c.strokeStyle='#63733b';c.lineWidth=2;for(let i=0;i<8;i++){const a=i*Math.PI/4;let r=92*Math.min(1,e.age/.13);c.beginPath();c.moveTo(e.x+18*Math.cos(a),e.y+7*Math.sin(a));c.lineTo(e.x+r*.48*Math.cos(a+.1),e.y+r*.23*Math.sin(a+.1));c.lineTo(e.x+r*Math.cos(a),e.y+r*.40*Math.sin(a));c.stroke();}
   for(let i=0;i<12;i++){const a=i*Math.PI/6,r=28+p*(85+i%3*15);c.globalAlpha=(1-p)*.52;c.fillStyle='#d8cf92';c.beginPath();c.ellipse(e.x+Math.cos(a)*r,e.y+Math.sin(a)*r*.32-Math.sin(p*Math.PI)*17,3,1.7,a,0,Math.PI*2);c.fill()}
  }else if(e.kind==='wave'){
   c.globalAlpha=(1-p)*.62;c.strokeStyle='#d8ef98';c.lineWidth=4*(1-p)+1;
   c.beginPath();c.ellipse(e.x,e.y,20+p*144,8+p*39,0,0,Math.PI*2);c.stroke();
  }else{
   let y=e.y-42;c.globalAlpha=clamp(1-e.age/.37);c.strokeStyle=e.kind==='block'?'#e7f6b5':'#fff1b0';c.lineWidth=3;
   for(let i=0;i<7;i++){let a=i*Math.PI*2/7,r=12+p*52;c.beginPath();c.moveTo(e.x+Math.cos(a)*r,y+Math.sin(a)*r*.64);c.lineTo(e.x+Math.cos(a)*(r+13*(1-p)),y+Math.sin(a)*(r+13*(1-p))*.64);c.stroke();}
  }c.restore();
 }
}
function camera(s){const e=(s.leafEffects||[]).find(e=>e.kind==='palm'&&e.age<.20);if(!e)return {x:0,y:0};const a=4*(1-e.age/.20);return {x:Math.sin(e.age*65)*a,y:Math.cos(e.age*48)*a*.7}}
g.LeafFX={under,above,camera};
})(globalThis);
