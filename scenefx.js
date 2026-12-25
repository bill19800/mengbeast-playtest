/* Living landscape: original background painting, lightweight local animation.
   These effects use real wall-clock time, not combat time, and stay behind units. */
(function(g){
'use strict';
const TAU=Math.PI*2,clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),phase=(x)=>x-Math.floor(x);
const patches=[
 {x:0,y:0,w:900,h:238,kind:'cloud',dx:25,period:31,phase:.1,feather:50},
 {x:110,y:278,w:680,h:270,kind:'cloud',dx:15,period:23,phase:1.6,feather:60},
 {x:0,y:1300,w:215,h:200,kind:'plant',dx:10,period:4.2,phase:.2,feather:26},
 {x:670,y:1290,w:230,h:210,kind:'plant',dx:12,period:4.7,phase:1.6,feather:28},
 {x:0,y:687,w:84,h:83,kind:'plant',dx:3.6,period:3.5,phase:.65,feather:12},
 {x:816,y:690,w:84,h:95,kind:'plant',dx:4.2,period:4.8,phase:2.1,feather:12}
];
const motion=(p,t)=>p.kind==='cloud'?p.dx*Math.sin(t*TAU/p.period+p.phase):p.dx*(.72*Math.sin(t*TAU/p.period+p.phase)+.28*Math.sin(t*TAU/(p.period*.56)+p.phase*.7));
function surface(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
function initialize(p){
 if(p.buffer)return;
 p.buffer=surface(p.w,p.h);p.ctx=p.buffer.getContext('2d');p.mask=surface(p.w,p.h);
 const c=p.mask.getContext('2d');let f=p.feather;
 const h=c.createLinearGradient(0,0,p.w,0);
 h.addColorStop(0,p.x===0?'#fff':'#ffffff00');h.addColorStop(f/p.w,'#fff');h.addColorStop(1-f/p.w,'#fff');h.addColorStop(1,p.x+p.w===900?'#fff':'#ffffff00');
 c.fillStyle=h;c.fillRect(0,0,p.w,p.h);
 c.globalCompositeOperation='destination-in';
 const v=c.createLinearGradient(0,0,0,p.h);
 v.addColorStop(0,p.y===0?'#fff':'#ffffff00');v.addColorStop(f/p.h,'#fff');v.addColorStop(1-f/p.h,'#fff');v.addColorStop(1,p.y+p.h===1500?'#fff':'#ffffff00');
 c.fillStyle=v;c.fillRect(0,0,p.w,p.h);
}
function source(c,img,x,y,w,h,dx,dy,dw=w,dh=h){
 c.drawImage(img,x*img.width/900,y*img.height/1500,w*img.width/900,h*img.height/1500,dx,dy,dw,dh)
}
function patch(c,img,p,t){
 initialize(p);const q=p.ctx;q.clearRect(0,0,p.w,p.h);q.globalCompositeOperation='source-over';
 // Underlay fills edges; only the feathered, moved texture replaces its former position.
 source(q,img,p.x,p.y,p.w,p.h,0,0);
 const offset=motion(p,t),row=p.kind==='cloud'?p.h:8;
 for(let y=0;y<p.h;y+=row){
  const h=Math.min(row,p.h-y),ratio=p.kind==='cloud'?1:Math.pow(1-y/p.h,.8);
  const d=offset*ratio;
  source(q,img,p.x-d,p.y+y,p.w,h,0,y);
 }
 q.globalCompositeOperation='destination-in';q.drawImage(p.mask,0,0);q.globalCompositeOperation='source-over';
 c.drawImage(p.buffer,p.x,p.y)
}
function waterfall(c,t){
 // Precisely clipped to the painted waterfall's surface, leaving rocks intact.
 c.save();c.beginPath();c.moveTo(39,591);c.bezierCurveTo(96,591,91,626,92,642);c.lineTo(53,647);c.bezierCurveTo(56,615,48,598,39,591);c.closePath();c.clip();
 for(let i=0;i<12;i++){
  let p=phase(t*(.94+(i%4)*.19)+i*.173),x=49+(i%6)*7.1+Math.sin(p*4+i)*1.8,y=589+p*61;
  let ln=9+(i%4)*4;c.globalAlpha=Math.sin(p*Math.PI)*(.42+(i%3)*.11);
  const gr=c.createLinearGradient(x,y-ln,x+2,y);gr.addColorStop(0,'#e4fcff00');gr.addColorStop(.65,'#e8ffff');gr.addColorStop(1,'#baf5f7a0');
  c.strokeStyle=gr;c.lineWidth=1.4+(i%3)*.9;c.lineCap='round';c.beginPath();c.moveTo(x-1.8,y-ln);c.quadraticCurveTo(x+.3,y-ln*.35,x+2,y);c.stroke();
 }
 c.restore();
 // Water at the foot of the cascade: tiny spreading ripples, splash glints.
 c.save();for(let i=0;i<4;i++){let p=phase(t*.89+i*.25),r=4+32*p;c.globalAlpha=(1-p)*.37;c.strokeStyle='#edfdf4';c.lineWidth=1.5;c.beginPath();c.ellipse(70+i*4,647+i*1.2,r,r*.19,0,0,TAU);c.stroke()}
 for(let i=0;i<8;i++){let p=phase(t*1.15+i*.127),x=67+Math.cos(i*2.399)*p*28,y=644-Math.sin(p*Math.PI)*(5+i%3*3);c.globalAlpha=(1-p)*.63;c.fillStyle='#e3fff9';c.beginPath();c.ellipse(x,y,1.6,1.1,0,0,TAU);c.fill()}c.restore();
 // Rippling river highlights kept near the landscape's far edge.
 c.save();for(const [x,y,l,ph] of [[19,660,21,.2],[116,643,18,.7],[165,638,14,.1],[746,643,18,.8],[835,653,19,.3],[879,662,17,.5]]){
  let p=phase(t*.34+ph);c.globalAlpha=Math.sin(p*Math.PI)*.22;c.strokeStyle='#e8ffff';c.lineWidth=1.25;c.lineCap='round';c.beginPath();c.moveTo(x-9+p*15,y);c.lineTo(x-9+p*15+l,y);c.stroke()
 }c.restore()
}
function breeze(c,t){
 // Small foreground grass blades bend in a rolling wind, not a moving whole field.
 c.save();
 for(const [x,y,scale,ph] of [[27,1371,.72,.3],[75,1390,.75,1.1],[125,1463,1.0,2.1],[189,1490,.7,2.9],[715,1485,.75,1.4],[770,1437,.90,1.9],[838,1379,.75,1.1],[878,1452,.86,.7]]){
  const wave=Math.sin(t*1.72+ph)+.34*Math.sin(t*3.12+ph*2),dx=3*wave*scale;
  c.save();c.translate(x,y);c.scale(scale,scale);c.lineCap='round';
  for(let j=0;j<3;j++){let h=8+4*j; c.strokeStyle=j%2?'#adcd62a0':'#5f963da0';c.lineWidth=1.4;c.beginPath();c.moveTo(j*2,0);c.quadraticCurveTo((j-1)*2+dx*.35,-h*.55,(j-1)*4+dx,-h);c.stroke()}
  c.restore()
 }c.restore()
}
// A continuous day/night grade affects the landscape only, never the creatures.
function night(c,t,n){
 if(n<.002)return;
 c.save();
 c.globalAlpha=n;c.globalCompositeOperation='multiply';
 const shade=c.createLinearGradient(0,0,0,1500);
 shade.addColorStop(0,'#244066');shade.addColorStop(.27,'#3a5c83');shade.addColorStop(.46,'#658490');shade.addColorStop(.65,'#83a0aa');shade.addColorStop(1,'#6c9098');
 c.fillStyle=shade;c.fillRect(0,0,900,1500);c.globalCompositeOperation='source-over';
 let g=c.createRadialGradient(659,180,18,659,180,190);
 g.addColorStop(0,'#eaf9d939');g.addColorStop(.27,'#bcdde023');g.addColorStop(1,'#bcdde000');c.fillStyle=g;c.fillRect(460,0,400,380);
 // Small, softly lit moon and sparse steady stars, no battle-sized glow.
 c.fillStyle='#f8edc4';c.beginPath();c.arc(659,180,29,0,TAU);c.fill();
 c.fillStyle='#b4cbd55a';for(const [x,y,r] of [[650,168,6],[669,184,8],[648,191,4]]){c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}
 for(let i=0;i<47;i++){
  const x=24+((i*173.89+43)%852),y=65+((i*91.79)%365);if(Math.hypot(x-659,y-180)<48)continue;
  const pulse=.58+.27*Math.sin(t*.55+i*1.83);c.globalAlpha=n*pulse;c.fillStyle=i%3?'#e9f2ff':'#fff3c8';c.beginPath();c.arc(x,y,i%9===0?2:1.05,0,TAU);c.fill();
 }
 // Moonlit moving water and warm forest windows. Fireflies stay behind the fighters.
 c.globalAlpha=n*.65;waterfall(c,t);
 for(const [x,y] of [[153,608],[825,608]]){
  c.globalAlpha=n;let g=c.createRadialGradient(x,y,1,x,y,21);g.addColorStop(0,'#ffd5879a');g.addColorStop(1,'#ffd58700');c.fillStyle=g;c.fillRect(x-22,y-22,44,44);
 }
 for(let i=0;i<20;i++){
  const side=i%2===0,x=(side?38:862)+Math.sin(i*2.03+t*.42)*(22+i%4*5),y=720+(i*127.3%680)+Math.cos(t*.75+i)*15;
  const a=(.2+.65*(.5+.5*Math.sin(t*1.6+i*2.3)))*n;
  c.globalAlpha=a;let g=c.createRadialGradient(x,y,0,x,y,10);g.addColorStop(0,'#fff9b7');g.addColorStop(.25,'#e3ee90a0');g.addColorStop(1,'#e3ee9000');c.fillStyle=g;c.fillRect(x-10,y-10,20,20);
 }
 c.restore()
}
function draw(c,img,t,W=900,H=1500,n=0){
 c.save();c.translate(-8,-8);c.scale((W+16)/900,(H+16)/1500);
 c.drawImage(img,0,0,900,1500);
 for(const p of patches)patch(c,img,p,t);
 waterfall(c,t);breeze(c,t);night(c,t,n);c.restore();
}
g.SceneFX={draw,motion,patches};
})(globalThis);
