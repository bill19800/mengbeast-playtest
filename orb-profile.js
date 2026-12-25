(function(g){'use strict';const A='assets/',S=192,TAU=Math.PI*2,dir=['down','right','up','left'];let activeId=null,canvas=null,ctx=null,start=0,images=[],fallback=null,serial=0,raf=0,last=-1;
const imageCache=new Map();
function load(path){if(!imageCache.has(path))imageCache.set(path,new Promise((ok,no)=>{const im=new Image();im.onload=()=>ok(im);im.onerror=()=>no(Error(path));im.src=A+path+'?v=56'}).catch(()=>null));return imageCache.get(path)}
async function frame(path,rect=null){const img=await load(path);if(!img)return null;if(rect)return {img,x:rect[0],y:rect[1],w:rect[2],h:rect[3]};let w=img.naturalWidth,h=img.naturalHeight,c=document.createElement('canvas');c.width=w;c.height=h;let q=c.getContext('2d',{willReadFrequently:true});q.drawImage(img,0,0);let d=q.getImageData(0,0,w,h).data,minX=w,minY=h,maxX=-1,maxY=-1;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]>90){minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y)}return maxX>=minX?{img,x:minX,y:minY,w:maxX-minX+1,h:maxY-minY+1}:{img,x:0,y:0,w,h}}
async function poses(id){if(id===25)return Promise.all([frame('mage25/mage-poses.webp',[26,33,266,247]),frame('mage25/walk-side.webp',[88,449,269,210]),frame('mage25/walk-front-rear.webp',[30,637,277,261]),frame('mage25/walk-side.webp',[88,9,272,208])]);
if(id===26)return Promise.all(dir.map(d=>frame('root-idle-'+d+'.webp')));
if(id===29)return Promise.all(dir.map(d=>frame('bark-idle-'+d+'.webp')));
if(id===28)return Promise.all([frame('p28.png'),frame('leaf-wait-right.webp'),frame('leaf-walk-up-1.webp'),frame('leaf-wait-left.webp')]);
if(id===27)return Promise.all([frame('p27.png'),frame('p27-facing-right.webp'),frame('p27.png'),frame('p27-facing-left.webp')]);
return []}
function oval(x,y,rx,ry,color){ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,TAU);ctx.fill()}
function seed(t,k,front){let a=t*2.0+k*TAU/3,z=Math.sin(a);if((z>=0)!==front)return;ctx.save();ctx.translate(S/2+Math.cos(a)*48,46+z*8);ctx.rotate(a+.3);ctx.globalAlpha=.86+.1*z;let c=ctx.createLinearGradient(-6,-3,6,3);c.addColorStop(0,'#fff4ac');c.addColorStop(.45,'#eec453');c.addColorStop(1,'#a97024');ctx.shadowColor='#ffd260';ctx.shadowBlur=3;oval(0,0,5,2.7,c);ctx.restore()}
function paintPose(v,a,t,squeeze=1,yaw=0){if(!v||a<=.01)return;let scale=138/Math.max(v.w,v.h),w=v.w*scale*squeeze,h=v.h*scale;ctx.save();ctx.globalAlpha=a;ctx.translate(S/2,160+Math.sin(t*2.1)*1.5);ctx.rotate(yaw);ctx.drawImage(v.img,v.x,v.y,v.w,v.h,-w/2,-h,w,h);ctx.restore()}
function tick(now){raf=requestAnimationFrame(tick);if(document.hidden||window.Journey?.isFighting()||!canvas||!ctx||!activeId)return;let t=(now-start)/1000,n=Math.floor(t*30);if(n===last)return;last=n;ctx.clearRect(0,0,S,S);oval(S/2,155,45,6,'#22716426');
const has=images.length===4&&images.every(Boolean),period=2.3,p=(t/period)%4,i=Math.floor(p),part=p-i;let u=Math.max(0,Math.min(1,(part-.54)/.46)),mix=u*u*(3-2*u),squeeze=1-.065*Math.sin(mix*Math.PI);
if(activeId===25&&has)for(let j=0;j<3;j++)seed(t,j,false);
if(has){paintPose(images[i],1-mix,t,squeeze);paintPose(images[(i+1)%4],mix,t,squeeze)}
else if(fallback){const yaw=.025*Math.sin(t*1.25);paintPose(fallback,1,t,.97+.03*Math.cos(t*.9),yaw)}
if(activeId===25&&has)for(let j=0;j<3;j++)seed(t,j,true);
for(let j=0;j<10;j++){let a=t*.55+j*2.4,r=56+j%3*11;ctx.globalAlpha=.15+.25*Math.sin(t*1.5+j)**2;oval(S/2+Math.cos(a)*r,S/2+Math.sin(a)*r,1+j%2*.4,1+j%2*.4,'#fff4c1')}ctx.globalAlpha=1;
}
function update(id){const host=document.getElementById('headAvatar');if(!host)return;if(!canvas){host.style.cssText='';canvas=document.createElement('canvas');canvas.className='orbCreature';canvas.width=canvas.height=S;canvas.setAttribute('aria-hidden','true');host.replaceChildren(canvas);ctx=canvas.getContext('2d');raf=requestAnimationFrame(tick)}if(id===activeId)return;activeId=id||null;start=performance.now();last=-1;images=[];fallback=null;ctx.clearRect(0,0,S,S);if(!id)return;let tag=++serial;frame('portraits/'+id+'.png').then(v=>{if(tag===serial)fallback=v});poses(id).then(v=>{if(tag===serial)images=v})}
g.OrbProfile={update};})(window);
