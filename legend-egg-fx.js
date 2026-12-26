(function(g){'use strict';
const CRACK_AT=1.38,REVEAL_AT=3.34,paths={crack:'assets/legend-egg-crack.wav?v=80-legend-sfx',crystal:'assets/legend-egg-crystal.wav?v=80-legend-sfx'},levels={crack:.60,crystal:.62};
let audioContext=null,audioLoading=null,audioBuffers={},audioEvents=[],activeSources=new Set();
function isMuted(){try{return localStorage.getItem('city-sfx-enabled')==='0'}catch{return false}}
function unlockSfx(){
 if(isMuted()||document.hidden)return;
 if(!audioContext){const AC=g.AudioContext||g.webkitAudioContext;if(!AC)return;try{audioContext=new AC()}catch{return}}
 if(audioContext.state==='suspended')audioContext.resume().catch(()=>{});
 if(!audioLoading)audioLoading=Promise.all(Object.entries(paths).map(async([key,url])=>{try{const r=await fetch(url);if(r.ok)audioBuffers[key]=await audioContext.decodeAudioData(await r.arrayBuffer())}catch{}}));
}
function stopSfx(source){if(!source)return;try{source.stop()}catch{}}
function stopAllSfx(){for(const source of activeSources)stopSfx(source)}
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopAllSfx()});
document.addEventListener('click',e=>{if(e.target?.closest?.('#gameSfxToggle')&&isMuted())stopAllSfx()});
window.addEventListener('game-sfx-change',()=>{if(isMuted())stopAllSfx()});window.addEventListener('storage',e=>{if(['city-sfx-enabled'].includes(e.key)&&isMuted())stopAllSfx()});
function cueSfx(key,elapsed){
 if(document.hidden||isMuted()||!audioContext||audioContext.state!=='running'||!audioBuffers[key])return null;
 // This short dry cue can never stack with a previous one.
 stopAllSfx();const source=audioContext.createBufferSource(),gain=audioContext.createGain();source.buffer=audioBuffers[key];gain.gain.value=levels[key];source.connect(gain);gain.connect(audioContext.destination);activeSources.add(source);
 source.onended=()=>{activeSources.delete(source);source.disconnect();gain.disconnect()};source.start();
 audioEvents.push({key,elapsed,started:performance.now(),duration:source.buffer.duration});if(audioEvents.length>20)audioEvents.shift();return source;
}
function sfxSnapshot(){return {ready:Object.keys(audioBuffers).sort(),state:audioContext?.state||'unavailable',events:audioEvents.slice()}}
function play(canvas,src,labels,done,valid){const W=720,H=1280,TAU=Math.PI*2;canvas.width=W;canvas.height=H;const ctx=canvas.getContext('2d');let beast=new Image(),ready=false,ended=false;beast.src=src;beast.onload=()=>ready=true;beast.onerror=()=>ready=false;
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));const ease=x=>{x=clamp(x);return x*x*(3-2*x)};const out=x=>1-Math.pow(1-clamp(x),3);
function rand(seed){let a=Math.sin(seed*127.1+31.7)*43758.5453;return a-Math.floor(a)}
function radial(x,y,r,stops){let g=ctx.createRadialGradient(x,y,0,x,y,r);for(let [a,b] of stops)g.addColorStop(a,b);return g}
function ellipse(x,y,rx,ry,fill,stroke,w=1){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,TAU);if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.stroke()}}
function star(x,y,size,alpha=1,color='#fff3a3'){ctx.save();ctx.translate(x,y);ctx.globalAlpha=alpha;ctx.fillStyle=color;ctx.shadowColor='#ffc13b';ctx.shadowBlur=size*1.6;ctx.beginPath();ctx.moveTo(0,-size);ctx.quadraticCurveTo(size*.12,-size*.12,size*.65,0);ctx.quadraticCurveTo(size*.12,size*.13,0,size);ctx.quadraticCurveTo(-size*.12,size*.13,-size*.65,0);ctx.quadraticCurveTo(-size*.12,-size*.12,0,-size);ctx.fill();ctx.restore()}
const egg=new Path2D();egg.moveTo(0,-195);egg.bezierCurveTo(-75,-195,-148,-80,-161,33);egg.bezierCurveTo(-177,145,-95,195,0,195);egg.bezierCurveTo(105,195,177,143,161,33);egg.bezierCurveTo(146,-80,75,-195,0,-195);egg.closePath();
const cracks=[[[0,-190],[-12,-128],[18,-88],[-8,-35],[27,15],[5,60],[23,117],[-9,195]],[[-155,-8],[-92,8],[-58,-11],[-8,-35]],[[18,-88],[79,-104],[124,-61],[152,-58]],[[5,60],[-52,80],[-75,128],[-144,143]],[[23,117],[80,99],[109,122],[156,105]],[[27,15],[85,28],[112,10],[164,35]]];
let texture=document.createElement("canvas");texture.width=400;texture.height=440;let q=texture.getContext("2d");q.translate(200,220);
let g=q.createLinearGradient(-147,-175,155,190);for(let [i,color] of [[0,'#6e3109'],[.10,'#e6a12a'],[.25,'#fff4b6'],[.37,'#ffe178'],[.52,'#b77614'],[.64,'#fff1a2'],[.81,'#d09121'],[.92,'#77400d'],[1,'#edb647']])g.addColorStop(i,color);q.fillStyle=g;q.fill(egg);q.save();q.clip(egg);
let gloss=q.createRadialGradient(-62,-82,3,-62,-82,216);gloss.addColorStop(0,'#ffffe9e8');gloss.addColorStop(.20,'#fff6b9a0');gloss.addColorStop(.48,'#ffde5870');gloss.addColorStop(.88,'#db8a2310');gloss.addColorStop(1,'#693b0840');q.fillStyle=gloss;q.fillRect(-180,-200,360,400);
for(let j=0;j<12000;j++){let x=(rand(j+10)-.5)*355,y=(rand(j+17220)-.5)*410,r=rand(j+9123)*1.7+.3;q.fillStyle=j%3?'rgba(255,238,165,.10)':'rgba(113,63,11,.09)';q.beginPath();q.arc(x,y,r,0,TAU);q.fill()}
for(let i=0;i<11;i++){let a=rand(i+131)*TAU,x=Math.cos(a)*(45+rand(i+50)*90),y=Math.sin(a)*(70+rand(i+951)*100);q.save();q.translate(x,y);q.rotate(rand(500+i)*3);let h=q.createLinearGradient(-15,-25,15,25);h.addColorStop(0,'#fff1a7');h.addColorStop(.5,'#c2861e');h.addColorStop(1,'#ffe6a1');q.fillStyle=h;q.globalAlpha=.52;q.beginPath();q.ellipse(0,0,8+rand(i+75)*15,13+rand(i+84)*21,0,0,TAU);q.fill();q.restore()}
q.strokeStyle='#fff4b9b5';q.lineWidth=5;q.stroke(egg);q.restore();
function metallicLeaf(x,y,angle){ctx.save();ctx.translate(x,y);ctx.rotate(angle);let grad=ctx.createLinearGradient(-56,-26,45,23);grad.addColorStop(0,'#986019');grad.addColorStop(.35,'#fff0a0');grad.addColorStop(.66,'#e3a430');grad.addColorStop(1,'#9b6319');ctx.fillStyle=grad;ctx.strokeStyle='#ffe1a0';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(-55,-53,-81,-29,-100,-7);ctx.bezierCurveTo(-48,-18,-45,20,0,0);ctx.fill();ctx.stroke();ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(-49,-25,-90,-8);ctx.strokeStyle='#8d621f';ctx.stroke();ctx.restore()}
function sprout(){ctx.save();ctx.strokeStyle='#dba541';ctx.lineWidth=8;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-4,-185);ctx.quadraticCurveTo(-7,-232,19,-251);ctx.stroke();metallicLeaf(-6,-228,-.2);metallicLeaf(13,-239,2.6);ctx.restore()}
const particles=Array.from({length:310},(_,i)=>({a:rand(i+13)*TAU,v:100+rand(i+517)*690,k:rand(i+231),s:1.4+rand(i+71)*5.2,d:rand(i+56)*.48}));
const fragmentPolys=[
 [[-205,-245],[0,-245],[0,-190],[-12,-128],[18,-88],[-8,-35],[-58,-11],[-92,8],[-205,-8]],
 [[0,-245],[205,-245],[205,-60],[152,-58],[124,-61],[79,-104],[18,-88],[-12,-128],[0,-190]],
 [[18,-88],[79,-104],[124,-61],[152,-58],[205,-60],[205,35],[164,35],[112,10],[85,28],[27,15],[-8,-35]],
 [[-205,-8],[-92,8],[-58,-11],[-8,-35],[27,15],[5,60],[-52,80],[-75,128],[-144,143],[-205,150]],
 [[27,15],[85,28],[112,10],[164,35],[205,35],[205,105],[156,105],[109,122],[80,99],[23,117],[5,60]],
 [[-205,150],[-144,143],[-75,128],[-52,80],[5,60],[23,117],[-9,195],[-9,245],[-205,245]],
 [[23,117],[80,99],[109,122],[156,105],[205,105],[205,245],[-9,245],[-9,195]]
];
function ray(x,y,a,len,width,alpha){ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.globalAlpha=alpha;const g=ctx.createLinearGradient(0,0,len,0);g.addColorStop(0,'#fffdf2');g.addColorStop(.12,'#fff5a9');g.addColorStop(.35,'#ffd444bb');g.addColorStop(1,'#d48a0700');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(-5,-3);ctx.lineTo(len,-width);ctx.lineTo(len,width);ctx.closePath();ctx.fill();ctx.restore()}
function crackLines(p){ctx.save();ctx.lineCap='round';ctx.lineJoin='round';for(let i=0;i<cracks.length;i++){let progress=clamp(p*1.7-i*.1),line=cracks[i],n=progress*(line.length-1),k=Math.floor(n);if(progress<=0)continue;let cp=new Path2D();cp.moveTo(...line[0]);for(let j=1;j<=k;j++)cp.lineTo(...line[j]);if(k<line.length-1){let a=line[k],b=line[k+1],f=n-k;cp.lineTo(a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f)}ctx.shadowBlur=22;ctx.shadowColor='#ffb400';ctx.strokeStyle='#7c3b06';ctx.lineWidth=7;ctx.stroke(cp);ctx.strokeStyle='#ffd432';ctx.lineWidth=5;ctx.stroke(cp);ctx.shadowBlur=12;ctx.strokeStyle='#fffdeb';ctx.lineWidth=2;ctx.stroke(cp)}ctx.restore()}
function title(text,y,size,alpha){ctx.save();ctx.globalAlpha=alpha;ctx.textAlign='center';ctx.font=window.GameTypography?.font(size,780)||('bold '+size+'px serif');ctx.lineWidth=3;ctx.strokeStyle='#6a360e';ctx.shadowColor='#ec9e13';ctx.shadowBlur=15;ctx.strokeText(text,W/2,y);let g=ctx.createLinearGradient(0,y-size,0,y+4);g.addColorStop(0,'#fffad6');g.addColorStop(.38,'#ffec93');g.addColorStop(.65,'#e4a622');g.addColorStop(1,'#fff2a4');ctx.fillStyle=g;ctx.fillText(text,W/2,y);ctx.restore()}

