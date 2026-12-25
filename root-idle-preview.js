(function(g){
'use strict';
// Only the clicked creature animates; canvas pupil layer follows the same timed sprite.
let active=null;const images=new Map();
const files={card:'root-wait-card-atlas.webp',icon:'root-wait-down.webp',right:'root-wait-right.webp'};
function stop(){const p=active;active=null;if(!p)return;cancelAnimationFrame(p.raf);for(const t of p.sounds||[])clearTimeout(t);if(p.child)p.child.remove();if(p.img)p.target.src=p.originalSrc;else p.target.style.cssText=p.originalStyle;p.target.removeAttribute('data-playing');p.target.removeAttribute('data-eye-frame');p.target.closest('.card,.hero,.profileLarge')?.removeAttribute('data-playing')}
function load(key){if(!images.has(key))images.set(key,new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=reject;im.src='assets/'+files[key]+'?v=56'}).catch(e=>{images.delete(key);throw e}));return images.get(key)}
function play(target,kind='card',sound=true){
 stop();if(!target||!files[kind]||!g.RootEyes)return;g.RootSFX?.unlock();
 const p={target,img:target.tagName==='IMG',originalSrc:target.getAttribute('src'),originalStyle:target.style.cssText};active=p;
 load(kind).then(im=>{
  if(active!==p||!target.isConnected)return;
  const canvas=document.createElement('canvas'),s=kind==='card'?512:400;canvas.width=canvas.height=s;canvas.setAttribute('aria-hidden','true');canvas.style.cssText='display:block;width:100%;height:100%;object-fit:contain;border-radius:inherit;pointer-events:none';
  const c=canvas.getContext('2d'),face=kind==='icon'?'down':kind;
  if(!p.img){target.style.backgroundImage='none';target.append(canvas);p.child=canvas}
  target.dataset.playing='true';target.closest('.card,.hero,.profileLarge')?.setAttribute('data-playing','true');
  if(sound)p.sounds=[setTimeout(()=>{if(active===p)g.RootSFX?.play('tap1',.58)},1500),setTimeout(()=>{if(active===p)g.RootSFX?.play('tap2',.58)},1917)];
  const start=performance.now();let last=-1;
  function tick(now){if(active!==p)return;if(!target.isConnected){stop();return}
   let t=Math.max(0,(now-start)/1000);if(t>=g.RootEyes.total){stop();return}
   // 24fps for card canvas, 18fps for IMG targets to keep mobile cost low.
   let n=Math.floor(t*(p.img?18:24));if(n!==last){last=n;c.clearRect(0,0,s,s);const i=g.RootEyes.paint(c,im,face,t,0,0,s,s);if(p.img)target.src=canvas.toDataURL('image/webp',.95);target.dataset.eyeFrame=String(i)}
   p.raf=requestAnimationFrame(tick)
  }tick(start)
 }).catch(()=>{if(active===p)stop()})
}
g.RootIdlePreview={play,stop};
})(window);
