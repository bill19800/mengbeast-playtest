
(function(g){'use strict';
const DAY_INTERVAL=300000, FLIGHT_MS=8000;
function createDragonClock(start=0){let mode='day-rest',next=start+DAY_INTERVAL,end=0,wasNight=false;
 return {tick(now,night,active=true){
  if(night){mode='night-sleep';wasNight=true;end=0;next=now+DAY_INTERVAL;return mode}
  if(wasNight){wasNight=false;mode='day-rest';next=now+DAY_INTERVAL;end=0}
  if(mode==='flight'&&now>=end){mode='day-rest';end=0}
  if(!active){if(mode==='flight'){mode='day-rest';end=0}return mode}
  if(mode==='day-rest'&&now>=next){mode='flight';end=now+FLIGHT_MS;next=now+DAY_INTERVAL}
  return mode},snapshot(){return {mode,next,end,interval:DAY_INTERVAL,flightMs:FLIGHT_MS}}}
}
if(typeof module!=='undefined'&&module.exports){module.exports={createDragonClock,DAY_INTERVAL,FLIGHT_MS};return}
const world=document.getElementById('world'),view=document.getElementById('view');if(!world||!view)return;
const W=1402,H=1122,asset='assets/city-motion/',clock=createDragonClock(performance.now()),reduce=matchMedia('(prefers-reduced-motion: reduce)');
const layer=document.createElement('div');layer.id='cityMotionLayer';layer.setAttribute('aria-hidden','true');world.insertBefore(layer,document.getElementById('nightShade'));
function rect(el,r){el.style.left=(r[0]/W*100)+'%';el.style.top=(r[1]/H*100)+'%';el.style.width=(r[2]/W*100)+'%';el.style.height=(r[3]/H*100)+'%'}
function sprite(id,r,src){const im=document.createElement('img');im.id=id;im.className='city-motion-sprite';im.alt='';im.draggable=false;im.decoding='async';rect(im,r);if(src)im.src=asset+src+'?v=69';layer.append(im);return im}
const restDay=[456,361,92,49],restNight=[456,364.5,92,45.5],rest=sprite('spiritDragonRest',restDay,'dragon-day-rest.png'),flight=sprite('spiritDragonFlight',[386,310,225,122.34]);flight.hidden=true;
const saint=sprite('spiritSaint',[497.418,447.093,72.115,59.011],'saint-idle-30fps.webp');
const fox=sprite('spiritFox',[468.933,486.313,136.298,109.746],'fox-4direction-run-jump-rest.webp');
const maple=sprite('spiritMaple',[386,441.336,90.865,120.901],'pink-maple-falling-leaves.webp');
const leaf=sprite('eggRoofSprout',[104,583,211,114],'roof-leaf-wind.webp');
const flightPath=asset+'dragon-rig-30fps.webp?v=69';let flightBlob=null,loading=null,url=null,visual='day-rest',generation=0;
function preload(){if(flightBlob)return Promise.resolve(flightBlob);if(!loading)loading=fetch(flightPath).then(r=>{if(!r.ok)throw Error('dragon asset '+r.status);return r.blob()}).then(b=>flightBlob=b).catch(()=>null).finally(()=>loading=null);return loading}
if('requestIdleCallback'in g)g.requestIdleCallback(preload,{timeout:5000});else setTimeout(preload,1300);
function cancelFlight(){generation++;flight.hidden=true;flight.classList.remove('flying');flight.removeAttribute('src');if(url){URL.revokeObjectURL(url);url=null}}
function showRest(night){cancelFlight();rect(rest,night?restNight:restDay);rest.src=asset+(night?'dragon-night-sleep.png':'dragon-day-rest.png')+'?v=69';rest.hidden=false;rest.classList.toggle('sleeping',night);rest.classList.remove('taking-off')}
async function showFlight(){const token=++generation;rest.classList.add('taking-off');const blob=await preload();if(token!==generation||visual!=='flight')return;if(url)URL.revokeObjectURL(url);url=blob?URL.createObjectURL(blob):null;flight.src=url||flightPath;flight.hidden=false;flight.classList.add('flying');rest.hidden=true;rest.classList.remove('taking-off')}
let active=true;const sceneActive=()=>!document.hidden&&!g.Journey?.isFighting()&&document.body.dataset.journey!=='open';
function sync(){const now=performance.now(),night=world.classList.contains('night');active=sceneActive();layer.style.visibility=active?'visible':'hidden';maple.hidden=night;const m=clock.tick(now,night,active);world.dataset.dragonMode=m;world.dataset.dragonNextFlight=String(Math.round(clock.snapshot().next));if(m!==visual){visual=m;if(m==='flight'){showFlight()}else showRest(m==='night-sleep')}}
new MutationObserver(sync).observe(world,{attributes:true,attributeFilter:['class']});document.addEventListener('visibilitychange',sync);setInterval(sync,200);sync();
// Separate lightweight canvas: occasional pink maple leaves travel downwind from trees around city.
const fall=document.createElement('canvas');fall.id='cityMapleAmbient';fall.width=701;fall.height=561;layer.append(fall);const c=fall.getContext('2d');
const points=[[122,45],[363,67],[1245,48],[45,369],[44,566],[339,689],[1360,380],[1310,600],[1330,942],[70,1050],[770,864],[960,643]];
let flakes=[],last=0,nextSpawn=performance.now()+1200;
function mapleShape(ctx,size,col){ctx.beginPath();ctx.moveTo(0,size*.92);ctx.lineTo(-size*.13,size*.28);ctx.lineTo(-size*.57,size*.47);ctx.lineTo(-size*.48,size*.03);ctx.lineTo(-size*.94,-size*.21);ctx.lineTo(-size*.35,-size*.27);ctx.lineTo(-size*.52,-size*.78);ctx.lineTo(-size*.14,-size*.53);ctx.lineTo(0,-size);ctx.lineTo(size*.21,-size*.48);ctx.lineTo(size*.62,-size*.77);ctx.lineTo(size*.47,-size*.12);ctx.lineTo(size*.95,-size*.12);ctx.lineTo(size*.48,size*.2);ctx.lineTo(size*.63,size*.47);ctx.lineTo(size*.11,size*.3);ctx.closePath();ctx.fillStyle=col;ctx.fill();ctx.strokeStyle='#af7764';ctx.lineWidth=.6;ctx.stroke();ctx.beginPath();ctx.moveTo(0,size*.75);ctx.lineTo(0,-size*.66);ctx.stroke()}
function frame(now){requestAnimationFrame(frame);if(!c||!active||reduce.matches)return;if(world.classList.contains("night")){if(flakes.length){flakes=[];c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,fall.width,fall.height)}nextSpawn=now+1500;last=now;return}if(now-last<32)return;const dt=last?Math.min(.12,(now-last)/1000):.033;last=now;if(now>nextSpawn&&flakes.length<7){const o=Math.random()<.28?[40+Math.random()*(W-80),18+Math.random()*H*.25]:points[Math.floor(Math.random()*points.length)];flakes.push({x:o[0]+(Math.random()-.5)*45,y:o[1]+8,a:0,life:4.1+Math.random()*2.7,size:4.8+Math.random()*2.2,phase:Math.random()*6.28,dx:11+Math.random()*11});nextSpawn=now+1800+Math.random()*2200}
 c.setTransform(.5,0,0,.5,0,0);c.clearRect(0,0,W,H);flakes=flakes.filter(v=>(v.a+=dt)<v.life);for(const v of flakes){v.x+=(v.dx+Math.sin(v.a*2+v.phase)*10)*dt;v.y+=(13+v.a*3+Math.sin(v.a*2.7)*5)*dt;c.save();c.translate(v.x,v.y);c.rotate(.7*v.a+Math.sin(v.a*2+v.phase)*.6);c.scale(.35+.65*Math.abs(Math.sin(v.a*1.8+v.phase)),1);c.globalAlpha=Math.min(1,v.a/.3,(v.life-v.a)/.7)*.85;mapleShape(c,v.size,'#e8a095');c.restore()}}
requestAnimationFrame(frame);
// Hidden hotspot inside the true pavilion silhouette; no visible board or text.
const shop=document.createElement('button');shop.type='button';shop.id='spiritShopHotspot';shop.className='spirit-shop-hotspot';rect(shop,[428,368,183,195]);shop.setAttribute('aria-label','守护灵阁');world.append(shop);
const lang=()=>document.querySelector('#lang')?.value||localStorage.getItem('city-lang')||'zh';
const words={zh:['守护灵阁','圣族店员正在照看小灵兽。守护灵出售与兑换规则将在下一阶段开放。','返回主城'],en:['Guardian Spirit Pavilion','The sacred shopkeeper is caring for the spirits. Purchase and exchange rules will open in a later update.','Back to city'],ja:['守護霊の館','聖族の店員が霊獣をお世話しています。販売・交換は今後解放します。','街へ戻る'],ko:['수호령 상점','성족 점원이 수호령을 돌보고 있습니다. 판매·교환은 추후 열립니다.','마을로 돌아가기']};
const dlg=document.createElement('dialog');dlg.id='spiritShopDialog';dlg.innerHTML='<h2 id="spiritShopTitle"></h2><div class="spiritShopIllustration"><img src="'+asset+'dragon-day-rest.png?v=69" alt=""></div><p id="spiritShopText"></p><button id="spiritShopClose" type="button"></button>';document.body.append(dlg);document.getElementById('spiritShopClose').onclick=()=>dlg.close();
function openShop(){const w=words[lang()]||words.zh;document.getElementById('spiritShopTitle').textContent=w[0];document.getElementById('spiritShopText').textContent=w[1];document.getElementById('spiritShopClose').textContent=w[2];if(!dlg.open)dlg.showModal()}
let drag=null,moved=false;shop.addEventListener('pointerdown',e=>{moved=false;if(e.pointerType==='mouse'){drag={x:e.clientX,start:view.scrollLeft,id:e.pointerId};shop.setPointerCapture(e.pointerId)}});
shop.addEventListener('pointermove',e=>{if(drag?.id===e.pointerId&&Math.abs(e.clientX-drag.x)>5){moved=true;view.scrollLeft=drag.start-(e.clientX-drag.x)}});
shop.addEventListener('pointerup',()=>drag=null);shop.addEventListener('pointercancel',()=>{moved=true;drag=null});shop.addEventListener('click',e=>{if(!moved)openShop();moved=false});
document.getElementById('lang')?.addEventListener('change',()=>shop.setAttribute('aria-label',(words[lang()]||words.zh)[0]));
const glow=document.createElement('div');glow.id='spiritNightGlow';rect(glow,[440,445,169,117]);world.append(glow);
g.CitySceneMotion={snapshot:()=>clock.snapshot()};
})(typeof window==='undefined'?globalThis:window);



