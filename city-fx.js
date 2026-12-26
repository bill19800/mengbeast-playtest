/* Dynamic, local-space lighting and subtle hand-painted ambient animation.
   Drawn exclusively over the existing city artwork; no gameplay state changes. */
(function(){'use strict';
const canvas=document.getElementById('cityFx'),ambient=document.getElementById('cityAmbient'),lightCtx=canvas.getContext('2d'),ambientCtx=ambient.getContext('2d'),art=document.getElementById('land'),world=document.getElementById('world'),W=1402,H=1122;
if(!lightCtx||!ambientCtx)return;const cityArt=()=>window.CityStationArt?.sample||art;let g=ambientCtx;let smoothNight=world.classList.contains('night')?1:0,last=0,tick=0,start=performance.now(),nightStart=0,prevTarget=world.classList.contains('night')?1:0;const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const clamp=(a,x=0,y=1)=>Math.max(x,Math.min(y,a)),lerp=(a,b,p)=>a+(b-a)*p,pi=Math.PI;
function ell(x,y,rx,ry,color,angle=0){g.fillStyle=color;g.beginPath();g.ellipse(x,y,rx,ry,angle,0,2*pi);g.fill()}
function line(points,color,width=1){g.strokeStyle=color;g.lineWidth=width;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(...points[0]);for(let i=1;i<points.length;i++)g.lineTo(...points[i]);g.stroke()}
function poly(points){g.beginPath();g.moveTo(...points[0]);for(let i=1;i<points.length;i++)g.lineTo(...points[i]);g.closePath()}
function halo(x,y,r,alpha,tint='255,194,104'){if(alpha<=.001)return;const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba('+tint+','+alpha+')');gr.addColorStop(.32,'rgba('+tint+','+(alpha*.50)+')');gr.addColorStop(1,'rgba('+tint+',0)');ell(x,y,r,r,gr)}
// Explicit water-only masks, traced against the approved map. Never sweep through grass or characters.
const waters=[
 {p:[[929,47],[971,44],[969,95],[956,139],[930,145],[920,135],[927,108]],x:940,y:47,w:31,h:100,dx:0,dy:1},
 {p:[[453,217],[470,213],[484,253],[504,271],[521,312],[512,337],[479,335],[470,319],[464,279]],x:463,y:219,w:60,h:119,dx:.18,dy:1},
 {p:[[319,468],[359,463],[372,486],[365,514],[392,535],[403,550],[385,569],[353,567],[330,550],[309,530],[309,508]],x:315,y:470,w:86,h:100,dx:.22,dy:1},
 {p:[[369,555],[408,549],[432,562],[451,582],[454,610],[436,627],[397,616],[393,596],[375,584]],x:371,y:551,w:84,h:76,dx:.9,dy:.5},
 {p:[[726,797],[767,785],[807,797],[842,817],[848,841],[827,852],[795,842],[775,823],[741,818]],x:728,y:790,w:120,h:62,dx:.7,dy:1},
 {p:[[647,849],[692,845],[718,865],[744,885],[746,910],[776,930],[791,966],[816,988],[816,1011],[794,1020],[761,994],[750,957],[715,937],[691,917],[680,898],[644,887]],x:643,y:846,w:176,h:174,dx:.45,dy:1},
 {p:[[765,974],[805,990],[837,1001],[838,1027],[821,1040],[826,1073],[797,1121],[738,1121],[721,1098],[738,1071],[735,1040],[749,1014]],x:724,y:972,w:116,h:150,dx:.14,dy:1}
];

// V6: continuous directional flow using curve-following highlights, longer cascades,
// and repeated foam that travels down the original exposed water surfaces.
const cascades=[
 {poly:[[918,45],[984,42],[971,56],[965,81],[957,113],[945,132],[911,128],[912,90]],x:916,y:46,w:50,h:83,foam:[937,126,24]},
 {poly:[[453,216],[470,214],[480,223],[486,246],[478,252],[468,247],[466,233]],x:456,y:219,w:27,h:28,foam:[477,250,11]},
 {poly:[[452,260],[474,269],[499,278],[511,292],[518,331],[511,340],[480,337],[469,318],[469,285],[452,274]],x:460,y:269,w:55,h:70,foam:[502,332,21]},
 {poly:[[297,503],[314,498],[333,499],[357,502],[367,514],[374,533],[365,551],[319,552],[298,540]],x:300,y:502,w:68,h:47,foam:[337,545,26]}
];
const streams=[
 {poly:[[465,337],[511,334],[531,342],[521,355],[503,365],[473,363],[449,354]],pts:[[486,342],[499,349],[490,359],[472,360]]},
 {poly:[[400,418],[439,409],[445,423],[428,439],[407,449],[391,441]],pts:[[428,420],[415,430],[405,441]]},
 {poly:[[307,466],[351,463],[371,479],[362,495],[343,498],[316,490]],pts:[[333,470],[340,483],[333,493]]},
 {poly:[[291,548],[348,548],[380,558],[409,570],[437,589],[459,600],[487,621],[509,634],[495,648],[468,646],[446,635],[427,622],[400,616],[376,590],[349,581],[318,568]],pts:[[328,554],[369,569],[403,582],[435,602],[473,626],[496,641]]},
 {poly:[[751,797],[787,791],[831,804],[854,820],[841,835],[816,831],[793,819],[772,815]],pts:[[828,807],[803,813],[780,817]]},
 {poly:[[606,896],[642,880],[689,872],[727,881],[758,898],[767,916],[746,930],[730,946],[751,969],[759,994],[784,1016],[819,1036],[831,1058],[819,1078],[809,1103],[786,1122],[645,1122],[627,1109],[649,1090],[685,1068],[723,1047],[743,1028],[734,1009],[704,982],[679,967],[655,957],[661,935],[641,916]],pts:[[657,896],[692,906],[709,922],[690,943],[708,961],[741,986],[759,1017],[788,1039],[785,1056],[763,1085],[724,1100],[681,1117]]}
];
function atPath(pts,p){
 p=clamp(p);let a=[];let total=0;for(let i=1;i<pts.length;i++){let c=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);a.push(c);total+=c}
 let d=p*total;for(let i=0;i<a.length;i++){if(d<=a[i]||i===a.length-1){let u=clamp(d/a[i]);return {x:lerp(pts[i][0],pts[i+1][0],u),y:lerp(pts[i][1],pts[i+1][1],u),dx:(pts[i+1][0]-pts[i][0])/a[i],dy:(pts[i+1][1]-pts[i][1])/a[i],len:total}}d-=a[i]}return{x:pts[0][0],y:pts[0][1],dx:0,dy:1,len:total}
}

// V7: actual independent water surface layers. Painted texture tiles themselves move
// continuously through precise water masks; ripples and foam ride on top.
function createWaterTile(fall){
 const c=document.createElement('canvas');c.width=fall?80:128;c.height=fall?128:96;const x=c.getContext('2d'),w=c.width,h=c.height;
 x.fillStyle=fall?'#8bb7b6':'#6f9e9f';x.fillRect(0,0,w,h);
 // deterministic painterly bands, wrapped over the tile edges to hide the repeat.
 for(let i=0;i<42;i++){const sx=(i*37.19)%w,sy=(i*61.73)%h,aa=.14+(i%5)*.045;
  x.strokeStyle=(i%3===0?'rgba(52,108,114,':'rgba(217,237,220,')+aa+')';x.lineCap='round';x.lineWidth=fall?2.2+(i%5)*.75:2.1+(i%4)*.6;
  for(let dx of [-w,0,w])for(let dy of [-h,0,h]){x.beginPath();if(fall){x.moveTo(sx+dx,sy+dy);x.bezierCurveTo(sx+dx+2,sy+dy+12,sx+dx-3,sy+dy+24,sx+dx+1,sy+dy+41+i%3*9)}else{x.moveTo(sx+dx,sy+dy);x.bezierCurveTo(sx+dx+10,sy+dy-5,sx+dx+19,sy+dy+4,sx+dx+29+i%4*4,sy+dy-1)}x.stroke()}
 }
 return c
}
const fallTile=createWaterTile(true),streamTile=createWaterTile(false);
const waterLayer=document.createElement('canvas'),waterMask=document.createElement('canvas');waterLayer.width=waterMask.width=W;waterLayer.height=waterMask.height=H;
const waterCtx=waterLayer.getContext('2d'),maskCtx=waterMask.getContext('2d',{willReadFrequently:true});let maskReady=false;
function prepareWaterMask(){if(maskReady)return true;if(!art.complete||!art.naturalWidth||!waterCtx||!maskCtx)return false;
 // Color mask is derived at runtime from the approved background and intersected
 // with our map-space water polygons. Warm rocks and green foliage remain untouched.
 try{maskCtx.clearRect(0,0,W,H);maskCtx.drawImage(cityArt(),0,0,W,H);const img=maskCtx.getImageData(0,0,W,H),a=img.data;for(let i=0;i<a.length;i+=4){const r=a[i],gg=a[i+1],b=a[i+2];const blue=Math.min(gg-r,b-r);const mild=gg>=85&&b>=80&&gg<b+36;const alpha=mild?clamp((blue-4)/11):0;a[i]=255;a[i+1]=255;a[i+2]=255;a[i+3]=Math.round(alpha*255)}maskCtx.putImageData(img,0,0);maskReady=true;return true}catch(e){return false}}
function paintWater(t){if(!waterCtx)return;g=waterCtx;g.clearRect(0,0,W,H);flow(t,0);fish(t,0);lily(t,0);if(prepareWaterMask()){g.globalCompositeOperation='destination-in';g.drawImage(waterMask,0,0);g.globalCompositeOperation='source-over'}g=ambientCtx;g.drawImage(waterLayer,0,0)}

const fallPattern=waterCtx.createPattern(fallTile,'repeat'),streamPattern=waterCtx.createPattern(streamTile,'repeat');
function renderWaterTexture(mask,pattern,dx,dy,angle,opacity){if(!pattern)return;g.save();poly(mask);g.clip();g.globalAlpha=opacity;g.translate(dx,dy);g.rotate(angle);g.fillStyle=pattern;g.fillRect(-2300,-2300,5000,5000);g.restore()}
function flow(t,n){
 for(let k=0;k<cascades.length;k++){const f=cascades[k];
  renderWaterTexture(f.poly,fallPattern,Math.sin(t*.6+k)*2,(t*(79+k*5))%128,0,.88);
  g.save();poly(f.poly);g.clip();for(let i=0;i<20;i++){const a=(i*67%101)/101,speed=67+(i%5)*12,phase=((t*speed+i*19+k*13)%(f.h+46))-23,yy=f.y+phase,len=19+(i%5)*5,x=f.x+f.w*(.08+a*.85)+Math.sin(t*1.1+i)*1.3,fade=clamp((phase+17)/14)*clamp((f.h-phase)/13);const alpha=(.37+.30*a)*fade;
   const gr=g.createLinearGradient(x,yy,x+2,yy+len);gr.addColorStop(0,'rgba(234,251,240,0)');gr.addColorStop(.32,'rgba(233,252,236,'+alpha+')');gr.addColorStop(.78,'rgba(233,252,236,'+(alpha*.9)+')');gr.addColorStop(1,'rgba(230,250,238,0)');g.strokeStyle=gr;g.lineWidth=2.1+(i%3)*.8;g.beginPath();g.moveTo(x,yy);g.quadraticCurveTo(x+2,yy+len*.48,x+3,yy+len);g.stroke()
  }
  g.restore();const [fx,fy,fw]=f.foam;for(let j=0;j<10;j++){const p=((t*.92+j*.11+k*.28)%1),x=fx-fw*.65+((j*17)%9)/8*fw*1.3,y=fy+4*p;g.strokeStyle='rgba(241,249,230,'+(.78*(1-p))+')';g.lineWidth=2.2;g.beginPath();g.ellipse(x,y,2+p*8,1.4+p*3,0,pi*.1,pi*1.95);g.stroke();if(j%3===0)ell(x+2,y-3*p,1.8*(1-p)+.6,1.2,'rgba(237,249,230,'+(.50*(1-p))+')')}
 }
 for(let k=0;k<streams.length;k++){const f=streams[k],first=f.pts[0],last=f.pts[f.pts.length-1],ang=Math.atan2(last[1]-first[1],last[0]-first[0]),dx=Math.cos(ang),dy=Math.sin(ang);
  // moving turquoise material, not a stationary photo with only white lines
  renderWaterTexture(f.poly,streamPattern,dx*((t*28)%128),dy*((t*28)%128),ang,.68);
  const total=atPath(f.pts,0).len,count=Math.max(9,Math.round(total/11));g.save();poly(f.poly);g.clip();
  for(let i=0;i<count;i++){let speed=27+(i%3)*8,phase=(t*speed/total+i/count+k*.13)%1,q=atPath(f.pts,phase),r=atPath(f.pts,Math.min(1,phase+(13+i%4*5)/total));let side=((i*37)%13-6)*2.35,alpha=.46+.22*Math.sin(i*3.7+t*.6);let x=q.x-q.dy*side,y=q.y+q.dx*side;
   g.strokeStyle='rgba(221,245,225,'+alpha*Math.sin(pi*phase)+')';g.lineWidth=2+(i%3)*.55;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo((x+r.x-r.dy*side)/2+q.dy*3.5,(y+r.y+r.dx*side)/2-q.dx*3.5,r.x-r.dy*side,r.y+r.dx*side);g.stroke()
  }g.restore()
 }
}
// Lily pads now exist only as live sprites: they travel downstream along the masks,
// turn slowly, bob gently, and fade just at upstream/downstream boundaries.
let lilyDebug=[];
function drawLily(q,i,t,a){const rx=12+(i%3)*2.1,ry=6.0+(i%2)*1;g.save();g.globalAlpha=a;g.translate(q.x,q.y+.9*Math.sin(t*2+i));g.rotate(Math.sin(t*.65+i)*.28+Math.atan2(q.dy,q.dx)*.12);ell(0,2,rx+2,ry+1,'rgba(44,77,58,.33)');g.beginPath();g.ellipse(0,0,rx,ry,0,.27,2*pi-.27);g.lineTo(0,0);g.closePath();
 const grad=g.createLinearGradient(-rx,-ry,rx,ry);grad.addColorStop(0,'#d0d899');grad.addColorStop(.45,'#abb76c');grad.addColorStop(1,'#98a85b');g.fillStyle=grad;g.strokeStyle='#68784b';g.lineWidth=1.5;g.fill();g.stroke();line([[-rx+3,0],[0,0],[-2,-ry+1]],'rgba(98,119,64,.65)',1);g.restore()}
function lily(t,n){lilyDebug=[];for(const [id,count] of [[3,4],[5,7]]){const f=streams[id],len=atPath(f.pts,0).len;g.save();poly(f.poly);g.clip();for(let i=0;i<count;i++){let p=(t*(7+i%3*1.4)/len+(i+.25)/count)%1;let q=atPath(f.pts,p),side=Math.sin(t*.36+i*2.3)*4+(i%2?4:-4);q.x-=q.dy*side;q.y+=q.dx*side;const a=clamp(p/.065)*clamp((1-p)/.065);drawLily(q,i,t,a);if(i===0)lilyDebug.push(q.x.toFixed(1)+','+q.y.toFixed(1))}g.restore()}}
let fishDebug=0;
function cuteFish(x,y,angle,tail,variant,alpha){const colors=['#e8b28d','#b9c6a1','#ceb0c3'];g.save();g.globalAlpha=alpha;g.translate(x,y);g.rotate(angle);g.lineWidth=1.35;g.strokeStyle='#657f79';
 // Subtle small shadow in the moving stream; tail is independently swimming.
 ell(0,2,15,7,'rgba(28,86,95,.35)');g.fillStyle=colors[variant%3];g.beginPath();g.moveTo(-9,-1);g.quadraticCurveTo(-19,-8+tail,-21,-5+tail);g.lineTo(-18,6+tail);g.quadraticCurveTo(-13,5,-9,1);g.closePath();g.fill();g.stroke();
 ell(1,0,11.7,7.2,colors[variant%3]);g.beginPath();g.ellipse(1,0,11.7,7.2,0,0,2*pi);g.stroke();ell(3,3,7.6,3.8,'#e8d7b8');ell(5,-2,3.3,1.65,'#f5edda',-.13);ell(6,-2.4,1,1,'#65524b');ell(9,1.8,2.4,1.1,'#dca18e');line([[11,0],[12.1,.5]],'#756050',.8);
 g.strokeStyle='rgba(227,249,237,.66)';g.lineWidth=1;g.beginPath();g.ellipse(-12,0,11,2.2,0,pi*.50,pi*1.48);g.stroke();g.restore()}
function fish(t,n){fishDebug=0;for(const [id,shift] of [[3,1.3],[5,3.7]]){const f=streams[id],len=atPath(f.pts,0).len,cycle=(t+shift)%16;for(let j=0;j<2;j++){const clock=cycle-j*1.45;if(clock<0||clock>8.4)continue;const p=clamp(clock/8.4),q=atPath(f.pts,p),side=Math.sin(t*1.3+j*2)*3;const alpha=.89*clamp(p/.10)*clamp((1-p)/.10);if(alpha<=0)continue;g.save();poly(f.poly);g.clip();cuteFish(q.x-q.dy*side,q.y+q.dx*side,Math.atan2(q.dy,q.dx),Math.sin(t*11+j)*3,j+id,alpha);g.restore();fishDebug++}}}
/* Paint subtly displaced original roof-leaf and lantern fragments over their
   attached base. Use exact artwork texture so shape and palette stay consistent. */
const roofLeaves=[
 {x:156,y:433,p:[[67,416],[94,394],[126,390],[153,399],[169,412],[160,431],[128,437],[100,437],[79,431]],amp:.030},
 {x:191,y:667,p:[[122,653],[143,630],[174,629],[190,643],[194,658],[177,674],[147,674],[128,670]],amp:.048},
 {x:221,y:668,p:[[224,650],[250,621],[278,616],[280,638],[262,658],[235,672],[222,671]],amp:.046},
 {x:554,y:951,p:[[525,929],[547,920],[565,923],[580,938],[567,950],[545,950],[531,947]],amp:.043},
 {x:1059,y:584,p:[[1016,548],[1046,542],[1071,546],[1084,560],[1078,581],[1052,586],[1025,577]],amp:.033},
 {x:646,y:392,p:[[613,367],[638,353],[666,358],[676,374],[661,389],[632,394]],amp:.034}
];
const lanterns=[
 {x:593,y:186,p:[[581,190],[603,191],[611,207],[608,222],[600,231],[587,228],[580,216]],amp:.11},
 {x:803,y:179,p:[[791,181],[810,184],[818,196],[816,210],[807,220],[793,218],[789,203]],amp:.095},
 {x:1025,y:247,p:[[1016,249],[1035,249],[1040,260],[1038,277],[1027,285],[1015,277],[1010,264]],amp:.084},
 {x:1302,y:250,p:[[1292,252],[1313,250],[1319,262],[1317,282],[1304,290],[1291,280],[1285,265]],amp:.1},
 {x:837,y:427,p:[[824,431],[845,432],[851,449],[850,468],[836,473],[824,466],[821,448]],amp:.09},
 {x:413,y:814,p:[[400,818],[425,819],[431,833],[431,851],[419,869],[403,868],[395,853],[396,833]],amp:.09}
];
function patch(obj,t,i,n){if(!art.complete||!art.naturalWidth)return;g.save();const a=Math.sin(t*1.2+i*.85)*obj.amp;g.translate(obj.x,obj.y);g.rotate(a);g.translate(-obj.x,-obj.y);poly(obj.p);g.clip();g.drawImage(cityArt(),0,0,W,H);g.restore()}

// Edge-pinned horizontal texture deformation: full original patches are redrawn
// every frame, rather than overlaying a rotating duplicate on static artwork.
// Only the two exposed sprout leaves at the apex bend in the breeze.
 // The leaf-roof shingles, stem base, walls and eaves remain pixel-stationary.
const eggSprout={x:117,y:615,w:157,h:63,amp:5.4,kind:'roof'};
const eggLantern={x:385,y:779,w:66,h:112,amp:13,kind:'lantern'};
function shapeWind(o,t,p){const wave=Math.sin(t*1.7+(o.kind==='roof'?0:.7))*.78+Math.sin(t*.71+.4)*.22;const envelope=Math.sin(pi*p)*(o.kind==='roof'?1-.48*p:Math.min(1,p*2.2));return wave*o.amp*envelope}
function warpRect(o,t){if(!art.complete||!art.naturalWidth)return;const cut=o.w*.52,step=4;for(let i=0;i<o.h;i+=step){const h=Math.min(step,o.h-i),p=(i+h/2)/o.h,d=shapeWind(o,t,p),left=cut+d;g.drawImage(cityArt(),o.x,o.y+i,cut,h,o.x,o.y+i,left,h);g.drawImage(cityArt(),o.x+cut,o.y+i,o.w-cut,h,o.x+left,o.y+i,o.w-left,h)}}
function sway(t,n){lanterns.forEach((l,i)=>{if(i!==5)patch(l,t,i+4,n)});/* L69 independent animated sprout */warpRect(eggLantern,t)}
// Additional individual leaves blowing across the walkways, not constant confetti.
function breezy(t,n){for(let i=0;i<5;i++){const q=((t*.068+i*.217)%1);if(q<.15||q>.78)continue;const x=(225+i*242+q*175)%W,y=174+i*145+Math.sin(q*5+i)*18+q*52;g.save();g.translate(x,y);g.rotate(q*3+Math.sin(t+i)*.4);g.globalAlpha=.8*Math.sin((q-.15)/.63*pi);g.beginPath();g.moveTo(-4,0);g.bezierCurveTo(-2,-5,5,-5,9,0);g.bezierCurveTo(5,3,1,4,-4,0);g.fillStyle=n>.4?'#9baa75':'#b6bc6d';g.fill();g.strokeStyle='#7e8353';g.lineWidth=.6;g.stroke();g.restore()}}
const lights=[[131,479,15,26,45],[167,484,15,23,38],[640,425,18,24,43],[885,472,21,22,50],[914,473,15,21,40],[907,581,13,21,38],[1080,617,13,22,42],[1005,290,13,17,39],[1341,290,13,17,39],[1096,869,12,13,34],[319,834,14,20,43],[116,846,18,21,40],[582,1000,18,24,40]];
function glowWindows(t,n){if(n<.01)return;for(let i=0;i<lights.length;i++){const [x,y,rx,ry,r]=lights[i],f=.93+.07*Math.sin(t*.9+i*1.11);halo(x,y,r,n*.22*f);if(art.complete&&art.naturalWidth){g.save();g.beginPath();g.ellipse(x,y,rx,ry,0,0,2*pi);g.clip();g.globalAlpha=n*.62*f;g.drawImage(cityArt(),0,0,W,H);g.restore()}halo(x,y,Math.max(rx,ry)*1.05,n*.12*f)}}


// Night light is attached to the actual crystal facets of the starstone shop, not the counter.
const crystalFacets=[
 {p:[[1030,883],[1042,873],[1055,884],[1055,904],[1044,914],[1031,903]],x:1043,y:893,c:'255,151,190',r:32},
 {p:[[1016,891],[1028,896],[1034,908],[1029,915],[1016,911],[1012,901]],x:1024,y:904,c:'255,160,195',r:21},
 {p:[[1056,898],[1067,889],[1074,897],[1066,910],[1057,916],[1049,912]],x:1062,y:905,c:'255,173,203',r:22},
 {p:[[1033,908],[1040,901],[1048,905],[1053,914],[1044,919],[1033,916]],x:1043,y:912,c:'255,191,211',r:16},
 {p:[[1148,849],[1171,832],[1189,851],[1182,877],[1168,891],[1150,879]],x:1168,y:861,c:'255,148,179',r:45},
 {p:[[1127,857],[1142,862],[1154,879],[1150,892],[1138,895],[1123,876],[1116,866]],x:1137,y:875,c:'255,148,180',r:29},
 {p:[[1192,868],[1207,871],[1208,882],[1194,894],[1178,897],[1172,887]],x:1194,y:883,c:'255,207,163',r:30},
 {p:[[1152,889],[1163,885],[1174,891],[1171,898],[1153,900],[1147,895]],x:1160,y:893,c:'255,224,165',r:20},
 {p:[[1288,859],[1300,847],[1313,857],[1314,874],[1302,894],[1293,884],[1287,869]],x:1300,y:870,c:'255,206,103',r:42},
 {p:[[1276,862],[1287,869],[1296,888],[1290,896],[1277,889],[1273,878]],x:1284,y:880,c:'255,210,122',r:27},
 {p:[[1321,860],[1328,868],[1325,882],[1315,895],[1308,894],[1311,877]],x:1320,y:880,c:'255,215,122',r:27},
 {p:[[1290,892],[1296,881],[1304,881],[1312,892],[1307,899],[1294,899]],x:1301,y:891,c:'255,223,143',r:22}
];
function glowCrystals(t,n){
 if(n<.015)return;
 for(let i=0;i<crystalFacets.length;i++){const c=crystalFacets[i],f=.91+.09*Math.sin(t*.78+i*.41);
  halo(c.x,c.y,c.r,n*.24*f,c.c);
  g.save();poly(c.p);g.clip();
  if(art.complete&&art.naturalWidth){g.globalAlpha=n*.88*f;g.drawImage(cityArt(),0,0,W,H);g.globalAlpha=1}
  const gr=g.createRadialGradient(c.x,c.y,0,c.x,c.y,c.r*.76);gr.addColorStop(0,'rgba('+c.c+','+(n*.28*f)+')');gr.addColorStop(1,'rgba('+c.c+',0)');g.fillStyle=gr;g.fillRect(c.x-c.r,c.y-c.r,c.r*2,c.r*2);g.restore();
 }
 canvas.dataset.crystalLights=String(crystalFacets.length);
}
// All ten visible hanging fixtures; the light source is the lantern body, not its hanger.
const lanternBodies=[
 {x:596,y:213,rx:15,ry:16,r:43,move:0},{x:803,y:205,rx:14,ry:15,r:42,move:1},
 {x:1024,y:269,rx:15,ry:17,r:45,move:2},{x:1302,y:272,rx:15,ry:17,r:45,move:3},{x:1176,y:237,rx:10,ry:11,r:32},
 {x:829,y:452,rx:14,ry:17,r:43,move:4},{x:413,y:836,rx:19,ry:20,r:53,egg:true},
 {x:458,y:477,rx:12,ry:14,r:35},{x:581,y:478,rx:8,ry:12,r:29},
 {x:839,y:583,rx:14,ry:11,r:36},{x:969,y:583,rx:14,ry:11,r:36}
];
function glowAllLanterns(t,n){
 if(n<.015)return;
 for(let i=0;i<lanternBodies.length;i++){const l=lanternBodies[i],f=.91+.09*Math.sin(t*1.05+i*.63);let dx=0,dy=0;
  if(l.egg)dx=shapeWind(eggLantern,t,.51);
  else if(Number.isInteger(l.move)){const a=lanterns[l.move],rot=Math.sin(t*1.2+l.move*.85)*a.amp,vx=l.x-a.x,vy=l.y-a.y;dx=vx*Math.cos(rot)-vy*Math.sin(rot)-vx;dy=vx*Math.sin(rot)+vy*Math.cos(rot)-vy}
  const x=l.x+dx,y=l.y+dy;
  halo(x,y,l.r,n*.40*f,'255,169,77');halo(x,y+8,l.r*.82,n*.15*f,'255,195,102');
  g.save();g.beginPath();g.ellipse(x,y,l.rx,l.ry,0,0,2*pi);g.clip();
  if(art.complete&&art.naturalWidth){g.globalAlpha=n*.93*f;g.drawImage(cityArt(),dx,dy,W,H);g.globalAlpha=1}
  const gr=g.createRadialGradient(x,y,0,x,y,Math.max(l.rx,l.ry));gr.addColorStop(0,'rgba(255,225,149,'+(n*.47*f)+')');gr.addColorStop(.65,'rgba(255,181,94,'+(n*.22*f)+')');gr.addColorStop(1,'rgba(255,152,66,0)');g.fillStyle=gr;g.fillRect(x-l.rx,y-l.ry,2*l.rx,2*l.ry);g.restore()
 }
 canvas.dataset.lanternLights=String(lanternBodies.length);
}

// Original "sproutwing" birds: round five-tribe-style face, little leaf crest,
// tiny feet, flapping short wings; settled birds fold their wings on the roof.
function bird(x,y,flip,phase,scale=1,perched=false,color=0){
 const coats=['#eadab0','#d6dca6','#e7b8ab','#b9cbd1'],wingColors=['#d9b879','#9fb078','#d2968c','#9badbd'];
 g.save();g.translate(x,y);g.scale(flip*scale,scale);g.rotate(perched?0:.09*Math.sin(phase*.5));const flap=perched?0:Math.sin(phase)*12,outline='#7b684d';g.lineWidth=1.7;g.strokeStyle=outline;
 // two feather tips at tail
 g.fillStyle=wingColors[color%4];g.beginPath();g.moveTo(-13,-3);g.quadraticCurveTo(-25,-10,-26,-4);g.quadraticCurveTo(-27,1,-15,5);g.quadraticCurveTo(-24,8,-20,12);g.quadraticCurveTo(-12,11,-8,5);g.closePath();g.fill();g.stroke();
 if(!perched){g.fillStyle=wingColors[color%4];g.beginPath();g.moveTo(-3,-4);g.bezierCurveTo(-22,-12-flap,-25,-24-flap,-14,-23-flap);g.quadraticCurveTo(0,-19-flap,6,-7);g.closePath();g.fill();g.stroke();}
 ell(0,0,17.6,14,coats[color%4],-.06);g.strokeStyle=outline;g.beginPath();g.ellipse(0,0,17.6,14,-.06,0,2*pi);g.stroke();
 ell(5,6,10.4,6.2,'#f5e7c3');g.fillStyle=wingColors[color%4];g.beginPath();g.moveTo(-6,3);g.quadraticCurveTo(-20,-1+(perched?4:flap),-21,10+(perched?0:flap));g.quadraticCurveTo(-12,20+(perched?0:flap),-2,7);g.closePath();g.fill();g.stroke();
 // sideways silly oval eyes, matching the original creature sheets
 ell(2,-5,5.1,2.6,'#fff5dd',.20);ell(10,-4,4.7,2.4,'#fff5dd',-.19);ell(3.8,-6.2,1.45,1.35,'#644732');ell(11.6,-5.2,1.35,1.25,'#644732');
 ell(11,1.7,4,1.8,'#dca58e');g.fillStyle='#d09a62';g.strokeStyle='#795c46';poly([[16,-1],[22,2],[16,4]]);g.fill();g.stroke();
 // leafy crest, as if the birds evolved alongside the forest folk
 g.fillStyle='#a6b36c';g.strokeStyle='#7c8955';g.beginPath();g.moveTo(-2,-13);g.quadraticCurveTo(-13,-26,-18,-20);g.quadraticCurveTo(-17,-11,-2,-13);g.fill();g.stroke();g.beginPath();g.moveTo(-1,-13);g.quadraticCurveTo(6,-26,12,-21);g.quadraticCurveTo(13,-13,-1,-13);g.fill();g.stroke();
 if(perched){line([[-4,13],[-5,16],[-10,16]],outline,1.3);line([[6,12],[7,15],[12,15]],outline,1.3)}
 g.restore()
}
const roofRoutes=[
 [[112,392],[197,610],[512,368]],   // west roofs and egg-house
 [[512,368],[641,351],[886,369]],   // center market and pavilion
 [[886,369],[1122,94],[1217,639]]  // east library and starstone shop
];
let drawnBirds=0;
function birds(t,n){drawnBirds=0;if(n>.58)return;
 for(let group=0;group<roofRoutes.length;group++){const route=roofRoutes[group];for(let j=0;j<3;j++){
   const period=15.1+j*1.7,local=t+group*3.6+j*2.5,clock=local%period,leg=Math.floor(local/period)%route.length,from=route[leg],to=route[(leg+1)%route.length];
   const offsetX=(j-1)*17,offsetY=j%2*7;let p=0,x,y,perched,dir=to[0]>=from[0]?1:-1;
   const rest=2.4+j*1.0,fly=7.1+j*.65;if(clock<rest){x=from[0]+offsetX;y=from[1]+offsetY-11+Math.sin(t*2.1+j)*.7;perched=true}
   else if(clock<rest+fly){p=(clock-rest)/fly;const eased=p*p*(3-2*p);x=lerp(from[0],to[0],eased)+offsetX*Math.cos(p*pi*.4);y=lerp(from[1],to[1],eased)-Math.sin(p*pi)*80+Math.sin(t*2+j)*7+offsetY-11;perched=false}
   else{x=to[0]+offsetX;y=to[1]+offsetY-11;perched=true}
   bird(x,y,dir,t*7+j,.64+(.07*j),perched,(group+j)%4);drawnBirds++;
 }}
 const cycle=t%28;if(cycle>=1&&cycle<12){const p=(cycle-1)/11,forward=Math.floor(t/28)%2===0;
  for(let j=0;j<4;j++){const x=(forward?lerp(-100,W+130,p):lerp(W+100,-130,p))+(forward?-1:1)*(j*42),y=90+Math.sin(p*pi*2)*24+((j%2)*16)+(j*.8)+Math.sin(t*2+j)*6;bird(x,y,forward?1:-1,t*7.6+j*.6,.52, false,j);drawnBirds++}
 }
}
const fireflies=Array.from({length:51},(_,i)=>({x:75+(i*167+40)%1260,y:120+(i*149)%900,p:i*2.39996,a:12+i%6*4,b:9+i%5*3}));
function flies(t,n){if(n<.03)return;for(const f of fireflies){const x=f.x+Math.sin(t*.42+f.p)*f.a+Math.cos(t*.19+f.p)*10,y=f.y+Math.sin(t*.38+f.p*1.15)*f.b,phase=.5+.5*Math.sin(t*1.3+f.p);const a=n*(.26+phase*.62);halo(x,y,10.5,a*.40,'231,249,151');ell(x,y,1.7+.55*phase,1.7+.55*phase,'rgba(250,255,191,'+a+')')}}
const palettes=[['255,220,135','255,173,115','255,250,211'],['250,161,188','224,170,249','255,226,244'],['189,232,200','164,218,240','255,235,156']];
function fireworks(t,n){if(n<.07)return;const period=16;const group=Math.floor(t/period),clock=t%period;const centers=[[340,64],[704,66],[1065,52],[915,92]];
 for(let i=0;i<3;i++){const f=clock-(.25+i*.63);if(f<0||f>4.3)continue;const [x,y]=centers[(group+i)%centers.length],pal=palettes[(group+i)%3];
  if(f<.65){const p=f/.65,yy=y+83*(1-p);line([[x,yy+14],[x,yy]],'rgba('+pal[0]+','+(n*.55)+')',1.5);ell(x,yy,2,2,'rgba('+pal[2]+','+n+')');continue}
  const age=f-.65,p=clamp(age/3.1),r=16+(i%2?80:68)*(1-Math.exp(-age*2.5)),fade=n*Math.pow(1-p,1.14);if(fade<.015)continue;
  for(let j=0;j<27;j++){const a=j*pi*2/27+i*.25+group*.18,variation=.77+(j*31%11)*.043,rr=r*variation;const xx=x+Math.cos(a)*rr,yy=y+Math.sin(a)*rr*.82+17*p*p,tail=8+12*p;
   const tx=xx-Math.cos(a)*tail,ty=yy-Math.sin(a)*tail*.82;line([[tx,ty],[xx,yy]],'rgba('+pal[j%pal.length]+','+(fade*.92)+')',1.5+(j%3)*.5);ell(xx,yy,1.7,1.7,'rgba('+pal[2]+','+fade+')');if(j%4===0)halo(xx,yy,5,fade*.22,pal[j%pal.length]);
  }
  if(age<.24)halo(x,y,20,(.24-age)*1.1*n,pal[0]);
 }
}
const cityApp=document.getElementById('app'),cityView=document.getElementById('view');let sceneRAF=0,releaseTimer=0,sceneReleased=false;
const sceneVisible=()=>!document.hidden&&cityApp?.style.visibility!=='hidden'&&!cityView?.hidden&&(window.BattleNav?.isCityOpen()||(!window.Journey?.isFighting()&&document.body.dataset.journey!=='open'));
function resumeSurfaces(){if(!sceneReleased)return;for(const c of [canvas,ambient,waterLayer]){c.width=W;c.height=H}sceneReleased=false;last=0;}
function releaseSurfaces(){releaseTimer=0;if(sceneVisible()||sceneReleased)return;for(const c of [canvas,ambient,waterLayer]){c.width=1;c.height=1}sceneReleased=true;canvas.dataset.suspended='true';}
function syncScene(){if(!sceneVisible()){if(sceneRAF)cancelAnimationFrame(sceneRAF);sceneRAF=0;if(!releaseTimer&&!sceneReleased)releaseTimer=setTimeout(releaseSurfaces,450);return}if(releaseTimer)clearTimeout(releaseTimer);releaseTimer=0;resumeSurfaces();canvas.dataset.suspended='false';if(!sceneRAF)sceneRAF=requestAnimationFrame(frame);}
function frame(now){sceneRAF=0;if(!sceneVisible()){syncScene();return}sceneRAF=requestAnimationFrame(frame);if(now-last<(reduce.matches?66:33))return;const dt=last?Math.min((now-last)/1000,.12):.04;last=now;const target=world.classList.contains('night')?1:0;if(target&&!prevTarget)nightStart=(now-start)/1000;prevTarget=target;smoothNight=reduce.matches?target:lerp(smoothNight,target,1-Math.exp(-dt*5));let t=Math.max(0,(now-start)/1000);
 g=ambientCtx;g.clearRect(0,0,W,H);paintWater(t);sway(t,0);breezy(t,0);birds(t,smoothNight);g=lightCtx;g.clearRect(0,0,W,H);glowWindows(t,smoothNight);glowCrystals(t,smoothNight);glowAllLanterns(t,smoothNight);if(smoothNight<.015){canvas.dataset.crystalLights="0";canvas.dataset.lanternLights="0";}flies(t,smoothNight);fireworks(Math.max(0,t-nightStart),smoothNight);if(++tick%12===0){canvas.dataset.frame=String(tick);ambient.dataset.waterPhase=(t%10).toFixed(2);ambient.dataset.eggLeafOffset=shapeWind(eggSprout,t,.35).toFixed(2);ambient.dataset.eggLanternOffset=shapeWind(eggLantern,t,.68).toFixed(2);canvas.dataset.fireflyCount=smoothNight>.5?String(fireflies.length):"0";ambient.dataset.birdCount=String(drawnBirds);ambient.dataset.lilyPosition=lilyDebug.join(";");ambient.dataset.fishCount=String(fishDebug);ambient.dataset.waterOffset=(t*79%128).toFixed(1);ambient.dataset.waterMaskReady=String(maskReady);}
}
const sceneObs=new MutationObserver(syncScene);sceneObs.observe(document.body,{attributes:true,attributeFilter:['data-journey','data-battle-browse']});if(cityApp)sceneObs.observe(cityApp,{attributes:true,attributeFilter:['style','inert']});if(cityView)sceneObs.observe(cityView,{attributes:true,attributeFilter:['hidden']});document.addEventListener('visibilitychange',syncScene);window.addEventListener('battlecityvisibility',syncScene);window.addEventListener('pagehide',()=>{if(sceneRAF)cancelAnimationFrame(sceneRAF);sceneRAF=0});window.addEventListener('pageshow',syncScene);syncScene();
})();
