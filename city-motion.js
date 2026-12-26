
(function(g){'use strict';
// The approved 240-frame WebP already repeats its full eight-second orbit endlessly.
// Keep it mounted while the daytime city is visible; do not replace the source on each loop.
const FLIGHT_MS=8000, DAY_INTERVAL=FLIGHT_MS;
function createDragonClock(start=0){let mode='day-rest',next=start,end=0;
 return {tick(now,night,active=true){
  if(night){mode='night-sleep';end=0;next=now;return mode}
  if(!active){mode='day-rest';end=0;next=now;return mode}
  if(mode!=='flight'){mode='flight';end=now+FLIGHT_MS}
  else if(now>=end){end+=FLIGHT_MS*(Math.floor((now-end)/FLIGHT_MS)+1)}
  next=end;
  return mode},snapshot(){return {mode,next,end,interval:DAY_INTERVAL,flightMs:FLIGHT_MS,continuousDay:true}}}
}
if(typeof module!=='undefined'&&module.exports){module.exports={createDragonClock,DAY_INTERVAL,FLIGHT_MS};return}
const world=document.getElementById('world'),view=document.getElementById('view');if(!world||!view)return;
const W=1402,H=1122,asset='assets/city-motion/',reduce=matchMedia('(prefers-reduced-motion: reduce)');
const layer=document.createElement('div');layer.id='cityMotionLayer';layer.setAttribute('aria-hidden','true');world.insertBefore(layer,document.getElementById('nightShade'));
function rect(el,r){el.style.left=(r[0]/W*100)+'%';el.style.top=(r[1]/H*100)+'%';el.style.width=(r[2]/W*100)+'%';el.style.height=(r[3]/H*100)+'%'}
function sprite(id,r,src){const im=document.createElement('img');im.id=id;im.className='city-motion-sprite';im.alt='';im.draggable=false;im.decoding='async';rect(im,r);if(src)im.dataset.deferredSrc=asset+src+'?v=69';layer.append(im);return im}
const fox=sprite('spiritFox',[468.933,486.313,136.298,109.746],'fox-4direction-run-jump-rest.webp');
const maple=sprite('spiritMaple',[386,441.336,90.865,120.901],'pink-maple-falling-leaves.webp');
const leaf=sprite('eggRoofSprout',[104,583,211,114],'roof-leaf-wind.webp');
let baseReady=false,overlayIndex=0,overlayTimer=0;const overlaySprites=[leaf,fox,maple];
function queueOverlay(){if(overlayTimer||overlayIndex>=overlaySprites.length||!baseReady||!sceneActive())return;overlayTimer=setTimeout(()=>{overlayTimer=0;if(!sceneActive())return;while(overlayIndex<overlaySprites.length){const im=overlaySprites[overlayIndex++];if(im===maple&&world.classList.contains('night'))continue;if(!im.getAttribute('src'))im.src=im.dataset.deferredSrc;break}if(overlayIndex<overlaySprites.length)queueOverlay()},180)}
const land=document.getElementById('land');function baseLoaded(){if(baseReady)return;baseReady=true;sync();queueOverlay()}
let active=false,motionRAF=0;const nativeRemember=new Set(),cityApp=document.getElementById('app');
const sceneActive=()=>!document.hidden&&cityApp?.style.visibility!=='hidden'&&!view.hidden&&(g.BattleNav?.isCityOpen()||!g.Journey?.isFighting()&&document.body.dataset.journey!=='open');
function suspendSprites(){if(overlayTimer)clearTimeout(overlayTimer);overlayTimer=0;for(const im of overlaySprites)if(im.getAttribute('src')){nativeRemember.add(im);im.removeAttribute('src')}}
function restoreSprites(night){for(const im of nativeRemember){if(im===maple&&night)continue;if(!im.getAttribute('src'))im.src=im.dataset.deferredSrc}if(night&&maple.getAttribute('src')){nativeRemember.add(maple);maple.removeAttribute('src')}}

function sync(){const now=performance.now(),night=world.classList.contains('night'),was=active;active=baseReady&&sceneActive();layer.style.visibility=active?'visible':'hidden';maple.hidden=night;
 if(!active){if(was)suspendSprites();if(motionRAF)cancelAnimationFrame(motionRAF);motionRAF=0;if(fall.width!==1){fall.width=1;fall.height=1;flakes=[];last=0}return}
 if(fall.width!==701){fall.width=701;fall.height=561;last=0;nextSpawn=now+1200}
 restoreSprites(night);if(!night&&overlayIndex===overlaySprites.length&&!maple.getAttribute('src'))maple.src=maple.dataset.deferredSrc;queueOverlay();
 if(!motionRAF&&!reduce.matches)motionRAF=requestAnimationFrame(frame);
}
// Scene events are installed after the maple canvas and scheduler are initialized.
// Separate lightweight canvas: occasional pink maple leaves travel downwind from trees around city.
const fall=document.createElement('canvas');fall.id='cityMapleAmbient';fall.width=701;fall.height=561;layer.append(fall);const c=fall.getContext('2d');
const points=[[122,45],[363,67],[1245,48],[45,369],[44,566],[339,689],[1360,380],[1310,600],[1330,942],[70,1050],[770,864],[960,643]];
let flakes=[],last=0,nextSpawn=performance.now()+1200;
function mapleShape(ctx,size,col){ctx.beginPath();ctx.moveTo(0,size*.92);ctx.lineTo(-size*.13,size*.28);ctx.lineTo(-size*.57,size*.47);ctx.lineTo(-size*.48,size*.03);ctx.lineTo(-size*.94,-size*.21);ctx.lineTo(-size*.35,-size*.27);ctx.lineTo(-size*.52,-size*.78);ctx.lineTo(-size*.14,-size*.53);ctx.lineTo(0,-size);ctx.lineTo(size*.21,-size*.48);ctx.lineTo(size*.62,-size*.77);ctx.lineTo(size*.47,-size*.12);ctx.lineTo(size*.95,-size*.12);ctx.lineTo(size*.48,size*.2);ctx.lineTo(size*.63,size*.47);ctx.lineTo(size*.11,size*.3);ctx.closePath();ctx.fillStyle=col;ctx.fill();ctx.strokeStyle='#af7764';ctx.lineWidth=.6;ctx.stroke();ctx.beginPath();ctx.moveTo(0,size*.75);ctx.lineTo(0,-size*.66);ctx.stroke()}
function frame(now){motionRAF=0;if(!c||!active||!sceneActive()||reduce.matches)return;motionRAF=requestAnimationFrame(frame);if(world.classList.contains("night")){if(flakes.length){flakes=[];c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,fall.width,fall.height)}nextSpawn=now+1500;last=now;return}if(now-last<32)return;const dt=last?Math.min(.12,(now-last)/1000):.033;last=now;if(now>nextSpawn&&flakes.length<7){const o=Math.random()<.28?[40+Math.random()*(W-80),18+Math.random()*H*.25]:points[Math.floor(Math.random()*points.length)];flakes.push({x:o[0]+(Math.random()-.5)*45,y:o[1]+8,a:0,life:4.1+Math.random()*2.7,size:4.8+Math.random()*2.2,phase:Math.random()*6.28,dx:11+Math.random()*11});nextSpawn=now+1800+Math.random()*2200}
 c.setTransform(.5,0,0,.5,0,0);c.clearRect(0,0,W,H);flakes=flakes.filter(v=>(v.a+=dt)<v.life);for(const v of flakes){v.x+=(v.dx+Math.sin(v.a*2+v.phase)*10)*dt;v.y+=(13+v.a*3+Math.sin(v.a*2.7)*5)*dt;c.save();c.translate(v.x,v.y);c.rotate(.7*v.a+Math.sin(v.a*2+v.phase)*.6);c.scale(.35+.65*Math.abs(Math.sin(v.a*1.8+v.phase)),1);c.globalAlpha=Math.min(1,v.a/.3,(v.life-v.a)/.7)*.85;mapleShape(c,v.size,'#e8a095');c.restore()}}
const cityMotionObserver=new MutationObserver(sync);cityMotionObserver.observe(world,{attributes:true,attributeFilter:['class']});cityMotionObserver.observe(document.body,{attributes:true,attributeFilter:['data-journey','data-battle-browse']});if(cityApp)cityMotionObserver.observe(cityApp,{attributes:true,attributeFilter:['style','inert']});cityMotionObserver.observe(view,{attributes:true,attributeFilter:['hidden']});document.addEventListener('visibilitychange',sync);g.addEventListener('battlecityvisibility',sync);g.addEventListener('pagehide',()=>{if(motionRAF)cancelAnimationFrame(motionRAF);motionRAF=0;});g.addEventListener('pageshow',sync);reduce.addEventListener?.('change',sync);if(land?.complete&&land.naturalWidth)baseLoaded();else{land?.addEventListener('load',baseLoaded,{once:true});land?.addEventListener('error',baseLoaded,{once:true})}sync();
// Retired collectible pavilion: no storefront or previews unless explicitly re-enabled.
if(g.CityState?.FEATURES?.guardians===true){
const shop=document.createElement('button');shop.type='button';shop.id='spiritShopHotspot';shop.className='spirit-shop-hotspot';rect(shop,[428,368,183,195]);shop.setAttribute('aria-label','守护灵阁');world.append(shop);
const lang=()=>document.querySelector('#lang')?.value||localStorage.getItem('city-lang')||'zh';
const words={
 zh:{title:'守护灵阁',notice:'圣族店员照看着这些小灵兽。守护灵为独立收藏，不参与战斗（测试金币价）。',close:'返回主城',back:'返回列表',owned:'已拥有',coins:'金币',buy:'领养',preview:'演示动作',idle:'待机动作',drag:'左右拖动或方向键查看四视图',poor:'金币不足',done:'守护灵已收入背包',types:{forest:'森林系',water:'水泽系',fire:'火岩系',sky:'天空系',fantasy:'奇幻系'},view:{front:'正面',back:'背面',left:'左侧',right:'右侧'}},
 en:{title:'Guardian Spirit Pavilion',notice:'The sacred shopkeeper cares for these collectible companions. They do not enter battles. Trial coin prices.',close:'Back to city',back:'Back to list',owned:'Owned',coins:'Gold',buy:'Adopt',preview:'Show motion',idle:'Idle motion',drag:'Drag horizontally or use arrow keys to rotate',poor:'Not enough gold',done:'Guardian added to backpack',types:{forest:'Forest',water:'Water',fire:'Fire & Rock',sky:'Sky',fantasy:'Fantasy'},view:{front:'Front',back:'Back',left:'Left',right:'Right'}},
 ja:{title:'守護霊の館',notice:'聖族の店員が小さな守護霊を世話しています。戦闘には参加しない収集用です。テスト価格。',close:'街へ戻る',back:'一覧へ',owned:'所有済み',coins:'ゴールド',buy:'迎える',preview:'動作を見る',idle:'待機動作',drag:'左右ドラッグまたは矢印キーで回転',poor:'ゴールド不足',done:'守護霊をバッグに追加しました',types:{forest:'森林',water:'水辺',fire:'火岩',sky:'天空',fantasy:'幻想'},view:{front:'正面',back:'背面',left:'左',right:'右'}},
 ko:{title:'수호령 상점',notice:'성족 점원이 작은 수호령을 돌봅니다. 전투에 참가하지 않는 수집용 동료입니다. 시험 가격.',close:'마을로 돌아가기',back:'목록으로',owned:'보유 중',coins:'골드',buy:'입양',preview:'동작 보기',idle:'대기 동작',drag:'좌우 드래그 또는 방향키로 회전',poor:'골드 부족',done:'수호령을 가방에 넣었습니다',types:{forest:'숲',water:'물',fire:'불바위',sky:'하늘',fantasy:'환상'},view:{front:'정면',back:'후면',left:'왼쪽',right:'오른쪽'}}
};
const gw=()=>words[lang()]||words.zh,sd=()=>typeof data!=='undefined'?data:null,guardianGame=()=>g.CityState;
const dlg=document.createElement('dialog');dlg.id='spiritShopDialog';dlg.setAttribute('aria-labelledby','spiritShopTitle');
dlg.innerHTML='<header class="guardian-head"><img alt=""><div><h2 id="spiritShopTitle"></h2><p id="spiritShopText"></p></div><button type="button" id="guardianCloseX" aria-label="Close">×</button></header><div id="guardianWallet"></div><div id="guardianGrid"></div><section id="guardianDetail" hidden><button type="button" id="guardianBack"></button><div id="guardianArt" tabindex="0" role="group"><img id="guardianArtImage" alt="" draggable="false"></div><h3 id="guardianName"></h3><div id="guardianTribe"></div><div id="guardianActions"><button id="guardianAnimate" type="button"></button><b id="guardianOwned"></b><button id="guardianBuy" type="button"></button></div></section><div id="guardianMessage" role="status"></div><button id="spiritShopClose" type="button"></button>';
document.body.append(dlg);
const sq=id=>document.getElementById(id),st=(id,value)=>{sq(id).textContent=value},angles=['front','right','back','left'];
let guardianSelected=null,guardianAngle='front',guardianMotion=false,guardianBag=false,guardianDrag=null;
const guardianArt=(id,file)=>'assets/guardians/'+id+'/'+file+'?v=74-guardians-compressed116';
function guardianWallet(){const s=sd();if(s)st('guardianWallet','✦ '+s.coins+' '+gw().coins)}
function guardianGrid(){
 const game=guardianGame(),s=sd(),w=gw();if(!game?.GUARDIANS||!s)return;
 guardianSelected=null;sq('guardianDetail').hidden=true;sq('guardianGrid').hidden=false;sq('guardianArtImage').removeAttribute('src');
 sq('guardianGrid').replaceChildren(...game.GUARDIANS.map(def=>{
  const b=document.createElement('button');b.type='button';b.className='guardian-tile';b.dataset.guardian=def.id;b.dataset.tribe=def.tribe;
  const im=document.createElement('img');im.src=guardianArt(def.id,'source.png');im.alt='';im.draggable=false;im.loading='lazy';
  const name=document.createElement('strong');name.textContent=game.guardianName(def.id,lang());
  const typ=document.createElement('small');typ.textContent=w.types[def.tribe];
  const price=document.createElement('b');price.textContent=game.guardianCount(s,def.id)>0?'✓ '+w.owned:'✦ '+def.price;
  b.append(im,name,typ,price);b.onclick=()=>guardianDetail(def.id);return b;
 }));
 guardianWallet();
}
function guardianDetail(id){
 const game=guardianGame(),def=game.guardianById(id);if(!def)return;
 guardianSelected=id;guardianAngle='front';guardianMotion=false;window.NewNotices?.read('item','spirits:'+id);
 sq('guardianGrid').hidden=true;sq('guardianDetail').hidden=false;sq('guardianBack').hidden=guardianBag;
 st('guardianBack','‹ '+gw().back);st('guardianMessage','');
 for(const angle of angles){const pre=new Image();pre.src=guardianArt(id,angle+'.png')}
 renderGuardianDetail();
}
function renderGuardianDetail(){
 const game=guardianGame(),s=sd(),def=game.guardianById(guardianSelected),w=gw();if(!def||!s)return;
 const panel=sq('guardianArt'),im=sq('guardianArtImage'),side=guardianAngle==='left'||guardianAngle==='right';
 panel.dataset.view=guardianAngle;panel.dataset.motion=guardianMotion?'active':'idle';panel.dataset.tribe=def.tribe;
 panel.setAttribute('aria-label',w.drag+' · '+w.view[guardianAngle]);
 // Only a selected side loads its animated asset. Cards remain static and front/back use actual four-view PNG.
 const url=guardianArt(def.id,side?(guardianMotion?def.action:'idle')+'-'+guardianAngle+'.webp':guardianAngle+'.png');
 im.onerror=()=>{const fallback=guardianArt(def.id,guardianAngle+'.png');if(im.src!==new URL(fallback,location.href).href)im.src=fallback};
 if(im.src!==new URL(url,location.href).href)im.src=url;
 im.alt=game.guardianName(def.id,lang());st('guardianName',im.alt);st('guardianTribe',w.types[def.tribe]);
 st('guardianAnimate',guardianMotion?w.idle:w.preview);st('guardianOwned',game.guardianCount(s,def.id)>0?'✓ '+w.owned:'');
 const buy=sq('guardianBuy');buy.hidden=guardianBag;buy.disabled=game.guardianCount(s,def.id)>0||s.coins<def.price;buy.textContent=game.guardianCount(s,def.id)>0?w.owned:w.buy+' ✦ '+def.price;
 guardianWallet();
}
function openShop(id=null){
 const game=guardianGame(),s=sd(),w=gw();if(!game?.GUARDIANS||!s)return;
 guardianBag=typeof id==='string';st('spiritShopTitle',w.title);st('spiritShopText',guardianBag?'':w.notice);{const b=sq('spiritShopClose'),label=guardianBag?w.back:w.close;b.classList.toggle('cityReturnOrbButton',!guardianBag);if(guardianBag)b.textContent=label;else b.innerHTML='<img class="cityReturnOrbGlyph" src="assets/battle-hud/city-orb-3d.webp?v=92-3d-city-orb" alt="" draggable="false">';b.title=label;b.setAttribute('aria-label',label)};
 sq('guardianCloseX').setAttribute('aria-label',w.close);st('guardianMessage','');
 if(guardianBag)guardianDetail(id);else guardianGrid();if(!dlg.open)dlg.showModal();
}
sq('guardianBack').onclick=()=>{st('guardianMessage','');guardianGrid()};
sq('guardianAnimate').onclick=()=>{guardianMotion=!guardianMotion;if(!['left','right'].includes(guardianAngle))guardianAngle='right';renderGuardianDetail()};
sq('guardianBuy').onclick=()=>{
 if(guardianBag||!guardianSelected)return;
 const game=guardianGame(),s=sd(),w=gw();if(!game.buyGuardian(s,guardianSelected)){st('guardianMessage',w.poor);renderGuardianDetail();return}
 if(typeof save==='function')save();if(typeof header==='function')header();st('guardianMessage',w.done);renderGuardianDetail();
};
function guardianRotate(step){
 if(!guardianSelected)return;guardianAngle=angles[(angles.indexOf(guardianAngle)+step+4)%4];renderGuardianDetail();
}
const guardianPanel=sq('guardianArt');
guardianPanel.onpointerdown=e=>{if(!e.isPrimary||e.button!==0)return;guardianDrag={id:e.pointerId,last:e.clientX,total:0};guardianPanel.classList.add('is-dragging');try{guardianPanel.setPointerCapture(e.pointerId)}catch{}};
guardianPanel.onpointermove=e=>{if(guardianDrag?.id!==e.pointerId)return;guardianDrag.total+=e.clientX-guardianDrag.last;guardianDrag.last=e.clientX;while(Math.abs(guardianDrag.total)>=47){const step=guardianDrag.total>0?1:-1;guardianDrag.total-=step*47;guardianRotate(step)}};
for(const type of ['pointerup','pointercancel','lostpointercapture'])guardianPanel.addEventListener(type,e=>{if(guardianDrag?.id===e.pointerId){guardianDrag=null;guardianPanel.classList.remove('is-dragging')}});
guardianPanel.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();e.stopPropagation();guardianRotate(e.key==='ArrowRight'?1:-1)}};
guardianPanel.ondragstart=e=>e.preventDefault();
sq('guardianCloseX').onclick=sq('spiritShopClose').onclick=()=>dlg.close();
dlg.addEventListener('close',()=>{sq('guardianArtImage').removeAttribute('src');guardianSelected=null;guardianDrag=null;guardianPanel.classList.remove('is-dragging')});
window.addEventListener('keydown',e=>{if(dlg.open&&e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();dlg.close()}},true);
g.GuardianShop={openStore:()=>openShop(),openInventoryDetail:id=>{if(guardianGame()?.guardianCount(sd(),id)>0)openShop(id)}};
let drag=null,moved=false;shop.addEventListener('pointerdown',e=>{moved=false;if(e.pointerType==='mouse'){drag={x:e.clientX,start:view.scrollLeft,id:e.pointerId};shop.setPointerCapture(e.pointerId)}});
shop.addEventListener('pointermove',e=>{if(drag?.id===e.pointerId&&Math.abs(e.clientX-drag.x)>5){moved=true;view.scrollLeft=drag.start-(e.clientX-drag.x)}});
shop.addEventListener('pointerup',()=>drag=null);shop.addEventListener('pointercancel',()=>{moved=true;drag=null});shop.addEventListener('click',e=>{if(!moved)openShop();moved=false});
document.getElementById('lang')?.addEventListener('change',()=>shop.setAttribute('aria-label',gw().title));
}else g.GuardianShop=Object.freeze({openStore:()=>false,openInventoryDetail:()=>false});
const glow=document.createElement('div');glow.id='spiritNightGlow';rect(glow,[440,445,169,117]);world.append(glow);
g.CitySceneMotion={snapshot:()=>({mode:'retired'})};
})(typeof window==='undefined'?globalThis:window);



