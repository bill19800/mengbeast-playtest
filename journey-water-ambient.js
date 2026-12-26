(()=>{'use strict';
const W=471,H=836,S=.5,policy=window.SceneWaterMotion;
const cv=()=>Object.assign(document.createElement('canvas'),{width:W,height:H});
const poly=(g,p)=>{g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x*S,y*S):g.moveTo(x*S,y*S));g.closePath()};
const outer=[[0,292],[121,202],[272,177],[343,193],[601,213],[786,175],[941,211],[941,1158],[894,1135],[833,1174],[805,1223],[722,1258],[628,1248],[515,1249],[335,1257],[185,1250],[128,1215],[71,1191],[0,1174]];
// Conservative island/stair/bridge masks: no stationary object is refracted.
const islands=[[480,247,124,66],[374,270,48,34],[304,286,47,28],[242,313,61,35],[143,365,60,35],[213,407,55,32],[288,433,54,39],[400,456,58,37],[503,491,63,36],[366,525,65,42],[231,568,70,40],[123,619,69,35],[67,685,56,39],[194,717,69,44],[756,724,70,43],[851,781,73,42],[730,840,79,49],[507,864,87,48],[310,913,85,51],[155,933,79,47],[216,1009,85,52],[355,1073,103,55],[467,1175,151,74],[238,1184,60,23],[675,1033,66,27],[577,1008,40,20],[838,972,67,31]];
const bridges=[[416,248,458,216,35],[326,272,350,269,25],[270,300,307,277,26],[161,338,212,305,36],[136,366,180,399,38],[307,423,360,459,33],[424,451,482,488,33],[421,516,480,484,35],[276,559,333,531,33],[154,597,200,566,34],[65,655,105,620,34],[95,696,143,728,35],[781,736,828,781,41],[774,829,844,785,44],[565,864,670,848,43],[376,889,461,865,43],[199,951,278,922,48],[211,972,245,1003,33],[257,1021,317,1066,43],[380,1090,428,1130,48]];
const fixed=[
 [[17,380],[96,378],[126,420],[118,508],[85,551],[10,582],[0,576],[0,407]],
 [[0,961],[86,1012],[153,1131],[183,1249],[91,1273],[0,1290]],
 [[941,984],[883,1002],[811,1116],[787,1252],[941,1300]],
 [[604,292],[652,272],[678,287],[702,318],[732,336],[777,286],[821,291],[850,337],[896,384],[938,404],[941,633],[870,665],[785,655],[714,619],[640,589],[566,542],[604,498],[627,456],[637,403],[605,391],[558,399],[544,373],[563,339]],
 [[262,625],[343,609],[438,606],[522,603],[609,618],[680,654],[689,743],[656,753],[656,715],[627,693],[584,683],[583,747],[557,754],[549,706],[522,690],[481,686],[434,689],[389,709],[381,750],[353,750],[348,720],[319,730],[277,750],[251,753]],
 [[0,753],[46,760],[68,785],[38,810],[0,821]],[[0,120],[120,115],[159,168],[154,216],[101,255],[24,302],[0,320]],[[941,71],[859,87],[815,121],[843,172],[941,310]]
];
const falls=[
 [[147,219],[180,218],[185,252],[188,291],[174,305],[142,305],[140,278]],
 [[283,170],[316,172],[331,207],[320,220],[288,221]],
 [[611,171],[634,160],[651,160],[652,202],[645,229],[611,224]],[[691,163],[725,159],[744,163],[740,210],[731,235],[692,229]],
 [[788,240],[810,219],[823,218],[824,264],[818,294],[785,301]],
 [[451,345],[470,339],[502,335],[539,331],[540,362],[531,394],[504,405],[454,402],[442,384]],
 [[686,438],[712,433],[725,437],[717,473],[704,504],[687,505]],[[750,437],[794,433],[807,438],[810,477],[797,508],[754,507]],[[848,438],[878,444],[880,477],[868,503],[846,504]],
 [[653,514],[682,508],[710,517],[710,551],[692,587],[645,594],[635,571]],[[790,520],[828,519],[865,532],[869,576],[860,613],[828,630],[793,622]]
];
const jets=[[[635,452],[642,375],[674,294],[742,366]],[[702,350],[713,303],[741,279],[766,330]],[[818,372],[849,309],[873,329],[884,398]]];
const leaves=[{p:[[0,0],[248,0],[290,15],[310,44],[321,86],[305,111],[292,136],[268,150],[252,134],[269,111],[252,108],[217,119],[177,130],[133,127],[81,113],[52,118],[0,145]],a:[49,109],phase:0},{p:[[665,0],[941,0],[941,103],[895,76],[849,64],[812,58],[770,47],[744,51],[707,77],[675,86],[650,61]],a:[883,54],phase:2}];
let state=null,obs=null,baseNode=null,visibilityObs=null,lastError=null;
function sceneOpen(){const page=document.getElementById('journeyPage');return !!page&&!page.hidden&&page.dataset.active==='true'&&document.body.dataset.journey==='open'}
function sceneVisible(){const app=document.getElementById('app');return sceneOpen()&&!document.body.dataset.battleBrowse&&app?.style.visibility!=='hidden'&&!document.hidden}
function syncState(){if(state?.mode==='css-fallback')state.sync(sceneVisible());else state?.sync()}
function clear(){state?.stop();state=null}
function fallback(map,base,error){clear();document.getElementById('journeyWaterAmbient')?.remove();lastError=String(error?.message||error||'canvas unavailable');try{state=policy.fallback(map,base,'journey',lastError);state.src=base.currentSrc||base.src;syncState()}catch(e){lastError+='; '+String(e?.message||e)}}
function mount(){const map=document.getElementById('journeyMap'),base=document.getElementById('journeyLand'),url=String(base?.currentSrc||base?.src||'');
 if(!sceneOpen()||!map||!base||!base.complete||!base.naturalWidth||!url.includes('water-trail.webp')){clear();return}
 if(state&&state.src===url&&state.out.isConnected){syncState();return}clear();
 if(!sceneVisible())return;
 try{mountCanvas(map,base,url);lastError=null}catch(e){fallback(map,base,e)}
}
function mountCanvas(map,base,url){
 const out=cv(),g=out.getContext('2d'),src=cv(),sg=src.getContext('2d'),surf=cv(),wg=surf.getContext('2d'),m=cv(),mg=m.getContext('2d'),blur=cv(),bg=blur.getContext('2d'),fgc=cv(),fg=fgc.getContext('2d'),lc=cv(),lg=lc.getContext('2d');
 if([g,sg,wg,mg,bg,fg,lg].some(x=>!x))throw Error('2D canvas unavailable');out.id='journeyWaterAmbient';out.dataset.mode='canvas';out.setAttribute('aria-hidden','true');out.dataset.frame='0';out.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:0;';base.after(out);sg.drawImage(base,0,0,W,H);
 poly(mg,outer);mg.fillStyle='#fff';mg.fill();mg.globalCompositeOperation='destination-out';for(const [x,y,rx,ry] of islands){mg.beginPath();mg.ellipse(x*S,y*S,rx*S,ry*S,0,0,Math.PI*2);mg.fill()}
 mg.lineCap='round';for(const [x,y,x2,y2,w] of bridges){mg.lineWidth=w*S;mg.beginPath();mg.moveTo(x*S,y*S);mg.lineTo(x2*S,y2*S);mg.strokeStyle='#fff';mg.stroke()}for(const p of fixed){poly(mg,p);mg.fill()}mg.globalCompositeOperation='source-over';bg.filter='blur(2px)';bg.drawImage(m,0,0);bg.filter='none';
 // Preserve all bridge components including tiny leaf stems, railings, end caps, shadows. Final exclusion is independent of every animated effect.
 const structure=cv(),st=structure.getContext("2d");st.fillStyle="#fff";st.strokeStyle="#fff";st.lineCap="round";st.lineJoin="round";st.fillRect(218*S,582*S,(706-218)*S,(775-582)*S);for(const [x,y,x2,y2,w] of bridges){st.lineWidth=(w+40)*S;st.beginPath();st.moveTo(x*S,y*S);st.lineTo(x2*S,y2*S);st.stroke()}for(const [x,y,rx,ry] of islands){st.beginPath();st.ellipse(x*S,y*S,(rx+12)*S,(ry+12)*S,0,0,Math.PI*2);st.fill()}
 // Original cutouts of shore, plants, rock edges, the left and right crystal groups. The fountain masks reserve only solid features while leaving original fall channels free.
 for(const p of fixed.filter((_,i)=>i!==3)){poly(st,p);st.fill()}const solid=[[[0,391],[55,391],[115,409],[139,445],[122,471],[144,511],[127,542],[91,557],[75,583],[0,600]],[[880,580],[941,560],[941,690],[909,685],[868,656],[857,630]],[[732,285],[780,278],[822,287],[846,330],[847,358],[869,391],[870,425],[844,446],[747,445],[714,426],[718,390],[736,361]],[[661,406],[691,395],[723,399],[746,418],[746,436],[705,438],[666,458],[649,445]],[[831,408],[874,393],[931,405],[941,430],[913,452],[878,451],[859,440],[829,441]],[[706,511],[733,505],[766,517],[791,532],[787,559],[772,583],[729,590],[708,573],[701,548]],[[867,486],[911,472],[941,505],[941,570],[899,578],[873,565]],[[838,608],[873,599],[941,609],[941,658],[913,664],[882,652],[839,649]],[[135,213],[151,201],[176,200],[195,209],[183,225],[145,225]],[[233,181],[267,165],[286,172],[285,198],[270,218],[230,222]],[[556,309],[595,294],[625,292],[651,308],[670,332],[649,349],[598,351],[573,374],[541,386],[537,352]],[[0,1052],[63,1094],[113,1144],[146,1217],[122,1265],[0,1272]],[[941,1040],[879,1077],[832,1134],[790,1209],[813,1267],[941,1305]]];for(const p of solid){poly(st,p);st.fill()}
 mg.globalCompositeOperation="destination-out";mg.drawImage(structure,0,0);mg.globalCompositeOperation="source-over";bg.clearRect(0,0,W,H);bg.filter="blur(2px)";bg.drawImage(m,0,0);bg.filter="none";
 let raf=0,last=0,frame=0,stopped=false,epoch=performance.now();
 const fallInfo=falls.map((p,i)=>{const xs=p.map(a=>a[0]*S),ys=p.map(a=>a[1]*S);return {p,x:Math.min(...xs),y:Math.min(...ys),w:Math.max(...xs)-Math.min(...xs),h:Math.max(...ys)-Math.min(...ys),seed:i*1.99}});

 // Split every original painted free-floating bubble from the scene, replace its original
 // background using nearby actual water texture, and keep a true stationary-free bubble layer.
 const bubbleSpecs=[
 [591,429,18,558,426],[259,505,14,230,491],[762,600,21,729,611],[723,632,11,711,657],
 [153,801,14,190,790],[106,836,20,65,837],[910,867,32,854,870],[64,981,25,26,932],[731,1190,18,682,1186]
 ];
 const raw=cv(),rg=raw.getContext('2d');rg.drawImage(src,0,0);const bubbles=[];
 for(let i=0;i<bubbleSpecs.length;i++){const [X,Y,R,NX,NY]=bubbleSpecs[i],x=X*S,y=Y*S,r=R*S,rad=r+3,d=Math.ceil(rad*2+2),sprite=document.createElement('canvas'),clean=document.createElement('canvas');sprite.width=sprite.height=clean.width=clean.height=d;
  const sp=sprite.getContext('2d'),cl=clean.getContext('2d'),center=d/2;sp.drawImage(raw,x-center,y-center,d,d,0,0,d,d);cl.drawImage(raw,NX*S-center,NY*S-center,d,d,0,0,d,d);
  sp.globalCompositeOperation='destination-in';const a=sp.createRadialGradient(center,center,r*.84,center,center,r+1.1);a.addColorStop(0,'white');a.addColorStop(1,'transparent');sp.fillStyle=a;sp.fillRect(0,0,d,d);sp.globalCompositeOperation='source-over';
  cl.globalCompositeOperation='destination-in';const b=cl.createRadialGradient(center,center,r+1.3,center,center,rad+1);b.addColorStop(0,'white');b.addColorStop(1,'transparent');cl.fillStyle=b;cl.fillRect(0,0,d,d);cl.globalCompositeOperation='source-over';
  sg.drawImage(clean,x-center,y-center);st.save();st.globalCompositeOperation="destination-out";st.beginPath();st.arc(x,y,X===723?Math.min(rad+1.5,x-354):rad+1.5,0,Math.PI*2);st.fill();st.restore();bubbles.push({x,y,r,d,sprite,clean,phase:i*.89,speed:.48+i%4*.09});
 }
 function draw(ms){try{drawFrame(ms)}catch(e){fallback(map,base,e)}}
 function drawFrame(ms){
 raf=0;if(stopped||!policy.enabled()||!sceneVisible()||!out.isConnected){sync();return;}raf=requestAnimationFrame(draw);if(ms-last<policy.frameInterval(25))return;last=ms;
 const t=(ms-epoch)/1000;g.clearRect(0,0,W,H);for(const b of bubbles)g.drawImage(b.clean,b.x-b.d/2,b.y-b.d/2);wg.clearRect(0,0,W,H);wg.globalCompositeOperation='source-over';
 for(let y=85;y<635;y+=3){const depth=Math.min(1,.3+(y-80)/400),dx=(Math.sin(y*.058-t*2.15)*4+Math.sin(y*.029+t*1.44)*3.4)*depth,dy=Math.sin(y*.038-t*1.55)*2.9*depth;wg.drawImage(src,0,y+dy,W,4,dx,y,W,4)}
 // Flow light is itself masked with the water; glints will never draw over bridges or rocks.
 wg.lineCap='round';for(let i=0;i<39;i++){const x=(i*113.3+t*(7+i%3*2))%(W+48)-24,y=115+i*97%490+Math.sin(t*.7+i*1.9)*3,l=9+i*11%34,a=.055+.165*(.5+.5*Math.sin(t*.8+i*3.1));wg.strokeStyle='rgba(255,247,213,'+a+')';wg.lineWidth=1+i%3*.3;wg.beginPath();wg.moveTo(x-l,y);wg.quadraticCurveTo(x,y+2.7,x+l,y+.4);wg.stroke()}
 wg.globalCompositeOperation='destination-in';wg.drawImage(blur,0,0);wg.globalCompositeOperation='source-over';g.globalAlpha=.91;g.drawImage(surf,0,0);g.globalAlpha=1;
 fg.clearRect(0,0,W,H);
 for(const f of fallInfo){fg.save();poly(fg,f.p);fg.clip();fg.globalAlpha=.48;const shift=(t*15+f.seed*13)%18;
 for(let y=f.y;y<f.y+f.h;y+=5){const sy=f.y+((y-f.y-shift+f.h)%f.h),h=Math.min(5,f.y+f.h-sy);if(h>.2)fg.drawImage(src,f.x,sy,f.w,h,f.x,y,f.w,h)}
 fg.globalAlpha=1;for(let j=0;j<7;j++){const x=f.x+(j+.5)*f.w/7,y=f.y+((t*(18+j%3*5)+j*19+f.seed*11)%(f.h+12))-12,len=8+j%3*5;const grad=fg.createLinearGradient(x,y,x,y+len);grad.addColorStop(0,'rgba(232,255,246,0)');grad.addColorStop(.42,'rgba(239,255,249,.40)');grad.addColorStop(1,'rgba(233,255,240,0)');fg.strokeStyle=grad;fg.lineWidth=.8+j%3*.18;fg.beginPath();fg.moveTo(x,y);fg.quadraticCurveTo(x-.55,y+len*.5,x,y+len);fg.stroke()}fg.restore()}
 g.drawImage(fgc,0,0); for(const f of fallInfo){const x=f.x+f.w*.45,y=f.y+f.h-1;for(let i=0;i<3;i++){const a=(t*.78+i/3+f.seed)%1,rx=(f.w*.18+a*f.w*.46),ry=2+a*2,grad=g.createRadialGradient(x,y,0,x,y,Math.max(ry,rx));grad.addColorStop(0,"rgba(239,255,246,"+(.20*(1-a))+")");grad.addColorStop(1,"rgba(239,255,246,0)");g.save();g.translate(x,y+a*3);g.scale(1,Math.max(.12,ry/rx));g.translate(-x,-y);g.fillStyle=grad;g.beginPath();g.arc(x,y,rx,0,Math.PI*2);g.fill();g.restore();g.strokeStyle="rgba(237,255,241,"+(.25*(1-a))+")";g.lineWidth=.7;g.beginPath();g.ellipse(x,y+a*4,rx,ry,0,0,Math.PI*2);g.stroke()}}
 // Crystal fountain arcs: moving bright drops along the exact illustrated jets.
 const bez=(p,u)=>{const a=1-u;return [S*(a*a*a*p[0][0]+3*a*a*u*p[1][0]+3*a*u*u*p[2][0]+u*u*u*p[3][0]),S*(a*a*a*p[0][1]+3*a*a*u*p[1][1]+3*a*u*u*p[2][1]+u*u*u*p[3][1])]};
 g.lineCap='round';for(let j=0;j<jets.length;j++){const p=jets[j],ends=j<2?p[0]:p[3];g.save();g.beginPath();g.moveTo(p[0][0]*S,p[0][1]*S);g.bezierCurveTo(p[1][0]*S,p[1][1]*S,p[2][0]*S,p[2][1]*S,p[3][0]*S,p[3][1]*S);g.strokeStyle="rgba(226,255,246,.22)";g.lineWidth=2.1;g.stroke();g.setLineDash([6,7,3,9]);g.lineDashOffset=(j<2?1:-1)*t*48;g.strokeStyle="rgba(250,255,238,.49)";g.lineWidth=1.05;g.stroke();g.restore();const [ex,ey]=ends.map(v=>v*S),ph=(t*1.8+j*.24)%1,v=2+ph*8;g.strokeStyle="rgba(240,255,246,"+(.40*(1-ph))+")";g.lineWidth=.8;g.beginPath();g.ellipse(ex,ey,v,v*.25,0,0,Math.PI*2);g.stroke();for(let i=0;i<4;i++){const a=(ph+i*.23)%1,dx=(i-1.5)*5*a,dy=-Math.sin(a*Math.PI)*6;g.fillStyle="rgba(237,255,241,"+(.58*(1-a))+")";g.beginPath();g.arc(ex+dx,ey+dy,1.1,0,Math.PI*2);g.fill()}}for(let j=0;j<jets.length;j++)for(let i=0;i<6;i++){const k=(t*.63+i/6+j*.13)%1,q=j<2?1-k:k,p0=bez(jets[j],Math.max(0,Math.min(1,q+(j<2?.038:-.038)))),p1=bez(jets[j],q);g.strokeStyle='rgba(247,255,235,'+(.25+.34*Math.sin(k*Math.PI))+')';g.lineWidth=1.5;g.beginPath();g.moveTo(...p0);g.lineTo(...p1);g.stroke()}
 // Large leaves retain their original painted stems and outline; only a small locally anchored swaying patch.
 lg.clearRect(0,0,W,H);for(const leaf of leaves){lg.save();poly(lg,leaf.p);lg.clip();const x=leaf.a[0]*S,y=leaf.a[1]*S;lg.translate(x,y);lg.rotate(Math.sin(t*.66+leaf.phase)*.012);lg.translate(-x,-y);lg.drawImage(src,0,0);lg.restore()}g.globalAlpha=.86;g.drawImage(lc,0,0);g.globalAlpha=1;
 g.globalCompositeOperation="destination-out";g.drawImage(structure,0,0);g.globalCompositeOperation="source-over"; for(const b of bubbles){const wave=t*b.speed+b.phase,xx=b.x===361.5?Math.max(b.x+Math.sin(wave*.66)*3.5,354+b.d/2):b.x+Math.sin(wave*.66)*3.5,yy=b.y-(5+Math.sin(wave)*5.5+Math.sin(wave*.43)*2.8),d=b.d*(1+Math.sin(wave*.8)*.024);g.drawImage(b.sprite,xx-d/2,yy-d/2,d,d)}out.dataset.bubbles=String(bubbles.length);out.dataset.frame=String(++frame);
 }
 function sync(){if(stopped||!policy.enabled()||!sceneVisible()){if(raf)cancelAnimationFrame(raf);raf=0;out.hidden=true;out.style.display='none'}else{out.hidden=false;out.style.display='block';if(!raf)raf=requestAnimationFrame(draw)}}
 state={out,src:url,mode:'canvas',stop(){stopped=true;sync();out.remove();for(const c of [out,src,surf,m,blur,fgc,lc,structure,raw,...bubbles.flatMap(b=>[b.sprite,b.clean])]){c.width=0;c.height=0}},sync};sync();
}
function suspend(){obs?.disconnect();obs=null;visibilityObs?.disconnect();visibilityObs=null;clear()}
function init(){const base=document.getElementById('journeyLand'),page=document.getElementById('journeyPage'),app=document.getElementById('app');if(!base||!page)return;if(baseNode!==base){baseNode?.removeEventListener('load',mount);baseNode=base;base.addEventListener('load',mount)}
 if(!obs){obs=new MutationObserver(mount);obs.observe(base,{attributes:true,attributeFilter:['src']})}
 if(!visibilityObs){visibilityObs=new MutationObserver(()=>{if(!sceneOpen()){clear();return}if(!state&&sceneVisible())mount();syncState()});visibilityObs.observe(page,{attributes:true,attributeFilter:['hidden','data-active']});visibilityObs.observe(document.body,{attributes:true,attributeFilter:['data-journey','data-battle-browse']});if(app)visibilityObs.observe(app,{attributes:true,attributeFilter:['style','inert']})}
 mount();syncState();
}
window.JourneyWaterAmbient={status:()=>({active:!!state&&!state.out.hidden&&policy.enabled()&&sceneVisible()&&getComputedStyle(state.out).display!=='none',mode:state?.mode||'none',error:lastError,enabled:policy.enabled(),systemReduced:policy.systemReduced(),frames:+(state?.out.dataset.frame||0),width:W,height:H,waterfalls:falls.length,jets:jets.length,bubbles:+(state?.out.dataset.bubbles||0)})};
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!state)init();syncState()});window.addEventListener('watermotionchange',()=>{if(policy.enabled()&&!state&&sceneVisible())init();syncState()});window.addEventListener('pagehide',suspend);window.addEventListener('pageshow',init);
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
