/* Original character 30 support lighting: translucent gradients, no beams. */
(function(g){'use strict';
const TAU=Math.PI*2,clamp=v=>Math.max(0,Math.min(1,v)),ease=v=>{v=clamp(v);return v*v*(3-2*v)},mod=(v,m)=>((v%m)+m)%m;
function orb(c,x,y,rx,ry,col,opacity){
 if(opacity<.005)return;c.save();c.translate(x,y);c.scale(1,ry/rx);c.globalAlpha=opacity;
 const gr=c.createRadialGradient(0,0,0,0,0,rx);gr.addColorStop(0,'#fffbdf');gr.addColorStop(.23,col+'cf');gr.addColorStop(.55,col+'66');gr.addColorStop(1,col+'00');
 c.fillStyle=gr;c.beginPath();c.arc(0,0,rx,0,TAU);c.fill();c.restore()
}
function aura(c,u,base,h,jump){
 const a=u.supportGlow||0;if(a<=0)return;const elapsed=1-a,p=ease(elapsed/.13)*(1-ease((elapsed-.18)/.82)),rx=base*.65,ry=h*.61;
 c.save();c.translate(u.x,u.y-jump-h*.51);c.scale(1,ry/rx);
 const gr=c.createRadialGradient(0,0,rx*.56,0,0,rx*1.2);
 gr.addColorStop(0,'#ffe49900');gr.addColorStop(.32,'#ffe49900');gr.addColorStop(.55,'#ffe49949');gr.addColorStop(.74,'#fff4bc72');gr.addColorStop(1,'#ffe49900');
 c.globalAlpha=p*.8;c.fillStyle=gr;c.beginPath();c.arc(0,0,rx*1.2,0,TAU);c.fill();c.restore();
 for(let i=0;i<3;i++){let t=elapsed*3.2+i*TAU/3;orb(c,u.x+rx*.95*Math.cos(t),u.y-jump-h*.51+ry*.95*Math.sin(t),13,10,'#ffe69c',p*.43)}
}
function petal(c,x,y,r,ang,opacity){
 c.save();c.translate(x,y);c.rotate(ang);c.globalAlpha=opacity;
 c.beginPath();c.moveTo(-r*.85,0);c.bezierCurveTo(-r*.7,-r*.7,r*.3,-r*.88,r*.91,-r*.13);c.lineTo(r*.68,0);c.lineTo(r*.91,r*.13);c.bezierCurveTo(r*.3,r*.88,-r*.7,r*.7,-r*.85,0);c.closePath();
 const grad=c.createLinearGradient(-r,0,r,0);grad.addColorStop(0,'#da809c');grad.addColorStop(.48,'#fac2d1');grad.addColorStop(1,'#ffe8e8');c.fillStyle=grad;c.fill();c.strokeStyle='#ffe3e5aa';c.lineWidth=1;c.stroke();c.restore()
}
function petals(c,s,front){
 for(const f of s.supportEffects.filter(e=>e.kind==='petals')){
  const t=f.age,p=ease(t/.15)*ease((1.9-t)/.63);
  for(let i=0;i<94;i++){if((i%6===0)!==front)continue;
   const x=mod(i*173.97+f.seed%31+t*(95+(i%5)*14)+Math.sin(t*4+i)*27,1010)-55;
   const y=mod(i*199.31+f.seed%111+t*(140+(i%7)*12)+Math.cos(t*3+i)*20,1600)-50;
   petal(c,x,y,(7+i%8)*(front?.7:1.0),i*1.81+t*(1+(i%4)*.4),p*(front?.48:.72))
  }
 }
}
function flights(c,s){
 for(const e of s.supportEffects.filter(e=>e.kind!=='petals')){
  const u=s.units.find(v=>v.key===e.source),v=s.units.find(v=>v.key===e.target);if(!v||!v.hp)continue;
  const p=clamp(e.age/.58),q=ease(p),sx=e.x+(v.x>=e.x?32:-32),sy=e.y-54,tx=v.x,ty=v.y-54;
  const x=sx+(tx-sx)*q,y=sy+(ty-sy)*q-Math.sin(p*Math.PI)*38;
  const fade=ease(p/.10)*ease((1-p)/.09),color=e.kind==='cleanse'?'#c9f3af':e.kind==='guard'?'#fbd586':'#f5d69c';
  orb(c,x,y,e.kind==='pollen'?17:34,e.kind==='pollen'?15:28,color,fade*.89);
 }
}
g.SupportFX={under:(c,s)=>petals(c,s,false),above:(c,s)=>{flights(c,s);petals(c,s,true)},aura};
})(globalThis);
