/* Forest ultimate: real-time visual camera shake ONLY, no device haptics. */
(function(g){
'use strict';
const TAU=Math.PI*2,clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ease=x=>1-Math.pow(1-clamp(x),3);
function camera(s){const c=s.cracks.find(c=>c.age<.2);if(!c)return {x:0,y:0};const k=(1-c.age/.2)**2;return{x:7*Math.sin(c.age*TAU*21)*k,y:6*Math.cos(c.age*TAU*19)*k}}
function random(seed){let a=seed>>>0;return()=>{a=(Math.imul(a,1664525)+1013904223)>>>0;return a/4294967296}}
const patterns=new Map();
function paths(seed){if(patterns.has(seed))return patterns.get(seed);const r=random(seed),out=[];for(let i=0;i<9;i++){let ang=i*TAU/9+(r()-.5)*.38,len=105+r()*73,steps=5+Math.floor(r()*3),p=[[0,0]];for(let j=1;j<=steps;j++){let a=ang+(r()-.5)*.21,d=len*j/steps;p.push([Math.cos(a)*d,Math.sin(a)*d*.58])}out.push({p,w:3.6+r()*2.7,delay:0,duration:.31});for(const k of [2,4])if(k<p.length-1){let a=ang+(r()<.5?-1:1)*(.47+r()*.4),l=30+r()*44,b=[p[k]];for(let j=1;j<=3;j++)b.push([p[k][0]+Math.cos(a+(r()-.5)*.29)*l*j/3,p[k][1]+Math.sin(a+(r()-.5)*.29)*l*j/3*.58]);out.push({p:b,w:1.5+r()*1.4,delay:.31*k/steps,duration:.24})}}patterns.set(seed,out);if(patterns.size>24)patterns.delete(patterns.keys().next().value);return out}
function ellipsePath(c,x,y,r,age,index){c.beginPath();for(let q=0;q<=108;q++){const t=q*TAU/108,w=2.4*Math.sin(t*11+age*17+index)+1.4*Math.cos(t*19-age*13),rr=r+w;const px=x+rr*Math.cos(t),py=y+rr*.57*Math.sin(t);q?c.lineTo(px,py):c.moveTo(px,py)}c.closePath()}
function wave(c,e){for(let i=0;i<3;i++){let age=e.age-i*.095;if(age<0||age>=.84)continue;let p=age/.84,r=12+172*ease(p),alpha=(1-p)**1.4*(1-i*.2);c.save();c.globalAlpha=alpha*.68;c.lineJoin='round';ellipsePath(c,e.x,e.y,r,age,i);c.strokeStyle='#22c958';c.shadowColor='#55ef6d';c.shadowBlur=12;c.lineWidth=15+3*p;c.stroke();c.shadowBlur=6;c.strokeStyle='#60ef83';c.lineWidth=7;c.stroke();c.strokeStyle='#ecffbb';c.lineWidth=2;c.stroke();c.restore()}}
// V15: the forest spirit mirrors the warrior's wooden club. The same
// real-time ultimate clock drives both motions; the silhouette stays behind
// the characters, and its leading end meets the exact damage/crack point.
function ghostPose(s,W){
 const z=s.ultimate,u=s.units.find(v=>v.key===z?.key);if(!z||!u||u.hp<=0)return null;
 const windup=globalThis.Battle.ROOT_RULES.slamWindup,age=z.age,post=age-windup,side=z.face==='right'?1:-1;
 const b=globalThis.Battle.BOUND,hitX=clamp(u.x+side*67,b.x0,b.x1),hitY=clamp(u.y+5,b.y0,b.y1);
 const startX=clamp(hitX-side*70,180,W-180),startY=s.preview?(s.previewOffset+85):174;
 const t=clamp((age/windup-.54)/.46),fall=t*t;
 const angle=side*(-.38+(Math.PI+.38)*Math.pow(t,1.20));
 const alpha=clamp(age/.15)*.76*(post>=0?clamp(1-post/.30):1);
 // The crown top at local y=-52 rotates down upon impact.
 return {x:startX+(hitX-startX)*fall,y:startY+(hitY-52-startY)*fall,angle,alpha,hitX,hitY,t,age,side};
}
function clubPath(c){
 c.beginPath();c.moveTo(-64,16);c.bezierCurveTo(-84,-7,-80,-40,-48,-50);
 c.bezierCurveTo(-20,-55,25,-53,51,-42);c.bezierCurveTo(76,-31,81,-6,67,20);
 c.bezierCurveTo(55,43,35,39,24,65);c.bezierCurveTo(12,89,19,122,-5,154);
 c.bezierCurveTo(-15,173,-12,209,-27,241);c.bezierCurveTo(-31,259,-17,292,-16,323);
 c.bezierCurveTo(-15,341,-22,357,-40,356);c.bezierCurveTo(-57,355,-63,344,-60,325);
 c.bezierCurveTo(-53,292,-65,258,-49,229);c.bezierCurveTo(-33,194,-44,164,-29,135);
 c.bezierCurveTo(-12,103,-32,74,-41,56);c.bezierCurveTo(-63,43,-72,41,-64,16);c.closePath();
}
function ghostClub(c,pose){
 if(!pose||pose.alpha<=0)return;
 c.save();c.translate(pose.x,pose.y);c.rotate(pose.angle);c.globalAlpha=pose.alpha;
 c.lineJoin='round';c.lineCap='round';clubPath(c);
 let body=c.createLinearGradient(-80,0,80,0);
 body.addColorStop(0,'#4aa76a88');body.addColorStop(.24,'#a0ef99aa');body.addColorStop(.58,'#e6ffc6cc');body.addColorStop(1,'#3c946c99');
 c.fillStyle=body;c.fill();c.strokeStyle='#448e69';c.lineWidth=10;c.stroke();
 c.shadowBlur=13;c.shadowColor='#aaff9b';c.strokeStyle='#dbffc1';c.lineWidth=4.8;c.stroke();c.shadowBlur=0;
 // Clipped wood-grain and knot details retain an unmistakably wooden silhouette.
 c.save();clubPath(c);c.clip();
 for(let i=0;i<5;i++){
  const x=-45+i*20;c.strokeStyle=i%2?'#edffd0bb':'#4d9e70aa';c.lineWidth=i%2?3.5:4.5;
  c.beginPath();c.moveTo(x,-40);c.bezierCurveTo(x+28,48,x-8,97,x-17,156);
  c.bezierCurveTo(x-25,201,x-15,230,x-27,275);c.quadraticCurveTo(x-29,324,x-38,355);c.stroke();
 }
 c.restore();
 // End-grain, luminous green and gold rings, and the identifiable vine wrap.
 c.save();c.rotate(-.19);c.fillStyle='#c2ed9abb';c.strokeStyle='#eaffca';c.lineWidth=4;c.beginPath();c.ellipse(44,-10,26,37,0,0,TAU);c.fill();c.stroke();
 for(let i=1;i<=3;i++){c.beginPath();c.ellipse(44,-10,26-i*6,37-i*8,0,0,TAU);c.strokeStyle='#589f76bb';c.lineWidth=2.2;c.stroke()}
 c.restore();
 for(let i=0;i<3;i++){c.beginPath();c.moveTo(-54,247+i*13);c.quadraticCurveTo(-28,230+i*13,-10,244+i*13);c.strokeStyle='#407e5b';c.lineWidth=12;c.stroke();c.strokeStyle='#d7ff9b';c.lineWidth=5;c.stroke()}
 // Sprout and moss motif arc off the side of the crown.
 c.strokeStyle='#a3e187';c.lineWidth=5;c.beginPath();c.moveTo(-35,-36);c.quadraticCurveTo(-50,-66,-72,-66);c.stroke();
 for(const [x,y,rot] of [[-78,-58,-.25],[-55,-72,.9],[-46,-28,.4]]){c.save();c.translate(x,y);c.rotate(rot);c.beginPath();c.ellipse(0,0,15,8,0,0,TAU);c.fillStyle='#a9f29acc';c.fill();c.strokeStyle='#eaffc5';c.lineWidth=2;c.stroke();c.restore()}
 c.restore();
}
function spirit(c,s,W){
 const p=ghostPose(s,W);if(!p)return;
 // Two thin falling accents, not another weapon or a full-screen glow.
 if(p.t>.1&&p.t<1){c.save();c.strokeStyle='#e3ffb6';c.globalAlpha=.22*Math.sin(p.t*Math.PI);c.lineWidth=3;c.lineCap='round';for(const dx of [-82,70]){c.beginPath();c.moveTo(p.x+dx,p.y-38);c.lineTo(p.x+dx-p.side*19,p.y-136);c.stroke()}c.restore()}
 ghostClub(c,p);
}
function under(c,s,W,H){
 if(s.timeScale<1){c.save();c.fillStyle='#203c2710';c.fillRect(0,0,W,H);c.restore();const z=s.ultimate,u=s.units.find(u=>u.key===z?.key);if(u){const gr=c.createRadialGradient(u.x,u.y,2,u.x,u.y,95);gr.addColorStop(0,'#edffa286');gr.addColorStop(1,'#68de4b00');c.save();c.translate(u.x,u.y);c.scale(1,.4);const b=c.createRadialGradient(0,0,0,0,0,108);b.addColorStop(0,'#edffa286');b.addColorStop(.6,'#8cde5875');b.addColorStop(1,'#68de4b00');c.fillStyle=b;c.fillRect(-108,-108,216,216);c.restore();}}
 for(const e of s.cracks){const fade=(1-clamp(e.age/2))**.82;c.save();c.lineCap='round';c.lineJoin='round';for(const line of paths(e.seed)){const max=(line.p.length-1)*clamp((e.age-line.delay)/line.duration);for(let j=0;j<line.p.length-1;j++){const f=clamp(max-j);if(f<=0)break;const [x0,y0]=line.p[j],[x1,y1]=line.p[j+1],x=e.x+x0,y=e.y+y0,xx=e.x+x0+(x1-x0)*f,yy=e.y+y0+(y1-y0)*f;c.beginPath();c.moveTo(x,y);c.lineTo(xx,yy);c.globalAlpha=fade*.8;c.strokeStyle='#e6d49b';c.lineWidth=line.w*(1-j/(line.p.length)*.8)+2;c.stroke();c.globalAlpha=fade;c.strokeStyle='#60472c';c.lineWidth=Math.max(1,line.w*(1-j/(line.p.length)*.83));c.stroke();if(e.age<.5){c.globalAlpha=fade*(1-e.age/.5)*.7;c.strokeStyle='#a3ff80';c.lineWidth=2;c.stroke()}}}c.restore();wave(c,e);if(e.age<.28){let r=62+100*e.age,cg=c.createRadialGradient(e.x,e.y,1,e.x,e.y,r);cg.addColorStop(0,'#efffbcaa');cg.addColorStop(.28,'#8cff77a0');cg.addColorStop(1,'#40df5500');c.save();c.globalAlpha=1-e.age/.28;c.fillStyle=cg;c.fillRect(e.x-r,e.y-r,r*2,r*2);c.restore()}}
}
function above(c,s){for(const e of s.cracks){if(e.age>=.9)continue;let a=e.age,p=clamp(a/.9),r=random(e.seed+32);c.save();for(let i=0;i<14;i++){const angle=r()*TAU,range=55+r()*118,h=18+r()*48,rad=2+r()*4;const x=e.x+Math.cos(angle)*range*p,y=e.y+Math.sin(angle)*range*p*.58-4*h*p*(1-p);c.globalAlpha=(1-p)**1.5;c.fillStyle=i%3?'#d8ffa2':'#579c4b';c.shadowColor='#b8ff87';c.shadowBlur=i%3?4:0;c.beginPath();c.ellipse(x,y,rad,rad*.65,angle,0,TAU);c.fill()}c.restore()}}
g.RootFX={camera,under,above,spirit,ghostPose};
})(globalThis);