function render(t){let burst=2.92,delta=t-burst,pre=ease((t-1.12)/1.7),shine=t<burst?pre:.95*Math.exp(-Math.max(0,delta)*.68),cy=620-25*ease(t/.8);ctx.clearRect(0,0,W,H);
let dark=ctx.createRadialGradient(360,600,20,360,600,790);dark.addColorStop(0,'#344126');dark.addColorStop(.36,'#1e3028');dark.addColorStop(.7,'#112020');dark.addColorStop(1,'#080c12');ctx.fillStyle=dark;ctx.fillRect(0,0,W,H);
ctx.save();ctx.globalCompositeOperation='screen';ctx.fillStyle=radial(360,cy,390+shine*180,[[0,'rgba(255,173,18,'+(.12+shine*.58)+')'],[.34,'rgba(255,154,0,'+(.08+shine*.20)+')'],[1,'rgba(78,43,0,0)']]);ctx.fillRect(0,0,W,H);ctx.restore();
for(let i=0;i<90;i++){let x=rand(i+851)*W,y=(rand(i+413)*H-t*(8+rand(i+8)*23)+H)%H,alpha=(.18+rand(i+99)*.4)*(.4+.6*Math.sin(t*2+i)**2);ellipse(x,y,rand(i+17)*1.9+.5,rand(i+17)*1.9+.5,'rgba(255,215,100,'+alpha+')')}
ctx.save();ctx.translate(360,905);ctx.scale(1,.32);for(let k=0;k<3;k++)ellipse(0,0,150+k*39,150+k*39,null,'rgba(244,183,74,'+(.25+shine*.33)+')',2+k*.3);for(let j=0;j<24;j++){let a=j*TAU/24+t*.19;ctx.save();ctx.rotate(a);ctx.strokeStyle='rgba(255,220,122,.45)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(227,0);ctx.lineTo(243,0);ctx.stroke();ctx.restore()}ctx.restore();
ctx.fillStyle=radial(360,900,234,[[0,'#b5792170'],[.45,'#e8bb4120'],[1,'#e8bb4100']]);ctx.fillRect(80,740,560,330);
const shock=delta>=0?Math.exp(-delta*4):0;
if(t<burst){let shaking=t>=1.15&&t<2.72?Math.pow(pre,.6):0;let x=360+Math.sin(t*115)*15*shaking+Math.sin(t*61)*8*shaking,y=cy+Math.cos(t*136)*9*shaking+Math.sin(t*19)*3*shaking;let rot=Math.sin(t*88)*.095*shaking;
ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.scale(.91+pre*.055,.91-pre*.021);ctx.drawImage(texture,-200,-220);sprout();if(t>1.36)crackLines(ease((t-1.36)/1.05));ctx.restore();
if(t>1.45){ctx.save();ctx.globalCompositeOperation='screen';for(let i=0;i<16;i++){let a=i*TAU/16+.11,len=(180+rand(i+24)*400)*pre;let offX=Math.cos(a)*65,offY=Math.sin(a)*82;ray(x+offX,y+offY,a,len,(6+rand(i+3)*25)*pre,pre*(.22+.5*Math.sin(i*3+t*11)**2));}ctx.restore()}
} else {
let k=delta;ctx.save();ctx.globalCompositeOperation='screen';for(let i=0;i<37;i++){let a=i*TAU/37+t*.08,len=540+rand(i+80)*420;let alpha=(.18+rand(i+26)*.54)*Math.exp(-k*.48);ray(360,cy,a,len,18+rand(i+85)*58,alpha)}ctx.restore();
for(let j=0;j<fragmentPolys.length;j++){let poly=fragmentPolys[j],cx=poly.reduce((a,p)=>a+p[0],0)/poly.length,fy=poly.reduce((a,p)=>a+p[1],0)/poly.length,a=Math.atan2(fy,cx);let fly=out(k/.8);let px=Math.cos(a)*(120+rand(j+71)*200)*fly,py=Math.sin(a)*(95+rand(j+27)*170)*fly+95*k*k;ctx.save();ctx.globalAlpha=clamp(1-(k-1.0)/.8);ctx.translate(360+px+cx,cy+py+fy);ctx.rotate((j%2?1:-1)*(1.3+rand(j+9)*3)*k);ctx.translate(-cx,-fy);const mask=new Path2D();poly.forEach((p,i)=>i?mask.lineTo(...p):mask.moveTo(...p));mask.closePath();ctx.clip(mask);ctx.clip(egg);ctx.drawImage(texture,-200,-220);ctx.strokeStyle='#fff3a0';ctx.lineWidth=4;ctx.stroke(mask);ctx.restore()}
for(const p of particles){let age=k-p.d;if(age<0)continue;let distance=p.v*age*(.95-.15*clamp(age/2)),x=360+Math.cos(p.a)*distance,y=cy+Math.sin(p.a)*distance+60*age*age;let alpha=clamp(1-age/(1.4+p.k*1.8));if(p.k>.72)star(x,y,p.s*2.2,alpha);else{ctx.save();ctx.globalAlpha=alpha;ctx.strokeStyle=p.k>.34?'#ffdd61':'#fffbcc';ctx.lineWidth=p.s*.65;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-Math.cos(p.a)*p.s*6,y-Math.sin(p.a)*p.s*6);ctx.stroke();ctx.restore()}}
for(let i=0;i<3;i++){let z=k-i*.12;if(z>=0){let r=30+z*(640+i*70),a=clamp(1-z*.95)*.8;ellipse(360,cy,r,r,null,'rgba(255,217,95,'+a+')',Math.max(1,10-z*5));}}
let reveal=ease((k-.42)/.63),scale=.5+.7*out((k-.42)/.58)-.2*ease((k-1)/.4);if(reveal>0){let size=452*scale,yy=cy+20+Math.sin(t*2.7)*5;ctx.save();ctx.globalAlpha=reveal;ctx.shadowColor='#ffc641';ctx.shadowBlur=48;if(ready)ctx.drawImage(beast,360-size/2,yy-size/2,size,size);ctx.restore();for(let j=0;j<20;j++){const a=rand(j+204)*TAU+t*.3,r=140+rand(j+314)*92,x=360+Math.cos(a)*r,y=yy+Math.sin(a)*r;star(x,y,5+rand(j+13)*9,reveal*(.25+.75*Math.sin(t*4+j)**2))}title(labels.heading,225,54,ease((k-.9)/.55));title(labels.name,1015,43,ease((k-1.1)/.55))}
}
if(shock){ctx.fillStyle=radial(360,cy,650,[[0,'rgba(255,255,239,'+Math.min(.97,shock)+')'],[.28,'rgba(255,241,164,'+shock*.75+')'],[1,'rgba(255,196,38,0)']]);ctx.fillRect(0,0,W,H)}
if(t<burst){for(let i=0;i<14;i++){let a=rand(i+19)*TAU+t*.29,r=180+rand(i+333)*80,x=360+Math.cos(a)*r,y=cy+Math.sin(a)*r;star(x,y,4+rand(i+62)*7,(.15+pre*.8)*Math.sin(t*2+i)**2)}}
}
const useSfx=labels.actual===true;if(useSfx)unlockSfx();let crackHandled=false,revealHandled=false,playingCue=null;let start=performance.now(),last=-1;function tick(now){if(!valid()||ended){if(playingCue)stopSfx(playingCue);return}const t=Math.min(6.8,(now-start)/1000);if(useSfx){if(!crackHandled&&t>=CRACK_AT){crackHandled=true;if(t<CRACK_AT+.3)playingCue=cueSfx('crack',t)}if(!revealHandled&&t>=REVEAL_AT){revealHandled=true;if(t<REVEAL_AT+.3)playingCue=cueSfx('crystal',t)}}let f=Math.floor(t*30);if(f!==last){last=f;render(t)}if(t>=6.8){ended=true;done();return}requestAnimationFrame(tick)}requestAnimationFrame(tick);}
let batchSerial=0;
function playBatch(valid){
 if(!valid()||isMuted()||document.hidden||g.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return;
 const token=++batchSerial;unlockSfx();let playing=null,phase=0,start=performance.now();
 function tick(now){
  if(token!==batchSerial||!valid()||isMuted()||document.hidden){if(playing)stopSfx(playing);return}
  let elapsed=(now-start)/1000;
  if(phase===0&&elapsed>=.08&&audioBuffers.crack&&audioContext?.state==='running'){playing=cueSfx('crack',elapsed);phase=1;start=now;elapsed=0}
  if(phase===1&&elapsed>=Math.max(.43,audioBuffers.crack?.duration||0)){playing=cueSfx('crystal',elapsed);phase=2;start=now;elapsed=0}
  if(phase===2&&elapsed>=Math.max(.78,audioBuffers.crystal?.duration||0))return;
  if(phase===0&&elapsed>1.1)return;
  requestAnimationFrame(tick)
 }
 requestAnimationFrame(tick);
}
g.LegendEggFX={play,playBatch,sfxSnapshot};})(window);