/* Equipment stall: map-specific clerk uses the approved Fire & Rock #90 illustration. */
(function(){
'use strict';const world=document.getElementById('world'),view=document.getElementById('view'),layer=document.getElementById('cityMotionLayer');if(!world||!view||!layer)return;
const languages={zh:['装备店','熔甲兽','火岩系萌兽店员','装备与价格规则尚未开放。','返回主城'],en:['Equipment Shop','Lava Armor','Fire & Rock shopkeeper','Equipment inventory and purchase rules will open later.','Back to city'],ja:['装備店','溶甲獣','火岩族の店員','装備と購入ルールは今後開放します。','街へ戻る'],ko:['장비 상점','용암갑옷수','불꽃 바위 종족 점원','장비 및 구매 규칙은 추후 개방됩니다.','마을로 돌아가기']};
const lang=()=>document.getElementById('lang')?.value||localStorage.getItem('city-lang')||'zh',words=()=>languages[lang()]||languages.zh;
function position(el,x,y,w,h){el.style.left=x/1402*100+'%';el.style.top=y/1122*100+'%';el.style.width=w/1402*100+'%';el.style.height=h/1122*100+'%'}
const clerk=document.createElement('div');clerk.id='equipmentClerk';clerk.setAttribute('aria-hidden','true');position(clerk,877,560,59,48);const portrait=document.createElement('img');portrait.src='assets/portraits/90.png?v=69';portrait.alt='';portrait.draggable=false;clerk.append(portrait);layer.append(clerk);
const shop=document.createElement('button');shop.type='button';shop.id='equipmentShopHotspot';shop.setAttribute('aria-label',words()[0]);position(shop,826,495,174,181);world.append(shop);
const dlg=document.createElement('dialog');dlg.id='equipmentShopDialog';dlg.className='city-shop-dialog';dlg.innerHTML='<h2></h2><div class="equipmentShopPortrait"><img src="assets/portraits/90.png?v=69" alt=""><strong></strong><small></small></div><p></p><button type="button"></button>';document.body.append(dlg);
const cls=dlg.querySelector('button');cls.onclick=()=>dlg.close();
function open(){const w=words();dlg.querySelector('h2').textContent=w[0];dlg.querySelector('strong').textContent=w[1];dlg.querySelector('small').textContent=w[2];dlg.querySelector('p').textContent=w[3];cls.textContent=w[4];if(!dlg.open)dlg.showModal()}
let drag=null,moved=false;shop.addEventListener('pointerdown',e=>{moved=false;if(e.pointerType==='mouse'){drag={id:e.pointerId,x:e.clientX,start:view.scrollLeft};shop.setPointerCapture(e.pointerId)}});
shop.addEventListener('pointermove',e=>{if(drag?.id===e.pointerId&&Math.abs(e.clientX-drag.x)>5){moved=true;view.scrollLeft=drag.start-(e.clientX-drag.x)}});
shop.addEventListener('pointerup',()=>drag=null);shop.addEventListener('pointercancel',()=>{drag=null;moved=true});shop.addEventListener('click',()=>{if(!moved)open();moved=false});
document.getElementById('lang')?.addEventListener('change',()=>shop.setAttribute('aria-label',words()[0]));
})();