/* Equipment stall: map-specific clerk uses the approved Fire & Rock #90 illustration. */
(function(){
'use strict';const world=document.getElementById('world'),view=document.getElementById('view'),layer=document.getElementById('cityMotionLayer');if(!world||!view||!layer)return;

const weaponShopWords={
 zh:{title:'装备店',bag:'武器背包',clerk:'熔甲兽 · 火岩系店员',all:'所有种族',owned:'已拥有',shopOnly:'普通·精英·传说武器',price:'试用价格',coin:'星叶',bagCount:'件武器',unique:'种',exclusive:'专属',itemCount:'拥有',browse:'查看',back:'返回列表',close:'返回主城',buy:'购买',bought:'已购买，放入背包',poor:'星叶不足',limit:'背包数量已达上限',empty:'暂未获得符合条件的武器。',inventoryEmpty:'背包中暂无武器。可在装备店购买，或通过挂机探索获得。',tribes:['森林族','水泽族','火岩族','天空族','奇幻族'],roles:['盾牌','近战武器','法杖','弓箭'],views:['正面','背面','左侧','右侧'],grades:['普通','精英','传说'],orig:'原图',notice:'武器仅限所属种族使用 · 战斗装备效果后续开放',inventoryNotice:'只展示已获得武器；目前可查看，装备与战斗加成后续开放。'},
 en:{title:'Equipment Shop',bag:'Weapon Bag',clerk:'Lava Armor · Fire & Rock shopkeeper',all:'All tribes',owned:'Owned',shopOnly:'Common · Elite · Legendary weapons',price:'Trial price',coin:'Leaves',bagCount:'weapons',unique:'types',exclusive:' exclusive',itemCount:'Owned',browse:'View',back:'Back to list',close:'Back to city',buy:'Buy',bought:'Purchased and placed in your bag',poor:'Not enough Leaves',limit:'Inventory limit reached',empty:'No obtained weapons match this filter.',inventoryEmpty:'Your bag is empty. Buy weapons at the equipment shop or find them during idle exploration.',tribes:['Forest','Water','Fire & Rock','Sky','Fantasy'],roles:['Shield','Melee','Staff','Bow'],views:['Front','Back','Left','Right'],grades:['Common','Elite','Legendary'],orig:'Original',notice:'Each weapon is exclusive to its tribe · Battle effects open later',inventoryNotice:'Only acquired weapons are shown. Equip and battle effects open later.'},
 ja:{title:'装備店',bag:'武器バッグ',clerk:'溶甲獣 · 火岩族の店員',all:'全種族',owned:'所持',shopOnly:'普通・精鋭・伝説武器',price:'試用価格',coin:'星葉',bagCount:'個',unique:'種類',exclusive:'専用',itemCount:'所持',browse:'見る',back:'一覧へ',close:'街へ戻る',buy:'購入',bought:'購入してバッグに収納しました',poor:'星葉不足',limit:'バッグの上限に達しました',empty:'条件に合う武器はありません。',inventoryEmpty:'バッグは空です。装備店で購入するか、放置探索で入手できます。',tribes:['森族','水族','火岩族','空族','幻族'],roles:['盾','近接武器','杖','弓'],views:['正面','背面','左側','右側'],grades:['普通','精鋭','伝説'],orig:'原画',notice:'武器は各種族専用 · 装備効果は今後解放',inventoryNotice:'入手済みの武器のみ表示。装備と戦闘効果は今後解放します。'},
 ko:{title:'장비 상점',bag:'무기 가방',clerk:'용암갑옷수 · 불꽃 바위 종족 점원',all:'전체 종족',owned:'보유',shopOnly:'일반·정예·전설 무기',price:'체험 가격',coin:'별잎',bagCount:'개 무기',unique:'종류',exclusive:' 전용',itemCount:'보유',browse:'보기',back:'목록',close:'마을로 돌아가기',buy:'구매',bought:'구매하여 가방에 넣었습니다',poor:'별잎 부족',limit:'가방 수량 한도',empty:'조건에 맞는 무기가 없습니다.',inventoryEmpty:'가방이 비었습니다. 장비 상점에서 구입하거나 자동 탐험에서 획득하세요.',tribes:['숲 종족','물 종족','불과 돌 종족','하늘 종족','환상 종족'],roles:['방패','근접 무기','지팡이','활'],views:['정면','후면','왼쪽','오른쪽'],grades:['일반','정예','전설'],orig:'원본',notice:'무기는 각 종족 전용 · 전투 효과 추후 개방',inventoryNotice:'획득한 무기만 표시합니다. 장착과 전투 효과는 추후 개방합니다.'}
};
const game=window.CityState;
const language=()=>document.getElementById('lang')?.value||localStorage.getItem('city-lang')||'zh',words=()=>weaponShopWords[language()]||weaponShopWords.zh;

const bagWords={
 zh:{title:'我的背包',notice:'已获得的物品与货币都存放在这里。孵化中的萌蛋单独计数。',coins:'金币（星叶）',points:'兑换积分',special:'特殊积分',categories:['武器','宝石','萌蛋','守护灵','强化材料','任务道具'],empty:'此分类暂无已获得物品。',coming:'相关获取与使用功能后续开放。',available:'背包中',incubating:'孵化中',ready:'孵化完成',incubation:'孵化状态 · 不计入背包数量',unit:'件',min:'分钟',none:'暂无孵化中的萌蛋'},
 en:{title:'My Backpack',notice:'Your acquired items and currencies are stored here. Incubating eggs are counted separately.',coins:'Gold (Leaves)',points:'Exchange points',special:'Special points',categories:['Weapons','Gems','Eggs','Guardian spirits','Upgrade materials','Quest items'],empty:'No acquired items in this category yet.',coming:'Acquisition and use open later.',available:'In bag',incubating:'Incubating',ready:'Ready to hatch',incubation:'Incubation · Not counted in bag',unit:'items',min:'min',none:'No eggs incubating'},
 ja:{title:'マイバッグ',notice:'入手したアイテムと通貨です。孵化中の卵は別に表示します。',coins:'ゴールド（星葉）',points:'交換点',special:'特別点',categories:['武器','宝石','卵','守護霊','強化素材','任務アイテム'],empty:'この種類の入手済みアイテムはありません。',coming:'入手・使用は今後解放します。',available:'所持',incubating:'孵化中',ready:'孵化準備完了',incubation:'孵化ステータス · 所持数に含みません',unit:'個',min:'分',none:'孵化中の卵はありません'},
 ko:{title:'내 가방',notice:'획득한 아이템과 화폐입니다. 부화 중인 알은 별도로 계산합니다.',coins:'골드（별잎）',points:'교환 점수',special:'특별 점수',categories:['무기','보석','알','수호령','강화 재료','임무 아이템'],empty:'이 분류에 획득한 아이템이 없습니다.',coming:'획득 및 사용 기능은 추후 개방됩니다.',available:'보유',incubating:'부화 중',ready:'부화 준비 완료',incubation:'부화 상태 · 가방 수량 제외',unit:'개',min:'분',none:'부화 중인 알 없음'}
};
const COLLECTIBLE_FLAGS=window.CityState?.FEATURES||{},weaponsActive=COLLECTIBLE_FLAGS.weapons===true,guardiansActive=COLLECTIBLE_FLAGS.guardians===true,sacredActive=COLLECTIBLE_FLAGS.sacred===true;
const ALL_BAG_CATEGORIES=['weapons','gems','eggs','spirits','materials','quests'];
const BAG_CATEGORIES=ALL_BAG_CATEGORIES.filter(key=>key!=='weapons'||weaponsActive).filter(key=>key!=='spirits'||guardiansActive);
const bagDefault=weaponsActive?'weapons':'gems';
const BW=()=>bagWords[language()]||bagWords.zh;
const bagIcons={weapons:'⚔',gems:'◆',eggs:'●',spirits:'✦',materials:'▤',quests:'▧'};
const bagGemColors={ruby:'#c86648',jade:'#789b5d',pearl:'#8dbfc9',amber:'#cb9a42',amethyst:'#9679ac'};
const eggKeys=['normal','rare','legendary'];

function position(el,x,y,w,h){el.style.left=x/1402*100+'%';el.style.top=y/1122*100+'%';el.style.width=w/1402*100+'%';el.style.height=h/1122*100+'%'}
const clerk=document.createElement('div');clerk.id='equipmentClerk';clerk.setAttribute('aria-hidden','true');position(clerk,877,560,59,48);const portrait=document.createElement('img');portrait.src=(/iPhone|iPad|iPod|Android|MicroMessenger/i.test(navigator.userAgent||'')||innerWidth<700)?'assets/mobile-bootstrap/portraits/90.webp?v=118-bootstrap-v1':'assets/portraits/90.png?v=69';portrait.alt='';portrait.draggable=false;clerk.append(portrait);layer.append(clerk);
const shop=document.createElement('button');shop.type='button';shop.id='equipmentShopHotspot';shop.setAttribute('aria-label',words().title);position(shop,826,495,174,181);if(weaponsActive)world.append(shop);
const dlg=document.createElement('dialog');dlg.id='equipmentShopDialog';dlg.className='city-shop-dialog weapon-shop';dlg.dataset.retiredCollectibles=String(!weaponsActive&&!guardiansActive);dlg.setAttribute('aria-labelledby','weaponShopTitle');
dlg.innerHTML='<header class="weapon-head"><img class="weapon-shop-clerk" src="assets/portraits/90.png?v=69" alt=""><div class="weapon-heading"><h2 id="weaponShopTitle"></h2><p id="weaponClerk"></p></div><button class="weapon-x" id="weaponShopX" type="button" aria-label="Close">×</button></header><div class="weapon-statbar"><strong id="weaponBalance"></strong><span id="weaponInventoryCount"></span></div><div id="bagWallet" hidden><div class="bag-wallet-cell gold"><span id="bagCoinsLabel"></span><b id="bagCoins"></b></div><div class="bag-wallet-cell point"><span id="bagPointsLabel"></span><b id="bagPoints"></b></div><div class="bag-wallet-cell special"><span id="bagSpecialLabel"></span><b id="bagSpecial"></b></div></div><div id="bagCategoryBar" role="group" hidden></div><p class="weapon-notice" id="weaponNotice"></p><div id="weaponListMode"><div class="weapon-filter" role="group" id="weaponTribeFilter"></div><div class="weapon-filter" role="group" id="weaponGradeFilter"></div><div class="weapon-list-label"><strong id="weaponListLabel"></strong><button id="weaponOwnedFilter" type="button" aria-pressed="false"></button></div><div id="weaponGrid"></div><p id="weaponEmpty" hidden></p></div><section id="weaponDetail" hidden><button type="button" id="weaponDetailBack"></button><div class="weapon-detail-art" tabindex="0" role="group"><img id="weaponDetailImage" alt="" draggable="false"></div><h3 id="weaponDetailTitle"></h3><p id="weaponDetailMeta"></p><div class="weapon-purchase"><span id="weaponDetailOwned"></span><button type="button" id="weaponBuy"></button></div></section><section id="bagOtherMode" hidden><h3 id="bagOtherLabel"></h3><div id="bagItems"></div><p id="bagOtherEmpty" hidden></p><section id="bagIncubation" hidden><h3 id="bagIncubationTitle"></h3><div id="bagIncubatingList"></div><p id="bagIncubationEmpty" hidden></p></section></section><div id="weaponShopMessage" role="status" aria-live="polite"></div><button type="button" id="weaponShopClose"></button>';
document.body.append(dlg);
const q=id=>document.getElementById(id),roles=game?.WEAPON_ROLES||['shield','melee','staff','bow'],grades=game?.WEAPON_GRADES||['common','elite','legendary'],tribes=game?.WEAPON_TRIBES||['forest','water','fire','sky','fantasy'];
const views=['front','back','left','right'];
const safeState=()=>typeof data!=='undefined'?data:null;
const inventoryTotal=s=>game.WEAPONS.reduce((n,w)=>n+game.weaponCount(s,w.id),0);
const inventoryTypes=s=>game.WEAPONS.filter(w=>game.weaponCount(s,w.id)>0).length;
const art=(w,angle='source')=>'assets/weapons/'+w.grade+'/'+angle+'/'+w.tribe+'-'+w.role+'.png?v='+(w.grade==='common'?'71':'77-'+w.grade);
const text=(id,value)=>{q(id).textContent=value};
const sign='✿ ';
let bagMode=false,ownedFilter=false,filter='all',gradeFilter='all',selected=null,currentView='front',signature='';

let bagCategory=bagDefault;
function inventorySignature(s){return JSON.stringify(bagMode?[s.weaponInventory,s.gems,s.eggs,s.sacredEggs,s.incubation,s.spiritInventory,s.materialInventory,s.questInventory]:s.weaponInventory||{})}
function bagWallet(){
 if(!bagMode)return;
 const s=safeState(),w=BW();if(!s)return;
 text('bagCoinsLabel',w.coins);text('bagPointsLabel',w.points);text('bagSpecialLabel',w.special);
 text('bagCoins',s.coins);text('bagPoints',s.exchangePoints);text('bagSpecial',s.specialPoints);
}
function renderBagTabs(){
 if(!bagMode)return;
 const s=safeState(),w=BW(),counts={...game.bagSummary(s).counts};if(!sacredActive)counts.eggs=eggKeys.reduce((n,k)=>n+(s.eggs?.[k]||0),0);
 q('bagCategoryBar').replaceChildren(...BAG_CATEGORIES.map((key,i)=>{
  const b=document.createElement('button');b.type='button';b.dataset.bagCategory=key;b.setAttribute('aria-pressed',String(bagCategory===key));
  const icon=document.createElement('span');icon.className='bag-tab-icon';icon.setAttribute('aria-hidden','true');icon.textContent=bagIcons[key];
  const label=document.createElement('span');label.textContent=w.categories[ALL_BAG_CATEGORIES.indexOf(key)];
  const n=document.createElement('small');n.textContent=counts[key]||0;
  b.append(icon,label,n);b.onclick=()=>{bagCategory=key;filter='all';gradeFilter='all';selected=null;status('');resetList();};return b;
 }));
}
function eggName(k){if(k==='sacred')return ({zh:'圣蛋',en:'Sacred Egg',ja:'聖なる卵',ko:'성스러운 알'})[language()]||'Sacred Egg';return (typeof eggWords!=='undefined'?eggWords[language()]?.[k]:null)||({normal:'Common egg',rare:'Elite egg',legendary:'Legendary egg'})[k]}
function renderBagCard(id,name,count,kind,extra=''){
 if((kind==='spirits'&&!guardiansActive)||(kind==='weapons'&&!weaponsActive))return null;const knownSpirit=guardiansActive&&kind==='spirits'&&game.guardianById?.(id);const tile=document.createElement(knownSpirit?'button':'div');tile.className='bag-item';tile.dataset.bagItem=id;if(kind!=='incubation'){tile.dataset.noticeItem=kind+':'+id;if(!knownSpirit){tile.tabIndex=0;tile.setAttribute('role','button')}}if(knownSpirit){tile.type='button';tile.dataset.guardian=id;tile.onclick=()=>window.GuardianShop?.openInventoryDetail(id)}
 const artBox=document.createElement('span');artBox.className='bag-item-art';
 if(kind==='eggs'||kind==='incubation'){
  artBox.classList.add('eggArt','egg-'+id);
  const im=document.createElement('img');im.src='assets/nav/egg.webp';im.alt='';im.draggable=false;artBox.append(im)
 }else if(knownSpirit){const im=document.createElement('img');im.src='assets/guardians/'+id+'/source.png?v=74-guardians-compressed116';im.alt='';im.draggable=false;artBox.append(im)}else if(kind==='gems'){
  const gem=document.createElement('span');gem.className='bag-gem-icon';gem.style.setProperty('--gem-color',bagGemColors[id]||'#9876b2');gem.textContent='◆';artBox.append(gem)
 }else if(kind==='materials'&&id===game.FORM_HEART_ID){const im=document.createElement('img');im.src=window.FormQuestUI?.heartPath||'assets/materials/form-heart.webp?v=96';im.alt='';im.draggable=false;artBox.append(im)}else{artBox.textContent=bagIcons[kind]||'✦'}
 const meta=document.createElement('div'),title=document.createElement('strong');title.textContent=name;meta.append(title);
 if(extra){const info=document.createElement('small');info.textContent=extra;meta.append(info)}
 const qn=document.createElement('b');qn.className='bag-item-quantity';qn.textContent='×'+count;tile.append(artBox,meta,qn);return tile;
}
function timeStatus(at){const w=BW();return at<=Date.now()?w.ready:w.incubating+' · '+Math.max(1,Math.ceil((at-Date.now())/60000))+' '+w.min}
function refreshIncubation(){
 if(!bagMode||bagCategory!=='eggs')return;
 const s=safeState();if(!s)return;
 for(const el of dlg.querySelectorAll('[data-bag-incubation]')){const at=s.incubation?.[el.dataset.bagIncubation];if(at)el.textContent=timeStatus(at)}
}
function renderBagItems(){
 if(!BAG_CATEGORIES.includes(bagCategory))bagCategory=bagDefault;const s=safeState(),w=BW(),root=q('bagItems'),box=q('bagIncubation'),kind=bagCategory;
 q('weaponListMode').hidden=true;q('weaponDetail').hidden=true;q('bagOtherMode').hidden=false;
 text('bagOtherLabel',w.categories[ALL_BAG_CATEGORIES.indexOf(kind)]+' · '+(kind==='eggs'&&!sacredActive?eggKeys.reduce((n,k)=>n+(s.eggs?.[k]||0),0):game.bagSummary(s).counts[kind])+' '+w.unit);
 const items=[];
 if(kind==='gems'){for(const g of game.GEMS){const count=s.gems?.[g.id]||0;if(count>0)items.push(renderBagCard(g.id,typeof T==='function'?T(g.id):g.id,count,'gems'))}}
 else if(kind==='eggs'){for(const k of eggKeys){const count=s.eggs?.[k]||0;if(count>0)items.push(renderBagCard(k,eggName(k),count,'eggs',w.available))}if(sacredActive&&s.sacredEggs>0)items.push(renderBagCard('sacred',eggName('sacred'),s.sacredEggs,'eggs',w.available))}
 else{
  const map={spirits:s.spiritInventory,materials:s.materialInventory,quests:s.questInventory}[kind]||{};
  for(const [id,count] of Object.entries(map))if(Number.isSafeInteger(count)&&count>0)items.push(renderBagCard(id,kind==='spirits'&&game.guardianById?.(id)?game.guardianName(id,language()):kind==='materials'&&id===game.FORM_HEART_ID?(window.FormQuestUI?.name()||id):id,count,kind))
 }
 root.replaceChildren(...items.filter(Boolean));
 q('bagOtherEmpty').hidden=items.length>0;
 text('bagOtherEmpty',w.empty+(['materials','quests'].includes(kind)?' '+w.coming:''));
 box.hidden=kind!=='eggs';q('bagIncubatingList').replaceChildren();
 if(kind==='eggs'){
  text('bagIncubationTitle',w.incubation);
  const incubating=eggKeys.filter(k=>Number.isFinite(s.incubation?.[k])&&s.incubation[k]>0);
  for(const k of incubating){
   const tile=renderBagCard(k,eggName(k),1,'incubation',timeStatus(s.incubation[k]));
   const status=tile.querySelector('small');status.dataset.bagIncubation=k;
   // This is a live occupied incubation slot, not another item in the backpack.
   tile.querySelector('.bag-item-quantity').hidden=true;
   q('bagIncubatingList').append(tile);
  }
  q('bagIncubationEmpty').hidden=incubating.length>0;text('bagIncubationEmpty',w.none);
 }
 signature=inventorySignature(s);bagWallet();
}

function status(message){text('weaponShopMessage',message||'')}
function updateStats(){
 const s=safeState(),w=words();if(!s)return;
 text('weaponBalance',sign+s.coins+' '+w.coin);
 text('weaponInventoryCount',inventoryTotal(s)+' '+w.bagCount+' · '+inventoryTypes(s)+' '+w.unique);bagWallet();
 if(selected){
  const def=game.weaponById(selected);if(!def)return;
  const count=game.weaponCount(s,def.id);text('weaponDetailOwned',w.itemCount+' ×'+count);
  const purchase=q('weaponBuy');purchase.hidden=bagMode||!grades.includes(def.grade)||!Number.isSafeInteger(def.price);purchase.disabled=purchase.hidden||s.coins<def.price||count>=99999;
  text('weaponBuy',w.buy+' · '+sign+def.price);
 }
}
function renderFilters(){
 const w=words(),root=q('weaponTribeFilter');
 root.replaceChildren(...['all',...tribes].map((key,i)=>{const b=document.createElement('button');b.type='button';b.dataset.tribe=key;b.textContent=i?w.tribes[i-1]:w.all;b.setAttribute('aria-pressed',String(key===filter));b.onclick=()=>{filter=key;status('');renderList();renderFilters()};return b}));
 const gr=q('weaponGradeFilter'),allGrade=({zh:'全部品质',en:'All qualities',ja:'全ランク',ko:'전체 등급'})[language()]||'All qualities';gr.replaceChildren(...['all',...grades].map((key,i)=>{const b=document.createElement('button');b.type='button';b.dataset.weaponGrade=key;b.textContent=i?w.grades[i-1]:allGrade;b.setAttribute('aria-pressed',String(key===gradeFilter));b.onclick=()=>{gradeFilter=key;status('');renderList();renderFilters()};return b}));const owned=q('weaponOwnedFilter');owned.hidden=bagMode;owned.textContent=w.owned;owned.setAttribute('aria-pressed',String(ownedFilter));
 text('weaponListLabel',bagMode?w.owned:w.shopOnly+' · '+w.price);
}
function renderList(){if(!weaponsActive)return;
 const s=safeState(),w=words();if(!s)return;
 const items=game.WEAPONS.filter(item=>(bagMode?game.weaponCount(s,item.id)>0:grades.includes(item.grade)&&Number.isSafeInteger(item.price)&&(!ownedFilter||game.weaponCount(s,item.id)>0))&&(filter==='all'||item.tribe===filter)&&(gradeFilter==='all'||item.grade===gradeFilter));
 const grid=q('weaponGrid'),scroll=grid.scrollTop;
 grid.replaceChildren(...items.map(item=>{
  const btn=document.createElement('button');btn.type='button';btn.className='weapon-tile grade-'+item.grade;btn.dataset.grade=item.grade;btn.dataset.weapon=item.id;btn.dataset.tribe=item.tribe;
  const img=document.createElement('img');img.src=art(item);img.alt='';img.draggable=false;img.loading='lazy';img.onerror=()=>{img.hidden=true;btn.classList.add('weapon-art-missing')};
  const title=document.createElement('strong');title.textContent=game.weaponName(item.id,language());
  const meta=document.createElement('small');meta.textContent=w.grades[grades.indexOf(item.grade)]+' · '+w.tribes[item.tribeIndex]+w.exclusive+' · '+w.roles[roles.indexOf(item.role)];
  const foot=document.createElement('span');foot.className='weapon-tile-foot';const count=document.createElement('span');count.textContent=w.itemCount+' ×'+game.weaponCount(s,item.id);
  const p=document.createElement('b');p.textContent=bagMode?w.browse:sign+item.price;foot.append(count,p);btn.append(img,title,meta,foot);
  btn.onclick=()=>{selected=item.id;currentView='front';status('');renderDetail();window.NewNotices?.read('item','weapons:'+item.id)};return btn;
 }));grid.scrollTop=scroll;
 q('weaponEmpty').hidden=items.length!==0;text('weaponEmpty',bagMode&&!inventoryTotal(s)?w.inventoryEmpty:w.empty);
 signature=inventorySignature(s);updateStats();
}
const artPanel=q('weaponDetail').querySelector('.weapon-detail-art'),artImage=q('weaponDetailImage');
const rotateOrder=['front','right','back','left'];
const rotateLabels={zh:'左右拖动或使用左右方向键旋转武器',en:'Drag horizontally or use the arrow keys to rotate the weapon',ja:'左右にドラッグするか矢印キーで武器を回転',ko:'좌우로 드래그하거나 방향키로 무기 회전'};
let rotationAssets=null,rotationRequest=0,rotationDrag=null;
function preloadRotation(def){
 if(rotationAssets?.id===def.id)return rotationAssets;
 const loaded={id:def.id,images:{}};
 for(const angle of [...rotateOrder,'source']){
  const image=new Image();
  const ready=new Promise(resolve=>{image.onload=()=>resolve(image.src);image.onerror=()=>resolve(null)});
  loaded.images[angle]={image,ready};image.src=art(def,angle);
 }
 rotationAssets=loaded;return loaded;
}
function paintRotation(def,animate=false,direction=1){
 const loaded=preloadRotation(def),angle=currentView,token=++rotationRequest;
 artPanel.dataset.view=angle;
 artPanel.setAttribute('aria-label',(rotateLabels[language()]||rotateLabels.zh)+' · '+words().views[views.indexOf(angle)]);
 artImage.alt=game.weaponName(def.id,language());artImage.draggable=false;
 const show=src=>{
   if(token!==rotationRequest||selected!==def.id||q('weaponDetail').hidden)return;
   if(!src){artImage.hidden=true;return}
   artImage.hidden=false;
   if(artImage.src!==src){
    artImage.src=src;
    if(animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
     artImage.getAnimations?.().forEach(a=>a.cancel());
     artImage.animate?.([{transform:'translateX('+(-direction*7)+'px) scaleX(.94)',opacity:.88},{transform:'translateX(0) scaleX(1)',opacity:1}],{duration:130,easing:'ease-out'});
    }
   }
 };
 const entry=loaded.images[angle],fallback=loaded.images.source;
 if(entry.image.complete&&entry.image.naturalWidth)show(entry.image.src);
 else entry.ready.then(src=>src?show(src):fallback.ready.then(show));
}
function rotateStep(step){
 if(!dlg.open||q('weaponDetail').hidden||!selected)return;
 const def=game.weaponById(selected);if(!def)return;
 const i=Math.max(0,rotateOrder.indexOf(currentView));currentView=rotateOrder[(i+step+4)%4];
 paintRotation(def,true,step);
}
artPanel.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0||!selected)return;
 rotationDrag={id:e.pointerId,lastX:e.clientX,total:0};
 artPanel.classList.add('is-dragging');
 try{artPanel.setPointerCapture(e.pointerId)}catch{}
});
artPanel.addEventListener('pointermove',e=>{
 if(rotationDrag?.id!==e.pointerId)return;
 rotationDrag.total+=e.clientX-rotationDrag.lastX;rotationDrag.lastX=e.clientX;
 const threshold=Math.max(24,Math.min(52,artPanel.clientWidth*.16));
 while(Math.abs(rotationDrag.total)>=threshold){
  const step=rotationDrag.total>0?1:-1;rotationDrag.total-=step*threshold;rotateStep(step);
 }
});
function finishRotation(e){if(rotationDrag?.id!==e.pointerId)return;rotationDrag=null;artPanel.classList.remove('is-dragging')}
for(const type of ['pointerup','pointercancel','lostpointercapture'])artPanel.addEventListener(type,finishRotation);
artPanel.addEventListener('dragstart',e=>e.preventDefault());
artPanel.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();e.stopPropagation();rotateStep(e.key==='ArrowRight'?1:-1)}});
function renderDetail(){if(!weaponsActive)return;
 const w=words(),s=safeState(),def=game.weaponById(selected);if(!s||!def)return;
 q('weaponListMode').hidden=true;q('weaponDetail').hidden=false;q('weaponDetail').dataset.grade=def.grade;
 text('weaponDetailBack','‹ '+w.back);text('weaponDetailTitle',game.weaponName(def.id,language()));
 text('weaponDetailMeta',w.grades[grades.indexOf(def.grade)]+' · '+w.tribes[def.tribeIndex]+w.exclusive+' · '+w.roles[roles.indexOf(def.role)]);
 paintRotation(def);
 updateStats();signature=inventorySignature(s);
}
function resetList(){if(!BAG_CATEGORIES.includes(bagCategory))bagCategory=bagDefault;selected=null;q('weaponDetail').hidden=true;q('bagOtherMode').hidden=true;if(bagMode){renderBagTabs();if(bagCategory!=='weapons'){renderBagItems();return}}q('weaponListMode').hidden=false;renderFilters();renderList()}
function syncShop(){
 if(!dlg.open)return;const s=safeState();if(!s)return;
 if(signature!==inventorySignature(s)){if(bagMode)renderBagTabs();if(selected)renderDetail();else if(bagMode&&bagCategory!=="weapons")renderBagItems();else renderList()}else{updateStats();refreshIncubation()}
}
function openMode(inventory){
 if((!inventory&&!weaponsActive)||!game?.WEAPONS||!safeState())return false;
 bagMode=!!inventory;bagCategory=bagDefault;ownedFilter=false;filter='all';gradeFilter='all';selected=null;status('');q('bagWallet').hidden=!bagMode;q('bagCategoryBar').hidden=!bagMode;
 const w=words();text('weaponShopTitle',bagMode?BW().title:w.title);text('weaponClerk',bagMode?'':w.clerk);
 dlg.classList.toggle('inventory-mode',bagMode);text('weaponNotice',bagMode?BW().notice:w.notice);{const b=q('weaponShopClose');b.classList.add('cityReturnOrbButton');b.innerHTML='<img class="cityReturnOrbGlyph" src="assets/battle-hud/city-orb-3d.webp?v=92-3d-city-orb" alt="" draggable="false">';b.title=w.close;b.setAttribute('aria-label',w.close)};q('weaponShopX').setAttribute('aria-label',w.close);
 resetList();if(!dlg.open)dlg.showModal();q('weaponShopX').focus();
}
q('weaponShopX').onclick=q('weaponShopClose').onclick=()=>dlg.close();
q('weaponOwnedFilter').onclick=()=>{ownedFilter=!ownedFilter;renderFilters();renderList();status('')};
q('weaponDetailBack').onclick=()=>{status('');resetList()};
q('weaponBuy').onclick=()=>{
 if(!weaponsActive||bagMode||!selected)return;const s=safeState(),w=words(),def=game.weaponById(selected);if(!s||!def)return;
 const purchase=game.buyWeapon(s,selected);if(!purchase){status(s.coins<def.price?w.poor:w.limit);updateStats();return}
 if(typeof save==='function')save();if(typeof header==='function')header();
 status(w.bought);updateStats();signature=inventorySignature(s);
};
window.addEventListener('keydown',e=>{if(dlg.open&&e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();dlg.close()}},true);
dlg.addEventListener('cancel',e=>{e.preventDefault();dlg.close()});
function open(){return weaponsActive?openMode(false):false}
let drag=null,moved=false;shop.addEventListener('pointerdown',e=>{moved=false;if(e.pointerType==='mouse'){drag={id:e.pointerId,x:e.clientX,start:view.scrollLeft};shop.setPointerCapture(e.pointerId)}});
shop.addEventListener('pointermove',e=>{if(drag?.id===e.pointerId&&Math.abs(e.clientX-drag.x)>5){moved=true;view.scrollLeft=drag.start-(e.clientX-drag.x)}});
shop.addEventListener('pointerup',()=>drag=null);shop.addEventListener('pointercancel',()=>{drag=null;moved=true});shop.addEventListener('click',()=>{if(!moved)open();moved=false});
document.getElementById('lang')?.addEventListener('change',()=>{shop.setAttribute('aria-label',words().title);if(dlg.open)openMode(bagMode)});
window.WeaponShop={openStore:open,openInventory:()=>openMode(true),refresh:syncShop};
setInterval(syncShop,500);

})();
