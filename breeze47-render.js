(function(g){'use strict';
/* Battle-only bridge. Official Wind47Visual artwork can be plugged in without changing NAV or unit state.
   The fallback uses the existing unmodified species portrait; it is deliberately NOT a final rotor animation. */
const ready=im=>!!im&&(typeof im.complete==='undefined'||im.complete)&&Number(im.width)>0&&Number(im.height)>0;
function hover(u,base,ts){const reduced=g.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches,seed=(Number(u.id)||47)*.7+(Number(u.team)||0)*1.57;return base*(.52+(reduced?0:.028*Math.sin(ts/540+seed)))}
function geometry(u,base,ts,state,im){
 const real=g.Wind47Visual,geo=real&&(!real.ready||real.ready())?real.geometry?.(u,base,ts,state):null;
 if(geo&&Number.isFinite(geo.height)&&geo.height>0&&Number.isFinite(geo.hover)&&geo.hover>0)return {...geo,official:true};
 return {height:base*(ready(im)?im.height/im.width:1),hover:hover(u,base,ts),official:false}
}
function shadow(ctx,u,base,lift){ctx.save();ctx.fillStyle='rgba(60,57,41,.24)';ctx.beginPath();ctx.ellipse(u.x,u.y,base*.33,base*.085,0,0,Math.PI*2);ctx.fill();ctx.restore()}
function drawActor(ctx,u,base,ts,state,im,opts={}){
 // All art placement is purely visual. No unit mutation, facing-driven warp or walking bounce.
 const real=g.Wind47Visual;
 if(real?.drawActor?.(ctx,u,base,ts,state,1,opts))return 'official';
 if(!ready(im))return null;
 const geo=geometry(u,base,ts,state,im);
 ctx.save();ctx.translate(u.x,u.y-geo.hover);ctx.drawImage(im,-base/2,-geo.height,base,geo.height);ctx.restore();return 'provisional';
}
function under(ctx,state,baseFor){if(g.Wind47Visual?.under)g.Wind47Visual.under(ctx,state,baseFor)}
function above(ctx,state,baseFor){if(g.Wind47Visual?.above)g.Wind47Visual.above(ctx,state,baseFor)}
g.Breeze47Battle={geometry,shadow,drawActor,under,above};
})(typeof window==='undefined'?globalThis:window);
