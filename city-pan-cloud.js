
/* City side navigation: wispy arrows use the actual map scroll boundaries. */
(() => {
 'use strict';
 const app=document.getElementById('app'), view=document.getElementById('view');
 if(!app||!view||document.getElementById('cityPanLeft'))return;
 const names={zh:['向左探索地图','向右探索地图'],en:['Explore map left','Explore map right'],ja:['地図を左へ','地図を右へ'],ko:['지도를 왼쪽으로','지도를 오른쪽으로']};
 const lang=document.getElementById('lang');
 const make=(side)=>{
  const b=document.createElement('button'),id='cityPan'+(side<0?'Left':'Right'),uid=id+'Cloud';
  b.id=id;b.className='city-pan-cloud '+(side<0?'pan-left':'pan-right');b.type='button';b.hidden=true;
  b.innerHTML='<svg viewBox="0 0 72 76" aria-hidden="true" focusable="false"><defs><filter id="'+uid+'" x="-42%" y="-40%" width="184%" height="180%"><feTurbulence type="fractalNoise" baseFrequency=".055 .085" numOctaves="3" seed="7" result="noise"/><feDisplacementMap in="SourceGraphic" in2="noise" scale="6" xChannelSelector="R" yChannelSelector="G"/><feGaussianBlur stdDeviation=".85"/></filter><linearGradient id="'+uid+'Fade" x1="0" x2="1"><stop offset="0" stop-color="#fdf4db" stop-opacity=".1"/><stop offset=".35" stop-color="#fff8e9" stop-opacity=".72"/><stop offset="1" stop-color="#fffdf4" stop-opacity=".93"/></linearGradient></defs><g class="pan-cloud-shape"><g filter="url(#'+uid+')" opacity=".9"><path d="M7 36 Q22 29 36 32 L29 22 Q26 17 32 14 Q36 12 41 17 L62 35 Q66 38 61 43 L40 62 Q34 66 30 61 Q27 57 32 52 L39 45 Q19 46 7 40 Q3 38 7 36Z" fill="url(#'+uid+'Fade)"/><path d="M23 28 Q9 26 5 32 M19 47 Q11 50 4 44 M40 13 Q45 9 50 14" fill="none" stroke="#fff7e8" stroke-opacity=".46" stroke-width="4" stroke-linecap="round"/></g><path class="pan-cloud-core" d="M19 38 Q36 34 47 38 M35 23 Q45 30 54 38 Q45 45 35 54" fill="none" stroke="#fffaeb" stroke-opacity=".76" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><g class="pan-cloud-wisps" fill="#fff9e9"><ellipse cx="12" cy="29" rx="7" ry="3" opacity=".34"/><ellipse cx="15" cy="48" rx="9" ry="3" opacity=".42"/><ellipse cx="8" cy="39" rx="5" ry="2" opacity=".34"/></g></g></svg>';
  b.addEventListener('click',e=>{e.stopPropagation();const max=Math.max(0,view.scrollWidth-view.clientWidth);if(max<=1)return;const target=Math.max(0,Math.min(max,view.scrollLeft+side*view.clientWidth*.7));view.scrollTo({left:target,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});});
  return b;
 };
 const left=make(-1),right=make(1);app.append(left,right);
 function labels(){const labels=names[lang?.value]||names.en;left.setAttribute('aria-label',labels[0]);right.setAttribute('aria-label',labels[1]);}
 function update(){const max=Math.max(0,view.scrollWidth-view.clientWidth),x=Math.max(0,Math.min(max,view.scrollLeft)),panel=document.getElementById('drawer'),journey=document.getElementById('journeyPage'),inactive=(panel&&!panel.hidden)||(journey&&!journey.hidden&&!window.BattleNav?.isCityOpen());left.hidden=!!inactive||max<=2||x<=2;right.hidden=!!inactive||max<=2||x>=max-2;}
 window.addEventListener('battlecityvisibility',update);view.addEventListener('scroll',update,{passive:true});window.addEventListener('resize',update,{passive:true});lang?.addEventListener('change',labels);
 for(const el of [document.getElementById('drawer'),document.getElementById('journeyPage')])if(el)new MutationObserver(update).observe(el,{attributes:true,attributeFilter:['hidden']});
 if(window.ResizeObserver)new ResizeObserver(update).observe(view);labels();update();requestAnimationFrame(update);
})();
